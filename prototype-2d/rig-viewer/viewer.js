// MOSSVALE RIG-01 Isolated Preview Viewer (plain script, stateless)
(function () {
  "use strict";

  var RIG_API = window.MOSSVALE_CHAR_RIG;
  if (!RIG_API) {
    throw new Error("MOSSVALE_CHAR_RIG is not loaded");
  }

  var REF_IMAGE_SRC = "../../phase0a/assets/muse/batch9/player_doll_v2_b.webp";
  var REF_SIZE = RIG_API.REF_SIZE; // 512
  var PLAYER_HEIGHT_U = RIG_API.DEFAULT_HEIGHT_U; // 82
  var MAX_SLIDER_TIME = 4.0;

  var ui = {
    refCanvas: document.getElementById("ref-canvas"),
    rigCanvas: document.getElementById("rig-canvas"),
    btnDirLeft: document.getElementById("btn-dir-left"),
    btnDirRight: document.getElementById("btn-dir-right"),
    btnModeStop: document.getElementById("btn-mode-stop"),
    btnModeWalk: document.getElementById("btn-mode-walk"),
    btnModeFlex: document.getElementById("btn-mode-flex"),
    btnPlayToggle: document.getElementById("btn-play-toggle"),
    timeSlider: document.getElementById("time-slider"),
    timeReadout: document.getElementById("time-readout"),
    btnOverlay: document.getElementById("btn-overlay-toggle"),
    btnCrosshair: document.getElementById("btn-crosshair-toggle"),
    btnRod: document.getElementById("btn-rod-toggle"),
    refMeta: document.getElementById("ref-meta"),
    rigMeta: document.getElementById("rig-meta"),
    valRoot: document.getElementById("val-root"),
    valElbow: document.getElementById("val-elbow"),
    valWrist: document.getElementById("val-wrist"),
    valGrip: document.getElementById("val-grip"),
    valKnee: document.getElementById("val-knee"),
    valAngles: document.getElementById("val-angles"),
    valRodErr: document.getElementById("val-rod-err"),
    refLoadStatus: document.getElementById("ref-load-status")
  };

  var refCtx = ui.refCanvas.getContext("2d");
  var rigCtx = ui.rigCanvas.getContext("2d");

  var rig = RIG_API.createRig(RIG_API.PLAYER_DEF, null);

  var viewerState = {
    mirrored: false,
    mode: "stop",
    playing: false,
    elapsed: 0,
    showOverlay: false,
    showCrosshair: true,
    showRod: true,
    refImage: null,
    refMirroredCanvas: null,
    refLoaded: false,
    refError: false
  };

  var MODE_LABELS = {
    stop: "静止",
    walk: "歩行",
    flex: "屈曲テスト"
  };

  function buildMirroredOffscreen(img) {
    var c = document.createElement("canvas");
    c.width = REF_SIZE;
    c.height = REF_SIZE;
    var cctx = c.getContext("2d");
    // Bake x' = 512 - x mirrored copy once onto an offscreen canvas so render path uses pure drawImage
    cctx.translate(REF_SIZE, 0);
    cctx.scale(-1, 1);
    cctx.drawImage(img, 0, 0, REF_SIZE, REF_SIZE);
    return c;
  }

  function loadReferenceImage() {
    var img = new Image();
    img.onload = function () {
      viewerState.refImage = img;
      viewerState.refMirroredCanvas = buildMirroredOffscreen(img);
      viewerState.refLoaded = true;
      ui.refLoadStatus.textContent = "原画読込完了 (" + img.naturalWidth + "×" + img.naturalHeight + ")";
      renderFrame();
    };
    img.onerror = function () {
      viewerState.refError = true;
      ui.refLoadStatus.textContent = "原画読込失敗: " + REF_IMAGE_SRC;
      renderFrame();
    };
    img.src = REF_IMAGE_SRC;
  }

  function syncCanvasSize(canvas) {
    var rect = canvas.parentElement.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var cssW = Math.max(120, Math.floor(rect.width));
    var cssH = Math.max(120, Math.floor(rect.height));
    var bufW = Math.round(cssW * dpr);
    var bufH = Math.round(cssH * dpr);
    if (canvas.width !== bufW || canvas.height !== bufH) {
      canvas.width = bufW;
      canvas.height = bufH;
    }
    return { cssW: cssW, cssH: cssH, dpr: dpr };
  }

  function computeStageTransform(metrics) {
    // Fit 102U x 102U world window cleanly inside any panel aspect ratio (PC & 844x390 mobile)
    var spanU = 104;
    var pxPerU = Math.min(metrics.cssW / spanU, metrics.cssH / spanU);
    var rootScreenX = metrics.cssW * 0.5;
    // Place root (0, 0) near bottom so head & upward-bent test rod stay comfortably inside view
    var rootScreenY = metrics.cssH * 0.86;
    return {
      dpr: metrics.dpr,
      cssW: metrics.cssW,
      cssH: metrics.cssH,
      pxPerU: pxPerU,
      rootScreenX: rootScreenX,
      rootScreenY: rootScreenY
    };
  }

  function drawStageGrid(ctx, stage) {
    var scale = PLAYER_HEIGHT_U / REF_SIZE;
    var frameLeftU = (0 - 256) * scale;
    var frameTopU = (0 - 496) * scale;
    var frameSizeU = REF_SIZE * scale; // 82 U

    ctx.save();
    ctx.scale(stage.dpr, stage.dpr);

    // Clear stage
    ctx.clearRect(0, 0, stage.cssW, stage.cssH);

    // World space transform (camera centered so root = (0, 0))
    ctx.translate(stage.rootScreenX, stage.rootScreenY);
    ctx.scale(stage.pxPerU, stage.pxPerU);

    // Subtle 512x512 reference boundary box
    ctx.strokeStyle = "rgba(52, 41, 33, 0.16)";
    ctx.lineWidth = 1 / stage.pxPerU;
    ctx.setLineDash([4 / stage.pxPerU, 4 / stage.pxPerU]);
    ctx.strokeRect(frameLeftU, frameTopU, frameSizeU, frameSizeU);
    ctx.setLineDash([]);

    // Center X = 256 vertical guide & Y = 496 ground line
    ctx.strokeStyle = "rgba(63, 122, 136, 0.25)";
    ctx.lineWidth = 1.2 / stage.pxPerU;
    ctx.beginPath();
    ctx.moveTo(0, frameTopU);
    ctx.lineTo(0, 8);
    ctx.moveTo(-48, 0);
    ctx.lineTo(48, 0);
    ctx.stroke();

    // Ground contact shadow ellipse centered at root (0, 0)
    ctx.fillStyle = "rgba(52, 41, 33, 0.12)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawReferenceSpriteAtRoot(ctx, stage, alpha) {
    var src = viewerState.mirrored ? viewerState.refMirroredCanvas : viewerState.refImage;
    if (!src) return;
    var scale = PLAYER_HEIGHT_U / REF_SIZE;
    var dw = REF_SIZE * scale;
    var dh = REF_SIZE * scale;

    ctx.save();
    ctx.scale(stage.dpr, stage.dpr);
    ctx.translate(stage.rootScreenX, stage.rootScreenY);
    ctx.scale(stage.pxPerU, stage.pxPerU);
    ctx.globalAlpha = alpha;
    ctx.drawImage(src, -256 * scale, -496 * scale, dw, dh);
    ctx.restore();
  }

  function drawRefCrosshairs(ctx, stage) {
    if (!viewerState.showCrosshair) return;
    var scale = PLAYER_HEIGHT_U / REF_SIZE;
    var points = [
      { key: "elbow_L", primary: true, color: "#c85c38" },
      { key: "wrist_L", primary: true, color: "#c85c38" },
      { key: "knee_L",  primary: true, color: "#c85c38" },
      { key: "root",    primary: true, color: "#b87c36" },
      { key: "shoulder_L", primary: false, color: "#3f7a88" },
      { key: "grip_L",     primary: false, color: "#3f7a88" },
      { key: "hip_L",      primary: false, color: "#3f7a88" },
      { key: "ankle_L",    primary: false, color: "#3f7a88" },
      { key: "sole_L",     primary: false, color: "#3f7a88" }
    ];

    ctx.save();
    ctx.scale(stage.dpr, stage.dpr);
    ctx.translate(stage.rootScreenX, stage.rootScreenY);
    ctx.scale(stage.pxPerU, stage.pxPerU);

    for (var i = 0; i < points.length; i++) {
      var item = points[i];
      var basePt = RIG_API.REF_JOINTS[item.key];
      var pxPt = viewerState.mirrored ? RIG_API.mirrorPoint(basePt, REF_SIZE) : basePt;
      var wx = (pxPt.x - 256) * scale;
      var wy = (pxPt.y - 496) * scale;
      var arm = (item.primary ? 7 : 4.5) * scale;

      ctx.strokeStyle = item.color;
      ctx.lineWidth = (item.primary ? 1.8 : 1.2) / stage.pxPerU;
      ctx.beginPath();
      ctx.moveTo(wx - arm, wy);
      ctx.lineTo(wx + arm, wy);
      ctx.moveTo(wx, wy - arm);
      ctx.lineTo(wx, wy + arm);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(wx, wy, 2.4 / stage.pxPerU, 0, Math.PI * 2);
      ctx.fillStyle = "#fbf6ea";
      ctx.fill();
      ctx.stroke();

      if (item.primary) {
        ctx.save();
        ctx.translate(wx + 6 / stage.pxPerU, wy + 3 / stage.pxPerU);
        ctx.scale(1 / stage.pxPerU, 1 / stage.pxPerU);
        ctx.font = "700 10.5px ui-monospace, monospace";
        ctx.fillStyle = "rgba(251, 246, 234, 0.88)";
        var text = item.key + "(" + Math.round(pxPt.x) + "," + Math.round(pxPt.y) + ")";
        var tw = ctx.measureText(text).width;
        ctx.fillRect(-2, -9, tw + 4, 12);
        ctx.fillStyle = "#342921";
        ctx.fillText(text, 0, 0);
        ctx.restore();
      }
    }

    ctx.restore();
  }

  function updateRigFromState(dt) {
    rig.setAppearance({
      showScaffold: true,
      showSockets: viewerState.showCrosshair,
      showTestRod: viewerState.showRod,
      showSocketLabels: false
    });

    rig.update(dt, {
      action: viewerState.mode,
      mirrored: viewerState.mirrored,
      elapsed: viewerState.elapsed,
      paused: !viewerState.playing,
      x: 0,
      y: 0,
      heightU: PLAYER_HEIGHT_U
    });
  }

  function updateTelemetryUI() {
    var j = rig.getJointsRaw();
    var st = rig.getState();

    ui.valRoot.textContent = "(" + j.root.x.toFixed(1) + ", " + j.root.y.toFixed(1) + ")";
    ui.valElbow.textContent = "(" + j.elbow_L.x.toFixed(1) + ", " + j.elbow_L.y.toFixed(1) + ")";
    ui.valWrist.textContent = "(" + j.wrist_L.x.toFixed(1) + ", " + j.wrist_L.y.toFixed(1) + ")";
    ui.valGrip.textContent = "(" + j.grip_L.x.toFixed(1) + ", " + j.grip_L.y.toFixed(1) + ")";
    ui.valKnee.textContent = "(" + j.knee_L.x.toFixed(1) + ", " + j.knee_L.y.toFixed(1) + ")";
    ui.valAngles.textContent = st.elbowFlexDeg.toFixed(1) + "° / " + st.kneeFlexDeg.toFixed(1) + "°";
    ui.valRodErr.textContent = st.testRod.anchorErrorPx.toFixed(3) + " px";

    ui.timeReadout.textContent = viewerState.elapsed.toFixed(2) + "s";
    ui.timeSlider.value = viewerState.elapsed.toFixed(2);

    var dirLabel = viewerState.mirrored ? "右前 (x'=512-x)" : "左前 (front_3q)";
    ui.refMeta.textContent = (viewerState.mirrored ? "反転参照" : "基準原画") + " ・ root(256,496)";
    ui.rigMeta.textContent = MODE_LABELS[viewerState.mode] + " ・ " + dirLabel + (viewerState.playing ? " ・ 再生中" : " ・ 停止");
  }

  function renderFrame() {
    var refStage = computeStageTransform(syncCanvasSize(ui.refCanvas));
    var rigStage = computeStageTransform(syncCanvasSize(ui.rigCanvas));

    // Left panel: reference artwork
    drawStageGrid(refCtx, refStage);
    if (viewerState.refLoaded) {
      drawReferenceSpriteAtRoot(refCtx, refStage, 1.0);
    }
    drawRefCrosshairs(refCtx, refStage);

    // Right panel: live 6-part rig (plus optional original image overlay)
    drawStageGrid(rigCtx, rigStage);
    if (viewerState.showOverlay && viewerState.refLoaded) {
      drawReferenceSpriteAtRoot(rigCtx, rigStage, 0.42);
    }

    rigCtx.save();
    rigCtx.scale(rigStage.dpr, rigStage.dpr);
    rigCtx.translate(rigStage.rootScreenX, rigStage.rootScreenY);
    rigCtx.scale(rigStage.pxPerU, rigStage.pxPerU);
    rig.draw(rigCtx, 0, 0, PLAYER_HEIGHT_U);
    rigCtx.restore();

    updateTelemetryUI();
  }

  function syncButtonStates() {
    ui.btnDirLeft.classList.toggle("active", !viewerState.mirrored);
    ui.btnDirRight.classList.toggle("active", viewerState.mirrored);

    ui.btnModeStop.classList.toggle("active", viewerState.mode === "stop");
    ui.btnModeWalk.classList.toggle("active", viewerState.mode === "walk");
    ui.btnModeFlex.classList.toggle("active", viewerState.mode === "flex");

    ui.btnPlayToggle.textContent = viewerState.playing ? "停止" : "再生";
    ui.btnPlayToggle.classList.toggle("playing", viewerState.playing);

    ui.btnOverlay.classList.toggle("active", viewerState.showOverlay);
    ui.btnOverlay.setAttribute("aria-pressed", String(viewerState.showOverlay));

    ui.btnCrosshair.classList.toggle("active", viewerState.showCrosshair);
    ui.btnCrosshair.setAttribute("aria-pressed", String(viewerState.showCrosshair));

    ui.btnRod.classList.toggle("active", viewerState.showRod);
    ui.btnRod.setAttribute("aria-pressed", String(viewerState.showRod));
  }

  function setMode(mode) {
    viewerState.mode = mode;
    if (mode === "stop") {
      viewerState.playing = false;
      viewerState.elapsed = 0;
    } else if (!viewerState.playing) {
      viewerState.playing = true;
    }
    syncButtonStates();
    updateRigFromState(0);
    renderFrame();
  }

  function bindEvents() {
    ui.btnDirLeft.addEventListener("click", function () {
      viewerState.mirrored = false;
      syncButtonStates();
      updateRigFromState(0);
      renderFrame();
    });

    ui.btnDirRight.addEventListener("click", function () {
      viewerState.mirrored = true;
      syncButtonStates();
      updateRigFromState(0);
      renderFrame();
    });

    ui.btnModeStop.addEventListener("click", function () { setMode("stop"); });
    ui.btnModeWalk.addEventListener("click", function () { setMode("walk"); });
    ui.btnModeFlex.addEventListener("click", function () { setMode("flex"); });

    ui.btnPlayToggle.addEventListener("click", function () {
      viewerState.playing = !viewerState.playing;
      if (viewerState.playing && viewerState.mode === "stop") {
        viewerState.mode = "flex";
      }
      syncButtonStates();
      updateRigFromState(0);
      renderFrame();
    });

    ui.timeSlider.addEventListener("input", function () {
      viewerState.elapsed = Math.max(0, Math.min(MAX_SLIDER_TIME, parseFloat(ui.timeSlider.value) || 0));
      updateRigFromState(0);
      renderFrame();
    });

    ui.btnOverlay.addEventListener("click", function () {
      viewerState.showOverlay = !viewerState.showOverlay;
      syncButtonStates();
      renderFrame();
    });

    ui.btnCrosshair.addEventListener("click", function () {
      viewerState.showCrosshair = !viewerState.showCrosshair;
      syncButtonStates();
      updateRigFromState(0);
      renderFrame();
    });

    ui.btnRod.addEventListener("click", function () {
      viewerState.showRod = !viewerState.showRod;
      syncButtonStates();
      updateRigFromState(0);
      renderFrame();
    });

    window.addEventListener("resize", function () {
      renderFrame();
    });
  }

  var lastTs = 0;
  function tick(ts) {
    if (!lastTs) lastTs = ts;
    var dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;

    if (viewerState.playing) {
      viewerState.elapsed = (viewerState.elapsed + dt) % MAX_SLIDER_TIME;
      updateRigFromState(0);
      renderFrame();
    }
    window.requestAnimationFrame(tick);
  }

  // Expose debug inspection hook for browser verification (stateless)
  window.__RIG_VIEWER__ = {
    rig: rig,
    getState: function () {
      return {
        viewer: {
          mirrored: viewerState.mirrored,
          mode: viewerState.mode,
          playing: viewerState.playing,
          elapsed: viewerState.elapsed,
          showOverlay: viewerState.showOverlay,
          showCrosshair: viewerState.showCrosshair,
          showRod: viewerState.showRod,
          refLoaded: viewerState.refLoaded
        },
        rigState: rig.getState(),
        jointsRaw: rig.getJointsRaw()
      };
    }
  };

  syncButtonStates();
  updateRigFromState(0);
  bindEvents();
  loadReferenceImage();
  renderFrame();
  window.requestAnimationFrame(tick);
})();
