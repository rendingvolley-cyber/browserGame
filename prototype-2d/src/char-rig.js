// MOSSVALE 2D Character Rig (RIG-01: Player front_3q 6-part prototype)
// Plain browser script + Node-compatible (no ES modules, no persistent storage, no outer ctx.scale(-1, 1)).
(function (rootScope) {
  "use strict";

  var REF_SIZE = 512;
  var DEFAULT_HEIGHT_U = 82;
  var DEG_TO_RAD = Math.PI / 180;
  var RAD_TO_DEG = 180 / Math.PI;

  var REF_JOINTS = Object.freeze({
    root:       Object.freeze({ x: 256, y: 496 }),
    hip:        Object.freeze({ x: 221, y: 292 }),
    shoulder_L: Object.freeze({ x: 262, y: 193 }),
    elbow_L:    Object.freeze({ x: 277, y: 251 }),
    wrist_L:    Object.freeze({ x: 278, y: 316 }),
    grip_L:     Object.freeze({ x: 278, y: 329 }),
    hip_L:      Object.freeze({ x: 236, y: 302 }),
    knee_L:     Object.freeze({ x: 256, y: 371 }),
    ankle_L:    Object.freeze({ x: 264, y: 449 }),
    sole_L:     Object.freeze({ x: 258, y: 495 })
  });

  var PROTOTYPE_PARTS = Object.freeze([
    "thigh_L",
    "shin_L",
    "foot_L",
    "upper_L",
    "fore_L",
    "hand_L"
  ]);

  var DEFAULT_PART_STYLE = Object.freeze({
    thigh_L: {
      start: "hip_L",
      end: "knee_L",
      rStart: 16.5,
      rEnd: 13.5,
      capStart: 9,
      capEnd: 9,
      fill: "rgba(48, 63, 90, 0.88)",
      stroke: "#342921",
      accent: "rgba(180, 196, 224, 0.25)"
    },
    shin_L: {
      start: "knee_L",
      end: "ankle_L",
      rStart: 13.2,
      rEnd: 9.8,
      capStart: 9,
      capEnd: 6,
      fill: "rgba(39, 52, 76, 0.90)",
      stroke: "#342921",
      accent: "rgba(190, 206, 232, 0.25)"
    },
    foot_L: {
      start: "ankle_L",
      end: "sole_L",
      rStart: 10.0,
      rEnd: 8.0,
      capStart: 4,
      capEnd: 0,
      fill: "rgba(94, 65, 51, 0.92)",
      stroke: "#342921",
      accent: "rgba(218, 184, 152, 0.30)"
    },
    upper_L: {
      start: "shoulder_L",
      end: "elbow_L",
      rStart: 14.0,
      rEnd: 12.6,
      capStart: 9,
      capEnd: 8,
      fill: "rgba(179, 193, 199, 0.90)",
      stroke: "#342921",
      accent: "rgba(244, 248, 250, 0.42)"
    },
    fore_L: {
      start: "elbow_L",
      end: "wrist_L",
      rStart: 12.4,
      rEnd: 10.8,
      capStart: 8,
      capEnd: 4,
      fill: "rgba(164, 179, 186, 0.90)",
      stroke: "#342921",
      accent: "rgba(242, 246, 248, 0.45)"
    },
    hand_L: {
      start: "wrist_L",
      end: "grip_L",
      rStart: 8.2,
      rEnd: 8.6,
      capStart: 3,
      capEnd: 6,
      fill: "rgba(235, 205, 172, 0.94)",
      stroke: "#342921",
      accent: "rgba(255, 242, 224, 0.45)"
    }
  });

  var PLAYER_DEF = Object.freeze({
    id: "player",
    scaleRefPx: REF_SIZE,
    heightU: DEFAULT_HEIGHT_U,
    joints: REF_JOINTS,
    parts: PROTOTYPE_PARTS
  });

  function clonePoint(p) {
    return { x: p.x, y: p.y };
  }

  function addVec(a, b) {
    return { x: a.x + b.x, y: a.y + b.y };
  }

  function subVec(a, b) {
    return { x: a.x - b.x, y: a.y - b.y };
  }

  function rotateVec(vx, vy, rad) {
    if (rad === 0) return { x: vx, y: vy };
    var c = Math.cos(rad);
    var s = Math.sin(rad);
    return {
      x: vx * c - vy * s,
      y: vx * s + vy * c
    };
  }

  function mirrorX(x, fullW) {
    var w = typeof fullW === "number" ? fullW : REF_SIZE;
    return w - x;
  }

  function mirrorPoint(pt, fullW) {
    return { x: mirrorX(pt.x, fullW), y: pt.y };
  }

  function mirrorAngle(rad) {
    return Math.PI - rad;
  }

  function mirrorCropRect(crop, fullW) {
    var w = typeof fullW === "number" ? fullW : (crop.fullW || REF_SIZE);
    return {
      x: w - (crop.x + crop.w),
      y: crop.y,
      w: crop.w,
      h: crop.h,
      fullW: w,
      fullH: crop.fullH || REF_SIZE
    };
  }

  function applyCropOffset(pt, crop, offset) {
    var cx = crop ? crop.x : 0;
    var cy = crop ? crop.y : 0;
    var ox = offset ? offset.x : 0;
    var oy = offset ? offset.y : 0;
    return {
      x: pt.x - cx + ox,
      y: pt.y - cy + oy
    };
  }

  function restoreFromCropOffset(localPt, crop, offset) {
    var cx = crop ? crop.x : 0;
    var cy = crop ? crop.y : 0;
    var ox = offset ? offset.x : 0;
    var oy = offset ? offset.y : 0;
    return {
      x: localPt.x + cx - ox,
      y: localPt.y + cy - oy
    };
  }

  function pxToWorldU(pxPt, originX, originY, heightU, rootPx) {
    var h = typeof heightU === "number" ? heightU : DEFAULT_HEIGHT_U;
    var scale = h / REF_SIZE;
    var r = rootPx || REF_JOINTS.root;
    return {
      x: (originX || 0) + (pxPt.x - r.x) * scale,
      y: (originY || 0) + (pxPt.y - r.y) * scale
    };
  }

  function worldUToPx(worldPt, originX, originY, heightU, rootPx) {
    var h = typeof heightU === "number" ? heightU : DEFAULT_HEIGHT_U;
    var scale = h / REF_SIZE;
    var r = rootPx || REF_JOINTS.root;
    return {
      x: r.x + (worldPt.x - (originX || 0)) / scale,
      y: r.y + (worldPt.y - (originY || 0)) / scale
    };
  }

  function resolvePartMeta(def, assets) {
    var meta = {};
    var defParts = (def && def.partMeta) || {};
    var assetParts = (assets && assets.parts) || assets || {};

    for (var i = 0; i < PROTOTYPE_PARTS.length; i++) {
      var name = PROTOTYPE_PARTS[i];
      var style = DEFAULT_PART_STYLE[name];
      var dPart = defParts[name] || {};
      var aPart = assetParts[name] || {};
      var rawStart = dPart.pivot || aPart.pivot || REF_JOINTS[style.start];
      var rawEnd = dPart.end || aPart.end || REF_JOINTS[style.end];
      var crop = dPart.crop || aPart.crop || null;
      var offset = dPart.offset || aPart.offset || null;
      var image = aPart.image || (aPart && typeof aPart.width === "number" && typeof aPart.height === "number" ? aPart : null);

      var startCanonical = crop || offset
        ? restoreFromCropOffset(applyCropOffset(rawStart, crop, offset), crop, offset)
        : clonePoint(rawStart);
      var endCanonical = crop || offset
        ? restoreFromCropOffset(applyCropOffset(rawEnd, crop, offset), crop, offset)
        : clonePoint(rawEnd);

      meta[name] = {
        name: name,
        style: style,
        crop: crop ? {
          x: crop.x,
          y: crop.y,
          w: crop.w,
          h: crop.h,
          fullW: crop.fullW || REF_SIZE,
          fullH: crop.fullH || REF_SIZE
        } : null,
        offset: offset ? { x: offset.x, y: offset.y } : { x: 0, y: 0 },
        localPivot: applyCropOffset(startCanonical, crop, offset),
        startCanonical: startCanonical,
        endCanonical: endCanonical,
        image: image || null
      };
    }
    return meta;
  }

  function evaluateMotion(action, elapsed) {
    var t = typeof elapsed === "number" && Number.isFinite(elapsed) ? elapsed : 0;

    if (action === "flex") {
      // Smooth 2.0s round-trip sweep: t=0 -> 0 deg, t=1.0s -> 110 deg elbow / 65 deg knee
      var flexPhase = 0.5 * (1 - Math.cos((2 * Math.PI * t) / 2.0));
      var elbowFlexDeg = 110 * flexPhase;
      var kneeFlexDeg = 65 * flexPhase;
      return {
        hipOffsetX: 0,
        hipOffsetY: 0,
        dHip: 0,
        dTorso: 0,
        dUpper: 0,
        dFore: elbowFlexDeg * DEG_TO_RAD,
        dHand: 0,
        dThigh: 0,
        dShin: -kneeFlexDeg * DEG_TO_RAD,
        dFoot: 0,
        elbowFlexDeg: elbowFlexDeg,
        kneeFlexDeg: kneeFlexDeg
      };
    }

    if (action === "walk") {
      // CHARACTER_RIG_SPEC §5: leg +-16 deg, knee max 32 deg, arm counter-swing +-12 deg
      var period = 0.8;
      var u = (2 * Math.PI * t) / period;
      var thighDeg = Math.sin(u) * 16;
      var kneeFlexDegWalk = 16 * (1 - Math.cos(u - 0.65));
      var footDeg = Math.sin(u) * -7 + kneeFlexDegWalk * 0.22;
      var upperDeg = -Math.sin(u) * 12;
      var foreDeg = 14 - Math.sin(u) * 8;
      var handDeg = -Math.sin(u) * 4;
      var bobY = -Math.abs(Math.sin(u)) * 3.0;
      return {
        hipOffsetX: 0,
        hipOffsetY: bobY,
        dHip: 0,
        dTorso: Math.sin(u) * 1.4 * DEG_TO_RAD,
        dUpper: upperDeg * DEG_TO_RAD,
        dFore: foreDeg * DEG_TO_RAD,
        dHand: handDeg * DEG_TO_RAD,
        dThigh: thighDeg * DEG_TO_RAD,
        dShin: -kneeFlexDegWalk * DEG_TO_RAD,
        dFoot: footDeg * DEG_TO_RAD,
        elbowFlexDeg: foreDeg,
        kneeFlexDeg: kneeFlexDegWalk
      };
    }

    if (action === "idle") {
      // CHARACTER_RIG_SPEC §5: 2.6s breathing cycle, t=0 equals exact rest pose
      var idleU = (2 * Math.PI * t) / 2.6;
      var breath = Math.sin(idleU);
      var foreIdle = (1 - Math.cos(idleU)) * 1.5;
      var kneeIdle = Math.abs(breath) * 0.4;
      return {
        hipOffsetX: 0,
        hipOffsetY: breath * 1.4,
        dHip: 0,
        dTorso: breath * 0.8 * DEG_TO_RAD,
        dUpper: breath * 1.8 * DEG_TO_RAD,
        dFore: foreIdle * DEG_TO_RAD,
        dHand: breath * 1.0 * DEG_TO_RAD,
        dThigh: breath * 0.4 * DEG_TO_RAD,
        dShin: -kneeIdle * DEG_TO_RAD,
        dFoot: breath * 0.2 * DEG_TO_RAD,
        elbowFlexDeg: foreIdle,
        kneeFlexDeg: kneeIdle
      };
    }

    // "stop" or fallback: exact zero-delta rest pose
    return {
      hipOffsetX: 0,
      hipOffsetY: 0,
      dHip: 0,
      dTorso: 0,
      dUpper: 0,
      dFore: 0,
      dHand: 0,
      dThigh: 0,
      dShin: 0,
      dFoot: 0,
      elbowFlexDeg: 0,
      kneeFlexDeg: 0
    };
  }

  function computePose(jointsBase, partMeta, motion, mirrored) {
    var root = clonePoint(jointsBase.root);
    var hipRestDelta = subVec(jointsBase.hip, jointsBase.root);
    var hip = {
      x: root.x + hipRestDelta.x + motion.hipOffsetX,
      y: root.y + hipRestDelta.y + motion.hipOffsetY
    };

    var torsoAngle = motion.dHip + motion.dTorso;
    var shoulderRest = subVec(partMeta.upper_L.startCanonical, jointsBase.hip);
    var shoulder_L = addVec(hip, rotateVec(shoulderRest.x, shoulderRest.y, torsoAngle));

    var upperAngle = torsoAngle + motion.dUpper;
    var upperRest = subVec(partMeta.upper_L.endCanonical, partMeta.upper_L.startCanonical);
    var elbow_L = addVec(shoulder_L, rotateVec(upperRest.x, upperRest.y, upperAngle));

    var foreAngle = upperAngle + motion.dFore;
    var foreRest = subVec(partMeta.fore_L.endCanonical, partMeta.fore_L.startCanonical);
    var wrist_L = addVec(elbow_L, rotateVec(foreRest.x, foreRest.y, foreAngle));

    var handAngle = foreAngle + motion.dHand;
    var handRest = subVec(partMeta.hand_L.endCanonical, partMeta.hand_L.startCanonical);
    var grip_L = addVec(wrist_L, rotateVec(handRest.x, handRest.y, handAngle));

    var thighBaseAngle = motion.dHip;
    var hipLRest = subVec(partMeta.thigh_L.startCanonical, jointsBase.hip);
    var hip_L = addVec(hip, rotateVec(hipLRest.x, hipLRest.y, thighBaseAngle));

    var thighAngle = thighBaseAngle + motion.dThigh;
    var thighRest = subVec(partMeta.thigh_L.endCanonical, partMeta.thigh_L.startCanonical);
    var knee_L = addVec(hip_L, rotateVec(thighRest.x, thighRest.y, thighAngle));

    var shinAngle = thighAngle + motion.dShin;
    var shinRest = subVec(partMeta.shin_L.endCanonical, partMeta.shin_L.startCanonical);
    var ankle_L = addVec(knee_L, rotateVec(shinRest.x, shinRest.y, shinAngle));

    var footAngle = shinAngle + motion.dFoot;
    var footRest = subVec(partMeta.foot_L.endCanonical, partMeta.foot_L.startCanonical);
    var sole_L = addVec(ankle_L, rotateVec(footRest.x, footRest.y, footAngle));

    var canonical = {
      root: root,
      hip: hip,
      shoulder_L: shoulder_L,
      elbow_L: elbow_L,
      wrist_L: wrist_L,
      grip_L: grip_L,
      hip_L: hip_L,
      knee_L: knee_L,
      ankle_L: ankle_L,
      sole_L: sole_L
    };

    // Test rod sits at grip_L and rotates rigidly with hand_L.
    // In front_3q rest pose, hand vector (wrist->grip) points +Y (PI/2);
    // rod points forward-left (clockwise +82 deg from +Y -> ~172 deg in 512x512 space).
    var handBaseWorldAngle = Math.atan2(handRest.y, handRest.x);
    var rodCanonicalAngle = handBaseWorldAngle + handAngle + 82 * DEG_TO_RAD;
    var rodLengthPx = 92;

    var jointsOut = {};
    var names = Object.keys(canonical);
    for (var i = 0; i < names.length; i++) {
      var k = names[i];
      jointsOut[k] = mirrored ? mirrorPoint(canonical[k], REF_SIZE) : clonePoint(canonical[k]);
    }

    var boneAngles = {
      upper_L: Math.atan2(jointsOut.elbow_L.y - jointsOut.shoulder_L.y, jointsOut.elbow_L.x - jointsOut.shoulder_L.x),
      fore_L:  Math.atan2(jointsOut.wrist_L.y - jointsOut.elbow_L.y, jointsOut.wrist_L.x - jointsOut.elbow_L.x),
      hand_L:  Math.atan2(jointsOut.grip_L.y - jointsOut.wrist_L.y, jointsOut.grip_L.x - jointsOut.wrist_L.x),
      thigh_L: Math.atan2(jointsOut.knee_L.y - jointsOut.hip_L.y, jointsOut.knee_L.x - jointsOut.hip_L.x),
      shin_L:  Math.atan2(jointsOut.ankle_L.y - jointsOut.knee_L.y, jointsOut.ankle_L.x - jointsOut.knee_L.x),
      foot_L:  Math.atan2(jointsOut.sole_L.y - jointsOut.ankle_L.y, jointsOut.sole_L.x - jointsOut.ankle_L.x)
    };

    var rodAngleOut = mirrored ? mirrorAngle(rodCanonicalAngle) : rodCanonicalAngle;
    var rodAnchor = clonePoint(jointsOut.grip_L);
    var rodTip = {
      x: rodAnchor.x + Math.cos(rodAngleOut) * rodLengthPx,
      y: rodAnchor.y + Math.sin(rodAngleOut) * rodLengthPx
    };

    return {
      joints: jointsOut,
      canonicalJoints: canonical,
      boneAngles: boneAngles,
      partAnglesDelta: {
        upper_L: mirrored ? -upperAngle : upperAngle,
        fore_L:  mirrored ? -foreAngle : foreAngle,
        hand_L:  mirrored ? -handAngle : handAngle,
        thigh_L: mirrored ? -thighAngle : thighAngle,
        shin_L:  mirrored ? -shinAngle : shinAngle,
        foot_L:  mirrored ? -footAngle : footAngle
      },
      testRod: {
        anchorX: rodAnchor.x,
        anchorY: rodAnchor.y,
        tipX: rodTip.x,
        tipY: rodTip.y,
        angleRad: rodAngleOut,
        lengthPx: rodLengthPx
      }
    };
  }

  function drawTaperedCapsule(ctx, p0, p1, r0, r1, cap0, cap1, fill, stroke, accent) {
    var dx = p1.x - p0.x;
    var dy = p1.y - p0.y;
    var len = Math.hypot(dx, dy);
    if (len < 0.001) return;
    var angle = Math.atan2(dy, dx);

    ctx.save();
    ctx.translate(p0.x, p0.y);
    ctx.rotate(angle);

    var startX = -(cap0 || 0);
    var endX = len + (cap1 || 0);

    ctx.beginPath();
    ctx.arc(startX, 0, r0, Math.PI * 0.5, Math.PI * 1.5, false);
    ctx.lineTo(endX, -r1);
    ctx.arc(endX, 0, r1, -Math.PI * 0.5, Math.PI * 0.5, false);
    ctx.closePath();

    ctx.fillStyle = fill;
    ctx.fill();

    if (accent) {
      ctx.save();
      ctx.clip();
      ctx.fillStyle = accent;
      ctx.fillRect(startX - r0, -r0, endX - startX + r0 + r1, r0 * 0.72);
      ctx.restore();
    }

    ctx.lineWidth = 2.2;
    ctx.lineJoin = "round";
    ctx.strokeStyle = stroke;
    ctx.stroke();

    // Overlap socket joint ring at start pivot
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(2.5, r0 * 0.35), 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(52, 41, 33, 0.28)";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.restore();
  }

  function drawFootSilhouette(ctx, ankle, sole, deltaAngle, mirrored, style) {
    // Base vector in canonical front_3q from ankle (264,449) to sole (258,495)
    var dx = sole.x - ankle.x;
    var dy = sole.y - ankle.y;
    var len = Math.hypot(dx, dy);
    var baseAngle = Math.atan2(dy, dx);
    var dirSign = mirrored ? -1 : 1;

    ctx.save();
    ctx.translate(ankle.x, ankle.y);
    ctx.rotate(baseAngle);

    // Boot shape oriented along ankle->sole axis, toe pointing forward (-X in front_3q, which is +Y-side in rotated frame)
    // Because ankle->sole goes slightly left (+PI/2 + 0.13), local +Y points left-down (toe direction) in unmirrored frame.
    // Let's draw in local ankle-centered coordinates rotated ONLY by deltaAngle for crisp flat-sole grounding!
    ctx.restore();

    ctx.save();
    ctx.translate(ankle.x, ankle.y);
    ctx.rotate(deltaAngle);

    // In local ankle-centered frame (vertical +Y down):
    // sole_L relative to ankle_L in canonical front_3q is (-6, 46); mirrored is (+6, 46)
    var sX = dirSign * (-6);
    var sY = 46;
    var toeX = dirSign * (-28);
    var heelX = dirSign * 13;

    ctx.beginPath();
    ctx.moveTo(dirSign * (-9), -2);
    ctx.quadraticCurveTo(dirSign * (-11), 22, toeX + dirSign * 5, 34);
    ctx.quadraticCurveTo(toeX - dirSign * 3, 42, toeX + dirSign * 3, sY);
    ctx.lineTo(sX, sY);
    ctx.lineTo(heelX, sY - 1);
    ctx.quadraticCurveTo(heelX + dirSign * 2, 24, dirSign * 9, -2);
    ctx.closePath();

    ctx.fillStyle = style.fill;
    ctx.fill();

    // Sole rim highlight
    ctx.beginPath();
    ctx.moveTo(toeX + dirSign * 3, sY - 3);
    ctx.lineTo(heelX - dirSign * 1, sY - 3.5);
    ctx.strokeStyle = style.accent;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    ctx.lineWidth = 2.2;
    ctx.lineJoin = "round";
    ctx.strokeStyle = style.stroke;
    ctx.stroke();

    ctx.restore();
    void len;
  }

  function drawHandSilhouette(ctx, wrist, grip, deltaAngle, mirrored, style) {
    var dirSign = mirrored ? -1 : 1;
    ctx.save();
    ctx.translate(wrist.x, wrist.y);
    ctx.rotate(deltaAngle);

    // Palm from wrist (0,0) through grip (0,13) to finger bottom (0,20)
    ctx.beginPath();
    ctx.ellipse(0, 10, 8.6, 11.0, 0, 0, Math.PI * 2);
    ctx.fillStyle = style.fill;
    ctx.fill();
    ctx.lineWidth = 2.1;
    ctx.strokeStyle = style.stroke;
    ctx.stroke();

    // Thumb bump facing front (-X in front_3q, +X when mirrored)
    ctx.beginPath();
    ctx.ellipse(dirSign * (-6.8), 8.5, 3.6, 5.2, dirSign * 0.35, 0, Math.PI * 2);
    ctx.fillStyle = style.fill;
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = style.stroke;
    ctx.stroke();

    ctx.restore();
  }

  function drawCrossMarker(ctx, pt, color, size, label) {
    var r = size || 6;
    ctx.save();
    ctx.strokeStyle = color || "#c85c38";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(pt.x - r, pt.y);
    ctx.lineTo(pt.x + r, pt.y);
    ctx.moveTo(pt.x, pt.y - r);
    ctx.lineTo(pt.x, pt.y + r);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = "#fbf6ea";
    ctx.fill();
    ctx.stroke();

    if (label) {
      ctx.font = "600 10px monospace";
      ctx.fillStyle = "#342921";
      ctx.fillText(label, pt.x + r + 3, pt.y + 3);
    }
    ctx.restore();
  }

  function drawTestRod(ctx, rod) {
    ctx.save();
    ctx.translate(rod.anchorX, rod.anchorY);
    ctx.rotate(rod.angleRad);

    // Shaft extending from -14 behind grip_L to +rod.lengthPx
    ctx.beginPath();
    ctx.roundRect(-14, -3.2, rod.lengthPx + 14, 6.4, 3.2);
    ctx.fillStyle = "#b87c36";
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = "#342921";
    ctx.stroke();

    // Brass tip
    ctx.beginPath();
    ctx.moveTo(rod.lengthPx - 2, -5.5);
    ctx.lineTo(rod.lengthPx + 11, 0);
    ctx.lineTo(rod.lengthPx - 2, 5.5);
    ctx.closePath();
    ctx.fillStyle = "#e0b354";
    ctx.fill();
    ctx.stroke();

    // Graduated ticks along rod
    ctx.strokeStyle = "rgba(52, 41, 33, 0.55)";
    ctx.lineWidth = 1.2;
    for (var tx = 20; tx < rod.lengthPx - 8; tx += 18) {
      ctx.beginPath();
      ctx.moveTo(tx, -3);
      ctx.lineTo(tx, 3);
      ctx.stroke();
    }

    // Exact grip_L anchor ring
    ctx.beginPath();
    ctx.arc(0, 0, 5.4, 0, Math.PI * 2);
    ctx.fillStyle = "#c85c38";
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = "#fbf6ea";
    ctx.stroke();

    ctx.restore();
  }

  function drawScaffold(ctx, joints) {
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = "rgba(95, 79, 66, 0.45)";
    ctx.lineWidth = 2.0;

    // Ground line at root.y
    ctx.beginPath();
    ctx.moveTo(joints.root.x - 64, joints.root.y);
    ctx.lineTo(joints.root.x + 64, joints.root.y);
    ctx.stroke();

    // Spine & pelvis links (non-part structural guide)
    ctx.beginPath();
    ctx.moveTo(joints.root.x, joints.root.y);
    ctx.lineTo(joints.hip.x, joints.hip.y);
    ctx.lineTo(joints.shoulder_L.x, joints.shoulder_L.y);
    ctx.moveTo(joints.hip.x, joints.hip.y);
    ctx.lineTo(joints.hip_L.x, joints.hip_L.y);
    ctx.stroke();
    ctx.setLineDash([]);

    // Ground root marker diamond
    ctx.fillStyle = "rgba(200, 92, 56, 0.25)";
    ctx.strokeStyle = "#c85c38";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(joints.root.x, joints.root.y - 6);
    ctx.lineTo(joints.root.x + 6, joints.root.y);
    ctx.lineTo(joints.root.x, joints.root.y + 6);
    ctx.lineTo(joints.root.x - 6, joints.root.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function drawCroppedPartImage(ctx, meta, pivotPt, deltaAngle, mirrored) {
    var img = meta.image;
    if (!img) return false;
    var cropW = meta.crop ? meta.crop.w : img.width;
    var cropH = meta.crop ? meta.crop.h : img.height;

    ctx.save();
    ctx.translate(pivotPt.x, pivotPt.y);
    ctx.rotate(deltaAngle);
    if (mirrored) {
      // Per-part bitmap flip only (never an outer character-level ctx.scale(-1, 1))
      ctx.scale(-1, 1);
    }
    ctx.drawImage(img, -meta.localPivot.x, -meta.localPivot.y, cropW, cropH);
    ctx.restore();
    return true;
  }

  function createRig(def, assets) {
    var rigDef = def || PLAYER_DEF;
    var baseJoints = rigDef.joints || REF_JOINTS;
    var partMeta = resolvePartMeta(rigDef, assets);

    var state = {
      action: "stop",
      elapsed: 0,
      paused: false,
      mirrored: false,
      worldX: 0,
      worldY: 0,
      heightU: rigDef.heightU || DEFAULT_HEIGHT_U,
      appearance: {
        showScaffold: true,
        showSockets: true,
        showTestRod: true,
        showSocketLabels: false,
        partTints: {}
      },
      motion: null,
      pose: null
    };

    function recomputePose() {
      state.motion = evaluateMotion(state.action, state.elapsed);
      state.pose = computePose(baseJoints, partMeta, state.motion, state.mirrored);
    }

    recomputePose();

    function update(dt, input) {
      var inp = input || {};
      var paused = !!inp.paused;
      state.paused = paused;

      if (typeof inp.x === "number" && Number.isFinite(inp.x)) state.worldX = inp.x;
      if (typeof inp.y === "number" && Number.isFinite(inp.y)) state.worldY = inp.y;
      if (typeof inp.heightU === "number" && Number.isFinite(inp.heightU) && inp.heightU > 0) {
        state.heightU = inp.heightU;
      }

      if (typeof inp.action === "string" && inp.action) {
        state.action = inp.action;
      }

      if (typeof inp.mirrored === "boolean") {
        state.mirrored = inp.mirrored;
      } else if (typeof inp.aimX === "number" && Math.abs(inp.aimX) >= 0.25) {
        state.mirrored = inp.aimX > 0;
      } else if (typeof inp.moveX === "number" && Math.abs(inp.moveX) >= 0.25) {
        state.mirrored = inp.moveX > 0;
      }

      if (typeof inp.elapsed === "number" && Number.isFinite(inp.elapsed)) {
        state.elapsed = Math.max(0, inp.elapsed);
      } else if (!paused && typeof dt === "number" && Number.isFinite(dt) && dt > 0) {
        state.elapsed += dt;
      }

      recomputePose();
      return getState();
    }

    function draw(ctx, x, y, heightU) {
      if (!ctx) return;
      var drawX = typeof x === "number" ? x : state.worldX;
      var drawY = typeof y === "number" ? y : state.worldY;
      var drawH = typeof heightU === "number" && heightU > 0 ? heightU : state.heightU;
      var scale = drawH / REF_SIZE;
      var r = state.pose.joints.root;

      // Record world draw anchor for socket queries without advancing animation time.
      state.worldX = drawX;
      state.worldY = drawY;
      state.heightU = drawH;

      ctx.save();
      ctx.translate(drawX, drawY);
      ctx.scale(scale, scale);
      ctx.translate(-r.x, -r.y);

      var j = state.pose.joints;
      var d = state.pose.partAnglesDelta;
      var app = state.appearance;

      if (app.showScaffold) {
        drawScaffold(ctx, j);
      }

      // Draw 6 parts in back-to-front order (leg behind arm in front_3q)
      for (var i = 0; i < PROTOTYPE_PARTS.length; i++) {
        var partName = PROTOTYPE_PARTS[i];
        var meta = partMeta[partName];
        var style = meta.style;
        var p0 = j[style.start];
        var p1 = j[style.end];
        var fillOverride = (app.partTints && app.partTints[partName]) || style.fill;

        if (meta.image) {
          drawCroppedPartImage(ctx, meta, p0, d[partName], state.mirrored);
        } else if (partName === "foot_L") {
          drawFootSilhouette(ctx, p0, p1, d.foot_L, state.mirrored, {
            fill: fillOverride,
            stroke: style.stroke,
            accent: style.accent
          });
        } else if (partName === "hand_L") {
          drawHandSilhouette(ctx, p0, p1, d.hand_L, state.mirrored, {
            fill: fillOverride,
            stroke: style.stroke,
            accent: style.accent
          });
        } else {
          drawTaperedCapsule(
            ctx,
            p0,
            p1,
            style.rStart,
            style.rEnd,
            style.capStart,
            style.capEnd,
            fillOverride,
            style.stroke,
            style.accent
          );
        }
      }

      if (app.showTestRod) {
        drawTestRod(ctx, state.pose.testRod);
      }

      if (app.showSockets) {
        var socketList = [
          "root", "shoulder_L", "elbow_L", "wrist_L",
          "grip_L", "hip_L", "knee_L", "ankle_L", "sole_L"
        ];
        for (var s = 0; s < socketList.length; s++) {
          var sName = socketList[s];
          var isPrimary = sName === "elbow_L" || sName === "wrist_L" || sName === "knee_L" || sName === "root" || sName === "grip_L";
          drawCrossMarker(
            ctx,
            j[sName],
            sName === "grip_L" ? "#b87c36" : (isPrimary ? "#c85c38" : "#3f7a88"),
            isPrimary ? 7 : 5,
            app.showSocketLabels ? sName : ""
          );
        }
      }

      ctx.restore();
    }

    function setAppearance(data) {
      if (!data || typeof data !== "object") return;
      if (typeof data.showScaffold === "boolean") state.appearance.showScaffold = data.showScaffold;
      if (typeof data.showSockets === "boolean") state.appearance.showSockets = data.showSockets;
      if (typeof data.showTestRod === "boolean") state.appearance.showTestRod = data.showTestRod;
      if (typeof data.showSocketLabels === "boolean") state.appearance.showSocketLabels = data.showSocketLabels;
      if (data.partTints && typeof data.partTints === "object") {
        var keys = Object.keys(data.partTints);
        for (var i = 0; i < keys.length; i++) {
          state.appearance.partTints[keys[i]] = data.partTints[keys[i]];
        }
      }
    }

    function getSocket(name, originX, originY, heightU) {
      var pt = state.pose.joints[name];
      if (!pt) return null;
      var ox = typeof originX === "number" ? originX : state.worldX;
      var oy = typeof originY === "number" ? originY : state.worldY;
      var h = typeof heightU === "number" && heightU > 0 ? heightU : state.heightU;
      var world = pxToWorldU(pt, ox, oy, h, state.pose.joints.root);
      var angle = 0;
      if (name === "shoulder_L") angle = state.pose.boneAngles.upper_L;
      else if (name === "elbow_L") angle = state.pose.boneAngles.fore_L;
      else if (name === "wrist_L") angle = state.pose.boneAngles.hand_L;
      else if (name === "grip_L") angle = state.pose.testRod.angleRad;
      else if (name === "hip_L") angle = state.pose.boneAngles.thigh_L;
      else if (name === "knee_L") angle = state.pose.boneAngles.shin_L;
      else if (name === "ankle_L" || name === "sole_L") angle = state.pose.boneAngles.foot_L;

      return {
        x: world.x,
        y: world.y,
        px: pt.x,
        py: pt.y,
        angle: angle
      };
    }

    function getJointsRaw() {
      var out = {};
      var keys = Object.keys(state.pose.joints);
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        out[k] = { x: state.pose.joints[k].x, y: state.pose.joints[k].y };
      }
      return out;
    }

    function getState() {
      var rod = state.pose.testRod;
      var grip = state.pose.joints.grip_L;
      var anchorErrorPx = Math.hypot(rod.anchorX - grip.x, rod.anchorY - grip.y);
      return {
        action: state.action,
        elapsed: state.elapsed,
        paused: state.paused,
        mirrored: state.mirrored,
        facing: state.mirrored ? "front_3q_r" : "front_3q",
        worldX: state.worldX,
        worldY: state.worldY,
        heightU: state.heightU,
        scaleUPerPx: state.heightU / REF_SIZE,
        elbowFlexDeg: state.motion.elbowFlexDeg,
        kneeFlexDeg: state.motion.kneeFlexDeg,
        boneAnglesDeg: {
          upper_L: state.pose.boneAngles.upper_L * RAD_TO_DEG,
          fore_L: state.pose.boneAngles.fore_L * RAD_TO_DEG,
          hand_L: state.pose.boneAngles.hand_L * RAD_TO_DEG,
          thigh_L: state.pose.boneAngles.thigh_L * RAD_TO_DEG,
          shin_L: state.pose.boneAngles.shin_L * RAD_TO_DEG,
          foot_L: state.pose.boneAngles.foot_L * RAD_TO_DEG
        },
        testRod: {
          anchorX: rod.anchorX,
          anchorY: rod.anchorY,
          tipX: rod.tipX,
          tipY: rod.tipY,
          angleRad: rod.angleRad,
          angleDeg: rod.angleRad * RAD_TO_DEG,
          anchorErrorPx: anchorErrorPx
        }
      };
    }

    return {
      update: update,
      draw: draw,
      setAppearance: setAppearance,
      getSocket: getSocket,
      getJointsRaw: getJointsRaw,
      getState: getState
    };
  }

  var api = {
    VERSION: "0.1.0-rig01",
    REF_SIZE: REF_SIZE,
    DEFAULT_HEIGHT_U: DEFAULT_HEIGHT_U,
    PLAYER_SCALE_U_PER_PX: DEFAULT_HEIGHT_U / REF_SIZE,
    REF_JOINTS: REF_JOINTS,
    PROTOTYPE_PARTS: PROTOTYPE_PARTS,
    PLAYER_DEF: PLAYER_DEF,
    createRig: createRig,
    mirrorX: mirrorX,
    mirrorPoint: mirrorPoint,
    mirrorCropRect: mirrorCropRect,
    applyCropOffset: applyCropOffset,
    restoreFromCropOffset: restoreFromCropOffset,
    pxToWorldU: pxToWorldU,
    worldUToPx: worldUToPx
  };

  if (typeof window !== "undefined") window.MOSSVALE_CHAR_RIG = api;
  if (typeof globalThis !== "undefined") globalThis.MOSSVALE_CHAR_RIG = api;
  if (typeof global !== "undefined") global.MOSSVALE_CHAR_RIG = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (rootScope && typeof rootScope === "object" && !rootScope.MOSSVALE_CHAR_RIG) {
    rootScope.MOSSVALE_CHAR_RIG = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : this));
