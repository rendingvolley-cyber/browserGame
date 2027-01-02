// MOSSVALE Chapter 1 — Walkable Litna Interiors (Astra INTERIORS_AND_COMBAT_POLISH_ASTRA.md)
// Self-contained 960x540 cutaway 2:1 isometric rooms with automatic Muse BG upgrade + cozy fallback rendering.
// Save-safe: never changes combat.areaId or visitedAreas; reload safely returns outside the matching door.

// All 4 Muse hand-painted 960x540 cutaway interiors active!
export const AVAILABLE_INTERIOR_BGS = new Set(['litna_inn', 'litna_guild', 'litna_smith', 'litna_shop']);

export const INTERIOR_W = 960;
export const INTERIOR_H = 540;

export const INTERIOR_DOORS = [
  { id: 'litna_inn', label: '宿屋', fullName: '旅人の宿', npcId: 'towa', npcLabel: '受付：トワ', pos: [-6.2, -1.6, 0.0], signPos: [-7.0, -0.2, 1.8], col: '#f5cc6c' },
  { id: 'litna_guild', label: 'ギルド', fullName: 'リトナ冒険者ギルド', npcId: 'isa', npcLabel: '受付：イサ', pos: [3.4, 1.8, 1.0], signPos: [3.4, 3.0, 2.7], col: '#8cd8ff' },
  { id: 'litna_smith', label: '鍛冶屋', fullName: 'ガロの鍛冶場', npcId: 'garo', npcLabel: '鍛冶師：ガロ', pos: [13.8, 1.8, 0.0], signPos: [14.2, 3.2, 1.9], col: '#ffad7d' },
  { id: 'litna_shop', label: '道具屋', fullName: 'ニイの道具屋', npcId: 'nii', npcLabel: '店主：ニイ', pos: [10.8, -2.4, 0.0], signPos: [10.8, -0.8, 1.7], col: '#9ef2a6' },
];

export const INTERIOR_DEFS = {
  litna_inn: {
    id: 'litna_inn',
    name: '旅人の宿',
    npcId: 'towa',
    npcName: 'トワ',
    npcSheet: './chars/npc_towa.png?v=cute2',
    npcPos: [548, 224],
    talkSpot: [498, 294],
    bgUrl: './assets/interiors/interior_inn_bg.png',
    frontUrl: './assets/interiors/interior_inn_front.png',
    exitPos: [584, 456],
    spawnPos: [506, 392],
    colors: { void: '#201410', wallL: '#6e4933', wallR: '#593928', trim: '#382218', floorA: '#b48252', floorB: '#a47244', rug: '#9e3e36', rugTrim: '#e8c474', counter: '#6b4228', accent: '#ffba66' },
    counterRect: { x: 392, y: 214, w: 220, h: 40 },
    blockers: [
      { x: 396, y: 170, w: 230, h: 98 },
      { x: 248, y: 312, w: 152, h: 96 },
      { x: 604, y: 342, w: 120, h: 86 },
    ],
    prop: {
      pos: [662, 412],
      label: '雨具立てを調べる',
      lines: ['雨具立てに、一本だけ空いた隙間がある。', '俺「雨の日は、こういうところを最後にもう一度見る。……忘れ物係の癖だ。」'],
    },
    extraAction: { pos: [358, 360], label: '靴を脱いで休む（HP全回復）', kind: 'rest' },
  },
  litna_guild: {
    id: 'litna_guild',
    name: 'リトナ冒険者ギルド',
    npcId: 'isa',
    npcName: 'イサ',
    npcSheet: './chars/npc_isa.png?v=cute2',
    npcPos: [452, 214],
    talkSpot: [462, 304],
    bgUrl: './assets/interiors/interior_guild_bg.png',
    frontUrl: './assets/interiors/interior_guild_front.png',
    exitPos: [480, 488],
    spawnPos: [458, 412],
    colors: { void: '#121b1e', wallL: '#2f514a', wallR: '#243f3c', trim: '#1a2b2b', floorA: '#8b6f4e', floorB: '#7d6243', rug: '#2c5b52', rugTrim: '#d8be70', counter: '#4a3525', accent: '#8cd8ff' },
    counterRect: { x: 342, y: 212, w: 220, h: 44 },
    blockers: [
      { x: 336, y: 174, w: 240, h: 102 },
      { x: 162, y: 266, w: 146, h: 98 },
      { x: 500, y: 312, w: 200, h: 92 },
    ],
    prop: {
      pos: [262, 266],
      label: '依頼板を調べる',
      lines: ['依頼板の隅に、一か所だけ日焼けした古い紙の剥がし跡がある。', '俺「ここだけ、ずいぶん前から貼りっぱなしだったみたいだ。」'],
      kind: 'guild_board',
    },
    extraAction: null,
  },
  litna_smith: {
    id: 'litna_smith',
    name: 'ガロの鍛冶場',
    npcId: 'garo',
    npcName: 'ガロ',
    npcSheet: './chars/npc_garo.png?v=cute2',
    npcPos: [428, 276],
    talkSpot: [482, 326],
    bgUrl: './assets/interiors/interior_smith_bg.png',
    exitPos: [452, 476],
    spawnPos: [442, 408],
    colors: { void: '#181212', wallL: '#4a3a36', wallR: '#3c2e2c', trim: '#231a1a', floorA: '#645c58', floorB: '#564f4c', rug: '#6a4030', rugTrim: '#c87e48', counter: '#3d3330', accent: '#ff9044' },
    counterRect: { x: 432, y: 226, w: 96, h: 36 },
    blockers: [
      { x: 184, y: 220, w: 188, h: 120 },
      { x: 496, y: 278, w: 202, h: 114 },
      { x: 256, y: 300, w: 118, h: 92 },
    ],
    prop: {
      pos: [596, 366],
      label: '作業台を調べる',
      lines: ['作業台の上に、細い金属の骨組みと丸い補強板が並んでいる。', '俺「傘の骨もそうだった。折れた所だけ直すと、すぐその隣が折れるんだ。」'],
    },
    extraAction: null,
  },
  litna_shop: {
    id: 'litna_shop',
    name: 'ニイの道具屋',
    npcId: 'nii',
    npcName: 'ニイ',
    npcSheet: './chars/npc_nii.png?v=cute2',
    npcPos: [492, 232],
    talkSpot: [516, 326],
    bgUrl: './assets/interiors/interior_shop_bg.png',
    frontUrl: './assets/interiors/interior_shop_front.png',
    exitPos: [486, 486],
    spawnPos: [466, 412],
    colors: { void: '#161c16', wallL: '#6e6a46', wallR: '#585639', trim: '#2e2b1d', floorA: '#b99c6e', floorB: '#a98d60', rug: '#4e7d54', rugTrim: '#ebd89a', counter: '#6b5034', accent: '#9ef2a6' },
    counterRect: { x: 382, y: 214, w: 204, h: 46 },
    blockers: [
      { x: 376, y: 186, w: 216, h: 108 },
      { x: 158, y: 252, w: 138, h: 112 },
      { x: 562, y: 330, w: 156, h: 98 },
    ],
    prop: {
      pos: [576, 316],
      label: '木箱の番号札を見る',
      lines: ['預かり品につける木製の番号札が、小箱にきっちり並んでいる。', '俺「番号だけで渡しちゃ駄目だ。持ち主にしか分からないことを聞かないと。」'],
    },
    extraAction: { pos: [602, 376], label: '買い物（道具・装備）', kind: 'shop' },
  },
};

// Isometric diamond floor polygon: top (480,112), right (900,322), bottom (480,532), left (60,322)
export function insideFloorDiamond(x, y, pad = 18) {
  const cx = 480, cy = 322;
  const rx = 420 - pad * 1.4, ry = 210 - pad;
  return Math.abs(x - cx) / rx + Math.abs(y - cy) / ry <= 1.0;
}

export class InteriorScene {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.cb = callbacks || {};
    this.activeId = null;
    this.def = null;
    this.px = 480;
    this.py = 424;
    this.dir = 0; // 0: up, 1: right, 2: down, 3: left
    this.moving = false;
    this.animT = 0;
    this.bgImgs = {};
    this.frontImgs = {};
    this.npcImgs = {};
    this.heroImg = null;
    this.fade = 0;
    this.transitionLock = 0;
    this.toastText = '';
    this.toastT = 0;
    this.returnPos = null;
    this.lastInteractAt = 0;
    this._loadHero();
  }

  _loadHero() {
    const im = new Image();
    im.src = './hero_walk.png';
    im.onload = () => { this.heroImg = im; };
  }

  _ensureAssets(def) {
    if (!this.bgImgs[def.id] && AVAILABLE_INTERIOR_BGS.has(def.id)) {
      const im = new Image();
      im.onload = () => { im._ok = true; };
      im.onerror = () => { im._ok = false; };
      im.src = `${def.bgUrl}?v=ch1v37`;
      this.bgImgs[def.id] = im;
    }
    if (def.frontUrl && !this.frontImgs[def.id] && AVAILABLE_INTERIOR_BGS.has(def.id)) {
      const fim = new Image();
      fim.onload = () => { fim._ok = true; };
      fim.onerror = () => { fim._ok = false; };
      fim.src = `${def.frontUrl}?v=ch1v37`;
      this.frontImgs[def.id] = fim;
    }
    if (!this.npcImgs[def.npcId]) {
      const im = new Image();
      im.onload = () => { im._ok = true; };
      im.src = def.npcSheet;
      this.npcImgs[def.npcId] = im;
    }
  }

  get isOpen() { return Boolean(this.activeId); }

  enter(id, returnWorldPos) {
    const def = INTERIOR_DEFS[id];
    if (!def) return false;
    this._ensureAssets(def);
    this.activeId = id;
    this.def = def;
    this.px = def.spawnPos[0];
    this.py = def.spawnPos[1];
    this.dir = 0;
    this.fade = 1.0;
    this.transitionLock = 0.35;
    this.returnPos = returnWorldPos ? [...returnWorldPos] : null;
    this.toastText = def.name;
    this.toastT = 1.9;
    this.canvas.style.display = 'block';
    this.canvas.style.pointerEvents = 'auto';
    document.getElementById('interior-backdrop')?.style.setProperty('display', 'flex');
    if (this.cb.onEnter) this.cb.onEnter(def);
    return true;
  }

  exit() {
    if (!this.activeId) return null;
    const ret = this.returnPos ? [...this.returnPos] : null;
    const leftId = this.activeId;
    this.activeId = null;
    this.def = null;
    this.transitionLock = 0.35;
    this.canvas.style.display = 'none';
    this.canvas.style.pointerEvents = 'none';
    document.getElementById('interior-backdrop')?.style.setProperty('display', 'none');
    if (this.cb.onExit) this.cb.onExit(leftId, ret);
    return ret;
  }

  canWalk(x, y) {
    if (!insideFloorDiamond(x, y, 22)) return false;
    if (y < 238) return false;
    for (const b of this.def.blockers) {
      if (x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h) return false;
    }
    return true;
  }

  getNearestTarget() {
    if (!this.def) return null;
    const dExit = Math.hypot(this.px - this.def.exitPos[0], this.py - this.def.exitPos[1]);
    if (dExit <= 52) return { kind: 'exit', label: '[E] リトナへ出る', pos: this.def.exitPos };
    const dNpc = Math.hypot(this.px - this.def.talkSpot[0], this.py - this.def.talkSpot[1]);
    const dProp = this.def.prop ? Math.hypot(this.px - this.def.prop.pos[0], this.py - this.def.prop.pos[1]) : 999;
    const dExtra = this.def.extraAction ? Math.hypot(this.px - this.def.extraAction.pos[0], this.py - this.def.extraAction.pos[1]) : 999;
    if (dExtra <= 64 && dExtra < dNpc) return { kind: 'extra', label: `[E] ${this.def.extraAction.label}`, extra: this.def.extraAction, pos: this.def.extraAction.pos };
    if (dNpc <= 76 && dNpc <= dProp + 12) return { kind: 'npc', label: `[E] ${this.def.npcName}に話す`, pos: this.def.talkSpot };
    if (dExtra <= 68) return { kind: 'extra', label: `[E] ${this.def.extraAction.label}`, extra: this.def.extraAction, pos: this.def.extraAction.pos };
    if (dProp <= 68) return { kind: 'prop', label: `[E] ${this.def.prop.label}`, prop: this.def.prop, pos: this.def.prop.pos };
    return null;
  }

  interact() {
    if (!this.def || this.transitionLock > 0) return false;
    if (performance.now() - this.lastInteractAt < 260) return false;
    const t = this.getNearestTarget();
    if (!t) return false;
    this.lastInteractAt = performance.now();
    if (t.kind === 'exit') { this.exit(); return true; }
    if (t.kind === 'npc' && this.cb.onTalkNpc) { this.cb.onTalkNpc(this.def.npcId); return true; }
    if (t.kind === 'extra') {
      if (t.extra.kind === 'rest' && this.cb.onRest) this.cb.onRest();
      if (t.extra.kind === 'shop' && this.cb.onShop) this.cb.onShop();
      return true;
    }
    if (t.kind === 'prop') {
      if (t.prop.kind === 'guild_board' && this.cb.onGuildBoard) this.cb.onGuildBoard();
      else if (this.cb.onProp) this.cb.onProp(this.def.name, t.prop.lines);
      return true;
    }
    return false;
  }

  clickAt(clientX, clientY) {
    if (!this.def) return;
    const r = this.canvas.getBoundingClientRect();
    const x = (clientX - r.left) * (INTERIOR_W / r.width);
    const y = (clientY - r.top) * (INTERIOR_H / r.height);
    if (Math.hypot(x - this.def.exitPos[0], y - this.def.exitPos[1]) < 48) { this.exit(); return; }
    if (Math.hypot(x - this.def.npcPos[0], y - (this.def.npcPos[1] - 18)) < 48 && this.cb.onTalkNpc) {
      this.cb.onTalkNpc(this.def.npcId); return;
    }
    if (this.def.prop && Math.hypot(x - this.def.prop.pos[0], y - this.def.prop.pos[1]) < 42) {
      if (this.def.prop.kind === 'guild_board' && this.cb.onGuildBoard) this.cb.onGuildBoard();
      else if (this.cb.onProp) this.cb.onProp(this.def.name, this.def.prop.lines);
      return;
    }
    // Walk toward clicked point inside diamond
    const dx = x - this.px, dy = y - this.py;
    const len = Math.hypot(dx, dy);
    if (len > 8) {
      const step = Math.min(len, 68);
      const nx = this.px + (dx / len) * step, ny = this.py + (dy / len) * step;
      if (this.canWalk(nx, ny)) { this.px = nx; this.py = ny; }
    }
  }

  step(dt, mx, my) {
    if (!this.def) return;
    this.animT += dt;
    if (this.fade > 0) this.fade = Math.max(0, this.fade - dt * 5.2);
    if (this.transitionLock > 0) this.transitionLock = Math.max(0, this.transitionLock - dt);
    if (this.toastT > 0) this.toastT = Math.max(0, this.toastT - dt);
    const speed = 210;
    const len = Math.hypot(mx, my);
    this.moving = len > 0.1;
    if (this.moving) {
      const vx = (mx / len) * speed * dt;
      const vy = (my / len) * speed * 0.62 * dt;
      if (this.canWalk(this.px + vx, this.py)) this.px += vx;
      if (this.canWalk(this.px, this.py + vy)) this.py += vy;
      if (Math.abs(mx) > Math.abs(my)) this.dir = mx > 0 ? 1 : 3;
      else this.dir = my > 0 ? 2 : 0;
    }
  }

  _drawFallbackBg(ctx, def) {
    const c = def.colors;
    ctx.fillStyle = c.void;
    ctx.fillRect(0, 0, INTERIOR_W, INTERIOR_H);
    // Warm back cutaway walls
    ctx.fillStyle = c.wallL;
    ctx.beginPath(); ctx.moveTo(60, 148); ctx.lineTo(480, -28); ctx.lineTo(480, 112); ctx.lineTo(60, 322); ctx.closePath(); ctx.fill();
    ctx.fillStyle = c.wallR;
    ctx.beginPath(); ctx.moveTo(480, -28); ctx.lineTo(900, 148); ctx.lineTo(900, 322); ctx.lineTo(480, 112); ctx.closePath(); ctx.fill();
    // Timber wall beams
    ctx.strokeStyle = c.trim; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(480, 0); ctx.lineTo(480, 116); ctx.stroke();
    // Isometric wood/stone floor diamond
    const fg = ctx.createLinearGradient(0, 112, 0, 532);
    fg.addColorStop(0, c.floorA); fg.addColorStop(1, c.floorB);
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.moveTo(480, 112); ctx.lineTo(900, 322); ctx.lineTo(480, 532); ctx.lineTo(60, 322); ctx.closePath(); ctx.fill();
    // Floor planks
    ctx.strokeStyle = 'rgba(28,18,12,0.16)'; ctx.lineWidth = 1.5;
    for (let i = -8; i <= 8; i++) {
      ctx.beginPath();
      ctx.moveTo(480 + i * 44, 112 + Math.abs(i) * 22);
      ctx.lineTo(480 + i * 44 - 220, 222 + Math.abs(i) * 22);
      ctx.stroke();
    }
    // Outer floor rim
    ctx.strokeStyle = c.trim; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(480, 112); ctx.lineTo(900, 322); ctx.lineTo(480, 532); ctx.lineTo(60, 322); ctx.closePath(); ctx.stroke();
    // Cozy woven central rug
    ctx.fillStyle = c.rug;
    ctx.beginPath(); ctx.moveTo(480, 260); ctx.lineTo(600, 320); ctx.lineTo(480, 382); ctx.lineTo(360, 320); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = c.rugTrim; ctx.lineWidth = 3; ctx.stroke();
    // Warm window glow on left wall
    ctx.fillStyle = 'rgba(255,232,164,0.85)';
    ctx.beginPath(); ctx.moveTo(190, 128); ctx.lineTo(258, 94); ctx.lineTo(258, 178); ctx.lineTo(190, 212); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = c.trim; ctx.lineWidth = 4; ctx.stroke();
    // Facility-specific subtle hearth/shelf silhouette
    if (def.id === 'litna_smith') {
      const g = ctx.createRadialGradient(340, 220, 10, 340, 220, 96);
      g.addColorStop(0, 'rgba(255,156,56,0.75)'); g.addColorStop(1, 'rgba(255,100,20,0)');
      ctx.fillStyle = g; ctx.fillRect(244, 124, 192, 192);
    } else if (def.id === 'litna_inn') {
      const g = ctx.createRadialGradient(255, 220, 8, 255, 220, 84);
      g.addColorStop(0, 'rgba(255,180,86,0.52)'); g.addColorStop(1, 'rgba(255,140,40,0)');
      ctx.fillStyle = g; ctx.fillRect(170, 136, 170, 170);
    }
    // Exit welcome mat
    ctx.fillStyle = 'rgba(255,226,158,0.22)';
    ctx.beginPath(); ctx.ellipse(def.exitPos[0], def.exitPos[1], 44, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = def.colors.accent; ctx.lineWidth = 2; ctx.stroke();
    // Prop marker pedestal
    if (def.prop) {
      ctx.fillStyle = '#4a3220';
      ctx.beginPath(); ctx.roundRect(def.prop.pos[0] - 18, def.prop.pos[1] - 28, 36, 30, 5); ctx.fill();
      ctx.strokeStyle = '#d4b880'; ctx.lineWidth = 2; ctx.stroke();
    }
  }

  _drawChar(ctx, img, x, y, scale, bob, isHero = false, clipBottom = 0) {
    if (!clipBottom) {
      ctx.fillStyle = 'rgba(20,12,10,0.42)';
      ctx.beginPath(); ctx.ellipse(x, y + 2, 18, 8, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (img && img._ok !== false && img.complete && img.naturalWidth > 0) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      const fw = img.naturalWidth >= 128 ? 64 : img.naturalWidth;
      const fh = img.naturalHeight >= 64 ? 64 : img.naturalHeight;
      const drawFh = Math.max(24, fh - clipBottom);
      const frame = isHero && this.moving ? Math.floor(this.animT * 7) % 4 : (img.naturalWidth >= 128 && Math.sin(this.animT * 2.1) > 0.35 ? 1 : 0);
      const sx = isHero ? (frame * fw) % Math.max(fw, img.naturalWidth) : (img.naturalWidth >= 128 ? frame * 64 : 0);
      const sy = 0;
      const dw = Math.round(fw * scale), dh = Math.round(drawFh * scale);
      ctx.drawImage(img, sx, sy, fw, drawFh, Math.round(x - dw / 2), Math.round(y - dh + 10 + bob), dw, dh);
      ctx.restore();
    } else {
      ctx.fillStyle = isHero ? '#f0f4ff' : '#f4c078';
      ctx.beginPath(); ctx.arc(x, y - 28 + bob, 14, 0, Math.PI * 2); ctx.fill();
    }
  }

  render() {
    if (!this.def) return;
    const ctx = this.ctx, def = this.def;
    const bg = this.bgImgs[def.id];
    ctx.save();
    // Draw 480x270 background at EXACT 2.0x integer scale so world pixels & 64x64 sprite pixels (also 2.0x) match 1:1!
    if (bg && bg._ok) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(bg, 0, 0, INTERIOR_W, INTERIOR_H);
    } else {
      this._drawFallbackBg(ctx, def);
    }

    // Y-sort NPC behind counter vs Hero
    const bobNpc = Math.sin(this.animT * 2.2) > 0.4 ? -2 : 0;
    const bobHero = this.moving ? Math.round(Math.sin(this.animT * 12)) * 2 : 0;
    // Draw full un-clipped NPC standing on floor behind the desk, THEN exact diagonal front counter overlay!
    const npcImg = this.npcImgs[def.npcId];
    const front = this.frontImgs[def.id];
    this._drawChar(ctx, npcImg, def.npcPos[0], def.npcPos[1], 2.0, bobNpc, false, 0);
    if (bg && bg._ok && front && front._ok) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(front, 0, 0, INTERIOR_W, INTERIOR_H);
      ctx.restore();
    }

    // Draw wooden counter front rail (so NPC stands authentically behind it!)
    if (!(bg && bg._ok)) {
      const cr = def.counterRect;
      ctx.fillStyle = def.colors.counter;
      ctx.beginPath(); ctx.roundRect(cr.x, cr.y, cr.w, cr.h, 5); ctx.fill();
      ctx.fillStyle = 'rgba(255,235,195,0.22)';
      ctx.fillRect(cr.x + 2, cr.y + 2, cr.w - 4, 8);
      ctx.strokeStyle = def.colors.trim; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(cr.x, cr.y, cr.w, cr.h, 5); ctx.stroke();
    }

    // Keep hero sprite matched cleanly to outdoor active avatar!
    if (typeof window !== 'undefined' && window.__HERO_SHEET__) {
      const hs = window.__HERO_SHEET__;
      if (this._heroUrl !== hs) {
        this._heroUrl = hs;
        const im = new Image();
        im.onload = () => { im._ok = true; this.heroImg = im; };
        im.src = hs;
      }
    }
    this._drawChar(ctx, this.heroImg, this.px, this.py, 2.0, bobHero, true);

    // Soft glowing exit threshold ring on painted floor
    if (bg && bg._ok) {
      ctx.save();
      ctx.strokeStyle = def.colors.accent;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.42 + 0.25 * Math.sin(this.animT * 3.0);
      ctx.beginPath(); ctx.ellipse(def.exitPos[0], def.exitPos[1], 34, 15, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    // Soft floating V3 prop hint sparkle
    if (def.prop) {
      const pPulse = 0.55 + 0.45 * Math.sin(this.animT * 3.4);
      ctx.fillStyle = `rgba(255,236,160,${pPulse.toFixed(2)})`;
      ctx.beginPath(); ctx.arc(def.prop.pos[0], def.prop.pos[1] - 26, 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(255,255,220,${(pPulse * 0.6).toFixed(2)})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(def.prop.pos[0], def.prop.pos[1] - 26, 9 + pPulse * 3, 0, Math.PI * 2); ctx.stroke();
    }

    // Contextual crisp action prompt
    const tgt = this.getNearestTarget();
    if (tgt) {
      ctx.font = '800 14px "M PLUS Rounded 1c", "Yu Gothic UI", sans-serif';
      const w = Math.ceil(ctx.measureText(tgt.label).width) + 22;
      const rx = Math.round(tgt.pos[0] - w / 2), ry = Math.round(tgt.pos[1] - 68);
      ctx.fillStyle = 'rgba(24,16,12,0.90)';
      ctx.beginPath(); ctx.roundRect(rx, ry, w, 28, 7); ctx.fill();
      ctx.strokeStyle = def.colors.accent; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = '#fff9eb'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(tgt.label, tgt.pos[0], ry + 14.5);
    }

    // Subtle crisp top-left facility nameplate
    ctx.globalAlpha = 0.94;
    ctx.fillStyle = 'rgba(24,16,12,0.88)';
    ctx.beginPath(); ctx.roundRect(22, 18, 224, 38, 10); ctx.fill();
    ctx.strokeStyle = def.colors.accent; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = '#fff6de'; ctx.font = '900 16px "M PLUS Rounded 1c", "Yu Gothic UI", sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(def.name, 38, 37);
    ctx.globalAlpha = 1;

    // Exit control hint pill bottom-center
    ctx.fillStyle = 'rgba(24,16,12,0.72)';
    ctx.beginPath(); ctx.roundRect(336, 502, 288, 26, 8); ctx.fill();
    ctx.fillStyle = '#f5ebd6'; ctx.font = '700 12px "M PLUS Rounded 1c", "Yu Gothic UI", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('WASD / 移動　E・A / 話す・調べる・出る', 480, 515);

    if (this.fade > 0) {
      ctx.fillStyle = `rgba(14,10,8,${this.fade.toFixed(3)})`;
      ctx.fillRect(0, 0, INTERIOR_W, INTERIOR_H);
    }
    ctx.restore();
  }
}
