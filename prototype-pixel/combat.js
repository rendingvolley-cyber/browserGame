// MOSSVALE Pixel Combat & Vertical Slice Engine (M2/M3/M4 — Astra Architecture)
// - Ground-coordinate (x, y, z + LOS) hitboxes matching drawn telegraphs 1:1
// - 3-area loop: heron_mill (morning hub) -> canal_ridge (sunset choice) -> sluice_gate (night boss)
// - Letter delivery quest, 30G workshop upgrades, 2 non-chaining relics (渡り鈴 / 留め金)
// - Strict schemaVersion:2 save snapshot (v1 migration, .backup fallback, JSON export/import, seeded RNG)
// - True pause on [P]/[Esc], visibilitychange, and gamepaddisconnected
// - Muse studio_64 production sprites for hero, 3 NPCs, 3 enemies, boss, and hero actions

export const SAVE_KEY = "mossvale.pixel.slice.save";
export const BACKUP_KEY = "mossvale.pixel.slice.save.backup";
export const SAVE_SCHEMA = 2;

export const AREAS = {
  litna_town: {
    id: "litna_town", name: "リトナ宿場町", mood: "morning", seamless: true,
    sceneId: "litna_town_v3",
    spawn: [-7.0, -9.2, -0.9], portalEast: [20.2, 1.0, 0.40], portalWest: null,
    enemies: [],
  },
  riverside_meadow: {
    id: "riverside_meadow", name: "川縁の草原", mood: "morning", seamless: true,
    sceneId: "riverside_meadow_v2",
    spawn: [-14.0, 1.0, 0.0], portalWest: [-22.6, 1.0, 0.0], portalEast: [18.0, 8.5, 1.0],
    enemies: [
      { id: "rm_slime_solo", kind: "slime", x: -8.75, y: 1.0, z: 0.0, hp: 35, def: 0, atk: 8, name: "苔スライム" },
      { id: "rm_slime_p1", kind: "slime", x: -1.75, y: -2.25, z: 0.0, hp: 43, def: 2, atk: 10, name: "苔スライム" },
      { id: "rm_slime_p2", kind: "slime", x: 0.75, y: -3.25, z: 0.0, hp: 43, def: 2, atk: 10, name: "苔スライム" },
      { id: "rm_shooter_p3", kind: "shooter", x: 2.25, y: -0.5, z: 0.0, hp: 48, def: 2, atk: 10, name: "莢射ち虫" },
      { id: "rm_shield_c1", kind: "shield", x: 9.5, y: 7.0, z: 1.0, hp: 64, def: 5, atk: 11, name: "盾蕾" },
    ],
  },
  mossvale_valley: {
    id: "mossvale_valley", name: "モスヴェール谷", mood: "morning", seamless: true,
    spawn: [1.45, -7.25, 0.03], portalEast: [6.0, 5.0, 0.03], portalWest: null,
    enemies: [
      { id: "mv_slime_terrace", kind: "slime", x: -7.4, y: -5.5, z: 1.03, hp: 35, def: 0, atk: 8, name: "苔スライム" },
      { id: "mv_slime_jetty", kind: "slime", x: -8.0, y: -3.5, z: 1.0, hp: 35, def: 0, atk: 8, name: "苔スライム" },
      { id: "mv_slime_bridge", kind: "slime", x: 6.0, y: 5.0, z: 0.03, hp: 43, def: 2, atk: 10, name: "苔スライム" },
      { id: "mv_slime_east", kind: "slime", x: 9.0, y: 5.2, z: 0.03, hp: 43, def: 2, atk: 10, name: "苔スライム" },
      { id: "mv_shield_east", kind: "shield", x: 9.2, y: 8.6, z: 0.0, hp: 74, def: 6, atk: 12, name: "盾蕾" },
      { id: "mv_shooter_east", kind: "shooter", x: 13.4, y: 9.2, z: 0.0, hp: 48, def: 2, atk: 10, name: "莢射ち虫" },
      { id: "mv_boss", kind: "boss", x: 11.0, y: 11.6, z: 0.0, hp: 520, def: 6, atk: 16, name: "大苔スライム" },
    ],
  },
  mist_forest: {
    id: "mist_forest", name: "霧杉の森", mood: "morning", seamless: true,
    sceneId: "mist_forest_v5",
    spawn: [-16.2, -23.0, 0.0], portalWest: [-14.0, -26.0, 0.0], portalEast: [11.3, 22.7, 2.24],
    ferryLanding: [10.2, -17.2, -0.56],
    chests: [
      { id: "mf_waterfall_chest", name: "白糸の宝箱", pos: [-17.0, -2.0, 1.0], gold: 30, potions: 1 },
    ],
    enemies: [
      { id: "mf_wolf_1", kind: "slime", x: 6.5, y: -1.5, z: 0.44, hp: 59, def: 6, atk: 12, name: "霧狼" },
      { id: "mf_wolf_2", kind: "slime", x: 10.0, y: 0.0, z: 0.44, hp: 59, def: 6, atk: 12, name: "霧狼" },
      { id: "mf_wolf_3", kind: "slime", x: 1.0, y: 13.0, z: 0.44, hp: 59, def: 6, atk: 12, name: "霧狼" },
      { id: "mf_wolf_4", kind: "slime", x: 15.5, y: 7.5, z: 0.44, hp: 59, def: 6, atk: 12, name: "霧狼" },
      { id: "mf_bee_1", kind: "shooter", x: -16.0, y: -6.0, z: 1.0, hp: 52, def: 4, atk: 13, name: "蜜羽" },
      { id: "mf_vine_1", kind: "shield", x: 16.7, y: 12.0, z: 0.44, hp: 112, def: 10, atk: 15, elite: "white_wolf", name: "精鋭・白霧狼" },
    ],
  },
  old_mine: {
    id: "old_mine", name: "旧鉱山（荷捌き場）", mood: "night", seamless: false,
    sceneId: "old_mine_v2",
    spawn: [-1.4, -6.6, 0.03], portalWest: [-1.4, -8.2, 0.03], portalEast: null,
    enemies: [
      { id: "om_iron_bud", kind: "shield", x: -2.0, y: 0.8, z: 0.0, hp: 140, def: 12, atk: 16, elite: "iron_bud", name: "精鋭・鉄蕾" },
      { id: "om_soot_lamp", kind: "shooter", x: 2.4, y: -1.8, z: 0.0, hp: 72, def: 8, atk: 16, name: "煤灯" },
      { id: "om_bell_eater", kind: "boss", x: 0.6, y: 1.8, z: 0.0, hp: 980, def: 10, atk: 18, name: "鐘喰い" },
    ],
  },
  heron_mill: {
    id: "heron_mill", name: "水車村 Heron Mill", mood: "morning",
    spawn: [1.45, -7.25, 0.03], portalEast: [3.95, 4.95, 0.48], portalWest: null,
    enemies: [
      { id: "hm_slime_jetty", kind: "slime", x: 3.35, y: -6.45, z: -0.18, hp: 60 },
      { id: "hm_slime_terrace", kind: "slime", x: -5.15, y: -2.85, z: 0.0, hp: 60 },
    ],
  },
  canal_ridge: {
    id: "canal_ridge", name: "水路と尾根", mood: "sunset",
    spawn: [-1.8, -6.5, 0.0], portalWest: [-1.8, -9.8, 0.0], portalEast: [-0.8, 6.2, 0.0],
    enemies: [
      { id: "cr_slime_1", kind: "slime", x: 3.6, y: -1.8, z: 0.4, hp: 60 },
      { id: "cr_shooter_1", kind: "shooter", x: -8.6, y: -2.0, z: 1.0, hp: 48 },
      { id: "cr_shield_1", kind: "shield", x: 3.4, y: 4.4, z: 0.4, hp: 84 },
      { id: "cr_slime_2", kind: "slime", x: -0.8, y: 1.2, z: 0.0, hp: 60 },
    ],
  },
  sluice_gate: {
    id: "sluice_gate", name: "水門前", mood: "night",
    spawn: [-2.6, -3.6, 0.0], portalWest: [-2.2, -6.4, 0.0], portalEast: null,
    enemies: [
      { id: "sg_shield_guard", kind: "shield", x: -2.0, y: 0.8, z: 0.0, hp: 84 },
      { id: "sg_shooter_guard", kind: "shooter", x: 2.4, y: -1.8, z: 0.0, hp: 48 },
      { id: "sg_boss", kind: "boss", x: 0.6, y: 1.8, z: 0.0, hp: 520 },
    ],
  },
};

export const WEAPONS = [
  { id: "fox_frost", name: "白狐の氷剣", atk: 4, reachM: 0.15, core: "#f6fcff", edge: "#58dcff", spin: "#b8f6ff", spark: "#a8f0ff", blade: "#e8f8ff", bladeOut: "#2a567a" },
  { id: "iron", name: "鉄剣", atk: 0, reachM: 0.0, core: "#fff8d6", edge: "#ffd25a", spin: "#9efae6", spark: "#ffe88a", blade: "#e8f2ff", bladeOut: "#4c5a6c" },
  { id: "gold", name: "黄金大剣", atk: 16, reachM: 0.45, core: "#fffef0", edge: "#ffaa2b", spin: "#ffe46a", spark: "#ffd64a", blade: "#fff0a8", bladeOut: "#7a4d12" },
];

export const CAPES = [
  { id: "ice", name: "氷狐標準", tint: null },
  { id: "moss", name: "森マント", tint: [0.34, 1.05, 0.52] },
  { id: "cobalt", name: "蒼マント", tint: [0.32, 0.68, 1.24] },
];

export const RELICS = {
  bell: { id: "bell", name: "渡り鈴", desc: "回避時に風撃(14 dmg)" },
  clasp: { id: "clasp", name: "留め金", desc: "回転斬り0.8s後に追撃(22 dmg)" },
};

import { buildCapeMask, applyPaletteWithMask } from "./character-composer.js";
import {
  PRE_P1_BACKUP_KEY, P1_PROPS, P1_SLIME_TARGET_KILLS,
  createDefaultP1, normalizeP1, addLog, recordSettlement, checkERankPromotion,
  grantCopper, getRumorSummary, buildNpcDialog,
} from "./p1-story.js";
import {
  LEVEL_CAP_CH1, nextXpForLevel, calcDamage,
  JOBS_P2, SKILLS_P2, PASSIVES_P2, GIFTS_P2, ITEMS_P2, ITEM_BY_ID,
  createNewP2, createDefaultP2, normalizeP2, getActiveLoadout, getCombatStats,
  unlockPassive, unlockGift, checkSpellbladeEligible, syncP2History,
  grantStarterJob, grantJobAchievement, getSkillPoints,
  isSkillAllowedForJob, syncEquippedSkillsForJob,
} from "./p2-progression.js?v=ch1v46";
import {
  ALLIES_P3, MASTERWORK_IDS,
  createDefaultP3, normalizeP3, pushFeed, recordCraftProgress, getTotalCerts,
} from "./p3-chapter.js";

const S38 = Math.sqrt(3 / 8);
const S34 = Math.sqrt(0.75);

export class PixelAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
    this.sfxGain = null;
    this.ambGain = null;
    this.ambSrc = null;
    this.ambFilter = null;
    this.ambArea = null;
    this.noiseBuf = null;
  }
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.85;
      this.master.connect(this.ctx.destination);
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.9;
      this.sfxGain.connect(this.master);
      this.ambGain = this.ctx.createGain();
      this.ambGain.gain.value = 0.0001;
      this.ambGain.connect(this.master);
      // Reusable 2s pink-ish filtered noise buffer for gentle water/wind/cavern beds
      const sr = this.ctx.sampleRate;
      const len = sr * 2;
      this.noiseBuf = this.ctx.createBuffer(1, len, sr);
      const data = this.noiseBuf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.06) * 2.2));
      }
    }
    if (this.ctx.state === "suspended") {
      try { this.ctx.resume(); } catch {}
    }
    return this.ctx;
  }
  setMuted(flag) {
    this.muted = Boolean(flag);
    if (this.master && this.ctx) {
      const t = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.85, t, 0.03);
    }
  }
  duckAmbience(active) {
    if (!this.ambGain || !this.ctx) return;
    const target = this.muted ? 0.0001 : (active ? 0.055 : 0.14);
    this.ambGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.18);
  }
  setAmbience(areaId) {
    if (!areaId) return;
    this.ambArea = areaId;
    if (this.muted) return;
    const c = this.ensure();
    if (!c || !this.noiseBuf) return;
    const profiles = {
      litna_town: { freq: 340, q: 0.7, gain: 0.13 },
      riverside_meadow: { freq: 520, q: 0.9, gain: 0.11 },
      mist_forest: { freq: 290, q: 1.2, gain: 0.14 },
      old_mine: { freq: 135, q: 2.0, gain: 0.16 },
    };
    const pr = profiles[areaId] || profiles.litna_town;
    if (!this.ambSrc) {
      const src = c.createBufferSource();
      src.buffer = this.noiseBuf;
      src.loop = true;
      const flt = c.createBiquadFilter();
      flt.type = "bandpass";
      flt.frequency.value = pr.freq;
      flt.Q.value = pr.q;
      src.connect(flt);
      flt.connect(this.ambGain);
      src.start();
      this.ambSrc = src;
      this.ambFilter = flt;
    } else if (this.ambFilter) {
      this.ambFilter.frequency.setTargetAtTime(pr.freq, c.currentTime, 0.35);
      this.ambFilter.Q.setTargetAtTime(pr.q, c.currentTime, 0.35);
    }
    this.ambGain.gain.setTargetAtTime(pr.gain, c.currentTime, 0.45);
  }
  play(kind) {
    if (this.muted) return;
    const c = this.ensure();
    if (!c || !this.sfxGain) return;
    const t = c.currentTime;
    const out = this.sfxGain;
    if (kind === "bell") {
      // Rich harmonic bronze harbor bell toll (fundamental + metallic partials)
      const partials = [
        [220, 0.18, 2.8],
        [440, 0.09, 2.1],
        [523.25, 0.07, 1.8],
        [659.25, 0.055, 1.4],
        [987.77, 0.03, 0.85],
      ];
      for (const [hz, vol, dur] of partials) {
        const osc = c.createOscillator(), gn = c.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(hz, t);
        gn.gain.setValueAtTime(0.0001, t);
        gn.gain.linearRampToValueAtTime(vol, t + 0.012);
        gn.gain.exponentialRampToValueAtTime(0.0008, t + dur);
        osc.connect(gn); gn.connect(out);
        osc.start(t); osc.stop(t + dur + 0.04);
      }
      return;
    }
    if (kind === "clang") {
      // Sharp boss stagger interrupt metallic clang
      [[420, 0.16, 0.32], [790, 0.11, 0.24], [1180, 0.07, 0.18]].forEach(([hz, vol, dur]) => {
        const osc = c.createOscillator(), gn = c.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(hz, t);
        osc.frequency.exponentialRampToValueAtTime(hz * 0.72, t + dur);
        gn.gain.setValueAtTime(vol, t);
        gn.gain.exponentialRampToValueAtTime(0.0008, t + dur);
        osc.connect(gn); gn.connect(out);
        osc.start(t); osc.stop(t + dur + 0.02);
      });
      return;
    }
    if (kind === "step") {
      const o = c.createOscillator(), gn = c.createGain();
      const base = this.ambArea === "old_mine" ? 130 : (this.ambArea === "mist_forest" ? 96 : 112);
      o.type = "triangle";
      o.frequency.setValueAtTime(base + (Math.random() - 0.5) * 26, t);
      o.frequency.exponentialRampToValueAtTime(52, t + 0.045);
      gn.gain.setValueAtTime(0.028 + Math.random() * 0.012, t);
      gn.gain.exponentialRampToValueAtTime(0.0008, t + 0.05);
      o.connect(gn); gn.connect(out);
      o.start(t); o.stop(t + 0.06);
      return;
    }
    if (kind === "levelup" || kind === "quest") {
      const notes = kind === "quest" ? [587.33, 739.99, 880, 1174.66] : [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((hz, idx) => {
        const osc = c.createOscillator(), gn = c.createGain();
        osc.type = idx === 3 ? "square" : "triangle";
        osc.frequency.setValueAtTime(hz, t + idx * 0.075);
        gn.gain.setValueAtTime(0.0001, t + idx * 0.075);
        gn.gain.linearRampToValueAtTime(idx === 3 ? 0.09 : 0.08, t + idx * 0.075 + 0.015);
        gn.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.075 + (idx === 3 ? 0.52 : 0.20));
        osc.connect(gn); gn.connect(out);
        osc.start(t + idx * 0.075); osc.stop(t + idx * 0.075 + (idx === 3 ? 0.55 : 0.22));
      });
      return;
    }
    const o = c.createOscillator(), g = c.createGain();
    o.connect(g); g.connect(out);
    const map = {
      swing: ["triangle", 360 + (Math.random() - 0.5) * 35, 125, 0.08, 0.095],
      hit: ["square", 240 + (Math.random() - 0.5) * 30, 88, 0.10, 0.11],
      guard: ["triangle", 520, 280, 0.08, 0.08],
      bigHit: ["sawtooth", 290, 52, 0.14, 0.24],
      kill: ["square", 330, 659, 0.09, 0.20],
      hurt: ["sawtooth", 155, 68, 0.10, 0.15],
      dodge: ["sine", 420, 230, 0.06, 0.11],
      shoot: ["sawtooth", 460, 220, 0.06, 0.10],
      coin: ["triangle", 784, 1046, 0.07, 0.18],
      heal: ["sine", 523, 784, 0.06, 0.24],
      echo: ["triangle", 620, 980, 0.08, 0.18],
    };
    const p = map[kind] || map.hit;
    o.type = p[0]; o.frequency.setValueAtTime(p[1], t); o.frequency.exponentialRampToValueAtTime(p[2], t + p[4]);
    g.gain.setValueAtTime(p[3], t); g.gain.exponentialRampToValueAtTime(0.001, t + p[4]);
    o.start(t); o.stop(t + p[4] + 0.01);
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

function drawLine(g, x0, y0, x1, y1, col, sz = 1) {
  const n = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
  g.fillStyle = col;
  for (let k = 0; k <= n; k++) g.fillRect(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), sz, sz);
}

function simpleChecksum(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(16);
}

// Seeded Mulberry32 PRNG (deterministic state saved in schemaVersion:2!)
function nextRand(state) {
  let t = (state.rngState += 0x6D2B79F5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export class PixelCombat {
  constructor(walker, onAreaChange = null) {
    this.w = walker;
    this.onAreaChange = onAreaChange;
    this.sfx = new PixelAudio();
    this.chestsSprites = {};
    if (typeof Image !== "undefined") {
      for (const k of ["closed", "open"]) {
        const im = new Image();
        im.src = `./assets/ui/markers_v1/chest_${k}.png?v=m1`;
        this.chestsSprites[k] = im;
      }
    }
    this.baseWalkSheet = walker.sheet;
    this.baseSitSheet = walker.seats;
    this.walkMask = buildCapeMask(walker.sheet);
    this.sitMask = buildCapeMask(walker.seats);
    this.capeCache = { walk: new Map([["base", walker.sheet]]), sit: new Map([["base", walker.seats]]) };
    this.showPopups = false;
    this.showWalkGrid = false;
    this.walkGoal = null;
    this.invalidClickFx = null;
    this.guidePath = [];
    this.guideTimer = 0;
    this.sc = new OffscreenCanvas(64, 64);
    this.sg = this.sc.getContext("2d", { willReadFrequently: true });
    this.sprites = {};
    this.actionSprites = {};
    this.seqSprites = {};
    this.afterimages = [];
    this.slashCombo = 0; this.comboTimer = 0; this.victoryT = 0;
    this.paused = false; this.pauseReason = "";
    this.saveFailed = false;
    this.p1 = createDefaultP1();
    this.p2 = createDefaultP2();
    this.p3 = createDefaultP3();
    this.playerProjectiles = [];
    this.traps = [];
    this.lastMasteryWinT = -999;
    this.loadedLegacyRaw = null;
    this.senaRef = null;
    this.senaAtkCd = 0;
    this.senaPath = [];
    this.senaPathTimer = 0;
    this.onDialogOpen = null;
    this.onDawnShift = null;
    this.onLedgerOpen = null;
    this.onJobSelectOpen = null;
    this.trialState = null;
    this.bellPulseT = 0;
    this.resetExpedition(true);
  }

  async loadSprites() {
    const names = [
      "slime_idle", "slime_tele", "shooter_idle", "shooter_tele", "shield_closed", "shield_open",
      "boss_idle", "boss_stomp", "boss_sweep",
      "enemy_mist_wolf_idle", "enemy_mist_wolf_tele",
      "enemy_white_wolf_idle", "enemy_white_wolf_tele",
      "enemy_honey_bee_idle", "enemy_honey_bee_tele",
    ];
    await Promise.all(names.map(async (n) => {
      try {
        const r = await fetch(`./enemies/${n}.png`);
        if (r.ok) this.sprites[n] = await createImageBitmap(await r.blob());
      } catch {}
    }));
    const acts = [["slash", "courier_slash"], ["spin", "courier_spin"], ["thrust", "courier_thrust"], ["sit", "courier_sit_pose"]];
    await Promise.all(acts.map(async ([k, f]) => {
      try {
        const r = await fetch(`./chars/${f}.png`);
        if (r.ok) this.actionSprites[k] = await createImageBitmap(await r.blob());
      } catch {}
    }));
  }

  resetExpedition(tryLoad = false) {
    this.areaId = "litna_town";
    this.questStage = "intro"; // intro -> carry -> boss_down -> delivered
    this.route = "canal"; // canal (渡り鈴) | ridge (留め金)
    this.relics = [];
    this.activeRelic = null;
    this.upgrades = { reach: false, hp: false };
    this.lastSummary = "大苔を倒し、水門へ手紙を届ける";
    this.rngState = 20270101;
    this.hp = 100; this.maxHp = 100; this.xp = 0; this.nextXp = 100; this.lv = 1; this.atk = 24; this.gold = 0;
    this.gold = 0; this.kills = 0; this.weaponIdx = 0; this.capeIdx = 0; this.potions = 0;
    this.defeatedIds = new Set();
    this.visitedAreas = new Set(["litna_town", this.areaId]);
    this.action = null; this.buffer = null; this.dodgeBuffer = null;
    this.cooldowns = { spin: 0, thrust: 0, dodge: 0 };
    this.charging = false; this.chargeT = 0; this.pendingCharge = false;
    this.invuln = 0; this.hurtFlash = 0; this.hitStop = 0; this.shake = 0;
    this.levelUpFx = 0; this.bannerTitle = null; this.bannerSub = null; this.healTick = 0; this.globalTeleCd = 0.6;
    this.toast = null; this.sparks = []; this.popups = []; this.drops = []; this.projectiles = []; this.echoes = [];
    this.t = 0; this.revision = 0; this.paused = false; this.pauseReason = "";
    this.p1 = createDefaultP1();
    this.p2 = createNewP2();
    this.p3 = createDefaultP3();
    this.trialState = null;
    this.weaponKind = "sword";
    this.playerProjectiles = []; this.traps = [];
    this.senaAtkCd = 0; this.bellPulseT = 0;
    const baseSt = getCombatStats(1, this.p2, "melee");
    this.maxHp = baseSt.maxHp; this.hp = this.maxHp; this.atk = baseSt.atk;
    const defSpawn = AREAS[this.areaId].spawn;
    const hc = this.w.ground.cell(defSpawn, 0.85);
    if (hc >= 0) { this.w.p = this.w.ground.pos(hc); this.w.dir = 2; }
    this.w.way = []; this.w.seat = null;
    this.applyCapeVisual();
    let loadedEnemies = null;
    if (tryLoad) loadedEnemies = this.loadSave();
    if (loadedEnemies) this.enemies = loadedEnemies;
    else this.spawnAreaEnemies();
    const isFreshOpening = this.areaId === "litna_town" && !this.p1.innLit && this.p1.arrivalStep === "pier";
    if (isFreshOpening) {
      // Spawn cleanly on the wooden pier jetty facing Oru & the dark inn window in NIGHT mood!
      const pierCell = this.w.ground.cell([0.4, -10.8, -0.9], 1.1);
      if (pierCell >= 0) { this.w.p = this.w.ground.pos(pierCell); this.w.dir = 3; }
    }
    if (this.onAreaChange) this.onAreaChange(isFreshOpening ? "night" : AREAS[this.areaId].mood, true);
  }

  get weapon() { return WEAPONS[this.weaponIdx]; }
  get cape() { return CAPES[this.capeIdx]; }
  get area() { return AREAS[this.areaId] || AREAS.litna_town; }
  get objectiveText() {
    const imode = (typeof window !== "undefined" && window.__PIXEL_RPG_INPUT_MODE__) || "keyboard";
    const keyTag = imode === "gamepad" ? "[A]" : (imode === "touch" ? "タップ" : "[E]");
    if (this.areaId === "old_mine") {
      const bossAlive = this.enemies.some(e => e.boss && !e.dead);
      return bossAlive ? "旧鉱山：退避鐘の下の「鐘喰い」を退ける" : "荷捌き場の危険を取り除いた！ リトナへ戻ろう";
    }
    if (this.areaId === "riverside_meadow") {
      const alive = this.enemies.filter(e => !e.dead).length;
      return alive > 0 ? `川縁の草原（残${alive}体）` : "川縁の草原制圧（東の石門から霧杉の森へ）";
    }
    if (this.areaId === "mist_forest") {
      const alive = this.enemies.filter(e => !e.dead).length;
      if (this.p1?.pierLit) return alive > 0 ? `霧杉の森・再訪（残${alive}体）` : "霧杉の森・再訪制圧（[K]で再配置）";
      return alive > 0 ? `霧杉の森（残${alive}体）` : "霧杉の森制圧（東の坑道から旧鉱山へ）";
    }
    const p1 = this.p1;
    if (p1 && (this.areaId === "litna_town" || this.areaId === "mossvale_valley")) {
      if (!p1.innLit) {
        if (p1.arrivalStep === "pier" && !p1.pierBellHeard) return `${keyTag} 桟橋のオルと話す`;
        if (!p1.named) return `${keyTag} 宿屋の扉を開けて、トワに会う`;
        return "宿の灯芯を調べて点灯";
      }
      if (p1.rank === "UNREG") return `${keyTag} ギルドのイサと話す（Fランク登録）`;
      if (p1.markerCleared) {
        if (p1.pierLit) return `リトナ再訪（${p1.rank}・第1章完）`;
        return `自由行動（${p1.rank}・銅板${p1.ringCopper}／端材${p1.reclaimedCopper}）`;
      }
      if (p1.ringCopper > 0 || p1.reclaimedCopper > 0) return "銅板を使う（オル／ガロ／ニイ）";
      return "銅板を探す（セナ／漂着箱／ガロの大鍋）";
    }
    if (this.questStage === "intro") return "ミエルと話す";
    if (this.questStage === "carry") return "大苔を倒し水門へ";
    if (this.questStage === "boss_down") return "ミエルへ報告";
    return "配達完了！自由探索";
  }
  get objectiveTarget() {
    if (this.areaId === "riverside_meadow") {
      const first = this.enemies.find(e => !e.dead);
      return first ? { pos: [first.x, first.y, first.z], label: first.name } : { pos: [16.122, 13.294, 0.0], label: "霧杉の森" };
    }
    const p1 = this.p1;
    if (p1 && (this.areaId === "litna_town" || this.areaId === "mossvale_valley")) {
      if (p1.markerCleared) return null; // Clear guidance markers after first choice!
      if (this.areaId === "litna_town") {
        if (!p1.innLit) {
          if (p1.arrivalStep === "pier" && !p1.pierBellHeard) return { pos: [-0.2, -11.4, -0.9], label: "オル" };
          if (!p1.named) return { pos: [-7.0, -2.0, 0.0], label: "トワ" };
          return { pos: [-6.4, -4.2, 0.0], label: "灯芯" };
        }
        if (p1.rank === "UNREG") return { pos: [3.4, 1.8, 1.0], label: "イサ" };
        if (p1.ringCopper > 0 || p1.reclaimedCopper > 0) return { pos: [-0.2, -11.4, -0.9], label: "オル・ニイ" };
        return { pos: [19.5, 1.0, 0.42], label: "東橋・草原" };
      }
      if (!p1.innLit) return { pos: [-0.55, -5.25, 0.03], label: "灯芯" };
      if (p1.rank === "UNREG") return { pos: [-0.65, -8.55, 0.0], label: "イサ" };
      if (p1.ringCopper > 0 || p1.reclaimedCopper > 0) return { pos: [2.95, -6.85, -0.18], label: "オル・ニイ" };
      return { pos: [0.85, -6.25, 0.03], label: "セナ・浅瀬・ガロ" };
    }
    if (this.areaId === "mist_forest") {
      const alive = this.enemies.filter(e => !e.dead);
      if (alive.length > 0) return { pos: [alive[0].x, alive[0].y, alive[0].z], label: alive[0].name };
      return { pos: [18.0, 30.0, 2.6], label: "旧鉱山" };
    }
    if (this.areaId !== "heron_mill") return null;
    if (this.questStage === "intro" || this.questStage === "boss_down") return { pos: [-1.45, -7.25, 0.03], label: "ミエル" };
    if (this.questStage === "carry") return { pos: [11.0, 11.6, 0.0], label: "大苔・水門" };
    return null;
  }
  get activeBoss() {
    const b = this.enemies.find(e => e.boss && !e.dead);
    if (!b) return null;
    const dist = Math.hypot(this.w.p[0] - b.x, this.w.p[1] - b.y);
    return (dist < 11.5 || b.hp < b.maxHp) ? b : null;
  }

  notify(text, dur = 1.8) { this.toast = { text, life: dur, max: dur }; }

  setPaused(flag, reason = "") {
    this.paused = flag;
    this.pauseReason = flag ? reason : "";
    if (flag) { this.buffer = null; this.dodgeBuffer = null; this.charging = false; this.chargeT = 0; }
  }

  swapBaseSheets(walkBmp, sitBmp) {
    this.baseWalkSheet = walkBmp; this.baseSitSheet = sitBmp;
    this.walkMask = buildCapeMask(walkBmp); this.sitMask = buildCapeMask(sitBmp);
    this.capeCache = { walk: new Map([["base", walkBmp]]), sit: new Map([["base", sitBmp]]) };
    this.applyCapeVisual();
    const [hu, hv] = this.w.px(this.w.p);
    this.spawnSparks(hu, hv - 16, 8, "#fff2b0");
  }

  applyCapeVisual() {
    const cp = this.cape;
    if (!this.capeCache.walk.has(cp.id)) {
      this.capeCache.walk.set(cp.id, cp.tint ? applyPaletteWithMask(this.baseWalkSheet, this.walkMask, cp.tint) : this.baseWalkSheet);
      this.capeCache.sit.set(cp.id, cp.tint ? applyPaletteWithMask(this.baseSitSheet, this.sitMask, cp.tint) : this.baseSitSheet);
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

  usePotion() {
    if ((this.potions || 0) <= 0) { this.notify("回復薬がない（リトナの道具屋ニイで購入可）", 2.2); return false; }
    if (this.hp >= this.maxHp) { this.notify("HPはすでに満タンだ", 1.8); return false; }
    this.potions -= 1;
    const bonus = this.p2?.equippedPassives?.includes("frugal_trade") ? 1.25 : 1.0;
    const amt = Math.round(50 * bonus);
    this.hp = Math.min(this.maxHp, this.hp + amt);
    this.sfx.play("heal");
    const [hu, hv] = this.w.px(this.w.p);
    this.popup(hu, hv - 40, `+${amt}`, "#8bf8a6", true);
    this.notify(`回復薬を使った（+${amt} HP・残り ${this.potions} 本）`, 2.4);
    this.saveNow();
    return true;
  }

  openChest(chestId) {
    const ch = (this.area.chests || []).find(c => c.id === chestId);
    if (!ch || !this.p1) return false;
    if (this.p1.settledIds[ch.id]) {
      this.notify("宝箱はもう空だ", 1.4);
      return false;
    }
    const dist = Math.hypot(this.w.p[0] - ch.pos[0], this.w.p[1] - ch.pos[1]);
    if (dist >= 2.2 || Math.abs(this.w.p[2] - ch.pos[2]) >= 0.85) return false;
    this.p1.settledIds[ch.id] = true;
    const gAmt = ch.gold || 30;
    const pAmt = ch.potions || 0;
    this.gold += gAmt;
    this.potions = (this.potions || 0) + pAmt;
    const [cu, cv] = this.w.px(ch.pos);
    this.popups.push({ x: cu, y: cv - 32, text: `+${gAmt}G${pAmt ? ` / 回復薬+${pAmt}` : ""}`, color: "#ffe49a", life: 1.6, maxLife: 1.6 });
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      this.sparks.push({ x: cu, y: cv - 16, vx: Math.cos(a) * 32, vy: Math.sin(a) * 20 - 24, life: 0.65, color: i % 2 === 0 ? "#ffe49a" : "#ffffff" });
    }
    this.sfx.play("coin");
    this.notify(`${ch.name}を開けた！ +${gAmt}G${pAmt ? `・回復薬×${pAmt}` : ""}`, 2.8);
    this.saveNow();
    return true;
  }

  buyUpgrade(kind) {
    if (this.upgrades[kind]) { this.notify("強化済み"); return false; }
    if (this.gold < 30) { this.notify("30G 必要"); return false; }
    this.gold -= 30;
    this.upgrades[kind] = true;
    if (kind === "hp") { this.maxHp += 10; this.hp = Math.min(this.maxHp, this.hp + 10); this.notify("革補強: 最大HP+10"); this.lastSummary = "工房で革を補強した"; }
    else { this.notify("刃鍛錬: 間合い+0.15m"); this.lastSummary = "工房で刃を鍛えた"; }
    this.sfx.play("quest");
    this.saveNow();
    return true;
  }

  enterArea(targetId, fromDir = "west") {
    const next = AREAS[targetId];
    if (!next) return;
    this.areaId = targetId;
    this.projectiles = []; this.drops = []; this.echoes = [];
    const pos = fromDir === "ferry"
      ? (next.ferryLanding || next.spawn)
      : (fromDir === "east" ? (next.portalEast || next.spawn) : next.spawn);
    const c = this.w.ground.cell(pos, 1.4);
    if (c >= 0) this.w.p = this.w.ground.pos(c);
    this.w.way = []; this.w.seat = null;
    this.spawnAreaEnemies();
    this.lastSummary = fromDir === "ferry" ? `${next.name} に渡し船で到着` : `${next.name} に入った`;
    this.notify(fromDir === "ferry" ? `渡し船で${next.name}に着いた` : next.name, 2.0);
    if (this.onAreaChange) this.onAreaChange(next.mood, true);
    this.saveNow();
  }

  interactNpc(npc) {
    if (this.p1 && (this.areaId === "litna_town" || this.areaId === "mossvale_valley")) {
      const dlg = buildNpcDialog(npc.id, this.p1, this);
      if (dlg && this.onDialogOpen) {
        this.onDialogOpen(npc.id, dlg);
        return;
      }
    }
    if (npc.id === "miel") {
      if (this.questStage === "intro") {
        this.questStage = "carry";
        this.sfx.play("quest");
        this.lastSummary = "大苔を倒し、水門へ手紙を届ける";
        this.notify("ミエル「大苔を倒して、水門へ手紙を届けてね！（階段→上の道→橋の先）」", 3.6);
        this.saveNow();
        return;
      }
      if (this.questStage === "boss_down") {
        this.questStage = "delivered";
        this.hp = this.maxHp;
        this.gold += 40;
        this.sfx.play("levelup");
        this.levelUpFx = 1.6;
        this.lastSummary = "水門配達を完了し、粉挽き小屋が活気を取り戻した";
        this.notify("配達完了！ +40G & 街が復旧した！", 3.4);
        this.saveNow();
        return;
      }
      this.hp = this.maxHp;
      this.sfx.play("heal");
      this.notify(this.questStage === "delivered" ? "ミエル「おかえり！別ルートも試せるよ」" : "ミエル「HP回復したよ。橋の東へどうぞ」", 2.6);
      this.saveNow();
    } else if (npc.id === "mill-worker") {
      this.notify("トマ「メニュー→工房強化(30G)で間合いかHPを強化できるぞ」", 3.0);
    } else {
      this.notify(`${npc.name}「${npc.line}」`, 2.8);
    }
  }

  setPlayerName(rawName, skipped = false) {
    const clean = String(rawName || "").trim().slice(0, 12) || "旅人";
    this.p1.playerName = clean;
    this.p1.named = true;
    this.p1.introSkipped = Boolean(skipped);
    if (!this.p1.innLit) this.p1.arrivalStep = "named";
    addLog(this.p1, {
      id: "arrived_litona",
      kind: "intro",
      actorIds: ["player", "towa"],
      place: "litona",
      method: skipped ? "skip" : "ledger",
      provenance: "身元保証: トワ / 0G",
      witnesses: skipped ? [] : ["towa"],
      result: clean,
      text: `宿帳に「${clean}」と記名（身元保証: トワ / 所持金 0G / 仕事なし）`,
    });
    this.lastSummary = "宿帳に名前を書いた。次は厨房の灯りを戻そう";
    this.notify("宿帳に記名した。まずは暗い厨房の「灯芯」か軒下の予備を調べよう", 3.4);
    this.saveNow();
  }

  lightInn(method = "split") {
    if (this.p1.innLit) { this.notify("宿の窓はすでに灯っている"); return false; }
    const wasNight = this.p1.arrivalStep !== "lit";
    this.p1.innLit = true;
    this.p1.arrivalStep = "lit";
    if (method === "split" || method === "loan") this.p1.wickClueSeen = true;
    this.p1.wickUsed = method;
    if (!this.p1.skills.includes("灯し火")) this.p1.skills.push("灯し火");
    const ok = recordSettlement(this.p1, "towa_lamp", "trust", false);
    if (ok) this.gold += 20;
    addLog(this.p1, {
      id: "towa_lamp",
      kind: "inn_lit",
      actorIds: ["player", "towa"],
      place: "litona_inn",
      method,
      provenance: method === "spare" ? "軒下の予備灯芯" : (method === "loan" ? "貸与灯芯の鑑定" : "濡れた灯芯を裂いた"),
      witnesses: ["towa"],
      result: ok ? "+20G / 灯し火 / 窓点灯" : "灯し火 / 窓点灯",
      text: `トワの宿の厨房が灯った。トワが初めて「${this.p1.playerName}」と呼んだ（+20G）`,
    });
    const [hu, hv] = this.w.px(this.w.p);
    this.spawnSparks(hu, hv - 14, 16, "#ffe87a");
    this.sfx.play("quest");
    this.lastSummary = "宿の窓が点灯し、トワが名前を呼んだ";
    this.levelUpFx = 3.4;
    this.bannerDur = 3.4;
    this.bannerTitle = "宿に灯りが戻った！";
    this.bannerSub = `${this.p1.playerName}、ようこそリトナへ（+20G・「灯し火」）`;
    this.toast = null;
    this.saveNow();
    return true;
  }

  buildInnLitDialog(method = "split") {
    const name = this.p1.playerName || "旅人";
    const stepLines = method === "spare"
      ? [
          "軒下のブリキ缶から、取っておきの乾いた予備芯を取り出してランプに挿し込んだ。",
          "トワに教わった通り、乾いた芯に指先を寄せ、生活魔法『灯し火』を弾く。パチッ――！",
          "小さな種火がすっと移り、油を吸って、暗い厨房と窓がふわりと温かいオレンジ色に灯った。（俺：……本当に指から火が出た！）",
          `助かったよ、${name}！ はい、初任給の20Gだよ。……今夜は冷えたろ。朝までひと眠りしていきな！`,
        ]
      : [
          "爪で濡れた外皮をぐるっと裂く。――あった！ 太い編み目の奥から、白い乾いた糸が顔を出した。",
          "トワに教わった通り、乾いた糸に指先を寄せ、生活魔法『灯し火』を弾く。パチッ――！",
          "小さな種火が乾いた糸へ移り、油を吸って、暗い厨房と窓がふわりと温かいオレンジ色に灯った。（俺：……本当に指から火が出た！）",
          `お見事、${name}！ 濡れた芯を裂いて一発で点けるなんてね。はい、初任給の20Gだよ。……今夜は冷えたろ。朝までひと眠りしていきな！`,
        ];
    return {
      speaker: "トワ（宿主）",
      portrait: "towa",
      lines: stepLines,
      line: stepLines[stepLines.length - 1],
      choices: [
        { id: "sleep_to_morning", label: "一晩休んで翌朝にする（HP全回復）", preview: "夜が明けて、朝のリトナ宿場町から出発します" },
        { id: "close", label: "まだ夜のまま起きている" },
      ],
    };
  }

  handlePierBellClue() {
    this.p1.pierBellHeard = true;
    if (this.p1.arrivalStep === "pier") this.p1.arrivalStep = "inn_door";
    addLog(this.p1, {
      id: "pier_lantern_broken",
      kind: "clue",
      actorIds: ["player", "oru"],
      place: "litona_pier",
      method: "talk",
      provenance: "オルに助けられ、宿を教えてもらった",
      witnesses: ["oru"],
      result: "まずは赤いひさしの宿へ",
      text: "ここは異世界の宿場町リトナ。桟橋のランタンは留め具が折れている。まず宿のトワを訪ねる。",
    });
    this.lastSummary = "赤いひさしの宿でトワを訪ねよう";
    this.notify("赤いひさしの宿で、トワに話をしよう", 3.6);
    this.saveNow();
  }

  beginJobTrial(jobId) {
    const map = { swordsman: "spin", mage: "fireball", hunter: "snipe" };
    const sid = map[jobId];
    if (!sid || !JOBS_P2[jobId]) return false;
    this.trialState = { jobId, skillId: sid, hit: false };
    if (!this.p2.triedJobs) this.p2.triedJobs = [];
    if (!this.p2.triedJobs.includes(jobId)) this.p2.triedJobs.push(jobId);
    const keyTag = (typeof window !== "undefined" && window.__PIXEL_RPG_INPUT_MODE__ === "gamepad") ? "[LB]" : "[2]";
    this.notify(`体験貸与：${keyTag} で「${SKILLS_P2[sid].name}」を試せます！（後でギルドや手帳で就任可）`, 3.8);
    this.saveNow();
    return true;
  }

  chooseGuildJob(jobId) {
    const p1 = this.p1;
    if (!p1.innLit) this.lightInn("loan");
    if (p1.rank === "UNREG") p1.rank = "F";
    if (jobId === "traveler" || !jobId) {
      if (!this.p2.job) p1.jobLabel = "旅人";
      this.notify("Fランク登録完了！（職業欄は空白・旅人のまま。試してからいつでも書けます）", 3.6);
    } else if (JOBS_P2[jobId]?.starter) {
      grantStarterJob(this.p2, jobId, this);
      this.trialState = null;
      this.notify(`Fランク登録完了！ 職業「${JOBS_P2[jobId].name}」（初期2技習得・無料転職可）`, 3.8);
    }
    addLog(p1, {
      id: "register_f",
      kind: "rank",
      actorIds: ["player", "isa", "towa"],
      place: "litona",
      method: "towa_intro",
      provenance: `${p1.jobLabel}・目利き`,
      witnesses: ["isa", "towa"],
      result: "F",
      text: `イサの案内でFランク登録（${p1.jobLabel}・目利き・貸与武具・共同作業台解放）`,
    });
    this.sfx.play("quest");
    this.lastSummary = `Fランク登録完了（${p1.jobLabel}・目利き）`;
    const promoted = checkERankPromotion(p1);
    if (promoted) this.notify("事前実績2件が算入され、Eランクへ昇格！", 3.6);
    this.saveNow();
    return true;
  }

  interactP1Prop(propId) {
    if (propId === "wick") {
      if (this.p1.innLit) { this.notify("灯芯はもう灯っている"); return; }
      this.p1.wickClueSeen = true;
      if (this.onDialogOpen) {
        this.onDialogOpen("hero", {
          speaker: "転生者の手帳（鑑定）",
          portrait: "hero",
          lines: [
            "【濡れたランプの芯】太く編まれた木綿の芯。表面は川の水でぐっしょり濡れている。",
            "俺（雨の日の忘れ物……畳んだ傘の折り目の奥みたいに、太い芯なら中心だけ乾いてるんじゃないか？）",
            "【鑑定結果】外皮を裂けば、中心に「乾いた白い糸」がひと筋だけ残っている！ そこへ種火を当てれば点くはずだ。",
          ],
          line: "外皮を裂けば、中心に「乾いた白い糸」が残っている。そこへ種火『灯し火』を当てれば点くはずだ！",
          choices: [
            { id: "wick_split", label: "外皮を裂いて乾いた芯に火を点ける（+20G・「灯し火」）", preview: "指先の種火を当てて厨房ランプを点す" },
            { id: "wick_spare", label: "やっぱり軒下の予備芯を使う（+20G・「灯し火」）", preview: "濡れた芯を諦め、乾いた予備芯に火を点す" },
            { id: "close", label: "今は閉じておく" },
          ],
        });
      }
      this.saveNow();
      return;
    }
    if (propId === "spare_wick") {
      if (this.p1.innLit) { this.notify("予備はもう使った"); return; }
      this.lightInn("spare");
      if (this.onDialogOpen) this.onDialogOpen("towa", this.buildInnLitDialog("spare"));
      return;
    }
    if (propId === "drift_crate") {
      if (this.p1.settledIds["shallow_crate"]) { this.notify("漂着箱は空だ"); return; }
      const { granted, promoted } = grantCopper(this.p1, "salvage", [], "shallow_crate", "trust", 0, this);
      if (granted) {
        this.sfx.play("quest");
        this.lastSummary = "ニイの焼き印がある漂着箱から「細工用の銅板」を回収した";
        this.notify(promoted ? "漂着箱から銅板を入手！ → Eランク昇格！" : "ニイの漂着箱を回収し「細工用の銅板」を受け取った！", 3.4);
        this.saveNow();
      }
      return;
    }
    if (propId === "guild_board") {
      if (this.onDialogOpen) {
        this.onDialogOpen("board", {
          speaker: "ギルド掲示板（受注不要）",
          line: `・川岸に流れ着いたニイの荷を探しています（セナと討伐／浅瀬から迂回）\n・宿の大鍋を直せる方、手を貸してください（ガロ）\n・店の荷ほどき。目の利く方歓迎（ニイ）\n・桟橋のランタン修理材（細工用の銅板）を求めています（オル）\n・旧鉱山の退避路について協力者を募集しています（討伐／反射板）\n※異なる2件達成でEランク昇格（現在 ${this.p1.postFJobs.length}/2件）。`,
          choices: [{ id: "close", label: "閉じる" }],
        });
      }
    }
  }

  handleP1Choice(choiceId) {
    const p1 = this.p1;
    if (choiceId === "close") return { close: true };
    if (choiceId === "open_ledger") { if (this.onLedgerOpen) this.onLedgerOpen(); return { close: true }; }
    if (choiceId === "open_job_select") { if (this.onJobSelectOpen) this.onJobSelectOpen(); return { close: true }; }
    if (choiceId === "oru_bell_clue") { this.handlePierBellClue(); return { close: true }; }
    if (choiceId === "try_job_swordsman") { this.beginJobTrial("swordsman"); return { close: true }; }
    if (choiceId === "try_job_mage") { this.beginJobTrial("mage"); return { close: true }; }
    if (choiceId === "try_job_hunter") { this.beginJobTrial("hunter"); return { close: true }; }
    if (choiceId === "open_wick") { this.interactP1Prop("wick"); return { close: false }; }
    if (choiceId === "use_spare" || choiceId === "wick_spare") { this.lightInn("spare"); return { openDialog: this.buildInnLitDialog("spare") }; }
    if (choiceId === "wick_split") { this.lightInn("split"); return { openDialog: this.buildInnLitDialog("split") }; }
    if (choiceId === "sleep_to_morning") {
      this.hp = this.maxHp;
      this.sfx.play("heal");
      if (this.onDawnShift) this.onDawnShift();
      this.notify("一晩休んで翌朝になった（HP全回復）", 3.2);
      this.saveNow();
      return { close: true };
    }
    if (choiceId === "open_gear_shop") {
      if (this.onShopOpen) { this.onShopOpen("gear"); return { close: true }; }
      const p2 = this.p2;
      const curMelee = getCombatStats(this.lv, p2, "melee");
      const curRange = getCombatStats(this.lv, p2, "ranged");
      const hpBonus = this.upgrades.hp ? 10 : 0;
      const stock = [
        { id: "buy_coat_patch", itemId: "coat_patch", slot: "coat", label: "補強の旅外套（DEF+2 / HP+8）", cost: 16 },
        { id: "buy_sword_good", itemId: "sword_good", slot: "sword", label: "良質の鋼剣（ATK+4）", cost: 90 },
        { id: "buy_bow_good", itemId: "bow_good", slot: "bow", label: "良質の狩弓（射撃ATK+4）", cost: 90 },
        { id: "buy_coat_good", itemId: "coat_good", slot: "coat", label: "良質の旅外套（DEF+4 / HP+16）", cost: 90 },
        { id: "buy_boots_good", itemId: "boots_good", slot: "boots", label: "良質の革靴（DEF+2 / HP+8）", cost: 90 },
      ];
      const diffPreview = (st) => {
        const fakeP2 = { ...p2, loadouts: p2.loadouts.map((l, i) => i === (p2.activeLoadout === 1 ? 1 : 0) ? { ...l, [st.slot]: st.itemId } : l) };
        const nSt = getCombatStats(this.lv, fakeP2, st.slot === "bow" ? "ranged" : "melee");
        const oSt = st.slot === "bow" ? curRange : curMelee;
        const parts = [];
        if (nSt.atk !== oSt.atk) parts.push(`ATK ${oSt.atk}→${nSt.atk}`);
        if (nSt.def !== oSt.def) parts.push(`DEF ${oSt.def}→${nSt.def}`);
        if (nSt.maxHp !== oSt.maxHp) parts.push(`HP ${oSt.maxHp + hpBonus}→${nSt.maxHp + hpBonus}`);
        return parts.length ? parts.join(" / ") : "変化なし";
      };
      return {
        openDialog: {
          speaker: "ガロ（武器・防具屋）",
          line: `鍛えたての武具が揃ってるぞ！ 装備するとそのまま数値が反映される。（所持金: ${this.gold}G）`,
          choices: [
            ...stock.map(st => {
              const owned = p2?.ownedItems?.includes(st.itemId);
              const dTxt = diffPreview(st);
              return {
                id: st.id,
                label: owned ? `${st.label} — 所持済み` : `${st.label} — ${st.cost}G`,
                disabled: Boolean(owned || this.gold < st.cost),
                preview: owned ? "すでに所有しています（手帳の装備で変更可）" : (this.gold < st.cost ? `${dTxt}｜あと ${st.cost - this.gold}G` : `${dTxt}｜残り ${this.gold - st.cost}G・即装備`),
              };
            }),
            { id: "close", label: "戻る" },
          ],
        },
      };
    }
    if (["buy_coat_patch", "buy_sword_good", "buy_bow_good", "buy_coat_good", "buy_boots_good", "buy_ring_good"].includes(choiceId)) {
      const map = {
        buy_coat_patch: ["coat_patch", "coat", "補強の旅外套", 16],
        buy_sword_good: ["sword_good", "sword", "良質の鋼剣", 90],
        buy_bow_good: ["bow_good", "bow", "良質の狩弓", 90],
        buy_coat_good: ["coat_good", "coat", "良質の旅外套", 90],
        buy_boots_good: ["boots_good", "boots", "良質の革靴", 90],
        buy_ring_good: ["ring_good", "ring", "良質の銅環", 90],
      };
      const [itemId, slot, name, cost] = map[choiceId];
      if (this.gold >= cost && !this.p2.ownedItems.includes(itemId)) {
        this.gold -= cost;
        this.p2.ownedItems.push(itemId);
        this.p2.loadouts[this.p2.activeLoadout === 1 ? 1 : 0][slot] = itemId;
        const cst = getCombatStats(this.lv, this.p2, "melee");
        this.maxHp = cst.maxHp + (this.upgrades.hp ? 10 : 0);
        this.hp = Math.min(this.maxHp, this.hp + 12);
        this.sfx.play("coin");
        this.notify(`「${name}」を購入し装備した！（残り ${this.gold}G）`, 3.0);
        this.saveNow();
      }
      return { close: true };
    }
    if (choiceId === "open_item_shop") {
      if (this.onShopOpen) { this.onShopOpen("item"); return { close: true }; }
      return {
        openDialog: {
          speaker: "ニイ（道具・装飾屋）",
          line: `川まで行くの？ 一本、持ってきなよ。`,
          choices: [
            { id: "buy_potion", label: "回復薬（HP+50）— 8G", disabled: this.gold < 8, preview: this.gold < 8 ? `あと ${8 - this.gold}G` : `残り ${this.gold - 8}G / 回復薬 ${(this.potions || 0) + 1}本（[H]で使用）` },
            { id: "buy_hi_heal", label: "特製スープ（HP全回復）— 18G", disabled: this.gold < 18 || this.hp >= this.maxHp, preview: this.hp >= this.maxHp ? "HPは満タンです" : `残り ${this.gold - 18}G / HP全回復` },
            { id: "buy_ring_good", label: this.p2?.ownedItems?.includes("ring_good") ? "良質の銅環 — 所持済み" : "良質の銅環（ATK+2 DEF+1 HP+10）— 90G", disabled: Boolean(this.p2?.ownedItems?.includes("ring_good") || this.gold < 90), preview: this.gold < 90 ? `あと ${90 - this.gold}G` : "購入後すぐに装備" },
            { id: "close", label: "戻る" },
          ],
        },
      };
    }
    if (choiceId === "buy_potion") {
      if (this.gold >= 8) {
        this.gold -= 8;
        this.potions = (this.potions || 0) + 1;
        this.sfx.play("coin");
        this.notify(`回復薬を購入！（残り ${this.potions} 本・所持金 ${this.gold}G）`, 2.8);
        this.saveNow();
      }
      return { close: true };
    }
    if (choiceId === "buy_hi_heal") {
      if (this.gold >= 18) {
        this.gold -= 18;
        this.hp = this.maxHp;
        this.sfx.play("heal");
        this.notify("特製スープでHP全回復！", 2.6);
        this.saveNow();
      }
      return { close: true };
    }
    if (choiceId === "heal_rest") { this.hp = this.maxHp; this.sfx.play("heal"); this.notify("宿で一息ついた（HP全回復）"); this.saveNow(); return { close: true }; }

    if (choiceId === "register_f") {
      if (this.onJobSelectOpen) { this.onJobSelectOpen(); return { close: true }; }
      this.chooseGuildJob("traveler");
      return { close: true };
    }

    if (choiceId === "garo_pot_repair") {
      const { granted, promoted } = grantCopper(p1, "craft", ["garo"], "garo_pot", "life", 0, this);
      if (granted) {
        if (this.p3) { recordCraftProgress(this.p3, "garo_pot"); pushFeed(this.p3, `${p1.playerName}が宿の大鍋を修理した`); }
        this.sfx.play("quest");
        this.lastSummary = "宿の大鍋を直し、「細工用の銅板」を受け取った";
        this.notify(promoted ? "大鍋修理完了！ 細工用の銅板+1 → Eランク昇格！" : "大鍋修理完了！ 「細工用の銅板」を受け取った（ガロが目撃）", 3.4);
        this.saveNow();
      }
      return { close: true };
    }

    if (choiceId === "craft_reflector") {
      if (!this.p3.reflectorCrafted) {
        this.p3.reflectorCrafted = true;
        this.p3.isaMineDone = true;
        this.p3.isaMineMethod = "reflector";
        this.p3.craftCerts += 1;
        this.p3.title = "坑道の案内人";
        recordCraftProgress(this.p3, "reflector");
        recordSettlement(p1, "isa_mine_reflector", "life", true);
        checkERankPromotion(p1);
        // STRICT: NO kill broadcast for non-combat resolution!
        pushFeed(this.p3, `${p1.playerName}が避難路用の反射板を共同製作（非戦闘解決）`);
        addLog(p1, {
          id: "isa_mine_reflector",
          kind: "mine_resolved",
          actorIds: ["player", "garo", "isa"],
          place: "litona_workshop",
          method: "reflector",
          provenance: "避難路用の反射板（非戦闘）",
          witnesses: ["garo"],
          result: "加工証+1 / 称号「坑道の案内人」",
          text: "イサ「訂正。討伐ではなく、避難路の確保です」（非戦闘で坑道解決・加工証+1）",
        });
        this.sfx.play("levelup");
        this.notify("反射板完成！ 非戦闘で坑道解決・加工証+1・称号「坑道の案内人」", 3.8);
        this.saveNow();
      }
      return { close: true };
    }

    if (choiceId === "nii_shelf_apothecary") {
      if (!this.p3.niiShelfDone) {
        this.p3.niiShelfDone = true;
        this.gold += 30;
        this.p3.craftCerts += 1;
        p1.niiRegular = true;
        recordSettlement(p1, "nii_shelf", "life", true);
        checkERankPromotion(p1);
        unlockPassive(this.p2, "frugal_trade");
        unlockGift(this.p2, "bond_read");
        pushFeed(this.p3, `${p1.playerName}がニイの空いた棚を整頓（+30G・加工証）`);
        addLog(p1, {
          id: "nii_shelf",
          kind: "nii_shelf",
          actorIds: ["player", "nii"],
          place: "litona_market",
          method: "appraisal",
          provenance: "薬棚へ正しく配置",
          witnesses: ["nii"],
          result: "+30G / 加工証+1",
          text: "ニイ「空いた棚」達成！ +30G & 加工証+1",
        });
        this.sfx.play("quest");
        this.notify("「空いた棚」完了！ +30G & 加工証+1", 3.2);
        this.saveNow();
      }
      return { close: true };
    }

    if (choiceId === "nii_shelf_smith") {
      this.p3.niiShelfWrongCount++;
      this.notify("ニイ「そこは工具棚だよ。根の香りが生きているなら薬棚かな？ やり直せるよ」", 3.2);
      return { close: false };
    }

    if (choiceId === "garo_reclaimed") {
      if (p1.reclaimedCopper === 0 && !p1.pierLit) {
        p1.reclaimedCopper = 1;
        addLog(p1, {
          id: `reclaimed_${Date.now()}`,
          kind: "rescue_copper",
          actorIds: ["player", "garo"],
          place: "litona_workshop",
          method: "repeat_repair",
          provenance: "ガロ支給材の端材（転売不可）",
          witnesses: ["garo"],
          result: "打ち直した銅板+1",
          text: "反復修理で「打ち直した銅板」1枚を受け取った（渡し場・指輪専用、売却不可）",
        });
        this.sfx.play("quest");
        this.notify("修理完了！「打ち直した銅板」1枚を受け取った（売却不可）", 3.4);
        this.saveNow();
      }
      return { close: true };
    }

    if (choiceId === "sell_copper") {
      if (p1.ringCopper >= 1) {
        p1.ringCopper -= 1;
        this.gold += 40;
        p1.niiRegular = true;
        if (!p1.firstCopperUse) p1.firstCopperUse = "sell";
        p1.markerCleared = true;
        addLog(p1, {
          id: `sell_copper_${Object.keys(p1.settledIds).length}_${p1.gold}`,
          kind: "copper_use",
          actorIds: ["player", "nii"],
          place: "litona_market",
          method: "sell",
          provenance: ({ battle: "川岸の荷回収", salvage: "浅瀬の拾得", craft: "宿の大鍋修理" }[p1.firstCopperOrigin]) || "細工用の銅板",
          witnesses: ["nii"],
          result: "+40G / 常連注文解放",
          text: "ニイに細工用の銅板を売却（+40G・常連注文解放・買戻し50G）",
        });
        this.sfx.play("coin");
        this.lastSummary = "細工用の銅板を売却し、常連注文が開いた";
        this.notify("細工用の銅板を売却！ +40G（端材修理でもう1枚用意できます）", 3.6);
        this.saveNow();
      }
      return { close: true };
    }

    if (choiceId === "buyback_copper") {
      if (this.gold >= 50) {
        this.gold -= 50;
        p1.ringCopper += 1;
        this.sfx.play("coin");
        this.notify("ニイから細工用の銅板を買い戻した（-50G）", 2.8);
        this.saveNow();
      }
      return { close: true };
    }

    if (choiceId === "craft_bell" || choiceId === "craft_bell_reclaimed") {
      const useReclaimed = choiceId === "craft_bell_reclaimed";
      if ((useReclaimed ? p1.reclaimedCopper : p1.ringCopper) >= 1 && !p1.hasBellRing) {
        if (useReclaimed) p1.reclaimedCopper -= 1;
        else p1.ringCopper -= 1;
        p1.hasBellRing = true;
        if (!p1.firstCopperUse) p1.firstCopperUse = "bell";
        p1.markerCleared = true;
        addLog(p1, {
          id: "craft_bell",
          kind: "copper_use",
          actorIds: ["player", "garo"],
          place: "litona_workshop",
          method: useReclaimed ? "bell_reclaimed" : "bell",
          provenance: useReclaimed ? "打ち直した銅板" : (({ battle: "川岸の荷回収", salvage: "浅瀬の拾得", craft: "宿の大鍋修理" }[p1.firstCopperOrigin]) || "細工用の銅板"),
          witnesses: ["garo"],
          result: "誘い鈴の指輪（[B]集敵）",
          text: "ガロと「誘い鈴の指輪」を作った（[B]で周囲の敵を引き寄せ）",
        });
        this.sfx.play("quest");
        this.lastSummary = "誘い鈴の指輪を完成させ、集敵できるようになった";
        this.notify("「誘い鈴の指輪」完成！ [B] で周囲の敵を引き寄せられる", 3.4);
        this.saveNow();
      }
      return { close: true };
    }

    if (choiceId === "oru_replay_mina") {
      if (this.onChapter1Finale) this.onChapter1Finale(true);
      return { close: true };
    }
    if (choiceId === "give_pier_ring" || choiceId === "give_pier_reclaimed") {
      const useReclaimed = choiceId === "give_pier_reclaimed";
      if (!p1.pierLit && (useReclaimed ? p1.reclaimedCopper : p1.ringCopper) >= 1) {
        if (useReclaimed) p1.reclaimedCopper -= 1;
        else p1.ringCopper -= 1;
        p1.pierLit = true;
        p1.chapter1Complete = true;
        if (!p1.firstCopperUse) p1.firstCopperUse = "pier";
        p1.markerCleared = true;
        const promoted = checkERankPromotion(p1);
        addLog(p1, {
          id: "oru_pier_bell",
          kind: "pier_lit",
          actorIds: ["player", "oru"],
          place: "litona_pier",
          method: useReclaimed ? "reclaimed_copper" : "ring_copper",
          provenance: useReclaimed ? "打ち直した銅板と灯し火" : "細工用の銅板と灯し火",
          witnesses: ["oru"],
          result: "渡し舟再開 / 第1章",
          text: "桟橋のランタンを留め、水面に灯りが縦に二つ並んだ。最初の客（ミナ）が到着！",
        });
        this.toast = null;
        this.bannerDur = 2.6;
        this.bannerTitle = "渡し舟、再開！";
        this.bannerSub = promoted ? "灯りが二つ並んだ・Eランク昇格！" : "水面に灯りが縦に二つ。最初の客が来る！";
        this.levelUpFx = 2.6;
        this.sfx.play("quest");
        this.lastSummary = "渡し舟が再開し、最初の客（ミナ）が到着した";
        if (this.onChapter1Finale) this.onChapter1Finale(false);
        this.saveNow();
      }
      return { close: true };
    }

    if (choiceId === "sena_follow") {
      p1.senaFollowing = true;
      this.notify("セナが同行します！ 川岸のスライムを2体倒そう", 2.8);
      this.saveNow();
      return { close: true };
    }
    if (choiceId === "sena_dismiss") {
      p1.senaFollowing = false;
      if (this.senaRef) this.senaRef.p = [...this.senaRef.homeP];
      this.notify("セナと別れた（いつでも呼び戻せます）", 2.2);
      this.saveNow();
      return { close: true };
    }
    if (choiceId === "stock_invite") {
      this.notify("ニイ「次の仕入れ依頼はP2（対岸の河港）で解放予定！ 今は買い戻しもできるよ」", 3.2);
      return { close: true };
    }
    if (choiceId === "oru_hint") {
      this.notify("オル「セナと荷を探すか、浅瀬の漂着箱、ガロの大鍋修理で『細工用の銅板』が手に入るぞ」", 3.4);
      return { close: true };
    }
    if (choiceId === "finish_mina") {
      this.toast = null;
      this.bannerDur = 4.4;
      this.bannerTitle = "第1章 完 — 渡し場に灯る朝";
      this.bannerSub = "次の待ち合わせは、対岸の河港。";
      this.levelUpFx = 4.4;
      this.sfx.play("levelup");
      this.saveNow();
      return { close: true };
    }
    if (choiceId === "oru_next") {
      this.notify("オル「河港で三十年も人を待つやつがいる。お前さん、ずいぶん待たせたな」", 3.6);
      return { close: true };
    }
    if (choiceId === "show_log") {
      const btn = document.getElementById("btn-menu");
      const panel = document.getElementById("menu-panel");
      if (panel && btn) { panel.classList.add("open"); btn.setAttribute("aria-expanded", "true"); }
      return { close: true };
    }
    return { close: true };
  }

  useBellRing() {
    if (this.paused || !this.p1.hasBellRing || this.p1.bellCooldown > 0) return false;
    this.p1.bellCooldown = 3.2;
    this.bellPulseT = 0.55;
    const [hu, hv] = this.w.px(this.w.p);
    this.spawnSparks(hu, hv - 12, 16, "#9efae6");
    this.sfx.play("echo");
    let pulled = 0;
    for (const e of this.enemies) {
      if (e.dead || Math.abs(e.z - this.w.p[2]) > 0.75) continue;
      const dx = this.w.p[0] - e.x, dy = this.w.p[1] - e.y, d = Math.hypot(dx, dy);
      if (d > 0.9 && d <= 5.5) {
        const pull = Math.min(2.0, d - 0.85);
        const np = this.w.ground.step([e.x, e.y, e.z], (dx / d) * pull, (dy / d) * pull);
        e.x = np[0]; e.y = np[1]; e.z = np[2]; e.flash = 0.12;
        pulled++;
      }
    }
    this.notify(pulled > 0 ? `寄せ鈴が鳴った！（${pulled}体を引き寄せ）` : "寄せ鈴が澄んで響いた", 1.8);
    return true;
  }

  stepSena(dt) {
    const sena = this.senaRef;
    if (!sena) return;
    if (!this.p1.senaFollowing) {
      sena.moving = false;
      sena.walkT = 0;
      return;
    }
    this.senaAtkCd = Math.max(0, this.senaAtkCd - dt);
    this.senaPathTimer -= dt;
    sena.stepDustCd = Math.max(0, (sena.stepDustCd || 0) - dt);
    // Find nearest living non-boss enemy within 5.5m of player
    let target = null, bestD = 5.5;
    for (const e of this.enemies) {
      if (e.dead || e.boss || Math.abs(e.z - this.w.p[2]) > 0.75) continue;
      const d = Math.hypot(e.x - this.w.p[0], e.y - this.w.p[1]);
      if (d < bestD) { bestD = d; target = e; }
    }
    // Catch up gracefully if separated across bridge/obstacles (> 7.5m)
    const distToPlayer = Math.hypot(this.w.p[0] - sena.p[0], this.w.p[1] - sena.p[1]);
    if (distToPlayer > 7.5) {
      const catchCell = this.w.ground.cell([this.w.p[0] - 0.9, this.w.p[1] - 0.5, this.w.p[2]], 1.2);
      if (catchCell >= 0) sena.p = this.w.ground.pos(catchCell);
      this.senaPath = [];
    }
    const goal = target ? [target.x, target.y, target.z] : [this.w.p[0] - 1.1, this.w.p[1] - 0.6, this.w.p[2]];
    const dGoal = Math.hypot(goal[0] - sena.p[0], goal[1] - sena.p[1]);
    if (this.senaPathTimer <= 0 && dGoal > 1.35) {
      this.senaPathTimer = 0.45;
      const rawPath = this.w.ground.path(sena.p, goal, 1.2);
      this.senaPath = rawPath ? rawPath.slice(1) : [];
    }
    let moved = false;
    if (dGoal > (target ? 1.15 : 1.35)) {
      const wp = this.senaPath[0] || goal;
      const dx = wp[0] - sena.p[0], dy = wp[1] - sena.p[1], d = Math.hypot(dx, dy);
      if (d < 0.35 && this.senaPath.length) this.senaPath.shift();
      if (d > 0.05) {
        const spd = target ? 2.6 : 3.2;
        const prevP = sena.p;
        const nextP = this.w.ground.step(prevP, (dx / d) * spd * dt, (dy / d) * spd * dt);
        const movedDist = Math.hypot(nextP[0] - prevP[0], nextP[1] - prevP[1]);
        sena.p = nextP;
        if (movedDist > 0.004) {
          moved = true;
          const [u0] = this.w.px(prevP);
          const [u1, v1] = this.w.px(nextP);
          if (Math.abs(u1 - u0) > 0.05) sena.facingRight = u1 > u0;
          sena.walkT = (sena.walkT || 0) + dt * (target ? 11.5 : 13.0);
          if (sena.stepDustCd <= 0) {
            sena.stepDustCd = 0.24;
            this.spawnSparks(u1, v1 - 2, 2, "rgba(232,218,188,0.75)");
          }
        }
      }
    }
    sena.moving = moved;
    if (!moved) sena.walkT = 0;
    if (target && dGoal <= 1.55 && this.senaAtkCd <= 0) {
      this.senaAtkCd = 1.15;
      const [su, sv] = this.w.px([target.x, target.y, target.z]);
      this.spawnSparks(su, sv - 10, 6, "#ffb0a4");
      this.applySecondaryDamage(target, 14, "#ffb0a4");
    }
  }

  buildSnapshot() {
    this.revision++;
    const core = {
      schemaVersion: SAVE_SCHEMA, mapRev: 5, revision: this.revision,
      savedAt: new Date().toISOString(),
      avatarId: this.avatarId || null,
      areaId: this.areaId, questStage: this.questStage, route: this.route,
      relics: [...this.relics], activeRelic: this.activeRelic, upgrades: { ...this.upgrades },
      lastSummary: this.lastSummary, rngState: this.rngState,
      lv: this.lv, atk: this.atk, hp: this.hp, maxHp: this.maxHp, xp: this.xp, nextXp: this.nextXp,
      gold: this.gold, kills: this.kills, potions: this.potions || 0, weaponIdx: this.weaponIdx, capeIdx: this.capeIdx,
      defeatedIds: [...this.defeatedIds],
      visitedAreas: [...(this.visitedAreas || new Set(["litna_town", this.areaId]))],
      p: [Number(this.w.p[0].toFixed(2)), Number(this.w.p[1].toFixed(2)), Number(this.w.p[2].toFixed(2))],
      dir: this.w.dir,
      cooldowns: { ...this.cooldowns },
      enemies: this.enemies.map(e => ({ ...e })),
      projectiles: this.projectiles.map(pr => ({ ...pr })),
      drops: this.drops.map(dr => ({ ...dr })),
      echoes: this.echoes.map(ec => ({ ...ec })),
      p1: normalizeP1(this.p1),
      p2: normalizeP2(this.p2),
      p3: normalizeP3(this.p3),
    };
    core.checksum = simpleChecksum(JSON.stringify({ lv: core.lv, gold: core.gold, rev: core.revision, area: core.areaId }));
    return core;
  }

  saveNow() {
    if (this.saveBlockedFuture) return false; // Never overwrite unknown newer schema!
    try {
      // Preserve pre-P1 legacy save whether it originated from SAVE_KEY OR BACKUP_KEY!
      if (this.loadedLegacyRaw && !localStorage.getItem(PRE_P1_BACKUP_KEY)) {
        localStorage.setItem(PRE_P1_BACKUP_KEY, this.loadedLegacyRaw);
      }
      const prev = localStorage.getItem(SAVE_KEY);
      if (this.parseValidSave(prev)) {
        localStorage.setItem(BACKUP_KEY, prev);
        try {
          const parsed = JSON.parse(prev);
          if (!parsed.p1 && !localStorage.getItem(PRE_P1_BACKUP_KEY)) {
            localStorage.setItem(PRE_P1_BACKUP_KEY, prev);
          }
        } catch {}
      }
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.buildSnapshot()));
      this.loadedLegacyRaw = null;
      this.saveFailed = false;
      return true;
    } catch { this.saveFailed = true; return false; }
  }

  exportJson() { return JSON.stringify(this.buildSnapshot(), null, 2); }

  importJson(raw) {
    const s = this.parseValidSave(raw);
    if (!s) return false;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch {}
    const ens = this.applySnapshot(s);
    if (ens) this.enemies = ens;
    else this.spawnAreaEnemies();
    if (this.onAreaChange) this.onAreaChange(this.area.mood, true);
    this.saveNow();
    if (!this.silentImport) this.notify("セーブを読み込みました", 1.8);
    return true;
  }

  parseValidSave(raw) {
    if (!raw) return null;
    try {
      const s = JSON.parse(raw);
      // Refuse unknown future schema versions to protect player data!
      if (!s || (s.schemaVersion !== 1 && s.schemaVersion !== SAVE_SCHEMA)) {
        if (s && typeof s.schemaVersion === "number" && s.schemaVersion > SAVE_SCHEMA) {
          this.saveBlockedFuture = true;
        }
        return null;
      }
      return s;
    } catch { return null; }
  }

  applySnapshot(s) {
    // Seamless v1 -> v2 migration + auto-migrate old maps (incl. mossvale_valley) safely into new canonical litna_town!
    this.revision = s.revision || 0;
    const isLegacyRoom = s.areaId === "heron_mill" || s.areaId === "canal_ridge" || s.areaId === "sluice_gate" || s.areaId === "mossvale_valley" || s.mapRev !== 5;
    this.areaId = AREAS[s.areaId] && !isLegacyRoom ? s.areaId : "litna_town";
    this.questStage = s.questStage || "intro";
    this.route = s.route === "ridge" ? "ridge" : "canal";
    this.relics = Array.isArray(s.relics) ? s.relics : [];
    this.activeRelic = s.activeRelic || (this.relics[0] ?? null);
    this.upgrades = { reach: Boolean(s.upgrades?.reach), hp: Boolean(s.upgrades?.hp) };
    this.lastSummary = s.lastSummary || "前回の続きから";
    this.rngState = typeof s.rngState === "number" ? s.rngState : 20270101;
    this.lv = s.lv ?? 1; this.atk = s.atk ?? 24;
    this.maxHp = s.maxHp ?? 100; this.hp = Math.min(this.maxHp, s.hp ?? this.maxHp);
    this.xp = s.xp ?? 0; this.nextXp = s.nextXp ?? 80;
    this.gold = s.gold ?? 0; this.kills = s.kills ?? 0; this.potions = s.potions ?? 0;
    this.weaponIdx = (s.weaponIdx ?? 0) % WEAPONS.length;
    this.capeIdx = (s.capeIdx ?? 0) % CAPES.length;
    this.defeatedIds = new Set(Array.isArray(s.defeatedIds) ? s.defeatedIds : []);
    this.visitedAreas = new Set(Array.isArray(s.visitedAreas) ? s.visitedAreas : []);
    this.visitedAreas.add("litna_town");
    this.visitedAreas.add(this.areaId);
    if (s.p2?.visitedForest) this.visitedAreas.add("mist_forest");
    if (s.p1?.pierLit) this.visitedAreas.add("mist_forest");
    if (s.p3?.bossKillCount > 0 || s.p3?.bossFirstDefeat) this.visitedAreas.add("old_mine");
    this.p1 = s.p1 ? normalizeP1(s.p1) : createDefaultP1();
    this.p2 = s.p2 ? normalizeP2(s.p2) : createDefaultP2();
    this.p3 = s.p3 ? normalizeP3(s.p3) : createDefaultP3();
    syncP2History(this.p2, this.p1);
    if (typeof s.avatarId === "string") this.avatarId = s.avatarId;
    if (typeof window !== "undefined") window.__PIXEL_RPG_P1__ = this.p1;
    const cst = getCombatStats(this.lv, this.p2, "melee");
    this.maxHp = cst.maxHp + (this.upgrades.hp ? 10 : 0);
    this.hp = Math.min(this.maxHp, s.hp ?? this.maxHp);
    const hasLegacyProgress = !s.p1 && (
      (s.questStage && s.questStage !== "intro") ||
      (s.kills || 0) > 0 || (s.gold || 0) > 0 || (s.lv || 1) > 1 ||
      Boolean(s.upgrades?.reach || s.upgrades?.hp) ||
      (Array.isArray(s.relics) && s.relics.length > 0) ||
      (Array.isArray(s.defeatedIds) && s.defeatedIds.length > 0)
    );
    if (hasLegacyProgress) {
      // Existing pre-P1 legacy save: skip newcomer intro popup while keeping full progress & questStage!
      this.p1.named = true;
      addLog(this.p1, {
        id: "legacy_migrated",
        kind: "migration",
        actorIds: ["player"],
        place: "litona",
        method: "schema_v2_p1",
        provenance: `questStage=${s.questStage || "intro"}`,
        witnesses: [],
        result: "引継ぎ完了",
        text: `旧セーブを引き継ぎ（Lv.${s.lv ?? 1} / ${s.gold ?? 0}G / 進行: ${s.questStage || "intro"}）`,
      });
    }
    this.cooldowns = { spin: s.cooldowns?.spin ?? 0, thrust: s.cooldowns?.thrust ?? 0, dodge: s.cooldowns?.dodge ?? 0 };
    this.projectiles = isLegacyRoom ? [] : (Array.isArray(s.projectiles) ? s.projectiles.map(p => ({ ...p })) : []);
    this.drops = isLegacyRoom ? [] : (Array.isArray(s.drops) ? s.drops.map(d => ({ ...d })) : []);
    this.echoes = isLegacyRoom ? [] : (Array.isArray(s.echoes) ? s.echoes.map(e => ({ ...e })) : []);
    this.applyCapeVisual();
    if (!isLegacyRoom && Array.isArray(s.p)) {
      const c = this.w.ground.cell(s.p, 0.85);
      if (c >= 0) this.w.p = this.w.ground.pos(c);
    } else {
      const c = this.w.ground.cell(AREAS.litna_town.spawn, 0.85);
      if (c >= 0) this.w.p = this.w.ground.pos(c);
    }
    if (typeof s.dir === "number") this.w.dir = s.dir;
    return !isLegacyRoom && Array.isArray(s.enemies) && s.enemies.length
      ? s.enemies.map(e => ({
          ...e,
          name: e.name || (e.boss ? "大苔スライム" : (e.kind === "shield" ? "盾蕾" : (e.kind === "shooter" ? "莢射ち虫" : "苔スライム"))),
          def: e.def ?? 0,
          atk: e.atk ?? 8,
          slowT: 0, snareT: 0,
        }))
      : null;
  }

  loadSave() {
    try {
      const primaryRaw = localStorage.getItem(SAVE_KEY);
      const primaryObj = this.parseValidSave(primaryRaw);
      const backupRaw = !primaryObj ? localStorage.getItem(BACKUP_KEY) : null;
      const backupObj = !primaryObj ? this.parseValidSave(backupRaw) : null;
      const s = primaryObj || backupObj;
      if (!s) return null;
      const rawUsed = primaryObj ? primaryRaw : backupRaw;
      if (!s.p1 && rawUsed) this.loadedLegacyRaw = rawUsed;
      return this.applySnapshot(s);
    } catch { return null; }
  }

  clearSave(silent = false) {
    try { localStorage.removeItem(SAVE_KEY); localStorage.removeItem(BACKUP_KEY); } catch {}
    this.resetExpedition(false);
    if (!silent) this.notify("最初から再開");
  }

  spawnAreaEnemies() {
    const G = this.w.ground;
    this.enemies = [];
    for (const tg of this.area.enemies) {
      if (this.defeatedIds.has(tg.id)) continue;
      const c = G.cell([tg.x, tg.y, tg.z], 0.9);
      if (c < 0) continue;
      const p = G.pos(c);
      this.enemies.push({
        id: tg.id, kind: tg.kind, boss: tg.kind === "boss",
        elite: tg.elite || null,
        name: tg.name || (tg.kind === "boss" ? "大苔スライム" : (tg.kind === "shield" ? "盾蕾" : (tg.kind === "shooter" ? "莢射ち虫" : "苔スライム"))),
        def: tg.def ?? 0, atk: tg.atk ?? 8, slowT: 0, snareT: 0,
        x: p[0], y: p[1], z: p[2], homeX: p[0], homeY: p[1], homeZ: p[2],
        dirX: -0.707, dirY: -0.707, hp: tg.hp, maxHp: tg.hp, dead: false,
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
  screenDirVec(dirIdx) { const a = (dirIdx / 8) * Math.PI * 2; return [Math.sin(a), Math.cos(a)]; }

  hasLOS(p0, p1) {
    const dist = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
    const steps = Math.max(1, Math.ceil(dist / 0.30));
    let prevZ = p0[2];
    for (let i = 1; i <= steps; i++) {
      const f = i / steps;
      const c = this.w.ground.cell([p0[0] + (p1[0] - p0[0]) * f, p0[1] + (p1[1] - p0[1]) * f, p0[2] + (p1[2] - p0[2]) * f], 0.45);
      if (c < 0) return false;
      const cz = this.w.ground.z[c];
      if (Math.abs(cz - prevZ) > 0.55) return false;
      prevZ = cz;
    }
    return true;
  }

  facePoint(u, v) {
    const [hu, hv] = this.w.px(this.w.p);
    if (Math.hypot(u - hu, v - hv) < 2) return;
    this.w.dir = (Math.round((Math.atan2(u - hu, v - hv) / Math.PI) * 4) + 8) % 8;
  }

  autoAim() {
    let best = null, bestD = 2.6;
    for (const e of this.enemies) {
      if (e.dead || Math.abs(e.z - this.w.p[2]) > 0.65) continue;
      const d = Math.hypot(e.x - this.w.p[0], e.y - this.w.p[1]);
      if (d < bestD) { bestD = d; best = e; }
    }
    if (best) this.facePoint(...this.w.px([best.x, best.y, best.z]));
  }

  enemyAt(u, v) {
    for (const e of this.enemies) {
      if (e.dead) continue;
      const [eu, ev] = this.w.px([e.x, e.y, e.z]);
      if (Math.hypot(eu - u, ev - 8 - v) < (e.boss ? 20 : 13)) return e;
    }
    return null;
  }

  queueAction(kind, aimScreen = null) {
    if (this.paused) return;
    // Astra v32: dedicated 160ms dodge-roll buffer, instant cancel while charging, preserved across hit-stop!
    if (kind === "dodge") {
      if (this.charging) { this.charging = false; this.chargeT = 0; this.pendingCharge = false; }
      const cancelAt = this.action?.kind === "spin" ? 0.283 : (this.action?.kind === "thrust" ? 0.267 : 0.167);
      if (this.action && this.cooldowns.dodge <= 0 && this.action.t >= cancelAt) {
        this.action = null; this.dodgeBuffer = null; this.startAction("dodge", aimScreen); return;
      }
      if (this.action || this.cooldowns.dodge > 0) {
        this.dodgeBuffer = { aimScreen, t: 0.16 }; return;
      }
      this.startAction("dodge", aimScreen); return;
    }
    if (this.action) { this.buffer = { kind, aimScreen, t: 0.12 }; return; }
    this.startAction(kind, aimScreen);
  }

  startAction(kind, aimScreen = null) {
    if (this.paused || this.action) return;
    if (kind === "spin" && this.cooldowns.spin > 0) return;
    if (kind === "dodge" && this.cooldowns.dodge > 0) return;
    if (kind === "thrust" && this.cooldowns.thrust > 0) return;
    if (this.w.seat) this.w.up();
    this.charging = false;
    const charge = kind === "thrust" ? Math.min(1, this.chargeT / 0.65) : 0;
    this.chargeT = 0;
    if (aimScreen) this.facePoint(aimScreen[0], aimScreen[1]);
    else if (kind === "slash" || kind === "thrust") this.autoAim();
    const dur = kind === "spin" ? 0.46 : (kind === "thrust" ? 0.42 : (kind === "dodge" ? 0.25 : 0.30));
    const comboIdx = kind === "slash" ? this.slashCombo : 0;
    if (kind === "slash") { this.slashCombo = (this.slashCombo + 1) % 2; this.comboTimer = 1.1; }
    this.action = { kind, t: 0, dur, hit: new Set(), charge, dir: this.w.dir, combo: comboIdx };
    if (kind === "dodge") {
      this.cooldowns.dodge = 0.65; this.invuln = Math.max(this.invuln, 0.20);
      if (this.p2) {
        this.p2.dodgeStrikeT = 1.5;
        if (getCombatStats(this.lv, this.p2, "melee").boots?.special === "dodge_haste") this.p2.hasteT = 2.0;
        if (this.enemies.some(e => !e.dead && e.telegraph > 0 && Math.hypot(e.x - this.w.p[0], e.y - this.w.p[1]) < 4.0)) {
          unlockPassive(this.p2, "dodge_strike");
          unlockPassive(this.p2, "move_guard");
        }
      }
      this.sfx.play("dodge");
      // Relic: 渡り鈴 — wind burst on dodge (non-chaining!)
      if (this.activeRelic === "bell") {
        const [hu, hv] = this.w.px(this.w.p);
        this.spawnSparks(hu, hv - 10, 10, "#9ffce8");
        for (const e of this.enemies) {
          if (e.dead || Math.abs(e.z - this.w.p[2]) > 0.65) continue;
          if (Math.hypot(e.x - this.w.p[0], e.y - this.w.p[1]) <= 1.8) this.applySecondaryDamage(e, 14, "#9ffce8");
        }
      }
    } else if (kind === "spin") {
      this.cooldowns.spin = 2.4; this.sfx.play("swing");
      // Relic: 留め金 — delayed 0.8s echo ring (non-chaining!)
      if (this.activeRelic === "clasp") {
        this.echoes.push({ x: this.w.p[0], y: this.w.p[1], z: this.w.p[2], t: 0.8, maxT: 0.8 });
      }
    } else if (kind === "thrust") { this.cooldowns.thrust = 2.8; this.sfx.play("swing"); }
    else if (kind === "slash" && (this.weaponKind === "bow" || this.weaponKind === "staff")) {
      const isBow = this.weaponKind === "bow";
      const [fx, fy] = this.dirVec(this.w.dir);
      const st = getCombatStats(this.lv, this.p2, isBow ? "ranged" : "magic");
      const spd = isBow ? 8.2 : 6.4;
      this.playerProjectiles.push({
        id: `basic_${Date.now()}`, kind: isBow ? "arrow" : "bolt",
        elem: isBow ? "phys" : "ice",
        x: this.w.p[0] + fx * 0.35, y: this.w.p[1] + fy * 0.35, z: this.w.p[2],
        vx: fx * spd, vy: fy * spd, life: isBow ? 1.05 : 1.15,
        atk: st.atk, mult: 1.0, branch: null, hitIds: new Set(),
      });
      this.sfx.play("shoot");
    } else this.sfx.play("swing");
  }

  // --- P2 Build & Skill Methods (non-recursive, zero off-hand stacking, zero CD reset on job swap!) ---
  setP2Job(jobId) {
    if (!JOBS_P2[jobId] || !this.p2.unlockedJobs.includes(jobId)) { this.notify("未解放の職です"); return false; }
    if (this.enemies.some(e => !e.dead && Math.hypot(e.x - this.w.p[0], e.y - this.w.p[1]) < 4.5)) {
      this.notify("戦闘中は転職できません（安全地点へ移動）");
      return false;
    }
    this.p2.job = jobId;
    this.p1.jobLabel = JOBS_P2[jobId].name;
    syncEquippedSkillsForJob(this.p2);
    // Keep all cooldowns untouched!
    this.notify(
      jobId === "spellblade"
        ? `ジョブ変更: ${JOBS_P2[jobId].name}（全職の既習技を混成可・無料）`
        : `ジョブ変更: ${JOBS_P2[jobId].name}（${JOBS_P2[jobId].name}の技に切替・無料）`,
      2.4
    );
    this.saveNow();
    return true;
  }

  unlockSpellbladeTrial() {
    if (this.areaId !== "litna_town" && this.areaId !== "mossvale_valley") {
      this.notify("リトナのガロの元でのみ試練に挑戦できます");
      return false;
    }
    if (!checkSpellbladeEligible(this.p2)) {
      this.notify("剣士・術師それぞれの3技目解放後に挑戦できます");
      return false;
    }
    this.p2.spellbladeTrialDone = true;
    this.p2.unlockedJobs.push("spellblade");
    this.p2.job = "spellblade";
    this.p1.jobLabel = "魔法剣士";
    syncP2History(this.p2, this.p1);
    addLog(this.p1, {
      id: "spellblade_trial",
      kind: "job_unlock",
      actorIds: ["player", "garo"],
      place: "litona_workshop",
      method: "trial",
      provenance: "鋼に宿る灯",
      witnesses: ["garo"],
      result: "魔法剣士解放",
      text: "ガロの試練「鋼に宿る灯」を完了し、複合職「魔法剣士」を解放！",
    });
    this.sfx.play("levelup");
    this.notify("複合職「魔法剣士」を解放！ 属性技の後の近接に1度だけ追撃！", 3.6);
    this.saveNow();
    return true;
  }

  setSkillBranch(skillId, branchId) {
    if (getSkillPoints(this.p2, skillId) < 1) { this.notify("交戦2勝で分岐を解放できます（無料変更）"); return false; }
    this.p2.skillBranches[skillId] = branchId;
    this.notify(`${SKILLS_P2[skillId]?.name || skillId}: ${branchId === "pull" ? "引き寄せ" : (branchId === "push" ? "吹き飛ばし" : (branchId === "explode" ? "着弾爆発" : "直線貫通弾"))}`);
    this.saveNow();
    return true;
  }

  togglePassiveSlot(passiveId) {
    const def = PASSIVES_P2.find(x => x.id === passiveId);
    if (!def || !this.p2.unlockedPassives.includes(passiveId)) return false;
    if (def.infoOnly) { this.notify("情報パッシブは常時有効です"); return true; }
    const idx = this.p2.equippedPassives.indexOf(passiveId);
    if (idx >= 0) this.p2.equippedPassives.splice(idx, 1);
    else {
      if (this.p2.equippedPassives.length >= 3) { this.notify("戦闘パッシブは最大3枠です"); return false; }
      this.p2.equippedPassives.push(passiveId);
    }
    this.saveNow();
    return true;
  }

  setGift(giftId) {
    if (!this.p2.unlockedGifts.includes(giftId)) { this.notify("未解放の固有能力です"); return false; }
    this.p2.activeGift = giftId;
    this.p1.giftLabel = GIFTS_P2.find(g => g.id === giftId)?.name || giftId;
    this.notify(`固有能力: ${this.p1.giftLabel}`);
    this.saveNow();
    return true;
  }

  equipItem(itemId) {
    const item = ITEM_BY_ID[itemId];
    if (!item || !this.p2.ownedItems.includes(itemId)) return false;
    getActiveLoadout(this.p2)[item.slot] = itemId;
    const st = getCombatStats(this.lv, this.p2, "melee");
    this.maxHp = st.maxHp + (this.upgrades.hp ? 10 : 0);
    this.hp = Math.min(this.hp, this.maxHp);
    this.notify(`装備: ${item.name}`);
    this.saveNow();
    return true;
  }

  switchLoadout(idx) {
    if (idx !== 0 && idx !== 1) return false;
    this.p2.activeLoadout = idx;
    const st = getCombatStats(this.lv, this.p2, "melee");
    this.maxHp = st.maxHp + (this.upgrades.hp ? 10 : 0);
    this.hp = Math.min(this.hp, this.maxHp);
    this.notify(`装備セット ${idx === 0 ? "A" : "B"} に切替`);
    this.saveNow();
    return true;
  }

  buyGoodGear(itemId) {
    const item = ITEM_BY_ID[itemId];
    if (!item || !item.cost || this.p2.ownedItems.includes(itemId)) return false;
    if (this.gold < item.cost) { this.notify(`${item.cost}G 必要`); return false; }
    this.gold -= item.cost;
    this.p2.ownedItems.push(itemId);
    getActiveLoadout(this.p2)[item.slot] = itemId;
    unlockPassive(this.p2, "frugal_trade");
    unlockGift(this.p2, "bond_read");
    this.sfx.play("coin");
    this.notify(`購入＆装備: ${item.name}`);
    this.saveNow();
    return true;
  }

  castSkillSlot(slotIdx) {
    if (this.paused) return false;
    const isTrialSlot = slotIdx === 0 && Boolean(this.trialState);
    const sid = isTrialSlot ? this.trialState.skillId : this.p2.equippedSkills[slotIdx];
    if (!sid) return false;
    if (sid === "spin") { this.queueAction("spin"); return true; }
    if (sid === "thrust") { this.queueAction("thrust"); return true; }
    if (!isTrialSlot && !this.p2.learnedSkills.includes(sid)) { this.notify("未習得の技です"); return false; }
    if (!isTrialSlot && !isSkillAllowedForJob(sid, this.p2.job)) {
      this.notify(`${JOBS_P2[this.p2.job]?.name || "この職"}では使えない技です`);
      return false;
    }
    if ((this.p2.skillCooldowns[sid] || 0) > 0) return false;
    const sk = SKILLS_P2[sid];
    if (!sk) return false;
    this.p2.skillCooldowns[sid] = sk.cd;
    this.autoAim();
    const [fx, fy] = this.dirVec(this.w.dir);
    const [hu, hv] = this.w.px(this.w.p);
    const stats = getCombatStats(this.lv, this.p2, sk.kind === "ranged" ? "ranged" : (sk.kind === "magic" ? "magic" : "melee"));
    // STRICT single weapon source (no double-counting legacy this.weapon.atk!)
    const baseAtk = stats.atk;

    if (sid === "parry") {
      this.p2.parryT = 1.2;
      this.spawnSparks(hu, hv - 14, 10, "#fff8d6");
      this.sfx.play("guard");
      this.notify("受け流し構え！(1.2s被弾半減＋反撃)", 1.4);
      return true;
    }
    if (sid === "lamp_shield") {
      this.p2.shieldHp = 25; this.p2.shieldT = 6.0;
      this.spawnSparks(hu, hv - 14, 12, "#ffe680");
      this.sfx.play("heal");
      this.notify("灯の盾！（最大25吸収・6s）", 1.5);
      return true;
    }
    if (sid === "frost_ring") {
      this.p2.imbueElem = "ice"; this.p2.imbueT = 6.0;
      this.spawnSparks(hu, hv - 10, 18, "#88ecff");
      this.sfx.play("echo");
      for (const e of this.enemies) {
        if (e.dead || Math.abs(e.z - this.w.p[2]) > 0.75) continue;
        if (Math.hypot(e.x - this.w.p[0], e.y - this.w.p[1]) <= 2.3) {
          const dmg = calcDamage({ atk: baseAtk, mult: sk.mult, targetDef: e.def || 0 });
          e.slowT = 4.0;
          this.applySecondaryDamage(e, dmg, "#88ecff");
        }
      }
      this.notify("霜の輪！（周囲氷結・減速）", 1.4);
      return true;
    }
    if (sid === "fireball") {
      const hasBranch = Boolean(this.p2.skillBranches.fireball);
      const spd = hasBranch || getSkillPoints(this.p2, "fireball") >= 1 ? 8.1 : 6.0;
      this.p2.imbueElem = "fire"; this.p2.imbueT = 6.0;
      this.playerProjectiles.push({
        id: `fb_${Date.now()}`, kind: "fireball", elem: "fire",
        x: this.w.p[0] + fx * 0.4, y: this.w.p[1] + fy * 0.4, z: this.w.p[2],
        vx: fx * spd, vy: fy * spd, life: 1.4,
        atk: baseAtk, mult: sk.mult,
        branch: this.p2.skillBranches.fireball,
        hitIds: new Set(),
      });
      this.sfx.play("shoot");
      return true;
    }
    if (sid === "snare_trap") {
      this.traps.push({ x: this.w.p[0], y: this.w.p[1], z: this.w.p[2], life: 12.0, atk: baseAtk, mult: sk.mult });
      this.spawnSparks(hu, hv - 6, 8, "#c8a060");
      this.sfx.play("swing");
      this.notify("足止め罠を設置！", 1.2);
      return true;
    }
    if (sid === "snipe" || sid === "scatter") {
      const isPush = this.p2.job === "hunter" && this.p2.movedSinceShot;
      this.p2.movedSinceShot = false;
      const firstPierce = stats.activeWeapon?.special === "first_pierce" && this.p2.firstShotReady;
      if (firstPierce) this.p2.firstShotReady = false;
      const ang0 = Math.atan2(fy, fx);
      const angles = sid === "scatter" ? [ang0 - 0.24, ang0, ang0 + 0.24] : [ang0];
      for (const a of angles) {
        this.playerProjectiles.push({
          id: `ar_${Date.now()}_${a.toFixed(2)}`, kind: sid, elem: "phys",
          x: this.w.p[0] + Math.cos(a) * 0.35, y: this.w.p[1] + Math.sin(a) * 0.35, z: this.w.p[2],
          vx: Math.cos(a) * 8.6, vy: Math.sin(a) * 8.6, life: 1.15,
          atk: baseAtk, mult: sk.mult, push: isPush,
          branch: firstPierce ? "pierce" : null, hitIds: new Set(),
        });
      }
      this.sfx.play("shoot");
      return true;
    }
    return false;
  }

  setActiveAlly(allyId) {
    if (allyId !== null && !ALLIES_P3[allyId]) return false;
    this.p3.activeAlly = allyId;
    this.p1.senaFollowing = allyId === "sena";
    if (allyId !== "sena" && this.senaRef) this.senaRef.p = [...this.senaRef.homeP];
    this.notify(allyId ? `同行: ${ALLIES_P3[allyId].name}（${ALLIES_P3[allyId].role}）` : "単独行動（損失なし）");
    this.saveNow();
    return true;
  }

  exchangeMasterwork(itemId) {
    if (!MASTERWORK_IDS.includes(itemId)) return false;
    if (this.p2.ownedItems.includes(itemId)) { this.notify("所持済みです"); return false; }
    if (getTotalCerts(this.p3) < 4) { this.notify("証が4枚必要です（ボス証＋加工証合算）"); return false; }
    let need = 4;
    const takeB = Math.min(this.p3.bossCerts, need); this.p3.bossCerts -= takeB; need -= takeB;
    const takeC = Math.min(this.p3.craftCerts, need); this.p3.craftCerts -= takeC; need -= takeC;
    this.p2.ownedItems.push(itemId);
    const it = ITEM_BY_ID[itemId];
    if (it) getActiveLoadout(this.p2)[it.slot] = itemId;
    pushFeed(this.p3, `${this.p1.playerName}が証4枚で${it?.name || itemId}と交換した`);
    this.sfx.play("levelup");
    this.notify(`名品獲得！「${it?.name || itemId}」を装備しました`, 3.6);
    this.saveNow();
    return true;
  }

  reExpedition() {
    for (const aid of ["mist_forest", "old_mine"]) {
      for (const tg of AREAS[aid].enemies) this.defeatedIds.delete(tg.id);
    }
    this.p3.reExpeditionCount++;
    if (this.areaId === "mist_forest" || this.areaId === "old_mine") this.spawnAreaEnemies();
    pushFeed(this.p3, `${this.p1.playerName}が再遠征へ出発（初回記録は保持）`);
    this.notify("再遠征：森・旧鉱山の敵とボスを再配置しました（初回報酬は復活しません）", 3.0);
    this.saveNow();
  }

  respawnForestPack() {
    if (this.areaId !== "mist_forest") return;
    for (const tg of this.area.enemies) this.defeatedIds.delete(tg.id);
    this.spawnAreaEnemies();
    this.notify("霧杉の森の群れを再配置しました！", 2.0);
    this.saveNow();
  }

  applySecondaryDamage(e, dmg, color) {
    // STRICT non-recursive: never triggers imbues, relics, or traps!
    e.hp = Math.max(0, e.hp - dmg); e.flash = 0.14;
    const [eu, ev] = this.w.px([e.x, e.y, e.z]);
    this.spawnSparks(eu, ev - 8, 6, color);
    this.popup(eu, ev - 20, `-${dmg}`, color);
    if (e.hp <= 0) this.killEnemy(e, eu, ev);
  }

  beginCharge() {
    if (this.paused || this.charging || this.cooldowns.thrust > 0) return;
    if (this.action) { this.pendingCharge = true; return; } // Buffer charge across spin/slash recovery!
    if (this.w.seat) this.w.up();
    this.charging = true; this.chargeT = 0; this.pendingCharge = false;
  }

  releaseCharge() {
    this.pendingCharge = false;
    if (!this.charging) return;
    this.startAction("thrust");
  }

  killEnemy(e, eu, ev) {
    e.dead = true; this.defeatedIds.add(e.id); this.kills++;
    const goldGain = e.boss ? 30 : 12;
    const xpGain = e.boss ? 80 : 28;
    this.gold += goldGain;
    this.sfx.play("kill");
    this.spawnSparks(eu, ev - 6, e.boss ? 20 : 9, "#a8ea82");
    // P2 progress: encounter wins (deduplicated per encounter!), job 3rd skill, pack_guard passive!
    if (this.p2) {
      this.p2.encounterWins++;
      this.p2.recentKills.push(this.t);
      this.p2.recentKills = this.p2.recentKills.filter(ts => this.t - ts <= 8.0);
      if (this.p2.recentKills.length >= 2) unlockPassive(this.p2, "pack_guard");
      const allCleared = this.enemies.every(en => en.dead);
      if (this.t - this.lastMasteryWinT >= 6.0 || allCleared) {
        this.lastMasteryWinT = this.t;
        const uniqueEquipped = [...new Set(this.p2.equippedSkills.filter(Boolean))];
        for (const sid of uniqueEquipped) {
          if (this.p2.learnedSkills.includes(sid)) {
            this.p2.skillMastery[sid] = (this.p2.skillMastery[sid] || 0) + 1;
          }
        }
      }
      grantJobAchievement(this.p2, this);
      syncP2History(this.p2, this.p1);
    }
    if (e.boss) {
      const rid = this.route === "ridge" ? "clasp" : "bell";
      if (!this.relics.includes(rid)) this.relics.push(rid);
      this.activeRelic = rid;
      this.questStage = "boss_down";
      this.victoryT = 2.0;
      if (this.p3) {
        this.p3.bossKillCount++;
        this.p3.bossCerts++;
        if (!this.p3.bossFirstDefeat) {
          this.p3.bossFirstDefeat = true;
          this.p3.isaMineDone = true;
          this.p3.isaMineMethod = "battle";
          this.p3.title = this.p3.title || "鐘を鎮めた者";
          recordSettlement(this.p1, "isa_mine_boss", "strength", true);
          checkERankPromotion(this.p1);
          pushFeed(this.p3, `${this.p1.playerName}が${e.name}を討伐！（初回・ボス証+1）`);
          if (nextRand(this) < 0.10) {
            const missing = MASTERWORK_IDS.find(m => !this.p2.ownedItems.includes(m));
            if (missing) { this.p2.ownedItems.push(missing); this.notify(`名品ドロップ！「${ITEM_BY_ID[missing].name}」`, 3.6); }
          }
        }
      }
      this.lastSummary = `${e.name}を討伐した。荷捌き場に松明のはぜる音が戻った`;
      this.toast = null;
      this.bannerDur = 3.2;
      this.bannerTitle = e.id === "om_bell_eater" ? "鐘喰い 討伐！" : `${e.name} 討伐！`;
      this.bannerSub = e.id === "om_bell_eater" ? "荷捌き場に、松明のはぜる音が戻った（討伐証入手）" : `+${goldGain}G / +${xpGain}XP ・ 討伐証を入手`;
      this.levelUpFx = 3.2;
      this.hitStop = 0.085;
      this.shake = 5.0;
      this.sfx.play("bell");
      setTimeout(() => { try { this.sfx.play("quest"); } catch {} }, 280);
    } else if (
      this.p1 &&
      this.p1.senaFollowing &&
      !this.p1.settledIds["sena_battle"] &&
      (this.areaId === "litna_town" || this.areaId === "riverside_meadow" || this.areaId === "mossvale_valley") &&
      e.kind === "slime" &&
      this.senaRef &&
      Math.hypot(this.senaRef.p[0] - e.x, this.senaRef.p[1] - e.y) <= 6.5
    ) {
      this.p1.senaKills++;
      if (this.p1.senaKills >= P1_SLIME_TARGET_KILLS) {
        const { granted, promoted } = grantCopper(this.p1, "battle", ["sena"], "sena_battle", "strength", 0, this);
        if (granted) {
          this.sfx.play("quest");
          this.lastSummary = "セナとニイの荷を取り戻し、細工用の銅板を得た";
          this.notify(promoted ? "荷回収完了！細工用の銅板+1 → Eランク昇格！" : "荷回収完了！細工用の銅板+1（目撃: セナ）", 3.4);
        }
      } else {
        this.notify(`+${goldGain}G / +${xpGain}XP（セナ共闘 ${this.p1.senaKills}/${P1_SLIME_TARGET_KILLS}）`, 1.8);
      }
    } else {
      this.notify(`+${goldGain}G / +${xpGain}XP`, 1.4);
    }
    this.grantXp(xpGain);
    this.saveNow();
  }

  triggerLevelUp() {
    if (this.lv >= LEVEL_CAP_CH1) return;
    this.lv++; this.nextXp = nextXpForLevel(this.lv);
    const cst = getCombatStats(this.lv, this.p2, "melee");
    this.maxHp = cst.maxHp + (this.upgrades.hp ? 10 : 0);
    this.hp = this.maxHp; this.atk = cst.atk;
    this.bannerTitle = null; this.bannerSub = null;
    this.levelUpFx = 2.2; this.hitStop = 0.055; this.shake = 3.8;
    this.sfx.play("levelup");
    const [hu, hv] = this.w.px(this.w.p);
    for (let i = 0; i < 30; i++) {
      const a = nextRand(this) * Math.PI * 2, spd = 22 + nextRand(this) * 64;
      const colors = ["#fffbe0", "#ffe25a", "#ffb83c", "#98f8d0"];
      this.sparks.push({ x: hu + (nextRand(this) - 0.5) * 14, y: hv - 6 - nextRand(this) * 20, vx: Math.cos(a) * spd * 0.75, vy: -55 - nextRand(this) * 90, life: 0.75 + nextRand(this) * 0.65, color: colors[i % colors.length] });
    }
    this.saveNow();
  }

  grantXp(amount) {
    if (this.lv >= LEVEL_CAP_CH1) return;
    this.xp += amount;
    while (this.lv < LEVEL_CAP_CH1 && this.xp >= this.nextXp) { this.xp -= this.nextXp; this.triggerLevelUp(); }
    if (this.lv >= LEVEL_CAP_CH1) this.xp = 0;
  }

  spawnSparks(u, v, n, color) {
    for (let i = 0; i < n; i++) {
      const a = nextRand(this) * Math.PI * 2, spd = 28 + nextRand(this) * 54;
      this.sparks.push({ x: u, y: v, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 16, life: 0.22 + nextRand(this) * 0.14, color });
    }
  }

  popup(u, v, text, color = "#fff4d0", force = false) {
    if (!this.showPopups && !force) return;
    this.popups.push({ x: u, y: v, text, color, life: 0.72, maxLife: 0.72 });
  }

  fillGroundCircle(g, cx, cy, z, r, color) {
    const segs = 24;
    g.save();
    g.fillStyle = color;
    g.beginPath();
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const [pu, pv] = this.w.px([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]);
      if (i === 0) g.moveTo(pu, pv); else g.lineTo(pu, pv);
    }
    g.closePath();
    g.fill();
    g.restore();
  }

  fillGroundCone(g, cx, cy, z, angle, halfArc, r, color) {
    const segs = 14;
    g.save();
    g.fillStyle = color;
    g.beginPath();
    const [ou, ov] = this.w.px([cx, cy, z]);
    g.moveTo(ou, ov);
    for (let i = 0; i <= segs; i++) {
      const a = angle - halfArc + (halfArc * 2) * (i / segs);
      const [pu, pv] = this.w.px([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]);
      g.lineTo(pu, pv);
    }
    g.closePath();
    g.fill();
    g.restore();
  }

  drawGroundCircle(g, cx, cy, z, r, color, dashed = false, lineWidth = 2) {
    const segs = 36;
    g.save();
    g.strokeStyle = color;
    g.lineWidth = lineWidth;
    g.lineJoin = "round";
    if (dashed && g.setLineDash) g.setLineDash([4, 3]);
    g.beginPath();
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const [pu, pv] = this.w.px([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]);
      if (i === 0) g.moveTo(pu, pv); else g.lineTo(pu, pv);
    }
    g.closePath();
    g.stroke();
    g.restore();
  }

  drawGroundCone(g, cx, cy, z, angle, halfArc, r, color, lineWidth = 2) {
    const segs = 24;
    g.save();
    g.strokeStyle = color;
    g.lineWidth = lineWidth;
    g.lineJoin = "round";
    g.beginPath();
    const [ou, ov] = this.w.px([cx, cy, z]);
    g.moveTo(ou, ov);
    for (let i = 0; i <= segs; i++) {
      const a = angle - halfArc + (halfArc * 2) * (i / segs);
      const [pu, pv] = this.w.px([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]);
      g.lineTo(pu, pv);
    }
    g.closePath();
    g.stroke();
    g.restore();
  }

  drawGroundBeam(g, cx, cy, z, angle, length, halfWidth, fillCol, edgeCol) {
    const fx = Math.cos(angle), fy = Math.sin(angle);
    const nx = -fy * halfWidth, ny = fx * halfWidth;
    const p1 = this.w.px([cx + nx, cy + ny, z]);
    const p2 = this.w.px([cx + fx * length + nx, cy + fy * length + ny, z]);
    const p3 = this.w.px([cx + fx * length - nx, cy + fy * length - ny, z]);
    const p4 = this.w.px([cx - nx, cy - ny, z]);
    g.save();
    g.fillStyle = fillCol;
    g.beginPath();
    g.moveTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]);
    g.lineTo(p3[0], p3[1]); g.lineTo(p4[0], p4[1]);
    g.closePath();
    g.fill();
    g.strokeStyle = "#221210";
    g.lineWidth = 3;
    g.stroke();
    g.strokeStyle = edgeCol;
    g.lineWidth = 1.6;
    g.stroke();
    // Center aim line
    const o0 = this.w.px([cx, cy, z]);
    const o1 = this.w.px([cx + fx * length, cy + fy * length, z]);
    g.strokeStyle = "rgba(255, 250, 210, 0.78)";
    g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(o0[0], o0[1]); g.lineTo(o1[0], o1[1]); g.stroke();
    g.restore();
  }

  step(dt, keys = [0, 0]) {
    if (this.paused) return; // True freeze!
    this.t += dt;
    this.shake = Math.max(0, this.shake - dt * 18);
    this.invuln = Math.max(0, this.invuln - dt);
    this.hurtFlash = Math.max(0, this.hurtFlash - dt);
    this.levelUpFx = Math.max(0, this.levelUpFx - dt);
    this.victoryT = Math.max(0, this.victoryT - dt);
    this.comboTimer = Math.max(0, this.comboTimer - dt);
    if (this.comboTimer <= 0) this.slashCombo = 0;
    for (let i = this.afterimages.length - 1; i >= 0; i--) {
      this.afterimages[i].life -= dt;
      if (this.afterimages[i].life <= 0) this.afterimages.splice(i, 1);
    }
    this.globalTeleCd = Math.max(0, this.globalTeleCd - dt);
    this.cooldowns.spin = Math.max(0, this.cooldowns.spin - dt);
    this.cooldowns.thrust = Math.max(0, this.cooldowns.thrust - dt);
    this.cooldowns.dodge = Math.max(0, this.cooldowns.dodge - dt);
    if (this.p1) this.p1.bellCooldown = Math.max(0, (this.p1.bellCooldown || 0) - dt);
    if (this.p2) {
      for (const k of Object.keys(this.p2.skillCooldowns)) {
        this.p2.skillCooldowns[k] = Math.max(0, this.p2.skillCooldowns[k] - dt);
      }
      this.p2.imbueT = Math.max(0, this.p2.imbueT - dt);
      if (this.p2.imbueT <= 0) this.p2.imbueElem = null;
      this.p2.shieldT = Math.max(0, this.p2.shieldT - dt);
      if (this.p2.shieldT <= 0) this.p2.shieldHp = 0;
      this.p2.parryT = Math.max(0, this.p2.parryT - dt);
      this.p2.poiseT = Math.max(0, this.p2.poiseT - dt);
      this.p2.hasteT = Math.max(0, this.p2.hasteT - dt);
      this.p2.dodgeStrikeT = Math.max(0, this.p2.dodgeStrikeT - dt);
      if (keys[0] || keys[1]) this.p2.movedSinceShot = true;
    }
    this.bellPulseT = Math.max(0, this.bellPulseT - dt);
    const ally = this.p3?.activeAlly;
    if (ally && ally !== "sena" && this.enemies.some(e => !e.dead && Math.hypot(e.x - this.w.p[0], e.y - this.w.p[1]) < 6.5)) {
      this.senaAtkCd = Math.max(0, this.senaAtkCd - dt);
      if (ally === "nono" && this.hp < this.maxHp * 0.78 && this.senaAtkCd <= 0) {
        this.senaAtkCd = 4.2;
        const gain = Math.min(18, this.maxHp - this.hp);
        this.hp += gain;
        const [hu, hv] = this.w.px(this.w.p);
        this.spawnSparks(hu, hv - 14, 8, ALLIES_P3.nono.color);
        this.popup(hu, hv - 40, `ノノ回復 +${gain}`, "#ffe680", true);
      } else if ((ally === "riku" || ally === "bal") && this.senaAtkCd <= 0) {
        const pool = this.enemies.filter(e => !e.dead && Math.hypot(e.x - this.w.p[0], e.y - this.w.p[1]) < 6.5);
        const tgt = ally === "riku" ? (pool.find(e => e.kind === "shooter") || pool[0]) : pool[0];
        if (tgt) {
          this.senaAtkCd = ally === "riku" ? 1.8 : 2.6;
          this.applySecondaryDamage(tgt, ally === "riku" ? 14 : 20, ALLIES_P3[ally].color);
        }
      }
    }
    this.stepSena(dt);
    if (this.toast) { this.toast.life -= dt; if (this.toast.life <= 0) this.toast = null; }
    // Keep dodge/attack input buffers frozen during hit-stop so player presses never vanish!
    if (this.hitStop > 0) { this.hitStop -= dt; return; }
    if (this.dodgeBuffer) { this.dodgeBuffer.t -= dt; if (this.dodgeBuffer.t <= 0) this.dodgeBuffer = null; }
    if (this.buffer) { this.buffer.t -= dt; if (this.buffer.t <= 0) this.buffer = null; }
    if (this.charging) this.chargeT = Math.min(0.65, this.chargeT + dt);

    if (this.w.seat && this.hp < this.maxHp) {
      this.healTick += dt;
      if (this.healTick >= 0.85) {
        const frugalMul = this.p2?.equippedPassives?.includes("frugal_trade") ? 1.25 : 1.0;
        this.healTick = 0; const gain = Math.min(Math.round(12 * frugalMul), this.maxHp - this.hp); this.hp += gain;
        const [hu, hv] = this.w.px(this.w.p); this.sfx.play("heal"); this.spawnSparks(hu, hv - 12, 5, "#9cf8c4");
      }
    }

    // Priority: dodge buffer > cancel recovery > buffered charge > buffered attack
    if (this.dodgeBuffer && this.cooldowns.dodge <= 0) {
      const cancelAt = this.action?.kind === "spin" ? 0.283 : (this.action?.kind === "thrust" ? 0.267 : 0.167);
      if (!this.action || this.action.t >= cancelAt) {
        const db = this.dodgeBuffer; this.dodgeBuffer = null;
        this.action = null; this.charging = false; this.chargeT = 0; this.pendingCharge = false;
        this.startAction("dodge", db.aimScreen);
      }
    }
    if (!this.action && !this.charging && this.pendingCharge && this.cooldowns.thrust <= 0) {
      if (this.w.seat) this.w.up();
      this.charging = true; this.chargeT = 0; this.pendingCharge = false;
    }
    if (!this.action && !this.charging && this.buffer) {
      const b = this.buffer; this.buffer = null; this.startAction(b.kind, b.aimScreen);
    }

    const reachBonus = this.upgrades.reach ? 0.15 : 0;
    if (this.action) {
      const a = this.action; a.t += dt; const p = a.t / a.dur;
      if (a.kind === "dodge") {
        const [dx, dy] = this.dirVec(a.dir);
        this.w.move(dx * 6.6 * dt, dy * 6.6 * dt);
        if (Math.random() < 0.55) {
          const [hu, hv] = this.w.px(this.w.p);
          this.afterimages.push({ u: hu, v: hv, dir: a.dir, life: 0.16, maxLife: 0.16, seq: "dodge", frame: Math.min(3, Math.floor(p * 4)) });
        }
      } else if (a.kind === "thrust" && p >= 0.16 && p <= 0.68) {
        const [dx, dy] = this.dirVec(a.dir);
        this.w.move(dx * (4.0 + a.charge * 3.8) * dt, dy * (4.0 + a.charge * 3.8) * dt);
        if (Math.random() < 0.55) {
          const [hu, hv] = this.w.px(this.w.p);
          this.afterimages.push({ u: hu, v: hv, dir: a.dir, life: 0.15, maxLife: 0.15, seq: "thrust", frame: 4 + Math.min(3, Math.floor(p * 4)) });
        }
      } else if (a.kind === "spin") { this.w.dir = (a.dir + Math.floor(p * 8)) % 8; }

      const hitWin = a.kind === "slash"
        ? (this.weaponKind !== "bow" && this.weaponKind !== "staff" && a.t >= 0.10 && a.t <= 0.24)
        : (a.kind === "thrust" ? (a.t >= 0.12 && a.t <= 0.30) : (a.kind === "spin" && a.t >= 0.12 && a.t <= 0.38));
      if (hitWin) {
        const wp = this.weapon;
        const [fx, fy] = this.dirVec(a.dir), [sdx, sdy] = this.screenDirVec(a.dir);
        const hx = this.w.p[0], hy = this.w.p[1], hz = this.w.p[2];
        const slashReach = 1.35 + wp.reachM + reachBonus;
        const spinWidened = a.kind === "spin" && (Boolean(this.p2?.skillBranches?.spin) || getSkillPoints(this.p2, "spin") >= 1) ? 0.35 : 0;
        const spinRadius = 1.55 + wp.reachM + reachBonus + spinWidened;
        const thrustLen = 1.50 + a.charge * 0.90 + wp.reachM + reachBonus;
        const cosHalf = Math.cos((50 * Math.PI) / 180);

        for (const e of this.enemies) {
          if (e.dead || a.hit.has(e.id) || Math.abs(e.z - hz) > 0.65) continue;
          const dx = e.x - hx, dy = e.y - hy, d = Math.hypot(dx, dy);
          let hit = false;
          if (a.kind === "spin") hit = d <= spinRadius + (e.boss ? 0.35 : 0.15);
          else if (a.kind === "slash") hit = d <= slashReach + (e.boss ? 0.35 : 0.15) && (d > 0.01 ? (dx * fx + dy * fy) / d : 1) >= cosHalf;
          else if (a.kind === "thrust") {
            const fwd = dx * fx + dy * fy, side = Math.abs(-dx * fy + dy * fx);
            hit = fwd >= -0.2 && fwd <= thrustLen + (e.boss ? 0.35 : 0.15) && side <= 0.45 + (e.boss ? 0.25 : 0.15);
          }
          if (!hit || !this.hasLOS([hx, hy, hz], [e.x, e.y, e.z])) continue;
          a.hit.add(e.id);
          const p2Stats = getCombatStats(this.lv, this.p2, "melee");
          // STRICT single weapon source (no double-counting legacy this.weapon.atk!)
          const base = p2Stats.atk;
          const mult = a.kind === "spin" ? 1.6 : (a.kind === "thrust" ? (1.25 + a.charge * 1.15) : 1.0);
          let dmg = calcDamage({ atk: base, mult, targetDef: e.def || 0 });
          if (e.boss && e.vulnT > 0) dmg = Math.round(dmg * 1.35);
          if (this.p2.dodgeStrikeT > 0 && this.p2.equippedPassives.includes("dodge_strike")) {
            dmg = Math.round(dmg * 1.2); this.p2.dodgeStrikeT = 0;
          }
          if (this.p2.job === "swordsman" && (a.kind === "spin" || a.kind === "thrust")) this.p2.poiseT = 0.45;
          let guarded = false;
          if (e.kind === "shield" && e.vulnT <= 0 && d > 0.05 && ((-dx / d) * e.dirX + (-dy / d) * e.dirY) > 0.35) {
            dmg = Math.max(1, Math.round(dmg * 0.5)); guarded = true;
          }
          e.hp = Math.max(0, e.hp - dmg); e.flash = 0.15; e.squashT = 0.18; e.squashAmt = e.boss ? 0.2 : (e.elite ? 0.5 : (e.kind === "slime" ? 1.3 : 0.7));
          if (e.boss && a.kind === "thrust" && e.telegraph > 0) {
            e.telegraph = 0; e.vulnT = 2.8; e.atkCd = 3.0;
            e.squashT = 0.22; e.squashAmt = 0.8;
            this.hitStop = 0.10; this.shake = 4.6;
            const [bu, bv] = this.w.px([e.x, e.y, e.z]);
            this.spawnSparks(bu, bv - 18, 22, "#ffe86b");
            this.sfx.play("clang");
            this.notify("鐘を止めた！ 与ダメージ＋35%", 2.6);
          }
          // Spin micro-tree: pull / push!
          if (a.kind === "spin" && this.p2.skillBranches.spin === "pull" && d > 0.6) {
            const np = this.w.ground.step([e.x, e.y, e.z], (-dx / d) * 0.85, (-dy / d) * 0.85);
            e.x = np[0]; e.y = np[1]; e.z = np[2];
          } else if (a.kind === "spin" && this.p2.skillBranches.spin === "push" && d > 0.05) {
            const np = this.w.ground.step([e.x, e.y, e.z], (dx / d) * 1.15, (dy / d) * 1.15);
            e.x = np[0]; e.y = np[1]; e.z = np[2];
          }
          e.rx = sdx * (guarded ? 2 : (a.kind === "thrust" ? 9 + a.charge * 5 : 6));
          e.ry = sdy * (guarded ? 1 : (a.kind === "thrust" ? 5 + a.charge * 3 : 3));
          const [eu, ev] = this.w.px([e.x, e.y, e.z]);
          this.shake = guarded ? 0.8 : (a.charge >= 0.65 ? 3.5 : (a.kind === "spin" ? 2.4 : 1.4));
          if (a.charge >= 0.65 && !guarded) this.hitStop = Math.max(this.hitStop, 0.048);
          else if (a.kind === "spin" && !guarded) this.hitStop = Math.max(this.hitStop, 0.028);
          this.spawnSparks(eu, ev - 7, guarded ? 4 : (a.charge >= 0.65 ? 10 : 6), guarded ? "#d8dce0" : (a.kind === "spin" ? wp.spin : wp.spark));
          this.popup(eu, ev - (e.boss ? 26 : 18), guarded ? `半減 -${dmg}` : `-${dmg}`, guarded ? "#cbd5e1" : (a.charge >= 0.65 ? wp.edge : wp.core));
          if (e.hp <= 0) this.killEnemy(e, eu, ev);
          else {
            this.sfx.play(guarded ? "guard" : (a.charge >= 0.65 ? "bigHit" : "hit"));
            // NON-RECURSIVE elemental imbue (Mage / Spellblade!) — consumes imbueElem immediately!
            if (this.p2.imbueElem && (this.p2.job === "spellblade" || (this.p2.job === "mage" && a.kind === "slash"))) {
              const eCol = this.p2.imbueElem === "fire" ? "#ff9248" : "#88ecff";
              this.p2.imbueElem = null; this.p2.imbueT = 0;
              this.applySecondaryDamage(e, Math.max(1, Math.round(dmg * 0.45)), eCol);
            }
          }
        }
      }
      if (a.t >= a.dur) this.action = null;
    } else if (this.charging) {
      const spMul = (this.p2?.equippedPassives?.includes("shore_step") ? 1.1 : 1) * (this.p2?.hasteT > 0 ? 1.25 : 1);
      if (keys[0] || keys[1]) this.w.step(dt * 0.72 * spMul, keys);
    } else {
      const spMul = (this.p2?.equippedPassives?.includes("shore_step") ? 1.1 : 1) * (this.p2?.hasteT > 0 ? 1.25 : 1);
      const prevX = this.w.p[0], prevY = this.w.p[1];
      this.w.step(dt * 1.25 * spMul, keys);
      if (Math.hypot(this.w.p[0] - prevX, this.w.p[1] - prevY) > 0.008) {
        this._stepSfxT = (this._stepSfxT || 0) - dt;
        if (this._stepSfxT <= 0) { this.sfx.play("step"); this._stepSfxT = 0.30; }
      }
    }
    if (this.walkGoal && (!this.w.way.length || this.w.seat)) this.walkGoal = null;
    if (this.invalidClickFx) { this.invalidClickFx.t -= dt; if (this.invalidClickFx.t <= 0) this.invalidClickFx = null; }
    // Update quest marker global & recompute real A* breadcrumb path periodically
    // Player projectiles (Fireball / Snipe / Scatter — non-recursive!)
    for (let i = this.playerProjectiles.length - 1; i >= 0; i--) {
      const pr = this.playerProjectiles[i]; pr.life -= dt;
      const nx = pr.x + pr.vx * dt, ny = pr.y + pr.vy * dt;
      if (this.w.ground.cell([nx, ny, pr.z], 0.55) < 0 || pr.life <= 0) {
        this.playerProjectiles.splice(i, 1); continue;
      }
      pr.x = nx; pr.y = ny;
      let remove = false;
      for (const e of this.enemies) {
        if (e.dead || pr.hitIds.has(e.id) || Math.abs(e.z - pr.z) > 0.75) continue;
        if (Math.hypot(e.x - pr.x, e.y - pr.y) < (e.boss ? 0.95 : 0.65)) {
          pr.hitIds.add(e.id);
          const dmg = calcDamage({ atk: pr.atk, mult: pr.mult, targetDef: e.def || 0 });
          this.applySecondaryDamage(e, dmg, pr.elem === "fire" ? "#ff9248" : "#ffe89a");
          if (pr.push) {
            const d = Math.hypot(pr.vx, pr.vy) || 1;
            const np = this.w.ground.step([e.x, e.y, e.z], (pr.vx / d) * 0.75, (pr.vy / d) * 0.75);
            e.x = np[0]; e.y = np[1]; e.z = np[2];
          }
          if (pr.kind === "fireball" && pr.branch === "explode") {
            for (const o of this.enemies) {
              if (o.dead || o.id === e.id || Math.abs(o.z - pr.z) > 0.75) continue;
              if (Math.hypot(o.x - pr.x, o.y - pr.y) <= 1.65) {
                this.applySecondaryDamage(o, Math.max(1, Math.round(dmg * 0.65)), "#ffaa44");
              }
            }
          }
          if (pr.branch !== "pierce") { remove = true; break; }
        }
      }
      if (remove) this.playerProjectiles.splice(i, 1);
    }
    // Ground snare traps
    for (let i = this.traps.length - 1; i >= 0; i--) {
      const tr = this.traps[i]; tr.life -= dt;
      let triggered = false;
      for (const e of this.enemies) {
        if (e.dead || Math.abs(e.z - tr.z) > 0.75) continue;
        if (Math.hypot(e.x - tr.x, e.y - tr.y) <= 1.05) {
          e.snareT = 3.5;
          this.applySecondaryDamage(e, calcDamage({ atk: tr.atk, mult: tr.mult, targetDef: e.def || 0 }), "#d8c47a");
          triggered = true; break;
        }
      }
      if (triggered || tr.life <= 0) this.traps.splice(i, 1);
    }
    // Tick enemy slow/snare timers
    for (const e of this.enemies) {
      e.slowT = Math.max(0, (e.slowT || 0) - dt);
      e.snareT = Math.max(0, (e.snareT || 0) - dt);
    }
    window.__PIXEL_RPG_QUEST__ = this.questStage;
    window.__PIXEL_RPG_P1__ = this.p1;
    this.guideTimer -= dt;
    if ((this.areaId === "litna_town" || this.areaId === "mossvale_valley") && this.guideTimer <= 0) {
      this.guideTimer = 0.45;
      const tObj = this.objectiveTarget;
      this.guidePath = tObj ? (this.w.ground.path(this.w.p, tObj.pos, 1.2) || []) : [];
    }

    // Delayed echo bursts (Relic: 留め金)
    for (let i = this.echoes.length - 1; i >= 0; i--) {
      const ec = this.echoes[i]; ec.t -= dt;
      if (ec.t <= 0) {
        this.sfx.play("echo");
        const [eu, ev] = this.w.px([ec.x, ec.y, ec.z]);
        this.spawnSparks(eu, ev - 8, 12, "#ffe26a");
        for (const e of this.enemies) {
          if (e.dead || Math.abs(e.z - ec.z) > 0.65) continue;
          if (Math.hypot(e.x - ec.x, e.y - ec.y) <= 1.65) this.applySecondaryDamage(e, 22, "#ffe26a");
        }
        this.echoes.splice(i, 1);
      }
    }

    // Projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i]; pr.life -= dt;
      const nx = pr.x + pr.vx * dt, ny = pr.y + pr.vy * dt;
      if (this.w.ground.cell([nx, ny, pr.z], 0.45) < 0 || pr.life <= 0) {
        const [pu, pv] = this.w.px([pr.x, pr.y, pr.z]); this.spawnSparks(pu, pv - 6, 4, "#d8f098");
        this.projectiles.splice(i, 1); continue;
      }
      pr.x = nx; pr.y = ny;
      if (Math.hypot(this.w.p[0] - pr.x, this.w.p[1] - pr.y) < 0.45 && Math.abs(this.w.p[2] - pr.z) < 0.65 && this.invuln <= 0) {
        this.damagePlayer(10); this.projectiles.splice(i, 1);
      }
    }

    // Enemy AI
    for (const e of this.enemies) {
      if (e.dead) continue;
      e.flash = Math.max(0, e.flash - dt); e.vulnT = Math.max(0, e.vulnT - dt);
      e.squashT = Math.max(0, (e.squashT || 0) - dt);
      e.rx *= Math.pow(0.002, dt); e.ry *= Math.pow(0.002, dt); e.atkCd = Math.max(0, e.atkCd - dt);
      const dx = this.w.p[0] - e.x, dy = this.w.p[1] - e.y, d = Math.hypot(dx, dy);
      const sameFloor = Math.abs(this.w.p[2] - e.z) <= 0.7;

      if (e.telegraph > 0) {
        e.telegraph -= dt;
        if (e.kind === "shooter" && e.telegraph > 0.35 && d > 0.05) { e.teleAngle = Math.atan2(dy, dx); e.dirX = dx / d; e.dirY = dy / d; }
        if (e.telegraph <= 0) {
          if (e.kind === "shooter") {
            this.sfx.play("shoot");
            this.projectiles.push({ x: e.x, y: e.y, z: e.z, vx: Math.cos(e.teleAngle) * 4.4, vy: Math.sin(e.teleAngle) * 4.4, life: 1.6 });
            e.atkCd = 2.4;
          } else if (e.teleKind === "cone") {
            const r = e.boss ? 2.55 : 1.5, halfArc = e.boss ? (62 * Math.PI) / 180 : (40 * Math.PI) / 180;
            const diff = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - e.teleAngle), Math.cos(Math.atan2(dy, dx) - e.teleAngle)));
            if (e.boss) this.sfx.play("bell");
            if (d <= r && diff <= halfArc && sameFloor && this.invuln <= 0) this.damagePlayer(e.boss ? 32 : 12);
            e.vulnT = e.boss ? 1.2 : 1.0; e.atkCd = e.boss ? 1.65 : 2.3;
          } else {
            if (e.boss) this.sfx.play("bell");
            if (d <= (e.boss ? 1.65 : 1.1) && sameFloor && this.invuln <= 0) this.damagePlayer(e.boss ? 24 : 8);
            e.atkCd = e.boss ? 1.50 : 2.2;
          }
        }
        continue;
      }

      if (this.t < 1.2 || e.vulnT > 0) continue;
      const spdMul = (e.snareT > 0) ? 0 : ((e.slowT > 0) ? 0.5 : 1);
      if (d > 0.05 && sameFloor && d < 4.5) { e.dirX = dx / d; e.dirY = dy / d; }
      if (e.kind === "shooter") {
        if (sameFloor && d < 4.8 && e.atkCd <= 0 && this.globalTeleCd <= 0 && this.hasLOS([e.x, e.y, e.z], this.w.p)) {
          e.telegraph = 0.90; e.teleMax = 0.90; e.teleKind = "line"; e.teleAngle = Math.atan2(dy, dx); this.globalTeleCd = 0.30;
        }
      } else if (e.kind === "shield") {
        if (sameFloor && d < 1.55 && e.atkCd <= 0 && this.globalTeleCd <= 0) {
          e.telegraph = 0.90; e.teleMax = 0.90; e.teleKind = "cone"; e.teleAngle = Math.atan2(dy, dx); this.globalTeleCd = 0.30;
        } else if (sameFloor && d < 3.4 && d > 1.1) {
          const np = this.w.ground.step([e.x, e.y, e.z], (dx / d) * 0.72 * spdMul * dt, (dy / d) * 0.72 * spdMul * dt);
          e.x = np[0]; e.y = np[1]; e.z = np[2];
        }
      } else if (e.boss) {
        if (sameFloor && d < 2.2 && e.atkCd <= 0 && this.globalTeleCd <= 0) {
          const doSweep = e.hp < e.maxHp * 0.75 && nextRand(this) < 0.55;
          e.teleKind = doSweep ? "cone" : "circle"; e.telegraph = doSweep ? 1.25 : 0.90; e.teleMax = e.telegraph; e.teleAngle = Math.atan2(dy, dx); this.globalTeleCd = 0.35;
        } else if (sameFloor && d < 3.8 && d > 1.2) {
          const np = this.w.ground.step([e.x, e.y, e.z], (dx / d) * 0.78 * spdMul * dt, (dy / d) * 0.78 * spdMul * dt);
          e.x = np[0]; e.y = np[1]; e.z = np[2];
        }
      } else if (sameFloor && d < 1.25 && e.atkCd <= 0 && this.globalTeleCd <= 0) {
        e.telegraph = 0.75; e.teleMax = 0.75; e.teleKind = "circle"; this.globalTeleCd = 0.28;
      } else if (sameFloor && d < 3.5 && d > 0.95) {
        const np = this.w.ground.step([e.x, e.y, e.z], (dx / d) * 0.92 * spdMul * dt, (dy / d) * 0.92 * spdMul * dt);
        e.x = np[0]; e.y = np[1]; e.z = np[2];
      } else {
        e.wanderT -= dt;
        if (e.wanderT <= 0) {
          e.wanderT = 2.0 + nextRand(this) * 1.4; const a = nextRand(this) * Math.PI * 2;
          const tx = e.homeX + Math.cos(a) * 0.8, ty = e.homeY + Math.sin(a) * 0.8;
          const dd = Math.hypot(tx - e.x, ty - e.y) || 1;
          e.wx = (tx - e.x) / dd * 0.30; e.wy = (ty - e.y) / dd * 0.30;
        }
        const np = this.w.ground.step([e.x, e.y, e.z], e.wx * spdMul * dt, e.wy * spdMul * dt);
        e.x = np[0]; e.y = np[1]; e.z = np[2];
      }
    }

    for (let i = this.drops.length - 1; i >= 0; i--) {
      const dr = this.drops[i]; dr.life -= dt;
      if (Math.hypot(this.w.p[0] - dr.x, this.w.p[1] - dr.y) < 1.25 && Math.abs(this.w.p[2] - dr.z) < 0.7) {
        this.gold += dr.gold; this.sfx.play("coin"); this.notify(`+${dr.gold}G / +${dr.xp}XP`, 1.4);
        this.grantXp(dr.xp); this.drops.splice(i, 1); this.saveNow();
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
    const p2 = this.p2;
    let d = dmg;
    if (p2) {
      const st = getCombatStats(this.lv, p2, "melee");
      d = calcDamage({ atk: dmg, mult: 1, targetDef: st.def });
      if (p2.parryT > 0) { d = Math.max(1, Math.round(d * 0.5)); this.sfx.play("guard"); }
      else if (p2.poiseT > 0) { d = Math.max(1, Math.round(d * 0.75)); }
      else if (this.charging && st.activeWeapon?.special === "charge_dr") d = Math.max(1, Math.round(d * 0.75));
      if (p2.equippedPassives.includes("pack_guard") && this.enemies.filter(e => !e.dead && Math.hypot(e.x - this.w.p[0], e.y - this.w.p[1]) < 3.5).length >= 2) {
        d = Math.max(1, Math.round(d * 0.85));
      }
      if (p2.equippedPassives.includes("move_guard") && p2.dodgeStrikeT > 0) d = Math.max(1, Math.round(d * 0.85));
      if (p2.equippedPassives.includes("ally_shield") && this.p1.senaFollowing) d = Math.max(1, Math.round(d * 0.90));
      if (p2.shieldHp > 0) {
        const abs = Math.min(p2.shieldHp, d);
        p2.shieldHp -= abs; d -= abs;
      }
    }
    this.hp = Math.max(0, this.hp - d); this.hurtFlash = 0.22; this.invuln = 0.65; this.shake = 2.8;
    // Persist reduced HP immediately on every non-lethal hit (no throttle window for reload-heal!)
    if (this.hp > 0) this.saveNow();
    this.sfx.play("hurt"); const [hu, hv] = this.w.px(this.w.p);
    this.popup(hu, hv - 38, d > 0 ? `-${d}` : "盾吸収", d > 0 ? "#ff7a66" : "#ffe680", true);
    if (this.hp <= 0) {
      // Proper town defeat return (CHAPTER_01.md / GAME_BLUEPRINT.md):
      // Keep ALL earned gold/xp/lv/relics/settledIds, reset undefeated boss HP only, return safely to Litna inn plaza!
      this.hp = this.maxHp;
      this.action = null; this.buffer = null; this.charging = false; this.chargeT = 0; this.pendingCharge = false;
      this.projectiles = [];
      for (const e of this.enemies) {
        if (e.boss && !e.dead) { e.hp = e.maxHp; e.telegraph = 0; e.vulnT = 0; }
      }
      this.w.way = []; this.w.seat = null;
      this.invuln = 1.6;
      if (this.areaId !== "litna_town" && this.areaId !== "mossvale_valley" && this.onDefeatToTown) {
        this.onDefeatToTown();
      } else {
        const sp = AREAS[this.areaId].spawn;
        const sc = this.w.ground.cell(sp, 0.9);
        if (sc >= 0) this.w.p = this.w.ground.pos(sc);
      }
      this.notify("倒れてしまった…宿場へ戻った", 3.2);
      this.saveNow();
    }
  }

  blitClipped(g, sx, sy, worldP, footY, mood, bias = 0.14, sz = 48, flash = false) {
    const { width: W, height: H } = this.w.meta;
    const im = this.sg.getImageData(0, 0, sz, sz), a = im.data;
    const [rawR, rawG, rawB] = this.w.shine(sx + sz / 2, sy + footY - 8, mood);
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
    // Area portal ground beacons with floating [E] tag when hero approaches
    if (this.areaId === "heron_mill" || this.areaId === "litna_town" || this.areaId === "mossvale_valley") {
      // Hero silhouette crisp contact shadow boost so protagonist never blends into busy grass/flowers
    }
    const PORTAL_DEST = {
      litna_town: { east: "川縁の草原", west: null },
      riverside_meadow: { east: "霧杉の森", west: "リトナ宿場町" },
      mist_forest: { east: "旧鉱山", west: "川縁の草原" },
      old_mine: { east: null, west: "霧杉の森" },
    };
    const drawPortal = (pos, col, isEast) => {
      const destMap = PORTAL_DEST[this.areaId] || {};
      const destName = isEast ? (destMap.east || "次の地") : (destMap.west || "前の地");
      out.push([(pos[0] - pos[1]) * Math.SQRT1_2 + 0.02, (g) => {
        const pulse = Math.sin(this.t * 3.2);
        const [pu, pv] = this.w.px(pos);
        const dist = Math.hypot(this.w.p[0] - pos[0], this.w.p[1] - pos[1]);
        const near = dist < 3.6;
        const showSign = dist < 11.5;
        const accent = isEast ? "#238b7d" : "#c77d24";
        const bright = isEast ? "#8df2dc" : "#ffe084";

        // 1. Isometric ground directional chevron arrows (2 flowing chevrons pointing straight out the exit!)
        g.save();
        // Outward direction vector on the ground plane
        const dirX = isEast ? 1 : -1;
        const dirY = 0;
        const perpX = 0, perpY = 1;
        const drawIsoChevron = (offset, alpha, fillCol, strokeCol) => {
          const tip = this.w.px([pos[0] + dirX * (offset + 0.42), pos[1] + dirY * (offset + 0.42), pos[2] + 0.03]);
          const lWing = this.w.px([pos[0] + dirX * (offset - 0.12) + perpX * 0.62, pos[1] + dirY * (offset - 0.12) + perpY * 0.62, pos[2] + 0.03]);
          const rWing = this.w.px([pos[0] + dirX * (offset - 0.12) - perpX * 0.62, pos[1] + dirY * (offset - 0.12) - perpY * 0.62, pos[2] + 0.03]);
          const notch = this.w.px([pos[0] + dirX * (offset + 0.08), pos[1] + dirY * (offset + 0.08), pos[2] + 0.03]);
          const lBack = this.w.px([pos[0] + dirX * (offset - 0.36) + perpX * 0.46, pos[1] + dirY * (offset - 0.36) + perpY * 0.46, pos[2] + 0.03]);
          const rBack = this.w.px([pos[0] + dirX * (offset - 0.36) - perpX * 0.46, pos[1] + dirY * (offset - 0.36) - perpY * 0.46, pos[2] + 0.03]);
          g.globalAlpha = alpha;
          g.beginPath();
          g.moveTo(tip[0], tip[1]);
          g.lineTo(lWing[0], lWing[1]);
          g.lineTo(lBack[0], lBack[1]);
          g.lineTo(notch[0], notch[1]);
          g.lineTo(rBack[0], rBack[1]);
          g.lineTo(rWing[0], rWing[1]);
          g.closePath();
          g.fillStyle = fillCol;
          g.fill();
          g.lineWidth = 1.5;
          g.strokeStyle = strokeCol;
          g.stroke();
        };
        const shift = ((this.t * 0.9) % 1) * 0.55;
        // Soft outer glow under arrows
        drawIsoChevron(-0.22 + shift, (near ? 0.30 : 0.20), col, accent);
        // Two crisp sequential chevron arrows pointing outward
        drawIsoChevron(-0.34, (near ? 0.92 : 0.72) * (0.65 + 0.35 * Math.sin(this.t * 4.0)), bright, "#3d2914");
        drawIsoChevron(0.24, (near ? 0.96 : 0.78) * (0.65 + 0.35 * Math.sin(this.t * 4.0 - 1.3)), "#fff6d8", "#3d2914");
        // Subtle rising motes
        for (let i = 0; i < 3; i++) {
          const ph = (this.t * 0.75 + i * 0.33) % 1;
          const mx = Math.round(pu + dirX * (ph * 10) + Math.sin(this.t * 2.1 + i * 2.0) * 4);
          const my = Math.round(pv - 4 - ph * 18);
          g.globalAlpha = Math.sin(ph * Math.PI) * (near ? 0.95 : 0.65);
          g.fillStyle = i % 2 === 0 ? "#fff8de" : bright;
          g.fillRect(mx - 1, my - 1, 2, 2);
        }
        g.restore();
      }]);

      // 2. Push Arrow-shaped Cozy Atlas portal sign to FULL-RES screen overlay (crisp retina text, zero blur!)
      out.push([99998, (g) => {
        const [pu, pv] = this.w.px(pos);
        const dist = Math.hypot(this.w.p[0] - pos[0], this.w.p[1] - pos[1]);
        const near = dist < 3.6;
        if (dist >= 13.5) return;
        const bob = Math.sin(this.t * 2.8) * 1.6;
        const nudge = Math.sin(this.t * 3.8) * 1.8 * (isEast ? 1 : -1);
        const ox = isEast ? 34 : -34;
        const bx = pu + ox + nudge;
        const by = pv - (near ? 84 : 52) + bob;
        if (typeof window !== "undefined") {
          window.__OVERLAY_LABELS__ = window.__OVERLAY_LABELS__ || [];
          window.__OVERLAY_LABELS__.push({
            kind: "portal", u: bx, v: by, text: destName, sub: near ? "地図が開く" : "",
            isEast, near, col,
          });
        }
      }]);
    };
    if (this.area.portalEast) {
      drawPortal(this.area.portalEast, "#7fe6d2", true);
    }
    if (this.area.portalWest) {
      drawPortal(this.area.portalWest, "#f5cc6c", false);
    }
    // Echo ring (Relic: 留め金)
    for (const ec of this.echoes) {
      out.push([(ec.x - ec.y) * Math.SQRT1_2 + 0.02, (g) => {
        this.drawGroundCircle(g, ec.x, ec.y, ec.z, 1.55, ec.t < 0.25 ? "#fffef0" : "#ffd25a", true);
      }]);
    }
    // Gathering bell soundwave pulse (寄せ鈴 [B])
    if (this.bellPulseT > 0) {
      out.push([this.w.near - 0.01, (g) => {
        const bp = 1 - this.bellPulseT / 0.55;
        g.globalAlpha = Math.max(0, 1 - bp);
        this.drawGroundCircle(g, this.w.p[0], this.w.p[1], this.w.p[2], 0.8 + bp * 4.5, "#9efae6", false);
        g.globalAlpha = 1;
      }]);
    }

    // Hero (with crisp luminous foot ring so player never blends into NPCs!)
    out.push([this.w.near, (g) => {
      const [u, v] = this.w.px(this.w.p);
      g.fillStyle = "rgba(24,18,22,0.34)";
      g.fillRect(Math.round(u) - 7, Math.round(v) - 1, 14, 3);
      g.fillRect(Math.round(u) - 5, Math.round(v) - 2, 10, 5);
      if (this.p2?.shieldHp > 0) {
        this.drawGroundCircle(g, this.w.p[0], this.w.p[1], this.w.p[2], 0.58, "#ffe680", false);
      }
      this.drawGroundCircle(g, this.w.p[0], this.w.p[1], this.w.p[2], 0.48, "rgba(18, 22, 32, 0.72)", false);
      this.drawGroundCircle(g, this.w.p[0], this.w.p[1], this.w.p[2], 0.42, "#9efaff", false);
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
      // Draw crisp cyan afterimage trails behind dash / thrust lunge!
      for (const ai of this.afterimages) {
        const bmp = this.seqSprites[ai.seq];
        if (!bmp) continue;
        const flip = (ai.dir >= 5 && ai.dir <= 7);
        g.save();
        g.globalAlpha = (ai.life / ai.maxLife) * 0.36;
        if (flip) { g.translate(Math.round(ai.u), 0); g.scale(-1, 1); g.drawImage(bmp, ai.frame * 64, 0, 64, 64, -32, Math.round(ai.v) - 58, 64, 64); }
        else g.drawImage(bmp, ai.frame * 64, 0, 64, 64, Math.round(ai.u) - 32, Math.round(ai.v) - 58, 64, 64);
        g.restore();
      }
      // 48-frame multi-frame fox motion pack (slash 2-hit combo / 360° spin / charge+lunge thrust / living idle / dash / hurt / victory!)
      const hasSeq = !this.baseWalkSheet.__isKnight && this.seqSprites.slash;
      let seqBmp = null, seqCol = 0, seqFlip = (this.w.dir >= 5 && this.w.dir <= 7), drawnSeq = false;
      if (hasSeq) {
        if (this.action) {
          const a = this.action, p = Math.min(0.999, a.t / a.dur);
          if (a.kind === "slash") { seqBmp = this.seqSprites.slash; seqCol = (a.combo ? 4 : 0) + Math.floor(p * 4); }
          else if (a.kind === "spin") { seqBmp = this.seqSprites.spin; seqCol = (a.dir + Math.floor(p * 8)) % 8; seqFlip = false; } // Full 360° body rotation!
          else if (a.kind === "thrust") { seqBmp = this.seqSprites.thrust; seqCol = 4 + Math.floor(p * 4); }
          else if (a.kind === "dodge") { seqBmp = this.seqSprites.dodge; seqCol = Math.floor(p * 4); }
        } else if (this.charging) {
          seqBmp = this.seqSprites.thrust;
          seqCol = Math.min(3, Math.floor((this.chargeT / 0.65) * 4));
        } else if (this.hurtFlash > 0 && this.seqSprites.hurt) {
          seqBmp = this.seqSprites.hurt;
          seqCol = this.hurtFlash > 0.11 ? 0 : 1;
        } else if (this.victoryT > 0 && this.seqSprites.victory) {
          seqBmp = this.seqSprites.victory;
          seqCol = this.victoryT > 1.2 ? 0 : 1;
        } else if (!this.w.seat && !this.w.gone && (this.w.dir === 0 || this.w.dir === 1 || this.w.dir === 7 || this.w.dir === 2 || this.w.dir === 6) && this.seqSprites.idle) {
          const isFront = this.w.dir === 0;
          seqBmp = this.seqSprites.idle;
          seqCol = (isFront ? 0 : 4) + (Math.floor(this.t * 4.5) % 4);
          seqFlip = (this.w.dir === 6 || this.w.dir === 7);
        }
      }
      if (seqBmp) {
        this.sg.clearRect(0, 0, 64, 64);
        this.sg.save();
        if (seqFlip) { this.sg.translate(64, 0); this.sg.scale(-1, 1); }
        this.sg.drawImage(seqBmp, seqCol * 64, 0, 64, 64, 0, 0, 64, 64);
        this.sg.restore();
        this.blitClipped(g, Math.round(u) - 32, Math.round(v) - 58, this.w.p, 58, mood, 0.14, 64, false);
        drawnSeq = true;
      }
      // Fallback for single-pose avatars (Wolf Archer / Cat Mage / Rabbit Support / Courier / Knight)
      const actSpr = !drawnSeq && this.action ? this.actionSprites[this.action.kind] : (!drawnSeq && this.victoryT > 0 ? this.actionSprites.victory : null);
      const sitSpr = !drawnSeq && this.w.seat ? this.actionSprites.sit : null;
      if (actSpr && !this.baseWalkSheet.__isKnight) {
        const flip = (this.w.dir >= 5 && this.w.dir <= 7);
        this.sg.clearRect(0, 0, 64, 64);
        this.sg.save();
        if (flip) { this.sg.translate(64, 0); this.sg.scale(-1, 1); }
        this.sg.drawImage(actSpr, 0, 0);
        this.sg.restore();
        this.blitClipped(g, Math.round(u) - 32, Math.round(v) - 58, this.w.p, 58, mood, 0.14, 64, false);
      } else if (sitSpr && !this.baseWalkSheet.__isKnight) {
        const flip = (this.w.dir >= 5 && this.w.dir <= 7);
        this.sg.clearRect(0, 0, 64, 64);
        this.sg.save();
        if (flip) { this.sg.translate(64, 0); this.sg.scale(-1, 1); }
        this.sg.drawImage(sitSpr, 0, 0);
        this.sg.restore();
        this.blitClipped(g, Math.round(u) - 32, Math.round(v) - 45, this.w.p, 45, mood, 0.22, 64, false);
      } else if (!drawnSeq) {
        this.w.paint(g, mood);
      }
      g.globalAlpha = 1;

      if (this.action) {
        const a = this.action, p = a.t / a.dur, wp = this.weapon;
        const [sdx, sdy] = this.screenDirVec(a.dir);
        const ang = Math.atan2(sdy, sdx);
        const ox = Math.round(u), oy = Math.round(v - 13);
        const wr = Math.round((wp.reachM + (this.upgrades.reach ? 0.15 : 0)) * 20);
        if (a.kind === "slash" && a.t >= 0.08 && a.t <= 0.24) {
          if (this.weaponKind === "bow" || this.weaponKind === "staff") {
            // Bow fires arrow (射), Staff fires magic bolt (弾) — never draw a sword slash arc!
          } else if (this.weaponKind === "chime") {
            g.globalAlpha = 0.85;
            pixelArc(g, ox, oy, 22 + wr * 0.5, 13 + wr * 0.3, ang - 0.65, ang + 0.65, 3, "#ffe878");
            g.globalAlpha = 1;
          } else if (drawnSeq) {
            // Let the hand-painted combo smear in fox_slash_seq.png shine cleanly, adding only a faint icy tip sparkle.
            const tipAng = a.combo ? (ang - 0.55 + p * 0.9) : (ang + 0.55 - p * 0.9);
            const sx = Math.round(ox + Math.cos(tipAng) * (22 + wr * 0.6));
            const sy = Math.round(oy + Math.sin(tipAng) * (13 + wr * 0.35));
            g.globalAlpha = 0.72;
            g.fillStyle = "#e8fdff";
            g.fillRect(sx - 1, sy, 3, 1); g.fillRect(sx, sy - 1, 1, 3);
            g.globalAlpha = 1;
          } else {
            pixelArc(g, ox, oy, 26 + wr, 16 + Math.round(wr * 0.5), ang - 0.98 + p * 0.45, ang + 0.88, 5, "#2b1c14");
            pixelArc(g, ox, oy, 26 + wr, 16 + Math.round(wr * 0.5), ang - 0.95 + p * 0.45, ang + 0.85, 3, wp.core);
            pixelArc(g, ox, oy, 30 + wr, 18 + Math.round(wr * 0.5), ang - 0.78 + p * 0.45, ang + 0.78, 2, wp.edge);
          }
        } else if (a.kind === "thrust" && a.t >= 0.08 && a.t <= 0.30) {
          const stepX = Math.cos(ang), stepY = Math.sin(ang), nx = -stepY, ny = stepX;
          const tp = Math.min(1, (a.t - 0.08) / 0.16);
          if (drawnSeq) {
            // Clean forward ice-lance shockwave ahead of the painted blade tip (never covering the face!)
            const baseR = 20 + Math.round(Math.min(10, wr * 0.5));
            const reachPx = Math.round(baseR + tp * (14 + a.charge * 12));
            const tipX = ox + stepX * reachPx, tipY = oy + stepY * reachPx;
            const spread = 5 + Math.round(a.charge * 4);
            g.globalAlpha = 0.84;
            drawLine(g, ox + stepX * baseR, oy + stepY * baseR, tipX, tipY, "#fffef8", 2);
            drawLine(g, tipX + stepX * 3, tipY + stepY * 3, tipX - stepX * 11 + nx * spread, tipY - stepY * 11 + ny * spread, wp.core, 2);
            drawLine(g, tipX + stepX * 3, tipY + stepY * 3, tipX - stepX * 11 - nx * spread, tipY - stepY * 11 - ny * spread, wp.core, 2);
            drawLine(g, tipX + stepX * 2, tipY + stepY * 2, tipX - stepX * 8 + nx * (spread - 1), tipY - stepY * 8 + ny * (spread - 1), wp.edge, 1);
            drawLine(g, tipX + stepX * 2, tipY + stepY * 2, tipX - stepX * 8 - nx * (spread - 1), tipY - stepY * 8 - ny * (spread - 1), wp.edge, 1);
            g.fillStyle = "#fffef8"; g.fillRect(Math.round(tipX + stepX * 3) - 1, Math.round(tipY + stepY * 3) - 1, 3, 3);
            g.globalAlpha = 1;
          } else {
            const reachPx = Math.round(14 + Math.min(14, wr) + tp * (10 + a.charge * 10));
            for (let i = 6; i <= Math.min(18, reachPx); i++) {
              const px = Math.round(ox + stepX * i), py = Math.round(oy + stepY * i);
              g.fillStyle = "#2b1c14"; g.fillRect(px - 1, py - 1, 3, 3);
              g.fillStyle = i > 14 ? "#fffef4" : wp.blade; g.fillRect(px, py, 2, 2);
            }
            const tipX = ox + stepX * reachPx, tipY = oy + stepY * reachPx;
            const spread = 6 + Math.round(a.charge * 4);
            drawLine(g, tipX + stepX * 4, tipY + stepY * 4, tipX - stepX * 12 + nx * spread, tipY - stepY * 12 + ny * spread, "#2b1c14", 2);
            drawLine(g, tipX + stepX * 4, tipY + stepY * 4, tipX - stepX * 12 - nx * spread, tipY - stepY * 12 - ny * spread, "#2b1c14", 2);
            drawLine(g, tipX + stepX * 3, tipY + stepY * 3, tipX - stepX * 10 + nx * (spread - 1), tipY - stepY * 10 + ny * (spread - 1), a.charge >= 0.65 ? wp.edge : wp.core, 2);
            drawLine(g, tipX + stepX * 3, tipY + stepY * 3, tipX - stepX * 10 - nx * (spread - 1), tipY - stepY * 10 - ny * (spread - 1), a.charge >= 0.65 ? wp.edge : wp.core, 2);
            drawLine(g, ox + stepX * 6 + nx * 4, oy + stepY * 6 + ny * 4, tipX - stepX * 4 + nx * 3, tipY - stepY * 4 + ny * 3, wp.edge, 1);
            drawLine(g, ox + stepX * 6 - nx * 4, oy + stepY * 6 - ny * 4, tipX - stepX * 4 - nx * 3, tipY - stepY * 4 - ny * 3, wp.edge, 1);
            g.fillStyle = "#fffef4"; g.fillRect(Math.round(tipX + stepX * 3) - 1, Math.round(tipY + stepY * 3) - 1, 3, 3);
          }
        } else if (a.kind === "spin") {
          const aStart = -Math.PI + p * Math.PI * 0.6, aEnd = -Math.PI + p * Math.PI * 2.35;
          if (drawnSeq) {
            // Sleek luminous frost vortex ring matching the ice swordsman silhouette!
            g.globalAlpha = 0.85;
            pixelArc(g, ox, oy + 5, 33 + wr, 14 + Math.round(wr * 0.4), aStart, aEnd, 4, "#1e4b6e");
            pixelArc(g, ox, oy + 5, 33 + wr, 14 + Math.round(wr * 0.4), aStart, aEnd, 2, wp.spin);
            pixelArc(g, ox, oy + 6, 37 + wr, 16 + Math.round(wr * 0.4), aStart + 0.25, aEnd, 1, "#f0fdff");
            g.globalAlpha = 1;
          } else {
            pixelArc(g, ox, oy + 4, 34 + wr, 15 + Math.round(wr * 0.4), aStart, aEnd, 6, "#24171c");
            pixelArc(g, ox, oy + 4, 34 + wr, 15 + Math.round(wr * 0.4), aStart, aEnd, 3, wp.spin);
            pixelArc(g, ox, oy + 6, 38 + wr, 17 + Math.round(wr * 0.4), aStart + 0.2, aEnd, 2, wp.edge);
          }
        }
      }
    }]);

    for (const dr of this.drops) {
      out.push([(dr.x - dr.y) * Math.SQRT1_2 + 0.04, (g) => {
        const [u, v] = this.w.px([dr.x, dr.y, dr.z]);
        const cx = Math.round(u), cy = Math.round(v - 4 + Math.sin(this.t * 6 + dr.x) * 1.5);
        g.fillStyle = "rgba(24,18,22,0.30)";
        g.beginPath(); g.ellipse(cx, Math.round(v), 4, 2, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#5c3b10";
        g.beginPath(); g.arc(cx, cy, 4, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#ffd95a";
        g.beginPath(); g.arc(cx, cy, 3, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#fffce0";
        g.fillRect(cx - 1, cy - 2, 2, 2);
      }]);
    }
    for (const tr of this.traps) {
      out.push([(tr.x - tr.y) * Math.SQRT1_2 + 0.02, (g) => {
        this.drawGroundCircle(g, tr.x, tr.y, tr.z, 0.55, "#e0b868", true);
      }]);
    }
    for (const pr of this.playerProjectiles) {
      out.push([(pr.x - pr.y) * Math.SQRT1_2 + 0.06, (g) => {
        const [u, v] = this.w.px([pr.x, pr.y, pr.z]);
        const [u2, v2] = this.w.px([pr.x + (pr.vx || 0) * 0.06, pr.y + (pr.vy || 0) * 0.06, pr.z]);
        const ang = Math.atan2(v2 - v, u2 - u);
        g.save();
        g.translate(Math.round(u), Math.round(v - 9));
        if (pr.kind === "arrow") {
          g.rotate(ang);
          // Crisp elongated glowing arrow shaft + bright tip + fletching!
          g.fillStyle = "rgba(18, 22, 32, 0.85)"; g.fillRect(-10, -2, 20, 4);
          g.fillStyle = "#d8c492"; g.fillRect(-8, -1, 14, 2);
          g.fillStyle = "#b8f6ff"; g.fillRect(5, -2, 5, 4);
          g.fillStyle = "#ffffff"; g.fillRect(7, -1, 3, 2);
          g.fillStyle = "#78d8ff"; g.fillRect(-10, -3, 3, 6);
        } else {
          // Bright pulsing magic orb / fireball bolt with glowing trail!
          const isFire = pr.elem === "fire";
          const col = isFire ? "#ff8838" : "#78d8ff";
          const rad = g.createRadialGradient(0, 0, 1, 0, 0, 10);
          rad.addColorStop(0, "rgba(255,255,240,0.95)");
          rad.addColorStop(0.45, isFire ? "rgba(255,140,56,0.75)" : "rgba(120,216,255,0.75)");
          rad.addColorStop(1, "rgba(255,255,255,0)");
          g.fillStyle = rad;
          g.beginPath(); g.arc(0, 0, 10, 0, Math.PI * 2); g.fill();
          g.fillStyle = "#1d1424";
          g.beginPath(); g.arc(0, 0, 4.5, 0, Math.PI * 2); g.fill();
          g.fillStyle = col;
          g.beginPath(); g.arc(0, 0, 3.5, 0, Math.PI * 2); g.fill();
          g.fillStyle = "#ffffff";
          g.beginPath(); g.arc(-1, -1, 1.6, 0, Math.PI * 2); g.fill();
        }
        g.restore();
      }]);
    }
    // Interactive Treasure Chests (ornate domed brass-bound sprite or crisp painted fallback, closed/open!)
    for (const ch of this.area.chests || []) {
      const opened = Boolean(this.p1?.settledIds?.[ch.id]);
      const [cu, cv] = this.w.px(ch.pos);
      const near = !opened && Math.hypot(this.w.p[0] - ch.pos[0], this.w.p[1] - ch.pos[1]) < 2.2 && Math.abs(this.w.p[2] - ch.pos[2]) < 0.85;
      out.push([(ch.pos[0] - ch.pos[1]) * Math.SQRT1_2 + 0.06, (g) => {
        const x = Math.round(cu), y = Math.round(cv);
        g.fillStyle = "rgba(22,16,12,0.40)";
        g.beginPath(); g.ellipse(x, y + 1, 13, 5, 0, 0, Math.PI * 2); g.fill();
        const spr = this.chestsSprites?.[opened ? "open" : "closed"];
        if (spr && spr.complete && spr.naturalWidth > 0) {
          g.save(); g.imageSmoothingEnabled = false;
          g.drawImage(spr, x - 20, y - 34, 40, 40);
          g.restore();
        } else {
          g.save();
          g.fillStyle = "#382419";
          g.fillRect(x - 13, y - 13, 26, 15);
          g.fillStyle = "#a65332";
          g.fillRect(x - 12, y - 11, 24, 12);
          g.fillStyle = "#7e3a21";
          g.fillRect(x - 12, y - 5, 24, 2);
          if (!opened) {
            g.fillStyle = "#382419";
            g.fillRect(x - 14, y - 20, 28, 9);
            g.fillRect(x - 12, y - 22, 24, 3);
            g.fillStyle = "#be633c";
            g.fillRect(x - 13, y - 19, 26, 7);
            g.fillStyle = "#d97b4f";
            g.fillRect(x - 11, y - 21, 22, 3);
            g.fillStyle = "#d6a34d";
            g.fillRect(x - 9, y - 21, 3, 22);
            g.fillRect(x + 6, y - 21, 3, 22);
            g.fillRect(x - 13, y - 13, 26, 2);
            g.fillStyle = "#ffe49a";
            g.fillRect(x - 3, y - 15, 6, 7);
            g.fillStyle = "#382419";
            g.fillRect(x - 1, y - 12, 2, 3);
          } else {
            g.fillStyle = "#201410";
            g.fillRect(x - 11, y - 13, 22, 6);
            g.fillStyle = "#382419";
            g.fillRect(x - 14, y - 25, 28, 12);
            g.fillStyle = "#8a4126";
            g.fillRect(x - 13, y - 24, 26, 10);
            g.fillStyle = "#d6a34d";
            g.fillRect(x - 9, y - 24, 3, 10);
            g.fillRect(x + 6, y - 24, 3, 10);
            g.fillRect(x - 9, y - 11, 3, 12);
            g.fillRect(x + 6, y - 11, 3, 12);
          }
          g.restore();
        }
        if (!opened) {
          const gp = (this.t % 3.6);
          if (gp < 0.55) {
            const ga = Math.sin((gp / 0.55) * Math.PI);
            g.save(); g.globalAlpha = ga;
            g.fillStyle = "#fff6c2";
            g.fillRect(x + 4, y - 20, 1, 7);
            g.fillRect(x + 1, y - 17, 7, 1);
            g.restore();
          }
        }
        if (near && typeof window !== "undefined") {
          const im = (typeof window !== "undefined" && window.__PIXEL_RPG_INPUT_MODE__) || "keyboard";
          const kTag = im === "gamepad" ? "[A]" : (im === "touch" ? "タップ" : "[E]");
          window.__OVERLAY_LABELS__ = window.__OVERLAY_LABELS__ || [];
          window.__OVERLAY_LABELS__.push({ kind: "tag", u: cu, v: cv - 38, text: `${kTag} 開ける`, col: "#ffe49a" });
        }
      }]);
    }
    for (const pr of this.projectiles) {
      out.push([(pr.x - pr.y) * Math.SQRT1_2 + 0.06, (g) => {
        const [u, v] = this.w.px([pr.x, pr.y, pr.z]);
        g.fillStyle = "#2b1e16"; g.fillRect(Math.round(u) - 3, Math.round(v) - 9, 6, 6);
        g.fillStyle = "#e8f26a"; g.fillRect(Math.round(u) - 2, Math.round(v) - 8, 4, 4);
      }]);
    }
    for (const e of this.enemies) {
      if (e.dead) continue;
      out.push([(e.x - e.y) * Math.SQRT1_2 + 0.05, (g) => {
        const [u, v] = this.w.px([e.x, e.y, e.z]);
        const ux = Math.round(u + e.rx), vy = Math.round(v + e.ry);
        const sr = e.boss ? 12 : (e.kind === "shield" ? 9 : 7);
        g.fillStyle = "rgba(24,18,22,0.38)"; g.fillRect(ux - sr, vy - 1, sr * 2, 3); g.fillRect(ux - sr + 2, vy - 2, sr * 2 - 4, 5);
        if (e.telegraph > 0) {
          const teleMax = Math.max(0.25, e.teleMax || 0.9);
          const prog = Math.max(0, Math.min(1, 1 - e.telegraph / teleMax));
          const urgent = e.telegraph < 0.34;
          const col = urgent ? "#ff4034" : "#ffcb48";
          const fillCol = urgent ? "rgba(255, 62, 48, 0.30)" : "rgba(255, 198, 56, 0.18)";
          const innerCol = urgent ? "rgba(255, 108, 92, 0.42)" : "rgba(255, 224, 110, 0.32)";
          if (e.teleKind === "line") {
            // Solid continuous aim beam corridor (NO broken dots!)
            this.drawGroundBeam(g, e.x, e.y, e.z, e.teleAngle, 5.2, 0.28, fillCol, col);
          } else if (e.teleKind === "cone") {
            const cr = e.boss ? 2.55 : 1.5, ha = e.boss ? (62 * Math.PI) / 180 : (40 * Math.PI) / 180;
            this.fillGroundCone(g, e.x, e.y, e.z, e.teleAngle, ha, cr, fillCol);
            // Expanding inner timing wave toward outer edge!
            this.fillGroundCone(g, e.x, e.y, e.z, e.teleAngle, ha, Math.max(0.18, cr * prog), innerCol);
            this.drawGroundCone(g, e.x, e.y, e.z, e.teleAngle, ha, cr + 0.04, "#24100d", 3.4);
            this.drawGroundCone(g, e.x, e.y, e.z, e.teleAngle, ha, cr, col, 2.0);
          } else {
            const rad = e.boss ? 1.65 : 1.1;
            this.fillGroundCircle(g, e.x, e.y, e.z, rad, fillCol);
            // Expanding solid timing fill + crisp ring meeting outer border right at impact!
            this.fillGroundCircle(g, e.x, e.y, e.z, Math.max(0.15, rad * prog), innerCol);
            this.drawGroundCircle(g, e.x, e.y, e.z, Math.max(0.15, rad * prog), "rgba(255, 250, 210, 0.85)", false, 1.4);
            this.drawGroundCircle(g, e.x, e.y, e.z, rad + 0.04, "#24100d", false, 3.6);
            this.drawGroundCircle(g, e.x, e.y, e.z, rad, col, false, 2.2);
          }
        }
        const hop = Math.sin(this.t * (e.boss ? 2.4 : 3.4) + e.phase) > 0.55 ? -1 : 0;
        let sprKey = e.kind === "boss"
          ? (e.telegraph > 0 ? (e.teleKind === "cone" ? "boss_sweep" : "boss_stomp") : "boss_idle")
          : e.kind === "shooter" ? (e.telegraph > 0 ? "shooter_tele" : "shooter_idle")
            : e.kind === "shield" ? ((e.vulnT > 0 || e.telegraph > 0) ? "shield_open" : "shield_closed")
              : (e.telegraph > 0 ? "slime_tele" : "slime_idle");
        // Prefer dedicated Mist Forest enemy pixel art when loaded!
        if (e.elite === "white_wolf") {
          const wk = e.telegraph > 0 ? "enemy_white_wolf_tele" : "enemy_white_wolf_idle";
          if (this.sprites[wk]) sprKey = wk;
        } else if (e.name === "霧狼") {
          const wk = e.telegraph > 0 ? "enemy_mist_wolf_tele" : "enemy_mist_wolf_idle";
          if (this.sprites[wk]) sprKey = wk;
        } else if (e.name === "蜜羽") {
          const bk = e.telegraph > 0 ? "enemy_honey_bee_tele" : "enemy_honey_bee_idle";
          if (this.sprites[bk]) sprKey = bk;
        }
        const bmp = this.sprites[sprKey];
        if (bmp) {
          const sz = e.boss ? 64 : 48, fy = e.boss ? 58 : 42;
          let sx = 1, sy = 1;
          if (e.squashT > 0) {
            const el = 0.18 - Math.min(0.18, e.squashT);
            const amt = e.squashAmt ?? 0.7;
            if (el < 0.04) { sx = 1 + 0.14 * amt; sy = 1 - 0.14 * amt; }
            else if (el < 0.09) { sx = 1 - 0.06 * amt; sy = 1 + 0.08 * amt; }
            else if (el < 0.15) { sx = 1 + 0.03 * amt; sy = 1 - 0.02 * amt; }
          }
          this.sg.clearRect(0, 0, sz, sz);
          if (sx !== 1 || sy !== 1) {
            this.sg.save();
            this.sg.translate(sz / 2, fy);
            this.sg.scale(sx, sy);
            this.sg.drawImage(bmp, -sz / 2, -fy + hop);
            this.sg.restore();
          } else {
            this.sg.drawImage(bmp, 0, hop);
          }
          this.blitClipped(g, ux - Math.floor(sz / 2), vy - fy, [e.x, e.y, e.z], fy, mood, 0.14, sz, e.flash > 0);
          // Subtle silhouette when enemy is occluded behind canopies/rocks so wolves never turn into ghost labels!
          const W_ = this.w.meta.width, H_ = this.w.meta.height;
          const own_ = (e.x - e.y) * S38 + e.z * 0.5;
          let occ = 0;
          for (const oy of [6, 14, 22]) {
            const px_ = Math.max(0, Math.min(W_ - 1, ux)), py_ = Math.max(0, Math.min(H_ - 1, vy - oy));
            const dv = this.w.depth[py_ * W_ + px_] || 0;
            if (dv && dv / 100 - 64 > own_ + oy * 0.5 / (32 * S34) + 0.18) occ++;
          }
          if (occ >= 2) {
            // Crisp cyan-tinted translucent silhouette so wolves/slimes behind dense canopies stay clearly readable!
            this.sg.clearRect(0, 0, sz, sz);
            this.sg.drawImage(bmp, 0, hop);
            this.sg.globalCompositeOperation = "source-atop";
            this.sg.fillStyle = "rgba(184, 246, 255, 0.58)";
            this.sg.fillRect(0, 0, sz, sz);
            this.sg.globalCompositeOperation = "source-over";
            g.save();
            g.globalAlpha = 0.68;
            g.drawImage(this.sc, 0, 0, sz, sz, ux - Math.floor(sz / 2), vy - fy, sz, sz);
            g.restore();
          }
        }
        if (e.hp < e.maxHp || e.boss) {
          const bw = e.boss ? 38 : 26, bx = ux - Math.floor(bw / 2), by = vy - (e.boss ? 46 : 31);
          g.fillStyle = "#1c1318"; g.fillRect(bx - 1, by - 1, bw + 2, 5);
          g.fillStyle = e.boss ? "#f4a438" : (e.vulnT > 0 ? "#ff98aa" : "#ef5340");
          g.fillRect(bx, by, Math.max(0, Math.round(bw * (e.hp / e.maxHp))), 3);
        }
        // Subtle crisp telegraph interrupt hint for Bell Eater when charging/telegraphing!
        if (e.boss && e.id === "om_bell_eater" && e.telegraph > 0 && typeof window !== "undefined") {
          window.__OVERLAY_LABELS__ = window.__OVERLAY_LABELS__ || [];
          window.__OVERLAY_LABELS__.push({ kind: "enemy", u, v: v - 56, text: "溜め突きで妨害！", col: "#ffe86b" });
        }
        // Info passive: weak_sight (常時有効・防御値表示!) -> full-res screen overlay
        if (this.p2?.unlockedPassives?.includes("weak_sight")) {
          const distToP = Math.hypot(e.x - this.w.p[0], e.y - this.w.p[1]);
          if (e.boss || e.hp < e.maxHp || e.telegraph > 0 || distToP < 4.8) {
            const eName = e.name || (e.boss ? "大苔スライム" : (e.kind === "shield" ? "盾蕾" : (e.kind === "shooter" ? "莢射ち虫" : "苔スライム")));
            if (typeof window !== "undefined") {
              window.__OVERLAY_LABELS__ = window.__OVERLAY_LABELS__ || [];
              window.__OVERLAY_LABELS__.push({ kind: "enemy", u, v: v - (e.boss ? 53 : 38), text: distToP < 3.6 || e.hp < e.maxHp ? `${eName}（守${e.def || 0}）` : eName, col: "#b8f6ff" });
            }
          }
        }
      }]);
    }
    // Multi-point occlusion check (head, chest, hip) -> crisp animated translucent silhouette when behind roof/trees!
    if (this.w.p) {
      out.push([999, (g) => {
        const [u, v] = this.w.px(this.w.p);
        const ux = Math.round(u), vy = Math.round(v);
        const W = this.w.meta.width, H = this.w.meta.height;
        const own = (this.w.p[0] - this.w.p[1]) * S38 + this.w.p[2] * 0.5;
        let occCount = 0;
        for (const oy of [6, 16, 26]) {
          const px = Math.max(0, Math.min(W - 1, ux)), py = Math.max(0, Math.min(H - 1, vy - oy));
          const dVal = this.w.depth[py * W + px] || 0;
          if (dVal && dVal / 100 - 64 > own + oy * 0.5 / (32 * S34) + 0.18) occCount++;
        }
        if (occCount >= 2) {
          // Very faint cool-blue silhouette ONLY (no ring on roof!) so it clearly reads "behind roof"
          g.save();
          g.globalAlpha = 0.20;
          const stepFrame = this.w.gone ? Math.floor(this.w.gone / 0.285) % 8 : 2;
          g.drawImage(this.w.sheet, stepFrame * 64, this.w.dir * 64, 64, 64, ux - 32, vy - 58, 64, 64);
          g.restore();
        }
      }]);
    }
    // Soft glowing directional breadcrumb sparkles (never blocky black-bordered squares!)
    if ((this.areaId === "litna_town" || this.areaId === "mossvale_valley") && this.guidePath && this.guidePath.length >= 2) {
      out.push([990, (g) => {
        const pts = [];
        for (let i = 0; i < this.guidePath.length - 1; i++) {
          const a = this.guidePath[i], b = this.guidePath[i + 1];
          const segD = Math.hypot(b[0] - a[0], b[1] - a[1]);
          const n = Math.max(1, Math.floor(segD / 1.35));
          for (let k = 1; k <= n; k++) {
            const t = k / n;
            pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]);
          }
        }
        const limit = Math.min(pts.length, 6);
        const col = this.questStage === "carry" ? "#ffe484" : "#b8fff0";
        for (let i = 0; i < limit; i++) {
          const [du, dv] = this.w.px(pts[i]);
          const rx = Math.round(du), ry = Math.round(dv - 2);
          const pulse = 0.35 + 0.40 * Math.sin(this.t * 4.5 - i * 0.7);
          g.globalAlpha = pulse * (1 - i / (limit + 2) * 0.5);
          g.fillStyle = col;
          g.beginPath();
          g.moveTo(rx, ry - 3);
          g.lineTo(rx + 4, ry);
          g.lineTo(rx, ry + 3);
          g.lineTo(rx - 4, ry);
          g.closePath();
          g.fill();
          g.fillStyle = "#fffef2";
          g.beginPath(); g.arc(rx, ry, 1.2, 0, Math.PI * 2); g.fill();
        }
        g.globalAlpha = 1;
      }]);
    }
    // Click-to-walk destination ring
    if (this.walkGoal) {
      out.push([(this.walkGoal[0] - this.walkGoal[1]) * Math.SQRT1_2 + 0.01, (g) => {
        this.drawGroundCircle(g, this.walkGoal[0], this.walkGoal[1], this.walkGoal[2], 0.35 + Math.sin(this.t * 7) * 0.06, "#fff2a8", true);
      }]);
    }
    // Unreachable click feedback (crisp red X ripple!)
    if (this.invalidClickFx) {
      out.push([995, (g) => {
        const fx = this.invalidClickFx;
        const a = Math.max(0, Math.min(1, fx.t / 0.65));
        const x = Math.round(fx.u), y = Math.round(fx.v);
        g.save();
        g.globalAlpha = a;
        drawLine(g, x - 5, y - 5, x + 5, y + 5, "#261214", 3);
        drawLine(g, x + 5, y - 5, x - 5, y + 5, "#261214", 3);
        drawLine(g, x - 4, y - 4, x + 4, y + 4, "#ff685c", 2);
        drawLine(g, x + 4, y - 4, x - 4, y + 4, "#ff685c", 2);
        g.restore();
      }]);
    }
    // High-depth X-ray silhouette drawn ONLY when occluded behind trees/buildings (keeps sprites crisp in open areas!)
    out.push([99999, (g) => {
      const dMap = this.w.depth, mw = this.w.meta?.width || 0, mh = this.w.meta?.height || 0;
      const s38 = Math.sqrt(3 / 8), s34 = Math.sqrt(3 / 4);
      const isOccluded = (sx, sy, own, dyOff) => {
        if (!dMap || sx < 0 || sy < 0 || sx >= mw || sy >= mh) return false;
        const d = dMap[sy * mw + sx];
        return d && (d / 100 - 64 > own + dyOff * 0.5 / (32 * s34) + 0.14);
      };
      g.save();
      const [hu, hv] = this.w.px(this.w.p);
      const hx = Math.round(hu), hy = Math.round(hv);
      const hOwn = (this.w.p[0] - this.w.p[1]) * s38 + this.w.p[2] * 0.5;
      const heroHidden = isOccluded(hx, hy - 14, hOwn, 14) || isOccluded(hx, hy - 25, hOwn, 25);
      if (heroHidden) {
        g.globalAlpha = 0.72;
        g.strokeStyle = "#183640";
        g.lineWidth = 3;
        g.beginPath(); g.ellipse(hx, hy, 8, 3.5, 0, 0, Math.PI * 2); g.stroke();
        g.strokeStyle = "#9efaff";
        g.lineWidth = 1.5;
        g.beginPath(); g.ellipse(hx, hy, 8, 3.5, 0, 0, Math.PI * 2); g.stroke();
        g.globalAlpha = 0.42;
        g.fillStyle = "#b8fbff";
        g.beginPath(); g.ellipse(hx, hy - 14, 5, 10, 0, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(hx, hy - 25, 4.5, 0, Math.PI * 2); g.fill();
        g.globalAlpha = 0.85;
        g.fillStyle = "#ffe896";
        g.fillRect(hx - 1, hy - 34, 3, 1); g.fillRect(hx, hy - 35, 1, 3);
      }
      for (const e of this.enemies) {
        if (e.dead) continue;
        const [eu, ev] = this.w.px([e.x, e.y, e.z]);
        const ex = Math.round(eu), ey = Math.round(ev);
        const eOwn = (e.x - e.y) * s38 + e.z * 0.5;
        if (!isOccluded(ex, ey - 10, eOwn, 10)) continue;
        g.globalAlpha = 0.62;
        g.strokeStyle = e.boss ? "#ffcb57" : "#ff867c";
        g.lineWidth = e.boss ? 2 : 1.3;
        g.beginPath();
        g.ellipse(ex, ey, e.boss ? 13 : 7, e.boss ? 6 : 3.5, 0, 0, Math.PI * 2);
        g.stroke();
      }
      g.restore();
    }]);
    return out;
  }

  paintFx(g) {
    if (this.levelUpFx > 0) {
      const lp = 1 - this.levelUpFx / (this.bannerDur || 2.2), [hu, hv] = this.w.px(this.w.p);
      const x = Math.round(hu), y = Math.round(hv);
      if (lp < 0.78) {
        const pa = lp < 0.14 ? lp / 0.14 : Math.max(0, 1 - (lp - 0.14) / 0.64);
        const wo = Math.max(4, Math.round(28 * (1 - lp * 0.6))), wm = Math.max(2, Math.round(14 * (1 - lp * 0.6))), wc = Math.max(2, Math.round(5 * (1 - lp * 0.5)));
        g.globalAlpha = pa * 0.16; g.fillStyle = "#ffd64a"; g.fillRect(x - Math.floor(wo / 2), 0, wo, Math.max(0, y - 42));
        g.globalAlpha = pa * 0.26; g.fillStyle = "#fff098"; g.fillRect(x - Math.floor(wm / 2), 0, wm, Math.max(0, y - 42));
        g.globalAlpha = pa * 0.42; g.fillStyle = "#fffef4"; g.fillRect(x - Math.floor(wc / 2), 0, wc, Math.max(0, y - 42));
        g.globalAlpha = 1;
      }
      const ba = lp < 0.12 ? lp / 0.12 : (lp > 0.78 ? Math.max(0, 1 - (lp - 0.78) / 0.22) : 1);
      // Float level-up banner well ABOVE hero sprite so job swap (Knight/Courier) stays 100% visible!
      const by = Math.max(28, y - 78 - Math.sin(Math.min(1, lp * 2.4) * Math.PI * 0.5) * 6);
      const titleTxt = this.bannerTitle || (this.questStage === "delivered" ? "★ DELIVERED ★" : "★ LEVEL UP ★");
      const subTxt = this.bannerSub || `Lv.${this.lv}  HP+20  ATK+5`;
      if (typeof window !== "undefined") {
        window.__OVERLAY_LABELS__ = window.__OVERLAY_LABELS__ || [];
        window.__OVERLAY_LABELS__.push({ kind: "banner", u: hu, v: by, text: titleTxt, sub: subTxt, alpha: ba });
      }
    }
    for (const s of this.sparks) { g.fillStyle = s.color; g.fillRect(Math.round(s.x), Math.round(s.y), 2, 2); }
    for (const pp of this.popups) {
      const a = Math.max(0, Math.min(1, pp.life / pp.maxLife));
      if (typeof window !== "undefined") {
        window.__OVERLAY_LABELS__ = window.__OVERLAY_LABELS__ || [];
        window.__OVERLAY_LABELS__.push({ kind: "popup", u: pp.x, v: pp.y, text: pp.text, col: pp.color, alpha: a });
      }
    }
  }
}
