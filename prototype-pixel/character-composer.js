// MOSSVALE Character & NPC Composer (Astra CHARACTER_WORKSHOP_DESIGN.md Step 1)
// Single-pass depth.bin + light.bin occlusion, OffscreenCanvas composite caching,
// 8-bit protected palette masks (never mutates skin/eyes/hair/outlines), and 1px living idle breathing.

const S38 = Math.sqrt(3 / 8);
const S34 = Math.sqrt(0.75);

export function buildCapeMask(sheetBitmap) {
  const c = new OffscreenCanvas(sheetBitmap.width, sheetBitmap.height);
  const g = c.getContext("2d");
  g.drawImage(sheetBitmap, 0, 0);
  const im = g.getImageData(0, 0, c.width, c.height), d = im.data;
  const mask = new Uint8Array(c.width * c.height); // 0 = PROTECTED, 1 = cape shade, 2 = cape mid, 3 = cape hi
  for (let i = 0, p = 0; i < d.length; i += 4, p++) {
    if (d[i + 3] < 128) continue;
    const r = d[i], gr = d[i + 1], b = d[i + 2];
    // Strict mask for crimson cape OR teal courier capelet (leaves hair, skin, eyes, boots, armor untouched!)
    const isCrimson = (r >= 96 && gr <= 86 && b <= 92 && r > gr * 2.05 && r > b * 1.85);
    const isTeal = (b >= 80 && gr >= 72 && r <= 78 && b > r * 1.55 && gr > r * 1.45);
    if (isCrimson || isTeal) {
      const lum = Math.max(r, gr, b);
      mask[p] = lum < 130 ? 1 : (lum < 185 ? 2 : 3);
    }
  }
  return { mask, w: c.width, h: c.height };
}

export function applyPaletteWithMask(sheetBitmap, maskInfo, tint) {
  if (!tint || !maskInfo) return sheetBitmap;
  const c = new OffscreenCanvas(sheetBitmap.width, sheetBitmap.height);
  const g = c.getContext("2d");
  g.drawImage(sheetBitmap, 0, 0);
  const im = g.getImageData(0, 0, c.width, c.height), d = im.data;
  const [tr, tg, tb] = tint;
  for (let i = 0, p = 0; i < d.length; i += 4, p++) {
    const m = maskInfo.mask[p];
    if (m === 0) continue; // 100% protected pixel — ZERO mutation!
    const lum = Math.max(d[i], d[i + 1], d[i + 2]);
    const scale = m === 1 ? 0.72 : (m === 2 ? 1.0 : 1.24);
    d[i] = Math.min(255, Math.round(lum * tr * scale));
    d[i + 1] = Math.min(255, Math.round(lum * tg * scale));
    d[i + 2] = Math.min(255, Math.round(lum * tb * scale));
  }
  g.putImageData(im, 0, 0);
  return c;
}

export class CharacterRoster {
  constructor(walker, defs) {
    this.w = walker;
    this.defs = defs;
    this.npcs = [];
    this.sc = new OffscreenCanvas(64, 64);
    this.sg = this.sc.getContext("2d", { willReadFrequently: true });
    this.t = 0;
  }

  static async load(walker, url = "./characters.json") {
    const r = await fetch(url);
    const defs = await r.json();
    const roster = new CharacterRoster(walker, defs);
    for (const d of defs) {
      if (d.role === "player") continue;
      const resp = await fetch(d.sheet);
      if (!resp.ok) continue;
      const bmp = await createImageBitmap(await resp.blob());
      const c = walker.ground.cell(d.spawn, 0.85);
      const p = c >= 0 ? walker.ground.pos(c) : d.spawn;
      roster.npcs.push({
        id: d.id, name: d.name, role: d.role, line: d.line || "",
        bmp, p, phase: roster.npcs.length * 1.9,
      });
    }
    return roster;
  }

  step(dt) { this.t += dt; }

  nearNpc(worldP, maxD = 1.6) {
    let best = null, bd = maxD;
    for (const n of this.npcs) {
      const d = Math.hypot(worldP[0] - n.p[0], worldP[1] - n.p[1]);
      if (d < bd && Math.abs(worldP[2] - n.p[2]) < 0.7) { bd = d; best = n; }
    }
    return best;
  }

  // Returns scene.draw({ between }) entries for all living NPCs (depth.bin + light.bin single-pass + 1px idle breath!)
  betweenEntries(mood) {
    const out = [];
    const { width: W, height: H } = this.w.meta;
    for (const n of this.npcs) {
      const near = (n.p[0] - n.p[1]) * Math.SQRT1_2 + 0.05;
      out.push([near, (g) => {
        const [u, v] = this.w.px(n.p);
        const X = Math.round(u) - 32, Y = Math.round(v) - 58;
        // Ground contact shadow
        g.fillStyle = "rgba(24,18,22,0.34)";
        g.fillRect(Math.round(u) - 7, Math.round(v) - 1, 14, 3);
        g.fillRect(Math.round(u) - 5, Math.round(v) - 2, 10, 5);
        // Zero-extra-image living 1px breathing (upper body only, feet locked at y=58!)
        const breathe = Math.sin(this.t * 2.1 + n.phase) > 0.45 ? -1 : 0;
        this.sg.clearRect(0, 0, 64, 64);
        if (breathe) {
          this.sg.drawImage(n.bmp, 0, 0, 64, 44, 0, -1, 64, 44);
          this.sg.drawImage(n.bmp, 0, 44, 64, 20, 0, 44, 64, 20);
        } else {
          this.sg.drawImage(n.bmp, 0, 0);
        }
        const im = this.sg.getImageData(0, 0, 64, 64), a = im.data;
        const [r1, g1, b1] = this.w.shine(u, v - 10, mood);
        const own = (n.p[0] - n.p[1]) * S38 + n.p[2] * 0.5;
        for (let y = 0; y < 64; y++) for (let x = 0, k = y * 256; x < 64; x++, k += 4) {
          if (!a[k + 3]) continue;
          const q = X + x, r = Y + y;
          const d = q >= 0 && r >= 0 && q < W && r < H ? this.w.depth[r * W + q] : 0;
          if (d && d / 100 - 64 > own + (58 - y) * 0.5 / (32 * S34) + 0.14) a[k + 3] = 0;
          a[k] = Math.min(255, a[k] * r1); a[k + 1] = Math.min(255, a[k + 1] * g1); a[k + 2] = Math.min(255, a[k + 2] * b1);
        }
        this.sg.putImageData(im, 0, 0);
        g.drawImage(this.sc, X, Y);
        // Dedicated quest marker on Miel ('!' intro / '★' return), else tiny speech bubble ONLY on nearest NPC!
        const qStage = window.__PIXEL_RPG_QUEST__;
        if (n.id === "miel" && (qStage === "intro" || qStage === "boss_down")) {
          const by = Math.round(v) - 48 + Math.round(Math.sin(this.t * 4) * 1.5);
          g.fillStyle = "#221814"; g.fillRect(Math.round(u) - 5, by - 9, 10, 12);
          g.fillStyle = qStage === "boss_down" ? "#8bf8cc" : "#ffe25a";
          g.fillRect(Math.round(u) - 4, by - 8, 8, 10);
          g.fillStyle = "#221814"; g.font = "bold 9px monospace"; g.textAlign = "center";
          g.fillText(qStage === "boss_down" ? "★" : "!", Math.round(u), by);
        } else if (this.nearNpc(this.w.p, 1.8) === n) {
          const by = Math.round(v) - 48 + breathe;
          g.fillStyle = "#221814"; g.fillRect(Math.round(u) - 5, by - 4, 10, 7);
          g.fillStyle = "#fff8dc"; g.fillRect(Math.round(u) - 4, by - 3, 8, 5);
          g.fillStyle = "#6e5a44";
          g.fillRect(Math.round(u) - 2, by - 1, 1, 1); g.fillRect(Math.round(u), by - 1, 1, 1); g.fillRect(Math.round(u) + 2, by - 1, 1, 1);
        }
      }]);
    }
    return out;
  }
}
