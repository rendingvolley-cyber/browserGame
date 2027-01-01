// MOSSVALE Pixel Combat Layer — Astra v1 Architecture (M1/M2 Core)
// Ground-coordinate hit detection (x, y, z + LOS), 120ms input buffer, 3 enemy archetypes + Boss,
// versioned localStorage save, live equipment reflection, and epic JRPG level-up celebration.

import { buildCapeMask, applyPaletteWithMask } from "./character-composer.js";

export const SAVE_KEY = "mossvale.pixel.slice.save";
export const BACKUP_KEY = "mossvale.pixel.slice.save.backup";
export const SAVE_SCHEMA = 1;

export class PixelAudio {
  constructor() { this.ctx = null; this.muted = false; }
  ensure() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    return this.ctx;
  }
  play(kind) {
    const c = this.ensure();
    if (!c) return;
    const t = c.currentTime;
    if (kind === "levelup") {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((hz, idx) => {
        const osc = c.createOscillator(), gn = c.createGain();
        osc.type = idx === 3 ? "square" : "triangle";
        osc.frequency.setValueAtTime(hz, t + idx * 0.075);
        gn.gain.setValueAtTime(0.0001, t + idx * 0.075);
        gn.gain.linearRampToValueAtTime(idx === 3 ? 0.09 : 0.08, t + idx * 0.075 + 0.015);
        gn.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.075 + (idx === 3 ? 0.55 : 0.22));
        osc.connect(gn); gn.connect(c.destination);
        osc.start(t + idx * 0.075); osc.stop(t + idx * 0.075 + (idx === 3 ? 0.58 : 0.24));
      });
      return;
    }
    const o = c.createOscillator(), g = c.createGain();
    o.connect(g); g.connect(c.destination);
    if (kind === "swing") {
      o.type = "triangle"; o.frequency.setValueAtTime(360, t); o.frequency.exponentialRampToValueAtTime(125, t + 0.085);
      g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
      o.start(t); o.stop(t + 0.095);
    } else if (kind === "hit") {
      o.type = "square"; o.frequency.setValueAtTime(240, t); o.frequency.exponentialRampToValueAtTime(88, t + 0.10);
      g.gain.setValueAtTime(0.10, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      o.start(t); o.stop(t + 0.11);
    } else if (kind === "guard") {
      o.type = "triangle"; o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(280, t + 0.07);
      g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      o.start(t); o.stop(t + 0.08);
    } else if (kind === "bigHit") {
      o.type = "sawtooth"; o.frequency.setValueAtTime(290, t); o.frequency.exponentialRampToValueAtTime(52, t + 0.22);
      g.gain.setValueAtTime(0.14, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      o.start(t); o.stop(t + 0.24);
    } else if (kind === "kill") {
      o.type = "square"; o.frequency.setValueAtTime(330, t); o.frequency.setValueAtTime(494, t + 0.06); o.frequency.setValueAtTime(659, t + 0.12);
      g.gain.setValueAtTime(0.09, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      o.start(t); o.stop(t + 0.24);
    } else if (kind === "hurt") {
      o.type = "sawtooth"; o.frequency.setValueAtTime(155, t); o.frequency.exponentialRampToValueAtTime(68, t + 0.14);
      g.gain.setValueAtTime(0.10, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      o.start(t); o.stop(t + 0.15);
    } else if (kind === "dodge") {
      o.type = "sine"; o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(230, t + 0.10);
      g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      o.start(t); o.stop(t + 0.11);
    } else if (kind === "shoot") {
      o.type = "sawtooth"; o.frequency.setValueAtTime(460, t); o.frequency.exponentialRampToValueAtTime(220, t + 0.09);
      g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.10);
      o.start(t); o.stop(t + 0.10);
    } else if (kind === "coin") {
      o.type = "triangle"; o.frequency.setValueAtTime(784, t); o.frequency.setValueAtTime(1046, t + 0.06);
      g.gain.setValueAtTime(0.07, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      o.start(t); o.stop(t + 0.18);
    } else if (kind === "heal") {
      o.type = "sine"; o.frequency.setValueAtTime(523, t); o.frequency.setValueAtTime(659, t + 0.08); o.frequency.setValueAtTime(784, t + 0.16);
      g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      o.start(t); o.stop(t + 0.28);
    }
  }
}

export const WEAPONS = [
  { id: "iron", name: "鉄剣", atk: 0, reachM: 0.0, core: "#fff8d6", edge: "#ffd25a", spin: "#9efae6", spark: "#ffe88a", blade: "#e8f2ff", bladeOut: "#4c5a6c" },
  { id: "frost", name: "蒼氷剣", atk: 8, reachM: 0.25, core: "#f0fcff", edge: "#58d4ff", spin: "#7ef0ff", spark: "#9cf2ff", blade: "#d6f6ff", bladeOut: "#2a5d7c" },
  { id: "gold", name: "黄金大剣", atk: 16, reachM: 0.45, core: "#fffef0", edge: "#ffaa2b", spin: "#ffe46a", spark: "#ffd64a", blade: "#fff0a8", bladeOut: "#7a4d12" },
];

export const CAPES = [
  { id: "crimson", name: "紅マント", tint: null },
  { id: "moss", name: "森マント", tint: [0.34, 1.05, 0.52] },
  { id: "cobalt", name: "蒼マント", tint: [0.32, 0.68, 1.24] },
];

const S38 = Math.sqrt(3 / 8);
const S34 = Math.sqrt(0.75);

// Tight pixel-exact palette swap restricted strictly to the knight's crimson cape pixels
function recolorCapeSheet(baseBitmap, tint) {
  if (!tint) return baseBitmap;
  const c = new OffscreenCanvas(baseBitmap.width, baseBitmap.height);
  const g = c.getContext("2d");
  g.drawImage(baseBitmap, 0, 0);
  const im = g.getImageData(0, 0, c.width, c.height), d = im.data;
  const [tr, tg, tb] = tint;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 128) continue;
    const r = d[i], gr = d[i + 1], b = d[i + 2];
    if (r >= 96 && gr <= 86 && b <= 92 && r > gr * 2.05 && r > b * 1.85) {
      const lum = r / 215;
      d[i] = Math.min(255, Math.round(r * tr * (0.85 + 0.15 * lum)));
      d[i + 1] = Math.min(255, Math.round(r * tg));
      d[i + 2] = Math.min(255, Math.round(r * tb));
    }
  }
  g.putImageData(im, 0, 0);
  return c;
}

function fillDomeRow(g, cx, y, halfW, color) {
  const hw = Math.round(halfW);
  if (hw <= 0) return;
  g.fillStyle = color;
  g.fillRect(Math.round(cx) - hw, Math.round(y), hw * 2, 1);
}

// Organic pixel moss slime / crown boss
function drawOrganicSlime(g, cx, cy, phase, boss, squash, flash, telegraph) {
  const rxBase = boss ? 13 : 8;
  const ryBase = boss ? 15 : 10;
  const wobble = Math.sin(phase * 2.4);
  const hop = telegraph > 0
    ? (telegraph < 0.22 ? -4 : (Math.floor(phase * 18) % 2 === 0 ? -1 : 0))
    : (wobble > 0.55 ? -2 : (wobble > 0.1 ? -1 : 0));
  const sq = squash ? 1.24 : (telegraph > 0.22 ? 1.14 : (wobble > 0.55 ? 0.92 : 1.0));
  const rx = Math.round(rxBase * sq);
  const ry = Math.round(ryBase / Math.sqrt(sq));
  const by = Math.round(cy) + hop;

  const pal = flash > 0
    ? { out: "#fffdf0", deep: "#fffdf0", mid: "#fffdf0", hi: "#fffdf0", spec: "#ffffff", cheek: "#fffdf0", eye: "#fffdf0" }
    : telegraph > 0
      ? { out: "#331e18", deep: "#b85038", mid: "#e27c44", hi: "#f6b868", spec: "#fff4cf", cheek: "#ff9e78", eye: "#241612" }
      : boss
        ? { out: "#1b281d", deep: "#336947", mid: "#529b62", hi: "#8ed484", spec: "#e8ffd6", cheek: "#e4847a", eye: "#1b1c18" }
        : { out: "#1f2b1c", deep: "#437a47", mid: "#6ab35d", hi: "#a8dc7e", spec: "#f0ffe0", cheek: "#e68e82", eye: "#221e1a" };

  const widths = [];
  for (let row = 0; row < ry; row++) {
    const t = row / (ry - 1);
    let w = t < 0.72 ? Math.sin((t / 0.72) * (Math.PI * 0.5)) * rx : rx * (1 - ((t - 0.72) / 0.28) ** 2 * 0.22);
    if (t < 0.25) w *= 0.88 + (t / 0.25) * 0.12;
    widths.push(Math.max(2, Math.round(w)));
  }
  const topY = by - ry;
  g.fillStyle = pal.out;
  for (let row = 0; row < ry; row++) g.fillRect(Math.round(cx) - widths[row] - 1, topY + row, widths[row] * 2 + 2, 1);
  fillDomeRow(g, cx, topY - 1, Math.max(1, widths[0] - 1), pal.out);
  fillDomeRow(g, cx, by, Math.max(2, widths[ry - 1] - 1), pal.out);
  for (let row = 0; row < ry; row++) fillDomeRow(g, cx, topY + row, widths[row], row / (ry - 1) > 0.70 ? pal.deep : pal.mid);
  for (let row = 0; row < Math.max(2, Math.floor(ry * 0.56)); row++) {
    const hw = Math.max(1, Math.round(widths[row] * 0.72));
    g.fillStyle = pal.hi; g.fillRect(Math.round(cx) - hw, topY + row, Math.max(1, Math.round(hw * 1.4)), 1);
  }
  const sx = Math.round(cx - rx * 0.42), sy = topY + Math.max(2, Math.floor(ry * 0.25));
  g.fillStyle = pal.spec; g.fillRect(sx, sy, boss ? 3 : 2, 2); g.fillRect(sx + 1, sy - 1, boss ? 2 : 1, 1);

  if (boss) {
    const cyCrown = topY - 4;
    g.fillStyle = flash > 0 ? "#fffdf0" : "#3a2414"; g.fillRect(cx - 5, cyCrown, 10, 4);
    g.fillStyle = flash > 0 ? "#fffdf0" : "#f0bc42";
    g.fillRect(cx - 4, cyCrown + 1, 8, 2); g.fillRect(cx - 4, cyCrown - 1, 2, 2); g.fillRect(cx - 1, cyCrown - 2, 2, 3); g.fillRect(cx + 2, cyCrown - 1, 2, 2);
    g.fillStyle = flash > 0 ? "#fffdf0" : "#e85444"; g.fillRect(cx, cyCrown + 1, 1, 1);
  } else {
    const lean = Math.round(Math.sin(phase * 3) * 0.8);
    g.fillStyle = pal.out; g.fillRect(cx + lean, topY - 3, 1, 3);
    g.fillStyle = flash > 0 ? "#fffdf0" : "#9be06c"; g.fillRect(cx - 2 + lean, topY - 4, 2, 2); g.fillRect(cx + 1 + lean, topY - 4, 2, 1);
    g.fillStyle = flash > 0 ? "#fffdf0" : "#5c9e44"; g.fillRect(cx - 1 + lean, topY - 3, 1, 1); g.fillRect(cx + 1 + lean, topY - 3, 1, 1);
  }

  if (flash <= 0) {
    const blink = (Math.floor(phase * 0.7) % 7 === 6 && Math.sin(phase * 6) > 0.85);
    const ey = by - Math.round(ry * 0.38), eo = boss ? 4 : 3;
    g.fillStyle = pal.eye;
    if (blink) { g.fillRect(cx - eo, ey, 2, 1); g.fillRect(cx + eo - 1, ey, 2, 1); }
    else {
      g.fillRect(cx - eo, ey - 1, 2, boss ? 3 : 2); g.fillRect(cx + eo - 1, ey - 1, 2, boss ? 3 : 2);
      g.fillStyle = "#ffffff"; g.fillRect(cx - eo, ey - 1, 1, 1); g.fillRect(cx + eo - 1, ey - 1, 1, 1);
    }
    g.fillStyle = pal.cheek; g.fillRect(cx - eo - 2, ey + 1, 2, 1); g.fillRect(cx + eo + 1, ey + 1, 2, 1);
    g.fillStyle = pal.eye; g.fillRect(cx - 1, ey + (telegraph > 0 ? 1 : 2), 2, 1);
  }
}

// Pod Shooter (莢射ち虫): warm russet/coral beetle-pod with glowing seed snout!
function drawPodShooter(g, cx, cy, phase, flash, telegraph) {
  const x = Math.round(cx), y = Math.round(cy);
  const bob = telegraph > 0 ? -2 : (Math.sin(phase * 3.5) > 0.4 ? -1 : 0);
  const by = y + bob;
  const out = flash > 0 ? "#fffdf0" : "#2d1a1c";
  const body = flash > 0 ? "#fffdf0" : (telegraph > 0 ? "#e87848" : "#a84a56");
  const hi = flash > 0 ? "#fffdf0" : (telegraph > 0 ? "#ffd078" : "#d87a7a");
  const pod = flash > 0 ? "#fffdf0" : "#568854";
  // Little legs
  g.fillStyle = out;
  g.fillRect(x - 6, y - 2, 2, 2); g.fillRect(x + 4, y - 2, 2, 2);
  g.fillRect(x - 2, y - 2, 2, 2); g.fillRect(x + 1, y - 2, 2, 2);
  // Rounded carapace
  g.fillStyle = out;
  g.fillRect(x - 7, by - 10, 14, 8); g.fillRect(x - 5, by - 12, 10, 11);
  g.fillStyle = body;
  g.fillRect(x - 6, by - 9, 12, 6); g.fillRect(x - 4, by - 11, 8, 9);
  g.fillStyle = hi;
  g.fillRect(x - 4, by - 10, 6, 3);
  // Green seed-pod turret on back
  g.fillStyle = out; g.fillRect(x - 3, by - 15, 6, 5);
  g.fillStyle = pod; g.fillRect(x - 2, by - 14, 4, 3);
  g.fillStyle = telegraph > 0 ? "#ffe46a" : "#c8f094"; g.fillRect(x - 1, by - 14, 2, 2);
  if (flash <= 0) {
    g.fillStyle = "#ffe894"; g.fillRect(x - 3, by - 6, 2, 2); g.fillRect(x + 2, by - 6, 2, 2);
    g.fillStyle = "#221216"; g.fillRect(x - 2, by - 6, 1, 1); g.fillRect(x + 2, by - 6, 1, 1);
  }
}

// Shield Bud (盾蕾): mossy bronze armored flower-bud; opens shell when vulnerable!
function drawShieldBud(g, cx, cy, phase, flash, telegraph, vuln) {
  const x = Math.round(cx), y = Math.round(cy);
  const by = y + (telegraph > 0 ? -2 : (Math.sin(phase * 2.2) > 0.6 ? -1 : 0));
  const out = flash > 0 ? "#fffdf0" : "#221e1a";
  const shell = flash > 0 ? "#fffdf0" : (telegraph > 0 ? "#d98842" : "#6c7a62");
  const rim = flash > 0 ? "#fffdf0" : (telegraph > 0 ? "#f6c478" : "#9aa884");
  const core = flash > 0 ? "#fffdf0" : (vuln ? "#f28a94" : "#5e9e66");
  // Heavy base
  g.fillStyle = out;
  g.fillRect(x - 9, by - 12, 18, 12); g.fillRect(x - 7, by - 15, 14, 15);
  g.fillStyle = shell;
  g.fillRect(x - 8, by - 11, 16, 10); g.fillRect(x - 6, by - 14, 12, 13);
  g.fillStyle = rim;
  g.fillRect(x - 6, by - 13, 12, 3);
  // Open flower core when vulnerable (after bash!)
  if (vuln) {
    g.fillStyle = core; g.fillRect(x - 4, by - 10, 8, 7);
    g.fillStyle = "#ffd6a0"; g.fillRect(x - 2, by - 8, 4, 3);
  } else {
    // Closed bronze-stone shield plate seam
    g.fillStyle = out; g.fillRect(x - 1, by - 12, 2, 10);
    g.fillStyle = "#b8b08a"; g.fillRect(x - 5, by - 9, 3, 5); g.fillRect(x + 2, by - 9, 3, 5);
  }
  if (flash <= 0) {
    g.fillStyle = "#221614"; g.fillRect(x - 3, by - 6, 2, 2); g.fillRect(x + 2, by - 6, 2, 2);
  }
}

function pixelArc(g, cx, cy, rx, ry, a0, a1, thickness, color) {
  g.fillStyle = color;
  const steps = Math.max(12, Math.round(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.4));
  for (let i = 0; i <= steps; i++) {
    const a = a0 + (a1 - a0) * (i / steps);
    for (let t = 0; t < thickness; t++) {
      g.fillRect(Math.round(cx + Math.cos(a) * (rx - t)), Math.round(cy + Math.sin(a) * (ry - t * 0.55)), 1, 1);
    }
  }
}

export class PixelCombat {
  constructor(walker) {
    this.w = walker;
    this.sfx = new PixelAudio();
    this.baseStart = [1.45, -7.25, 0.03];
    this.baseWalkSheet = walker.sheet;
    this.baseSitSheet = walker.seats;
    this.walkMask = buildCapeMask(walker.sheet);
    this.sitMask = buildCapeMask(walker.seats);
    this.capeCache = { walk: new Map([["crimson", walker.sheet]]), sit: new Map([["crimson", walker.seats]]) };
    this.showPopups = false; // Astra / user rule: clean playfield by default!
    this.sc = new OffscreenCanvas(64, 64);
    this.sg = this.sc.getContext("2d", { willReadFrequently: true });
    this.sprites = {};
    this.resetExpedition(true);
  }

  async loadSprites() {
    const names = ["slime_idle", "slime_tele", "shooter_idle", "shooter_tele", "shield_closed", "shield_open", "boss_idle", "boss_stomp", "boss_sweep"];
    await Promise.all(names.map(async (n) => {
      try {
        const r = await fetch(`./enemies/${n}.png`);
        if (r.ok) this.sprites[n] = await createImageBitmap(await r.blob());
      } catch {}
    }));
  }

  resetExpedition(tryLoad = false) {
    const G = this.w.ground;
    const hc = G.cell([this.baseStart[0], this.baseStart[1], 0.0], 0.8);
    if (hc >= 0) { this.w.p = G.pos(hc); this.w.dir = 2; }
    this.w.way = []; this.w.seat = null;
    this.hp = 100; this.maxHp = 100; this.xp = 0; this.nextXp = 80; this.lv = 1; this.atk = 24; this.gold = 0;
    this.kills = 0; this.weaponIdx = 0; this.capeIdx = 0;
    this.defeatedIds = new Set();
    this.action = null; this.buffer = null; // 120ms input buffer!
    this.cooldowns = { spin: 0, thrust: 0, dodge: 0 };
    this.charging = false; this.chargeT = 0;
    this.invuln = 0; this.hurtFlash = 0; this.hitStop = 0; this.shake = 0;
    this.levelUpFx = 0; this.healTick = 0; this.globalTeleCd = 0.6;
    this.toast = null; // single compact pickup/status line
    this.sparks = []; this.popups = []; this.drops = []; this.projectiles = [];
    this.t = 0; this.revision = 0;
    this.applyCapeVisual();
    if (tryLoad) this.loadSave();
    this.spawnEnemies();
  }

  get weapon() { return WEAPONS[this.weaponIdx]; }
  get cape() { return CAPES[this.capeIdx]; }

  notify(text, dur = 1.4) { this.toast = { text, life: dur, max: dur }; }

  swapBaseSheets(walkBmp, sitBmp) {
    this.baseWalkSheet = walkBmp;
    this.baseSitSheet = sitBmp;
    this.walkMask = buildCapeMask(walkBmp);
    this.sitMask = buildCapeMask(sitBmp);
    this.capeCache = { walk: new Map([["crimson", walkBmp]]), sit: new Map([["crimson", sitBmp]]) };
    this.applyCapeVisual();
    const [hu, hv] = this.w.px(this.w.p);
    this.spawnSparks(hu, hv - 16, 8, "#fff2b0");
  }

  applyCapeVisual() {
    const cp = this.cape;
    if (!this.capeCache.walk.has(cp.id)) {
      this.capeCache.walk.set(cp.id, applyPaletteWithMask(this.baseWalkSheet, this.walkMask, cp.tint));
      this.capeCache.sit.set(cp.id, applyPaletteWithMask(this.baseSitSheet, this.sitMask, cp.tint));
    }
    this.w.sheet = this.capeCache.walk.get(cp.id);
    this.w.seats = this.capeCache.sit.get(cp.id);
  }

  setWeapon(idx) {
    this.weaponIdx = (idx + WEAPONS.length) % WEAPONS.length;
    const [hu, hv] = this.w.px(this.w.p);
    this.spawnSparks(hu, hv - 14, 6, this.weapon.edge);
    this.notify(`武器: ${this.weapon.name}`);
    this.saveNow();
  }

  setCape(idx) {
    this.capeIdx = (idx + CAPES.length) % CAPES.length;
    this.applyCapeVisual();
    const cp = this.cape;
    const [hu, hv] = this.w.px(this.w.p);
    this.spawnSparks(hu, hv - 16, 6, cp.id === "moss" ? "#98f49a" : (cp.id === "cobalt" ? "#7cd0ff" : "#ff8878"));
    this.notify(`外套: ${cp.name}`);
    this.saveNow();
  }

  saveNow() {
    try {
      const prev = localStorage.getItem(SAVE_KEY);
      if (prev) localStorage.setItem(BACKUP_KEY, prev);
      this.revision++;
      const snap = {
        schemaVersion: SAVE_SCHEMA, revision: this.revision,
        lv: this.lv, atk: this.atk, hp: this.hp, maxHp: this.maxHp, xp: this.xp, nextXp: this.nextXp,
        gold: this.gold, kills: this.kills, weaponIdx: this.weaponIdx, capeIdx: this.capeIdx,
        defeatedIds: [...this.defeatedIds],
        p: [Number(this.w.p[0].toFixed(2)), Number(this.w.p[1].toFixed(2)), Number(this.w.p[2].toFixed(2))],
        dir: this.w.dir,
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(snap));
      return true;
    } catch { return false; }
  }

  loadSave() {
    const parseValid = (raw) => {
      if (!raw) return null;
      try {
        const s = JSON.parse(raw);
        return (s && s.schemaVersion === SAVE_SCHEMA) ? s : null;
      } catch { return null; }
    };
    try {
      const s = parseValid(localStorage.getItem(SAVE_KEY)) || parseValid(localStorage.getItem(BACKUP_KEY));
      if (!s) return false;
      this.revision = s.revision || 0;
      this.lv = s.lv ?? 1; this.atk = s.atk ?? 24;
      this.maxHp = s.maxHp ?? 100; this.hp = Math.min(this.maxHp, s.hp ?? this.maxHp);
      this.xp = s.xp ?? 0; this.nextXp = s.nextXp ?? 80;
      this.gold = s.gold ?? 0; this.kills = s.kills ?? 0;
      this.weaponIdx = (s.weaponIdx ?? 0) % WEAPONS.length;
      this.capeIdx = (s.capeIdx ?? 0) % CAPES.length;
      this.defeatedIds = new Set(Array.isArray(s.defeatedIds) ? s.defeatedIds : []);
      this.applyCapeVisual();
      if (Array.isArray(s.p)) {
        const c = this.w.ground.cell(s.p, 0.8);
        if (c >= 0) this.w.p = this.w.ground.pos(c);
      }
      if (typeof s.dir === "number") this.w.dir = s.dir;
      return true;
    } catch { return false; }
  }

  clearSave(silent = false) {
    try { localStorage.removeItem(SAVE_KEY); localStorage.removeItem(BACKUP_KEY); } catch {}
    this.resetExpedition(false);
    if (!silent) this.notify("最初から再開");
  }

  spawnEnemies() {
    const G = this.w.ground;
    const targets = [
      { id: "slime_jetty", kind: "slime", x: 3.35, y: -6.45, z: -0.18, hp: 60 },
      { id: "slime_court", kind: "slime", x: -5.15, y: -2.85, z: 0.0, hp: 60 },
      { id: "shooter_lawn", kind: "shooter", x: 1.95, y: 6.15, z: 0.0, hp: 48 },
      { id: "shield_east", kind: "shield", x: 1.75, y: 3.35, z: 0.0, hp: 84 },
      { id: "boss_bridge", kind: "boss", x: 3.65, y: 4.95, z: 0.48, hp: 520 },
    ];
    this.enemies = [];
    for (const tg of targets) {
      if (this.defeatedIds.has(tg.id)) continue;
      const c = G.cell([tg.x, tg.y, tg.z], 0.8);
      if (c < 0) continue;
      const p = G.pos(c);
      this.enemies.push({
        id: tg.id, kind: tg.kind, boss: tg.kind === "boss",
        x: p[0], y: p[1], z: p[2], homeX: p[0], homeY: p[1], homeZ: p[2],
        dirX: -0.707, dirY: -0.707, // facing SW toward hero/stairs
        hp: tg.hp, maxHp: tg.hp, dead: false,
        phase: this.enemies.length * 1.17, flash: 0, rx: 0, ry: 0,
        atkCd: 1.5 + this.enemies.length * 0.4,
        telegraph: 0, teleMax: 0.75, teleKind: "circle", teleAngle: 0,
        vulnT: 0, wanderT: 1.4 + this.enemies.length * 0.3, wx: 0, wy: 0,
      });
    }
  }

  dirVec(dirIdx) {
    const a = (dirIdx / 8) * Math.PI * 2;
    const sr = Math.sin(a), su = -Math.cos(a);
    return [sr * Math.SQRT1_2 - su * Math.SQRT1_2, sr * Math.SQRT1_2 + su * Math.SQRT1_2];
  }

  screenDirVec(dirIdx) {
    const a = (dirIdx / 8) * Math.PI * 2;
    return [Math.sin(a), Math.cos(a)];
  }

  // World-space line-of-sight check along Ground cells (blocks hits across gaps / walls / height cliffs!)
  hasLOS(p0, p1) {
    const dist = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
    const steps = Math.max(1, Math.ceil(dist / 0.30));
    let prevZ = p0[2];
    for (let i = 1; i <= steps; i++) {
      const f = i / steps;
      const x = p0[0] + (p1[0] - p0[0]) * f;
      const y = p0[1] + (p1[1] - p0[1]) * f;
      const z = p0[2] + (p1[2] - p0[2]) * f;
      const c = this.w.ground.cell([x, y, z], 0.45);
      if (c < 0) return false;
      const cz = this.w.ground.z[c];
      if (Math.abs(cz - prevZ) > 0.55) return false;
      prevZ = cz;
    }
    return true;
  }

  facePoint(u, v) {
    const [hu, hv] = this.w.px(this.w.p);
    const dx = u - hu, dy = v - hv;
    if (Math.hypot(dx, dy) < 2) return;
    this.w.dir = (Math.round((Math.atan2(dx, dy) / Math.PI) * 4) + 8) % 8;
  }

  autoAim() {
    let best = null, bestD = 2.6; // world meters
    for (const e of this.enemies) {
      if (e.dead) continue;
      if (Math.abs(e.z - this.w.p[2]) > 0.65) continue;
      const d = Math.hypot(e.x - this.w.p[0], e.y - this.w.p[1]);
      if (d < bestD) { bestD = d; best = e; }
    }
    if (best) this.facePoint(...this.w.px([best.x, best.y, best.z]));
  }

  enemyAt(u, v) {
    for (const e of this.enemies) {
      if (e.dead) continue;
      const [eu, ev] = this.w.px([e.x, e.y, e.z]);
      if (Math.hypot(eu - u, ev - 8 - v) < (e.boss ? 18 : 13)) return e;
    }
    return null;
  }

  queueAction(kind, aimScreen = null) {
    // Dodge can cancel late attack recovery cleanly!
    if (this.action && kind === "dodge" && this.cooldowns.dodge <= 0 && this.action.t / this.action.dur >= 0.45) {
      this.action = null;
      this.startAction("dodge", aimScreen);
      return;
    }
    if (this.action) {
      this.buffer = { kind, aimScreen, t: 0.12 }; // 120ms input buffer (Astra spec!)
      return;
    }
    this.startAction(kind, aimScreen);
  }

  startAction(kind, aimScreen = null) {
    if (this.action) return;
    if (kind === "spin" && this.cooldowns.spin > 0) return;
    if (kind === "dodge" && this.cooldowns.dodge > 0) return;
    if (kind === "thrust" && this.cooldowns.thrust > 0) return;
    if (this.w.seat) this.w.up();
    this.charging = false;
    const charge = kind === "thrust" ? Math.min(1, this.chargeT / 0.65) : 0; // Astra: 0.65s full charge
    this.chargeT = 0;
    if (aimScreen) this.facePoint(aimScreen[0], aimScreen[1]);
    else if (kind === "slash" || kind === "thrust") this.autoAim();
    const dur = kind === "spin" ? 0.46 : (kind === "thrust" ? 0.42 : (kind === "dodge" ? 0.24 : 0.30));
    this.action = { kind, t: 0, dur, hit: new Set(), charge, dir: this.w.dir };
    if (kind === "dodge") {
      this.cooldowns.dodge = 0.65;
      this.invuln = Math.max(this.invuln, 0.22);
      this.sfx.play("dodge");
    } else if (kind === "spin") {
      this.cooldowns.spin = 2.4;
      this.sfx.play("swing");
    } else if (kind === "thrust") {
      this.cooldowns.thrust = 2.8;
      this.sfx.play("swing");
    } else {
      this.sfx.play("swing");
    }
  }

  beginCharge() {
    if (this.action || this.charging || this.cooldowns.thrust > 0) return;
    if (this.w.seat) this.w.up();
    this.charging = true; this.chargeT = 0;
  }

  releaseCharge() {
    if (!this.charging) return;
    this.startAction("thrust");
  }

  triggerLevelUp() {
    this.lv++; this.nextXp = Math.round(this.nextXp * 1.4);
    this.maxHp += 20; this.hp = this.maxHp; this.atk += 5;
    this.levelUpFx = 2.2; this.hitStop = 0.055; this.shake = 3.8;
    this.sfx.play("levelup");
    const [hu, hv] = this.w.px(this.w.p);
    for (let i = 0; i < 30; i++) {
      const a = Math.random() * Math.PI * 2, spd = 22 + Math.random() * 64;
      const colors = ["#fffbe0", "#ffe25a", "#ffb83c", "#98f8d0"];
      this.sparks.push({ x: hu + (Math.random() - 0.5) * 14, y: hv - 6 - Math.random() * 20, vx: Math.cos(a) * spd * 0.75, vy: -55 - Math.random() * 90, life: 0.75 + Math.random() * 0.65, color: colors[i % colors.length] });
    }
    this.saveNow();
  }

  grantXp(amount) {
    this.xp += amount;
    while (this.xp >= this.nextXp) { this.xp -= this.nextXp; this.triggerLevelUp(); }
  }

  spawnSparks(u, v, n, color) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, spd = 28 + Math.random() * 54;
      this.sparks.push({ x: u, y: v, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 16, life: 0.22 + Math.random() * 0.14, color });
    }
  }

  popup(u, v, text, color = "#fff4d0", force = false) {
    if (!this.showPopups && !force) return;
    this.popups.push({ x: u, y: v, text, color, life: 0.72, maxLife: 0.72 });
  }

  // Draw ground-space polygon ring/cone/beam strictly projected on world plane (drawn == true hitbox!)
  drawGroundCircle(g, cx, cy, z, r, color, dashed = false) {
    const segs = 20;
    g.fillStyle = color;
    for (let i = 0; i < segs; i++) {
      if (dashed && i % 2 === 0) continue;
      const a = (i / segs) * Math.PI * 2;
      const [pu, pv] = this.w.px([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]);
      g.fillRect(Math.round(pu) - 1, Math.round(pv), 2, 1);
    }
  }

  drawGroundCone(g, cx, cy, z, angle, halfArc, r, color) {
    const segs = 12;
    g.fillStyle = color;
    for (let i = 0; i <= segs; i++) {
      const a = angle - halfArc + (halfArc * 2) * (i / segs);
      const [pu, pv] = this.w.px([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]);
      g.fillRect(Math.round(pu), Math.round(pv), 2, 1);
      if (i === 0 || i === segs) {
        for (let k = 1; k < 5; k++) {
          const [ru, rv] = this.w.px([cx + Math.cos(a) * (r * k / 5), cy + Math.sin(a) * (r * k / 5), z]);
          g.fillRect(Math.round(ru), Math.round(rv), 1, 1);
        }
      }
    }
  }

  step(dt, keys = [0, 0]) {
    this.t += dt;
    this.shake = Math.max(0, this.shake - dt * 18);
    this.invuln = Math.max(0, this.invuln - dt);
    this.hurtFlash = Math.max(0, this.hurtFlash - dt);
    this.levelUpFx = Math.max(0, this.levelUpFx - dt);
    this.globalTeleCd = Math.max(0, this.globalTeleCd - dt);
    this.cooldowns.spin = Math.max(0, this.cooldowns.spin - dt);
    this.cooldowns.thrust = Math.max(0, this.cooldowns.thrust - dt);
    this.cooldowns.dodge = Math.max(0, this.cooldowns.dodge - dt);
    if (this.toast) { this.toast.life -= dt; if (this.toast.life <= 0) this.toast = null; }
    if (this.buffer) { this.buffer.t -= dt; if (this.buffer.t <= 0) this.buffer = null; }
    if (this.hitStop > 0) { this.hitStop -= dt; return; }
    if (this.charging) this.chargeT = Math.min(0.65, this.chargeT + dt);

    // Bench resting heals HP cleanly
    if (this.w.seat && this.hp < this.maxHp) {
      this.healTick += dt;
      if (this.healTick >= 0.85) {
        this.healTick = 0;
        const gain = Math.min(12, this.maxHp - this.hp);
        this.hp += gain;
        const [hu, hv] = this.w.px(this.w.p);
        this.sfx.play("heal"); this.spawnSparks(hu, hv - 12, 5, "#9cf8c4");
      }
    }

    // Consume buffered input cleanly when idle
    if (!this.action && !this.charging && this.buffer) {
      const b = this.buffer; this.buffer = null;
      this.startAction(b.kind, b.aimScreen);
    }

    // Hero action / movement + GROUND-COORDINATE HITBOXES (Astra spec!)
    if (this.action) {
      const a = this.action;
      a.t += dt;
      const p = a.t / a.dur;
      if (a.kind === "dodge") {
        const [dx, dy] = this.dirVec(a.dir);
        this.w.move(dx * 6.6 * dt, dy * 6.6 * dt);
      } else if (a.kind === "thrust" && p >= 0.16 && p <= 0.68) {
        const [dx, dy] = this.dirVec(a.dir);
        this.w.move(dx * (4.0 + a.charge * 3.8) * dt, dy * (4.0 + a.charge * 3.8) * dt);
      } else if (a.kind === "spin") {
        this.w.dir = (a.dir + Math.floor(p * 8)) % 8;
      }

      // Hit windows aligned to Astra timings
      const hitWin = a.kind === "slash" ? (a.t >= 0.10 && a.t <= 0.24)
        : (a.kind === "thrust" ? (a.t >= 0.12 && a.t <= 0.30)
          : (a.kind === "spin" && a.t >= 0.12 && a.t <= 0.38));

      if (hitWin) {
        const wp = this.weapon;
        const [fx, fy] = this.dirVec(a.dir);
        const [sdx, sdy] = this.screenDirVec(a.dir);
        const hx = this.w.p[0], hy = this.w.p[1], hz = this.w.p[2];
        const slashReach = 1.35 + wp.reachM;
        const spinRadius = 1.55 + wp.reachM;
        const thrustLen = 1.50 + a.charge * 0.90 + wp.reachM;
        const cosHalf = Math.cos((50 * Math.PI) / 180); // 100° cone

        for (const e of this.enemies) {
          if (e.dead || a.hit.has(e.id)) continue;
          // STRICT vertical height check (prevents hitting across bridge/ground levels!)
          if (Math.abs(e.z - hz) > 0.65) continue;
          const dx = e.x - hx, dy = e.y - hy;
          const d = Math.hypot(dx, dy);
          let hit = false;
          if (a.kind === "spin") {
            hit = d <= spinRadius + (e.boss ? 0.35 : 0.15);
          } else if (a.kind === "slash") {
            const dot = d > 0.01 ? (dx * fx + dy * fy) / d : 1;
            hit = d <= slashReach + (e.boss ? 0.35 : 0.15) && dot >= cosHalf;
          } else if (a.kind === "thrust") {
            const fwd = dx * fx + dy * fy;
            const side = Math.abs(-dx * fy + dy * fx);
            hit = fwd >= -0.2 && fwd <= thrustLen + (e.boss ? 0.35 : 0.15) && side <= 0.45 + (e.boss ? 0.25 : 0.15);
          }
          if (!hit || !this.hasLOS([hx, hy, hz], [e.x, e.y, e.z])) continue;

          a.hit.add(e.id);
          const base = this.atk + wp.atk;
          let dmg = a.kind === "spin" ? Math.round(base * 1.50) : (a.kind === "thrust" ? Math.round(base * (1.25 + a.charge * 1.25)) : base);
          // Shield Bud frontal 50% reduction when closed!
          let guarded = false;
          if (e.kind === "shield" && e.vulnT <= 0 && d > 0.05) {
            const fromFront = ((-dx / d) * e.dirX + (-dy / d) * e.dirY) > 0.35;
            if (fromFront) { dmg = Math.max(1, Math.round(dmg * 0.5)); guarded = true; }
          }
          e.hp = Math.max(0, e.hp - dmg);
          e.flash = 0.15;
          e.rx = sdx * (guarded ? 2 : (a.kind === "thrust" ? 9 + a.charge * 5 : 6));
          e.ry = sdy * (guarded ? 1 : (a.kind === "thrust" ? 5 + a.charge * 3 : 3));
          const [eu, ev] = this.w.px([e.x, e.y, e.z]);
          this.shake = guarded ? 0.8 : (a.charge >= 0.65 ? 3.2 : (a.kind === "spin" ? 2.2 : 1.3));
          if (a.charge >= 0.65 && !guarded) this.hitStop = 0.04;
          this.spawnSparks(eu, ev - 7, guarded ? 4 : (a.charge >= 0.65 ? 10 : 6), guarded ? "#d8dce0" : (a.kind === "spin" ? wp.spin : wp.spark));
          this.popup(eu, ev - (e.boss ? 26 : 18), guarded ? `半減 -${dmg}` : `-${dmg}`, guarded ? "#cbd5e1" : (a.charge >= 0.65 ? wp.edge : wp.core));
          if (e.hp <= 0) {
            e.dead = true; this.defeatedIds.add(e.id); this.kills++;
            this.sfx.play("kill");
            this.spawnSparks(eu, ev - 6, e.boss ? 18 : 9, "#a8ea82");
            this.drops.push({ x: e.x, y: e.y, z: e.z, gold: e.boss ? 30 : 12, xp: e.boss ? 80 : 28, life: 30 });
            if (e.boss) this.notify("大苔撃破！ +30G", 2.2);
            this.saveNow();
          } else {
            this.sfx.play(guarded ? "guard" : (a.charge >= 0.65 ? "bigHit" : "hit"));
          }
        }
      }
      if (a.t >= a.dur) this.action = null;
    } else if (this.charging) {
      if (keys[0] || keys[1]) this.w.step(dt * 0.60, keys); // Astra: 60% move speed while charging
    } else {
      this.w.step(dt, keys);
    }

    // Projectiles (Pod Shooter seeds)
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.life -= dt;
      const nx = pr.x + pr.vx * dt, ny = pr.y + pr.vy * dt;
      if (this.w.ground.cell([nx, ny, pr.z], 0.45) < 0 || pr.life <= 0) {
        const [pu, pv] = this.w.px([pr.x, pr.y, pr.z]);
        this.spawnSparks(pu, pv - 6, 4, "#d8f098");
        this.projectiles.splice(i, 1);
        continue;
      }
      pr.x = nx; pr.y = ny;
      const d = Math.hypot(this.w.p[0] - pr.x, this.w.p[1] - pr.y);
      if (d < 0.45 && Math.abs(this.w.p[2] - pr.z) < 0.65 && this.invuln <= 0) {
        this.damagePlayer(10);
        this.projectiles.splice(i, 1);
      }
    }

    // Enemy AI (shared FSM + staggered telegraphs >= 0.25s!)
    for (const e of this.enemies) {
      if (e.dead) continue;
      e.flash = Math.max(0, e.flash - dt);
      e.vulnT = Math.max(0, e.vulnT - dt);
      e.rx *= Math.pow(0.002, dt); e.ry *= Math.pow(0.002, dt);
      e.atkCd = Math.max(0, e.atkCd - dt);
      const dx = this.w.p[0] - e.x, dy = this.w.p[1] - e.y;
      const d = Math.hypot(dx, dy);
      const sameFloor = Math.abs(this.w.p[2] - e.z) <= 0.7;

      if (e.telegraph > 0) {
        e.telegraph -= dt;
        // Pod Shooter locks aim for final 0.35s so side-stepping always works!
        if (e.kind === "shooter" && e.telegraph > 0.35 && d > 0.05) {
          e.teleAngle = Math.atan2(dy, dx); e.dirX = dx / d; e.dirY = dy / d;
        }
        if (e.telegraph <= 0) {
          if (e.kind === "shooter") {
            this.sfx.play("shoot");
            this.projectiles.push({ x: e.x, y: e.y, z: e.z, vx: Math.cos(e.teleAngle) * 4.4, vy: Math.sin(e.teleAngle) * 4.4, life: 1.6 });
            e.atkCd = 2.4;
          } else if (e.teleKind === "cone") {
            // Shield Bud bash / Boss fan sweep!
            const r = e.boss ? 2.4 : 1.5;
            const halfArc = e.boss ? (60 * Math.PI) / 180 : (40 * Math.PI) / 180;
            const ang = Math.atan2(dy, dx);
            const diff = Math.abs(Math.atan2(Math.sin(ang - e.teleAngle), Math.cos(ang - e.teleAngle)));
            if (d <= r && diff <= halfArc && sameFloor && this.invuln <= 0) this.damagePlayer(e.boss ? 22 : 12);
            e.vulnT = e.boss ? 1.4 : 1.0; // generous punish window!
            e.atkCd = e.boss ? 2.2 : 2.3;
          } else {
            // Circle stomp (Slime / Boss)
            const r = e.boss ? 1.55 : 1.1;
            if (d <= r && sameFloor && this.invuln <= 0) this.damagePlayer(e.boss ? 14 : 8);
            e.atkCd = e.boss ? 2.0 : 2.2;
          }
        }
        continue;
      }

      if (this.t < 1.2 || e.vulnT > 0) continue; // opening grace / open-shell punish window!
      if (d > 0.05 && sameFloor && d < 4.5) { e.dirX = dx / d; e.dirY = dy / d; }

      if (e.kind === "shooter") {
        if (sameFloor && d < 4.8 && e.atkCd <= 0 && this.globalTeleCd <= 0 && this.hasLOS([e.x, e.y, e.z], this.w.p)) {
          e.telegraph = 0.90; e.teleMax = 0.90; e.teleKind = "line"; e.teleAngle = Math.atan2(dy, dx);
          this.globalTeleCd = 0.30;
        }
      } else if (e.kind === "shield") {
        if (sameFloor && d < 1.55 && e.atkCd <= 0 && this.globalTeleCd <= 0) {
          e.telegraph = 0.90; e.teleMax = 0.90; e.teleKind = "cone"; e.teleAngle = Math.atan2(dy, dx);
          this.globalTeleCd = 0.30;
        } else if (sameFloor && d < 3.4 && d > 1.1) {
          const np = this.w.ground.step([e.x, e.y, e.z], (dx / d) * 0.72 * dt, (dy / d) * 0.72 * dt);
          e.x = np[0]; e.y = np[1]; e.z = np[2];
        }
      } else if (e.boss) {
        if (sameFloor && d < 2.2 && e.atkCd <= 0 && this.globalTeleCd <= 0) {
          const doSweep = e.hp < e.maxHp * 0.75 && Math.random() < 0.55;
          e.teleKind = doSweep ? "cone" : "circle";
          e.telegraph = doSweep ? 1.25 : 0.90; e.teleMax = e.telegraph; e.teleAngle = Math.atan2(dy, dx);
          this.globalTeleCd = 0.35;
        } else if (sameFloor && d < 3.8 && d > 1.2) {
          const np = this.w.ground.step([e.x, e.y, e.z], (dx / d) * 0.78 * dt, (dy / d) * 0.78 * dt);
          e.x = np[0]; e.y = np[1]; e.z = np[2];
        }
      } else {
        if (sameFloor && d < 1.25 && e.atkCd <= 0 && this.globalTeleCd <= 0) {
          e.telegraph = 0.75; e.teleMax = 0.75; e.teleKind = "circle";
          this.globalTeleCd = 0.28;
        } else if (sameFloor && d < 3.5 && d > 0.95) {
          const np = this.w.ground.step([e.x, e.y, e.z], (dx / d) * 0.92 * dt, (dy / d) * 0.92 * dt);
          e.x = np[0]; e.y = np[1]; e.z = np[2];
        } else {
          e.wanderT -= dt;
          if (e.wanderT <= 0) {
            e.wanderT = 2.0 + Math.random() * 1.4;
            const a = Math.random() * Math.PI * 2;
            const tx = e.homeX + Math.cos(a) * 0.8, ty = e.homeY + Math.sin(a) * 0.8;
            const dd = Math.hypot(tx - e.x, ty - e.y) || 1;
            e.wx = (tx - e.x) / dd * 0.30; e.wy = (ty - e.y) / dd * 0.30;
          }
          const np = this.w.ground.step([e.x, e.y, e.z], e.wx * dt, e.wy * dt);
          e.x = np[0]; e.y = np[1]; e.z = np[2];
        }
      }
    }

    // Drops pickup
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const dr = this.drops[i]; dr.life -= dt;
      if (Math.hypot(this.w.p[0] - dr.x, this.w.p[1] - dr.y) < 1.25 && Math.abs(this.w.p[2] - dr.z) < 0.7) {
        this.gold += dr.gold; this.sfx.play("coin");
        this.notify(`+${dr.gold}G / +${dr.xp}XP`, 1.4);
        this.grantXp(dr.xp);
        this.drops.splice(i, 1);
        this.saveNow();
      } else if (dr.life <= 0) this.drops.splice(i, 1);
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i]; s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 120 * dt;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }
    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].life -= dt; this.popups[i].y -= dt * 20;
      if (this.popups[i].life <= 0) this.popups.splice(i, 1);
    }
  }

  damagePlayer(dmg) {
    this.hp = Math.max(0, this.hp - dmg);
    this.hurtFlash = 0.22; this.invuln = 0.65; this.shake = 2.8;
    this.sfx.play("hurt");
    const [hu, hv] = this.w.px(this.w.p);
    this.popup(hu, hv - 38, `-${dmg}`, "#ff7a66", true);
    if (this.hp <= 0) {
      this.hp = this.maxHp;
      this.notify("HP全回復（ベンチでも回復可）", 2.0);
    }
  }

  blitClipped(g, sx, sy, worldP, footY, mood, bias = 0.14, sz = 48, flash = false) {
    const { width: W, height: H } = this.w.meta;
    const im = this.sg.getImageData(0, 0, sz, sz), a = im.data;
    const [rawR, rawG, rawB] = this.w.shine(sx + sz / 2, sy + footY - 8, mood);
    // Lift minimum ambient floor on night/sunset so enemies stay readable on dark stone/bridge!
    const minL = mood === "night" ? 0.68 : (mood === "sunset" ? 0.84 : 0.90);
    const r1 = Math.max(minL, rawR * (mood === "sunset" ? 1.06 : 1.0));
    const g1 = Math.max(minL * 0.98, rawG);
    const b1 = Math.max(minL * (mood === "sunset" ? 0.90 : 1.02), rawB);
    const own = (worldP[0] - worldP[1]) * S38 + worldP[2] * 0.5;
    for (let y = 0; y < sz; y++) for (let x = 0, k = y * sz * 4; x < sz; x++, k += 4) {
      if (!a[k + 3]) continue;
      const q = sx + x, r = sy + y;
      const d = q >= 0 && r >= 0 && q < W && r < H ? this.w.depth[r * W + q] : 0;
      if (d && d / 100 - 64 > own + (footY - y) * 0.5 / (32 * S34) + bias) a[k + 3] = 0;
      if (flash) { a[k] = 255; a[k + 1] = 252; a[k + 2] = 236; }
      else { a[k] = Math.min(255, a[k] * r1); a[k + 1] = Math.min(255, a[k + 1] * g1); a[k + 2] = Math.min(255, a[k + 2] * b1); }
    }
    this.sg.putImageData(im, 0, 0);
    g.drawImage(this.sc, 0, 0, sz, sz, sx, sy, sz, sz);
  }

  betweenEntries(mood) {
    const out = [];

    // Hero + pixel weapon arcs + level-up floor shockwave
    out.push([this.w.near, (g) => {
      const [u, v] = this.w.px(this.w.p);
      g.fillStyle = "rgba(24,18,22,0.34)";
      g.fillRect(Math.round(u) - 7, Math.round(v) - 1, 14, 3);
      g.fillRect(Math.round(u) - 5, Math.round(v) - 2, 10, 5);
      if (this.charging) {
        const ch = Math.min(1, this.chargeT / 0.65);
        this.drawGroundCircle(g, this.w.p[0], this.w.p[1], this.w.p[2], 0.55 + ch * 0.25, ch >= 1 ? this.weapon.edge : "#f2c46a", false);
      }
      if (this.levelUpFx > 0) {
        const lp = 1 - this.levelUpFx / 2.2;
        if (lp < 0.72) {
          g.globalAlpha = Math.max(0, 1 - lp / 0.72);
          this.drawGroundCircle(g, this.w.p[0], this.w.p[1], this.w.p[2], 0.4 + lp * 2.2, "#ffe66b", false);
          this.drawGroundCircle(g, this.w.p[0], this.w.p[1], this.w.p[2], 0.2 + lp * 1.4, "#fffef0", false);
          g.globalAlpha = 1;
        }
      }
      if (this.hurtFlash > 0 && Math.floor(this.hurtFlash * 30) % 2 === 0) g.globalAlpha = 0.55;
      this.w.paint(g, mood);
      g.globalAlpha = 1;

      if (this.action) {
        const a = this.action, p = a.t / a.dur, wp = this.weapon;
        const [sdx, sdy] = this.screenDirVec(a.dir);
        const ang = Math.atan2(sdy, sdx);
        const ox = Math.round(u), oy = Math.round(v - 13);
        const wr = Math.round(wp.reachM * 20);
        if (a.kind === "slash" && a.t >= 0.08 && a.t <= 0.24) {
          // High-contrast dark rim under bright blade smear so slashes POP over bright wood & hit flash!
          pixelArc(g, ox, oy, 26 + wr, 16 + Math.round(wr * 0.5), ang - 0.98 + p * 0.45, ang + 0.88, 5, "#2b1c14");
          pixelArc(g, ox, oy, 26 + wr, 16 + Math.round(wr * 0.5), ang - 0.95 + p * 0.45, ang + 0.85, 3, wp.core);
          pixelArc(g, ox, oy, 30 + wr, 18 + Math.round(wr * 0.5), ang - 0.78 + p * 0.45, ang + 0.78, 2, wp.edge);
          const bx = Math.round(ox + Math.cos(ang + 0.65 - p * 0.4) * (25 + wr));
          const by = Math.round(oy + Math.sin(ang + 0.65 - p * 0.4) * (15 + Math.round(wr * 0.5)));
          g.fillStyle = wp.bladeOut; g.fillRect(bx - 1, by - 1, 3, 3);
          g.fillStyle = wp.blade; g.fillRect(bx, by, 2, 2);
        } else if (a.kind === "thrust" && a.t >= 0.08 && a.t <= 0.30) {
          // Crisp tapered piercing blade lunge + chevron wind cone (no flat "Nyoi-bo" pole!)
          const stepX = Math.cos(ang), stepY = Math.sin(ang);
          const nx = -stepY, ny = stepX;
          const tp = Math.min(1, (a.t - 0.08) / 0.16);
          const reachPx = Math.round(14 + Math.min(14, wr) + tp * (10 + a.charge * 10));
          // Short rigid blade core near the hand (max 12px long!)
          const hiltX = Math.round(ox + stepX * 5), hiltY = Math.round(oy + stepY * 5);
          g.fillStyle = "#3a281c"; g.fillRect(hiltX + Math.round(nx * -3), hiltY + Math.round(ny * -3), 2, 2);
          g.fillRect(hiltX + Math.round(nx * 3), hiltY + Math.round(ny * 3), 2, 2);
          for (let i = 6; i <= Math.min(18, reachPx); i++) {
            const px = Math.round(ox + stepX * i), py = Math.round(oy + stepY * i);
            g.fillStyle = "#2b1c14"; g.fillRect(px - 1, py - 1, 3, 3);
            g.fillStyle = i > 14 ? "#fffef4" : wp.blade; g.fillRect(px, py, 2, 2);
          }
          // Tapered piercing chevron tip + wind needles streaking forward!
          const tipX = ox + stepX * reachPx, tipY = oy + stepY * reachPx;
          const spread = 6 + Math.round(a.charge * 4);
          const drawLine = (x0, y0, x1, y1, col, sz = 1) => {
            const n = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
            g.fillStyle = col;
            for (let k = 0; k <= n; k++) {
              g.fillRect(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), sz, sz);
            }
          };
          drawLine(tipX + stepX * 4, tipY + stepY * 4, tipX - stepX * 12 + nx * spread, tipY - stepY * 12 + ny * spread, "#2b1c14", 2);
          drawLine(tipX + stepX * 4, tipY + stepY * 4, tipX - stepX * 12 - nx * spread, tipY - stepY * 12 - ny * spread, "#2b1c14", 2);
          drawLine(tipX + stepX * 3, tipY + stepY * 3, tipX - stepX * 10 + nx * (spread - 1), tipY - stepY * 10 + ny * (spread - 1), a.charge >= 0.65 ? wp.edge : wp.core, 2);
          drawLine(tipX + stepX * 3, tipY + stepY * 3, tipX - stepX * 10 - nx * (spread - 1), tipY - stepY * 10 - ny * (spread - 1), a.charge >= 0.65 ? wp.edge : wp.core, 2);
          // Thin translucent speed streaks
          drawLine(ox + stepX * 6 + nx * 4, oy + stepY * 6 + ny * 4, tipX - stepX * 4 + nx * 3, tipY - stepY * 4 + ny * 3, wp.edge, 1);
          drawLine(ox + stepX * 6 - nx * 4, oy + stepY * 6 - ny * 4, tipX - stepX * 4 - nx * 3, tipY - stepY * 4 - ny * 3, wp.edge, 1);
          // Bright pixel star flash at tip
          g.fillStyle = "#fffef4";
          g.fillRect(Math.round(tipX + stepX * 3) - 1, Math.round(tipY + stepY * 3) - 1, 3, 3);
        } else if (a.kind === "spin") {
          const aStart = -Math.PI + p * Math.PI * 0.6;
          const aEnd = -Math.PI + p * Math.PI * 2.35;
          pixelArc(g, ox, oy + 4, 34 + wr, 14 + Math.round(wr * 0.4), aStart, aEnd, 2, wp.spin);
          pixelArc(g, ox, oy + 6, 38 + wr, 16 + Math.round(wr * 0.4), aStart + 0.3, aEnd, 1, wp.edge);
        }
      }
    }]);

    // Drops
    for (const dr of this.drops) {
      const near = (dr.x - dr.y) * Math.SQRT1_2 + 0.04;
      out.push([near, (g) => {
        const [u, v] = this.w.px([dr.x, dr.y, dr.z]);
        const bob = Math.round(Math.sin(this.t * 6 + dr.x) * 1.5);
        g.fillStyle = "rgba(24,18,22,0.34)"; g.fillRect(Math.round(u) - 3, Math.round(v), 6, 2);
        g.fillStyle = "#2b2016"; g.fillRect(Math.round(u) - 3, Math.round(v) - 6 + bob, 6, 6);
        g.fillStyle = "#ffd85a"; g.fillRect(Math.round(u) - 2, Math.round(v) - 5 + bob, 4, 4);
        g.fillStyle = "#fffbe0"; g.fillRect(Math.round(u) - 1, Math.round(v) - 4 + bob, 2, 2);
      }]);
    }

    // Projectiles
    for (const pr of this.projectiles) {
      const near = (pr.x - pr.y) * Math.SQRT1_2 + 0.06;
      out.push([near, (g) => {
        const [u, v] = this.w.px([pr.x, pr.y, pr.z]);
        g.fillStyle = "#2b1e16"; g.fillRect(Math.round(u) - 3, Math.round(v) - 9, 6, 6);
        g.fillStyle = "#e8f26a"; g.fillRect(Math.round(u) - 2, Math.round(v) - 8, 4, 4);
      }]);
    }

    // Enemies with exact world-projected telegraphs!
    for (const e of this.enemies) {
      if (e.dead) continue;
      const near = (e.x - e.y) * Math.SQRT1_2 + 0.05;
      out.push([near, (g) => {
        const [u, v] = this.w.px([e.x, e.y, e.z]);
        const ux = Math.round(u + e.rx), vy = Math.round(v + e.ry);
        const sr = e.boss ? 11 : (e.kind === "shield" ? 9 : 7);
        g.fillStyle = "rgba(24,18,22,0.38)";
        g.fillRect(ux - sr, vy - 1, sr * 2, 3);
        g.fillRect(ux - sr + 2, vy - 2, sr * 2 - 4, 5);

        if (e.telegraph > 0) {
          const hot = e.telegraph < 0.25;
          const col = hot ? "#ff6854" : "#f4b84a";
          if (e.teleKind === "line") {
            const steps = 12;
            g.fillStyle = e.telegraph < 0.35 ? "#ff6854" : "#f4b84a";
            for (let k = 1; k <= steps; k++) {
              const dist = k * 0.42;
              const [lu, lv] = this.w.px([e.x + Math.cos(e.teleAngle) * dist, e.y + Math.sin(e.teleAngle) * dist, e.z]);
              g.fillRect(Math.round(lu), Math.round(lv), 2, 1);
            }
          } else if (e.teleKind === "cone") {
            const r = e.boss ? 2.4 : 1.5;
            const halfArc = e.boss ? (60 * Math.PI) / 180 : (40 * Math.PI) / 180;
            this.drawGroundCone(g, e.x, e.y, e.z, e.teleAngle, halfArc, r, col);
          } else {
            this.drawGroundCircle(g, e.x, e.y, e.z, e.boss ? 1.55 : 1.1, col, true);
          }
        }

        // Muse studio_64 production sprite (with subtle living bounce + fallback!)
        const hop = Math.sin(this.t * (e.boss ? 2.4 : 3.4) + e.phase) > 0.55 ? -1 : 0;
        const sprKey = e.kind === "boss"
          ? (e.telegraph > 0 ? (e.teleKind === "cone" ? "boss_sweep" : "boss_stomp") : "boss_idle")
          : e.kind === "shooter" ? (e.telegraph > 0 ? "shooter_tele" : "shooter_idle")
            : e.kind === "shield" ? ((e.vulnT > 0 || e.telegraph > 0) ? "shield_open" : "shield_closed")
              : (e.telegraph > 0 ? "slime_tele" : "slime_idle");
        const bmp = this.sprites[sprKey];
        if (bmp) {
          const sz = e.boss ? 64 : 48, fy = e.boss ? 58 : 42;
          this.sg.clearRect(0, 0, sz, sz);
          this.sg.drawImage(bmp, 0, hop);
          this.blitClipped(g, ux - Math.floor(sz / 2), vy - fy, [e.x, e.y, e.z], fy, mood, 0.14, sz, e.flash > 0);
        } else {
          this.sg.clearRect(0, 0, 48, 48);
          if (e.kind === "shooter") drawPodShooter(this.sg, 24, 36, this.t + e.phase, e.flash, e.telegraph);
          else if (e.kind === "shield") drawShieldBud(this.sg, 24, 36, this.t + e.phase, e.flash, e.telegraph, e.vulnT > 0);
          else drawOrganicSlime(this.sg, 24, 36, this.t + e.phase, e.boss, e.flash > 0, e.flash, e.telegraph);
          this.blitClipped(g, ux - 24, vy - 36, [e.x, e.y, e.z], 36, mood, 0.14, 48, false);
        }

        if (e.hp < e.maxHp || e.boss) {
          const bw = e.boss ? 34 : 22;
          const bx = ux - Math.floor(bw / 2), by = vy - (e.boss ? 45 : 30);
          g.fillStyle = "#221814"; g.fillRect(bx, by, bw, 3);
          g.fillStyle = e.boss ? "#f4a438" : (e.vulnT > 0 ? "#ff98aa" : "#e06444");
          g.fillRect(bx + 1, by + 1, Math.max(0, Math.round((bw - 2) * (e.hp / e.maxHp))), 1);
        }
      }]);
    }
    return out;
  }

  paintFx(g) {
    if (this.levelUpFx > 0) {
      const lp = 1 - this.levelUpFx / 2.2;
      const [hu, hv] = this.w.px(this.w.p);
      const x = Math.round(hu), y = Math.round(hv);
      if (lp < 0.78) {
        const pa = lp < 0.14 ? lp / 0.14 : Math.max(0, 1 - (lp - 0.14) / 0.64);
        const wo = Math.max(4, Math.round(30 * (1 - lp * 0.6)));
        const wm = Math.max(2, Math.round(16 * (1 - lp * 0.6)));
        const wc = Math.max(2, Math.round(6 * (1 - lp * 0.5)));
        g.globalAlpha = pa * 0.28; g.fillStyle = "#ffd64a"; g.fillRect(x - Math.floor(wo / 2), 0, wo, y);
        g.globalAlpha = pa * 0.45; g.fillStyle = "#fff098"; g.fillRect(x - Math.floor(wm / 2), 0, wm, y);
        g.globalAlpha = pa * 0.78; g.fillStyle = "#fffef4"; g.fillRect(x - Math.floor(wc / 2), 0, wc, y);
        g.globalAlpha = pa * 0.85; g.fillStyle = "#fffef0";
        for (let i = 0; i < 8; i++) {
          const sx = x + Math.round(Math.sin(i * 2.1 + this.t * 5) * (wo * 0.42));
          const sy = Math.round(((y - ((this.t * 140 + i * 38) % (y + 30))) + y + 30) % (y + 30)) - 20;
          g.fillRect(sx, sy, 2, 6);
        }
        g.globalAlpha = 1;
      }
      const ba = lp < 0.12 ? lp / 0.12 : (lp > 0.78 ? Math.max(0, 1 - (lp - 0.78) / 0.22) : 1);
      const by = Math.round(y - 58 - Math.sin(Math.min(1, lp * 2.4) * Math.PI * 0.5) * 10);
      g.globalAlpha = ba;
      g.fillStyle = "rgba(30, 20, 28, 0.88)"; g.fillRect(x - 52, by - 13, 104, 25);
      g.fillStyle = "#ffd85a";
      g.fillRect(x - 52, by - 13, 104, 1); g.fillRect(x - 52, by + 11, 104, 1);
      g.fillRect(x - 52, by - 13, 1, 25); g.fillRect(x + 51, by - 13, 1, 25);
      g.fillStyle = "#ffe86a"; g.font = "bold 10px monospace"; g.textAlign = "center";
      g.fillText("★ LEVEL UP ★", x, by - 3);
      g.fillStyle = "#fff8dc"; g.font = "bold 8px monospace";
      g.fillText(`Lv.${this.lv}  HP+20  ATK+5`, x, by + 7);
      g.globalAlpha = 1;
    }
    for (const s of this.sparks) {
      g.fillStyle = s.color;
      g.fillRect(Math.round(s.x), Math.round(s.y), 2, 2);
    }
    g.font = "bold 9px monospace"; g.textAlign = "center";
    for (const pp of this.popups) {
      g.globalAlpha = Math.max(0, Math.min(1, pp.life / pp.maxLife));
      const x = Math.round(pp.x), y = Math.round(pp.y);
      g.fillStyle = "#221814"; g.fillText(pp.text, x + 1, y + 1); g.fillText(pp.text, x - 1, y);
      g.fillStyle = pp.color; g.fillText(pp.text, x, y);
    }
    g.globalAlpha = 1;
  }
}
