// MOSSVALE 2.5D Watercolor + Y-Sorted Vertical Slice (Astra Spec 1.0 compliant)
(function () {
  const USE_TERRACE = Boolean(window.TERRACE_WORLD) && !/(?:^|[?&])legacy=1(?:&|$)/i.test(String(window.location?.search || ""));
  const TW = USE_TERRACE ? window.TERRACE_WORLD : null;
  const DEBUG_WALK = /(?:^|[?&])debugWalk=1(?:&|$)/i.test(String(window.location?.search || ""));
  const WORLD_W = USE_TERRACE ? TW.WORLD_W : window.SCENE.WORLD_W;
  const WORLD_H = USE_TERRACE ? TW.WORLD_H : window.SCENE.WORLD_H;
  const BRIDGE = USE_TERRACE ? TW.WEST_BRIDGE : window.SCENE.BRIDGE;
  const PROPS = USE_TERRACE ? TW.PROPS : window.SCENE.PROPS;
  const LANTERNS = USE_TERRACE ? [] : window.SCENE.LANTERNS;
  const riverCenterX = USE_TERRACE ? TW.westBrookCenterX : window.SCENE.riverCenterX;
  const riverHalfW = USE_TERRACE ? (() => 28) : window.SCENE.riverHalfW;
  const loadAll = USE_TERRACE ? TW.loadAll : window.SCENE.loadAll;
  const { bakeTerrain, createPaperCanvas } = window.SCENE;

  // Common 16:9 World Viewport Contract (Astra §2)
  const VIEW_W = 1280;
  const VIEW_H = 720;
  const HALF_W = VIEW_W / 2;
  const HALF_H = VIEW_H / 2;
  const SAVE_KEY = "mossvale_2d_save_v1";
  const SAVE_VERSION = 2;
  const MAP_ID = "wind_canal_intro";

  const stageFrame = document.getElementById("stage-frame");
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const ui = {
    veil: document.getElementById("loading-veil"),
    loadText: document.getElementById("loading-text"),
    loadFill: document.getElementById("loading-fill"),
    lv: document.getElementById("hud-lv"),
    gold: document.getElementById("hud-gold"),
    hpFill: document.getElementById("hud-hp-fill"),
    hpText: document.getElementById("hud-hp-text"),
    mpFill: document.getElementById("hud-mp-fill"),
    mpText: document.getElementById("hud-mp-text"),
    xpFill: document.getElementById("hud-xp-fill"),
    target: document.getElementById("hud-target"),
    targetName: document.getElementById("hud-target-name"),
    targetLv: document.getElementById("hud-target-lv"),
    targetHpWrap: document.getElementById("hud-target-hp-wrap"),
    targetHpFill: document.getElementById("hud-target-hp-fill"),
    questPanel: document.getElementById("hud-quests"),
    questPanelToggle: document.getElementById("btn-quest-panel-toggle"),
    questList: document.getElementById("hud-quest-list"),
    questCount: document.getElementById("hud-quest-count"),
    log: document.getElementById("hud-log"),
    logToggle: document.getElementById("btn-log-toggle"),
    logLabel: document.getElementById("log-toggle-label"),
    interact: document.getElementById("interact-pill"),
    touchInteract: document.getElementById("touch-interact"),
    atk: document.getElementById("stat-atk"),
    def: document.getElementById("stat-def"),
    copper: document.getElementById("stat-copper"),
    potionCount: document.getElementById("slot-potion-count"),
    toasts: document.getElementById("toast-stack"),
    edgeInd: document.getElementById("edge-indicators"),
    saveInd: document.getElementById("save-indicator"),
    portraitGuard: document.getElementById("portrait-guard"),
    btnPortraitSave: document.getElementById("btn-portrait-save"),
    modal: document.getElementById("modal-backdrop"),
    modalTitle: document.getElementById("modal-title"),
    modalBody: document.getElementById("modal-body"),
    modalClose: document.getElementById("modal-close"),
    timeIcon: document.getElementById("time-icon"),
    timeLabel: document.getElementById("time-label"),
    heroLabel: document.getElementById("hero-label"),
    btnHero: document.getElementById("btn-hero"),
    btnTime: document.getElementById("btn-time"),
    btnWeather: document.getElementById("btn-weather"),
    btnBag: document.getElementById("btn-bag"),
    btnQuests: document.getElementById("btn-quests"),
    btnSound: document.getElementById("btn-sound"),
    btnPause: document.getElementById("btn-pause"),
    stick: document.getElementById("touch-stick"),
    knob: document.getElementById("touch-knob"),
  };

  let assets = null;
  let terrainCanvas = null;
  let terrainTiles = null;
  let paperPattern = null;
  let waterPattern = null;
  let bridgeDeckPattern = null;
  let riverMaskPath = null;
  let giantSlimeCache = null;
  let fgCanopyCanvas = null;
  let fgLeafCanvas = null;

  // Display geometry (derived strictly from safe container inner CSS size)
  const display = { cssW: 1280, cssH: 720, scale: 1, bufW: 1280, bufH: 720, dpr: 1, compact: false, portrait: false };

  const TIME_MODES = [
    { id: "day",  label: "朝昼", icon: "☀" },
    { id: "dusk", label: "夕暮", icon: "🌇" },
    { id: "night", label: "夜",  icon: "🌙" },
  ];

  const HERO_VARIANTS = {
    a: {
      id: "a", label: "A少女", assetKey: "playerNbA",
      walkKeys: ["playerNbAWalk", "playerNbAWalk2"],
      dodgeKey: "playerNbADodge",
      slashKey: "playerNbASlash",
      rig: { torso: "playerNbATorso", legFar: "playerNbALegFar", legNear: "playerNbALegNear", farHip: [228, 392], nearHip: [284, 392], splitY: 408 },
      h: 94, anchorY: 0.9688,
    },
    b: {
      id: "b", label: "B少年", assetKey: "playerNbB",
      walkKeys: ["playerNbBWalk", "playerNbBWalk2"],
      dodgeKey: "playerNbBDodge",
      slashKey: "playerNbBSlash",
      rig: { torso: "playerNbBTorso", legFar: "playerNbBLegFar", legNear: "playerNbBLegNear", farHip: [222, 366], nearHip: [276, 366], splitY: 378 },
      h: 94, anchorY: 0.9688,
    },
    old: { id: "old", label: "旧", assetKey: "playerDoll", h: 82, anchorY: 0.9688 },
  };

  function parseHeroFromSearch(search) {
    const m = String(search || "").match(/(?:^|[?&])hero=(a|b|old)(?:&|$)/i);
    return m ? m[1].toLowerCase() : "a";
  }

  const CARD_DEFS = {
    moss_slime: { id: "moss_slime", name: "苔スライムのカード", desc: "攻撃命中時 HP +4 回復・ATK +3", atk: 3, leech: 4 },
    dew_wisp:   { id: "dew_wisp",   name: "露ボタルのカード",   desc: "30%で周囲へ連鎖光弾・ATK +5", atk: 5, chain: true },
    wind_gale:  { id: "wind_gale",  name: "風の羽根のカード",   desc: "会心率 +18%・回避CD -0.25秒・ATK +4", atk: 4, crit: 0.18, dodgeCdReduce: 0.25 },
    stone_ward: { id: "stone_ward", name: "苔石の守りのカード", desc: "DEF +8・被ダメ軽減・ATK +2", atk: 2, def: 8 },
  };
  const WEAPON_TIERS = [
    { tier: 0, name: "見習いの剣", atkBonus: 0, copper: 0, jelly: 0, herbs: 0, gold: 0, slashColor: "#fff6d8" },
    { tier: 1, name: "銅の刃",     atkBonus: 6, copper: 5, jelly: 0, herbs: 0, gold: 100, slashColor: "#ffd1a1" },
    { tier: 2, name: "風継ぎの刃", atkBonus: 14, copper: 6, jelly: 5, herbs: 0, gold: 240, slashColor: "#b8f2ea" },
    { tier: 3, name: "苔石の大剣", atkBonus: 24, copper: 8, jelly: 0, herbs: 5, gold: 420, slashColor: "#d8f79e" },
  ];

  const SIGNPOST = USE_TERRACE ? TW.SIGNPOST : { x: 716, y: 604, radius: 84 };
  const CHESTS = USE_TERRACE ? TW.CHESTS : [
    { id: "windmill_chest_1", name: "古い宝箱", x: 1354, y: 526, radius: 84 },
  ];
  const GATE_PREVIEW = USE_TERRACE ? TW.GATE_PREVIEW : { x: 1628, y: 560, radius: 84 };
  const WORKSHOP_POS = USE_TERRACE ? TW.WORKSHOP_POS : { x: 520, y: 520, radius: 90 };

  function defaultQuests() {
    return [
      { id: "slime", title: "草原の苔払い", label: "苔スライム討伐", cur: 0, req: 3, done: false, rewardGold: 75, rewardXp: 40 },
      { id: "party", title: "川辺の露草と仲間集め", objectives: [
        { key: "pt", label: "冒険者をPTに誘う", cur: 0, req: 1 },
        { key: "herb", label: "川辺の露草を採取", cur: 0, req: 2 },
      ], done: false, rewardGold: 90, rewardXp: 45 },
      { id: "windmill", title: "風車の異変", objectives: [
        { key: "boss", label: "大苔スライムを倒す", cur: 0, req: 1 },
      ], done: false, rewardGold: 160, rewardXp: 70, rewardCopper: 3 },
      { id: "chest", title: "風車小屋の忘れ物", objectives: [
        { key: "chest", label: "古い宝箱を見つける", cur: 0, req: 1 },
      ], done: false, rewardGold: 60, rewardXp: 40 },
      { id: "delivery", title: "トーマの届け物", objectives: [
        { key: "pickup", label: "トーマから荷物を受け取る", cur: 0, req: 1 },
        { key: "deliver", label: "東の古石門へ届ける", cur: 0, req: 1 },
      ], done: false, rewardGold: 120, rewardXp: 60 },
    ];
  }

  const state = {
    started: false,
    paused: false,
    pauseReasons: new Set(),
    activeModalReason: "",
    rngState: 0x5A17C0DE,
    killSeq: 0,
    saveLoadBlocked: false,
    lastLoadError: null,
    lastSaveError: null,
    timeIdx: 0,
    heroVariant: parseHeroFromSearch(window.location?.search),
    rain: false,
    combatClock: 0,
    hitstop: 0,
    shake: 0,
    bladeAngle: 0,
    logOpen: true,
    cam: USE_TERRACE ? { x: TW.SPAWN.x, y: TW.SPAWN.y } : { x: 696, y: 644 },
    player: {
      x: USE_TERRACE ? TW.SPAWN.x : 696, y: USE_TERRACE ? TW.SPAWN.y : 668,
      dir: "e", facing: "se", walkTime: 0, moving: false,
      lv: 1, xp: 0, nextXp: 140,
      hp: 128, maxHp: 128, mp: 60, maxMp: 60,
      baseAtk: 21, baseDef: 7, gold: 50,
      dodgeTimer: 0, dodgeCd: 0, dodgeDx: 1, dodgeDy: 0,
      invuln: 0, hurtFlash: 0, downTimer: 0, attackAnim: 0, attackAngle: 0,
      counterTimer: 0,
      cds: [0, 0, 0, 0],
      dest: null,
      copper: 0, herbs: 0, jelly: 0,
      potions: 0, weaponTier: 0, cardSlots: 1,
      cardsOwned: [],
      equippedCards: [],
    },
    companion: {
      name: "ミエル", title: "ミエル・風の運び手", lv: 1,
      x: USE_TERRACE ? TW.MIEL_HOME.x : 626, y: USE_TERRACE ? TW.MIEL_HOME.y : 618, dir: "se", joined: false, moving: false, walkTime: 0,
      attackCd: 0, healCd: 0, manualHealCd: 0, castAnim: 0, bob: 0,
    },
    courier: {
      name: "配達人トーマ", x: 640, y: 1428, wpIdx: 1, pauseT: 0, walkTime: 0, dir: 1, moving: true,
      waypoints: [
        { x: 562, y: 1456 },
        { x: 744, y: 1424 },
        { x: 966, y: 1368 },
        { x: 1094, y: 1446 },
        { x: 966, y: 1368 },
        { x: 744, y: 1424 },
      ],
    },
    enemies: [],
    drops: [],
    projectiles: [],
    slashes: [],
    particles: [],
    floats: [],
    ripples: [],
    motes: [],
    ghosts: [],
    butterflies: [],
    birds: [],
    raindrops: [],
    gatherNodes: [],
    openedChests: [],
    quests: defaultQuests(),
    targetId: null,
    nearestInteract: null,
    autoSaveTimer: 0,
  };

  function getAtk() {
    let cardAtk = 0;
    for (const cid of state.player.equippedCards) {
      if (CARD_DEFS[cid]) cardAtk += CARD_DEFS[cid].atk;
    }
    const wt = WEAPON_TIERS[Math.min(WEAPON_TIERS.length - 1, Math.max(0, state.player.weaponTier || 0))];
    return state.player.baseAtk + wt.atkBonus + cardAtk;
  }
  function getDef() {
    let cardDef = 0;
    for (const cid of state.player.equippedCards) {
      if (CARD_DEFS[cid]?.def) cardDef += CARD_DEFS[cid].def;
    }
    return state.player.baseDef + cardDef;
  }

  function addLog(text, kind = "") {
    const now = new Date();
    const t = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const el = document.createElement("div");
    el.className = "log-entry " + kind;
    el.innerHTML = `<span class="log-time">${t}</span>${text}`;
    ui.log.appendChild(el);
    while (ui.log.children.length > 40) ui.log.firstChild.remove();
    ui.log.scrollTop = ui.log.scrollHeight;
  }

  function toast(text, kind = "") {
    if (!ui.toasts) return;
    // Deduplicate identical active toasts so rapid [F] presses never stack duplicates
    const existing = Array.from(ui.toasts.children).find(n => n.textContent === text);
    if (existing) existing.remove();
    while (ui.toasts.children.length >= 3) ui.toasts.firstChild.remove();
    const el = document.createElement("div");
    el.className = "toast " + kind;
    el.textContent = text;
    ui.toasts.appendChild(el);
    setTimeout(() => { el.style.opacity = "0"; el.style.transition = "opacity 0.35s"; }, 2100);
    setTimeout(() => el.remove(), 2500);
  }

  // Exact bidirectional viewport <-> world conversion (Astra §2: NO DPR multiplication!)
  function screenToWorld(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const rx = (clientX - rect.left) / rect.width;
    const ry = (clientY - rect.top) / rect.height;
    return {
      inside: clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom,
      x: state.cam.x + (rx - 0.5) * VIEW_W,
      y: state.cam.y + (ry - 0.5) * VIEW_H,
    };
  }
  function worldToScreen(wx, wy) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: rect.left + ((wx - state.cam.x) / VIEW_W + 0.5) * rect.width,
      y: rect.top + ((wy - state.cam.y) / VIEW_H + 0.5) * rect.height,
    };
  }

  // Layout & internal resolution contract (Astra §1–2)
  function updateLayout() {
    const root = document.getElementById("game-root");
    const cs = getComputedStyle(root);
    const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    const padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    const availW = Math.max(320, window.innerWidth - padX);
    const availH = Math.max(240, window.innerHeight - padY);

    const coarse = window.matchMedia?.("(pointer: coarse)")?.matches;
    const wasPortrait = display.portrait;
    display.portrait = availH > availW && availW < 640;
    display.compact = availH <= 500 || (coarse && availW <= 960);
    document.body.classList.toggle("compact-hud", display.compact);
    ui.portraitGuard.classList.toggle("hidden", !display.portrait);
    if (display.portrait && state.started) {
      setPaused(true, "portrait", false);
    } else if (wasPortrait && !display.portrait && state.pauseReasons.has("portrait")) {
      state.pauseReasons.delete("portrait");
      if (state.started) {
        state.pauseReasons.add("orientation");
        syncPauseState();
        if (state.pauseReasons.has("save_error") || state.saveLoadBlocked) {
          showSaveErrorModal(
            "保存データの読み込みエラー",
            state.lastLoadError || "保存データを確認できないため、元データを保護して停止しています。",
            retryLoadFromModal
          );
        } else {
          renderPauseModal();
        }
      } else {
        syncPauseState();
      }
    }

    const s = Math.min(availW / VIEW_W, availH / VIEW_H);
    display.scale = s;
    display.cssW = Math.round(VIEW_W * s);
    display.cssH = Math.round(VIEW_H * s);
    stageFrame.style.width = `${display.cssW}px`;
    stageFrame.style.height = `${display.cssH}px`;

    // Internal backing cap: PC Full HD (1920×1080), compact mobile (1600×900)
    const maxW = display.compact ? 1600 : 1920;
    const maxH = display.compact ? 900 : 1080;
    const dpr = window.devicePixelRatio || 1;
    display.dpr = dpr;
    const targetW = Math.min(maxW, Math.round(display.cssW * dpr));
    const targetH = Math.min(maxH, Math.round(display.cssH * dpr));
    // Preserve exact 16:9 ratio
    const k = Math.min(targetW / VIEW_W, targetH / VIEW_H);
    display.bufW = Math.max(640, Math.round(VIEW_W * k));
    display.bufH = Math.max(360, Math.round(VIEW_H * k));
    canvas.width = display.bufW;
    canvas.height = display.bufH;
  }
  window.addEventListener("resize", () => {
    updateLayout();
    clearInputs();
  });
  window.addEventListener("orientationchange", () => {
    clearInputs();
    setTimeout(updateLayout, 100);
    if (state.started) setPaused(true, "orientation", !display.portrait && ui.modal.classList.contains("hidden"));
  });
  updateLayout();

  // 0R-B: Deterministic seeded PRNG so drop/crit/AI rolls never re-roll across suspend/resume
  function nextRand() {
    let t = (state.rngState = ((state.rngState || 1) + 0x6D2B79F5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  // Save / Load (versioned, world units only — NO CSS/DPR/caches per Astra §5!)
  function serializeSave(saveMode = "progress") {
    const p = state.player;
    const c = state.companion;
    return {
      v: SAVE_VERSION,
      saveMode: saveMode === "suspend" ? "suspend" : "progress",
      mapId: MAP_ID,
      savedAt: Date.now(),
      timeIdx: state.timeIdx,
      rain: state.rain,
      rngState: state.rngState >>> 0,
      killSeq: state.killSeq || 0,
      combatClock: state.combatClock,
      bladeAngle: state.bladeAngle,
      targetId: state.targetId,
      player: {
        x: p.x, y: p.y,
        dir: p.dir, facing: p.facing,
        lv: p.lv, xp: p.xp, nextXp: p.nextXp,
        hp: p.downTimer > 0 ? p.hp : Math.ceil(p.hp),
        maxHp: p.maxHp,
        mp: p.mp, maxMp: p.maxMp,
        baseAtk: p.baseAtk, baseDef: p.baseDef, gold: p.gold,
        copper: p.copper, herbs: p.herbs, jelly: p.jelly,
        potions: p.potions, weaponTier: p.weaponTier, cardSlots: p.cardSlots,
        cardsOwned: [...p.cardsOwned], equippedCards: [...p.equippedCards],
        cds: [...p.cds],
        dodgeCd: p.dodgeCd, dodgeTimer: p.dodgeTimer,
        dodgeDx: p.dodgeDx, dodgeDy: p.dodgeDy,
        invuln: p.invuln, downTimer: p.downTimer, hurtFlash: p.hurtFlash,
      },
      companion: {
        joined: c.joined,
        x: c.x, y: c.y, dir: c.dir,
        attackCd: c.attackCd, healCd: c.healCd, manualHealCd: c.manualHealCd,
      },
      enemies: state.enemies.map(e => ({
        id: e.id, type: e.type,
        x: e.x, y: e.y, homeX: e.homeX, homeY: e.homeY,
        hp: e.hp, maxHp: e.maxHp,
        dead: !!e.dead, respawn: e.respawn,
        attackCd: e.attackCd, heavyCd: e.heavyCd,
        telegraph: e.telegraph, telegraphMax: e.telegraphMax, telegraphRadius: e.telegraphRadius,
        telegraphX: e.telegraphX, telegraphY: e.telegraphY,
        attackKind: e.attackKind,
        knockX: e.knockX, knockY: e.knockY, hitFlash: e.hitFlash,
        spawnGen: e.spawnGen || 1, awardedGen: e.awardedGen || 0, lastKillSeq: e.lastKillSeq || 0,
      })),
      projectiles: state.projectiles.map(pr => ({
        x: pr.x, y: pr.y, vx: pr.vx, vy: pr.vy,
        dmg: pr.dmg, life: pr.life, fromPlayer: !!pr.fromPlayer, color: pr.color,
      })),
      gatherNodes: state.gatherNodes.map(n => ({
        id: n.id, active: !!n.active, respawn: n.respawn,
      })),
      drops: state.drops.map(d => ({
        id: d.id, x: d.x, y: d.y, kind: d.kind, cardId: d.cardId || null,
        name: d.name, rare: !!d.rare, bob: d.bob,
        sourceEnemyId: d.sourceEnemyId || null, sourceSpawnGen: d.sourceSpawnGen || 0,
      })),
      openedChests: [...state.openedChests],
      quests: state.quests,
    };
  }

  function showSaveErrorModal(title, msg, onRetry) {
    state.pauseReasons.add("save_error");
    state.activeModalReason = "save_error";
    syncPauseState();
    clearInputs();
    ui.modalTitle.textContent = title;
    ui.modalBody.innerHTML = `
      <p style="color:#a63626;font-weight:700;">${msg}</p>
      <p style="margin-top:6px;font-size:12px;color:#5f4f42;">既存の保存データは消去せず保持しています。空き容量やブラウザ設定を確認して「再試行」してください。</p>
      <div style="margin-top:12px;">
        <button class="mini-btn" id="btn-save-retry">再試行</button>
      </div>
    `;
    const retryBtn = document.getElementById("btn-save-retry");
    if (retryBtn) {
      retryBtn.onclick = () => {
        if (onRetry) onRetry();
      };
    }
    ui.modal.classList.add("save-error-modal");
    ui.modal.classList.remove("hidden");
    refreshModalPadFocus(true);
  }

  function retryLoadFromModal() {
    const retryRes = loadGame();
    if (retryRes.ok) {
      state.cam = clampCam(state.player.x, state.player.y - 24);
      state.pauseReasons.delete("save_error");
      state.lastLoadError = null;
      syncPauseState();
      syncHud();
      toast("💾 セーブデータを復元しました");
      ui.modal.classList.remove("save-error-modal");
      closeModal();
    } else if (retryRes.reason === "empty") {
      state.saveLoadBlocked = false;
      state.lastLoadError = null;
      state.pauseReasons.delete("save_error");
      syncPauseState();
      ui.modal.classList.remove("save-error-modal");
      closeModal();
    } else {
      state.saveLoadBlocked = true;
      state.lastLoadError = retryRes.message || "保存データを読み込めませんでした。";
      showSaveErrorModal("保存データの読み込みエラー", state.lastLoadError, retryLoadFromModal);
    }
  }

  function saveGame(showBadge = false, saveMode = "progress", options = {}) {
    if (state.saveLoadBlocked) {
      if (!options.silent) {
        toast("読み込みエラー中のため既存セーブを保護しています");
        showSaveErrorModal(
          "保存保護中（読み込みエラー）",
          state.lastLoadError || "既存の保存データが破損または未対応形式のため、上書きを停止しています。",
          retryLoadFromModal
        );
      }
      return false;
    }
    try {
      const payload = JSON.stringify(serializeSave(saveMode));
      localStorage.setItem(SAVE_KEY, payload);
      state.lastSaveError = null;
      state.saveLoadBlocked = false;
      state.pauseReasons.delete("save_error");
      ui.modal.classList.remove("save-error-modal");
      syncPauseState();
      if (showBadge) {
        ui.saveInd.classList.remove("hidden");
        setTimeout(() => ui.saveInd.classList.add("hidden"), 1500);
      }
      return true;
    } catch (e) {
      console.warn("Save failed:", e);
      state.lastSaveError = e?.message || "保存に失敗しました";
      if (!options.silent) {
        showSaveErrorModal("保存エラー", `進行状況の保存に失敗しました（${state.lastSaveError}）。`, () => {
          const ok = saveGame(true, saveMode);
          if (ok) {
            state.pauseReasons.delete("save_error");
            syncPauseState();
            toast("💾 セーブしました！");
            closeModal();
          }
        });
      }
      return false;
    }
  }

  function clampNum(v, fb, min, max) {
    return Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : fb;
  }

  function validateV2Save(d) {
    if (d.saveMode !== "progress" && d.saveMode !== "suspend") {
      return { ok: false, message: "保存モード（saveMode）が不正です。" };
    }
    if (!Number.isFinite(d.rngState)) {
      return { ok: false, message: "乱数状態（rngState）が欠損しています。" };
    }
    const dp = d.player;
    const reqPlayerNums = [
      "x", "y", "hp", "maxHp", "mp", "maxMp", "lv", "xp", "nextXp",
      "baseAtk", "baseDef", "gold", "copper", "herbs", "jelly", "potions",
      "weaponTier", "cardSlots", "dodgeCd", "dodgeTimer", "dodgeDx", "dodgeDy",
      "invuln", "downTimer", "hurtFlash",
    ];
    for (const key of reqPlayerNums) {
      if (!Number.isFinite(dp[key])) {
        return { ok: false, message: `プレイヤー項目（${key}）が不正または欠損しています。` };
      }
    }
    if (!["n", "s", "e", "w"].includes(dp.dir) || !["n", "s", "e", "w", "ne", "nw", "se", "sw"].includes(dp.facing)) {
      return { ok: false, message: "プレイヤー向き情報が不正です。" };
    }
    if (!Array.isArray(dp.cardsOwned) || !Array.isArray(dp.equippedCards) || !Array.isArray(dp.cds) || dp.cds.length !== 4 || !dp.cds.every(Number.isFinite)) {
      return { ok: false, message: "プレイヤー配列データ（cds/cards）が不正です。" };
    }
    if (!d.companion || typeof d.companion !== "object" || typeof d.companion.joined !== "boolean") {
      return { ok: false, message: "仲間データが不正または欠損しています。" };
    }
    for (const key of ["x", "y", "attackCd", "healCd", "manualHealCd"]) {
      if (!Number.isFinite(d.companion[key])) {
        return { ok: false, message: `仲間項目（${key}）が不正です。` };
      }
    }
    if (!Array.isArray(d.enemies) || d.enemies.length > state.enemies.length) {
      return { ok: false, message: "敵配列データが不正または欠損しています。" };
    }
    for (const baseEnemy of state.enemies) {
      const se = d.enemies.find(item => item && item.id === baseEnemy.id);
      if (!se) continue; // Forward-compatible: newly added world enemies keep fresh defaults
      if (se.type !== baseEnemy.type || typeof se.dead !== "boolean") {
        return { ok: false, message: `敵データ（${baseEnemy.id}）が不正または欠損しています。` };
      }
      const reqEnemyNums = [
        "x", "y", "homeX", "homeY", "hp", "maxHp", "respawn",
        "attackCd", "heavyCd", "telegraph", "telegraphMax", "telegraphRadius",
        "telegraphX", "telegraphY", "knockX", "knockY", "hitFlash", "spawnGen", "awardedGen",
      ];
      for (const k of reqEnemyNums) {
        if (!Number.isFinite(se[k])) {
          return { ok: false, message: `敵項目（${baseEnemy.id}.${k}）が不正です。` };
        }
      }
      if (se.attackKind !== "normal" && se.attackKind !== "heavy") {
        return { ok: false, message: `敵項目（${baseEnemy.id}.attackKind）が不正です。` };
      }
    }
    if (!Array.isArray(d.projectiles)) {
      return { ok: false, message: "弾配列データ（projectiles）が欠損しています。" };
    }
    for (const pr of d.projectiles) {
      if (!pr || typeof pr !== "object" || !Number.isFinite(pr.x) || !Number.isFinite(pr.y) || !Number.isFinite(pr.vx) || !Number.isFinite(pr.vy) || !Number.isFinite(pr.dmg) || !Number.isFinite(pr.life) || pr.life <= 0 || typeof pr.fromPlayer !== "boolean" || typeof pr.color !== "string") {
        return { ok: false, message: "飛翔弾データ（projectiles）が不正です。" };
      }
    }
    if (!Array.isArray(d.gatherNodes) || d.gatherNodes.length > state.gatherNodes.length) {
      return { ok: false, message: "採取ノード配列（gatherNodes）が不正です。" };
    }
    for (const bn of state.gatherNodes) {
      const sn = d.gatherNodes.find(item => item && item.id === bn.id);
      if (!sn) continue; // Forward-compatible: newly added nodes keep active defaults
      if (typeof sn.active !== "boolean" || !Number.isFinite(sn.respawn)) {
        return { ok: false, message: `採取ノード（${bn.id}）が不正または欠損しています。` };
      }
    }
    if (!Array.isArray(d.drops)) {
      return { ok: false, message: "ドロップ配列（drops）が欠損しています。" };
    }
    for (const sd of d.drops) {
      if (!sd || typeof sd !== "object" || !Number.isFinite(sd.x) || !Number.isFinite(sd.y) || !Number.isFinite(sd.bob)) {
        return { ok: false, message: "ドロップ項目が不正です。" };
      }
      if (sd.kind === "card") {
        if (!CARD_DEFS[sd.cardId]) return { ok: false, message: "未知のカードドロップが含まれています。" };
      } else if (sd.kind !== "jelly") {
        return { ok: false, message: "未知のドロップ種別が含まれています。" };
      }
    }
    if (!Array.isArray(d.openedChests) || !d.openedChests.every(id => typeof id === "string")) {
      return { ok: false, message: "宝箱履歴（openedChests）が不正です。" };
    }
    if (!Array.isArray(d.quests)) {
      return { ok: false, message: "依頼データ（quests）が欠損しています。" };
    }
    const baseQuests = defaultQuests();
    for (const bq of baseQuests) {
      const sq = d.quests.find(q => q && typeof q === "object" && q.id === bq.id);
      if (!sq && bq.id === "delivery") continue; // Forward-compatible: newly added delivery quest
      if (!sq || typeof sq.done !== "boolean") {
        return { ok: false, message: `依頼項目（${bq.id}）が不正または欠損しています。` };
      }
      if (Array.isArray(bq.objectives)) {
        if (!Array.isArray(sq.objectives)) return { ok: false, message: `依頼目標（${bq.id}）が欠損しています。` };
        for (const bo of bq.objectives) {
          const so = sq.objectives.find(o => o && typeof o === "object" && o.key === bo.key);
          if (!so || !Number.isFinite(so.cur)) return { ok: false, message: `依頼目標（${bq.id}.${bo.key}）が不正です。` };
        }
      } else if (!Number.isFinite(sq.cur)) {
        return { ok: false, message: `依頼進捗（${bq.id}.cur）が不正です。` };
      }
    }
    return { ok: true };
  }

  function loadGame() {
    let raw = null;
    try {
      raw = localStorage.getItem(SAVE_KEY);
    } catch (e) {
      console.warn("Load storage read failed:", e);
      return { ok: false, reason: "corrupt", message: "保存領域の読み込みに失敗しました。" };
    }
    if (!raw) return { ok: false, reason: "empty" };

    let d = null;
    try {
      d = JSON.parse(raw);
    } catch (e) {
      console.warn("Load JSON parse failed:", e);
      return { ok: false, reason: "corrupt", message: "保存データが破損しているため読み込めませんでした。" };
    }

    if (!d || typeof d !== "object") {
      return { ok: false, reason: "corrupt", message: "保存データの形式が不正です。" };
    }
    if (d.v !== 1 && d.v !== SAVE_VERSION) {
      return { ok: false, reason: "unsupported_version", message: `未対応の保存バージョン（v${String(d.v)}）です。` };
    }
    if (d.mapId !== MAP_ID || !d.player || typeof d.player !== "object") {
      return { ok: false, reason: "corrupt", message: "保存データのマップまたはプレイヤー情報が不正です。" };
    }

    if (d.v === SAVE_VERSION) {
      const check = validateV2Save(d);
      if (!check.ok) {
        return { ok: false, reason: "corrupt", message: check.message };
      }
    }

    try {
      const p = state.player;
      const dp = d.player;
      const isV2 = d.v === SAVE_VERSION;

      if (Number.isFinite(dp.x) && Number.isFinite(dp.y)) {
        if (!isBlocked(dp.x, dp.y)) {
          p.x = dp.x; p.y = dp.y;
        } else if (USE_TERRACE && TW.findNearestWalkable) {
          const snapped = TW.findNearestWalkable(dp.x, dp.y, 160, 16);
          p.x = snapped.x; p.y = snapped.y;
        } else {
          const homePt = USE_TERRACE ? TW.SPAWN : { x: 696, y: 668 };
          p.x = homePt.x; p.y = homePt.y;
        }
      } else {
        const homePt = USE_TERRACE ? TW.SPAWN : { x: 696, y: 668 };
        p.x = homePt.x; p.y = homePt.y;
      }
      p.dir = ["n", "s", "e", "w"].includes(dp.dir) ? dp.dir : "e";
      p.facing = ["n", "s", "e", "w", "ne", "nw", "se", "sw"].includes(dp.facing) ? dp.facing : "se";
      p.lv = Math.floor(clampNum(dp.lv, 1, 1, 99));
      p.nextXp = Math.floor(clampNum(dp.nextXp, p.nextXp, 10, 999999));
      p.xp = Math.floor(clampNum(dp.xp, 0, 0, Math.max(0, p.nextXp - 1)));
      p.maxHp = Math.floor(clampNum(dp.maxHp, 128, 50, 9999));
      p.maxMp = Math.floor(clampNum(dp.maxMp, 60, 10, 9999));
      p.mp = clampNum(dp.mp, p.maxMp, 0, p.maxMp);
      p.baseAtk = Math.floor(clampNum(dp.baseAtk, 21, 1, 999));
      p.baseDef = Math.floor(clampNum(dp.baseDef, 7, 0, 999));
      p.gold = Math.floor(clampNum(dp.gold, 50, 0, 9999999));
      p.copper = Math.floor(clampNum(dp.copper, 0, 0, 9999));
      p.herbs = Math.floor(clampNum(dp.herbs, 0, 0, 9999));
      p.jelly = Math.floor(clampNum(dp.jelly, 0, 0, 9999));
      p.potions = Math.floor(clampNum(dp.potions, 0, 0, 999));
      p.weaponTier = Math.floor(clampNum(dp.weaponTier, 0, 0, WEAPON_TIERS.length - 1));
      p.cardSlots = Math.floor(clampNum(dp.cardSlots, 1, 1, 2));
      p.cardsOwned = Array.isArray(dp.cardsOwned) ? [...new Set(dp.cardsOwned.filter(id => CARD_DEFS[id]))] : [];
      if (Array.isArray(dp.equippedCards)) {
        p.equippedCards = [...new Set(dp.equippedCards.filter(id => CARD_DEFS[id]))].slice(0, p.cardSlots);
      } else if (dp.equippedCard && CARD_DEFS[dp.equippedCard]) {
        p.equippedCards = [dp.equippedCard];
      } else {
        p.equippedCards = [];
      }

      // 0R-B2: In v2, preserve downTimer > 0 and hp = 0 across both progress & suspend saves so death recovery runs intact
      if (isV2 && Number.isFinite(dp.downTimer) && dp.downTimer > 0) {
        p.downTimer = clampNum(dp.downTimer, 1.2, 0.001, 10);
        p.hp = Number.isFinite(dp.hp) ? Math.max(0, Math.min(p.maxHp, dp.hp)) : 0;
      } else {
        p.downTimer = 0;
        p.hp = (Number.isFinite(dp.hp) && dp.hp > 0) ? Math.min(p.maxHp, dp.hp) : p.maxHp;
      }

      p.cds = isV2
        ? dp.cds.map(v => clampNum(v, 0, 0, 60))
        : [0, 0, 0, 0];
      p.dodgeCd = isV2 ? clampNum(dp.dodgeCd, 0, 0, 10) : 0;
      p.dodgeTimer = isV2 ? clampNum(dp.dodgeTimer, 0, 0, 2) : 0;
      p.dodgeDx = isV2 ? clampNum(dp.dodgeDx, 1, -1, 1) : 1;
      p.dodgeDy = isV2 ? clampNum(dp.dodgeDy, 0, -1, 1) : 0;
      p.invuln = isV2 ? clampNum(dp.invuln, 0, 0, 10) : 0;
      p.hurtFlash = isV2 ? clampNum(dp.hurtFlash, 0, 0, 5) : 0;
      p.attackAnim = 0;
      p.dest = null;

      state.companion.joined = !!d.companion?.joined;
      if (Number.isFinite(d.companion?.x) && Number.isFinite(d.companion?.y) && !isBlocked(d.companion.x, d.companion.y, 12)) {
        state.companion.x = d.companion.x;
        state.companion.y = d.companion.y;
      }
      if (["n", "s", "e", "w", "ne", "nw", "se", "sw"].includes(d.companion?.dir)) {
        state.companion.dir = d.companion.dir;
      }
      state.companion.attackCd = isV2 ? clampNum(d.companion.attackCd, 0, 0, 30) : 0;
      state.companion.healCd = isV2 ? clampNum(d.companion.healCd, 0, 0, 60) : 0;
      state.companion.manualHealCd = isV2 ? clampNum(d.companion.manualHealCd, 0, 0, 60) : 0;

      if (isV2) {
        state.rngState = (d.rngState >>> 0) || 1;
        state.killSeq = Number.isFinite(d.killSeq) ? Math.max(0, Math.floor(d.killSeq)) : 0;
        if (Number.isFinite(d.combatClock)) state.combatClock = Math.max(0, d.combatClock);
        if (Number.isFinite(d.bladeAngle)) state.bladeAngle = d.bladeAngle;
        state.targetId = typeof d.targetId === "string" ? d.targetId : null;

        for (const e of state.enemies) {
          const se = d.enemies.find(item => item.id === e.id);
          if (!se) continue;
          const er = e.type === "giant_slime" ? 28 : 12;
          const staleOrBlocked =
            !Number.isFinite(se.x) || !Number.isFinite(se.y) ||
            !Number.isFinite(se.homeX) || !Number.isFinite(se.homeY) ||
            (USE_TERRACE && (
              Math.hypot(se.homeX - e.homeX, se.homeY - e.homeY) > 64 ||
              isBlocked(se.x, se.y, er) ||
              isBlocked(se.homeX, se.homeY, er)
            ));
          if (!staleOrBlocked) {
            e.homeX = se.homeX; e.homeY = se.homeY;
            e.x = se.x; e.y = se.y;
          } else {
            e.x = e.homeX; e.y = e.homeY;
          }
          e.maxHp = Math.floor(clampNum(se.maxHp, e.maxHp, 1, 99999));
          e.hp = clampNum(se.hp, e.maxHp, 0, e.maxHp);
          e.dead = !!se.dead || e.hp <= 0;
          if (e.dead && e.hp > 0) e.hp = 0;
          e.respawn = clampNum(se.respawn, 0, 0, 120);
          e.attackCd = clampNum(se.attackCd, 0, 0, 30);
          e.heavyCd = clampNum(se.heavyCd, 0, 0, 30);
          e.telegraph = clampNum(se.telegraph, 0, 0, 10);
          e.telegraphMax = clampNum(se.telegraphMax, e.telegraphMax, 0.05, 10);
          e.telegraphRadius = clampNum(se.telegraphRadius, e.telegraphRadius, 10, 500);
          e.telegraphX = se.telegraphX;
          e.telegraphY = se.telegraphY;
          e.attackKind = se.attackKind === "heavy" ? "heavy" : "normal";
          e.knockX = clampNum(se.knockX, 0, -2000, 2000);
          e.knockY = clampNum(se.knockY, 0, -2000, 2000);
          e.hitFlash = clampNum(se.hitFlash, 0, 0, 5);
          e.spawnGen = Math.max(1, Math.floor(clampNum(se.spawnGen, 1, 1, 999999)));
          e.awardedGen = Math.max(0, Math.floor(clampNum(se.awardedGen, e.dead ? e.spawnGen : 0, 0, e.spawnGen)));
          e.lastKillSeq = Math.max(0, Math.floor(clampNum(se.lastKillSeq, 0, 0, 999999)));
        }

        state.projectiles = d.projectiles.map(pr => ({
          x: pr.x, y: pr.y, vx: pr.vx, vy: pr.vy,
          dmg: pr.dmg, life: pr.life, fromPlayer: !!pr.fromPlayer,
          color: typeof pr.color === "string" ? pr.color : "#f7d463",
        }));

        for (const n of state.gatherNodes) {
          const sn = d.gatherNodes.find(item => item.id === n.id);
          if (!sn) continue;
          n.active = !!sn.active;
          n.respawn = clampNum(sn.respawn, 0, 0, 120);
        }

        const seenDropIds = new Set();
        state.drops = d.drops.filter(sd => {
          if (sd.kind === "card" && p.cardsOwned.includes(sd.cardId)) return false;
          if (sd.id) {
            if (seenDropIds.has(sd.id)) return false;
            seenDropIds.add(sd.id);
          }
          return true;
        }).map((sd, idx) => ({
          id: typeof sd.id === "string" ? sd.id : `drop_restored_${idx}`,
          x: sd.x, y: sd.y, kind: sd.kind,
          cardId: sd.kind === "card" ? sd.cardId : null,
          name: typeof sd.name === "string" ? sd.name : (sd.kind === "card" ? CARD_DEFS[sd.cardId].name : "苔ゼリー"),
          rare: !!sd.rare,
          bob: clampNum(sd.bob, 0, 0, 100),
          sourceEnemyId: typeof sd.sourceEnemyId === "string" ? sd.sourceEnemyId : null,
          sourceSpawnGen: Number.isFinite(sd.sourceSpawnGen) ? sd.sourceSpawnGen : 0,
        }));
      }

      const validChestIds = new Set(CHESTS.map(ch => ch.id));
      state.openedChests = Array.isArray(d.openedChests)
        ? [...new Set(d.openedChests.filter(id => typeof id === "string" && validChestIds.has(id)))]
        : [];

      const baseQuests = defaultQuests();
      if (Array.isArray(d.quests)) {
        for (const bq of baseQuests) {
          const sq = d.quests.find(q => q && typeof q === "object" && q.id === bq.id);
          if (!sq) continue;
          if (Array.isArray(bq.objectives)) {
            if (Array.isArray(sq.objectives)) {
              for (const bo of bq.objectives) {
                const so = sq.objectives.find(o => o && typeof o === "object" && o.key === bo.key);
                if (so && Number.isFinite(so.cur)) {
                  bo.cur = Math.floor(clampNum(so.cur, 0, 0, bo.req));
                }
              }
            }
            if (typeof sq.done === "boolean") bq.done = sq.done;
          } else {
            if (Number.isFinite(sq.cur)) bq.cur = Math.floor(clampNum(sq.cur, 0, 0, bq.req));
            if (typeof sq.done === "boolean") bq.done = sq.done;
          }
        }
      }
      state.quests = baseQuests;
      if (state.openedChests.includes("windmill_chest_1")) {
        const cq = state.quests.find(q => q.id === "chest");
        if (cq) {
          const obj = cq.objectives?.find(o => o.key === "chest");
          if (obj) obj.cur = obj.req;
          cq.done = true;
        }
      }

      if (Number.isInteger(d.timeIdx) && d.timeIdx >= 0) {
        state.timeIdx = d.timeIdx % TIME_MODES.length;
        ui.timeIcon.textContent = TIME_MODES[state.timeIdx].icon;
        ui.timeLabel.textContent = TIME_MODES[state.timeIdx].label;
      }
      state.rain = !!d.rain;
      ui.btnWeather.classList.toggle("active", state.rain);
      window.AUDIO?.setRain?.(state.rain);
      clearInputs();
      state.saveLoadBlocked = false;
      state.lastLoadError = null;
      return { ok: true, saveMode: isV2 ? d.saveMode : "progress" };
    } catch (e) {
      console.warn("Load failed:", e);
      return { ok: false, reason: "corrupt", message: "保存データの復元に失敗しました。" };
    }
  }

  function resetSaveAndReload() {
    try { localStorage.removeItem(SAVE_KEY); } catch (_) {}
    location.reload();
  }

  function initWorldEntities() {
    if (USE_TERRACE) {
      state.enemies = [
        spawnEnemy("moss_slime", 1568, 1344, "enemy_0"),
        spawnEnemy("moss_slime", 1664, 1304, "enemy_1"),
        spawnEnemy("moss_slime", 1848, 1318, "enemy_2"),
        spawnEnemy("dew_wisp",   1928, 1286, "enemy_3"),
        spawnEnemy("moss_slime", 2046, 1342, "enemy_4"),
        spawnEnemy("dew_wisp",   2116, 1296, "enemy_5"),
        spawnEnemy("giant_slime", 1882, 1346, "enemy_6"),
        // North N1 high terrace squad
        spawnEnemy("moss_slime", 1184, 756, "enemy_7"),
        spawnEnemy("moss_slime", 1312, 792, "enemy_8"),
        spawnEnemy("dew_wisp",   1384, 728, "enemy_9"),
        // South S1 lower meadow squad (Batch16)
        spawnEnemy("moss_slime", 928, 1882, "enemy_10"),
        spawnEnemy("dew_wisp",   1056, 1938, "enemy_11"),
        spawnEnemy("moss_slime", 844, 1998, "enemy_12"),
      ];
      state.gatherNodes = [
        { id: "h1", kind: "herb", name: "川辺の露草", x: 794, y: 1510, active: true, respawn: 0 },
        { id: "h2", kind: "herb", name: "川辺の露草", x: 1272, y: 1418, active: true, respawn: 0 },
        { id: "h3", kind: "herb", name: "川辺の露草", x: 1624, y: 1396, active: true, respawn: 0 },
        { id: "h4", kind: "herb", name: "川辺の露草", x: 1084, y: 806, active: true, respawn: 0 },
        { id: "h5", kind: "herb", name: "川辺の露草", x: 766, y: 1894, active: true, respawn: 0 },
        { id: "h6", kind: "herb", name: "川辺の露草", x: -168, y: 1478, active: true, respawn: 0 },
        { id: "o1", kind: "ore",  name: "銅鉱脈",     x: 1682, y: 1248, active: true, respawn: 0 },
        { id: "o2", kind: "ore",  name: "銅鉱脈",     x: 2106, y: 1226, active: true, respawn: 0 },
        { id: "o3", kind: "ore",  name: "銅鉱脈",     x: 1418, y: 716, active: true, respawn: 0 },
        { id: "o4", kind: "ore",  name: "銅鉱脈",     x: 1142, y: 1852, active: true, respawn: 0 },
        { id: "o5", kind: "ore",  name: "銅鉱脈",     x: -362, y: 1424, active: true, respawn: 0 },
      ];
      state.butterflies = [];
      for (let i = 0; i < 12; i++) {
        const bx = i < 4 ? 760 + Math.random() * 680 : (i < 7 ? 1720 + Math.random() * 440 : (i < 9 ? 1080 + Math.random() * 340 : 790 + Math.random() * 340));
        const by = i < 7 ? 1180 + Math.random() * 280 : (i < 9 ? 680 + Math.random() * 220 : 1820 + Math.random() * 200);
        state.butterflies.push({
          x: bx, y: by, homeX: bx, homeY: by,
          phase: Math.random() * Math.PI * 2,
          speed: 0.7 + Math.random() * 0.5,
          wingSpeed: 9 + Math.random() * 4,
          color: i % 2 === 0 ? "#fff9e4" : "#f7e39c",
        });
      }
      state.birds = [
        { x: 420, y: 1090, vx: 34, vy: -3, phase: 0.2, scale: 1.0 },
        { x: 1080, y: 1120, vx: 29, vy: 2, phase: 1.9, scale: 0.85 },
        { x: 1260, y: 690, vx: 36, vy: -2, phase: 3.1, scale: 0.9 },
        { x: 1660, y: 1070, vx: 38, vy: -2, phase: 4.2, scale: 0.92 },
      ];
    } else {
      state.enemies = [
        spawnEnemy("moss_slime", 1148, 694, "enemy_0"),
        spawnEnemy("moss_slime", 1266, 616, "enemy_1"),
        spawnEnemy("moss_slime", 1364, 728, "enemy_2"),
        spawnEnemy("dew_wisp",   1436, 578, "enemy_3"),
        spawnEnemy("moss_slime", 1292, 834, "enemy_4"),
        spawnEnemy("dew_wisp",   1526, 772, "enemy_5"),
        spawnEnemy("giant_slime", 1240, 505, "enemy_6"),
      ];
      state.gatherNodes = [
        { id: "h1", kind: "herb", name: "川辺の露草", x: 742, y: 748, active: true, respawn: 0 },
        { id: "h2", kind: "herb", name: "川辺の露草", x: 1094, y: 556, active: true, respawn: 0 },
        { id: "h3", kind: "herb", name: "川辺の露草", x: 1054, y: 786, active: true, respawn: 0 },
        { id: "o1", kind: "ore",  name: "銅鉱脈",     x: 1126, y: 516, active: true, respawn: 0 },
        { id: "o2", kind: "ore",  name: "銅鉱脈",     x: 1472, y: 632, active: true, respawn: 0 },
      ];
    }
    state.motes = [];
    for (let i = 0; i < 44; i++) {
      state.motes.push({
        x: Math.random() * WORLD_W, y: Math.random() * WORLD_H,
        r: 1.5 + Math.random() * 2.4,
        vx: 14 + Math.random() * 22,
        vy: -4 + Math.random() * 12,
        phase: Math.random() * Math.PI * 2,
        leaf: Math.random() > 0.62,
      });
    }
    // Rain initialized across exact VIEW_W × VIEW_H (fixed from hardcoded 1600×900!)
    state.raindrops = [];
    for (let i = 0; i < 110; i++) {
      state.raindrops.push({
        x: Math.random() * (VIEW_W + 240),
        y: Math.random() * VIEW_H,
        spd: 520 + Math.random() * 260,
        len: 14 + Math.random() * 12,
      });
    }
  }

  function spawnEnemy(type, x, y, stableId) {
    const isBoss = type === "giant_slime";
    const isWisp = type === "dew_wisp";
    return {
      id: stableId || ("e_" + Math.random().toString(36).slice(2, 8)),
      type,
      name: isBoss ? "大苔スライム" : isWisp ? "露ボタル" : "苔スライム",
      lv: isBoss ? 3 : isWisp ? 2 : 1,
      x, y, homeX: x, homeY: y,
      hp: isBoss ? 360 : isWisp ? 82 : 64,
      maxHp: isBoss ? 360 : isWisp ? 82 : 64,
      atk: isBoss ? 20 : isWisp ? 16 : 12,
      xp: isBoss ? 120 : isWisp ? 26 : 18,
      gold: isBoss ? 110 : isWisp ? 16 : 10,
      radius: isBoss ? 58 : isWisp ? 19 : 21,
      hitFlash: 0, knockX: 0, knockY: 0, dewMark: 0, vulnerableTimer: 0,
      hop: nextRand() * Math.PI * 2,
      attackCd: 1.2 + nextRand(),
      heavyCd: 2.0,
      telegraph: 0, telegraphMax: 0.36, telegraphRadius: 66,
      telegraphX: x, telegraphY: y, attackKind: "normal",
      dead: false, respawn: 0,
      spawnGen: 1, awardedGen: 0, lastKillSeq: 0,
    };
  }

  /**
   * 0R-A: 予兆中心座標を返す。
   * 予兆開始時に telegraphX / telegraphY へ固定し、ノックバック中でも表示中心と命中判定中心が
   * 1Uもズレないよう描画（2層）と解決の両方でこの関数を単一の正として参照する。
   */
  function getTelegraphCenter(e) {
    return {
      x: Number.isFinite(e.telegraphX) ? e.telegraphX : e.x,
      y: Number.isFinite(e.telegraphY) ? e.telegraphY : e.y,
    };
  }

  /**
   * 0R-A: 予兆の描画パラメータ（真円 rx = ry = radius）と足元U円判定（dist <= radius）を純粋計算する。
   */
  function evaluateTelegraphHit(radius, dx, dy) {
    const r = Number.isFinite(radius) ? Math.max(0, radius) : 0;
    const dist = Math.hypot(dx || 0, dy || 0);
    return {
      hit: dist <= r,
      dist,
      rx: r,
      ry: r,
    };
  }

  function enemyHitCenterY(e) {
    if (e.type === "giant_slime") return e.y - 84;
    if (e.type === "dew_wisp") return e.y - 26;
    return e.y - 22;
  }

  function buildTintedSprite(img, filter) {
    if (!img) return null;
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    const g = c.getContext("2d");
    g.filter = filter;
    g.drawImage(img, 0, 0);
    g.filter = "none";
    return c;
  }

  function initVisualCaches() {
    giantSlimeCache = {
      idle: buildTintedSprite(assets.mossSlimeIdle, "brightness(0.84) saturate(1.18) hue-rotate(-8deg)"),
      hop: buildTintedSprite(assets.mossSlimeHop, "brightness(0.84) saturate(1.18) hue-rotate(-8deg)"),
      idleFlash: buildTintedSprite(assets.mossSlimeIdle, "brightness(1.38) saturate(1.05) hue-rotate(-8deg)"),
      hopFlash: buildTintedSprite(assets.mossSlimeHop, "brightness(1.38) saturate(1.05) hue-rotate(-8deg)"),
    };
    fgCanopyCanvas = buildTintedSprite(assets.treeCanopy, "brightness(0.44) saturate(0.75)");
    fgLeafCanvas = buildTintedSprite(assets.leafLarge, "brightness(0.42) saturate(0.75)");
  }
  function buildRiverPath() {
    const p = new Path2D();
    for (let y = -40; y <= WORLD_H + 40; y += 20) {
      const x = riverCenterX(y) - riverHalfW(y);
      if (y === -40) p.moveTo(x, y); else p.lineTo(x, y);
    }
    for (let y = WORLD_H + 40; y >= -40; y -= 20) {
      p.lineTo(riverCenterX(y) + riverHalfW(y), y);
    }
    p.closePath();
    return p;
  }

  function onBridge(x, y) {
    if (USE_TERRACE) return TW.onBridge(x, y);
    return x >= BRIDGE.xLeft - 4 && x <= BRIDGE.xRight + 4 && y >= BRIDGE.yTop + 20 && y <= BRIDGE.yBottom - 16;
  }

  function isBlocked(x, y, radius = 16) {
    if (USE_TERRACE) return TW.isBlocked(x, y, radius);
    if (x < 90 || x > WORLD_W - 90 || y < 120 || y > WORLD_H - 90) return true;
    if (!onBridge(x, y)) {
      const rc = riverCenterX(y), rw = riverHalfW(y);
      if (Math.abs(x - rc) < rw + radius * 0.55) return true;
    }
    if (x > BRIDGE.xLeft + 2 && x < BRIDGE.xRight - 2) {
      if (y > BRIDGE.yTop - 16 && y < BRIDGE.yTop + 20) return true;
      if (y > BRIDGE.yBottom - 16 && y < BRIDGE.yBottom + 18) return true;
    }
    for (const p of PROPS) {
      if (!p.collide) continue;
      const cx = p.x + (p.collide.ox || 0);
      const cy = p.y + (p.collide.oy || 0);
      const dx = (x - cx) / (p.collide.rx + radius * 0.65);
      const dy = (y - cy) / (p.collide.ry + radius * 0.65);
      if (dx * dx + dy * dy < 1) return true;
    }
    return false;
  }

  function clampCam(x, y) {
    if (USE_TERRACE) {
      return TW.computeCam(x, y, HALF_W, HALF_H);
    }
    const cx = WORLD_W <= VIEW_W ? WORLD_W / 2 : Math.max(HALF_W, Math.min(WORLD_W - HALF_W, x));
    const cy = WORLD_H <= VIEW_H ? WORLD_H / 2 : Math.max(HALF_H, Math.min(WORLD_H - HALF_H, y));
    return { x: cx, y: cy };
  }

  // Input state (separated per device so multitouch & hold-attack stay independent)
  const keys = new Set();
  const touchMove = { active: false, id: null, dx: 0, dy: 0 };
  let holdAttackKey = false;
  let holdAttackPad = false;
  let holdAttackTouchId = null;
  let inUpdateTick = false;
  let skipSlot0CdTick = false;
  const padAim = { active: false, angle: 0 };
  let activePadIndex = null;
  let activePadId = null;
  const prevPadBtns = {};
  let padFocusIndex = 0;
  let padNavDir = 0;
  let padNavTimer = 0;
  let padNavWaitNeutral = false;

  const PAUSE_REASON_LABELS = {
    bag: "持ち物・精霊カード",
    quests: "依頼一覧",
    workshop: "小屋の工房",
    key: "一時停止 (Esc)",
    btn: "一時停止ボタン",
    pad: "一時停止 (Start)",
    blur: "ウィンドウ非アクティブ",
    hidden: "タブ非表示",
    gamepad_disconnect: "ゲームパッド切断",
    portrait: "縦向き表示ガード",
    orientation: "画面回転",
    save_error: "保存・読み込みエラー",
    test: "テスト停止",
  };

  let pendingPadActions = null;

  function clearInputs() {
    keys.clear();
    touchMove.active = false; touchMove.id = null; touchMove.dx = 0; touchMove.dy = 0;
    ui.knob.style.transform = "translate(0px, 0px)";
    holdAttackKey = false;
    holdAttackPad = false;
    holdAttackTouchId = null;
    padAim.active = false;
    pendingPadActions = null;
  }

  function syncPadButtonsHeld(pad) {
    for (const k in prevPadBtns) delete prevPadBtns[k];
    if (!pad?.buttons) return;
    for (let i = 0; i < pad.buttons.length; i++) {
      prevPadBtns[i] = !!pad.buttons[i]?.pressed;
    }
    const lx = Math.abs(pad.axes?.[0] || 0) > 0.2 ? pad.axes[0] : 0;
    const ly = Math.abs(pad.axes?.[1] || 0) > 0.2 ? pad.axes[1] : 0;
    const dUp = !!pad.buttons[12]?.pressed;
    const dDown = !!pad.buttons[13]?.pressed;
    const dLeft = !!pad.buttons[14]?.pressed;
    const dRight = !!pad.buttons[15]?.pressed;
    const heldStep = (dDown || ly > 0.55 || dRight || lx > 0.55) ? 1
      : (dUp || ly < -0.55 || dLeft || lx < -0.55) ? -1 : 0;
    padNavDir = heldStep;
    padNavTimer = heldStep !== 0 ? 0.32 : 0;
    padNavWaitNeutral = heldStep !== 0;
  }

  function handleGamepadDisconnected(idx) {
    if (activePadIndex === null || activePadIndex !== idx) return;
    activePadIndex = null;
    activePadId = null;
    for (const k in prevPadBtns) delete prevPadBtns[k];
    padNavDir = 0; padNavTimer = 0; padNavWaitNeutral = false; padFocusIndex = 0;
    clearInputs();
    setPaused(true, "gamepad_disconnect", !display.portrait && ui.modal.classList.contains("hidden"));
  }

  window.addEventListener("gamepaddisconnected", (e) => {
    if (e?.gamepad) handleGamepadDisconnected(e.gamepad.index);
  });

  function syncPauseState() {
    state.paused = state.pauseReasons.size > 0;
    ui.btnPause.classList.toggle("active", state.paused);
  }

  function formatPauseReasons() {
    if (state.pauseReasons.size === 0) return "なし";
    return [...state.pauseReasons].map(r => PAUSE_REASON_LABELS[r] || r).join(" ／ ");
  }

  function getModalFocusableItems() {
    if (ui.modal.classList.contains("hidden")) return [];
    const bodyBtns = Array.from(ui.modalBody.querySelectorAll("button:not(:disabled)"));
    return ui.modalClose ? [...bodyBtns, ui.modalClose] : bodyBtns;
  }

  function clearModalPadFocus() {
    document.querySelectorAll(".pad-focus").forEach(el => el.classList.remove("pad-focus"));
  }

  function refreshModalPadFocus(reset = false) {
    clearModalPadFocus();
    const items = getModalFocusableItems();
    if (items.length === 0) { padFocusIndex = 0; return; }
    if (reset) padFocusIndex = 0;
    else padFocusIndex = Math.max(0, Math.min(items.length - 1, padFocusIndex));
    const el = items[padFocusIndex];
    if (el) {
      el.classList.add("pad-focus");
      el.scrollIntoView?.({ block: "nearest" });
    }
  }

  function moveModalPadFocus(delta) {
    const items = getModalFocusableItems();
    if (items.length === 0) return;
    padFocusIndex = (padFocusIndex + delta + items.length) % items.length;
    refreshModalPadFocus(false);
  }

  function renderPauseModal() {
    if (state.pauseReasons.has("save_error") || state.saveLoadBlocked) {
      showSaveErrorModal(
        "保存データの読み込みエラー",
        state.lastLoadError || "保存データを確認できないため、元データを保護して停止しています。",
        retryLoadFromModal
      );
      return;
    }
    state.activeModalReason = "pause";
    const blockedResume = display.portrait || state.pauseReasons.has("portrait") || state.pauseReasons.has("save_error");
    ui.modalTitle.textContent = "一時停止・保存・操作";
    ui.modalBody.innerHTML = `
      ${state.pauseReasons.size > 0 ? `<div class="pause-reasons-banner">一時停止中：${formatPauseReasons()}</div>` : ""}
      <p><strong>MOSSVALE 2.5D水彩版（共通16:9視野 ${VIEW_W}×${VIEW_H} U）</strong></p>
      <p style="margin-top:4px;font-size:11.5px;color:#5f4f42;">内部描画：<strong>${display.bufW}×${display.bufH}</strong> ／ 表示枠：${display.cssW}×${display.cssH} CSS px（DPR ${display.dpr.toFixed(2)}）</p>
      <ul style="margin:9px 0 12px 18px;">
        <li>移動：<strong>WASD / 矢印キー / 地面クリック / 左スティック</strong></li>
        <li>技：<strong>1 斬撃</strong>（長押し連撃）・<strong>2 回転薙ぎ</strong>・<strong>3 光矢</strong>・<strong>4 祈りの灯</strong>（パッド：X長押し / LB / RB / Y・右スティック照準）</li>
        <li>霊薬：<strong>5</strong>（パッド：<strong>LT</strong>）／ 回避：<strong>Space</strong>（パッド：<strong>B</strong>＋左スティック8方向）／ 調べる：<strong>F</strong>（パッド：<strong>A</strong>）</li>
        <li>袋：<strong>B</strong>（パッド：<strong>Select</strong>）／ 依頼：<strong>Q</strong>（パッド：<strong>RT</strong>）／ 一時停止：<strong>Esc</strong>（パッド：<strong>Start</strong>）／ 音量：<strong>M</strong></li>
        <li>モーダル操作：<strong>十字キー / 左スティック</strong>で選択、<strong>A</strong> 決定、<strong>B</strong> 戻る</li>
      </ul>
      <div style="margin:6px 0 10px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
        <span style="font-size:11.5px;color:#5f4f42;">主人公：</span>
        <button class="mini-btn ${state.heroVariant === "a" ? "" : "off"}" style="margin:0;" id="btn-hero-a">A少女</button>
        <button class="mini-btn ${state.heroVariant === "b" ? "" : "off"}" style="margin:0;" id="btn-hero-b">B少年</button>
        <button class="mini-btn ${state.heroVariant === "old" ? "" : "off"}" style="margin:0;" id="btn-hero-old">旧モデル</button>
      </div>
      <button class="mini-btn" id="btn-resume-game" ${blockedResume ? "disabled" : ""}>ゲームを再開する</button>
      <button class="mini-btn" id="btn-manual-save">今すぐ保存</button>
      <button class="mini-btn off" id="btn-reset-save">最初からやり直す</button>
    `;
    document.getElementById("btn-hero-a").onclick = () => { setHeroVariant("a"); renderPauseModal(); };
    document.getElementById("btn-hero-b").onclick = () => { setHeroVariant("b"); renderPauseModal(); };
    document.getElementById("btn-hero-old").onclick = () => { setHeroVariant("old"); renderPauseModal(); };
    document.getElementById("btn-resume-game").onclick = () => resumeFromExplicitAction();
    document.getElementById("btn-manual-save").onclick = () => {
      const ok = saveGame(true, "suspend");
      if (ok) toast("💾 セーブしました！");
    };
    document.getElementById("btn-reset-save").onclick = () => resetSaveAndReload();
    ui.modal.classList.remove("hidden");
    refreshModalPadFocus(true);
  }

  function resumeFromExplicitAction() {
    if (display.portrait || state.pauseReasons.has("portrait")) {
      toast("横向きにするまで再開できません");
      return;
    }
    if (state.pauseReasons.has("save_error")) {
      toast("保存エラーが解消されるまで再開できません");
      return;
    }
    for (const r of [...state.pauseReasons]) {
      if (r !== "portrait" && r !== "save_error") state.pauseReasons.delete(r);
    }
    syncPauseState();
    clearInputs();
    if (!state.paused) {
      state.activeModalReason = "";
      ui.modal.classList.add("hidden");
      clearModalPadFocus();
    }
  }

  function setPaused(paused, reason = "", showModal = true) {
    const r = reason || "btn";
    if (paused) {
      const wasPaused = state.paused;
      state.pauseReasons.add(r);
      syncPauseState();
      clearInputs();
      if (!wasPaused) {
        const saveOk = saveGame(false, "suspend", { silent: state.saveLoadBlocked });
        if (!saveOk && (state.pauseReasons.has("save_error") || state.lastSaveError)) return false;
      }
      if (state.pauseReasons.has("save_error")) return false;
      if (showModal) {
        renderPauseModal();
      }
      return true;
    } else if (r === "test") {
      state.pauseReasons.delete("test");
      syncPauseState();
      clearInputs();
      if (!state.paused) {
        state.activeModalReason = "";
        ui.modal.classList.add("hidden");
        clearModalPadFocus();
      }
      return !state.paused;
    } else {
      resumeFromExplicitAction();
      return !state.paused;
    }
  }

  function closeModal() {
    if (state.activeModalReason === "save_error" && state.pauseReasons.has("save_error")) {
      toast("保存エラーが解消されるまで再開できません（再試行してください）");
      return;
    }
    const closing = state.activeModalReason;
    if (closing === "bag" || closing === "quests" || closing === "workshop") {
      state.pauseReasons.delete(closing);
      syncPauseState();
      clearInputs();
      if (state.pauseReasons.size === 0) {
        state.activeModalReason = "";
        ui.modal.classList.add("hidden");
        clearModalPadFocus();
      } else if (state.pauseReasons.has("portrait")) {
        state.activeModalReason = "";
        ui.modal.classList.add("hidden");
        clearModalPadFocus();
      } else if (!state.pauseReasons.has("save_error")) {
        // Other pause reasons remain (e.g., blur / gamepad_disconnect / orientation / test) -> keep paused!
        renderPauseModal();
      }
      return;
    }

    if (closing === "pause") {
      state.pauseReasons.delete("key");
      state.pauseReasons.delete("btn");
      state.pauseReasons.delete("pad");
      syncPauseState();
      clearInputs();
      if (state.pauseReasons.size === 0) {
        state.activeModalReason = "";
        ui.modal.classList.add("hidden");
        clearModalPadFocus();
      } else if (state.pauseReasons.has("portrait")) {
        state.activeModalReason = "";
        ui.modal.classList.add("hidden");
        clearModalPadFocus();
      } else {
        renderPauseModal();
      }
      return;
    }

    state.activeModalReason = "";
    ui.modal.classList.add("hidden");
    clearModalPadFocus();
  }

  window.addEventListener("keydown", (e) => {
    window.AUDIO.unlock();
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
    if (e.code === "Escape" && !e.repeat) {
      if (!ui.modal.classList.contains("hidden")) {
        if (state.activeModalReason === "pause") resumeFromExplicitAction();
        else closeModal();
      } else if (state.paused) {
        resumeFromExplicitAction();
      } else {
        setPaused(true, "key", true);
      }
      return;
    }
    if (e.code === "KeyB" && !e.repeat) { openBagModal(); return; }
    if (e.code === "KeyQ" && !e.repeat) { openQuestModal(); return; }
    if (e.code === "KeyM" && !e.repeat) { toggleMute(); return; }
    if (state.paused || !ui.modal.classList.contains("hidden")) return;
    if (e.code === "KeyF" && !e.repeat) { triggerInteract(); return; }
    if (e.code === "Digit1" && !e.repeat) { holdAttackKey = true; useSkill(0); return; }
    if (e.code === "Digit2" && !e.repeat) { useSkill(1); return; }
    if (e.code === "Digit3" && !e.repeat) { useSkill(2); return; }
    if (e.code === "Digit4" && !e.repeat) { useSkill(3); return; }
    if (e.code === "Digit5" && !e.repeat) { usePotion(); return; }
    if (e.code === "Space" && !e.repeat) { triggerDodge(); return; }
    keys.add(e.code);
    state.player.dest = null; // Clear click target when keyboard takes over
  });
  window.addEventListener("keyup", (e) => {
    keys.delete(e.code);
    if (e.code === "Digit1") holdAttackKey = false;
  });
  window.addEventListener("blur", () => {
    clearInputs();
    if (state.started) setPaused(true, "blur", !display.portrait && ui.modal.classList.contains("hidden"));
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      clearInputs();
      if (state.started) setPaused(true, "hidden", !display.portrait && ui.modal.classList.contains("hidden"));
    }
  });

  canvas.addEventListener("mousedown", (e) => {
    window.AUDIO.unlock();
    if (state.paused || !ui.modal.classList.contains("hidden")) return;
    const w = screenToWorld(e.clientX, e.clientY);
    if (!w.inside) return; // Ignore clicks outside the 16:9 world frame
    if (e.button === 2) { useSkill(1, w.x, w.y); return; }
    const clickedEnemy = state.enemies.find(en => !en.dead && Math.hypot(en.x - w.x, enemyHitCenterY(en) - w.y) < en.radius + 24);
    if (clickedEnemy) {
      state.targetId = clickedEnemy.id;
      const dist = Math.hypot(clickedEnemy.x - state.player.x, clickedEnemy.y - state.player.y);
      if (dist < 108) useSkill(0, clickedEnemy.x, clickedEnemy.y);
      else useSkill(2, clickedEnemy.x, clickedEnemy.y);
      return;
    }
    state.player.dest = { x: w.x, y: w.y };
    spawnRipple(w.x, w.y, "#f7ebd0", 22);
  });
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());

  // Touch virtual stick (per-pointer tracking; cleared cleanly on cancel/end)
  function updateStick(clientX, clientY) {
    const r = ui.stick.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let dx = clientX - cx, dy = clientY - cy;
    const maxR = r.width * 0.36;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
    touchMove.dx = dx / maxR;
    touchMove.dy = dy / maxR;
    ui.knob.style.transform = `translate(${dx}px, ${dy}px)`;
    if (dist > 6) state.player.dest = null;
  }
  ui.stick.addEventListener("pointerdown", (e) => {
    window.AUDIO.unlock();
    e.stopPropagation();
    if (touchMove.active && touchMove.id !== e.pointerId) return;
    touchMove.active = true; touchMove.id = e.pointerId;
    try { ui.stick.setPointerCapture(e.pointerId); } catch (_) {}
    updateStick(e.clientX, e.clientY);
  });
  ui.stick.addEventListener("pointermove", (e) => {
    if (!touchMove.active || e.pointerId !== touchMove.id) return;
    updateStick(e.clientX, e.clientY);
  });
  const endStick = (e) => {
    if (e.pointerId !== touchMove.id) return;
    touchMove.active = false; touchMove.id = null; touchMove.dx = 0; touchMove.dy = 0;
    ui.knob.style.transform = "translate(0px, 0px)";
  };
  ui.stick.addEventListener("pointerup", endStick);
  ui.stick.addEventListener("pointercancel", endStick);
  ui.stick.addEventListener("lostpointercapture", endStick);

  document.querySelectorAll("[data-touch]").forEach(btn => {
    const t = btn.dataset.touch;
    btn.addEventListener("pointerdown", (e) => {
      window.AUDIO.unlock(); e.stopPropagation();
      if (state.paused || !ui.modal.classList.contains("hidden")) return;
      if (t === "dodge") triggerDodge();
      else if (t === "interact") triggerInteract();
      else {
        const slot = Number(t);
        if (slot === 0) {
          holdAttackTouchId = e.pointerId;
          try { btn.setPointerCapture(e.pointerId); } catch (_) {}
        }
        useSkill(slot);
      }
    });
    if (t === "0") {
      const endTouchAttack = (e) => {
        if (e.pointerId === holdAttackTouchId) holdAttackTouchId = null;
      };
      btn.addEventListener("pointerup", endTouchAttack);
      btn.addEventListener("pointercancel", endTouchAttack);
      btn.addEventListener("lostpointercapture", endTouchAttack);
    }
  });

  function syncHeroUi() {
    const def = HERO_VARIANTS[state.heroVariant] || HERO_VARIANTS.a;
    if (ui.heroLabel) ui.heroLabel.textContent = def.label;
    if (ui.btnHero) ui.btnHero.classList.toggle("active", state.heroVariant === "b");
  }

  function setHeroVariant(variant) {
    const next = HERO_VARIANTS[variant] ? variant : "a";
    state.heroVariant = next;
    syncHeroUi();
    try {
      if (typeof URL === "function" && typeof window.history?.replaceState === "function" && window.location?.href) {
        const u = new URL(window.location.href);
        if (next === "a") u.searchParams.delete("hero");
        else u.searchParams.set("hero", next);
        window.history.replaceState(null, "", u.toString());
      }
    } catch (_) {}
    if (state.started && assets) draw();
  }

  // Toolbar bindings
  if (ui.btnHero) {
    ui.btnHero.onclick = () => {
      window.AUDIO.unlock(); window.AUDIO.play("ui");
      const next = state.heroVariant === "a" ? "b" : "a";
      setHeroVariant(next);
      toast(`主人公を「${HERO_VARIANTS[next].label}」に切り替えました`);
    };
  }
  ui.btnTime.onclick = () => {
    window.AUDIO.unlock(); window.AUDIO.play("ui");
    state.timeIdx = (state.timeIdx + 1) % TIME_MODES.length;
    const m = TIME_MODES[state.timeIdx];
    ui.timeIcon.textContent = m.icon;
    ui.timeLabel.textContent = m.label;
    addLog(`空の色が「${m.label}」に変わりました。`);
    saveGame(false);
  };
  ui.btnWeather.onclick = () => {
    window.AUDIO.unlock(); window.AUDIO.play("ui");
    state.rain = !state.rain;
    ui.btnWeather.classList.toggle("active", state.rain);
    window.AUDIO.setRain(state.rain);
    addLog(state.rain ? "優しい小雨が降り始めました。" : "雨があがり、陽が差し込みました。");
    saveGame(false);
  };
  ui.btnBag.onclick = () => openBagModal();
  ui.btnQuests.onclick = () => openQuestModal();
  if (ui.questPanelToggle && ui.questPanel) {
    ui.questPanelToggle.onclick = () => ui.questPanel.classList.toggle("collapsed");
  }
  ui.btnSound.onclick = () => toggleMute();
  ui.btnPause.onclick = () => {
    if (state.paused) resumeFromExplicitAction();
    else setPaused(true, "btn", true);
  };
  ui.btnPortraitSave.onclick = () => {
    const ok = saveGame(true, "suspend");
    if (ok) toast("💾 保存しました");
  };
  ui.interact.onclick = () => triggerInteract();
  ui.modalClose.onclick = () => closeModal();
  ui.modal.onclick = (e) => { if (e.target === ui.modal) closeModal(); };
  ui.logToggle.onclick = () => {
    state.logOpen = !state.logOpen;
    ui.log.classList.toggle("hidden", !state.logOpen);
    ui.logLabel.textContent = state.logOpen ? "ログを隠す" : "ログを表示";
  };
  document.querySelectorAll(".skill-slot").forEach(btn => {
    btn.onclick = () => {
      window.AUDIO.unlock();
      if (state.paused) return;
      const s = btn.dataset.slot;
      if (s === "dodge") triggerDodge();
      else if (s === "potion") usePotion();
      else useSkill(Number(s));
    };
  });

  function toggleMute() {
    window.AUDIO.unlock();
    window.AUDIO.setMuted(!window.AUDIO.muted);
    ui.btnSound.textContent = window.AUDIO.muted ? "🔇" : "🔊";
  }

  function usePotion() {
    const p = state.player;
    if (p.downTimer > 0) return;
    if (p.potions <= 0) { toast("露草の霊薬がありません"); return; }
    if (p.hp >= p.maxHp) { toast("HPはすでに満タンです"); return; }
    p.potions--;
    const heal = Math.round(p.maxHp * 0.55);
    p.hp = Math.min(p.maxHp, p.hp + heal);
    window.AUDIO.play("heal");
    spawnRipple(p.x, p.y - 6, "#88d47c", 64);
    addFloat(p.x, p.y - 64, `+${heal}`, "#3f8c35", 16);
    addLog(`露草の霊薬で HP を ${heal} 回復しました（残り ${p.potions}）。`, "quest");
    toast(`🧪 露草の霊薬を使用（HP +${heal}）`);
    saveGame(false);
    syncHud();
  }

  function openBagModal(preserveFocus = false) {
    if (display.portrait || state.pauseReasons.has("save_error")) return;
    if (!preserveFocus) {
      window.AUDIO.unlock(); window.AUDIO.play("ui");
    }
    if (!setPaused(true, "bag", false) || state.pauseReasons.has("save_error")) return;
    state.activeModalReason = "bag";
    const p = state.player;
    ui.modalTitle.textContent = "持ち物・精霊カード";
    const cardsHtml = p.cardsOwned.length === 0
      ? `<p style="color:#847262;">まだカードを持っていません。橋の東のスライムや露ボタルを倒すとドロップすることがあります。</p>`
      : `<div class="bag-grid">${p.cardsOwned.map(cid => {
          const d = CARD_DEFS[cid];
          const eq = p.equippedCards.includes(cid);
          return `<div class="bag-card rare">
            <strong>🃏 ${d.name}</strong>
            <p>${d.desc}</p>
            <button class="mini-btn ${eq ? "off" : ""}" data-equip="${cid}">${eq ? "装着中（外す）" : "装着する"}</button>
          </div>`;
        }).join("")}</div>`;
      const curWt = WEAPON_TIERS[Math.min(WEAPON_TIERS.length - 1, Math.max(0, p.weaponTier || 0))];
      ui.modalBody.innerHTML = `
      <p><strong>素材</strong>：銅鉱石 <strong>${p.copper}</strong> ／ 川辺の露草 <strong>${p.herbs}</strong> ／ 苔ゼリー <strong>${p.jelly}</strong></p>
      <p style="margin-top:4px;"><strong>装備</strong>：${curWt.name} (ATK +${curWt.atkBonus}) ／ <strong>露草の霊薬</strong>：<strong>${p.potions}</strong> 個 <button class="mini-btn" id="btn-bag-potion" ${p.potions <= 0 || p.hp >= p.maxHp || p.downTimer > 0 ? "disabled" : ""}>使う (HP 55%回復)</button></p>
      <hr style="margin:10px 0;border:none;border-top:1px dashed rgba(52,41,33,.3);" />
      <p><strong>精霊カード</strong>（装着枠：<strong>${p.equippedCards.length}/${p.cardSlots}</strong>）</p>
      ${cardsHtml}
    `;
    const potBtn = document.getElementById("btn-bag-potion");
    if (potBtn) {
      potBtn.onclick = () => {
        usePotion();
        openBagModal(true);
      };
    }
    ui.modalBody.querySelectorAll("[data-equip]").forEach(btn => {
      btn.onclick = () => {
        const cid = btn.dataset.equip;
        const idx = p.equippedCards.indexOf(cid);
        if (idx >= 0) {
          p.equippedCards.splice(idx, 1);
          toast("カードを外しました");
        } else {
          if (p.equippedCards.length >= p.cardSlots) p.equippedCards.shift();
          p.equippedCards.push(cid);
          toast(`🃏 ${CARD_DEFS[cid].name}を装着しました！`);
        }
        window.AUDIO.play("ui");
        saveGame(false);
        openBagModal(true);
        syncHud();
      };
    });
    ui.modal.classList.remove("hidden");
    refreshModalPadFocus(!preserveFocus);
  }

  function openWorkshopModal(playSfx = true, preserveFocus = false) {
    if (display.portrait || state.pauseReasons.has("save_error")) return;
    if (playSfx) {
      window.AUDIO.unlock();
      window.AUDIO.play("ui");
    }
    if (!setPaused(true, "workshop", false) || state.pauseReasons.has("save_error")) return;
    state.activeModalReason = "workshop";
    const p = state.player;
    ui.modalTitle.textContent = "小屋の工房（安全クラフト）";
    const canPotion = p.herbs >= 2 && p.jelly >= 1;
    const canBuyPotion = p.gold >= 45;
    const nextWt = WEAPON_TIERS[p.weaponTier + 1] || null;
    const curWt = WEAPON_TIERS[Math.min(WEAPON_TIERS.length - 1, Math.max(0, p.weaponTier || 0))];
    const canBlade = Boolean(nextWt && p.copper >= nextWt.copper && p.jelly >= nextWt.jelly && p.herbs >= nextWt.herbs && p.gold >= nextWt.gold);
    const bladeReqParts = nextWt
      ? [
          nextWt.copper > 0 ? `銅鉱石 ${nextWt.copper}` : "",
          nextWt.jelly > 0 ? `苔ゼリー ${nextWt.jelly}` : "",
          nextWt.herbs > 0 ? `露草 ${nextWt.herbs}` : "",
          `${nextWt.gold} G`,
        ].filter(Boolean).join(" ＋ ")
      : "";
    const canSlot = p.cardSlots < 2 && p.copper >= 3 && p.jelly >= 4 && p.gold >= 80;

    ui.modalBody.innerHTML = `
      <p><strong>所持</strong>：${p.gold} G ／ 銅鉱石 <strong>${p.copper}</strong> ／ 川辺の露草 <strong>${p.herbs}</strong> ／ 苔ゼリー <strong>${p.jelly}</strong></p>
      <div class="bag-grid">
        <div class="bag-card">
          <strong>🧪 露草の霊薬（所持: ${p.potions}）</strong>
          <p>HP 55% 回復（[5]キー・持ち物から使用）</p>
          <p>調合：露草 2 ＋ 苔ゼリー 1 ／ 購入：45 G</p>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">
            <button class="mini-btn" data-craft="potion" ${canPotion ? "" : "disabled"}>調合 (+1)</button>
            <button class="mini-btn" data-craft="buy_potion" ${canBuyPotion ? "" : "disabled"}>買う (45G)</button>
          </div>
        </div>
        <div class="bag-card">
          <strong>🗡 ${nextWt ? `${nextWt.name}（ATK +${nextWt.atkBonus}）` : `${curWt.name}（最大強化済）`}</strong>
          <p>${nextWt ? `現在：${curWt.name} (ATK +${curWt.atkBonus}) → 次段階へ強化` : `攻撃力を永続 +${curWt.atkBonus}`}</p>
          <p>${nextWt ? `必要：${bladeReqParts}` : "全段階の作成が完了しています"}</p>
          <button class="mini-btn ${nextWt ? "" : "off"}" data-craft="blade" ${canBlade ? "" : "disabled"}>${nextWt ? "鍛える" : "最大強化済"}</button>
        </div>
        <div class="bag-card">
          <strong>🃏 カード枠拡張（${p.cardSlots}/2 枠）</strong>
          <p>全4種の精霊カードから最大2枚を選択装着</p>
          <p>必要：銅鉱石 3 ＋ 苔ゼリー 4 ＋ 80 G</p>
          <button class="mini-btn ${p.cardSlots >= 2 ? "off" : ""}" data-craft="slot" ${canSlot ? "" : "disabled"}>${p.cardSlots >= 2 ? "拡張済み" : "拡張する"}</button>
        </div>
      </div>
    `;
    ui.modalBody.querySelectorAll("[data-craft]").forEach(btn => {
      btn.onclick = () => {
        const kind = btn.dataset.craft;
        if (kind === "potion" && p.herbs >= 2 && p.jelly >= 1) {
          p.herbs -= 2; p.jelly -= 1; p.potions++;
          window.AUDIO.play("pickup");
          toast("🧪 露草の霊薬を調合しました！");
          addLog("工房で「露草の霊薬」を調合しました。", "loot");
        } else if (kind === "buy_potion" && p.gold >= 45) {
          p.gold -= 45; p.potions++;
          window.AUDIO.play("pickup");
          toast("🧪 露草の霊薬を購入しました！（-45G）");
          addLog("工房で「露草の霊薬」を購入しました（45G）。", "loot");
        } else if (kind === "blade" && canBlade && nextWt) {
          p.copper -= nextWt.copper; p.jelly -= nextWt.jelly; p.herbs -= nextWt.herbs; p.gold -= nextWt.gold;
          p.weaponTier = nextWt.tier;
          window.AUDIO.play("rare");
          toast(`🗡 ${nextWt.name}を鍛えました！（ATK +${nextWt.atkBonus}）`, "rare");
          addLog(`工房で「${nextWt.name}」を作成！ ATK ボーナスが +${nextWt.atkBonus} になりました。`, "quest");
        } else if (kind === "slot" && p.cardSlots < 2 && p.copper >= 3 && p.jelly >= 4 && p.gold >= 80) {
          p.copper -= 3; p.jelly -= 4; p.gold -= 80; p.cardSlots = 2;
          window.AUDIO.play("rare");
          toast("🃏 精霊カード装着枠が 2 枠になりました！", "rare");
          addLog("工房で「カード枠拡張」を完了！ 2枚まで装着できます。", "quest");
        }
        saveGame(true);
        syncHud();
        openWorkshopModal(false, true);
      };
    });
    ui.modal.classList.remove("hidden");
    refreshModalPadFocus(!preserveFocus);
  }

  function openQuestModal() {
    if (display.portrait || state.pauseReasons.has("save_error")) return;
    window.AUDIO.unlock(); window.AUDIO.play("ui");
    if (!setPaused(true, "quests", false) || state.pauseReasons.has("save_error")) return;
    state.activeModalReason = "quests";
    ui.modalTitle.textContent = "進行中の依頼";
    ui.modalBody.innerHTML = state.quests.map(q => {
      const lines = q.objectives
        ? q.objectives.map(o => `<div>${o.label}：<strong>${o.cur}/${o.req}</strong></div>`).join("")
        : `<div>${q.label}：<strong>${q.cur}/${q.req}</strong></div>`;
      return `<div class="bag-card" style="margin-bottom:8px;">
        <strong>${q.done ? "✅ " : ""}${q.title}</strong>
        <p>${lines}</p>
        <p>報酬：${q.rewardGold} G ／ 経験値 ${q.rewardXp}${q.rewardCopper ? ` ／ 銅鉱石 +${q.rewardCopper}` : ""}</p>
      </div>`;
    }).join("");
    ui.modal.classList.remove("hidden");
    refreshModalPadFocus(true);
  }

  // Gameplay actions (strictly ignores off-screen enemies for auto-aim per Astra §2!)
  function isInView(x, y, pad = 20) {
    return x >= state.cam.x - HALF_W - pad && x <= state.cam.x + HALF_W + pad &&
           y >= state.cam.y - HALF_H - pad && y <= state.cam.y + HALF_H + pad;
  }

  function getAimAngle(wx, wy) {
    if (wx != null && wy != null) return Math.atan2(wy - (state.player.y - 24), wx - state.player.x);
    if (padAim.active) return padAim.angle;
    const near = state.enemies
      .filter(e => !e.dead && isInView(e.x, e.y, 0))
      .sort((a, b) => Math.hypot(a.x - state.player.x, a.y - state.player.y) - Math.hypot(b.x - state.player.x, b.y - state.player.y))[0];
    if (near && Math.hypot(near.x - state.player.x, near.y - state.player.y) < 360) {
      return Math.atan2(near.y - state.player.y, near.x - state.player.x);
    }
    return { e: 0, w: Math.PI, n: -Math.PI / 2, s: Math.PI / 2 }[state.player.dir] ?? 0;
  }

  function useSkill(slot, wx, wy) {
    const p = state.player;
    if (p.downTimer > 0 || p.cds[slot] > 0) return;
    if (slot === 0) {
      const isCounter = (p.counterTimer || 0) > 0;
      p.counterTimer = 0;
      if ((p.comboTimer || 0) <= 0) p.comboStep = 0;
      const step = isCounter ? 2 : (p.comboStep || 0);
      p.comboStep = (step + 1) % 3;
      p.comboTimer = 0.85;
      p.cds[0] = isCounter ? 0.24 : (step === 2 ? 0.36 : 0.28);
      if (!inUpdateTick) skipSlot0CdTick = true;
      const ang = getAimAngle(wx, wy);
      p.attackAnim = isCounter ? 0.32 : (step === 2 ? 0.30 : 0.25);
      p.attackAngle = ang;
      updateFacingFromVec(Math.cos(ang), Math.sin(ang));
      window.AUDIO.play("swing");
      // Magnetic forward step-in lunge toward target so swings physically connect!
      const nearestTarget = state.enemies
        .filter(e => !e.dead && Math.hypot(e.x - p.x, e.y - p.y) < 165)
        .sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
      let lungeSpeed = step === 2 ? 190 : 120;
      if (nearestTarget) {
        const distToT = Math.hypot(nearestTarget.x - p.x, nearestTarget.y - p.y);
        if (distToT < nearestTarget.radius + 64) lungeSpeed = 0;
      }
      p.lungeVx = Math.cos(ang) * lungeSpeed;
      p.lungeVy = Math.sin(ang) * lungeSpeed;
      p.lungeTimer = lungeSpeed > 0 ? 0.09 : 0;

      const reach = isCounter ? 128 : (step === 2 ? 114 : 102);
      const curWt = WEAPON_TIERS[Math.min(WEAPON_TIERS.length - 1, Math.max(0, p.weaponTier || 0))];
      const slashColor = isCounter ? "#ffe28a" : (curWt?.slashColor || "#fff6d8");
      const arcSpan = isCounter ? 2.2 : (step === 2 ? 1.95 : 1.62);
      state.slashes.push({
        x: p.x + Math.cos(ang) * 14, y: p.y - 24 + Math.sin(ang) * 8,
        ang, r: isCounter ? 112 : (step === 2 ? 98 : 86),
        arc: arcSpan, t: 0, maxT: isCounter ? 0.28 : 0.22,
        color: slashColor, flipArc: step === 1,
      });
      if (isCounter || step === 2) state.shake = Math.max(state.shake, isCounter ? 5.5 : 3.5);
      for (const e of state.enemies) {
        if (e.dead) continue;
        const dx = e.x - p.x, dy = e.y - p.y, dist = Math.hypot(dx, dy);
        if (dist <= reach + e.radius) {
          const diff = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - ang), Math.cos(Math.atan2(dy, dx) - ang)));
          if (diff < (isCounter ? 1.45 : (step === 2 ? 1.32 : 1.2)) || dist < 52) {
            const comboMult = step === 2 ? 1.38 : (step === 1 ? 1.12 : 1.0);
            const mult = isCounter ? 2.2 : comboMult * (0.96 + nextRand() * 0.14);
            damageEnemy(e, Math.round(getAtk() * mult), isCounter ? "#d98c18" : "#3b2f26", isCounter || step === 2, isCounter);
          }
        }
      }
    } else if (slot === 1) {
      if (p.mp < 12) { toast("MPが足りません"); return; }
      p.mp -= 12; p.cds[1] = 2.2;
      p.attackAnim = 0.3;
      window.AUDIO.play("swing");
      state.slashes.push({ x: p.x, y: p.y - 22, ang: 0, r: 112, arc: Math.PI * 2, t: 0, maxT: 0.3, color: "#c2f2d8" });
      state.shake = Math.max(state.shake, 5);
      for (const e of state.enemies) {
        if (e.dead) continue;
        if (Math.hypot(e.x - p.x, e.y - p.y) <= 128 + e.radius) {
          e.dewMark = 4.0;
          damageEnemy(e, Math.round(getAtk() * 1.55), "#2d7e58", true);
        }
      }
    } else if (slot === 2) {
      if (p.mp < 9) { toast("MPが足りません"); return; }
      p.mp -= 9; p.cds[2] = 1.2;
      const ang = getAimAngle(wx, wy);
      updateFacingFromVec(Math.cos(ang), Math.sin(ang));
      window.AUDIO.play("arrow");
      state.projectiles.push({
        x: p.x + Math.cos(ang) * 20, y: p.y - 26 + Math.sin(ang) * 14,
        vx: Math.cos(ang) * 520, vy: Math.sin(ang) * 520,
        dmg: Math.round(getAtk() * 1.28), life: 0.9, fromPlayer: true, color: "#f7d463",
      });
    } else if (slot === 3) {
      if (p.mp < 16) { toast("MPが足りません"); return; }
      p.mp -= 16; p.cds[3] = 5.0;
      const heal = Math.round(p.maxHp * 0.42);
      p.hp = Math.min(p.maxHp, p.hp + heal);
      window.AUDIO.play("heal");
      spawnRipple(p.x, p.y - 6, "#88d47c", 74);
      addFloat(p.x, p.y - 64, `+${heal}`, "#3f8c35", 16);
      for (let i = 0; i < 16; i++) {
        const a = Math.random() * Math.PI * 2;
        state.particles.push({ x: p.x + Math.cos(a) * 14, y: p.y - 16, vx: Math.cos(a) * 35, vy: -50 - Math.random() * 45, life: 0.7, maxLife: 0.7, color: "#f7df8a", r: 3.5 });
      }
      addLog(`祈りの灯で HP を ${heal} 回復しました。`, "quest");
    }
  }

  function triggerDodge(padDx = 0, padDy = 0) {
    const p = state.player;
    if (p.downTimer > 0 || p.dodgeCd > 0) return;
    let dodgeCdReduce = 0;
    for (const cid of p.equippedCards) {
      if (CARD_DEFS[cid]?.dodgeCdReduce) dodgeCdReduce += CARD_DEFS[cid].dodgeCdReduce;
    }
    p.dodgeCd = Math.max(0.38, 0.62 - dodgeCdReduce); p.dodgeTimer = 0.22; p.invuln = 0.34;
    // Check Just-Dodge only during the late danger window so dodging feels skillful!
    const nearDanger = state.enemies.some(e => {
      if (e.dead || e.telegraph <= 0) return false;
      const maxT = e.telegraphMax || 0.72;
      if (e.telegraph > Math.min(0.42, maxT * 0.62)) return false;
      const tc = getTelegraphCenter(e);
      return Math.hypot(p.x - tc.x, p.y - tc.y) <= (e.telegraphRadius || 66) + 16;
    });
    if (nearDanger) {
      p.counterTimer = 2.0;
      p.dodgeCd = 0.22;
      state.hitstop = Math.max(state.hitstop, 0.085);
      state.shake = Math.max(state.shake, 3.5);
      spawnRipple(p.x, p.y - 6, "#ffe48a", 72);
      addFloat(p.x, p.y - 62, "JUST!", "#e29a16", 18);
      window.AUDIO.play("rare");
    }
    const dx = (touchMove.active ? touchMove.dx : 0)
      || (Math.abs(padDx) > 0.2 ? padDx : 0)
      || (Number(keys.has("KeyD") || keys.has("ArrowRight")) - Number(keys.has("KeyA") || keys.has("ArrowLeft")));
    const dy = (touchMove.active ? touchMove.dy : 0)
      || (Math.abs(padDy) > 0.2 ? padDy : 0)
      || (Number(keys.has("KeyS") || keys.has("ArrowDown")) - Number(keys.has("KeyW") || keys.has("ArrowUp")));
    if (dx || dy) { const l = Math.hypot(dx, dy); p.dodgeDx = dx / l; p.dodgeDy = dy / l; }
    else {
      const m = { e: [1, 0], w: [-1, 0], n: [0, -1], s: [0, 1] }[p.dir] || [1, 0];
      p.dodgeDx = m[0]; p.dodgeDy = m[1];
    }
    window.AUDIO.play("dodge");
    for (let i = 0; i < 7; i++) {
      state.particles.push({ x: p.x, y: p.y - 4, vx: -p.dodgeDx * 40 + (Math.random() - 0.5) * 40, vy: -p.dodgeDy * 25 - Math.random() * 20, life: 0.35, maxLife: 0.35, color: "#efe4c8", r: 5 + Math.random() * 4 });
    }
  }

  function damageEnemy(e, dmg, color = "#3b2f26", heavy = false, forceCrit = false) {
    if (e.dead) return;
    let critBonus = 0;
    for (const cid of state.player.equippedCards) {
      if (CARD_DEFS[cid]?.crit) critBonus += CARD_DEFS[cid].crit;
    }
    const isVuln = (e.vulnerableTimer || 0) > 0;
    const crit = forceCrit || nextRand() < Math.min(0.65, 0.16 + critBonus);
    const total = Math.round(dmg * (crit && !forceCrit ? 1.55 : 1) * (isVuln ? 1.5 : 1));
    e.hp -= total; e.hitFlash = 0.16; state.targetId = e.id;
    // Cancel normal enemy charge on heavy hit or crit -> feels crisp & fair!
    if (e.type !== "giant_slime" && e.telegraph > 0 && (heavy || crit)) {
      e.telegraph = 0;
      e.attackCd = Math.max(e.attackCd, 1.35);
      addFloat(e.x, enemyHitCenterY(e) - 48, "BREAK!", "#2d8a86", 14);
    }
    const ang = Math.atan2(e.y - state.player.y, e.x - state.player.x);
    const knockScale = e.type === "giant_slime" ? 0.25 : 1;
    e.knockX = Math.cos(ang) * (heavy ? 180 : 110) * knockScale;
    e.knockY = Math.sin(ang) * (heavy ? 180 : 110) * knockScale;
    addFloat(e.x + (Math.random() - 0.5) * 16, enemyHitCenterY(e) - (e.type === "giant_slime" ? 90 : 28), crit ? `${total}!` : String(total), crit ? "#c47412" : color, crit ? 18 : 14);
    state.hitstop = Math.max(state.hitstop, heavy || crit ? 0.055 : 0.032);
    state.shake = Math.max(state.shake, heavy || crit ? 5.2 : 2.8);
    // Sharp 4-point contact impact flash right between blade & enemy!
    const hx = state.player.x + (e.x - state.player.x) * 0.72;
    const hy = enemyHitCenterY(e) + (e.type === "giant_slime" ? 12 : 0);
    state.slashes.push({
      impact: true, x: hx, y: hy,
      ang: ang + (Math.random() - 0.5) * 0.5,
      r: (heavy || crit) ? 34 : 24,
      t: 0, maxT: 0.16, color: crit ? "#ffe47a" : "#fff7dc",
    });
    window.AUDIO.play("hit");
    for (let i = 0; i < (crit ? 10 : 6); i++) {
      const a = Math.random() * Math.PI * 2;
      state.particles.push({
        x: e.x, y: enemyHitCenterY(e), vx: Math.cos(a) * (60 + Math.random() * 90), vy: Math.sin(a) * 50 - 30 - Math.random() * 50,
        life: 0.42, maxLife: 0.42, color: e.type === "dew_wisp" ? "#9de0eb" : "#b8e08d", r: 3.5 + Math.random() * 2.5,
      });
    }
    let totalLeech = 0;
    let hasChain = false;
    for (const cid of state.player.equippedCards) {
      const card = CARD_DEFS[cid];
      if (card?.leech) totalLeech += card.leech;
      if (card?.chain) hasChain = true;
    }
    if (totalLeech > 0) state.player.hp = Math.min(state.player.maxHp, state.player.hp + totalLeech);
    if (hasChain && nextRand() < 0.30) {
      const other = state.enemies.find(o => !o.dead && o.id !== e.id && Math.hypot(o.x - e.x, o.y - e.y) < 170);
      if (other) {
        state.slashes.push({ x: e.x, y: enemyHitCenterY(e), tx: other.x, ty: enemyHitCenterY(other), beam: true, t: 0, maxT: 0.2, color: "#9ee2f5" });
        other.hp -= Math.round(total * 0.5);
        addFloat(other.x, enemyHitCenterY(other) - 30, `${Math.round(total * 0.5)}`, "#3a89b8", 13);
        if (other.hp <= 0) defeatEnemy(other);
      }
    }
    if (e.hp <= 0) defeatEnemy(e);
  }

  function defeatEnemy(e) {
    if (e.dead) return;
    const gen = e.spawnGen || 1;
    if (e.awardedGen === gen) {
      e.dead = true;
      return;
    }
    e.awardedGen = gen;
    state.killSeq = (state.killSeq || 0) + 1;
    e.lastKillSeq = state.killSeq;

    const isBoss = e.type === "giant_slime";
    e.dead = true; e.respawn = isBoss ? 45 : 12; e.telegraph = 0;
    window.AUDIO.play("purify");
    for (let i = 0; i < (isBoss ? 28 : 18); i++) {
      const a = Math.random() * Math.PI * 2;
      state.particles.push({
        x: e.x, y: enemyHitCenterY(e), vx: Math.cos(a) * (40 + Math.random() * 110), vy: Math.sin(a) * 50 - 50 - Math.random() * 60,
        life: 0.65, maxLife: 0.65, color: i % 2 === 0 ? "#fff5d2" : e.type === "dew_wisp" ? "#8ad6ed" : "#9bd474", r: 3 + Math.random() * 3.5,
      });
    }
    const gainedXp = (state.player.lv - e.lv >= 2) ? Math.max(4, Math.round(e.xp * 0.5)) : e.xp;
    gainXp(gainedXp); state.player.gold += e.gold;
    const hasCardInPlay = (cid) => state.player.cardsOwned.includes(cid) || state.drops.some(d => d.kind === "card" && d.cardId === cid);
    if (isBoss) {
      state.player.copper += 3;
      addFloat(e.x, enemyHitCenterY(e) - 66, "銅鉱石 +3", "#995c22", 14);
      addLog("大苔スライムから銅鉱石を 3個 獲得しました！", "loot");
      const unowned = Object.keys(CARD_DEFS).find(k => !hasCardInPlay(k));
      if (unowned) {
        state.drops.push({
          id: `drop_${e.id}_g${gen}_card_${unowned}`,
          x: e.x + 18, y: e.y + 8, kind: "card", cardId: unowned, name: CARD_DEFS[unowned].name, rare: true, bob: 0,
          sourceEnemyId: e.id, sourceSpawnGen: gen,
        });
        window.AUDIO.play("rare");
        toast(`✨ ${CARD_DEFS[unowned].name} が輝いている！`, "rare");
      }
      const bq = state.quests.find(x => x.id === "windmill");
      if (bq && !bq.done) {
        const obj = bq.objectives.find(o => o.key === "boss");
        if (obj) { obj.cur = 1; completeQuest(bq); }
        if (USE_TERRACE) {
          spawnRipple(1960, 1316, "#7df2df", 220);
          spawnRipple(1960, 1316, "#ffe896", 145);
          state.shake = Math.max(state.shake, 7);
          for (let i = 0; i < 26; i++) {
            const a = (i / 26) * Math.PI * 2;
            state.particles.push({
              x: 1960 + Math.cos(a) * 26, y: 1316 + Math.sin(a) * 14,
              vx: Math.cos(a) * 48, vy: -70 - Math.random() * 65,
              life: 1.1, maxLife: 1.1, color: i % 2 === 0 ? "#8cf5e6" : "#ffea9d", r: 3.5 + Math.random() * 2.5,
            });
          }
          addLog("古石門の霧が晴れ、癒やしの泉が蘇りました！近づくと HP・MP が回復します。", "quest");
          toast("✨ 古石門が解放され、癒やしの泉が使えるようになりました！", "rare");
        }
      }
    } else {
      if (nextRand() < 0.85) {
        state.drops.push({
          id: `drop_${e.id}_g${gen}_jelly`,
          x: e.x + (nextRand() - 0.5) * 28, y: e.y + (nextRand() - 0.5) * 14, kind: "jelly", cardId: null, name: "苔ゼリー", rare: false, bob: nextRand() * 6,
          sourceEnemyId: e.id, sourceSpawnGen: gen,
        });
      }
      const primaryCard = e.type === "dew_wisp" ? "dew_wisp" : "moss_slime";
      const altCard = e.type === "dew_wisp" ? "wind_gale" : "stone_ward";
      const cardKey = !hasCardInPlay(primaryCard) ? primaryCard : altCard;
      if (!hasCardInPlay(cardKey) && nextRand() < (cardKey === altCard ? 0.22 : 0.42)) {
        state.drops.push({
          id: `drop_${e.id}_g${gen}_card_${cardKey}`,
          x: e.x + (nextRand() - 0.5) * 32, y: e.y + 8, kind: "card", cardId: cardKey, name: CARD_DEFS[cardKey].name, rare: true, bob: 0,
          sourceEnemyId: e.id, sourceSpawnGen: gen,
        });
        window.AUDIO.play("rare");
        toast(`✨ ${CARD_DEFS[cardKey].name} が輝いている！`, "rare");
      }
    }
    if (e.type === "moss_slime") {
      const q = state.quests.find(x => x.id === "slime");
      if (q && !q.done) { q.cur = Math.min(q.req, q.cur + 1); if (q.cur >= q.req) completeQuest(q); }
    }
    syncHud();
  }

  function gainXp(n) {
    const p = state.player; p.xp += n;
    while (p.xp >= p.nextXp) {
      p.xp -= p.nextXp; p.lv++; p.nextXp = Math.round(p.nextXp * 1.70);
      p.maxHp += 22; p.hp = p.maxHp; p.maxMp += 10; p.mp = p.maxMp;
      p.baseAtk += 4; p.baseDef += 2;
      window.AUDIO.play("levelup");
      toast(`🎉 レベル ${p.lv} に上がった！`);
      addLog(`レベルアップ！ Lv.${p.lv} になりました（ATK+4, DEF+2）。`, "quest");
    }
  }

  function completeQuest(q) {
    q.done = true;
    state.player.gold += q.rewardGold;
    if (q.rewardCopper) state.player.copper += q.rewardCopper;
    gainXp(q.rewardXp);
    const extra = q.rewardCopper ? `・銅鉱石 +${q.rewardCopper}` : "";
    toast(`📜 依頼達成「${q.title}」 +${q.rewardGold} G${extra}`);
    addLog(`依頼「${q.title}」を達成！ ${q.rewardGold} G・経験値 ${q.rewardXp}${extra} を獲得。`, "quest");
    saveGame(true);
  }

  function triggerInteract() {
    if (state.player.downTimer > 0) return;
    const inter = state.nearestInteract;
    if (!inter) return;
    if (inter.type === "workshop") {
      openWorkshopModal(true);
    } else if (inter.type === "npc") {
      const c = state.companion;
      if (!c.joined) {
        c.joined = true;
        window.AUDIO.play("heal");
        addLog("ミエル：一緒に風見の水路を見回りに行きましょう！回復は任せてください。", "npc");
        toast("🤝 ミエルがパーティに加わった！");
        const q = state.quests.find(x => x.id === "party");
        if (q && !q.done) {
          const obj = q.objectives.find(o => o.key === "pt"); obj.cur = 1;
          if (q.objectives.every(o => o.cur >= o.req)) completeQuest(q);
        }
      } else if (c.manualHealCd > 0) {
        window.AUDIO.play("ui");
        const rem = Math.ceil(c.manualHealCd);
        addLog(`ミエル：まだ風の魔力を休ませています（あと ${rem} 秒）。`, "npc");
        toast(`ミエル：回復まであと ${rem} 秒`);
      } else if (state.player.hp > state.player.maxHp * 0.60) {
        window.AUDIO.play("ui");
        addLog("ミエル：まだ元気そうですよ！ HP 60%以下になったら声をかけてください。", "npc");
        toast("HP 60%以下でミエルに回復してもらえます");
      } else {
        c.manualHealCd = 30;
        c.castAnim = 1.1;
        const heal = 40;
        state.player.hp = Math.min(state.player.maxHp, state.player.hp + heal);
        window.AUDIO.play("heal");
        spawnRipple(state.player.x, state.player.y - 6, "#86d47a", 54);
        addFloat(state.player.x, state.player.y - 60, `+${heal}`, "#4a9c46", 14);
        addLog("ミエル：風車の羽根が気持ちよく回ってますね。少し癒やしておきます！", "npc");
        toast("ミエル：回復しておきました！（CD 30秒）");
      }
      saveGame(false);
      syncHud();
    } else if (inter.type === "courier") {
      const dq = state.quests.find(q => q.id === "delivery");
      const pickupObj = dq?.objectives?.find(o => o.key === "pickup");
      if (dq && !dq.done && pickupObj && pickupObj.cur < pickupObj.req) {
        pickupObj.cur = 1;
        window.AUDIO.play("rare");
        spawnRipple(state.courier.x, state.courier.y - 6, "#f5d76e", 64);
        addLog("配達人トーマ：東の古石門までこの荷物を届けてくれないか？お礼に霊薬と小遣いを渡すよ！", "quest");
        toast("📦 荷物を預かった！東の古石門へ届けよう");
        saveGame(false);
        syncHud();
      } else if (dq && !dq.done) {
        window.AUDIO.play("ui");
        const msg = "荷物は東の古石門（風車のさらに東）で [F] を押せば届けられるよ！";
        addLog(`配達人トーマ：${msg}`, "npc");
        toast(`📦 ${msg}`);
      } else {
        window.AUDIO.play("ui");
        const msg = "届けてくれてありがとう！南の階段の先にも広い狩場が続いているよ。";
        addLog(`配達人トーマ：${msg}`, "npc");
        toast(`📦 ${msg}`);
      }
    } else if (inter.type === "sign") {
      window.AUDIO.play("ui");
      const msg = USE_TERRACE
        ? "東：古石門・大苔スライム／北階段：北尾根 N1／南階段：陽だまりの下段 S1"
        : "東の橋先：風見の水路／北：古い風車・陽だまりの草原へ／南：精霊の森（準備中）";
      addLog(`道標：${msg}`);
      toast(`🪧 ${msg}`);
    } else if (inter.type === "chest") {
      const ch = inter.ref;
      if (!state.openedChests.includes(ch.id)) {
        state.openedChests.push(ch.id);
        const p = state.player;
        p.copper += 2;
        p.potions += 1;
        p.gold += 80;
        window.AUDIO.play("rare");
        spawnRipple(ch.x, ch.y - 4, "#f5d76e", 68);
        for (let i = 0; i < 20; i++) {
          const a = (i / 20) * Math.PI * 2 + Math.random() * 0.25;
          const sp = 42 + Math.random() * 78;
          state.particles.push({
            x: ch.x, y: ch.y - 16,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp * 0.45 - 45 - Math.random() * 55,
            life: 0.72, maxLife: 0.72,
            color: i % 3 === 0 ? "#fff8d6" : i % 3 === 1 ? "#f2c64b" : "#9fe3a8",
            r: 3 + Math.random() * 2.5,
          });
        }
        addFloat(ch.x, ch.y - 46, "銅鉱石 +2 / 霊薬 +1 / 80 G", "#b06d14", 13);
        addLog("古い宝箱を開けた！ 銅鉱石 +2・露草の霊薬 +1・80 G を手に入れた。", "loot");
        toast("🧰 宝箱を開けた！（銅鉱石 +2 / 露草の霊薬 +1 / 80 G）", "rare");
        const cq = state.quests.find(x => x.id === "chest");
        if (cq && !cq.done) {
          const obj = cq.objectives?.find(o => o.key === "chest");
          if (obj) obj.cur = obj.req;
          completeQuest(cq);
        } else {
          saveGame(true);
        }
        syncHud();
      }
    } else if (inter.type === "gate") {
      const dq = state.quests.find(q => q.id === "delivery");
      const pObj = dq?.objectives?.find(o => o.key === "pickup");
      const dObj = dq?.objectives?.find(o => o.key === "deliver");
      if (dq && !dq.done && pObj && pObj.cur >= 1 && dObj && dObj.cur < 1) {
        dObj.cur = 1;
        state.player.potions += 1;
        window.AUDIO.play("rare");
        spawnRipple(1960, 1316, "#f5d76e", 118);
        addLog("古石門に荷物を届けました！霊薬を 1個 獲得。", "loot");
        completeQuest(dq);
        syncHud();
        return;
      }
      window.AUDIO.play("ui");
      const bossDefeated = Boolean(
        state.quests.find(q => q.id === "windmill")?.done ||
        state.enemies.find(e => e.type === "giant_slime")?.dead
      );
      if (!bossDefeated) {
        const msg = "大苔スライムを倒すと道が開きそうです";
        addLog(`東の立て札：${msg}`, "quest");
        toast(`🚧 ${msg}`);
      } else {
        const hpGain = state.player.maxHp - state.player.hp;
        const mpGain = state.player.maxMp - state.player.mp;
        if (hpGain > 0 || mpGain > 0) {
          state.player.hp = state.player.maxHp;
          state.player.mp = state.player.maxMp;
          window.AUDIO.play("heal");
          spawnRipple(1960, 1316, "#86f2e2", 120);
          addLog("古石門の癒やしの泉で HP・MP が全回復しました。", "quest");
          toast("✨ 癒やしの泉で全回復！");
        } else {
          const msg = "陽だまりの草原（標準狩場）は準備中。泉はいつでも全回復できます。";
          addLog(`東の立て札：${msg}`, "quest");
          toast(`🌿 ${msg}`);
        }
      }
    } else if (inter.type === "node") {
      const n = inter.ref; n.active = false; n.respawn = 18;
      window.AUDIO.play("pickup");
      if (n.kind === "herb") {
        state.player.herbs++;
        addFloat(n.x, n.y - 36, "川辺の露草 +1", "#3f7d2f", 13);
        addLog("川辺の露草を採取しました。", "loot");
        const q = state.quests.find(x => x.id === "party");
        if (q && !q.done) {
          const obj = q.objectives.find(o => o.key === "herb"); obj.cur = Math.min(obj.req, obj.cur + 1);
          if (q.objectives.every(o => o.cur >= o.req)) completeQuest(q);
        }
      } else {
        state.player.copper++;
        addFloat(n.x, n.y - 36, "銅鉱石 +1", "#995c22", 13);
        addLog("銅鉱石を採掘しました。", "loot");
      }
      saveGame(false);
      syncHud();
    }
  }

  function pickupDrop(d) {
    const idx = state.drops.indexOf(d); if (idx < 0) return;
    state.drops.splice(idx, 1);
    window.AUDIO.play(d.rare ? "rare" : "pickup");
    if (d.kind === "card") {
      if (!state.player.cardsOwned.includes(d.cardId)) state.player.cardsOwned.push(d.cardId);
      addLog(`精霊カード「${d.name}」を手に入れた！ [B] で装着できます。`, "rare");
      toast(`🃏 ${d.name} 入手！`, "rare");
      saveGame(true, "progress");
    } else {
      state.player.jelly++;
      addLog(`${d.name} を拾いました。`, "loot");
      saveGame(false, "progress");
    }
    syncHud();
  }

  function spawnRipple(x, y, color, maxR) {
    state.ripples.push({ x, y, r: 6, maxR, color, life: 0.45, maxLife: 0.45 });
  }
  function addFloat(x, y, text, color, size = 14) {
    state.floats.push({ x, y, text, color, size, life: 0.9, maxLife: 0.9 });
  }

  function updateFacingFromVec(dx, dy) {
    const p = state.player;
    if (Math.abs(dx) > Math.abs(dy)) p.dir = dx >= 0 ? "e" : "w";
    else p.dir = dy >= 0 ? "s" : "n";
    if (Math.abs(dx) < 0.25 && Math.abs(dy) < 0.25) return;
    const ax = dx > 0.3 ? "e" : dx < -0.3 ? "w" : "";
    const ay = dy > 0.3 ? "s" : dy < -0.3 ? "n" : "";
    p.facing = (ay + ax) || "s";
  }

  // Standard Gamepad polling (tracks active pad identity; disconnect triggers auto-pause per Astra §5!)
  function pollGamepad(dt = 0.016) {
    const rawPads = Array.from(navigator.getGamepads?.() || []);
    let pad = null;
    if (activePadIndex !== null) {
      const candidate = rawPads[activePadIndex];
      if (candidate && candidate.connected && (candidate.id || "") === activePadId) {
        pad = candidate;
      } else {
        activePadIndex = null;
        activePadId = null;
        for (const k in prevPadBtns) delete prevPadBtns[k];
        padNavDir = 0; padNavTimer = 0; padNavWaitNeutral = false; padFocusIndex = 0;
        clearInputs();
        setPaused(true, "gamepad_disconnect", !display.portrait && ui.modal.classList.contains("hidden"));
        return null;
      }
    } else {
      const idx = rawPads.findIndex(p => p?.connected);
      if (idx < 0) return null;
      pad = rawPads[idx];
      activePadIndex = idx;
      activePadId = pad.id || "";
      syncPadButtonsHeld(pad);
    }

    const btnPressed = (idx) => {
      const now = !!pad.buttons[idx]?.pressed;
      const edge = now && !prevPadBtns[idx];
      prevPadBtns[idx] = now;
      return edge;
    };

    const lx = Math.abs(pad.axes[0] || 0) > 0.2 ? pad.axes[0] : 0;
    const ly = Math.abs(pad.axes[1] || 0) > 0.2 ? pad.axes[1] : 0;
    const rx = pad.axes[2] || 0;
    const ry = pad.axes[3] || 0;
    if (Math.hypot(rx, ry) > 0.25) {
      padAim.active = true;
      padAim.angle = Math.atan2(ry, rx);
    } else {
      padAim.active = false;
    }

    const startEdge = btnPressed(9); // Menu / Start
    if (startEdge) {
      if (!ui.modal.classList.contains("hidden")) {
        if (state.activeModalReason === "pause") resumeFromExplicitAction();
        else closeModal();
      } else if (state.paused) {
        resumeFromExplicitAction();
      } else {
        setPaused(true, "pad", true);
      }
      return null;
    }

    if (ui.modal.classList.contains("hidden") && !state.paused && state.hitstop > 0) {
      const buffered = {
        selectEdge: btnPressed(8),
        questEdge: btnPressed(7) || btnPressed(10),
        ltEdge: btnPressed(6),
        xEdge: btnPressed(2),
        xHeld: !!pad.buttons[2]?.pressed,
        lbEdge: btnPressed(4),
        rbEdge: btnPressed(5),
        yEdge: btnPressed(3),
        bEdge: btnPressed(1),
        aEdge: btnPressed(0),
      };
      if (!pendingPadActions) {
        pendingPadActions = buffered;
      } else {
        for (const k of Object.keys(buffered)) {
          pendingPadActions[k] = k === "xHeld" ? buffered.xHeld : (pendingPadActions[k] || buffered[k]);
        }
      }
      return null;
    }

    const aEdge = btnPressed(0);
    const bEdge = btnPressed(1);
    const xEdge = btnPressed(2);
    const yEdge = btnPressed(3);
    const lbEdge = btnPressed(4);
    const rbEdge = btnPressed(5);
    const ltEdge = btnPressed(6);
    const rtEdge = btnPressed(7);
    const selectEdge = btnPressed(8);
    const l3Edge = btnPressed(10);
    const dUp = !!pad.buttons[12]?.pressed;
    const dDown = !!pad.buttons[13]?.pressed;
    const dLeft = !!pad.buttons[14]?.pressed;
    const dRight = !!pad.buttons[15]?.pressed;

    // Modal navigation mode (D-pad / left stick + A confirm + B close)
    if (!ui.modal.classList.contains("hidden")) {
      holdAttackPad = false;
      const step = (dDown || ly > 0.55 || dRight || lx > 0.55) ? 1
        : (dUp || ly < -0.55 || dLeft || lx < -0.55) ? -1 : 0;
      if (padNavWaitNeutral) {
        if (step === 0) {
          padNavWaitNeutral = false;
          padNavDir = 0;
          padNavTimer = 0;
        }
      } else if (step !== 0) {
        if (step !== padNavDir) {
          padNavDir = step;
          padNavTimer = 0.32;
          moveModalPadFocus(step);
        } else {
          padNavTimer -= dt;
          if (padNavTimer <= 0) {
            padNavTimer = 0.14;
            moveModalPadFocus(step);
          }
        }
      } else {
        padNavDir = 0;
        padNavTimer = 0;
      }
      if (aEdge) {
        const items = getModalFocusableItems();
        const target = items[padFocusIndex] || items[0];
        if (target) target.click();
      } else if (bEdge) {
        closeModal();
      } else if (selectEdge && state.activeModalReason === "bag") {
        closeModal();
      } else if ((rtEdge || l3Edge) && state.activeModalReason === "quests") {
        closeModal();
      }
      return null;
    }

    if (state.paused) {
      holdAttackPad = false;
      return null;
    }

    if (lx || ly) state.player.dest = null;
    return {
      lx, ly,
      actions: {
        selectEdge,
        questEdge: rtEdge || l3Edge,
        ltEdge,
        xEdge,
        xHeld: !!pad.buttons[2]?.pressed,
        lbEdge,
        rbEdge,
        yEdge,
        bEdge,
        aEdge,
      },
    };
  }

  function update(dt) {
    const padInput = pollGamepad(dt);
    // Strict combat pause: nothing advances while paused! (Fixes Astra §5 blade/clock bug)
    if (state.paused || display.portrait) return;

    state.combatClock += dt;
    state.bladeAngle += dt * 0.48;
    state.autoSaveTimer += dt;
    if (state.autoSaveTimer >= 12) {
      state.autoSaveTimer = 0;
      saveGame(false, state.player.downTimer > 0 ? "suspend" : "progress");
    }

    if (state.hitstop > 0) { state.hitstop -= dt; return; }
    state.shake = Math.max(0, state.shake - dt * 22);

    const p = state.player;
    const c = state.companion;
    c.manualHealCd = Math.max(0, c.manualHealCd - dt);
    c.castAnim = Math.max(0, (c.castAnim || 0) - dt);
    p.invuln = Math.max(0, p.invuln - dt);
    p.hurtFlash = Math.max(0, p.hurtFlash - dt);
    p.dodgeCd = Math.max(0, p.dodgeCd - dt);
    p.counterTimer = Math.max(0, (p.counterTimer || 0) - dt);
    p.comboTimer = Math.max(0, (p.comboTimer || 0) - dt);
    p.attackAnim = Math.max(0, p.attackAnim - dt);
    if ((p.lungeTimer || 0) > 0) {
      p.lungeTimer = Math.max(0, p.lungeTimer - dt);
      const lx = p.x + (p.lungeVx || 0) * dt;
      const ly = p.y + (p.lungeVy || 0) * dt;
      if (!isBlocked(lx, p.y)) p.x = lx;
      if (!isBlocked(p.x, ly)) p.y = ly;
    }
    if (skipSlot0CdTick) {
      skipSlot0CdTick = false;
    } else {
      p.cds[0] = Math.max(0, p.cds[0] - dt);
    }
    for (let i = 1; i < 4; i++) p.cds[i] = Math.max(0, p.cds[i] - dt);

    // 0R-C2: Execute gamepad actions & hold-to-attack AFTER CD decrement so slot 0 never loses a frame of its 0.34s CD
    inUpdateTick = true;
    try {
      const act = pendingPadActions ? {
        selectEdge: pendingPadActions.selectEdge || padInput?.actions?.selectEdge,
        questEdge: pendingPadActions.questEdge || padInput?.actions?.questEdge,
        ltEdge: pendingPadActions.ltEdge || padInput?.actions?.ltEdge,
        xEdge: pendingPadActions.xEdge || padInput?.actions?.xEdge,
        xHeld: padInput?.actions ? padInput.actions.xHeld : pendingPadActions.xHeld,
        lbEdge: pendingPadActions.lbEdge || padInput?.actions?.lbEdge,
        rbEdge: pendingPadActions.rbEdge || padInput?.actions?.rbEdge,
        yEdge: pendingPadActions.yEdge || padInput?.actions?.yEdge,
        bEdge: pendingPadActions.bEdge || padInput?.actions?.bEdge,
        aEdge: pendingPadActions.aEdge || padInput?.actions?.aEdge,
      } : padInput?.actions;
      pendingPadActions = null;
      if (act) {
        if (act.selectEdge) {
          openBagModal();
          if (state.paused) return;
        } else if (act.questEdge) {
          openQuestModal();
          if (state.paused) return;
        } else {
          if (act.ltEdge) usePotion();
          if (act.xEdge) {
            holdAttackPad = true;
            useSkill(0);
          } else if (!act.xHeld) {
            holdAttackPad = false;
          }
          if (act.lbEdge) useSkill(1);
          if (act.rbEdge) useSkill(2);
          if (act.yEdge) useSkill(3);
          if (act.bEdge) triggerDodge(padInput.lx, padInput.ly);
          if (act.aEdge) triggerInteract();
        }
      }

      if ((holdAttackKey || holdAttackPad || holdAttackTouchId !== null) && !state.paused && ui.modal.classList.contains("hidden") && p.downTimer <= 0 && p.cds[0] <= 0) {
        useSkill(0);
      }
    } finally {
      inUpdateTick = false;
    }

    if (p.downTimer > 0) {
      p.downTimer -= dt;
      p.moving = false;
      p.dest = null;
      if (p.downTimer <= 0) {
        p.downTimer = 0;
        const respawnPt = USE_TERRACE ? TW.SPAWN : { x: 696, y: 668 };
        p.x = respawnPt.x; p.y = respawnPt.y;
        p.dir = "e"; p.facing = "se";
        if (state.companion.joined) {
          state.companion.x = p.x - 54;
          state.companion.y = p.y - 6;
        }
        const lostGold = Math.floor(p.gold * 0.1);
        p.gold = Math.max(0, p.gold - lostGold);
        p.hp = p.maxHp; p.mp = p.maxMp;
        p.invuln = 1.5;
        state.targetId = null;
        state.cam = clampCam(p.x, p.y - 24);
        const homeLabel = USE_TERRACE ? "分岐広場 F" : "橋の西詰";
        spawnRipple(p.x, p.y - 6, "#f7df8a", 64);
        addLog(lostGold > 0 ? `${homeLabel}へ復帰しました（所持金 -${lostGold} G）。` : `${homeLabel}へ復帰しました。`, "quest");
        toast(lostGold > 0 ? `🏕 ${homeLabel}へ復帰（-${lostGold} G）` : `🏕 ${homeLabel}へ復帰`);
        saveGame(false);
      }
    } else {
      p.mp = Math.min(p.maxMp, p.mp + dt * 3.8);

      // Unified movement input (Keyboard + Gamepad + Touch + Click-to-move)
      let mx = (Number(keys.has("KeyD") || keys.has("ArrowRight")) - Number(keys.has("KeyA") || keys.has("ArrowLeft")));
      let my = (Number(keys.has("KeyS") || keys.has("ArrowDown")) - Number(keys.has("KeyW") || keys.has("ArrowUp")));
      if (padInput && (padInput.lx || padInput.ly)) { mx = padInput.lx; my = padInput.ly; }
      if (touchMove.active && (Math.abs(touchMove.dx) > 0.1 || Math.abs(touchMove.dy) > 0.1)) {
        mx = touchMove.dx; my = touchMove.dy;
      }

      if (p.dodgeTimer > 0) {
        p.dodgeTimer -= dt;
        const nx = p.x + p.dodgeDx * 440 * dt, ny = p.y + p.dodgeDy * 440 * dt;
        if (!isBlocked(nx, p.y)) p.x = nx;
        if (!isBlocked(p.x, ny)) p.y = ny;
        p.moving = true;
      } else if (mx || my) {
        const l = Math.min(1, Math.hypot(mx, my));
        const n = Math.hypot(mx, my) || 1;
        const spd = 215 * l;
        const nx = p.x + (mx / n) * spd * dt, ny = p.y + (my / n) * spd * dt;
        if (!isBlocked(nx, p.y)) p.x = nx;
        if (!isBlocked(p.x, ny)) p.y = ny;
        updateFacingFromVec(mx, my);
        p.moving = true; p.walkTime += dt * 7.5;
        // Footstep watercolor dust puff on each heel contact
        const stepIdx = Math.floor(p.walkTime * 1.15);
        if (stepIdx !== (p.lastStepIdx || 0)) {
          p.lastStepIdx = stepIdx;
          const bOff = p.dir === "w" ? 6 : -6;
          for (let i = 0; i < 2; i++) {
            state.particles.push({
              x: p.x + bOff + (Math.random() - 0.5) * 6,
              y: p.y - 2 + (Math.random() - 0.5) * 3,
              vx: -(mx / n) * 22 + (Math.random() - 0.5) * 18,
              vy: -14 - Math.random() * 14,
              life: 0.34, maxLife: 0.34, color: "#efe1c2", r: 3.2 + Math.random() * 2.2,
            });
          }
        }
      } else if (p.dest) {
        const dx = p.dest.x - p.x, dy = p.dest.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 10) { p.dest = null; p.moving = false; }
        else {
          const ux = dx / dist, uy = dy / dist;
          const nx = p.x + ux * 205 * dt, ny = p.y + uy * 205 * dt;
          const bx = isBlocked(nx, p.y), by = isBlocked(p.x, ny);
          if (!bx) p.x = nx;
          if (!by) p.y = ny;
          if (bx && by) p.dest = null;
          updateFacingFromVec(ux, uy);
          p.moving = true; p.walkTime += dt * 7.2;
          const stepIdx = Math.floor(p.walkTime * 1.15);
          if (stepIdx !== (p.lastStepIdx || 0)) {
            p.lastStepIdx = stepIdx;
            for (let i = 0; i < 2; i++) {
              state.particles.push({
                x: p.x + (Math.random() - 0.5) * 8,
                y: p.y - 2 + (Math.random() - 0.5) * 3,
                vx: -ux * 22 + (Math.random() - 0.5) * 16,
                vy: -14 - Math.random() * 12,
                life: 0.32, maxLife: 0.32, color: "#efe1c2", r: 3.0 + Math.random() * 2.0,
              });
            }
          }
        }
      } else {
        p.moving = false;
      }
    }

    // Camera contract (Astra §2: NO +80 right offset! Center on foot - 24U, max lag 24U)
    const targetCam = clampCam(p.x, p.y - 24);
    state.cam.x += (targetCam.x - state.cam.x) * Math.min(1, dt * 8);
    state.cam.y += (targetCam.y - state.cam.y) * Math.min(1, dt * 8);
    // Hard-cap follow lag to 24 U per axis so rapid flips never swing awkwardly
    state.cam.x = Math.max(targetCam.x - 24, Math.min(targetCam.x + 24, state.cam.x));
    state.cam.y = Math.max(targetCam.y - 24, Math.min(targetCam.y + 24, state.cam.y));

    for (let i = state.drops.length - 1; i >= 0; i--) {
      const d = state.drops[i]; d.bob += dt * 3;
      if (p.downTimer <= 0 && Math.hypot(d.x - p.x, d.y - p.y) < 38) pickupDrop(d);
    }

    // Dodge afterimage ghosts & ambient butterflies/birds update
    if (p.dodgeTimer > 0 && Math.random() < 0.65) {
      state.ghosts.push({ x: p.x, y: p.y, dir: p.dir, facing: p.facing, life: 0.22, maxLife: 0.22 });
    }
    for (let i = state.ghosts.length - 1; i >= 0; i--) {
      state.ghosts[i].life -= dt;
      if (state.ghosts[i].life <= 0) state.ghosts.splice(i, 1);
    }
    for (const bf of state.butterflies) {
      bf.phase += dt * bf.speed;
      bf.x = bf.homeX + Math.sin(bf.phase * 1.1) * 48 + Math.cos(bf.phase * 2.3) * 16;
      bf.y = bf.homeY + Math.cos(bf.phase * 0.8) * 28 + Math.sin(bf.phase * 1.9) * 10;
    }
    for (const b of state.birds) {
      b.x += b.vx * dt;
      b.y += b.vy * dt + Math.sin(state.combatClock * 1.2 + b.phase) * 4 * dt;
      if (b.x > WORLD_W + 60) b.x = 260;
    }
    // Purified East Waystone Shrine gently heals player & emits living spirit motes
    const shrinePurified = USE_TERRACE && Boolean(state.quests.find(q => q.id === "windmill")?.done);
    if (shrinePurified) {
      if (Math.random() < dt * 4.5) {
        const a = Math.random() * Math.PI * 2;
        state.particles.push({
          x: 1960 + Math.cos(a) * (18 + Math.random() * 44),
          y: 1316 + Math.sin(a) * (8 + Math.random() * 20),
          vx: (Math.random() - 0.5) * 14,
          vy: -24 - Math.random() * 28,
          life: 1.05, maxLife: 1.05,
          color: Math.random() < 0.55 ? "#95f5e8" : "#ffeb9f",
          r: 2.2 + Math.random() * 2.0,
        });
      }
      if (p.downTimer <= 0 && Math.hypot(p.x - 1960, p.y - 1316) < 96 && (p.hp < p.maxHp || p.mp < p.maxMp)) {
        const prevHp = p.hp;
        p.hp = Math.min(p.maxHp, p.hp + 16 * dt);
        p.mp = Math.min(p.maxMp, p.mp + 10 * dt);
        state.shrineHealAccum = (state.shrineHealAccum || 0) + (p.hp - prevHp);
        state.shrineHealTick = (state.shrineHealTick || 0) - dt;
        if (state.shrineHealTick <= 0 && state.shrineHealAccum >= 1) {
          state.shrineHealTick = 0.85;
          addFloat(p.x, p.y - 54, `+${Math.round(state.shrineHealAccum)}`, "#2fa393", 13);
          state.shrineHealAccum = 0;
        }
      }
    }

    // Soft pack separation steering so enemies never stack into one blob
    for (const e of state.enemies) {
      if (e.dead || e.type === "giant_slime") continue;
      for (const other of state.enemies) {
        if (other === e || other.dead || other.type === "giant_slime") continue;
        const sx = e.x - other.x, sy = e.y - other.y;
        const sd = Math.hypot(sx, sy);
        if (sd > 0.01 && sd < 48) {
          const push = ((48 - sd) / 48) * 105 * dt;
          const nx = e.x + (sx / sd) * push, ny = e.y + (sy / sd) * push;
          if (!isBlocked(nx, e.y, 14)) e.x = nx;
          if (!isBlocked(e.x, ny, 14)) e.y = ny;
        }
      }
    }
    // Companion AI
    c.bob += dt * 2.4;
    if (c.joined) {
      if (Math.hypot(p.x - c.x, p.y - c.y) > 220) {
        const candidates = [[-48, 8], [48, 8], [0, 36], [0, -36], [-36, -24], [36, -24], [0, 0]];
        for (const [ox, oy] of candidates) {
          const tx = p.x + ox, ty = p.y + oy;
          if (!isBlocked(tx, ty, 12)) { c.x = tx; c.y = ty; break; }
        }
      }
      const dx = p.x - 62 - c.x, dy = p.y + 8 - c.y, d = Math.hypot(dx, dy);
      if (d > 26) {
        const spd = Math.min(200, d * 2.2);
        const nx = c.x + (dx / d) * spd * dt, ny = c.y + (dy / d) * spd * dt;
        if (!isBlocked(nx, c.y, 12)) c.x = nx;
        if (!isBlocked(c.x, ny, 12)) c.y = ny;
        c.dir = dx >= 0 ? (dy > 16 ? "se" : "ne") : (dy > 16 ? "sw" : "nw");
        c.moving = true;
        c.walkTime = (c.walkTime || 0) + dt * 7.2;
      } else {
        c.moving = false;
      }
      c.attackCd -= dt; c.healCd -= dt;
      if (c.healCd <= 0 && p.downTimer <= 0 && p.hp <= p.maxHp * 0.50) {
        c.healCd = 18;
        c.castAnim = 1.1;
        const h = Math.round(p.maxHp * 0.22);
        p.hp = Math.min(p.maxHp, p.hp + h);
        addFloat(p.x, p.y - 60, `+${h}`, "#4a9c46", 13);
        spawnRipple(p.x, p.y - 6, "#86d47a", 50);
        addLog("ミエル：大丈夫ですか？少し癒やしておきますね！", "npc");
      }
      if (c.attackCd <= 0) {
        const near = state.enemies.find(e => !e.dead && isInView(e.x, e.y, 0) && Math.hypot(e.x - c.x, e.y - c.y) < 240);
        if (near) {
          c.attackCd = 2.1;
          const a = Math.atan2(near.y - c.y, near.x - c.x);
          state.projectiles.push({ x: c.x, y: c.y - 26, vx: Math.cos(a) * 340, vy: Math.sin(a) * 340, dmg: 7, life: 0.9, fromPlayer: true, color: "#9ee295" });
        }
      }
    }

    // Limit simultaneous active telegraphs from regular enemies so packs stagger cleanly
    let activeRegularTelegraphs = state.enemies.filter(o => !o.dead && o.type !== "giant_slime" && o.telegraph > 0).length;

    // Enemy AI with brief readable danger telegraph ring before melee strike (Astra §2!)
    for (const e of state.enemies) {
      if (e.dead) {
        e.respawn -= dt;
        if (e.respawn <= 0) {
          e.dead = false; e.hp = e.maxHp; e.x = e.homeX; e.y = e.homeY;
          e.telegraph = 0; e.telegraphX = e.homeX; e.telegraphY = e.homeY; e.heavyCd = 2.0;
          e.attackCd = 1.2 + nextRand();
          e.knockX = 0; e.knockY = 0; e.hitFlash = 0;
          e.spawnGen = (e.spawnGen || 1) + 1;
        }
        continue;
      }
      const isBoss = e.type === "giant_slime";
      e.hop += dt * (isBoss ? 2.8 : e.type === "dew_wisp" ? 3.2 : 4.2);
      e.hitFlash = Math.max(0, e.hitFlash - dt);
      e.dewMark = Math.max(0, (e.dewMark || 0) - dt);
      e.vulnerableTimer = Math.max(0, (e.vulnerableTimer || 0) - dt);
      e.knockX *= Math.pow(0.001, dt); e.knockY *= Math.pow(0.001, dt);
      const kx = e.x + e.knockX * dt, ky = e.y + e.knockY * dt;
      if (!isBlocked(kx, e.y, isBoss ? 36 : 14)) e.x = kx;
      if (!isBlocked(e.x, ky, isBoss ? 36 : 14)) e.y = ky;
      e.attackCd = Math.max(0, e.attackCd - dt);
      if (isBoss) e.heavyCd = Math.max(0, e.heavyCd - dt);

      const d = Math.hypot(p.x - e.x, p.y - e.y);
      const inBridgeSafeZone = USE_TERRACE ? TW.isSafeZone(p.x, p.y) : (onBridge(p.x, p.y) || p.x < BRIDGE.xRight + 24);
      const canStartAggro = !inBridgeSafeZone || e.hp < e.maxHp;
      const bossTrailEntered = !isBoss || e.hp < e.maxHp || (USE_TERRACE ? d < 240 : (p.y < 575 && d < 210));
      if (e.telegraph > 0) {
        e.telegraph -= dt;
        if (e.telegraph <= 0) {
          const tc = getTelegraphCenter(e);
          if (isBoss && e.attackKind === "heavy") {
            state.shake = Math.max(state.shake, 7);
            spawnRipple(tc.x, tc.y, "#c47c38", 144);
            e.vulnerableTimer = 2.6;
            addFloat(e.x, enemyHitCenterY(e) - 142, "チャンス! 1.5x", "#ffdc64", 20);
          }
          const hitCheck = evaluateTelegraphHit(e.telegraphRadius, p.x - tc.x, p.y - tc.y);
          if (hitCheck.hit && p.invuln <= 0 && p.downTimer <= 0) {
            const rawAtk = isBoss && e.attackKind === "heavy" ? Math.round(e.atk * 2.05) : e.atk;
            const dmg = Math.max(2, rawAtk - Math.round(getDef() * 0.3));
            p.hp = Math.max(0, p.hp - dmg);
            p.hurtFlash = 0.2;
            window.AUDIO.play("hurt");
            addFloat(p.x, p.y - 54, `-${dmg}`, "#b83b2a", 15);
            if (p.hp <= 0) {
              p.downTimer = 1.2;
              p.dest = null;
              p.dodgeTimer = 0;
              p.invuln = 1.5;
              const homeLabel = USE_TERRACE ? "分岐広場 F" : "橋の西詰";
              addLog(`力尽きてしまった… ${homeLabel}へ戻ります。`, "quest");
              toast(`💫 力尽きた… ${homeLabel}へ戻ります`);
            } else {
              p.invuln = 0.5;
            }
          }
        }
      } else if (canStartAggro && bossTrailEntered && p.downTimer <= 0 && isBoss && e.hp <= e.maxHp * 0.70 && e.heavyCd <= 0 && d <= 136 && e.attackCd <= 0) {
        e.attackKind = "heavy";
        e.telegraphMax = 1.05;
        e.telegraph = 1.05;
        e.telegraphRadius = 144;
        e.telegraphX = e.x;
        e.telegraphY = e.y;
        e.attackCd = 2.6;
        e.heavyCd = 5.5;
      } else if (canStartAggro && bossTrailEntered && p.downTimer <= 0 && d <= (isBoss ? 86 : 48) && e.attackCd <= 0 && (isBoss || activeRegularTelegraphs < 2)) {
        e.attackKind = "normal";
        e.telegraphMax = isBoss ? 0.72 : 0.62;
        e.telegraph = e.telegraphMax;
        e.telegraphRadius = isBoss ? 92 : 66;
        e.telegraphX = e.x;
        e.telegraphY = e.y;
        e.attackCd = isBoss ? 2.2 : 2.15;
        if (!isBoss) activeRegularTelegraphs++;
      } else if (canStartAggro && bossTrailEntered && p.downTimer <= 0 && d < (isBoss ? 210 : 290) && d > (isBoss ? 78 : 40)) {
        const spd = isBoss ? 52 : e.type === "dew_wisp" ? 56 : 64;
        const nx = e.x + ((p.x - e.x) / d) * spd * dt;
        const ny = e.y + ((p.y - e.y) / d) * spd * dt;
        const cr = isBoss ? 36 : 14;
        if (!isBlocked(nx, e.y, cr)) e.x = nx;
        if (!isBlocked(e.x, ny, cr)) e.y = ny;
      }
    }

    for (const n of state.gatherNodes) { if (!n.active) { n.respawn -= dt; if (n.respawn <= 0) n.active = true; } }

    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const pr = state.projectiles[i];
      pr.x += pr.vx * dt; pr.y += pr.vy * dt; pr.life -= dt;
      if (pr.fromPlayer) {
        const hit = state.enemies.find(e => !e.dead && Math.hypot(e.x - pr.x, enemyHitCenterY(e) - pr.y) < e.radius + 14);
        if (hit) {
          state.projectiles.splice(i, 1);
          if ((hit.dewMark || 0) > 0) {
            hit.dewMark = 0;
            spawnRipple(hit.x, enemyHitCenterY(hit), "#7ae4e0", 112);
            state.shake = Math.max(state.shake, 5.5);
            for (const o of state.enemies) {
              if (o.dead || Math.hypot(o.x - hit.x, o.y - hit.y) > 118 + o.radius) continue;
              damageEnemy(o, Math.round(pr.dmg * 1.45), "#268a94", true);
            }
          } else {
            damageEnemy(hit, pr.dmg, "#c98b18");
          }
          continue;
        }
      }
      if (pr.life <= 0) state.projectiles.splice(i, 1);
    }

    for (let i = state.slashes.length - 1; i >= 0; i--) { state.slashes[i].t += dt; if (state.slashes[i].t >= state.slashes[i].maxT) state.slashes.splice(i, 1); }
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i]; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 120 * dt; pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.floats.length - 1; i >= 0; i--) { state.floats[i].y -= 34 * dt; state.floats[i].life -= dt; if (state.floats[i].life <= 0) state.floats.splice(i, 1); }
    for (let i = state.ripples.length - 1; i >= 0; i--) {
      const r = state.ripples[i]; r.life -= dt; r.r = r.maxR * (1 - r.life / r.maxLife);
      if (r.life <= 0) state.ripples.splice(i, 1);
    }
    for (const m of state.motes) {
      m.x += m.vx * dt; m.y += (m.vy + Math.sin(state.combatClock * 1.8 + m.phase) * 14) * dt;
      if (m.x > WORLD_W) m.x -= WORLD_W;
      if (m.y < 0) m.y += WORLD_H;
      if (m.y > WORLD_H) m.y -= WORLD_H;
    }
    if (state.rain) {
      for (const r of state.raindrops) {
        r.x -= r.spd * 0.22 * dt; r.y += r.spd * dt;
        if (r.y > VIEW_H + 20) { r.y = -20; r.x = Math.random() * (VIEW_W + 240); }
      }
      if (Math.random() < 0.35) {
        spawnRipple(state.cam.x + (Math.random() - 0.5) * VIEW_W, state.cam.y + (Math.random() - 0.5) * VIEW_H, "rgba(235,244,242,0.5)", 14);
      }
    }

    // Living village courier patrol across West Bridge & F Plaza (Batch16)
    if (USE_TERRACE && state.courier) {
      const cr = state.courier;
      if (cr.pauseT > 0) {
        cr.pauseT -= dt;
        cr.moving = false;
      } else {
        const wp = cr.waypoints[cr.wpIdx];
        const dx = wp.x - cr.x, dy = wp.y - cr.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 6) {
          cr.wpIdx = (cr.wpIdx + 1) % cr.waypoints.length;
          if (cr.wpIdx === 0 || cr.wpIdx === 3) cr.pauseT = 2.0;
        } else {
          const spd = 46;
          cr.x += (dx / dist) * spd * dt;
          cr.y += (dy / dist) * spd * dt;
          if (Math.abs(dx) > 1) cr.dir = dx >= 0 ? 1 : -1;
          cr.moving = true;
          cr.walkTime += dt * 4.4;
        }
      }
    }

    let best = null, bestD = 88;
    if (USE_TERRACE && state.courier && p.downTimer <= 0) {
      const dc = Math.hypot(state.courier.x - p.x, state.courier.y - p.y);
      if (dc < bestD) {
        const dq = state.quests.find(q => q.id === "delivery");
        const pObj = dq?.objectives?.find(o => o.key === "pickup");
        const label = (dq && !dq.done && pObj && pObj.cur < 1)
          ? `[F] ${state.courier.name}の荷物を受け取る`
          : `[F] ${state.courier.name}と話す`;
        best = { type: "courier", label, ref: state.courier };
        bestD = dc;
      }
    }
    if (p.downTimer <= 0 && !c.joined && Math.hypot(c.x - p.x, c.y - p.y) < bestD) {
      best = { type: "npc", label: `[F] ${c.name}をPTに誘う`, ref: c };
      bestD = Math.hypot(c.x - p.x, c.y - p.y);
    }
    for (const n of state.gatherNodes) {
      if (!n.active) continue;
      const d = Math.hypot(n.x - p.x, n.y - p.y);
      if (d < bestD) { best = { type: "node", label: `[F] ${n.name}を${n.kind === "herb" ? "採取" : "採掘"}する`, ref: n }; bestD = d; }
    }
    if (p.downTimer <= 0) {
      for (const ch of CHESTS) {
        if (state.openedChests.includes(ch.id)) continue;
        const d = Math.hypot(ch.x - p.x, ch.y - p.y);
        if (d <= ch.radius && d < bestD) {
          best = { type: "chest", label: `[F] ${ch.name}を開ける`, ref: ch };
          bestD = d;
        }
      }
      const dSign = Math.hypot(SIGNPOST.x - p.x, SIGNPOST.y - p.y);
      if (dSign <= SIGNPOST.radius && dSign < bestD) {
        best = { type: "sign", label: "[F] 道標を読む" };
        bestD = dSign;
      }
      const dGate = Math.hypot(GATE_PREVIEW.x - p.x, GATE_PREVIEW.y - p.y);
      if (dGate <= GATE_PREVIEW.radius && dGate < bestD) {
        const dq = state.quests.find(q => q.id === "delivery");
        const pObj = dq?.objectives?.find(o => o.key === "pickup");
        const dObj = dq?.objectives?.find(o => o.key === "deliver");
        const carryingParcel = dq && !dq.done && pObj && pObj.cur >= 1 && dObj && dObj.cur < 1;
        best = { type: "gate", label: carryingParcel ? "[F] 荷物を届ける" : "[F] 道の先を見る" };
        bestD = dGate;
      }
    }
    const dHut = Math.hypot(WORKSHOP_POS.x - p.x, WORKSHOP_POS.y - p.y);
    if (p.downTimer <= 0 && dHut <= (WORKSHOP_POS.radius || 90) && (c.joined || !best || dHut < bestD)) {
      best = { type: "workshop", label: "[F] 小屋の工房を使う" };
      bestD = dHut;
    }
    state.nearestInteract = best;
    syncHud();
  }

  function syncHud() {
    const p = state.player;
    ui.lv.textContent = `Lv.${p.lv}`;
    ui.gold.textContent = `${p.gold} G`;
    ui.hpFill.style.width = `${Math.max(0, (p.hp / p.maxHp) * 100)}%`;
    ui.hpText.textContent = `${Math.ceil(p.hp)}/${p.maxHp}`;
    ui.mpFill.style.width = `${Math.max(0, (p.mp / p.maxMp) * 100)}%`;
    ui.mpText.textContent = `${Math.floor(p.mp)}/${p.maxMp}`;
    ui.xpFill.style.width = `${Math.min(100, (p.xp / p.nextXp) * 100)}%`;
    ui.atk.textContent = getAtk();
    ui.def.textContent = getDef();
    ui.copper.textContent = p.copper;
    if (ui.potionCount) ui.potionCount.textContent = p.potions;

    for (let i = 0; i < 4; i++) {
      const el = document.getElementById(`slot-cd-${i}`), cd = p.cds[i];
      el.classList.toggle("active", cd > 0.05);
      el.textContent = cd > 0.05 ? cd.toFixed(1) : "";
    }
    const dg = document.getElementById("slot-cd-dodge");
    dg.classList.toggle("active", p.dodgeCd > 0.05);
    dg.textContent = p.dodgeCd > 0.05 ? p.dodgeCd.toFixed(1) : "";

    if (state.nearestInteract) {
      ui.interact.classList.remove("hidden");
      ui.interact.textContent = state.nearestInteract.label;
      ui.touchInteract.classList.remove("hidden");
    } else {
      ui.interact.classList.add("hidden");
      ui.touchInteract.classList.add("hidden");
    }

    const engagedBoss = state.enemies.find(e => !e.dead && e.type === "giant_slime" && e.hp < e.maxHp && Math.hypot(e.x - p.x, e.y - p.y) < 380);
    const tCandidate = engagedBoss || state.enemies.find(e => e.id === state.targetId && !e.dead);
    const tEnemy = (tCandidate && isInView(tCandidate.x, tCandidate.y, 48)) ? tCandidate : null;
    if (tEnemy) {
      ui.target.classList.remove("hidden");
      ui.targetName.textContent = tEnemy.name; ui.targetLv.textContent = `Lv.${tEnemy.lv}`;
      ui.targetHpWrap.classList.remove("hidden");
      ui.targetHpFill.style.width = `${Math.max(0, (tEnemy.hp / tEnemy.maxHp) * 100)}%`;
    } else if (!state.companion.joined && Math.hypot(state.companion.x - p.x, state.companion.y - p.y) < 280) {
      ui.target.classList.remove("hidden");
      ui.targetName.textContent = state.companion.title; ui.targetLv.textContent = `Lv.${state.companion.lv}`;
      ui.targetHpWrap.classList.add("hidden");
    } else {
      ui.target.classList.add("hidden");
    }

    const active = state.quests.filter(q => !q.done);
    ui.questCount.textContent = `${active.length}件`;
    const shown = active.slice(0, 3);
    const hiddenCount = active.length - shown.length;
    const itemsHtml = shown.map(q => {
      const rows = q.objectives
        ? q.objectives.map(o => `<div class="quest-row ${o.cur >= o.req ? "done" : ""}"><span>${o.label}</span><span>${o.cur}/${o.req}</span></div>`).join("")
        : `<div class="quest-row ${q.cur >= q.req ? "done" : ""}"><span>${q.label}</span><span>${q.cur}/${q.req}</span></div>`;
      return `<div class="quest-item"><div class="quest-title">${q.title}</div>${rows}</div>`;
    }).join("");
    const moreHtml = hiddenCount > 0
      ? `<div class="quest-row" style="margin-top:4px;padding-top:3px;border-top:1px dashed rgba(52,41,33,0.25);color:#7a6856;"><span>他${hiddenCount}件</span><span>[Q] 一覧</span></div>`
      : "";
    ui.questList.innerHTML = (itemsHtml + moreHtml) || `<div class="quest-row done"><span>すべての依頼を達成！</span><span>✓</span></div>`;

    // Off-screen engaged enemy directional edge indicators (Astra §2)
    const arrows = [];
    for (const e of state.enemies) {
      if (e.dead || (e.hp >= e.maxHp && Math.hypot(e.x - p.x, e.y - p.y) > 290)) continue;
      if (isInView(e.x, e.y, -16)) continue;
      const dx = e.x - state.cam.x, dy = e.y - state.cam.y;
      const sx = Math.max(0.05, Math.min(0.95, 0.5 + dx / VIEW_W));
      const sy = Math.max(0.10, Math.min(0.88, 0.5 + dy / VIEW_H));
      arrows.push(`<div class="edge-arrow" style="left:${(sx * 100).toFixed(1)}%;top:${(sy * 100).toFixed(1)}%;">!</div>`);
    }
    ui.edgeInd.innerHTML = arrows.join("");
  }

  // Rendering (strictly maps 1280×720 U onto internal display.bufW × display.bufH!)
  function drawAnimatedRiver() {
    ctx.save();
    ctx.clip(riverMaskPath);
    const mode = TIME_MODES[state.timeIdx].id;
    const wPat = waterPattern;
    const driftY = (state.combatClock * 28) % 256;
    const driftX = Math.sin(state.combatClock * 0.45) * 14;
    if (wPat) {
      wPat.setTransform(new DOMMatrix().translate(driftX, driftY).scale(0.62, 0.62));
      ctx.globalAlpha = 0.78; ctx.fillStyle = wPat; ctx.fillRect(680, 0, 440, WORLD_H);

      ctx.save();
      ctx.globalCompositeOperation = "multiply";
      wPat.setTransform(new DOMMatrix().translate(-driftX * 0.7 + 96, driftY * 1.32 + 90).rotate(14).scale(0.46, 0.46));
      ctx.globalAlpha = 0.30; ctx.fillStyle = wPat; ctx.fillRect(680, 0, 440, WORLD_H);
      ctx.restore();
    }

    // Channel-following depth & bank shading (follows river curve so no straight vertical band appears)
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    for (let y = -30; y <= WORLD_H + 30; y += 20) {
      const cx = riverCenterX(y);
      if (y === -30) ctx.moveTo(cx, y); else ctx.lineTo(cx, y);
    }
    ctx.strokeStyle = "rgba(20, 46, 56, 0.28)";
    ctx.lineWidth = 76;
    ctx.stroke();
    ctx.strokeStyle = "rgba(18, 40, 50, 0.20)";
    ctx.lineWidth = 42;
    ctx.stroke();

    for (const side of [-1, 1]) {
      ctx.beginPath();
      for (let y = -30; y <= WORLD_H + 30; y += 20) {
        const bx = riverCenterX(y) + side * (riverHalfW(y) - 6) + Math.sin(y * 0.03 + side) * 2.5;
        if (y === -30) ctx.moveTo(bx, y); else ctx.lineTo(bx, y);
      }
      ctx.strokeStyle = "rgba(38, 66, 68, 0.22)";
      ctx.lineWidth = 18;
      ctx.stroke();
    }
    ctx.restore();

    // Subtle curved mid-stream watercolor light ribbons (soft organic arcs instead of rigid band)
    ctx.save();
    ctx.lineCap = "round";
    for (let k = 0; k < 2; k++) {
      ctx.globalAlpha = k === 0 ? 0.07 : 0.05;
      ctx.strokeStyle = mode === "dusk" ? "#f7d69e" : mode === "night" ? "#b7d8f5" : "#eef4dc";
      ctx.lineWidth = k === 0 ? 16 : 9;
      ctx.setLineDash(k === 0 ? [34, 62, 18, 54] : [22, 48, 12, 66]);
      ctx.lineDashOffset = -state.combatClock * (14 + k * 5) - k * 42;
      ctx.beginPath();
      for (let y = -20; y <= WORLD_H + 20; y += 22) {
        const wx = riverCenterX(y) + Math.sin(y * 0.022 + state.combatClock * 0.65 + k * 1.9) * 12 + (k === 0 ? -5 : 9);
        if (y === -20) ctx.moveTo(wx, y); else ctx.lineTo(wx, y);
      }
      ctx.stroke();
    }
    ctx.restore();

    // Subtle central oval glints drifting along the stream (day: pale cream, dusk: amber, night: pale blue)
    ctx.save();
    const glintCount = 14;
    for (let i = 0; i < glintCount; i++) {
      const yy = ((i * 92 + state.combatClock * 22) % (WORLD_H + 60)) - 30;
      const sway = Math.sin(i * 1.9 + state.combatClock * 0.55) * (riverHalfW(yy) * 0.28);
      const xx = riverCenterX(yy) + sway;
      const shimmer = 0.55 + 0.45 * Math.sin(state.combatClock * 2.2 + i * 1.37);
      const rx = 7 + (i % 3) * 3.5 + shimmer * 1.8;
      const ry = 2.1 + (i % 2) * 0.8;
      const tilt = Math.sin(yy * 0.015 + i) * 0.14;
      if (mode === "day") {
        ctx.fillStyle = `rgba(255, 250, 232, ${(0.14 * shimmer).toFixed(3)})`;
      } else if (mode === "dusk") {
        ctx.fillStyle = `rgba(255, 202, 124, ${(0.18 * shimmer).toFixed(3)})`;
      } else {
        ctx.fillStyle = `rgba(178, 216, 248, ${(0.17 * shimmer).toFixed(3)})`;
      }
      ctx.beginPath();
      ctx.ellipse(xx, yy, rx, ry, tilt, 0, Math.PI * 2);
      ctx.fill();
    }

    // Night-only warm water-mirror reflections directly beneath bridge lanterns
    if (mode === "night") {
      for (const l of [LANTERNS[1], LANTERNS[2]]) {
        for (let r = 0; r < 6; r++) {
          const ry = l.y + 6 + r * 7.5 + Math.sin(state.combatClock * 1.8 + r) * 1.5;
          const rLeft = riverCenterX(ry) - riverHalfW(ry) + 14;
          const rRight = riverCenterX(ry) + riverHalfW(ry) - 14;
          const lx = Math.max(rLeft, Math.min(rRight, l.x)) + Math.sin(state.combatClock * 2.5 + r * 1.4) * 4;
          const fade = 1 - r / 6.5;
          const rw = (11 - r * 1.1) + Math.sin(state.combatClock * 2.1 + r) * 1.8;
          ctx.fillStyle = `rgba(255, 206, 114, ${(0.28 * fade).toFixed(3)})`;
          ctx.beginPath();
          ctx.ellipse(lx, ry, Math.max(3, rw), 2.4, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();

    // Organic broken shoreline foam shimmer & undulating ripples (no uniform straight edge bands)
    ctx.save();
    ctx.strokeStyle = mode === "dusk" ? "#fae8cc" : mode === "night" ? "#cfe2f5" : "#eef0dc";
    ctx.lineCap = "round";
    for (const side of [-1, 1]) {
      ctx.globalAlpha = 0.20;
      ctx.lineWidth = 2.0;
      ctx.setLineDash([12, 16, 5, 22, 9, 14]);
      ctx.lineDashOffset = -state.combatClock * (side > 0 ? 13 : 11);
      ctx.beginPath();
      for (let y = 0; y <= WORLD_H; y += 14) {
        const wave = Math.sin(y * 0.056 + state.combatClock * 1.7 + side * 1.7) * 3.6
                   + Math.cos(y * 0.13 - state.combatClock * 0.85 + side) * 1.8;
        const x = riverCenterX(y) + side * (riverHalfW(y) - 9) + wave;
        if (y === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.globalAlpha = 0.11;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([7, 26, 4, 19]);
      ctx.lineDashOffset = -state.combatClock * 17 + side * 19;
      ctx.beginPath();
      for (let y = 0; y <= WORLD_H; y += 16) {
        const wave = Math.cos(y * 0.068 + state.combatClock * 1.4 + side) * 3.2;
        const x = riverCenterX(y) + side * (riverHalfW(y) - 16) + wave;
        if (y === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();

    ctx.strokeStyle = mode === "night" ? "rgba(186, 218, 246, 0.22)" : "rgba(248, 250, 232, 0.26)";
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 14; i++) {
      const yy = ((i * 92 + state.combatClock * 28) % (WORLD_H + 60)) - 30;
      const xx = riverCenterX(yy) + Math.sin(i * 2.3 + state.combatClock * 0.6) * (riverHalfW(yy) * 0.48);
      ctx.beginPath(); ctx.arc(xx, yy, 10 + (i % 3) * 4.5, 0.25, Math.PI - 0.25); ctx.stroke();
    }

    // Deep bridge arch shadow + soft V-shaped downstream wakes behind bridge pilings
    const archGrad = ctx.createLinearGradient(0, BRIDGE.yTop + 14, 0, BRIDGE.yBottom + 30);
    archGrad.addColorStop(0, "rgba(28, 36, 56, 0.48)");
    archGrad.addColorStop(0.7, "rgba(34, 44, 66, 0.36)");
    archGrad.addColorStop(1, "rgba(34, 44, 66, 0)");
    ctx.fillStyle = archGrad;
    ctx.fillRect(BRIDGE.xLeft - 12, BRIDGE.yTop + 14, BRIDGE.xRight - BRIDGE.xLeft + 24, BRIDGE.yBottom - BRIDGE.yTop + 16);

    const riverMid = riverCenterX((BRIDGE.yTop + BRIDGE.yBottom) * 0.5);
    ctx.save();
    ctx.lineCap = "round";
    for (const px of [riverMid - 32, riverMid + 32]) {
      const flutter = Math.sin(state.combatClock * 3.0 + px * 0.06);
      const y0 = BRIDGE.yBottom + 5;
      const wakeLen = 36 + flutter * 3;
      const spread = 16 + flutter * 1.5;
      // Soft outer foam V-arms
      for (const dir of [-1, 1]) {
        ctx.strokeStyle = "rgba(246, 249, 238, 0.42)";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(px + dir * 4, y0);
        ctx.quadraticCurveTo(px + dir * (spread * 0.55), y0 + wakeLen * 0.48, px + dir * spread, y0 + wakeLen);
        ctx.stroke();

        ctx.strokeStyle = "rgba(255, 255, 248, 0.24)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(px + dir * 2, y0 + 6);
        ctx.quadraticCurveTo(px + dir * (spread * 0.32), y0 + wakeLen * 0.55, px + dir * (spread * 0.58), y0 + wakeLen * 0.85);
        ctx.stroke();
      }
      // Small trailing foam droplets
      ctx.fillStyle = "rgba(250, 252, 242, 0.38)";
      for (let d = 0; d < 3; d++) {
        const t = ((state.combatClock * 0.85 + d * 0.33 + px * 0.01) % 1);
        const dy = y0 + 8 + t * (wakeLen - 6);
        const dx = Math.sin(t * 7 + d) * 3;
        ctx.beginPath();
        ctx.ellipse(px + dx, dy, 2.4 * (1 - t * 0.5), 1.3 * (1 - t * 0.5), 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    ctx.strokeStyle = "rgba(244, 246, 232, 0.24)"; ctx.lineWidth = 1.3;
    for (let r = 0; r < 3; r++) {
      const rx = riverCenterX(BRIDGE.yBottom) + (r - 1) * 28;
      const rw = 14 + Math.sin(state.combatClock * 2.1 + r) * 2.8;
      ctx.beginPath(); ctx.ellipse(rx, BRIDGE.yBottom + 16 + r * 6, rw, 3.2, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  function drawBridgeUnderAndDeck() {
    const cx = (BRIDGE.xLeft + BRIDGE.xRight) * 0.5;
    const spanW = 408;
    const img = assets.bridgeFloor;
    const s = img ? spanW / img.width : spanW / 1024;
    const spanH = img ? img.height * s : 256 * s;

    ctx.save();
    // Timber pilings in the river channel tucked cleanly beneath the deck lip
    const riverMid = riverCenterX((BRIDGE.yTop + BRIDGE.yBottom) * 0.5);
    for (const px of [riverMid - 32, riverMid + 32]) {
      ctx.fillStyle = "#5b412f";
      ctx.strokeStyle = "#36271c";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(px - 7, BRIDGE.yBottom - 18, 14, 28, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(232, 206, 164, 0.20)";
      ctx.fillRect(px - 5, BRIDGE.yBottom - 16, 3.5, 22);
      ctx.strokeStyle = "rgba(246, 248, 236, 0.58)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(px, BRIDGE.yBottom + 7, 13 + Math.sin(state.combatClock * 2.4 + px * 0.05) * 2.0, 4.2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (img) {
      // anchorY = 0.8711 places the deck front lip at BRIDGE.yBottom - 14 (710),
      // centering the wooden planks on y ~ 635..706 to match onBridge() within +-3 U
      const floorAnchorY = BRIDGE.yBottom - 14;
      ctx.drawImage(img, cx - spanW * 0.5, floorAnchorY - spanH * 0.8711, spanW, spanH);
    } else {
      const bw = BRIDGE.xRight - BRIDGE.xLeft, bh = BRIDGE.yBottom - BRIDGE.yTop;
      ctx.fillStyle = bridgeDeckPattern;
      ctx.fillRect(BRIDGE.xLeft - 4, BRIDGE.yTop, bw + 8, bh);
    }
    ctx.restore();
  }

  function drawBridgeRailing(y, isFront) {
    const cx = (BRIDGE.xLeft + BRIDGE.xRight) * 0.5;
    const spanW = 408;
    const img = isFront ? assets.bridgeFrontRail : assets.bridgeBackRail;
    if (!img) return;
    const s = spanW / img.width;
    const spanH = img.height * s;
    const anchorY = isFront ? 0.8281 : 0.7930;
    ctx.drawImage(img, cx - spanW * 0.5, y - spanH * anchorY, spanW, spanH);
  }

  function drawBridgeLantern(lp) {
    const img = assets.bridgeLantern;
    if (!img || !isInView(lp.x, lp.y, 70)) return;
    const h = 86;
    const dw = img.width * (h / img.height);
    ctx.save();
    ctx.fillStyle = "rgba(48, 44, 66, 0.28)";
    ctx.beginPath();
    ctx.ellipse(lp.x + 2, lp.y + 1, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(img, lp.x - dw * 0.5, lp.y - h * 0.9766, dw, h);
    ctx.restore();
  }

  function drawProp(p) {
    const img = assets[p.img]; if (!img) return;
    const scale = p.h / img.height, dw = img.width * scale, dh = p.h;
    // Viewport culling by visual bounds (root offscreen does NOT pop canopy!)
    const left = p.x - dw * 0.6, right = p.x + dw * 0.6, top = p.y - dh * 1.15, bot = p.y + dh * 0.15;
    if (right < state.cam.x - HALF_W || left > state.cam.x + HALF_W || bot < state.cam.y - HALF_H || top > state.cam.y + HALF_H) return;

    let alpha = 1;
    if (p.fade && state.player.y < p.y - 6) {
      if (Math.abs(state.player.x - p.x) < dw * 0.44 && p.y - state.player.y < dh * 0.92) alpha = 0.34;
    }
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(p.x, p.y);
    if (p.sway) ctx.transform(1, 0, Math.sin(state.combatClock * 1.15 + p.x * 0.015) * 0.018 * p.sway, 1, 0, 0);
    ctx.drawImage(img, -dw * 0.5, -dh * p.anchorY, dw, dh);
    if (p.type === "collection_tower" || p.type === "windmill") {
      const sailImg = USE_TERRACE ? assets.terraceWindmillSailWhite : assets.blades;
      if (sailImg) {
        ctx.save(); ctx.translate(2, -dh * 0.62); ctx.rotate(state.bladeAngle);
        const bs = p.type === "collection_tower" ? 316 : dh * 0.90;
        ctx.drawImage(sailImg, -bs * 0.5, -bs * 0.5, bs, bs); ctx.restore();
      }
    }
    if (p.label) {
      ctx.font = "bold 11px sans-serif"; ctx.textAlign = "center";
      const tw = ctx.measureText(p.label).width + 12;
      ctx.fillStyle = "rgba(251, 246, 234, 0.90)"; ctx.strokeStyle = "#342921"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(-tw * 0.5, -dh - 18, tw, 17, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#342921"; ctx.fillText(p.label, 0, -dh - 6);
    }
    ctx.restore();
  }

  function drawGroundContactShadow(x, y, rx, ry, outerAlpha = 0.24, coreAlpha = 0.44) {
    ctx.fillStyle = `rgba(38, 36, 54, ${outerAlpha})`;
    ctx.beginPath(); ctx.ellipse(x + 2, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(30, 26, 36, ${coreAlpha})`;
    ctx.beginPath(); ctx.ellipse(x + 0.5, y, rx * 0.65, ry * 0.65, 0, 0, Math.PI * 2); ctx.fill();
  }

  function rigAvailable(heroDef) {
    return Boolean(heroDef.rig && assets[heroDef.rig.torso] && assets[heroDef.rig.legFar] && assets[heroDef.rig.legNear]);
  }

  function drawPlayer() {
    const p = state.player;
    const heroDef = HERO_VARIANTS[state.heroVariant] || HERO_VARIANTS.a;
    // Dynamic pose selection: dodge -> slash -> walk stride cycle -> idle!
    let doll = null;
    let isActionPose = false;
    if (p.dodgeTimer > 0 && heroDef.dodgeKey && assets[heroDef.dodgeKey]) {
      doll = assets[heroDef.dodgeKey];
      isActionPose = true;
    } else if (p.attackAnim > 0.04 && heroDef.slashKey && assets[heroDef.slashKey]) {
      doll = assets[heroDef.slashKey];
      isActionPose = true;
    } else if (p.moving && heroDef.walkKeys) {
      // Alternate idle (passing, feet together) <-> walk (wide stride) for a real step silhouette!
      // (walk & walk2 PNGs currently share nearly the same forward leg, so cycling them skates.)
      const strideWave = Math.sin(p.walkTime * 1.15 * Math.PI);
      const primaryWalk = assets[heroDef.walkKeys[0]];
      const idleImg = assets[heroDef.assetKey];
      doll = (strideWave >= 0 && primaryWalk) ? primaryWalk : (idleImg || primaryWalk);
    }
    if (!doll) doll = assets[heroDef.assetKey] || assets.playerNbA || assets.playerNbB || assets.playerDoll;
    // Golden aura ring when Just-Dodge Counter is primed!
    if ((p.counterTimer || 0) > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const cg = ctx.createRadialGradient(p.x, p.y - 26, 6, p.x, p.y - 26, 46);
      cg.addColorStop(0, "rgba(255, 240, 152, 0.44)");
      cg.addColorStop(1, "rgba(255, 210, 96, 0)");
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(p.x, p.y - 26, 46, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.save();
    const stridePhase = p.moving ? (p.walkTime * 1.15 * Math.PI) : 0;
    const isPassingHigh = p.moving ? (Math.sin(stridePhase) < 0) : false;
    const walkBob = p.moving ? (rigAvailable(heroDef) ? 0 : (isPassingHigh ? Math.abs(Math.sin(stridePhase)) * 5.0 : Math.abs(Math.sin(stridePhase)) * 2.2)) : 0;
    const shScale = p.moving ? (1 - walkBob * 0.035) : 1;
    drawGroundContactShadow(p.x, p.y - 1, 18 * shScale, 6.2 * shScale, 0.24, 0.44);

    if (doll) {
      const h = (doll === assets.playerDoll) ? 82 : heroDef.h;
      const scale = h / doll.height, dw = doll.width * scale;
      const flip = p.dir === "e" || (p.dir !== "w" && p.facing.includes("e"));
      const breathPhase = state.combatClock * 2.4;
      const bob = p.moving ? walkBob : Math.sin(breathPhase) * 0.9;
      // Forward lean + gentle step rock (remember unflipped source faces LEFT, so -lean tilts into direction!)
      const lean = p.moving ? -0.055 : 0;
      const tilt = p.moving ? (lean + Math.sin(stridePhase) * 0.048) : 0;
      const sy = p.moving ? (1 + (isPassingHigh ? 0.025 : -0.032) * Math.abs(Math.sin(stridePhase))) : (1 + Math.sin(breathPhase) * 0.014);
      const sx = 1 / Math.sqrt(sy);

      ctx.save();
      // Dodge afterimage ghosts behind hero
      if (state.ghosts.length > 0 && doll) {
        for (const gh of state.ghosts) {
          const ga = (gh.life / gh.maxLife) * 0.34;
          const gFlip = gh.dir === "e" || (gh.dir !== "w" && gh.facing.includes("e"));
          const gImg = (heroDef.dodgeKey && assets[heroDef.dodgeKey]) || doll;
          ctx.save();
          ctx.globalAlpha = ga;
          ctx.translate(gh.x, gh.y);
          if (gFlip) ctx.scale(-1, 1);
          ctx.drawImage(gImg, -dw * 0.5, -h * heroDef.anchorY, dw, h);
          ctx.restore();
        }
      }
      ctx.restore();
      ctx.translate(p.x, p.y - bob);
      if (p.downTimer > 0) {
        ctx.globalAlpha = 0.55;
        ctx.rotate(0.32);
      } else if (p.invuln > 0 && Math.floor(state.combatClock * 14) % 2 === 0) {
        ctx.globalAlpha = 0.65;
      }
      if (flip) ctx.scale(-1, 1);

      // True 60fps articulated 2D leg-swinging walk rig (opposite legs + knee lift!)
      const rigDef = heroDef.rig;
      const rigTorso = rigDef && assets[rigDef.torso];
      const rigLegFar = rigDef && assets[rigDef.legFar];
      const rigLegNear = rigDef && assets[rigDef.legNear];
      if (p.moving && !isActionPose && rigTorso && rigLegFar && rigLegNear) {
        const ph = p.walkTime * 1.15;
        const unit = h / 512;
        const ox = -dw * 0.5;
        const oy = -h * heroDef.anchorY;
        const farAng = Math.sin(ph) * 0.48;
        const nearAng = -Math.sin(ph) * 0.48;
        const farLift = Math.max(0, -Math.cos(ph)) * 6 * unit;
        const nearLift = Math.max(0, Math.cos(ph)) * 6 * unit;
        const torsoBob = Math.abs(Math.cos(ph)) * 4.2 * unit;

        if (p.hurtFlash > 0) ctx.filter = "brightness(1.5)";

        const drawRigPart = (partImg, pivot512, ang, liftY) => {
          const px = ox + pivot512[0] * unit;
          const py = oy + pivot512[1] * unit;
          ctx.save();
          ctx.translate(px, py - liftY - torsoBob * 0.35);
          ctx.rotate(ang);
          ctx.drawImage(partImg, -pivot512[0] * unit, -pivot512[1] * unit, dw, h);
          ctx.restore();
        };

        drawRigPart(rigLegFar, rigDef.farHip, farAng, farLift);
        drawRigPart(rigLegNear, rigDef.nearHip, nearAng, nearLift);

        ctx.save();
        const tpy = oy + rigDef.splitY * unit;
        ctx.translate(0, tpy - torsoBob);
        ctx.rotate(Math.sin(ph) * 0.032 - 0.025);
        ctx.drawImage(rigTorso, ox, oy - tpy, dw, h);
        ctx.restore();

        ctx.filter = "none";
        ctx.restore();
        return;
      }

      // When using a dedicated hand-drawn dodge/slash pose, keep subtle recoil instead of extreme tipping!
      ctx.rotate(tilt + (p.attackAnim > 0 ? p.attackAnim * (isActionPose ? -0.08 : 0.45) : 0));
      ctx.scale(sx, sy);
      if (p.hurtFlash > 0) ctx.filter = "brightness(1.5)";
      ctx.drawImage(doll, -dw * 0.5, -h * heroDef.anchorY, dw, h);
      ctx.filter = "none";
      ctx.restore();
      return;
    }

    let key = "p_idle_" + p.facing, flip = false;
    if (p.moving) {
      const frame = (Math.floor(p.walkTime) % 4) + 1;
      if (p.dir === "s") key = `p_walk_s_${frame}`;
      else if (p.dir === "n") key = `p_walk_n_${frame}`;
      else if (p.dir === "e") key = `p_walk_e_${frame}`;
      else { key = `p_walk_e_${frame}`; flip = true; }
    }
    const img = assets[key] || assets.p_idle_se;
    const h = 74, scale = h / img.height, dw = img.width * scale;
    const breathe = p.moving ? Math.abs(Math.sin(p.walkTime * Math.PI * 0.5)) * 2.2 : Math.sin(state.combatClock * 2.4) * 1.2;
    ctx.translate(p.x, p.y - breathe);
    if (p.downTimer > 0) {
      ctx.globalAlpha = 0.55;
      ctx.rotate(0.32);
    } else if (p.invuln > 0 && Math.floor(state.combatClock * 14) % 2 === 0) {
      ctx.globalAlpha = 0.65;
    }
    if (flip) ctx.scale(-1, 1);
    if (p.attackAnim > 0) ctx.rotate(p.attackAnim * 0.45);
    if (p.hurtFlash > 0) ctx.filter = "brightness(1.5)";
    ctx.drawImage(img, -dw * 0.5, -h * 0.955, dw, h);
    ctx.filter = "none";
    ctx.restore();
  }

  function drawCourier() {
    const cr = state.courier;
    if (!cr || !isInView(cr.x, cr.y, 90)) return;
    const phase = cr.moving ? (cr.walkTime * Math.PI * 0.65) : 0;
    const stride = cr.moving ? Math.sin(phase) : 0;
    // Alternate idle (passing, feet together) <-> walk (wide stride) for real walking weight
    const img = cr.moving
      ? (stride >= 0 ? (assets.courierWalk || assets.courierIdle) : assets.courierIdle)
      : assets.courierIdle;
    if (!img) return;
    const h = 92;
    const dw = img.width * (h / img.height);
    const isPassing = cr.moving && stride < 0;
    const bob = cr.moving ? Math.abs(stride) * (isPassing ? 4.4 : 2.0) : Math.sin(state.combatClock * 2.4) * 1.1;
    const shScale = cr.moving ? (1 - bob * 0.032) : 1;
    const tilt = cr.moving ? (-0.042 + stride * 0.04) : 0;
    const sy = cr.moving ? (1 + (isPassing ? 0.022 : -0.026) * Math.abs(stride)) : 1;
    const sx = 1 / Math.sqrt(sy);
    // Source courier faces left; flip horizontally when walking right!
    const flip = cr.dir > 0;
    ctx.save();
    drawGroundContactShadow(cr.x, cr.y + 1, 16 * shScale, 5.4 * shScale, 0.24, 0.44);
    ctx.translate(cr.x, cr.y - bob);
    if (flip) ctx.scale(-1, 1);
    ctx.rotate(tilt);
    ctx.scale(sx, sy);
    ctx.drawImage(img, -dw * 0.5, -h * 0.9688, dw, h);
    ctx.restore();
    if (Math.hypot(cr.x - state.player.x, cr.y - state.player.y) < 230) {
      ctx.save();
      ctx.font = "bold 11px sans-serif"; ctx.textAlign = "center";
      const tw = ctx.measureText(cr.name).width + 12;
      ctx.fillStyle = "rgba(251,246,234,0.9)"; ctx.strokeStyle = "#3b2f26"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(cr.x - tw * 0.5, cr.y - 106, tw, 17, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#342921"; ctx.fillText(cr.name, cr.x, cr.y - 94);
      ctx.restore();
    }
    const dq = state.quests.find(q => q.id === "delivery");
    const pObj = dq?.objectives?.find(o => o.key === "pickup");
    if (dq && !dq.done && pObj && pObj.cur < 1) {
      const bounce = Math.sin(state.combatClock * 5.2) * 3.0;
      ctx.save();
      ctx.fillStyle = "#f7cf54"; ctx.strokeStyle = "#5c3b14"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(cr.x, cr.y - 122 + bounce, 9.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#4d2f0e"; ctx.font = "bold 13px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("!", cr.x, cr.y - 117.5 + bounce);
      ctx.restore();
    }
  }

  function drawCompanion() {
    const c = state.companion;
    const doll = ((c.castAnim || 0) > 0 && assets.mielCast)
      ? assets.mielCast
      : (c.moving && assets.mielWalk && Math.sin(c.walkTime * Math.PI) >= 0)
        ? assets.mielWalk
        : assets.mielDoll;
    ctx.save();
    drawGroundContactShadow(c.x, c.y - 1, 17, 6, 0.24, 0.44);

    let labelTop = c.y - 98;
    if (doll) {
      const h = 94, scale = h / doll.height, dw = doll.width * scale;
      const flip = c.dir === "e" || c.dir === "se" || c.dir === "ne";
      const bob = c.moving ? Math.abs(Math.sin(c.walkTime * Math.PI)) * 2.6 : Math.sin(c.bob) * 0.9;
      const tilt = c.moving ? Math.sin(c.walkTime * Math.PI) * 0.048 : 0;
      const sy = c.moving ? 1 + Math.cos(c.walkTime * Math.PI * 2) * 0.022 : 1 + Math.sin(c.bob) * 0.012;
      const sx = 1 / Math.sqrt(sy);

      ctx.save();
      ctx.translate(c.x, c.y - bob);
      if (flip) ctx.scale(-1, 1);
      ctx.rotate(tilt);
      ctx.scale(sx, sy);
      ctx.drawImage(doll, -dw * 0.5, -h * 0.9688, dw, h);
      ctx.restore();
      labelTop = c.y - 98;
    } else {
      const img = assets["npc_idle_" + c.dir] || assets.npc_idle_se;
      const h = 77, scale = h / img.height, dw = img.width * scale, bob = Math.sin(c.bob) * 1.2;
      ctx.drawImage(img, c.x - dw * 0.5, c.y - h * 0.955 - bob, dw, h);
      labelTop = c.y - h - 15;
    }

    if (c.joined || Math.hypot(c.x - state.player.x, c.y - state.player.y) < 220) {
      ctx.font = "bold 12px sans-serif"; ctx.textAlign = "center";
      ctx.fillStyle = "rgba(251,246,234,0.9)";
      const tw = ctx.measureText(c.name).width + 12;
      ctx.strokeStyle = "#3b2f26"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(c.x - tw / 2, labelTop, tw, 18, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#342921"; ctx.fillText(c.name, c.x, labelTop + 13);
    }
    ctx.restore();
  }

  function drawPaintedTelegraph(tc, r, prog, isHeavy) {
    const p = Math.min(1, Math.max(0, prog));
    const urgent = p > 0.70 ? (p - 0.70) / 0.30 : 0;
    const ease = 1 - Math.pow(1 - p, 2.0);
    ctx.save();

    // Ground-layer ONLY painted danger aura (strictly under sprites — zero hula-hoop over faces!)
    ctx.globalCompositeOperation = "source-over";
    const fillGrad = ctx.createRadialGradient(tc.x, tc.y, 0, tc.x, tc.y, r);
    if (isHeavy) {
      fillGrad.addColorStop(0, `rgba(255, 198, 92, ${0.06 + p * 0.14})`);
      fillGrad.addColorStop(0.68, `rgba(224, 92, 42, ${0.18 + p * 0.16})`);
      fillGrad.addColorStop(0.95, `rgba(208, 58, 32, ${0.38 + urgent * 0.22})`);
      fillGrad.addColorStop(1, "rgba(208, 58, 32, 0)");
    } else {
      fillGrad.addColorStop(0, `rgba(255, 226, 138, ${0.08 + p * 0.08})`);
      fillGrad.addColorStop(0.75, `rgba(232, 118, 62, ${0.18 + p * 0.14})`);
      fillGrad.addColorStop(0.97, `rgba(214, 72, 44, ${0.34 + urgent * 0.18})`);
      fillGrad.addColorStop(1, "rgba(214, 72, 44, 0)");
    }
    ctx.fillStyle = fillGrad;
    ctx.beginPath(); ctx.arc(tc.x, tc.y, r, 0, Math.PI * 2); ctx.fill();
    // Deep crimson-sepia outer ink rim so hitbox perimeter pops cleanly even on bright ochre dirt
    ctx.strokeStyle = isHeavy
      ? `rgba(116, 18, 12, ${(0.76 + urgent * 0.22).toFixed(3)})`
      : `rgba(132, 26, 16, ${(0.68 + urgent * 0.24).toFixed(3)})`;
    ctx.lineWidth = isHeavy ? 3.2 : 2.5;
    ctx.beginPath(); ctx.arc(tc.x, tc.y, r, 0, Math.PI * 2); ctx.stroke();

    // Soft additive luminous charge expanding toward exact hitbox edge r
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const waveR = Math.max(6, r * ease);
    const waveG = ctx.createRadialGradient(tc.x, tc.y, Math.max(1, waveR - 22), tc.x, tc.y, waveR + 4);
    waveG.addColorStop(0, "rgba(255, 190, 96, 0)");
    waveG.addColorStop(0.72, `rgba(255, 148, 72, ${0.20 + urgent * 0.26})`);
    waveG.addColorStop(0.96, `rgba(255, 238, 178, ${0.34 + urgent * 0.34})`);
    waveG.addColorStop(1, "rgba(255, 220, 140, 0)");
    ctx.fillStyle = waveG;
    ctx.beginPath(); ctx.arc(tc.x, tc.y, waveR, 0, Math.PI * 2); ctx.fill();

    // Broken feathered rune-light perimeter arcs (exact hitbox r, NOT a solid vector border!)
    const segs = isHeavy ? 8 : 6;
    const rot = isHeavy ? state.combatClock * 0.65 : state.combatClock * 0.35;
    const segArc = (Math.PI * 2) / segs;
    ctx.strokeStyle = isHeavy
      ? `rgba(255, 224, 138, ${0.56 + urgent * 0.34})`
      : `rgba(255, 212, 136, ${0.44 + urgent * 0.32})`;
    ctx.lineWidth = isHeavy ? 2.8 : 2.0;
    ctx.lineCap = "round";
    for (let i = 0; i < segs; i++) {
      const a0 = rot + i * segArc + segArc * 0.14;
      const a1 = rot + (i + 1) * segArc - segArc * 0.14;
      ctx.beginPath(); ctx.arc(tc.x, tc.y, r - 1, a0, a1); ctx.stroke();
    }

    // Orbiting tiny ember wisps along the exact hitbox boundary
    const wisps = isHeavy ? 8 : 4;
    for (let i = 0; i < wisps; i++) {
      const a = -rot * 1.4 + (i / wisps) * Math.PI * 2;
      const wx = tc.x + Math.cos(a) * r;
      const wy = tc.y + Math.sin(a) * r;
      const wr = (isHeavy ? 4.5 : 3.2) + urgent * 1.6;
      const wg = ctx.createRadialGradient(wx, wy, 0.5, wx, wy, wr * 2.2);
      wg.addColorStop(0, "rgba(255, 248, 216, 0.92)");
      wg.addColorStop(0.5, "rgba(255, 148, 68, 0.55)");
      wg.addColorStop(1, "rgba(255, 110, 48, 0)");
      ctx.fillStyle = wg;
      ctx.beginPath(); ctx.arc(wx, wy, wr * 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    ctx.restore();
  }

  function drawEnemy(e) {
    if (e.dead) return;
    const tc = getTelegraphCenter(e);
    const tRad = e.telegraphRadius || 52;
    const inBodyView = isInView(e.x, e.y, 140);
    const inTelegraphView = e.telegraph > 0 && isInView(tc.x, tc.y, tRad + 24);
    if (!inBodyView && !inTelegraphView) return;
    const isBoss = e.type === "giant_slime";
    // 0R-A: Telegraph is now drawn strictly on the ground layer below entities
    if (!inBodyView) return;
    ctx.save();
    if ((e.dewMark || 0) > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const dg = ctx.createRadialGradient(e.x, e.y - 12, 4, e.x, e.y - 12, 34);
      dg.addColorStop(0, "rgba(130, 236, 224, 0.42)");
      dg.addColorStop(1, "rgba(110, 214, 216, 0)");
      ctx.fillStyle = dg;
      ctx.beginPath(); ctx.arc(e.x, e.y - 12, 34, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    if ((e.vulnerableTimer || 0) > 0) {
      const vp = 0.6 + Math.sin(state.combatClock * 10) * 0.35;
      ctx.save();
      ctx.strokeStyle = `rgba(255, 224, 92, ${(0.72 * vp).toFixed(3)})`;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(e.x, e.y + 1, isBoss ? 86 : 32, isBoss ? 30 : 12, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (e.type === "dew_wisp") {
      const hover = 7 + Math.sin(e.hop) * 5.5;
      const shScale = 1 - (hover / 60);
      drawGroundContactShadow(e.x, e.y + 1, 16 * shScale, 5.8 * shScale, 0.22, 0.40);
      // Soft translucent additive aura glow
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const glowY = e.y - 26 - hover;
      const g = ctx.createRadialGradient(e.x, glowY, 3, e.x, glowY, 38);
      g.addColorStop(0, "rgba(182, 242, 246, 0.38)");
      g.addColorStop(0.55, "rgba(116, 200, 224, 0.16)");
      g.addColorStop(1, "rgba(116, 200, 224, 0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(e.x, glowY, 38, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      const img = assets.dewWisp;
      if (img) {
        const h = 70;
        const dw = img.width * (h / img.height);
        ctx.translate(e.x, e.y - hover);
        if (e.hitFlash > 0) ctx.filter = "brightness(1.5)";
        ctx.drawImage(img, -dw * 0.5, -h * 0.9453, dw, h);
        ctx.filter = "none";
      }
    } else {
      const sq = Math.sin(e.hop);
      const hopping = sq > 0.25;
      const baseImg = hopping ? assets.mossSlimeHop : assets.mossSlimeIdle;
      const img = isBoss && giantSlimeCache
        ? (hopping ? (e.hitFlash > 0 ? giantSlimeCache.hopFlash : giantSlimeCache.hop) : (e.hitFlash > 0 ? giantSlimeCache.idleFlash : giantSlimeCache.idle))
        : baseImg;
      const anchorY = hopping ? 0.8750 : 0.9688;
      const h = isBoss ? 260 : 78;
      const dw = img ? img.width * (h / img.height) : h;
      const sx = 1 - sq * 0.06;
      const sy = 1 + sq * 0.06;
      const lift = hopping ? ((sq - 0.25) / 0.75) * ((48 / 512) * h) : 0;
      const shScale = Math.max(0.76, 1 - lift / (isBoss ? 105 : 36));

      drawGroundContactShadow(e.x, e.y + 1, (isBoss ? 68 : 21) * sx * shScale, (isBoss ? 22 : 7.2) * shScale, 0.24, 0.44);

      if (isBoss) {
        const aura = ctx.createRadialGradient(e.x, e.y - 44, 10, e.x, e.y - 44, 96);
        aura.addColorStop(0, "rgba(246, 210, 108, 0.26)");
        aura.addColorStop(1, "rgba(246, 210, 108, 0)");
        ctx.fillStyle = aura;
        ctx.beginPath(); ctx.ellipse(e.x, e.y - 20, 96, 40, 0, 0, Math.PI * 2); ctx.fill();
      }

      if (img) {
        ctx.save();
        ctx.translate(e.x, e.y - lift);
        const hitSq = e.hitFlash > 0 ? Math.min(1, e.hitFlash / 0.16) : 0;
        ctx.scale(sx * (1 + hitSq * (isBoss ? 0.11 : 0.18)), sy * (1 - hitSq * (isBoss ? 0.10 : 0.16)));
        if (e.hitFlash > 0) ctx.filter = isBoss ? "brightness(1.42) contrast(1.08)" : "brightness(1.65)";
        ctx.drawImage(img, -dw * 0.5, -h * anchorY, dw, h);
        if (e.hitFlash > 0) ctx.filter = "none";
        if (isBoss) {
          // Scaled golden crown accent cleanly above boss leaf sprout
          const cy = hopping ? -h * 0.80 : -h * 0.71;
          ctx.fillStyle = "#f2c64b";
          ctx.strokeStyle = "#4d3518";
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(-18, cy);
          ctx.lineTo(-21, cy - 16);
          ctx.lineTo(-9, cy - 7);
          ctx.lineTo(0, cy - 20);
          ctx.lineTo(9, cy - 7);
          ctx.lineTo(21, cy - 16);
          ctx.lineTo(18, cy);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    ctx.restore();
    if (e.hp < e.maxHp || isBoss) {
      const bw = isBoss ? 104 : 42;
      const barY = isBoss ? e.y - 216 : e.y - 66;
      ctx.fillStyle = "#342921"; ctx.fillRect(e.x - bw / 2 - 1, barY, bw + 2, 6);
      ctx.fillStyle = "#e8dfc8"; ctx.fillRect(e.x - bw / 2, barY + 1, bw, 4);
      ctx.fillStyle = isBoss ? "#b8442a" : "#c85c38"; ctx.fillRect(e.x - bw / 2, barY + 1, bw * Math.max(0, e.hp / e.maxHp), 4);
    }
  }

  function drawGatherNode(n) {
    if (!n.active) return;
    const isHerb = n.kind === "herb";
    const img = isHerb ? assets.dewHerbNode : assets.copperOreNode;
    const h = isHerb ? 54 : 64;
    const pulse = 0.65 + Math.sin(state.combatClock * 3 + n.x) * 0.25;
    ctx.save();
    // Ground contact shadow aligned under node base
    ctx.fillStyle = "rgba(48, 44, 66, 0.28)";
    ctx.beginPath();
    ctx.ellipse(n.x + 2, n.y + 1, isHerb ? 20 : 23, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Soft pulsing gather glow
    const g = ctx.createRadialGradient(n.x, n.y - h * 0.32, 2, n.x, n.y - h * 0.32, 32);
    g.addColorStop(0, isHerb ? `rgba(182,238,142,${0.48 * pulse})` : `rgba(244,196,120,${0.52 * pulse})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(n.x, n.y - h * 0.32, 32, 0, Math.PI * 2); ctx.fill();
    if (img) {
      const dw = img.width * (h / img.height);
      ctx.drawImage(img, n.x - dw * 0.5, n.y - h * 0.9688, dw, h);
    }
    ctx.restore();
  }

  function drawChest(ch) {
    if (!isInView(ch.x, ch.y, 70)) return;
    const opened = state.openedChests.includes(ch.id);
    ctx.save();
    drawGroundContactShadow(ch.x, ch.y + 1, 20, 6.8, 0.24, 0.42);
    if (!opened) {
      const pulse = 0.55 + Math.sin(state.combatClock * 3.2) * 0.35;
      const glow = ctx.createRadialGradient(ch.x, ch.y - 12, 3, ch.x, ch.y - 12, 36);
      glow.addColorStop(0, `rgba(248, 212, 112, ${(0.44 * pulse).toFixed(3)})`);
      glow.addColorStop(1, "rgba(248, 212, 112, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(ch.x, ch.y - 12, 36, 0, Math.PI * 2); ctx.fill();
    }

    const x = ch.x, y = ch.y;
    if (opened) {
      // Tilted open lid behind chest body
      ctx.fillStyle = "#7d4f2c";
      ctx.strokeStyle = "#3a291c";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(x - 17, y - 34, 34, 13, [5, 5, 1, 1]);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#b89042";
      ctx.fillRect(x - 13, y - 34, 4, 13);
      ctx.fillRect(x + 9, y - 34, 4, 13);
    }

    // Chest base (warm wood + aged brass trim)
    ctx.fillStyle = "#8e5c34";
    ctx.strokeStyle = "#3a291c";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(x - 17, y - 18, 34, 17, 3);
    ctx.fill();
    ctx.stroke();

    if (opened) {
      // Dark interior recess + subtle gold glint
      ctx.fillStyle = "#3c281a";
      ctx.fillRect(x - 14, y - 22, 28, 6);
      ctx.fillStyle = "rgba(235, 198, 96, 0.55)";
      ctx.fillRect(x - 12, y - 18, 24, 2);
    } else {
      // Closed domed lid
      ctx.fillStyle = "#a36c3e";
      ctx.strokeStyle = "#3a291c";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(x - 18, y - 27, 36, 11, [6, 6, 2, 2]);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(248, 224, 176, 0.28)";
      ctx.fillRect(x - 14, y - 25, 28, 3);
    }

    // Aged brass straps & lock plate
    ctx.fillStyle = "#c49b45";
    ctx.strokeStyle = "#5c441c";
    ctx.lineWidth = 1;
    ctx.fillRect(x - 13, y - (opened ? 18 : 27), 4, opened ? 17 : 26);
    ctx.fillRect(x + 9, y - (opened ? 18 : 27), 4, opened ? 17 : 26);
    ctx.fillStyle = "#dfb95b";
    ctx.beginPath();
    ctx.roundRect(x - 4, y - 19, 8, 8, 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawGatePreview(gp) {
    if (!isInView(gp.x, gp.y, 70)) return;
    if (USE_TERRACE) {
      // Hand-painted East Waystone Shrine & signpost are already on the plate; draw only a subtle lantern/sparkle cue when purified
      const shrinePurified = Boolean(state.quests.find(q => q.id === "windmill")?.done);
      if (shrinePurified) {
        const pulse = 0.65 + Math.sin(state.combatClock * 3.1) * 0.25;
        ctx.save();
        const g = ctx.createRadialGradient(1960, 1226, 2, 1960, 1226, 46);
        g.addColorStop(0, `rgba(164, 255, 240, ${(0.45 * pulse).toFixed(3)})`);
        g.addColorStop(1, "rgba(164, 255, 240, 0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(1960, 1226, 46, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      return;
    }
    const x = gp.x, y = gp.y;
    const mode = TIME_MODES[state.timeIdx].id;
    ctx.save();
    drawGroundContactShadow(x, y + 1, 14, 5, 0.22, 0.38);

    // Wooden post
    ctx.fillStyle = "#6e4e34";
    ctx.strokeStyle = "#38281c";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x - 3.5, y - 52, 7, 52, 2);
    ctx.fill();
    ctx.stroke();

    // Directional east plaque
    ctx.fillStyle = "#c9a875";
    ctx.beginPath();
    ctx.moveTo(x - 14, y - 42);
    ctx.lineTo(x + 14, y - 42);
    ctx.lineTo(x + 21, y - 36);
    ctx.lineTo(x + 14, y - 30);
    ctx.lineTo(x - 14, y - 30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Small aged brass lantern hanging from east arm
    ctx.strokeStyle = "#5c4624";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x + 3, y - 50);
    ctx.lineTo(x + 14, y - 50);
    ctx.lineTo(x + 14, y - 46);
    ctx.stroke();

    const lx = x + 14, ly = y - 41;
    const glowA = mode === "night" ? 0.56 : mode === "dusk" ? 0.38 : 0.16;
    const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, mode === "night" ? 34 : 22);
    g.addColorStop(0, `rgba(255, 224, 134, ${glowA})`);
    g.addColorStop(1, "rgba(255, 198, 92, 0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(lx, ly, mode === "night" ? 34 : 22, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = "#f4cf6a";
    ctx.strokeStyle = "#4d391c";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(lx - 4, ly - 5, 8, 10, 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawDrop(d) {
    const by = d.y - 12 + Math.sin(d.bob) * 4;
    ctx.save();
    const h = d.rare ? 118 : 62;
    const gr = ctx.createLinearGradient(0, d.y, 0, d.y - h);
    gr.addColorStop(0, d.rare ? "rgba(186,128,238,0.68)" : "rgba(255,246,204,0.52)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gr; ctx.fillRect(d.x - (d.rare ? 11 : 7), d.y - h, d.rare ? 22 : 14, h);
    if (d.kind === "card") {
      ctx.fillStyle = "#fbf3ff"; ctx.strokeStyle = "#7a44a8"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(d.x - 8, by - 11, 16, 20, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#c792eb"; ctx.fillRect(d.x - 5, by - 8, 10, 9);
    } else {
      ctx.fillStyle = "#b8e08d"; ctx.strokeStyle = "#3b4f2d"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(d.x, by, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  function drawParallaxForeground() {
    if (!fgCanopyCanvas && !fgLeafCanvas) return;
    // 1.18x relative parallax shift around world center keeps corner silhouettes skimming edges cleanly
    const px = (state.cam.x - WORLD_W * 0.5) * 0.18;
    const py = (state.cam.y - WORLD_H * 0.5) * 0.18;
    const sway = Math.sin(state.combatClock * 0.9) * 3.5;

    ctx.save();
    if (fgCanopyCanvas) {
      // Top-left foreground bough
      ctx.save();
      ctx.globalAlpha = 0.42;
      ctx.drawImage(fgCanopyCanvas, -108 - px + sway, -124 - py, 246, 238);
      ctx.restore();

      // Top-right foreground bough (flipped)
      ctx.save();
      ctx.globalAlpha = 0.36;
      ctx.translate(VIEW_W + 108 - px - sway * 0.8, -128 - py);
      ctx.scale(-1, 1);
      ctx.drawImage(fgCanopyCanvas, 0, 0, 236, 228);
      ctx.restore();
    }
    if (fgLeafCanvas) {
      // Bottom-left foreground leaf silhouette
      ctx.save();
      ctx.globalAlpha = 0.44;
      ctx.drawImage(fgLeafCanvas, -82 - px + sway * 0.6, VIEW_H - 120 - py, 206, 196);
      ctx.restore();
    }
    ctx.restore();
  }

  function draw() {
    ctx.save();
    // Map logical 1280×720 U space onto internal Full HD/mobile backing canvas cleanly!
    ctx.scale(display.bufW / VIEW_W, display.bufH / VIEW_H);

    const sx = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 2 : 0;
    const sy = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 2 : 0;
    const ox = Math.round((HALF_W - state.cam.x + sx) * 2) / 2;
    const oy = Math.round((HALF_H - state.cam.y + sy) * 2) / 2;

    ctx.fillStyle = "#7e9176";
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    ctx.save();
    ctx.translate(ox, oy);

    if (USE_TERRACE) {
      // L1: Full 9-plate continuous rectangle (3157x1697 U): 4 corners base -> 4 feathered wings -> center F
      const vl = state.cam.x - HALF_W, vr = state.cam.x + HALF_W;
      const vt = state.cam.y - HALF_H, vb = state.cam.y + HALF_H;
      const drawIfVis = (img, rect) => {
        if (!img) return;
        if (rect.xMax < vl || rect.xMin > vr || rect.yMax < vt || rect.yMin > vb) return;
        ctx.drawImage(img, rect.xMin, rect.yMin, rect.w, rect.h);
      };
      // Outer 4 corners fill the full rectangle underneath
      drawIfVis(assets.bgCornerNW, TW.CORNER_NW);
      drawIfVis(assets.bgCornerNE, TW.CORNER_NE);
      drawIfVis(assets.bgCornerSW, TW.CORNER_SW);
      drawIfVis(assets.bgCornerSE, TW.CORNER_SE);
      // 4 feathered playable wings smoothly dissolve into the 4 corners & center
      drawIfVis(TW.buildFeatheredPlate("north", assets.bgNorth, 130, 180, 0, 110), TW.NORTH_PLATE);
      drawIfVis(TW.buildFeatheredPlate("south", assets.bgSouth, 130, 150, 110, 0), TW.SOUTH_PLATE);
      drawIfVis(TW.buildFeatheredPlate("west", assets.bgWest, 0, 140, 110, 110), TW.WEST_PLATE);
      drawIfVis(TW.buildFeatheredPlate("east", assets.bgEast, 140, 0, 110, 110), TW.EAST_PLATE);
      // Crisp center plate F on top (with feathered outer corners so nothing ever cuts sharply!)
      drawIfVis(TW.buildFeatheredPlate("main", assets.bgMain, 0, 0, 0, 0), TW.MAIN_PLATE);
      if (DEBUG_WALK && TW.getWalkDebugCanvas) {
        const wc = TW.getWalkDebugCanvas();
        if (wc) {
          const vb2 = TW.VIEW_BOUNDS;
          ctx.drawImage(wc, vb2.xMin, vb2.yMin, vb2.xMax - vb2.xMin, vb2.yMax - vb2.yMin);
        }
      }
      // L2b: Mossy waystone circle at East shrine clearing (transforms into radiant sanctuary once boss purified!)
      const shrinePurified = Boolean(state.quests.find(q => q.id === "windmill")?.done);
      const pulse = 0.6 + Math.sin(state.combatClock * (shrinePurified ? 2.8 : 2.2)) * 0.22;
      ctx.save();
      const srx = shrinePurified ? 112 : 78;
      const sry = shrinePurified ? 52 : 36;
      const rg = ctx.createRadialGradient(1960, 1316, 10, 1960, 1316, srx);
      if (shrinePurified) {
        rg.addColorStop(0, `rgba(148, 250, 232, ${(0.42 * pulse).toFixed(3)})`);
        rg.addColorStop(0.5, `rgba(255, 232, 152, ${(0.24 * pulse).toFixed(3)})`);
        rg.addColorStop(1, "rgba(148, 250, 232, 0)");
      } else {
        rg.addColorStop(0, `rgba(130, 224, 212, ${(0.22 * pulse).toFixed(3)})`);
        rg.addColorStop(0.55, `rgba(214, 244, 196, ${(0.12 * pulse).toFixed(3)})`);
        rg.addColorStop(1, "rgba(130, 224, 212, 0)");
      }
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.ellipse(1960, 1316, srx, sry, 0, 0, Math.PI * 2); ctx.fill();
      if (shrinePurified) {
        ctx.strokeStyle = `rgba(255, 240, 182, ${(0.45 * pulse).toFixed(3)})`;
        ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.ellipse(1960, 1316, 78 + Math.sin(state.combatClock * 1.9) * 5, 34 + Math.sin(state.combatClock * 1.9) * 2.2, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
      // L3: Animated brook shimmer, flume splash & ripples
      ctx.save();
      const t = state.combatClock * 8.5;
      const fl = TW.LANDMARKS.FLUME;
      ctx.strokeStyle = "rgba(232, 249, 255, 0.72)"; ctx.lineWidth = 2.6; ctx.lineCap = "round";
      for (let i = 0; i < 3; i++) {
        const off = ((t + i * 1.35) % 4) / 4;
        const y0 = fl.splashTopY + off * 40;
        ctx.beginPath(); ctx.moveTo(fl.x - 4 + i * 4, y0); ctx.lineTo(fl.x - 5 + i * 4, Math.min(fl.splashBotY, y0 + 13)); ctx.stroke();
      }
      const sr = 11 + Math.sin(state.combatClock * 5.2) * 3.2;
      ctx.strokeStyle = "rgba(244, 253, 255, 0.68)"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(fl.x, fl.splashBotY, sr, sr * 0.44, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "rgba(232, 249, 255, 0.36)"; ctx.lineWidth = 1.4;
      for (let i = 0; i < 6; i++) {
        const ph = (state.combatClock * 0.30 + i * 0.17) % 1;
        const by = 1140 + ph * 470;
        if (by > BRIDGE.yTop - 6 && by < BRIDGE.yBottom + 6) continue;
        const bx = TW.westBrookCenterX(by) + Math.sin(i * 2.1) * 7;
        ctx.beginPath(); ctx.moveTo(bx - 3, by - 7); ctx.quadraticCurveTo(bx + 2, by, bx - 2, by + 8); ctx.stroke();
      }
      ctx.restore();
    } else {
      // 512U padded terrain tiles with LRU cache (legacy Wind Canal)
      terrainTiles.drawVisible(ctx, -ox - 2, -oy - 2, VIEW_W + 4, VIEW_H + 4);
      drawAnimatedRiver();
      drawBridgeUnderAndDeck();
    }

    for (const r of state.ripples) {
      ctx.save(); ctx.strokeStyle = r.color; ctx.globalAlpha = Math.max(0, r.life / r.maxLife) * 0.7; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.48, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }

    // 0R-A: Draw ground-lit ember telegraph UNDER all sprites (never cuts over faces!)
    for (const e of state.enemies) {
      if (e.dead || e.telegraph <= 0) continue;
      const tc = getTelegraphCenter(e);
      const r = e.telegraphRadius || 52;
      if (!isInView(tc.x, tc.y, r + 28)) continue;
      const isBoss = e.type === "giant_slime";
      const isHeavy = isBoss && e.attackKind === "heavy";
      const maxT = e.telegraphMax || 0.36;
      const prog = Math.min(1, Math.max(0, 1 - e.telegraph / maxT));
      drawPaintedTelegraph(tc, r, prog, isHeavy);
    }

    const drawList = [];
    PROPS.forEach((p, i) => drawList.push({ y: p.y, id: i, fn: () => drawProp(p) }));
    if (USE_TERRACE) {
      // Wind banner, water flume & bobbing red boat
      const lm = TW.LANDMARKS;
      drawList.push({ y: lm.WIND_BANNER.y, id: 8901, fn: () => {
        const img = assets.terraceSplitFlag;
        if (!img) return;
        const h = 156, dw = img.width * (h / img.height);
        ctx.save(); drawGroundContactShadow(lm.WIND_BANNER.x + 8, lm.WIND_BANNER.y + 2, 18, 6, 0.22, 0.34);
        ctx.translate(lm.WIND_BANNER.x, lm.WIND_BANNER.y);
        ctx.transform(1, 0, 0.016 + Math.sin(state.combatClock * 3.2) * 0.015, 1, 0, 0);
        ctx.drawImage(img, -dw * 0.5, -h * 0.9688, dw, h); ctx.restore();
      }});
      drawList.push({ y: lm.FLUME.y, id: 8902, fn: () => {
        const img = assets.terraceWaterFlume;
        if (!img) return;
        const dw = img.width * (lm.FLUME.h / img.height);
        ctx.drawImage(img, lm.FLUME.x - dw * 0.5, lm.FLUME.y - lm.FLUME.h * 0.9688, dw, lm.FLUME.h);
      }});
      drawList.push({ y: lm.BOAT.y, id: 8903, fn: () => {
        const img = assets.terraceBoatHull;
        if (!img) return;
        const bob = Math.sin(state.combatClock * 2.1) * 1.8;
        const dw = img.width * (lm.BOAT.h / img.height);
        ctx.save(); ctx.translate(lm.BOAT.x, lm.BOAT.y + bob);
        ctx.fillStyle = "rgba(28, 48, 56, 0.32)";
        ctx.beginPath(); ctx.ellipse(2, -8, 40, 12.5, -0.15, 0, Math.PI * 2); ctx.fill();
        ctx.drawImage(img, -dw * 0.5, -lm.BOAT.h * 0.9688, dw, lm.BOAT.h); ctx.restore();
      }});
    } else {
      drawList.push({ y: LANTERNS[1].y, id: 8901, fn: () => drawBridgeLantern(LANTERNS[1]) });
      drawList.push({ y: LANTERNS[2].y, id: 8902, fn: () => drawBridgeLantern(LANTERNS[2]) });
      drawList.push({ y: BRIDGE.yTop + 19, id: 8999, fn: () => drawBridgeRailing(BRIDGE.yTop + 32, false) });
      drawList.push({ y: BRIDGE.yBottom - 1, id: 9000, fn: () => drawBridgeRailing(BRIDGE.yBottom - 4, true) });
    }
    state.gatherNodes.forEach((n, i) => { if (n.active) drawList.push({ y: n.y, id: 1000 + i, fn: () => drawGatherNode(n) }); });
    CHESTS.forEach((ch, i) => drawList.push({ y: ch.y, id: 1500 + i, fn: () => drawChest(ch) }));
    drawList.push({ y: GATE_PREVIEW.y, id: 1600, fn: () => drawGatePreview(GATE_PREVIEW) });
    state.drops.forEach((d, i) => drawList.push({ y: d.y, id: 2000 + i, fn: () => drawDrop(d) }));
    state.enemies.forEach((e, i) => { if (!e.dead) drawList.push({ y: e.y, id: 3000 + i, fn: () => drawEnemy(e) }); });
    drawList.push({ y: state.companion.y, id: 8000, fn: drawCompanion });
    if (USE_TERRACE && state.courier) {
      drawList.push({ y: state.courier.y, id: 7999, fn: drawCourier });
    }
    drawList.push({ y: state.player.y, id: 8001, fn: drawPlayer });
    // Deterministic sort key (same Y keeps stable order per Astra §6!)
    // Insert subtle aerial perspective haze between background props (y < 475) and midground/foreground
    drawList.sort((a, b) => a.y - b.y || a.id - b.id);
    let hazeDrawn = false;
    const drawAerialHaze = () => {
      hazeDrawn = true;
      const topY = state.cam.y - HALF_H;
      const hazeBottom = 510;
      if (topY >= hazeBottom) return;
      ctx.save();
      const hg = ctx.createLinearGradient(0, topY, 0, hazeBottom);
      hg.addColorStop(0, "rgba(232, 235, 244, 0.18)");
      hg.addColorStop(0.55, "rgba(220, 226, 240, 0.08)");
      hg.addColorStop(1, "rgba(220, 226, 240, 0)");
      ctx.fillStyle = hg;
      ctx.fillRect(state.cam.x - HALF_W - 20, topY - 20, VIEW_W + 40, hazeBottom - topY + 20);
      ctx.restore();
    };
    for (const item of drawList) {
      if (!hazeDrawn && item.y >= 475) drawAerialHaze();
      item.fn();
    }
    if (!hazeDrawn) drawAerialHaze();

    // (Removed top-layer red ring overlay that cut across enemy & player faces)

    for (const s of state.slashes) {
      const a = 1 - s.t / s.maxT;
      ctx.save(); ctx.globalAlpha = a * 0.85;
      if (s.impact) {
        // Crisp 4-point star impact burst right at blade-to-enemy contact point!
        const p = s.t / s.maxT;
        const sc = 0.65 + p * 0.85;
        ctx.translate(s.x, s.y);
        ctx.rotate(s.ang);
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = s.color;
        for (let k = 0; k < 2; k++) {
          ctx.save();
          if (k === 1) ctx.rotate(Math.PI * 0.5);
          const len = s.r * sc * (k === 0 ? 1.25 : 0.85);
          const w = Math.max(1.5, 6 * a);
          ctx.beginPath();
          ctx.moveTo(-len, 0); ctx.lineTo(0, -w); ctx.lineTo(len, 0); ctx.lineTo(0, w);
          ctx.closePath(); ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(0, 0, Math.max(2, 11 * a), 0, Math.PI * 2); ctx.fill();
      } else if (s.beam) {
        ctx.strokeStyle = s.color; ctx.lineWidth = 5 * a;
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.tx, s.ty); ctx.stroke();
      } else {
        const p = s.t / s.maxT;
        const r = s.r * (0.86 + 0.18 * p);
        ctx.translate(s.x, s.y); ctx.lineCap = "round";
        ctx.strokeStyle = s.color; ctx.lineWidth = 18 * a;
        ctx.beginPath(); ctx.arc(0, 0, r, s.ang - s.arc / 2, s.ang + s.arc / 2); ctx.stroke();
        ctx.strokeStyle = "rgba(255, 252, 238, 0.94)"; ctx.lineWidth = 7 * a;
        ctx.beginPath(); ctx.arc(0, 0, r + 2, s.ang - s.arc * 0.42, s.ang + s.arc * 0.42); ctx.stroke();
        ctx.strokeStyle = "rgba(92, 66, 44, 0.36)"; ctx.lineWidth = 1.6 * a;
        ctx.beginPath(); ctx.arc(0, 0, r - 6, s.ang - s.arc * 0.35, s.ang + s.arc * 0.35); ctx.stroke();
      }
      ctx.restore();
    }
    for (const pr of state.projectiles) {
      ctx.save(); const g = ctx.createRadialGradient(pr.x, pr.y, 1, pr.x, pr.y, 16);
      g.addColorStop(0, "#ffffff"); g.addColorStop(0.5, pr.color); g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(pr.x, pr.y, 16, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    for (const pt of state.particles) {
      ctx.save(); ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife); ctx.fillStyle = pt.color;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    for (const m of state.motes) {
      if (!isInView(m.x, m.y, 20)) continue;
      ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(state.combatClock + m.phase);
      ctx.fillStyle = m.leaf ? "rgba(182, 206, 128, 0.72)" : "rgba(255, 248, 210, 0.68)";
      ctx.beginPath(); if (m.leaf) ctx.ellipse(0, 0, m.r * 1.9, m.r * 0.9, 0, 0, Math.PI * 2); else ctx.arc(0, 0, m.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    for (const bf of state.butterflies) {
      if (!isInView(bf.x, bf.y, 20)) continue;
      const flap = Math.abs(Math.sin(state.combatClock * bf.wingSpeed + bf.phase));
      ctx.save(); ctx.translate(bf.x, bf.y); ctx.fillStyle = bf.color;
      ctx.beginPath();
      ctx.ellipse(-2.5 * flap, 0, 2.8 * flap + 0.6, 2.1, -0.3, 0, Math.PI * 2);
      ctx.ellipse(2.5 * flap, 0, 2.8 * flap + 0.6, 2.1, 0.3, 0, Math.PI * 2);
      ctx.fill(); ctx.restore();
    }
    ctx.save(); ctx.strokeStyle = "rgba(62, 54, 44, 0.50)"; ctx.lineWidth = 1.5;
    for (const b of state.birds) {
      if (!isInView(b.x, b.y, 40)) continue;
      const w = Math.sin(state.combatClock * 5.4 + b.phase) * 4.5 * b.scale;
      ctx.beginPath();
      ctx.moveTo(b.x - 8 * b.scale, b.y - w);
      ctx.quadraticCurveTo(b.x - 3 * b.scale, b.y - 3 * b.scale, b.x, b.y);
      ctx.quadraticCurveTo(b.x + 3 * b.scale, b.y - 3 * b.scale, b.x + 8 * b.scale, b.y - w);
      ctx.stroke();
    }
    ctx.restore();
    const mode = TIME_MODES[state.timeIdx].id;
    const lampAlpha = mode === "night" ? 0.68 : mode === "dusk" ? 0.44 : 0.14;
    if (USE_TERRACE) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const p of PROPS) {
        if (!p.light) continue;
        const flick = 0.9 + Math.sin(state.combatClock * 4.2 + p.x * 0.1) * 0.1;
        const ly = p.y + p.light.oy;
        const boost = mode === "night" ? 1.45 : mode === "dusk" ? 1.25 : 1.0;
        const g = ctx.createRadialGradient(p.x, ly, 4, p.x, ly, p.light.r * flick * boost);
        g.addColorStop(0, p.light.color);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, ly, p.light.r * flick * boost, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    } else {
      for (const l of LANTERNS) {
        const ly = l.y - (l === LANTERNS[1] || l === LANTERNS[2] ? 62 : 0);
        const r = mode === "night" ? 132 : 84;
        const g = ctx.createRadialGradient(l.x, ly, 4, l.x, ly, r);
        g.addColorStop(0, `rgba(255, 224, 140, ${lampAlpha})`); g.addColorStop(0.55, `rgba(248, 178, 86, ${lampAlpha * 0.42})`); g.addColorStop(1, "rgba(248, 178, 86, 0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(l.x, ly, r, 0, Math.PI * 2); ctx.fill();
      }
    }
    for (const f of state.floats) {
      ctx.save(); ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
      ctx.font = `bold ${f.size}px "Hiragino Kaku Gothic ProN", sans-serif`; ctx.textAlign = "center";
      ctx.lineWidth = 3.5; ctx.strokeStyle = "#fbf6ea"; ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y); ctx.restore();
    }
    ctx.restore();

    // Parallax foreground foliage framing (1.18x speed, skims outer corners without obscuring playfield/HUD)
    drawParallaxForeground();

    // Screen-space unification passes over exact VIEW_W × VIEW_H
    if (mode === "day") {
      ctx.save(); const beam = ctx.createLinearGradient(0, 0, VIEW_W * 0.62, VIEW_H * 0.72);
      beam.addColorStop(0, "rgba(255, 244, 206, 0.10)"); beam.addColorStop(0.45, "rgba(255, 242, 198, 0.03)"); beam.addColorStop(1, "rgba(255, 242, 198, 0)");
      ctx.fillStyle = beam; ctx.fillRect(0, 0, VIEW_W, VIEW_H); ctx.restore();
    } else if (mode === "dusk") {
      ctx.save(); ctx.fillStyle = "rgba(196, 118, 68, 0.22)"; ctx.fillRect(0, 0, VIEW_W, VIEW_H); ctx.restore();
    } else if (mode === "night") {
      ctx.save(); ctx.fillStyle = "rgba(32, 42, 78, 0.44)"; ctx.fillRect(0, 0, VIEW_W, VIEW_H); ctx.restore();
    }
    if (state.rain) {
      ctx.save(); ctx.strokeStyle = "rgba(222, 236, 240, 0.52)"; ctx.lineWidth = 1.3; ctx.beginPath();
      for (const r of state.raindrops) { ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - r.len * 0.22, r.y + r.len); }
      ctx.stroke(); ctx.restore();
    }
    if (USE_TERRACE) {
      drawMinimap();
    }
    if (paperPattern) {
      ctx.save(); ctx.globalCompositeOperation = "multiply"; ctx.globalAlpha = 0.22;
      ctx.fillStyle = paperPattern; ctx.fillRect(0, 0, VIEW_W, VIEW_H); ctx.restore();
    }
    const vig = ctx.createRadialGradient(HALF_W, VIEW_H * 0.48, VIEW_H * 0.36, HALF_W, HALF_H, VIEW_W * 0.68);
    vig.addColorStop(0, "rgba(0,0,0,0)"); vig.addColorStop(1, "rgba(52, 42, 32, 0.20)");
    ctx.fillStyle = vig; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.restore();
  }

  function drawExitSignifiers() {
    const exits = [
      { x: 1098, y: 1126, text: "↑ 北尾根" },
      { x: 1064, y: 1528, text: "↓ 南の狩場" },
      { x: 405,  y: 1472, text: "← 西の庭" },
      { x: 1546, y: 1352, text: "→ 東の古石門" },
      // Return signifiers inside outer wings so players always know the way back!
      { x: 1098, y: 980,  text: "↓ 中央広場" },
      { x: 1064, y: 1690, text: "↑ 中央広場" },
      { x: 240,  y: 1468, text: "→ 中央広場" },
      { x: 1640, y: 1352, text: "← 中央広場" },
    ];
    ctx.save();
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const pulse = 0.72 + Math.sin(state.combatClock * 2.6) * 0.16;
    for (const ex of exits) {
      if (!isInView(ex.x, ex.y, -24)) continue;
      // Only show exit pill when player is somewhat near it OR on current screen, fading gently when standing on top
      const d = Math.hypot(ex.x - state.player.x, ex.y - state.player.y);
      const sx = ex.x - state.cam.x + HALF_W;
      const sy = ex.y - state.cam.y + HALF_H;
      const a = Math.min(0.86, Math.max(0.28, (d - 42) / 110)) * pulse;
      if (a <= 0.05) continue;
      const tw = ctx.measureText(ex.text).width + 14;
      ctx.globalAlpha = a;
      ctx.fillStyle = "rgba(251, 246, 234, 0.80)";
      ctx.strokeStyle = "rgba(82, 60, 38, 0.62)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(sx - tw * 0.5, sy - 11, tw, 22, 11);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#3b2c1e";
      ctx.fillText(ex.text, sx, sy + 0.5);
    }
    ctx.restore();
  }

  function drawMinimap() {
    if (display.compact) return;
    const mw = 138, mh = 104;
    const mx = VIEW_W - mw - 12;
    const my = VIEW_H - mh - 46; // Sits neatly above bottom-right ATK/DEF pill
    ctx.save();
    ctx.fillStyle = "rgba(251, 246, 234, 0.64)";
    ctx.strokeStyle = "rgba(52, 41, 33, 0.48)";
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 7); ctx.fill(); ctx.stroke();

    // Map entire 5-plate cross bounds cleanly into minimap interior
    const padX = 10, padY = 14;
    const minWX = -757, maxWX = 2400, minWY = 520, maxWY = 2217;
    const sc = Math.min((mw - padX * 2) / (maxWX - minWX), (mh - padY * 2) / (maxWY - minWY));
    const ox = mx + (mw - (maxWX - minWX) * sc) * 0.5;
    const oy = my + (mh - (maxWY - minWY) * sc) * 0.5 + 3;
    const toMX = (wx) => ox + (wx - minWX) * sc;
    const toMY = (wy) => oy + (wy - minWY) * sc;

    // Tiny header
    ctx.font = "bold 9px sans-serif";
    ctx.fillStyle = "rgba(52, 41, 33, 0.78)";
    ctx.textAlign = "left";
    ctx.fillText("MAP", mx + 7, my + 10);

    // Full 3157x1697 U continuous valley map rectangle!
    const mapX = toMX(-757), mapY = toMY(520), mapW = (2400 - (-757)) * sc, mapH = (2217 - 520) * sc;
    ctx.fillStyle = "rgba(154, 182, 134, 0.56)";
    ctx.strokeStyle = "rgba(68, 52, 36, 0.48)";
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(mapX, mapY, mapW, mapH, 3); ctx.fill(); ctx.stroke();
    // Subtle road cross paths drawn inside the single continuous valley
    ctx.strokeStyle = "rgba(222, 194, 132, 0.85)";
    ctx.lineWidth = 4.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(toMX(-420), toMY(1390));
    ctx.lineTo(toMX(950), toMY(1350));
    ctx.lineTo(toMX(2120), toMY(1310));
    ctx.moveTo(toMX(1090), toMY(740));
    ctx.lineTo(toMX(1060), toMY(1980));
    ctx.stroke();
    // Small north-east ruin path accent
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(toMX(1360), toMY(740));
    ctx.lineTo(toMX(2040), toMY(780));
    ctx.stroke();
    // Subtle tiny zone hints
    ctx.font = "bold 8px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(52, 41, 33, 0.64)";
    ctx.fillText("N1", toMX(1090), toMY(640));
    ctx.fillText("S1", toMX(950), toMY(2040));
    ctx.fillText("A", toMX(-400), toMY(1240));
    ctx.fillText("F", toMX(950), toMY(1240));

    // East shrine / Boss marker
    const boss = state.enemies.find(e => e.type === "giant_slime");
    const shrineDone = Boolean(state.quests.find(q => q.id === "windmill")?.done);
    if (boss && !boss.dead) {
      ctx.fillStyle = "#d44b2c";
      ctx.beginPath(); ctx.arc(toMX(boss.x), toMY(boss.y), 3.4, 0, Math.PI * 2); ctx.fill();
    } else if (shrineDone) {
      ctx.fillStyle = "#2bb8a8";
      ctx.beginPath(); ctx.arc(toMX(1960), toMY(1316), 3.4, 0, Math.PI * 2); ctx.fill();
    }
    // Delivery quest '!' dot on courier
    const dq = state.quests.find(q => q.id === "delivery");
    const pObj = dq?.objectives?.find(o => o.key === "pickup");
    if (state.courier && dq && !dq.done && pObj && pObj.cur < 1) {
      ctx.fillStyle = "#f0bc2e";
      ctx.strokeStyle = "#4d2f0e";
      ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.arc(toMX(state.courier.x), toMY(state.courier.y), 2.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    // Current camera frame rectangle
    ctx.strokeStyle = "rgba(255, 250, 232, 0.78)";
    ctx.lineWidth = 1;
    ctx.strokeRect(toMX(state.cam.x - HALF_W), toMY(state.cam.y - HALF_H), VIEW_W * sc, VIEW_H * sc);
    // Live player dot (pulsing crimson-gold)
    const pr = 3.2 + Math.sin(state.combatClock * 5) * 0.6;
    ctx.fillStyle = "#c83c2a";
    ctx.strokeStyle = "#fff8e8";
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(toMX(state.player.x), toMY(state.player.y), pr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (state.started) { update(dt); draw(); }
    requestAnimationFrame(loop);
  }

  // Test & QA inspection hook (Astra §7 read-only metrics + anchor jump for screenshot suite)
  window.__MOSSVALE_TEST__ = {
    getMetrics() {
      const rect = canvas.getBoundingClientRect();
      return {
        viewU: { w: VIEW_W, h: VIEW_H },
        display: { ...display },
        canvasRect: { w: Math.round(rect.width), h: Math.round(rect.height), left: Math.round(rect.left), top: Math.round(rect.top) },
        cam: { x: Math.round(state.cam.x * 10) / 10, y: Math.round(state.cam.y * 10) / 10 },
        player: { x: Math.round(state.player.x * 10) / 10, y: Math.round(state.player.y * 10) / 10 },
        paused: state.paused,
        pauseReasons: [...state.pauseReasons],
        heroVariant: state.heroVariant,
        combatClock: Math.round(state.combatClock * 100) / 100,
        bladeAngle: Math.round(state.bladeAngle * 1000) / 1000,
      };
    },
    checkRoundtrip() {
      const rect = canvas.getBoundingClientRect();
      const pts = [
        [rect.left + rect.width * 0.5, rect.top + rect.height * 0.5],
        [rect.left + 10, rect.top + 10],
        [rect.right - 10, rect.top + 10],
        [rect.left + 10, rect.bottom - 10],
        [rect.right - 10, rect.bottom - 10],
      ];
      return Math.max(...pts.map(([sx, sy]) => {
        const w = screenToWorld(sx, sy);
        const s2 = worldToScreen(w.x, w.y);
        const w2 = screenToWorld(s2.x, s2.y);
        return Math.hypot(w2.x - w.x, w2.y - w.y);
      }));
    },
    goTo(x, y) {
      state.player.x = x; state.player.y = y; state.player.dest = null;
      state.cam = clampCam(x, y - 24);
      draw(); syncHud();
    },
    setPaused(flag) { setPaused(flag, "test", false); },
    getTileStats: () => terrainTiles?.getStats() || null,
    testTelegraphHit: (radius, dx, dy) => evaluateTelegraphHit(radius, dx, dy),
    getSaveSnapshot: (mode = "suspend") => serializeSave(mode),
    getFullStateSummary() {
      const p = state.player;
      const c = state.companion;
      return {
        rngState: state.rngState >>> 0,
        killSeq: state.killSeq || 0,
        downTimer: p.downTimer,
        cds: [...p.cds],
        openedChests: [...state.openedChests],
        cardsOwned: [...p.cardsOwned],
        player: {
          x: p.x, y: p.y, hp: p.hp, maxHp: p.maxHp, mp: p.mp, maxMp: p.maxMp,
          lv: p.lv, xp: p.xp, gold: p.gold, copper: p.copper, herbs: p.herbs, jelly: p.jelly, potions: p.potions,
          dodgeCd: p.dodgeCd, dodgeTimer: p.dodgeTimer, invuln: p.invuln, downTimer: p.downTimer,
          cds: [...p.cds], cardsOwned: [...p.cardsOwned], equippedCards: [...p.equippedCards],
        },
        companion: {
          joined: c.joined, x: c.x, y: c.y, attackCd: c.attackCd, healCd: c.healCd, manualHealCd: c.manualHealCd,
        },
        enemies: state.enemies.map(e => ({
          id: e.id, type: e.type, x: e.x, y: e.y, hp: e.hp, maxHp: e.maxHp,
          dead: e.dead, respawn: e.respawn, telegraph: e.telegraph, telegraphMax: e.telegraphMax,
          telegraphRadius: e.telegraphRadius, telegraphX: e.telegraphX, telegraphY: e.telegraphY,
          attackCd: e.attackCd, heavyCd: e.heavyCd, spawnGen: e.spawnGen, awardedGen: e.awardedGen,
        })),
        projectiles: state.projectiles.map(pr => ({ ...pr })),
        drops: state.drops.map(d => ({ ...d })),
        gatherNodes: state.gatherNodes.map(n => ({ id: n.id, active: n.active, respawn: n.respawn })),
        quests: state.quests.map(q => ({
          id: q.id, done: q.done, cur: q.cur,
          objectives: q.objectives ? q.objectives.map(o => ({ ...o })) : undefined,
        })),
      };
    },
  };

  window.addEventListener("pagehide", () => {
    if (state.started && !state.saveLoadBlocked) {
      saveGame(false, "suspend", { silent: true });
    }
  });

  // Boot!
  loadAll((prog) => {
    ui.loadFill.style.width = `${Math.round(8 + prog * 82)}%`;
  }).then((loaded) => {
    assets = loaded;
    if (USE_TERRACE) {
      ui.loadText.textContent = "風継ぎの段丘の水彩背景を展開しています…";
      paperPattern = ctx.createPattern(createPaperCanvas(), "repeat");
      fgCanopyCanvas = assets.terraceFgFoliage || null;
      fgLeafCanvas = null;
      initVisualCaches();
      initWorldEntities();
    } else {
      const terrainDensity = display.compact ? 1.25 : 1.5;
      ui.loadText.textContent = `高精細な水彩の地面（${terrainDensity}px/U）を紙に染めています…`;
      terrainCanvas = bakeTerrain(assets, terrainDensity);
      terrainTiles = window.TERRAIN_TILES.createManager(terrainCanvas, WORLD_W, WORLD_H, {
        density: terrainDensity,
        maxTiles: display.compact ? 16 : 20,
      });
      paperPattern = ctx.createPattern(createPaperCanvas(), "repeat");
      waterPattern = ctx.createPattern(assets.water, "repeat");
      bridgeDeckPattern = ctx.createPattern(assets.bridgeWood, "repeat");
      initVisualCaches();
      bridgeDeckPattern.setTransform(new DOMMatrix().scale(0.32, 0.32));
      riverMaskPath = buildRiverPath();
      initWorldEntities();
    }

    const loadRes = loadGame();
    let migratedFromLegacy = false;
    if (USE_TERRACE && loadRes.ok && isBlocked(state.player.x, state.player.y, 16)) {
      state.player.x = TW.SPAWN.x;
      state.player.y = TW.SPAWN.y;
      state.player.dest = null;
      if (!state.companion.joined) {
        state.companion.x = TW.MIEL_HOME.x;
        state.companion.y = TW.MIEL_HOME.y;
      } else {
        state.companion.x = TW.SPAWN.x - 54;
        state.companion.y = TW.SPAWN.y - 12;
      }
      migratedFromLegacy = true;
    }
    state.cam = clampCam(state.player.x, state.player.y - 24);
    ui.loadFill.style.width = "100%";
    addLog(loadRes.ok ? "システム: 前回の続きから再開しました。" : "システム: 風継ぎの段丘へようこそ。東の古石門や北尾根を巡ろう。");
    if (migratedFromLegacy) {
      toast("新マップ「風継ぎの段丘」へ移動しました！", "rare");
    }
    addLog("ミエル: 東の古石門のあたり、苔スライムが増えています。[F]で一緒に行きましょう！", "npc");
    syncHeroUi();
    syncHud();
    state.started = true;
    setTimeout(() => ui.veil.classList.add("fade"), 220);
    setTimeout(() => ui.veil.classList.add("hidden"), 660);
    if (!loadRes.ok && loadRes.reason !== "empty") {
      state.saveLoadBlocked = true;
      state.lastLoadError = loadRes.message || "保存データを読み込めませんでした。";
      showSaveErrorModal("保存データの読み込みエラー", state.lastLoadError, retryLoadFromModal);
    }
    requestAnimationFrame(loop);
  });
})();
