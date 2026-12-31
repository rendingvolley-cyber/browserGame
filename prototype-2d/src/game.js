// MOSSVALE 2.5D Watercolor + Y-Sorted Vertical Slice Game Loop
(function () {
  const { WORLD_W, WORLD_H, BRIDGE, PROPS, LANTERNS, riverCenterX, riverHalfW, loadAll, bakeTerrain, createPaperCanvas } = window.SCENE;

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
    questList: document.getElementById("hud-quest-list"),
    questCount: document.getElementById("hud-quest-count"),
    log: document.getElementById("hud-log"),
    logToggle: document.getElementById("btn-log-toggle"),
    logLabel: document.getElementById("log-toggle-label"),
    interact: document.getElementById("interact-pill"),
    atk: document.getElementById("stat-atk"),
    def: document.getElementById("stat-def"),
    copper: document.getElementById("stat-copper"),
    toasts: document.getElementById("toast-stack"),
    modal: document.getElementById("modal-backdrop"),
    modalTitle: document.getElementById("modal-title"),
    modalBody: document.getElementById("modal-body"),
    modalClose: document.getElementById("modal-close"),
    timeIcon: document.getElementById("time-icon"),
    timeLabel: document.getElementById("time-label"),
    btnTime: document.getElementById("btn-time"),
    btnWeather: document.getElementById("btn-weather"),
    btnBag: document.getElementById("btn-bag"),
    btnQuests: document.getElementById("btn-quests"),
    btnSound: document.getElementById("btn-sound"),
    btnPause: document.getElementById("btn-pause"),
  };

  let assets = null;
  let terrainCanvas = null;
  let paperPattern = null;
  let bridgeDeckPattern = null;
  let riverMaskPath = null;
  let viewW = 1280, viewH = 720, dpr = 1;

  const TIME_MODES = [
    { id: "day",  label: "朝昼", icon: "☀" },
    { id: "dusk", label: "夕暮", icon: "🌇" },
    { id: "night", label: "夜",  icon: "🌙" },
  ];

  const CARD_DEFS = {
    moss_slime: { id: "moss_slime", name: "苔スライムのカード", desc: "攻撃命中時 HP +4 回復・ATK +3", atk: 3, leech: 4 },
    dew_wisp:   { id: "dew_wisp",   name: "露ボタルのカード",   desc: "30%で周囲へ連鎖光弾・ATK +5", atk: 5, chain: true },
  };

  const state = {
    started: false,
    paused: false,
    timeIdx: 0,
    rain: false,
    clock: 0,
    hitstop: 0,
    shake: 0,
    bladeAngle: 0,
    logOpen: true,
    cam: { x: 960, y: 585 },
    player: {
      x: 696, y: 668, vx: 0, vy: 0,
      dir: "e", facing: "se", walkTime: 0, moving: false,
      lv: 1, xp: 0, nextXp: 90,
      hp: 128, maxHp: 128, mp: 60, maxMp: 60,
      baseAtk: 21, baseDef: 7, gold: 50,
      dodgeTimer: 0, dodgeCd: 0, dodgeDx: 1, dodgeDy: 0,
      invuln: 0, hurtFlash: 0, attackAnim: 0, attackAngle: 0,
      cds: [0, 0, 0, 0],
      dest: null,
      copper: 0, herbs: 0, jelly: 0,
      cardsOwned: [],
      equippedCard: null,
    },
    companion: {
      name: "ミエル", title: "ミエル・風の運び手", lv: 1,
      x: 626, y: 618, dir: "se", joined: false,
      attackCd: 0, healCd: 0, bob: 0,
    },
    enemies: [],
    drops: [],
    projectiles: [],
    slashes: [],
    particles: [],
    floats: [],
    ripples: [],
    motes: [],
    raindrops: [],
    gatherNodes: [],
    quests: [
      { id: "slime", title: "草原の苔払い", label: "苔スライム討伐", cur: 0, req: 3, done: false, rewardGold: 75, rewardXp: 80 },
      { id: "party", title: "川辺の露草と仲間集め", objectives: [
        { key: "pt", label: "冒険者をPTに誘う", cur: 0, req: 1 },
        { key: "herb", label: "川辺の露草を採取", cur: 0, req: 2 },
      ], done: false, rewardGold: 90, rewardXp: 85 },
    ],
    targetId: null,
    nearestInteract: null,
    lastSaveMsg: 0,
  };

  function getAtk() {
    const c = state.player.equippedCard ? CARD_DEFS[state.player.equippedCard] : null;
    return state.player.baseAtk + (c ? c.atk : 0);
  }
  function getDef() {
    return state.player.baseDef;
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
    const el = document.createElement("div");
    el.className = "toast " + kind;
    el.textContent = text;
    ui.toasts.appendChild(el);
    setTimeout(() => { el.style.opacity = "0"; el.style.transition = "opacity 0.35s"; }, 2200);
    setTimeout(() => el.remove(), 2600);
  }

  function initWorldEntities() {
    state.enemies = [
      spawnEnemy("moss_slime", 1148, 694),
      spawnEnemy("moss_slime", 1266, 616),
      spawnEnemy("moss_slime", 1364, 728),
      spawnEnemy("dew_wisp",   1436, 578),
      spawnEnemy("moss_slime", 1292, 834),
      spawnEnemy("dew_wisp",   1526, 772),
    ];
    state.gatherNodes = [
      { id: "h1", kind: "herb", name: "川辺の露草", x: 742, y: 748, active: true, respawn: 0 },
      { id: "h2", kind: "herb", name: "川辺の露草", x: 1094, y: 556, active: true, respawn: 0 },
      { id: "h3", kind: "herb", name: "川辺の露草", x: 1054, y: 786, active: true, respawn: 0 },
      { id: "o1", kind: "ore",  name: "銅鉱脈",     x: 1126, y: 516, active: true, respawn: 0 },
      { id: "o2", kind: "ore",  name: "銅鉱脈",     x: 1472, y: 632, active: true, respawn: 0 },
    ];
    state.motes = [];
    for (let i = 0; i < 42; i++) {
      state.motes.push({
        x: Math.random() * WORLD_W, y: Math.random() * WORLD_H,
        r: 1.5 + Math.random() * 2.4,
        vx: 14 + Math.random() * 22,
        vy: -4 + Math.random() * 12,
        phase: Math.random() * Math.PI * 2,
        leaf: Math.random() > 0.62,
      });
    }
    state.raindrops = [];
    for (let i = 0; i < 110; i++) {
      state.raindrops.push({ x: Math.random() * 1600, y: Math.random() * 900, spd: 520 + Math.random() * 260, len: 14 + Math.random() * 12 });
    }
  }

  function spawnEnemy(type, x, y) {
    const isWisp = type === "dew_wisp";
    return {
      id: "e_" + Math.random().toString(36).slice(2, 8),
      type,
      name: isWisp ? "露ボタル" : "苔スライム",
      lv: isWisp ? 2 : 1,
      x, y, homeX: x, homeY: y,
      hp: isWisp ? 76 : 62,
      maxHp: isWisp ? 76 : 62,
      atk: isWisp ? 11 : 8,
      xp: isWisp ? 36 : 26,
      gold: isWisp ? 16 : 10,
      radius: isWisp ? 20 : 22,
      hitFlash: 0, knockX: 0, knockY: 0,
      hop: Math.random() * Math.PI * 2,
      attackCd: 1.2 + Math.random(),
      dead: false, respawn: 0,
    };
  }

  // Build river clip path once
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
    return x >= BRIDGE.xLeft - 4 && x <= BRIDGE.xRight + 4 && y >= BRIDGE.yTop + 20 && y <= BRIDGE.yBottom - 16;
  }

  function isBlocked(x, y, radius = 16) {
    if (x < 90 || x > WORLD_W - 90 || y < 120 || y > WORLD_H - 90) return true;
    // River blocks everywhere except strictly on the wooden bridge deck!
    if (!onBridge(x, y)) {
      const rc = riverCenterX(y), rw = riverHalfW(y);
      if (Math.abs(x - rc) < rw + radius * 0.55) return true;
    }
    // Bridge railings keep player safely inside deck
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

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
  }
  window.addEventListener("resize", resize);
  resize();

  // Input state
  const keys = new Set();
  const mouse = { x: viewW * 0.5, y: viewH * 0.5 };
  window.addEventListener("keydown", (e) => {
    window.AUDIO.unlock();
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
    if (e.code === "Escape" && !e.repeat) {
      if (!ui.modal.classList.contains("hidden")) closeModal();
      else togglePause();
      return;
    }
    if (e.code === "KeyB" && !e.repeat) { openBagModal(); return; }
    if (e.code === "KeyQ" && !e.repeat) { openQuestModal(); return; }
    if (e.code === "KeyM" && !e.repeat) { toggleMute(); return; }
    if (state.paused || !ui.modal.classList.contains("hidden")) return;
    if (e.code === "KeyF" && !e.repeat) { triggerInteract(); return; }
    if (e.code === "Digit1" && !e.repeat) { useSkill(0); return; }
    if (e.code === "Digit2" && !e.repeat) { useSkill(1); return; }
    if (e.code === "Digit3" && !e.repeat) { useSkill(2); return; }
    if (e.code === "Digit4" && !e.repeat) { useSkill(3); return; }
    if (e.code === "Space" && !e.repeat) { triggerDodge(); return; }
    keys.add(e.code);
    state.player.dest = null;
  });
  window.addEventListener("keyup", (e) => keys.delete(e.code));

  canvas.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX; mouse.y = e.clientY;
  });
  canvas.addEventListener("mousedown", (e) => {
    window.AUDIO.unlock();
    if (state.paused || !ui.modal.classList.contains("hidden")) return;
    const wx = state.cam.x - viewW / 2 + e.clientX;
    const wy = state.cam.y - viewH / 2 + e.clientY;
    if (e.button === 2) { useSkill(1, wx, wy); return; }
    // If clicking an enemy, target & attack!
    const clickedEnemy = state.enemies.find(en => !en.dead && Math.hypot(en.x - wx, en.y - 20 - wy) < 42);
    if (clickedEnemy) {
      state.targetId = clickedEnemy.id;
      const dist = Math.hypot(clickedEnemy.x - state.player.x, clickedEnemy.y - state.player.y);
      if (dist < 108) useSkill(0, clickedEnemy.x, clickedEnemy.y);
      else useSkill(2, clickedEnemy.x, clickedEnemy.y);
      return;
    }
    // Otherwise smooth click-to-move
    state.player.dest = { x: wx, y: wy };
    spawnRipple(wx, wy, "#f7ebd0", 22);
  });
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());

  // Toolbar & HUD bindings
  ui.btnTime.onclick = () => {
    window.AUDIO.unlock(); window.AUDIO.play("ui");
    state.timeIdx = (state.timeIdx + 1) % TIME_MODES.length;
    const m = TIME_MODES[state.timeIdx];
    ui.timeIcon.textContent = m.icon;
    ui.timeLabel.textContent = m.label;
    addLog(`空の色が「${m.label}」に変わりました。`);
  };
  ui.btnWeather.onclick = () => {
    window.AUDIO.unlock(); window.AUDIO.play("ui");
    state.rain = !state.rain;
    ui.btnWeather.classList.toggle("active", state.rain);
    window.AUDIO.setRain(state.rain);
    addLog(state.rain ? "優しい小雨が降り始めました。" : "雨があがり、陽が差し込みました。");
  };
  ui.btnBag.onclick = () => openBagModal();
  ui.btnQuests.onclick = () => openQuestModal();
  ui.btnSound.onclick = () => toggleMute();
  ui.btnPause.onclick = () => togglePause();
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
      const s = btn.dataset.slot;
      if (s === "dodge") triggerDodge();
      else useSkill(Number(s));
    };
  });

  function toggleMute() {
    window.AUDIO.unlock();
    window.AUDIO.setMuted(!window.AUDIO.muted);
    ui.btnSound.textContent = window.AUDIO.muted ? "🔇" : "🔊";
  }

  function togglePause() {
    state.paused = !state.paused;
    ui.btnPause.classList.toggle("active", state.paused);
    if (state.paused) {
      ui.modalTitle.textContent = "一時停止・操作ガイド";
      ui.modalBody.innerHTML = `
        <p><strong>2.5D水彩 + Yソート試作（R14の3D比較用）</strong></p>
        <p style="margin-top:8px;">既存の Muse 手描きWebP資産（小屋・風車・木々・草花・岩崖・キャラ歩行スプライト）を3D箱に貼らず、<strong>そのまま2D絵画レイヤーとYソート</strong>で組んだ試作です。</p>
        <ul style="margin:10px 0 0 18px;">
          <li>移動：<strong>WASD / 矢印キー / 地面クリック</strong></li>
          <li>攻撃：<strong>1 斬撃</strong> / <strong>2 回転薙ぎ</strong> / <strong>3 光矢</strong> / <strong>4 祈りの灯</strong>（または左/右クリック）</li>
          <li>回避：<strong>Space</strong>（短時間無敵＋ステップ）</li>
          <li>調べる・採取・仲間に誘う：<strong>F</strong></li>
          <li>時間帯（朝昼/夕暮/夜）・小雨：右上のボタン</li>
          <li>持ち物・精霊カード装着：<strong>B</strong></li>
        </ul>
      `;
      ui.modal.classList.remove("hidden");
    } else {
      closeModal();
    }
  }

  function closeModal() {
    ui.modal.classList.add("hidden");
    if (state.paused) {
      state.paused = false;
      ui.btnPause.classList.remove("active");
    }
  }

  function openBagModal() {
    window.AUDIO.unlock(); window.AUDIO.play("ui");
    ui.modalTitle.textContent = "持ち物・精霊カード";
    const cardsHtml = state.player.cardsOwned.length === 0
      ? `<p style="color:#847262;">まだカードを持っていません。橋の東のスライムや露ボタルを浄化するとドロップすることがあります。</p>`
      : `<div class="bag-grid">${state.player.cardsOwned.map(cid => {
          const d = CARD_DEFS[cid];
          const eq = state.player.equippedCard === cid;
          return `<div class="bag-card rare">
            <strong>🃏 ${d.name}</strong>
            <p>${d.desc}</p>
            <button class="mini-btn ${eq ? "off" : ""}" data-equip="${cid}">${eq ? "装着中（外す）" : "装着する"}</button>
          </div>`;
        }).join("")}</div>`;
    ui.modalBody.innerHTML = `
      <p><strong>素材</strong>：銅鉱石 <strong>${state.player.copper}</strong> ／ 川辺の露草 <strong>${state.player.herbs}</strong> ／ 苔ゼリー <strong>${state.player.jelly}</strong></p>
      <hr style="margin:10px 0;border:none;border-top:1px dashed rgba(52,41,33,.3);" />
      <p><strong>精霊カード</strong></p>
      ${cardsHtml}
    `;
    ui.modalBody.querySelectorAll("[data-equip]").forEach(btn => {
      btn.onclick = () => {
        const cid = btn.dataset.equip;
        state.player.equippedCard = state.player.equippedCard === cid ? null : cid;
        window.AUDIO.play("ui");
        toast(state.player.equippedCard ? `🃏 ${CARD_DEFS[cid].name}を装着しました！` : "カードを外しました");
        openBagModal();
        syncHud();
      };
    });
    ui.modal.classList.remove("hidden");
  }

  function openQuestModal() {
    window.AUDIO.unlock(); window.AUDIO.play("ui");
    ui.modalTitle.textContent = "進行中の依頼";
    ui.modalBody.innerHTML = state.quests.map(q => {
      const lines = q.objectives
        ? q.objectives.map(o => `<div>${o.label}：<strong>${o.cur}/${o.req}</strong></div>`).join("")
        : `<div>${q.label}：<strong>${q.cur}/${q.req}</strong></div>`;
      return `<div class="bag-card" style="margin-bottom:8px;">
        <strong>${q.done ? "✅ " : ""}${q.title}</strong>
        <p>${lines}</p>
        <p>報酬：${q.rewardGold} G ／ 経験値 ${q.rewardXp}</p>
      </div>`;
    }).join("");
    ui.modal.classList.remove("hidden");
  }

  // Gameplay actions
  function getAimAngle(wx, wy) {
    if (wx != null && wy != null) return Math.atan2(wy - (state.player.y - 24), wx - state.player.x);
    const near = state.enemies.filter(e => !e.dead).sort((a, b) => Math.hypot(a.x - state.player.x, a.y - state.player.y) - Math.hypot(b.x - state.player.x, b.y - state.player.y))[0];
    if (near && Math.hypot(near.x - state.player.x, near.y - state.player.y) < 360) {
      return Math.atan2(near.y - state.player.y, near.x - state.player.x);
    }
    const map = { e: 0, w: Math.PI, n: -Math.PI / 2, s: Math.PI / 2 };
    return map[state.player.dir] ?? 0;
  }

  function useSkill(slot, wx, wy) {
    const p = state.player;
    if (p.cds[slot] > 0) return;
    if (slot === 0) {
      // 斬撃
      p.cds[0] = 0.34;
      const ang = getAimAngle(wx, wy);
      p.attackAnim = 0.22;
      p.attackAngle = ang;
      updateFacingFromVec(Math.cos(ang), Math.sin(ang));
      window.AUDIO.play("swing");
      state.slashes.push({ x: p.x, y: p.y - 22, ang, r: 84, arc: 1.55, t: 0, maxT: 0.22, color: "#fff6d8" });
      for (const e of state.enemies) {
        if (e.dead) continue;
        const dx = e.x - p.x, dy = e.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= 98 + e.radius) {
          const diff = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - ang), Math.cos(Math.atan2(dy, dx) - ang)));
          if (diff < 1.15 || dist < 44) damageEnemy(e, Math.round(getAtk() * (0.95 + Math.random() * 0.2)), "#3b2f26");
        }
      }
    } else if (slot === 1) {
      // 回転薙ぎ
      if (p.mp < 12) { toast("MPが足りません"); return; }
      p.mp -= 12; p.cds[1] = 2.5;
      p.attackAnim = 0.3;
      window.AUDIO.play("swing");
      state.slashes.push({ x: p.x, y: p.y - 22, ang: 0, r: 112, arc: Math.PI * 2, t: 0, maxT: 0.3, color: "#d6f2c8" });
      state.shake = Math.max(state.shake, 5);
      for (const e of state.enemies) {
        if (e.dead) continue;
        if (Math.hypot(e.x - p.x, e.y - p.y) <= 122 + e.radius) {
          damageEnemy(e, Math.round(getAtk() * 1.55), "#3b7840", true);
        }
      }
    } else if (slot === 2) {
      // 光矢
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
      // 祈りの灯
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

  function triggerDodge() {
    const p = state.player;
    if (p.dodgeCd > 0) return;
    p.dodgeCd = 1.05;
    p.dodgeTimer = 0.2;
    p.invuln = 0.28;
    const dx = Number(keys.has("KeyD") || keys.has("ArrowRight")) - Number(keys.has("KeyA") || keys.has("ArrowLeft"));
    const dy = Number(keys.has("KeyS") || keys.has("ArrowDown")) - Number(keys.has("KeyW") || keys.has("ArrowUp"));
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

  function damageEnemy(e, dmg, color = "#3b2f26", heavy = false) {
    if (e.dead) return;
    const crit = Math.random() < 0.16;
    const total = Math.round(dmg * (crit ? 1.55 : 1));
    e.hp -= total;
    e.hitFlash = 0.16;
    state.targetId = e.id;
    const ang = Math.atan2(e.y - state.player.y, e.x - state.player.x);
    e.knockX = Math.cos(ang) * (heavy ? 180 : 110);
    e.knockY = Math.sin(ang) * (heavy ? 180 : 110);

    addFloat(e.x + (Math.random() - 0.5) * 16, e.y - 48, crit ? `${total}!` : String(total), crit ? "#c47412" : color, crit ? 18 : 14);
    state.hitstop = Math.max(state.hitstop, heavy || crit ? 0.045 : 0.025);
    state.shake = Math.max(state.shake, heavy || crit ? 4.5 : 2);
    window.AUDIO.play("hit");

    for (let i = 0; i < (crit ? 10 : 6); i++) {
      const a = Math.random() * Math.PI * 2;
      state.particles.push({
        x: e.x, y: e.y - 22,
        vx: Math.cos(a) * (60 + Math.random() * 90),
        vy: Math.sin(a) * 50 - 30 - Math.random() * 50,
        life: 0.42, maxLife: 0.42,
        color: e.type === "dew_wisp" ? "#9de0eb" : "#b8e08d", r: 3.5 + Math.random() * 2.5,
      });
    }

    // Card proc effects!
    const card = state.player.equippedCard ? CARD_DEFS[state.player.equippedCard] : null;
    if (card?.leech) {
      state.player.hp = Math.min(state.player.maxHp, state.player.hp + card.leech);
    }
    if (card?.chain && Math.random() < 0.30) {
      const other = state.enemies.find(o => !o.dead && o.id !== e.id && Math.hypot(o.x - e.x, o.y - e.y) < 170);
      if (other) {
        state.slashes.push({ x: e.x, y: e.y - 24, tx: other.x, ty: other.y - 24, beam: true, t: 0, maxT: 0.2, color: "#9ee2f5" });
        other.hp -= Math.round(total * 0.5);
        addFloat(other.x, other.y - 52, `${Math.round(total * 0.5)}`, "#3a89b8", 13);
        if (other.hp <= 0) defeatEnemy(other);
      }
    }

    if (e.hp <= 0) defeatEnemy(e);
  }

  function defeatEnemy(e) {
    if (e.dead) return;
    e.dead = true;
    e.respawn = 12;
    window.AUDIO.play("purify");
    addFloat(e.x, e.y - 60, "浄化!", "#4d8a3c", 15);
    for (let i = 0; i < 18; i++) {
      const a = Math.random() * Math.PI * 2;
      state.particles.push({
        x: e.x, y: e.y - 18,
        vx: Math.cos(a) * (40 + Math.random() * 110),
        vy: Math.sin(a) * 50 - 50 - Math.random() * 60,
        life: 0.65, maxLife: 0.65,
        color: i % 2 === 0 ? "#fff5d2" : e.type === "dew_wisp" ? "#8ad6ed" : "#9bd474",
        r: 3 + Math.random() * 3.5,
      });
    }
    gainXp(e.xp);
    state.player.gold += e.gold;

    // Drops (light pillars!)
    if (Math.random() < 0.85) {
      state.drops.push({ x: e.x + (Math.random() - 0.5) * 28, y: e.y + (Math.random() - 0.5) * 14, kind: "jelly", name: "苔ゼリー", rare: false, bob: Math.random() * 6 });
    }
    const cardKey = e.type === "dew_wisp" ? "dew_wisp" : "moss_slime";
    if (!state.player.cardsOwned.includes(cardKey) && Math.random() < 0.42) {
      state.drops.push({ x: e.x + (Math.random() - 0.5) * 32, y: e.y + 8, kind: "card", cardId: cardKey, name: CARD_DEFS[cardKey].name, rare: true, bob: 0 });
      window.AUDIO.play("rare");
      toast(`✨ ${CARD_DEFS[cardKey].name} が輝いている！`, "rare");
    }

    // Quest progress
    if (e.type === "moss_slime") {
      const q = state.quests.find(x => x.id === "slime");
      if (q && !q.done) {
        q.cur = Math.min(q.req, q.cur + 1);
        if (q.cur >= q.req) completeQuest(q);
      }
    }
    syncHud();
  }

  function gainXp(n) {
    const p = state.player;
    p.xp += n;
    while (p.xp >= p.nextXp) {
      p.xp -= p.nextXp;
      p.lv++;
      p.nextXp = Math.round(p.nextXp * 1.38);
      p.maxHp += 22; p.hp = p.maxHp;
      p.maxMp += 10; p.mp = p.maxMp;
      p.baseAtk += 4; p.baseDef += 2;
      window.AUDIO.play("levelup");
      toast(`🎉 レベル ${p.lv} に上がった！`);
      addLog(`レベルアップ！ Lv.${p.lv} になりました（ATK+4, DEF+2）。`, "quest");
    }
  }

  function completeQuest(q) {
    q.done = true;
    state.player.gold += q.rewardGold;
    gainXp(q.rewardXp);
    toast(`📜 依頼達成「${q.title}」 +${q.rewardGold} G`);
    addLog(`依頼「${q.title}」を達成！ ${q.rewardGold} G と経験値 ${q.rewardXp} を獲得。`, "quest");
  }

  function triggerInteract() {
    const inter = state.nearestInteract;
    if (!inter) return;
    if (inter.type === "npc") {
      if (!state.companion.joined) {
        state.companion.joined = true;
        window.AUDIO.play("heal");
        addLog("ミエル：一緒に風見の水路を見回りに行きましょう！回復は任せてください。", "npc");
        toast("🤝 ミエルがパーティに加わった！");
        const q = state.quests.find(x => x.id === "party");
        if (q && !q.done) {
          const obj = q.objectives.find(o => o.key === "pt");
          obj.cur = 1;
          if (q.objectives.every(o => o.cur >= o.req)) completeQuest(q);
        }
      } else {
        window.AUDIO.play("ui");
        addLog("ミエル：風車の羽根が気持ちよく回ってますね。橋の向こうも気を付けて！", "npc");
        toast("ミエル：回復しておきますね！");
        state.player.hp = Math.min(state.player.maxHp, state.player.hp + 40);
      }
      syncHud();
    } else if (inter.type === "node") {
      const n = inter.ref;
      n.active = false;
      n.respawn = 18;
      window.AUDIO.play("pickup");
      if (n.kind === "herb") {
        state.player.herbs++;
        addFloat(n.x, n.y - 36, "川辺の露草 +1", "#3f7d2f", 13);
        addLog("川辺の露草を採取しました。", "loot");
        const q = state.quests.find(x => x.id === "party");
        if (q && !q.done) {
          const obj = q.objectives.find(o => o.key === "herb");
          obj.cur = Math.min(obj.req, obj.cur + 1);
          if (q.objectives.every(o => o.cur >= o.req)) completeQuest(q);
        }
      } else {
        state.player.copper++;
        addFloat(n.x, n.y - 36, "銅鉱石 +1", "#995c22", 13);
        addLog("銅鉱石を採掘しました。", "loot");
      }
      syncHud();
    } else if (inter.type === "drop") {
      pickupDrop(inter.ref);
    }
  }

  function pickupDrop(d) {
    const idx = state.drops.indexOf(d);
    if (idx < 0) return;
    state.drops.splice(idx, 1);
    window.AUDIO.play(d.rare ? "rare" : "pickup");
    if (d.kind === "card") {
      if (!state.player.cardsOwned.includes(d.cardId)) state.player.cardsOwned.push(d.cardId);
      addLog(`精霊カード「${d.name}」を手に入れた！ [B] で装着できます。`, "rare");
      toast(`🃏 ${d.name} 入手！`, "rare");
    } else {
      state.player.jelly++;
      addLog(`${d.name} を拾いました。`, "loot");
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

  function update(dt) {
    state.clock += dt;
    state.bladeAngle += dt * 0.48; // Steady cozy valley breeze

    if (state.paused) return;
    if (state.hitstop > 0) { state.hitstop -= dt; return; }
    state.shake = Math.max(0, state.shake - dt * 22);

    const p = state.player;
    p.mp = Math.min(p.maxMp, p.mp + dt * 3.8);
    p.invuln = Math.max(0, p.invuln - dt);
    p.hurtFlash = Math.max(0, p.hurtFlash - dt);
    p.dodgeCd = Math.max(0, p.dodgeCd - dt);
    p.attackAnim = Math.max(0, p.attackAnim - dt);
    for (let i = 0; i < 4; i++) p.cds[i] = Math.max(0, p.cds[i] - dt);

    // Player movement
    let mx = Number(keys.has("KeyD") || keys.has("ArrowRight")) - Number(keys.has("KeyA") || keys.has("ArrowLeft"));
    let my = Number(keys.has("KeyS") || keys.has("ArrowDown")) - Number(keys.has("KeyW") || keys.has("ArrowUp"));
    if (p.dodgeTimer > 0) {
      p.dodgeTimer -= dt;
      const nx = p.x + p.dodgeDx * 440 * dt;
      const ny = p.y + p.dodgeDy * 440 * dt;
      if (!isBlocked(nx, p.y)) p.x = nx;
      if (!isBlocked(p.x, ny)) p.y = ny;
      p.moving = true;
    } else if (mx || my) {
      const l = Math.hypot(mx, my); mx /= l; my /= l;
      const spd = 215;
      const nx = p.x + mx * spd * dt, ny = p.y + my * spd * dt;
      if (!isBlocked(nx, p.y)) p.x = nx;
      if (!isBlocked(p.x, ny)) p.y = ny;
      updateFacingFromVec(mx, my);
      p.moving = true;
      p.walkTime += dt * 7.5;
    } else if (p.dest) {
      const dx = p.dest.x - p.x, dy = p.dest.y - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 10) { p.dest = null; p.moving = false; }
      else {
        const ux = dx / dist, uy = dy / dist;
        const spd = 205;
        const nx = p.x + ux * spd * dt, ny = p.y + uy * spd * dt;
        const bx = isBlocked(nx, p.y), by = isBlocked(p.x, ny);
        if (!bx) p.x = nx;
        if (!by) p.y = ny;
        if (bx && by) p.dest = null;
        updateFacingFromVec(ux, uy);
        p.moving = true;
        p.walkTime += dt * 7.2;
      }
    } else {
      p.moving = false;
    }

    // Gentle camera tracking clamped to world bounds
    const desiredX = Math.max(viewW / 2, Math.min(WORLD_W - viewW / 2, p.x + 80));
    const desiredY = Math.max(viewH / 2, Math.min(WORLD_H - viewH / 2, p.y - 36));
    state.cam.x += (desiredX - state.cam.x) * Math.min(1, dt * 6);
    state.cam.y += (desiredY - state.cam.y) * Math.min(1, dt * 6);

    // Auto-pickup nearby drops!
    for (let i = state.drops.length - 1; i >= 0; i--) {
      const d = state.drops[i];
      d.bob += dt * 3;
      if (Math.hypot(d.x - p.x, d.y - p.y) < 38) pickupDrop(d);
    }

    // Companion AI
    const c = state.companion;
    c.bob += dt * 2.4;
    if (c.joined) {
      const dx = p.x - 62 - c.x, dy = p.y + 8 - c.y;
      const d = Math.hypot(dx, dy);
      if (d > 26) {
        const spd = Math.min(200, d * 2.2);
        const nx = c.x + (dx / d) * spd * dt, ny = c.y + (dy / d) * spd * dt;
        if (!isBlocked(nx, c.y, 12)) c.x = nx;
        if (!isBlocked(c.x, ny, 12)) c.y = ny;
        c.dir = dx >= 0 ? (dy > 16 ? "se" : "ne") : (dy > 16 ? "sw" : "nw");
      }
      c.attackCd -= dt;
      c.healCd -= dt;
      if (c.healCd <= 0 && p.hp < p.maxHp * 0.65) {
        c.healCd = 9;
        const h = Math.round(p.maxHp * 0.22);
        p.hp = Math.min(p.maxHp, p.hp + h);
        addFloat(p.x, p.y - 60, `+${h}`, "#4a9c46", 13);
        spawnRipple(p.x, p.y - 6, "#86d47a", 50);
        addLog("ミエル：大丈夫ですか？少し癒やしておきますね！", "npc");
      }
      if (c.attackCd <= 0) {
        const near = state.enemies.find(e => !e.dead && Math.hypot(e.x - c.x, e.y - c.y) < 230);
        if (near) {
          c.attackCd = 2.1;
          const a = Math.atan2(near.y - c.y, near.x - c.x);
          state.projectiles.push({ x: c.x, y: c.y - 26, vx: Math.cos(a) * 340, vy: Math.sin(a) * 340, dmg: 12, life: 0.9, fromPlayer: true, color: "#9ee295" });
        }
      }
    }

    // Enemies AI
    for (const e of state.enemies) {
      if (e.dead) {
        e.respawn -= dt;
        if (e.respawn <= 0) {
          e.dead = false; e.hp = e.maxHp;
          e.x = e.homeX; e.y = e.homeY;
        }
        continue;
      }
      e.hop += dt * (e.type === "dew_wisp" ? 3.2 : 4.2);
      e.hitFlash = Math.max(0, e.hitFlash - dt);
      e.knockX *= Math.pow(0.001, dt);
      e.knockY *= Math.pow(0.001, dt);
      e.x += e.knockX * dt; e.y += e.knockY * dt;

      const d = Math.hypot(p.x - e.x, p.y - e.y);
      if (d < 290 && d > 38) {
        const spd = e.type === "dew_wisp" ? 56 : 64;
        const nx = e.x + ((p.x - e.x) / d) * spd * dt;
        const ny = e.y + ((p.y - e.y) / d) * spd * dt;
        if (!isBlocked(nx, e.y, 14)) e.x = nx;
        if (!isBlocked(e.x, ny, 14)) e.y = ny;
      } else if (d <= 44 && p.invuln <= 0 && e.attackCd <= 0) {
        e.attackCd = 1.45;
        const dmg = Math.max(2, e.atk - Math.round(getDef() * 0.4));
        p.hp = Math.max(1, p.hp - dmg);
        p.invuln = 0.5;
        p.hurtFlash = 0.2;
        window.AUDIO.play("hurt");
        addFloat(p.x, p.y - 62, `-${dmg}`, "#b83b2a", 15);
      }
      e.attackCd = Math.max(0, e.attackCd - dt);
    }

    // Gathering respawn
    for (const n of state.gatherNodes) {
      if (!n.active) {
        n.respawn -= dt;
        if (n.respawn <= 0) n.active = true;
      }
    }

    // Projectiles
    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const pr = state.projectiles[i];
      pr.x += pr.vx * dt; pr.y += pr.vy * dt; pr.life -= dt;
      if (pr.fromPlayer) {
        const hit = state.enemies.find(e => !e.dead && Math.hypot(e.x - pr.x, e.y - 22 - pr.y) < e.radius + 14);
        if (hit) {
          damageEnemy(hit, pr.dmg, "#c98b18");
          state.projectiles.splice(i, 1);
          continue;
        }
      }
      if (pr.life <= 0) state.projectiles.splice(i, 1);
    }

    // VFX updates
    for (let i = state.slashes.length - 1; i >= 0; i--) {
      state.slashes[i].t += dt;
      if (state.slashes[i].t >= state.slashes[i].maxT) state.slashes.splice(i, 1);
    }
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 120 * dt; pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.floats.length - 1; i >= 0; i--) {
      state.floats[i].y -= 34 * dt; state.floats[i].life -= dt;
      if (state.floats[i].life <= 0) state.floats.splice(i, 1);
    }
    for (let i = state.ripples.length - 1; i >= 0; i--) {
      const r = state.ripples[i];
      r.life -= dt; r.r = r.maxR * (1 - r.life / r.maxLife);
      if (r.life <= 0) state.ripples.splice(i, 1);
    }

    // Wind-blown pollen & leaf motes (consistent with windmill breeze left→right!)
    for (const m of state.motes) {
      m.x += m.vx * dt;
      m.y += (m.vy + Math.sin(state.clock * 1.8 + m.phase) * 14) * dt;
      if (m.x > WORLD_W) m.x -= WORLD_W;
      if (m.y < 0) m.y += WORLD_H;
      if (m.y > WORLD_H) m.y -= WORLD_H;
    }

    // Rain
    if (state.rain) {
      for (const r of state.raindrops) {
        r.x -= r.spd * 0.22 * dt;
        r.y += r.spd * dt;
        if (r.y > viewH + 20) { r.y = -20; r.x = Math.random() * (viewW + 240); }
      }
      if (Math.random() < 0.35) {
        spawnRipple(state.cam.x + (Math.random() - 0.5) * viewW, state.cam.y + (Math.random() - 0.5) * viewH, "rgba(235,244,242,0.5)", 14);
      }
    }

    // Contextual interact prompt
    let best = null, bestD = 88;
    if (Math.hypot(c.x - p.x, c.y - p.y) < bestD) {
      best = { type: "npc", label: c.joined ? `[F] ${c.name}に回復してもらう` : `[F] ${c.name}をPTに誘う`, ref: c };
      bestD = Math.hypot(c.x - p.x, c.y - p.y);
    }
    for (const n of state.gatherNodes) {
      if (!n.active) continue;
      const d = Math.hypot(n.x - p.x, n.y - p.y);
      if (d < bestD) {
        best = { type: "node", label: `[F] ${n.name}を${n.kind === "herb" ? "採取" : "採掘"}する`, ref: n };
        bestD = d;
      }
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

    // Cooldown overlays
    for (let i = 0; i < 4; i++) {
      const el = document.getElementById(`slot-cd-${i}`);
      const cd = p.cds[i];
      el.classList.toggle("active", cd > 0.05);
      el.textContent = cd > 0.05 ? cd.toFixed(1) : "";
    }
    const dg = document.getElementById("slot-cd-dodge");
    dg.classList.toggle("active", p.dodgeCd > 0.05);
    dg.textContent = p.dodgeCd > 0.05 ? p.dodgeCd.toFixed(1) : "";

    // Interact pill
    if (state.nearestInteract) {
      ui.interact.classList.remove("hidden");
      ui.interact.textContent = state.nearestInteract.label;
    } else {
      ui.interact.classList.add("hidden");
    }

    // Top-center Target nameplate
    const tEnemy = state.enemies.find(e => e.id === state.targetId && !e.dead);
    if (tEnemy) {
      ui.target.classList.remove("hidden");
      ui.targetName.textContent = tEnemy.name;
      ui.targetLv.textContent = `Lv.${tEnemy.lv}`;
      ui.targetHpWrap.classList.remove("hidden");
      ui.targetHpFill.style.width = `${Math.max(0, (tEnemy.hp / tEnemy.maxHp) * 100)}%`;
    } else if (Math.hypot(state.companion.x - p.x, state.companion.y - p.y) < 280) {
      ui.target.classList.remove("hidden");
      ui.targetName.textContent = state.companion.title;
      ui.targetLv.textContent = `Lv.${state.companion.lv}`;
      ui.targetHpWrap.classList.add("hidden");
    } else {
      ui.target.classList.add("hidden");
    }

    // Active quests list
    const active = state.quests.filter(q => !q.done);
    ui.questCount.textContent = `${active.length}件`;
    ui.questList.innerHTML = active.map(q => {
      const rows = q.objectives
        ? q.objectives.map(o => `<div class="quest-row ${o.cur >= o.req ? "done" : ""}"><span>${o.label}</span><span>${o.cur}/${o.req}</span></div>`).join("")
        : `<div class="quest-row ${q.cur >= q.req ? "done" : ""}"><span>${q.label}</span><span>${q.cur}/${q.req}</span></div>`;
      return `<div class="quest-item"><div class="quest-title">${q.title}</div>${rows}</div>`;
    }).join("") || `<div class="quest-row done"><span>すべての依頼を達成！</span><span>✓</span></div>`;
  }

  // Rendering helpers
  function drawAnimatedRiver() {
    ctx.save();
    ctx.clip(riverMaskPath);
    // Soft scrolling Muse watercolor water!
    const wPat = ctx.createPattern(assets.water, "repeat");
    const driftY = (state.clock * 28) % 256;
    const driftX = Math.sin(state.clock * 0.45) * 14;
    wPat.setTransform(new DOMMatrix().translate(driftX, driftY).scale(0.62, 0.62));
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = wPat;
    ctx.fillRect(680, 0, 440, WORLD_H);

    // Second counter-drifting translucent caustic layer for shimmering brook feel!
    wPat.setTransform(new DOMMatrix().translate(-driftX * 0.6 + 80, driftY * 1.35 + 90).scale(0.45, 0.45));
    ctx.globalAlpha = 0.32;
    ctx.fillStyle = wPat;
    ctx.fillRect(680, 0, 440, WORLD_H);

    // Soft organic undulating watercolor bank highlights (replaces dashed lane lines!)
    ctx.globalAlpha = 0.34;
    ctx.strokeStyle = "#f2f3df";
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    for (const side of [-1, 1]) {
      ctx.beginPath();
      for (let y = 0; y <= WORLD_H; y += 18) {
        const wave = Math.sin(y * 0.045 + state.clock * 1.9 + side) * 3.5;
        const x = riverCenterX(y) + side * (riverHalfW(y) - 9) + wave;
        if (y === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    // Delicate drifting shimmer arcs on the river surface
    ctx.strokeStyle = "rgba(248, 250, 232, 0.38)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      const yy = ((i * 84 + state.clock * 30) % (WORLD_H + 60)) - 30;
      const xx = riverCenterX(yy) + Math.sin(i * 2.3 + state.clock * 0.6) * (riverHalfW(yy) * 0.45);
      ctx.beginPath();
      ctx.arc(xx, yy, 12 + (i % 3) * 5, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }

    // Cool soft shadow cast beneath the wooden bridge onto water
    ctx.fillStyle = "rgba(38, 52, 68, 0.34)";
    ctx.fillRect(BRIDGE.xLeft - 10, BRIDGE.yBottom - 6, BRIDGE.xRight - BRIDGE.xLeft + 20, 32);
    ctx.restore();
  }

  function drawBridgeUnderAndDeck() {
    const bw = BRIDGE.xRight - BRIDGE.xLeft;
    const bh = BRIDGE.yBottom - BRIDGE.yTop;

    // Timber pilings dipping into rippling water (with foam rings on ALL pilings!)
    ctx.save();
    for (const px of [BRIDGE.xLeft + 54, BRIDGE.xLeft + bw * 0.5, BRIDGE.xRight - 54]) {
      ctx.fillStyle = "#5b412f";
      ctx.strokeStyle = "#36271c";
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(px - 8, BRIDGE.yBottom - 6, 16, 30, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(232, 206, 164, 0.20)";
      ctx.fillRect(px - 6, BRIDGE.yBottom - 4, 4, 24);
      // Soft foam ring around every piling
      ctx.strokeStyle = "rgba(246, 248, 236, 0.62)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(px, BRIDGE.yBottom + 21, 14 + Math.sin(state.clock * 2.4 + px * 0.05) * 2.2, 4.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Bridge deck painted from real Muse mossy weathered wood planks!
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(BRIDGE.xLeft - 4, BRIDGE.yTop, bw + 8, bh, 6);
    ctx.clip();
    ctx.fillStyle = bridgeDeckPattern;
    ctx.fillRect(BRIDGE.xLeft - 4, BRIDGE.yTop, bw + 8, bh);
    // Warm sunlit highlight on top half + painterly soft shading near ends
    const gr = ctx.createLinearGradient(0, BRIDGE.yTop, 0, BRIDGE.yBottom);
    gr.addColorStop(0, "rgba(255, 240, 198, 0.25)");
    gr.addColorStop(0.7, "rgba(180, 160, 128, 0.04)");
    gr.addColorStop(1, "rgba(62, 48, 38, 0.24)");
    ctx.fillStyle = gr;
    ctx.fillRect(BRIDGE.xLeft - 4, BRIDGE.yTop, bw + 8, bh);
    // Soft mossy vignette at left/right ramps so planks blend into dirt path
    const lg = ctx.createLinearGradient(BRIDGE.xLeft - 4, 0, BRIDGE.xLeft + 26, 0);
    lg.addColorStop(0, "rgba(122, 102, 72, 0.55)");
    lg.addColorStop(1, "rgba(122, 102, 72, 0)");
    ctx.fillStyle = lg;
    ctx.fillRect(BRIDGE.xLeft - 4, BRIDGE.yTop, 30, bh);
    const rg = ctx.createLinearGradient(BRIDGE.xRight + 4, 0, BRIDGE.xRight - 26, 0);
    rg.addColorStop(0, "rgba(122, 102, 72, 0.55)");
    rg.addColorStop(1, "rgba(122, 102, 72, 0)");
    ctx.fillStyle = rg;
    ctx.fillRect(BRIDGE.xRight - 26, BRIDGE.yTop, 30, bh);
    ctx.restore();

    // Soft sepia ink rim along deck (matches Muse line weight)
    ctx.strokeStyle = "rgba(62, 46, 34, 0.72)";
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(BRIDGE.xLeft - 4, BRIDGE.yTop, bw + 8, bh, 6); ctx.stroke();
    // Timber deck fascia facing south
    ctx.fillStyle = "#5f4633";
    ctx.beginPath(); ctx.roundRect(BRIDGE.xLeft - 2, BRIDGE.yBottom - 6, bw + 4, 9, 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawBridgeRailing(y, isFront) {
    const bw = BRIDGE.xRight - BRIDGE.xLeft;
    ctx.save();
    const postCount = 5;
    for (let i = 0; i < postCount; i++) {
      const px = BRIDGE.xLeft + 12 + (bw - 24) * (i / (postCount - 1));
      ctx.fillStyle = "#6e5138";
      ctx.strokeStyle = "#33261d";
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(px - 5, y - 34, 10, 34, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(248,228,184,0.34)";
      ctx.fillRect(px - 3, y - 32, 3, 28);
    }
    // Horizontal top beam & mid rail
    ctx.fillStyle = isFront ? "#8a6747" : "#78583c";
    ctx.strokeStyle = "#33261d";
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(BRIDGE.xLeft + 6, y - 32, bw - 12, 8, 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#7a5b40";
    ctx.fillRect(BRIDGE.xLeft + 10, y - 16, bw - 20, 5);
    ctx.strokeRect(BRIDGE.xLeft + 10, y - 16, bw - 20, 5);
    // Warm sunlit highlight on rail top
    ctx.fillStyle = "rgba(255, 240, 200, 0.32)";
    ctx.fillRect(BRIDGE.xLeft + 8, y - 31, bw - 16, 2.5);
    ctx.restore();
  }

  function drawProp(p) {
    const img = assets[p.img];
    if (!img) return;
    const scale = p.h / img.height;
    const dw = img.width * scale, dh = p.h;

    // Fade canopy/roof softly when player stands behind it!
    let alpha = 1;
    if (p.fade && state.player.y < p.y - 6) {
      const dx = Math.abs(state.player.x - p.x);
      const dy = p.y - state.player.y;
      if (dx < dw * 0.42 && dy < dh * 0.9) alpha = 0.56;
    }

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(p.x, p.y);
    if (p.sway) {
      const sway = Math.sin(state.clock * 1.15 + p.x * 0.015) * 0.018 * p.sway;
      ctx.transform(1, 0, sway, 1, 0, 0);
    }
    ctx.drawImage(img, -dw * 0.5, -dh * p.anchorY, dw, dh);

    // Live rotating windmill blades mounted high on tower.webp gable!
    if (p.type === "windmill" && assets.blades) {
      ctx.save();
      ctx.translate(2, -dh * 0.66);
      ctx.rotate(state.bladeAngle);
      const bs = dh * 0.92;
      ctx.drawImage(assets.blades, -bs * 0.5, -bs * 0.5, bs, bs);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawPlayer() {
    const p = state.player;
    let key = "p_idle_" + p.facing;
    let flip = false;
    if (p.moving) {
      const frame = (Math.floor(p.walkTime) % 4) + 1;
      if (p.dir === "s") key = `p_walk_s_${frame}`;
      else if (p.dir === "n") key = `p_walk_n_${frame}`;
      else if (p.dir === "e") key = `p_walk_e_${frame}`;
      else { key = `p_walk_e_${frame}`; flip = true; }
    }
    const img = assets[key] || assets.p_idle_se;
    const h = 88;
    const scale = h / img.height;
    const dw = img.width * scale;
    const breathe = p.moving ? Math.abs(Math.sin(p.walkTime * Math.PI * 0.5)) * 2.5 : Math.sin(state.clock * 2.4) * 1.4;

    // Ground contact shadow (indigo-umber watercolor wash)
    ctx.save();
    ctx.fillStyle = "rgba(48, 44, 66, 0.30)";
    ctx.beginPath(); ctx.ellipse(p.x + 2, p.y - 1, 20, 7, 0, 0, Math.PI * 2); ctx.fill();

    ctx.translate(p.x, p.y - breathe);
    if (flip) ctx.scale(-1, 1);
    if (p.attackAnim > 0) ctx.rotate((p.attackAnim * 0.45));
    if (p.hurtFlash > 0) ctx.filter = "brightness(1.5)";
    ctx.drawImage(img, -dw * 0.5, -h * 0.955, dw, h);
    ctx.filter = "none";
    ctx.restore();
  }

  function drawCompanion() {
    const c = state.companion;
    const img = assets["npc_idle_" + c.dir] || assets.npc_idle_se;
    const h = 92;
    const scale = h / img.height;
    const dw = img.width * scale;
    const bob = Math.sin(c.bob) * 1.4;

    ctx.save();
    ctx.fillStyle = "rgba(48, 44, 66, 0.28)";
    ctx.beginPath(); ctx.ellipse(c.x + 2, c.y - 1, 20, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.drawImage(img, c.x - dw * 0.5, c.y - h * 0.955 - bob, dw, h);

    // Subtle floating parchment name tag when nearby or joined
    if (c.joined || Math.hypot(c.x - state.player.x, c.y - state.player.y) < 220) {
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(251,246,234,0.88)";
      const tw = ctx.measureText(c.name).width + 12;
      ctx.strokeStyle = "#3b2f26"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(c.x - tw / 2, c.y - h - 14, tw, 17, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#342921";
      ctx.fillText(c.name, c.x, c.y - h - 2);
    }
    ctx.restore();
  }

  // Painterly watercolor creatures matching the Muse palette (no gore, no flat neon!)
  function drawEnemy(e) {
    if (e.dead) return;
    ctx.save();
    if (e.type === "dew_wisp") {
      const hover = Math.sin(e.hop) * 7;
      // Ground shadow under wisp so it feels grounded in the meadow
      ctx.fillStyle = "rgba(52, 48, 72, 0.24)";
      ctx.beginPath(); ctx.ellipse(e.x + 2, e.y + 1, 18, 6.5, 0, 0, Math.PI * 2); ctx.fill();
      // Soft misty watercolor halo glow
      const g = ctx.createRadialGradient(e.x, e.y - 26 + hover, 2, e.x, e.y - 26 + hover, 40);
      g.addColorStop(0, "rgba(214, 246, 244, 0.62)");
      g.addColorStop(0.55, "rgba(130, 198, 214, 0.22)");
      g.addColorStop(1, "rgba(130, 198, 214, 0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(e.x, e.y - 26 + hover, 40, 0, Math.PI * 2); ctx.fill();
      // Translucent tear-drop lantern spirit silhouette
      const body = ctx.createRadialGradient(e.x - 5, e.y - 33 + hover, 2, e.x, e.y - 25 + hover, 21);
      body.addColorStop(0, e.hitFlash > 0 ? "#ffffff" : "#f4fcfc");
      body.addColorStop(0.52, "#7abac4");
      body.addColorStop(1, "#4b6284");
      ctx.fillStyle = body;
      ctx.strokeStyle = "rgba(48, 60, 78, 0.72)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(e.x, e.y - 46 + hover);
      ctx.bezierCurveTo(e.x + 17, e.y - 38 + hover, e.x + 20, e.y - 16 + hover, e.x, e.y - 10 + hover);
      ctx.bezierCurveTo(e.x - 20, e.y - 16 + hover, e.x - 17, e.y - 38 + hover, e.x, e.y - 46 + hover);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Floating dew ribbon wisps around spirit
      ctx.strokeStyle = "rgba(232, 248, 246, 0.72)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(e.x, e.y - 24 + hover, 22, state.clock * 1.4, state.clock * 1.4 + 1.4);
      ctx.stroke();
      // Soft top-left highlight & gentle sleepy eyes
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.beginPath(); ctx.ellipse(e.x - 6, e.y - 31 + hover, 4.5, 3, -0.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#2b3844";
      ctx.beginPath(); ctx.arc(e.x - 4.5, e.y - 24 + hover, 2, 0, Math.PI * 2); ctx.arc(e.x + 5, e.y - 24 + hover, 2, 0, Math.PI * 2); ctx.fill();
    } else {
      // 苔スライム (Moss Slime) — translucent sage watercolor jelly with moss flecks & sprout!
      const sq = Math.sin(e.hop);
      const sx = 1 + sq * 0.08, sy = 1 - sq * 0.08;
      ctx.fillStyle = "rgba(50, 46, 70, 0.28)";
      ctx.beginPath(); ctx.ellipse(e.x + 3, e.y + 1, 24 * sx, 8, 0, 0, Math.PI * 2); ctx.fill();

      ctx.translate(e.x, e.y);
      ctx.scale(sx, sy);
      const gr = ctx.createRadialGradient(-7, -25, 3, 2, -13, 29);
      gr.addColorStop(0, e.hitFlash > 0 ? "#ffffff" : "#dceaa6");
      gr.addColorStop(0.5, e.hitFlash > 0 ? "#fff0d0" : "#779f55");
      gr.addColorStop(1, "#4c5c52");
      ctx.fillStyle = gr;
      ctx.strokeStyle = "rgba(52, 46, 36, 0.72)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-22, 0);
      ctx.bezierCurveTo(-26, -24, -12, -34, 0, -34);
      ctx.bezierCurveTo(12, -34, 26, -24, 22, 0);
      ctx.quadraticCurveTo(0, 6, -22, 0);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Subtle organic moss speckles inside jelly
      ctx.fillStyle = "rgba(62, 86, 46, 0.34)";
      ctx.beginPath(); ctx.arc(9, -8, 4, 0, Math.PI * 2); ctx.arc(-12, -7, 3, 0, Math.PI * 2); ctx.arc(4, -22, 2.5, 0, Math.PI * 2); ctx.fill();
      // Warm sunlit gloss highlight (top-left)
      ctx.fillStyle = "rgba(255, 248, 214, 0.62)";
      ctx.beginPath(); ctx.ellipse(-8, -22, 7.5, 3.8, -0.5, 0, Math.PI * 2); ctx.fill();
      // Sprout leaf on head
      ctx.strokeStyle = "#41522f"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(0, -33); ctx.quadraticCurveTo(2, -41, 6, -42); ctx.stroke();
      ctx.fillStyle = "#88b256";
      ctx.beginPath(); ctx.ellipse(9, -43, 6.2, 3.1, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Soft rosy cheeks & expressive eyes
      ctx.fillStyle = "rgba(218, 128, 108, 0.35)";
      ctx.beginPath(); ctx.ellipse(-11, -11, 3.5, 1.8, 0, 0, Math.PI * 2); ctx.ellipse(12, -11, 3.5, 1.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#332a22";
      ctx.beginPath(); ctx.arc(-6, -15, 2.3, 0, Math.PI * 2); ctx.arc(7, -15, 2.3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // Small ink HP bar only when damaged
    if (e.hp < e.maxHp) {
      const bw = 42;
      ctx.fillStyle = "#342921";
      ctx.fillRect(e.x - bw / 2 - 1, e.y - 52, bw + 2, 6);
      ctx.fillStyle = "#e8dfc8";
      ctx.fillRect(e.x - bw / 2, e.y - 51, bw, 4);
      ctx.fillStyle = "#c85c38";
      ctx.fillRect(e.x - bw / 2, e.y - 51, bw * Math.max(0, e.hp / e.maxHp), 4);
    }
  }

  function drawGatherNode(n) {
    if (!n.active) return;
    const pulse = 0.65 + Math.sin(state.clock * 3 + n.x) * 0.25;
    ctx.save();
    const g = ctx.createRadialGradient(n.x, n.y - 8, 2, n.x, n.y - 8, 28);
    g.addColorStop(0, n.kind === "herb" ? `rgba(182,238,142,${0.48 * pulse})` : `rgba(244,196,120,${0.52 * pulse})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(n.x, n.y - 8, 28, 0, Math.PI * 2); ctx.fill();

    if (n.kind === "herb") {
      ctx.strokeStyle = "#2d4a26"; ctx.lineWidth = 1.6;
      ctx.fillStyle = "#76b058";
      for (const a of [-0.55, 0, 0.55]) {
        ctx.save(); ctx.translate(n.x, n.y); ctx.rotate(a);
        ctx.beginPath(); ctx.ellipse(0, -12, 5, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = "#f4fcfc";
      ctx.beginPath(); ctx.arc(n.x - 3, n.y - 16, 2.5, 0, Math.PI * 2); ctx.arc(n.x + 5, n.y - 12, 2, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = "#8a7c70"; ctx.strokeStyle = "#342921"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(n.x - 16, n.y); ctx.lineTo(n.x - 10, n.y - 18); ctx.lineTo(n.x + 4, n.y - 22); ctx.lineTo(n.x + 16, n.y - 8); ctx.lineTo(n.x + 12, n.y + 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#d98245";
      ctx.beginPath(); ctx.arc(n.x - 3, n.y - 11, 4, 0, Math.PI * 2); ctx.arc(n.x + 6, n.y - 7, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawDrop(d) {
    const by = d.y - 12 + Math.sin(d.bob) * 4;
    ctx.save();
    // Light pillar!
    const h = d.rare ? 118 : 62;
    const gr = ctx.createLinearGradient(0, d.y, 0, d.y - h);
    gr.addColorStop(0, d.rare ? "rgba(186,128,238,0.68)" : "rgba(255,246,204,0.52)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gr;
    ctx.fillRect(d.x - (d.rare ? 11 : 7), d.y - h, d.rare ? 22 : 14, h);
    // Icon orb/card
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

  function draw() {
    ctx.save();
    ctx.scale(dpr, dpr);

    // Camera transform + micro shake
    const sx = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 2 : 0;
    const sy = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 2 : 0;
    const ox = Math.round(viewW / 2 - state.cam.x + sx);
    const oy = Math.round(viewH / 2 - state.cam.y + sy);

    ctx.fillStyle = "#9aa864";
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.save();
    ctx.translate(ox, oy);

    // 1. Pre-baked cohesive watercolor valley terrain
    ctx.drawImage(terrainCanvas, 0, 0);

    // 2. Live animated brook with scrolling Muse water texture & foam
    drawAnimatedRiver();

    // 3. Bridge pilings, deck planks & back railing (behind player!)
    drawBridgeUnderAndDeck();
    drawBridgeRailing(BRIDGE.yTop + 2, false);

    // 4. Ripples on ground / water
    for (const r of state.ripples) {
      ctx.save();
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = Math.max(0, r.life / r.maxLife) * 0.7;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.48, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    // 5. Full Y-Sorted 2.5D Layer!
    const drawList = [];
    for (const p of PROPS) drawList.push({ y: p.y, fn: () => drawProp(p) });
    // Front bridge railing Y-sorted so player boots pass behind it!
    drawList.push({ y: BRIDGE.yBottom - 1, fn: () => drawBridgeRailing(BRIDGE.yBottom - 2, true) });
    for (const n of state.gatherNodes) if (n.active) drawList.push({ y: n.y, fn: () => drawGatherNode(n) });
    for (const d of state.drops) drawList.push({ y: d.y, fn: () => drawDrop(d) });
    for (const e of state.enemies) if (!e.dead) drawList.push({ y: e.y, fn: () => drawEnemy(e) });
    drawList.push({ y: state.companion.y, fn: drawCompanion });
    drawList.push({ y: state.player.y, fn: drawPlayer });

    drawList.sort((a, b) => a.y - b.y);
    for (const item of drawList) item.fn();

    // 6. Combat slashes & beams
    for (const s of state.slashes) {
      const a = 1 - s.t / s.maxT;
      ctx.save();
      ctx.globalAlpha = a * 0.85;
      if (s.beam) {
        ctx.strokeStyle = s.color; ctx.lineWidth = 5 * a;
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.tx, s.ty); ctx.stroke();
      } else {
        ctx.translate(s.x, s.y);
        ctx.strokeStyle = s.color; ctx.lineWidth = 10 * a; ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(0, 0, s.r * (0.85 + 0.15 * (s.t / s.maxT)), s.ang - s.arc / 2, s.ang + s.arc / 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 7. Projectiles
    for (const pr of state.projectiles) {
      ctx.save();
      const g = ctx.createRadialGradient(pr.x, pr.y, 1, pr.x, pr.y, 16);
      g.addColorStop(0, "#ffffff"); g.addColorStop(0.5, pr.color); g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(pr.x, pr.y, 16, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 8. Particles
    for (const pt of state.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 9. Wind-blown pollen motes & leaves
    for (const m of state.motes) {
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.rotate(state.clock + m.phase);
      ctx.fillStyle = m.leaf ? "rgba(182, 206, 128, 0.72)" : "rgba(255, 248, 210, 0.68)";
      ctx.beginPath();
      if (m.leaf) ctx.ellipse(0, 0, m.r * 1.9, m.r * 0.9, 0, 0, Math.PI * 2);
      else ctx.arc(0, 0, m.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 10. Real little wooden oil lantern posts at bridge ends + warm lantern pools
    for (const lp of [LANTERNS[1], LANTERNS[2]]) {
      ctx.save();
      ctx.strokeStyle = "#3a2b1e"; ctx.lineWidth = 1.4;
      ctx.fillStyle = "#5c422f";
      ctx.fillRect(lp.x - 3, lp.y - 46, 6, 48);
      ctx.strokeRect(lp.x - 3, lp.y - 46, 6, 48);
      ctx.fillStyle = "#47372c";
      ctx.beginPath(); ctx.roundRect(lp.x - 7, lp.y - 52, 14, 15, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffe296";
      ctx.fillRect(lp.x - 4, lp.y - 49, 8, 9);
      ctx.restore();
    }
    const mode = TIME_MODES[state.timeIdx].id;
    const lampAlpha = mode === "night" ? 0.68 : mode === "dusk" ? 0.44 : 0.14;
    for (const l of LANTERNS) {
      const r = mode === "night" ? 132 : 84;
      const g = ctx.createRadialGradient(l.x, l.y - (l === LANTERNS[1] || l === LANTERNS[2] ? 44 : 0), 4, l.x, l.y - (l === LANTERNS[1] || l === LANTERNS[2] ? 44 : 0), r);
      g.addColorStop(0, `rgba(255, 224, 140, ${lampAlpha})`);
      g.addColorStop(0.55, `rgba(248, 178, 86, ${lampAlpha * 0.42})`);
      g.addColorStop(1, "rgba(248, 178, 86, 0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(l.x, l.y - (l === LANTERNS[1] || l === LANTERNS[2] ? 44 : 0), r, 0, Math.PI * 2); ctx.fill();
    }

    // 11. Floating storybook numbers
    for (const f of state.floats) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
      ctx.font = `bold ${f.size}px "Hiragino Kaku Gothic ProN", sans-serif`;
      ctx.textAlign = "center";
      ctx.lineWidth = 3.5; ctx.strokeStyle = "#fbf6ea";
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }

    ctx.restore(); // end camera space

    // 12. Screen-space atmospheric unification pass!
    // Warm sunlit beams from top-left during daytime
    if (mode === "day") {
      ctx.save();
      const beam = ctx.createLinearGradient(0, 0, viewW * 0.62, viewH * 0.72);
      beam.addColorStop(0, "rgba(255, 244, 206, 0.20)");
      beam.addColorStop(0.5, "rgba(255, 242, 198, 0.06)");
      beam.addColorStop(1, "rgba(255, 242, 198, 0)");
      ctx.fillStyle = beam;
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.restore();
    } else if (mode === "dusk") {
      ctx.save();
      ctx.fillStyle = "rgba(196, 118, 68, 0.22)";
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.restore();
    } else if (mode === "night") {
      ctx.save();
      ctx.fillStyle = "rgba(32, 42, 78, 0.44)";
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.restore();
    }

    // Soft rain overlay
    if (state.rain) {
      ctx.save();
      ctx.strokeStyle = "rgba(222, 236, 240, 0.52)";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (const r of state.raindrops) {
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x - r.len * 0.22, r.y + r.len);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Cold-press watercolor paper grain (unifies every Muse asset, terrain, sprite, and FX!)
    if (paperPattern) {
      ctx.save();
      ctx.globalCompositeOperation = "multiply";
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = paperPattern;
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.restore();
    }

    // Very soft storybook edge vignette
    const vig = ctx.createRadialGradient(viewW * 0.5, viewH * 0.48, Math.min(viewW, viewH) * 0.34, viewW * 0.5, viewH * 0.5, Math.max(viewW, viewH) * 0.72);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(52, 42, 32, 0.22)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.restore();
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (state.started) {
      update(dt);
      draw();
    }
    requestAnimationFrame(loop);
  }

  // Boot!
  loadAll((prog) => {
    ui.loadFill.style.width = `${Math.round(8 + prog * 84)}%`;
  }).then((loaded) => {
    assets = loaded;
    ui.loadText.textContent = "水彩の地面と小川を紙に染めています…";
    terrainCanvas = bakeTerrain(assets);
    paperPattern = ctx.createPattern(createPaperCanvas(), "repeat");
    bridgeDeckPattern = ctx.createPattern(assets.bridgeWood, "repeat");
    bridgeDeckPattern.setTransform(new DOMMatrix().scale(0.32, 0.32));
    riverMaskPath = buildRiverPath();
    initWorldEntities();
    state.cam.x = 960; state.cam.y = 585;
    ui.loadFill.style.width = "100%";
    addLog("システム: 風見の水路へようこそ。木橋を渡って冒険を始めよう。");
    addLog("ミエル: 橋の向こう、苔スライムが少し増えてきたみたいです。[F]で一緒に行きましょう！", "npc");
    syncHud();
    state.started = true;
    setTimeout(() => { ui.veil.classList.add("fade"); }, 220);
    setTimeout(() => { ui.veil.classList.add("hidden"); }, 660);
    requestAnimationFrame(loop);
  });
})();
