// MOSSVALE Pixel Combat Layer over nb3-pixel-craft Heron Mill!
// Strict integer pixel grid, per-pixel depth occlusion, mood lighting, and cozy RPG pacing.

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
    } else if (kind === "coin") {
      o.type = "triangle"; o.frequency.setValueAtTime(784, t); o.frequency.setValueAtTime(1046, t + 0.06);
      g.gain.setValueAtTime(0.07, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      o.start(t); o.stop(t + 0.18);
    } else if (kind === "heal") {
      o.type = "sine"; o.frequency.setValueAtTime(523, t); o.frequency.setValueAtTime(659, t + 0.08); o.frequency.setValueAtTime(784, t + 0.16);
      g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      o.start(t); o.stop(t + 0.28);
    } else if (kind === "levelup") {
      // Classic bright 4-note JRPG fanfare chord!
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
    }
  }
}

export const WEAPONS = [
  { id: "iron", name: "鉄剣", atk: 0, reach: 0, core: "#fff8d6", edge: "#ffd25a", spin: "#9efae6", spark: "#ffe88a", blade: "#e8f2ff", bladeOut: "#4c5a6c" },
  { id: "frost", name: "蒼氷剣", atk: 8, reach: 8, core: "#f0fcff", edge: "#58d4ff", spin: "#7ef0ff", spark: "#9cf2ff", blade: "#d6f6ff", bladeOut: "#2a5d7c" },
  { id: "gold", name: "黄金大剣", atk: 16, reach: 14, core: "#fffef0", edge: "#ffaa2b", spin: "#ffe46a", spark: "#ffd64a", blade: "#fff0a8", bladeOut: "#7a4d12" },
];

export const CAPES = [
  { id: "crimson", name: "紅マント", tint: null },
  { id: "moss", name: "森マント", tint: [0.34, 1.05, 0.52] },
  { id: "cobalt", name: "蒼マント", tint: [0.32, 0.68, 1.24] },
];

// Live pixel-exact palette ramp swap on the knight's crimson cape (leaves armor/hair/skin untouched!)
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
    // Target pure saturated crimson/maroon cape pixels strictly (never hair, skin, boots, or blue plate!)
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

const S38 = Math.sqrt(3 / 8);
const S34 = Math.sqrt(0.75);

// Helper: draw integer pixel circle/ellipse outline or filled rounded dome row by row
function fillDomeRow(g, cx, y, halfW, color) {
  const hw = Math.round(halfW);
  if (hw <= 0) return;
  g.fillStyle = color;
  g.fillRect(Math.round(cx) - hw, Math.round(y), hw * 2, 1);
}

// Crisp organic rounded dome Moss Slime on a local sprite canvas (so we can depth-clip & mood-tint cleanly!)
function drawOrganicSlime(g, cx, cy, phase, boss, squash, flash, telegraph) {
  const rxBase = boss ? 12 : 8;
  const ryBase = boss ? 14 : 10;
  const wobble = Math.sin(phase * 2.4);
  const hop = telegraph > 0
    ? (telegraph < 0.22 ? -4 : (Math.floor(phase * 18) % 2 === 0 ? -1 : 0))
    : (wobble > 0.55 ? -2 : (wobble > 0.1 ? -1 : 0));
  const sq = squash ? 1.24 : (telegraph > 0.22 ? 1.14 : (wobble > 0.55 ? 0.92 : 1.0));
  const rx = Math.round(rxBase * sq);
  const ry = Math.round(ryBase / Math.sqrt(sq));
  const by = Math.round(cy) + hop;

  // Color palette: normal moss-jade, telegraph warm-amber/coral, boss deeper emerald + gold crown
  const pal = flash > 0
    ? { out: "#fffdf0", deep: "#fffdf0", mid: "#fffdf0", hi: "#fffdf0", spec: "#ffffff", cheek: "#fffdf0", eye: "#fffdf0" }
    : telegraph > 0
      ? { out: "#331e18", deep: "#b85038", mid: "#e27c44", hi: "#f6b868", spec: "#fff4cf", cheek: "#ff9e78", eye: "#241612" }
      : boss
        ? { out: "#1b281d", deep: "#336947", mid: "#529b62", hi: "#8ed484", spec: "#e8ffd6", cheek: "#e4847a", eye: "#1b1c18" }
        : { out: "#1f2b1c", deep: "#437a47", mid: "#6ab35d", hi: "#a8dc7e", spec: "#f0ffe0", cheek: "#e68e82", eye: "#221e1a" };

  // Teardrop dome silhouette (flat-rounded bottom, gently tapered crown!)
  const widths = [];
  for (let row = 0; row < ry; row++) {
    const t = row / (ry - 1); // 0=top, 1=bottom
    let w;
    if (t < 0.72) {
      w = Math.sin((t / 0.72) * (Math.PI * 0.5)) * rx;
      // slight cute bell taper near very top
      if (t < 0.25) w *= 0.88 + (t / 0.25) * 0.12;
    } else {
      const b = (t - 0.72) / 0.28;
      w = rx * (1 - b * b * 0.22);
    }
    widths.push(Math.max(2, Math.round(w)));
  }

  const topY = by - ry;
  // Pass 1: crisp 1px rounded outline
  g.fillStyle = pal.out;
  for (let row = 0; row < ry; row++) {
    const hw = widths[row];
    g.fillRect(Math.round(cx) - hw - 1, topY + row, hw * 2 + 2, 1);
  }
  fillDomeRow(g, cx, topY - 1, Math.max(1, widths[0] - 1), pal.out);
  fillDomeRow(g, cx, by, Math.max(2, widths[ry - 1] - 1), pal.out);

  // Pass 2: inner layered shading (deep bottom rim -> jade mid -> bright dome top)
  for (let row = 0; row < ry; row++) {
    const hw = widths[row];
    const t = row / (ry - 1);
    fillDomeRow(g, cx, topY + row, hw, t > 0.70 ? pal.deep : pal.mid);
  }
  // Curved upper-left sunlit cushion
  for (let row = 0; row < Math.max(2, Math.floor(ry * 0.56)); row++) {
    const hw = Math.max(1, Math.round(widths[row] * 0.72));
    g.fillStyle = pal.hi;
    g.fillRect(Math.round(cx) - hw + 0, topY + row, Math.max(1, Math.round(hw * 1.4)), 1);
  }
  // Glossy dewdrop specular highlight
  const sx = Math.round(cx - rx * 0.42), sy = topY + Math.max(2, Math.floor(ry * 0.25));
  g.fillStyle = pal.spec;
  g.fillRect(sx, sy, boss ? 3 : 2, 2);
  g.fillRect(sx + 1, sy - 1, boss ? 2 : 1, 1);

  // Boss: golden moss crown / Normal: bouncy 2-leaf sprout!
  if (boss) {
    const cyCrown = topY - 4;
    g.fillStyle = flash > 0 ? "#fffdf0" : "#3a2414";
    g.fillRect(cx - 5, cyCrown, 10, 4);
    g.fillStyle = flash > 0 ? "#fffdf0" : "#f0bc42";
    g.fillRect(cx - 4, cyCrown + 1, 8, 2);
    g.fillRect(cx - 4, cyCrown - 1, 2, 2);
    g.fillRect(cx - 1, cyCrown - 2, 2, 3);
    g.fillRect(cx + 2, cyCrown - 1, 2, 2);
    g.fillStyle = flash > 0 ? "#fffdf0" : "#e85444";
    g.fillRect(cx, cyCrown + 1, 1, 1);
  } else {
    const lean = Math.round(Math.sin(phase * 3) * 0.8);
    g.fillStyle = pal.out;
    g.fillRect(cx + lean, topY - 3, 1, 3);
    g.fillStyle = flash > 0 ? "#fffdf0" : "#9be06c";
    g.fillRect(cx - 2 + lean, topY - 4, 2, 2);
    g.fillRect(cx + 1 + lean, topY - 4, 2, 1);
    g.fillStyle = flash > 0 ? "#fffdf0" : "#5c9e44";
    g.fillRect(cx - 1 + lean, topY - 3, 1, 1);
    g.fillRect(cx + 1 + lean, topY - 3, 1, 1);
  }

  // Cute blinking pixel eyes + rosy cheeks
  if (flash <= 0) {
    const blink = (Math.floor(phase * 0.7) % 7 === 6 && Math.sin(phase * 6) > 0.85);
    const ey = by - Math.round(ry * 0.38);
    const eo = boss ? 4 : 3;
    g.fillStyle = pal.eye;
    if (blink) {
      g.fillRect(cx - eo, ey, 2, 1);
      g.fillRect(cx + eo - 1, ey, 2, 1);
    } else {
      g.fillRect(cx - eo, ey - 1, 2, boss ? 3 : 2);
      g.fillRect(cx + eo - 1, ey - 1, 2, boss ? 3 : 2);
      g.fillStyle = "#ffffff";
      g.fillRect(cx - eo, ey - 1, 1, 1);
      g.fillRect(cx + eo - 1, ey - 1, 1, 1);
    }
    g.fillStyle = pal.cheek;
    g.fillRect(cx - eo - 2, ey + 1, 2, 1);
    g.fillRect(cx + eo + 1, ey + 1, 2, 1);
    // tiny smiling mouth (or determined ^ when telegraphing)
    g.fillStyle = pal.eye;
    if (telegraph > 0) g.fillRect(cx - 1, ey + 1, 2, 1);
    else g.fillRect(cx - 1, ey + 2, 2, 1);
  }
}

// Stepped pixel-grid arc helper (zero mushy anti-aliased strokes!)
function pixelArc(g, cx, cy, rx, ry, a0, a1, thickness, color) {
  g.fillStyle = color;
  const steps = Math.max(12, Math.round(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.4));
  for (let i = 0; i <= steps; i++) {
    const a = a0 + (a1 - a0) * (i / steps);
    for (let t = 0; t < thickness; t++) {
      const px = Math.round(cx + Math.cos(a) * (rx - t));
      const py = Math.round(cy + Math.sin(a) * (ry - t * 0.55));
      g.fillRect(px, py, 1, 1);
    }
  }
}

export class PixelCombat {
  constructor(walker) {
    this.w = walker;
    this.sfx = new PixelAudio();
    // Place hero in the bright open stone plaza in front of the mill door (clear of the streetlamp!)
    const G = walker.ground;
    const heroStart = [1.45, -7.25];
    const hc = G.cell([heroStart[0], heroStart[1], 0.0], 0.8);
    if (hc >= 0) {
      walker.p = G.pos(hc);
      walker.dir = 2; // facing E toward jetty/bridge
    }
    this.hp = 100; this.maxHp = 100; this.xp = 0; this.nextXp = 80; this.lv = 1; this.atk = 24; this.gold = 0;
    this.kills = 0;
    this.weaponIdx = 0; this.capeIdx = 0;
    this.baseWalkSheet = walker.sheet;
    this.baseSitSheet = walker.seats;
    this.capeCache = { walk: new Map([["crimson", walker.sheet]]), sit: new Map([["crimson", walker.seats]]) };
    this.action = null;
    this.charging = false; this.chargeT = 0;
    this.invuln = 0; this.hurtFlash = 0; this.hitStop = 0; this.shake = 0;
    this.levelUpFx = 0; // 0..2.2s epic light pillar & fanfare banner!
    this.healTick = 0;
    this.enemies = [];
    this.sparks = [];
    this.popups = [];
    this.drops = [];
    this.t = 0;
    // Reusable offscreen sprite buffer for exact per-pixel depth clipping + mood tinting
    this.sc = new OffscreenCanvas(48, 48);
    this.sg = this.sc.getContext("2d", { willReadFrequently: true });
    this.respawnEnemies();
  }

  get weapon() { return WEAPONS[this.weaponIdx]; }
  get cape() { return CAPES[this.capeIdx]; }

  setWeapon(idx) {
    this.weaponIdx = (idx + WEAPONS.length) % WEAPONS.length;
    const [hu, hv] = this.w.px(this.w.p);
    this.spawnSparks(hu, hv - 16, 6, this.weapon.edge);
    this.popup(hu, hv - 36, this.weapon.name, this.weapon.core);
  }

  setCape(idx) {
    this.capeIdx = (idx + CAPES.length) % CAPES.length;
    const cp = this.cape;
    if (!this.capeCache.walk.has(cp.id)) {
      this.capeCache.walk.set(cp.id, recolorCapeSheet(this.baseWalkSheet, cp.tint));
      this.capeCache.sit.set(cp.id, recolorCapeSheet(this.baseSitSheet, cp.tint));
    }
    this.w.sheet = this.capeCache.walk.get(cp.id);
    this.w.seats = this.capeCache.sit.get(cp.id);
    const [hu, hv] = this.w.px(this.w.p);
    this.spawnSparks(hu, hv - 18, 6, cp.id === "moss" ? "#98f49a" : (cp.id === "cobalt" ? "#7cd0ff" : "#ff8878"));
    this.popup(hu, hv - 36, cp.name, "#fff4d8");
  }

  triggerLevelUp() {
    this.lv++;
    this.nextXp = Math.round(this.nextXp * 1.4);
    this.maxHp += 20; this.hp = this.maxHp;
    this.atk += 5;
    this.levelUpFx = 2.2;
    this.hitStop = 0.055;
    this.shake = 3.8;
    this.sfx.play("levelup");
    const [hu, hv] = this.w.px(this.w.p);
    // Rising golden confetti & emerald sparkle fountain!
    for (let i = 0; i < 30; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 22 + Math.random() * 64;
      const colors = ["#fffbe0", "#ffe25a", "#ffb83c", "#98f8d0"];
      this.sparks.push({
        x: hu + (Math.random() - 0.5) * 14, y: hv - 6 - Math.random() * 20,
        vx: Math.cos(a) * spd * 0.75, vy: -55 - Math.random() * 90,
        life: 0.75 + Math.random() * 0.65, color: colors[i % colors.length],
      });
    }
  }

  grantXp(amount) {
    this.xp += amount;
    while (this.xp >= this.nextXp) {
      this.xp -= this.nextXp;
      this.triggerLevelUp();
    }
  }

  // Place slimes intentionally at open, 100% visible, walkable Heron Mill landmarks!
  respawnEnemies() {
    const G = this.w.ground;
    const targets = [
      { x: 3.35, y: -6.45, z: -0.18, boss: false }, // wooden jetty (open first duel!)
      { x: 0.15, y: -4.35, z: 0.0, boss: false },   // right outside mill green door
      { x: -0.65, y: 5.75, z: 0.0, boss: false },   // open north lawn under cherry tree lamp
      { x: 1.45, y: 5.65, z: 0.0, boss: false },    // open east lawn near bridge stairs
      { x: 3.75, y: 4.95, z: 0.48, boss: true },    // Crown Moss Slime mini-boss guarding the bridge!
    ];
    this.enemies = [];
    const pickNearest = (tx, ty, tz) => {
      const direct = G.cell([tx, ty, tz], 0.6);
      if (direct >= 0) return direct;
      let best = -1, bd = 1e9;
      for (let i = 0; i < G.z.length; i++) {
        if (G.z[i] !== G.z[i]) continue;
        const p = G.pos(i);
        const d = (p[0] - tx) ** 2 + (p[1] - ty) ** 2;
        if (d < bd) { bd = d; best = i; }
      }
      return best;
    };
    targets.forEach((tg, i) => {
      const c = pickNearest(tg.x, tg.y, tg.z);
      if (c < 0) return;
      const p = G.pos(c);
      this.enemies.push({
        id: `slime_${i}`, x: p[0], y: p[1], z: p[2], homeX: p[0], homeY: p[1], homeZ: p[2],
        boss: tg.boss,
        hp: tg.boss ? 160 : 60, maxHp: tg.boss ? 160 : 60, dead: false, respawn: 0,
        phase: i * 1.17, flash: 0, rx: 0, ry: 0,
        atkCd: 1.8 + i * 0.45, telegraph: 0, wanderT: 1.2 + i * 0.5, wx: 0, wy: 0,
      });
    });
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

  // Turn hero toward a world/screen point so attacks feel responsive and fair
  facePoint(u, v) {
    const [hu, hv] = this.w.px(this.w.p);
    const dx = u - hu, dy = v - hv;
    if (Math.hypot(dx, dy) < 2) return;
    const a = Math.atan2(dx, dy);
    this.w.dir = (Math.round((a / Math.PI) * 4) + 8) % 8;
  }

  autoAim() {
    let best = null, bestD = 72; // screen px
    const [hu, hv] = this.w.px(this.w.p);
    for (const e of this.enemies) {
      if (e.dead) continue;
      const [eu, ev] = this.w.px([e.x, e.y, e.z]);
      const d = Math.hypot(eu - hu, (ev - hv) * 1.15);
      if (d < bestD) { bestD = d; best = [eu, ev]; }
    }
    if (best) this.facePoint(best[0], best[1]);
  }

  enemyAt(u, v) {
    for (const e of this.enemies) {
      if (e.dead) continue;
      const [eu, ev] = this.w.px([e.x, e.y, e.z]);
      const r = e.boss ? 18 : 13;
      if (Math.hypot(eu - u, (ev - 8 - v)) < r) return e;
    }
    return null;
  }

  startAction(kind, aimScreen = null) {
    if (this.action) return;
    if (this.w.seat) this.w.up();
    this.charging = false;
    const charge = kind === "thrust" ? Math.min(1, this.chargeT / 0.8) : 0;
    this.chargeT = 0;
    if (aimScreen) this.facePoint(aimScreen[0], aimScreen[1]);
    else if (kind === "slash" || kind === "thrust") this.autoAim();
    this.action = {
      kind, t: 0, hit: new Set(), charge, dir: this.w.dir,
      dur: kind === "spin" ? 0.44 : (kind === "thrust" ? 0.34 : (kind === "dodge" ? 0.24 : 0.28)),
    };
    if (kind === "dodge") {
      this.invuln = Math.max(this.invuln, 0.28);
      this.sfx.play("dodge");
    } else {
      this.sfx.play("swing");
    }
  }

  beginCharge() {
    if (this.action || this.charging) return;
    if (this.w.seat) this.w.up();
    this.charging = true; this.chargeT = 0;
  }

  releaseCharge() {
    if (!this.charging) return;
    this.startAction("thrust");
  }

  spawnSparks(u, v, n, color) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 28 + Math.random() * 54;
      this.sparks.push({ x: u, y: v, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 16, life: 0.22 + Math.random() * 0.14, color });
    }
  }

  popup(u, v, text, color = "#fff4d0") {
    this.popups.push({ x: u, y: v, text, color, life: 0.72, maxLife: 0.72 });
  }

  step(dt, keys = [0, 0]) {
    this.t += dt;
    this.shake = Math.max(0, this.shake - dt * 18);
    this.invuln = Math.max(0, this.invuln - dt);
    this.hurtFlash = Math.max(0, this.hurtFlash - dt);
    this.levelUpFx = Math.max(0, this.levelUpFx - dt);
    if (this.hitStop > 0) { this.hitStop -= dt; return; }
    if (this.charging) this.chargeT = Math.min(1.0, this.chargeT + dt);

    // Cozy bench resting heals HP!
    if (this.w.seat && this.hp < this.maxHp) {
      this.healTick += dt;
      if (this.healTick >= 0.85) {
        this.healTick = 0;
        const gain = Math.min(12, this.maxHp - this.hp);
        this.hp += gain;
        const [hu, hv] = this.w.px(this.w.p);
        this.sfx.play("heal");
        this.spawnSparks(hu, hv - 12, 5, "#9cf8c4");
        this.popup(hu, hv - 32, `+${gain}`, "#9cf8c4");
      }
    }

    // Hero action / movement
    if (this.action) {
      const a = this.action;
      a.t += dt;
      const p = a.t / a.dur;
      if (a.kind === "dodge") {
        const [dx, dy] = this.dirVec(a.dir);
        this.w.move(dx * 6.8 * dt, dy * 6.8 * dt);
      } else if (a.kind === "thrust" && p >= 0.16 && p <= 0.68) {
        const [dx, dy] = this.dirVec(a.dir);
        this.w.move(dx * (4.6 + a.charge * 4.8) * dt, dy * (4.6 + a.charge * 4.8) * dt);
      } else if (a.kind === "spin") {
        this.w.dir = (a.dir + Math.floor(p * 8)) % 8;
      }
      const hitWin = a.kind === "slash" ? (p >= 0.20 && p <= 0.72) : (a.kind === "thrust" ? (p >= 0.18 && p <= 0.75) : (a.kind === "spin" && p >= 0.10 && p <= 0.88));
      if (hitWin) {
        const [hu, hv] = this.w.px(this.w.p);
        const [sdx, sdy] = this.screenDirVec(a.dir);
        for (const e of this.enemies) {
          if (e.dead || a.hit.has(e.id)) continue;
          const [eu, ev] = this.w.px([e.x, e.y, e.z]);
          const dist = Math.hypot(eu - hu, (ev - hv) * 1.12);
          const wp = this.weapon;
          const reach = (a.kind === "spin" ? 48 : (a.kind === "thrust" ? (44 + a.charge * 20) : 42)) + wp.reach + (e.boss ? 6 : 0);
          const dot = (eu - hu) * sdx + (ev - hv) * sdy;
          if (dist <= reach && (a.kind === "spin" || dot >= -6)) {
            a.hit.add(e.id);
            const base = this.atk + wp.atk;
            const dmg = a.kind === "spin" ? Math.round(base * 1.42) : (a.kind === "thrust" ? Math.round(base * (1.25 + a.charge * 1.6)) : base);
            e.hp = Math.max(0, e.hp - dmg);
            e.flash = 0.16;
            e.rx = sdx * (a.kind === "thrust" ? 9 + a.charge * 6 : 6);
            e.ry = sdy * (a.kind === "thrust" ? 5 + a.charge * 4 : 3);
            this.shake = a.charge >= 0.65 ? 3.5 : (a.kind === "spin" ? 2.4 : 1.4);
            if (a.charge >= 0.65) this.hitStop = 0.048;
            this.spawnSparks(eu, ev - 7, a.charge >= 0.65 ? 10 : 6, a.kind === "spin" ? wp.spin : wp.spark);
            this.popup(eu, ev - (e.boss ? 26 : 18), `-${dmg}`, a.charge >= 0.65 ? wp.edge : wp.core);
            if (e.hp <= 0) {
              e.dead = true; e.respawn = e.boss ? 18.0 : 10.0; this.kills++;
              this.sfx.play("kill");
              this.spawnSparks(eu, ev - 6, e.boss ? 16 : 9, "#a8ea82");
              this.drops.push({ x: e.x, y: e.y, z: e.z, gold: e.boss ? 50 : 12, xp: e.boss ? 70 : 22, life: 16 });
              if (e.boss) this.popup(eu, ev - 32, "大苔撃破!", "#ffe672");
            } else {
              this.sfx.play(a.charge >= 0.65 ? "bigHit" : "hit");
            }
          }
        }
      }
      if (a.t >= a.dur) this.action = null;
    } else if (this.charging) {
      if (keys[0] || keys[1]) this.w.step(dt * 0.45, keys);
    } else {
      this.w.step(dt, keys);
    }

    // Enemy AI: gentle patrol near home, chase within 3.6m, fair telegraph hop-attack
    const [hu, hv] = this.w.px(this.w.p);
    for (const e of this.enemies) {
      e.flash = Math.max(0, e.flash - dt);
      e.rx *= Math.pow(0.002, dt); e.ry *= Math.pow(0.002, dt);
      if (e.dead) {
        e.respawn -= dt;
        if (e.respawn <= 0) { e.dead = false; e.hp = e.maxHp; e.x = e.homeX; e.y = e.homeY; e.z = e.homeZ; e.telegraph = 0; }
        continue;
      }
      const d = Math.hypot(this.w.p[0] - e.x, this.w.p[1] - e.y);
      e.atkCd = Math.max(0, e.atkCd - dt);
      if (this.t < 1.2) continue; // calm opening beat
      if (e.telegraph > 0) {
        e.telegraph -= dt;
        if (e.telegraph <= 0) {
          const [eu, ev] = this.w.px([e.x, e.y, e.z]);
          if (Math.hypot(eu - hu, (ev - hv) * 1.15) < (e.boss ? 34 : 26) && this.invuln <= 0) {
            const edmg = e.boss ? 14 : 8;
            this.hp = Math.max(0, this.hp - edmg);
            this.hurtFlash = 0.22; this.invuln = 0.65; this.shake = 2.8;
            this.sfx.play("hurt");
            this.popup(hu, hv - 38, `-${edmg}`, "#ff7a66");
            if (this.hp <= 0) { this.hp = this.maxHp; this.popup(hu, hv - 46, "全回復", "#98f4d0"); }
          }
          e.atkCd = e.boss ? 1.8 : 2.3;
        }
      } else if (d < (e.boss ? 1.65 : 1.35) && e.atkCd <= 0) {
        e.telegraph = 0.78;
      } else if (d < 3.6 && d > 0.95) {
        const dx = (this.w.p[0] - e.x) / d, dy = (this.w.p[1] - e.y) / d;
        const spd = e.boss ? 0.78 : 0.92;
        const np = this.w.ground.step([e.x, e.y, e.z], dx * spd * dt, dy * spd * dt);
        e.x = np[0]; e.y = np[1]; e.z = np[2];
      } else {
        // Gentle idle hop-patrol near home
        e.wanderT -= dt;
        if (e.wanderT <= 0) {
          e.wanderT = 2.0 + Math.random() * 1.6;
          const a = Math.random() * Math.PI * 2;
          const tx = e.homeX + Math.cos(a) * 0.9, ty = e.homeY + Math.sin(a) * 0.9;
          const dd = Math.hypot(tx - e.x, ty - e.y) || 1;
          e.wx = (tx - e.x) / dd * 0.35; e.wy = (ty - e.y) / dd * 0.35;
        }
        const np = this.w.ground.step([e.x, e.y, e.z], e.wx * dt, e.wy * dt);
        e.x = np[0]; e.y = np[1]; e.z = np[2];
      }
    }

    // Drops pickup
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const dr = this.drops[i]; dr.life -= dt;
      if (Math.hypot(this.w.p[0] - dr.x, this.w.p[1] - dr.y) < 1.2) {
        this.gold += dr.gold; this.sfx.play("coin");
        this.popup(hu, hv - 32, `+${dr.gold}G`, "#ffe46a");
        this.grantXp(dr.xp);
        this.drops.splice(i, 1);
      } else if (dr.life <= 0) this.drops.splice(i, 1);
    }

    // Particles & popups
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i]; s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 120 * dt;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }
    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].life -= dt; this.popups[i].y -= dt * 20;
      if (this.popups[i].life <= 0) this.popups.splice(i, 1);
    }
  }

  // Exact per-pixel depth clip + mood tint (matches Walker.paint in walk.js!)
  blitClipped(g, sx, sy, worldP, footY, mood, bias = 0.14) {
    const { width: W, height: H } = this.w.meta;
    const im = this.sg.getImageData(0, 0, 48, 48), a = im.data;
    const [r1, g1, b1] = this.w.shine(sx + 24, sy + footY - 8, mood);
    const own = (worldP[0] - worldP[1]) * S38 + worldP[2] * 0.5;
    for (let y = 0; y < 48; y++) for (let x = 0, k = y * 192; x < 48; x++, k += 4) {
      if (!a[k + 3]) continue;
      const q = sx + x, r = sy + y;
      const d = q >= 0 && r >= 0 && q < W && r < H ? this.w.depth[r * W + q] : 0;
      if (d && d / 100 - 64 > own + (footY - y) * 0.5 / (32 * S34) + bias) a[k + 3] = 0;
      a[k] = Math.min(255, a[k] * r1);
      a[k + 1] = Math.min(255, a[k + 1] * g1);
      a[k + 2] = Math.min(255, a[k + 2] * b1);
    }
    this.sg.putImageData(im, 0, 0);
    g.drawImage(this.sc, sx, sy);
  }

  // Passed into scene.draw(..., { between: ... }) for real Y-sorted pixel occlusion!
  betweenEntries(mood) {
    const out = [];

    // Hero + pixel weapon smear VFX
    out.push([this.w.near, (g) => {
      const [u, v] = this.w.px(this.w.p);
      // Soft contact shadow directly under hero feet
      g.fillStyle = "rgba(24,18,22,0.34)";
      g.fillRect(Math.round(u) - 7, Math.round(v) - 1, 14, 3);
      g.fillRect(Math.round(u) - 5, Math.round(v) - 2, 10, 5);

      // Charge aura ring (crisp pixel ellipse)
      if (this.charging) {
        const ch = Math.min(1, this.chargeT / 0.8);
        pixelArc(g, u, v, 11 + Math.round(ch * 5), 5 + Math.round(ch * 2), 0, Math.PI * 2, ch >= 1 ? 2 : 1, ch >= 1 ? this.weapon.edge : "#f2c46a");
      }

      // Level-up golden expanding floor shockwaves!
      if (this.levelUpFx > 0) {
        const lp = 1 - this.levelUpFx / 2.2;
        if (lp < 0.72) {
          const r1 = Math.round(12 + lp * 54);
          g.globalAlpha = Math.max(0, 1 - lp / 0.72);
          pixelArc(g, u, v, r1, Math.round(r1 * 0.44), 0, Math.PI * 2, 2, "#ffe66b");
          const r2 = Math.round(6 + lp * 36);
          pixelArc(g, u, v, r2, Math.round(r2 * 0.44), 0, Math.PI * 2, 1, "#fffef0");
          g.globalAlpha = 1;
        }
      }

      if (this.hurtFlash > 0 && Math.floor(this.hurtFlash * 30) % 2 === 0) g.globalAlpha = 0.55;
      this.w.paint(g, mood);
      g.globalAlpha = 1;

      // Crisp stepped pixel weapon smear arcs reflecting equipped weapon!
      if (this.action) {
        const a = this.action, p = a.t / a.dur, wp = this.weapon;
        const [sdx, sdy] = this.screenDirVec(a.dir);
        const ang = Math.atan2(sdy, sdx);
        const ox = Math.round(u), oy = Math.round(v - 13);
        const wr = Math.round(wp.reach * 0.65);
        if (a.kind === "slash" && p >= 0.14 && p <= 0.72) {
          pixelArc(g, ox, oy, 28 + wr, 17 + Math.round(wr * 0.5), ang - 0.95 + p * 0.45, ang + 0.85, 3, wp.core);
          pixelArc(g, ox, oy, 31 + wr, 19 + Math.round(wr * 0.5), ang - 0.75 + p * 0.45, ang + 0.75, 1, wp.edge);
          const bx = Math.round(ox + Math.cos(ang + 0.65 - p * 0.4) * (26 + wr));
          const by = Math.round(oy + Math.sin(ang + 0.65 - p * 0.4) * (16 + Math.round(wr * 0.5)));
          g.fillStyle = wp.bladeOut; g.fillRect(bx - 1, by - 1, 3, 3);
          g.fillStyle = wp.blade; g.fillRect(bx, by, 2, 2);
        } else if (a.kind === "thrust" && p >= 0.12 && p <= 0.74) {
          const len = Math.round(28 + wr + a.charge * 18);
          const stepX = Math.cos(ang), stepY = Math.sin(ang);
          for (let i = 4; i <= len; i++) {
            const px = Math.round(ox + stepX * i), py = Math.round(oy + stepY * i);
            g.fillStyle = i > len - 6 ? "#fffef0" : (a.charge >= 0.65 ? wp.edge : wp.blade);
            g.fillRect(px, py - 1, 2, 3);
            if (i > 10 && i < len - 6 && i % 2 === 0) {
              g.fillStyle = wp.edge;
              g.fillRect(Math.round(px - stepY * 3), Math.round(py + stepX * 3), 1, 1);
              g.fillRect(Math.round(px + stepY * 3), Math.round(py - stepX * 3), 1, 1);
            }
          }
        } else if (a.kind === "spin") {
          const aStart = -Math.PI + p * Math.PI * 0.6;
          const aEnd = -Math.PI + p * Math.PI * 2.35;
          pixelArc(g, ox, oy + 4, 34 + wr, 14 + Math.round(wr * 0.4), aStart, aEnd, 2, wp.spin);
          pixelArc(g, ox, oy + 6, 38 + wr, 16 + Math.round(wr * 0.4), aStart + 0.3, aEnd, 1, wp.edge);
        }
      }
    }]);

    // Drops (crisp sparkling pixel coins!)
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

    // Slimes (organic dome sprite -> depth-clipped & mood-lit!)
    for (const e of this.enemies) {
      if (e.dead) continue;
      const near = (e.x - e.y) * Math.SQRT1_2 + 0.05;
      out.push([near, (g) => {
        const [u, v] = this.w.px([e.x, e.y, e.z]);
        const ux = Math.round(u + e.rx), vy = Math.round(v + e.ry);
        // Contact shadow on ground
        const sr = e.boss ? 11 : 7;
        g.fillStyle = "rgba(24,18,22,0.38)";
        g.fillRect(ux - sr, vy - 1, sr * 2, 3);
        g.fillRect(ux - sr + 2, vy - 2, sr * 2 - 4, 5);
        // Pixel telegraph dashed ring
        if (e.telegraph > 0) {
          const ringR = e.boss ? 21 : 16;
          const col = e.telegraph < 0.22 ? "#ff6854" : "#f4b84a";
          for (let a = 0; a < 18; a++) {
            if (a % 2 === 0) continue;
            const th = (a / 18) * Math.PI * 2;
            g.fillStyle = col;
            g.fillRect(Math.round(ux + Math.cos(th) * ringR), Math.round(vy + Math.sin(th) * (ringR * 0.45)), 2, 1);
          }
        }
        // Render dome slime into 48x48 offscreen buffer (foot at y=36, cx=24) -> depth-clip & mood-tint!
        this.sg.clearRect(0, 0, 48, 48);
        drawOrganicSlime(this.sg, 24, 36, this.t + e.phase, e.boss, e.flash > 0, e.flash, e.telegraph);
        this.blitClipped(g, ux - 24, vy - 36, [e.x, e.y, e.z], 36, mood, 0.14);
        // Crisp HP bar only when damaged (or boss!)
        if (e.hp < e.maxHp || e.boss) {
          const bw = e.boss ? 26 : 18;
          const bx = ux - Math.floor(bw / 2), by = vy - (e.boss ? 26 : 19);
          g.fillStyle = "#221814"; g.fillRect(bx, by, bw, 3);
          g.fillStyle = e.boss ? "#f4a438" : "#e06444";
          g.fillRect(bx + 1, by + 1, Math.max(0, Math.round((bw - 2) * (e.hp / e.maxHp))), 1);
        }
      }]);
    }
    return out;
  }

  // Drawn crisp on top (epic level-up pillar & banner + sparks + damage numbers)
  paintFx(g) {
    if (this.levelUpFx > 0) {
      const lp = 1 - this.levelUpFx / 2.2;
      const [hu, hv] = this.w.px(this.w.p);
      const x = Math.round(hu), y = Math.round(hv);
      // Golden pixel light pillar shooting straight skyward!
      if (lp < 0.78) {
        const pillarA = lp < 0.14 ? lp / 0.14 : Math.max(0, 1 - (lp - 0.14) / 0.64);
        const wOuter = Math.max(4, Math.round(30 * (1 - lp * 0.6)));
        const wMid = Math.max(2, Math.round(16 * (1 - lp * 0.6)));
        const wCore = Math.max(2, Math.round(6 * (1 - lp * 0.5)));
        g.globalAlpha = pillarA * 0.28; g.fillStyle = "#ffd64a"; g.fillRect(x - Math.floor(wOuter / 2), 0, wOuter, y);
        g.globalAlpha = pillarA * 0.45; g.fillStyle = "#fff098"; g.fillRect(x - Math.floor(wMid / 2), 0, wMid, y);
        g.globalAlpha = pillarA * 0.78; g.fillStyle = "#fffef4"; g.fillRect(x - Math.floor(wCore / 2), 0, wCore, y);
        // Ascending pixel light streaks inside the pillar
        g.globalAlpha = pillarA * 0.85; g.fillStyle = "#fffef0";
        for (let i = 0; i < 8; i++) {
          const sx = x + Math.round(Math.sin(i * 2.1 + this.t * 5) * (wOuter * 0.42));
          const sy = Math.round(((y - ((this.t * 140 + i * 38) % (y + 30))) + y + 30) % (y + 30)) - 20;
          g.fillRect(sx, sy, 2, 6);
        }
        g.globalAlpha = 1;
      }
      // Crisp floating JRPG LEVEL UP banner directly above the knight!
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
      g.fillStyle = "#221814";
      g.fillText(pp.text, x + 1, y + 1);
      g.fillText(pp.text, x - 1, y);
      g.fillStyle = pp.color;
      g.fillText(pp.text, x, y);
    }
    g.globalAlpha = 1;
  }
}
