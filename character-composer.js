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
      let finalBmp = bmp;
      if (Array.isArray(d.tint) && d.tint.length === 3) {
        const tc = new OffscreenCanvas(bmp.width, bmp.height);
        const tg = tc.getContext("2d");
        tg.drawImage(bmp, 0, 0);
        const im = tg.getImageData(0, 0, tc.width, tc.height), px = im.data;
        const [tr, tg_, tb] = d.tint;
        for (let i = 0; i < px.length; i += 4) {
          if (px[i + 3] < 64) continue;
          // Preserve dark outlines & warm skin highlights; gently tint clothes/midtones
          const lum = px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11;
          if (lum < 48) continue;
          px[i] = Math.min(255, Math.round(px[i] * tr));
          px[i + 1] = Math.min(255, Math.round(px[i + 1] * tg_));
          px[i + 2] = Math.min(255, Math.round(px[i + 2] * tb));
        }
        tg.putImageData(im, 0, 0);
        finalBmp = tc;
      }
      const c = walker.ground.cell(d.spawn, 0.9);
      const p = c >= 0 ? walker.ground.pos(c) : d.spawn;
      roster.npcs.push({
        id: d.id, name: d.name, role: d.role, line: d.line || "",
        bmp: finalBmp, rawSpawn: [...d.spawn], homeP: [...p], p: [...p], phase: roster.npcs.length * 1.9,
      });
    }
    // Unique arriving traveler/guest sprite (npc_first_guest.png — NO recolor!) shown on the jetty once pierLit === true
    try {
      const gr = await fetch("./chars/npc_first_guest.png?v=cute2");
      if (gr.ok) {
        roster.pierGuestBmp = await createImageBitmap(await gr.blob());
      }
    } catch {}
    return roster;
  }

  resnap(walker) {
    this.w = walker;
    if (!walker?.ground) return;
    for (const n of this.npcs) {
      if (!n.rawSpawn) continue;
      const c = walker.ground.cell(n.rawSpawn, 1.0);
      const p = c >= 0 ? walker.ground.pos(c) : n.rawSpawn;
      n.homeP = [...p];
      n.p = [...p];
    }
  }

  step(dt) { this.t += dt; }

  isNpcVisible(n) {
    if (!n) return false;
    const areaId = typeof window !== "undefined" ? (window.__PIXEL_RPG_AREA_ID__ || "litna_town") : "litna_town";
    const inTown = areaId === "litna_town" || areaId === "mossvale_valley" || areaId === "heron_mill";
    const p1Init = typeof window !== "undefined" ? window.__PIXEL_RPG_P1__ : null;
    // Outside town, ONLY Sena appears — and ONLY when she is actively following the player!
    if (!inTown) {
      return n.id === "sena" && Boolean(p1Init?.senaFollowing);
    }
    const relocated = (typeof window !== "undefined" && window.__USE_INTERIORS__) ? new Set(["towa", "isa", "garo", "nii"]) : null;
    // Relocated shop/inn/guild/smith NPCs live inside their walkable interiors!
    if (relocated && relocated.has(n.id)) return false;
    // Astra v3 opening rule: Oru greets the player on the pier from frame 0;
    // Towa waits inside the Inn; other outdoor NPCs (e.g. Sena) appear once the Inn is lit / player is named.
    if (p1Init && !p1Init.innLit && !p1Init.named && n.id !== "towa" && n.id !== "oru") return false;
    return true;
  }

  nearNpc(worldP, maxD = 1.6) {
    let best = null, bd = maxD;
    for (const n of this.npcs) {
      if (!this.isNpcVisible(n)) continue;
      const d = Math.hypot(worldP[0] - n.p[0], worldP[1] - n.p[1]);
      if (d < bd && Math.abs(worldP[2] - n.p[2]) < 1.15) { bd = d; best = n; }
    }
    return best;
  }

  // Returns scene.draw({ between }) entries for all living NPCs (depth.bin + light.bin + native 2-frame idle!)
  betweenEntries(mood) {
    const out = [];
    const { width: W, height: H } = this.w.meta;
    for (const n of this.npcs) {
      if (!this.isNpcVisible(n)) continue;
      const near = (n.p[0] - n.p[1]) * Math.SQRT1_2 + 0.05;
      out.push([near, (g) => {
        const [u, v] = this.w.px(n.p);
        const X = Math.round(u) - 32, Y = Math.round(v) - 58;
        const moving = Boolean(n.moving);
        const walkT = n.walkT || 0;
        const hopY = moving ? -Math.round(Math.abs(Math.sin(walkT)) * 1.8) : 0;
        const shW = hopY <= -2 ? 12 : 14;
        // Ground contact shadow (shrinks slightly at mid-stride hop)
        g.fillStyle = "rgba(24,18,22,0.34)";
        g.fillRect(Math.round(u) - Math.floor(shW / 2), Math.round(v) - 1, shW, 3);
        g.fillRect(Math.round(u) - Math.floor((shW - 4) / 2), Math.round(v) - 2, shW - 4, 5);
        // Native 2-frame breathing idle strip (128x64 -> frame 0 / frame 1) + procedural walk stride & facing flip
        const has2 = n.bmp.width >= 128;
        const frameIdx = !moving && has2 && Math.sin(this.t * 2.1 + n.phase) > 0.35 ? 1 : 0;
        const breathe = !moving && !has2 && Math.sin(this.t * 2.1 + n.phase) > 0.45 ? -1 : 0;
        this.sg.clearRect(0, 0, 64, 64);
        this.sg.save();
        if (n.facingRight) {
          this.sg.translate(64, 0);
          this.sg.scale(-1, 1);
        }
        const sx = has2 ? frameIdx * 64 : 0;
        if (moving) {
          // Crisp, artifact-free pixel stride: solid body hop + alternating 1px boot tuck (dx=0, zero gaps/doubling!)
          const leftUp = Math.sin(walkT) > 0.25 ? -1 : 0;
          const rightUp = Math.sin(walkT) < -0.25 ? -1 : 0;
          this.sg.drawImage(n.bmp, sx, 0, 64, 53, 0, hopY, 64, 53);
          this.sg.drawImage(n.bmp, sx, 53, 31, 11, 0, 53 + hopY + leftUp, 31, 11);
          this.sg.drawImage(n.bmp, sx + 31, 53, 33, 11, 31, 53 + hopY + rightUp, 33, 11);
        } else if (has2) {
          this.sg.drawImage(n.bmp, sx, 0, 64, 64, 0, 0, 64, 64);
        } else if (breathe) {
          this.sg.drawImage(n.bmp, 0, 0, 64, 44, 0, -1, 64, 44);
          this.sg.drawImage(n.bmp, 0, 44, 64, 20, 0, 44, 64, 20);
        } else {
          this.sg.drawImage(n.bmp, 0, 0);
        }
        this.sg.restore();
        const im = this.sg.getImageData(0, 0, 64, 64), a = im.data;
        const [r1, g1, b1] = this.w.shine(u, v - 10, mood);
        const own = (n.p[0] - n.p[1]) * S38 + n.p[2] * 0.5;
        for (let y = 0; y < 64; y++) for (let x = 0, k = y * 256; x < 64; x++, k += 4) {
          if (!a[k + 3]) continue;
          const q = X + x, r = Y + y;
          const d = q >= 0 && r >= 0 && q < W && r < H ? this.w.depth[r * W + q] : 0;
          if (d && d / 100 - 64 > own + (58 - y) * 0.5 / (32 * S34) + 0.26) a[k + 3] = 0;
          a[k] = Math.min(255, a[k] * r1); a[k + 1] = Math.min(255, a[k + 1] * g1); a[k + 2] = Math.min(255, a[k + 2] * b1);
        }
        this.sg.putImageData(im, 0, 0);
        g.drawImage(this.sc, X, Y);
        // ONLY show compact quest markers when an NPC genuinely has an active quest!
        // Facility identity (宿屋 / ギルド / 鍛冶屋 / 道具屋 / 渡し場) is rendered as crisp architectural wooden signboards.
        const p1 = window.__PIXEL_RPG_P1__;
        let emblemKey = null, pulse = false, roleLabel = null, roleCol = "#f6e7c4";
        if (n.id === "towa") {
          roleLabel = "宿屋"; roleCol = "#f5cc6c";
          if (p1 && (!p1.innLit || !p1.named)) { emblemKey = "main_quest"; pulse = true; }
        } else if (n.id === "isa") {
          roleLabel = "ギルド"; roleCol = "#8cd8ff";
          if (p1 && p1.innLit && p1.rank === "UNREG") { emblemKey = "main_quest"; pulse = true; }
          else if (p1 && p1.rank === "F" && (p1.postFJobs?.length || 0) >= 2) { emblemKey = "turn_in"; pulse = true; }
        } else if (n.id === "oru") {
          roleLabel = "渡し船"; roleCol = "#7fe6d2";
          if (p1 && !p1.pierLit && !p1.pierBellHeard) { emblemKey = "main_quest"; pulse = true; }
          else if (p1 && !p1.pierLit && (p1.ringCopper > 0 || p1.reclaimedCopper > 0)) { emblemKey = "turn_in"; pulse = true; }
        } else if (n.id === "garo") {
          roleLabel = "武器・防具"; roleCol = "#ff9f78";
          if (p1 && !p1.settledIds?.["garo_pot"] && p1.innLit) { emblemKey = "sub_quest"; pulse = true; }
        } else if (n.id === "nii") {
          roleLabel = "道具屋"; roleCol = "#9ef2a6";
        } else if (n.id === "sena") {
          if (p1?.senaFollowing) { emblemKey = null; roleLabel = "同行中"; roleCol = "#d4dce8"; }
          else if (p1 && !p1.settledIds?.["sena_battle"] && p1.innLit) { emblemKey = "sub_quest"; pulse = true; }
        }
        const isNear = this.nearNpc(this.w.p, 2.65) === n;
        const bob = pulse ? Math.sin(this.t * 2.8 + n.phase) * 1.6 : 0;
        if (emblemKey && typeof window !== "undefined") {
          window.__OVERLAY_LABELS__ = window.__OVERLAY_LABELS__ || [];
          window.__OVERLAY_LABELS__.push({ kind: "emblem", key: emblemKey, u, v: v - (isNear ? 66 : 52) + bob, pulse });
        }
        if (isNear && typeof window !== "undefined") {
          const im = (typeof window !== "undefined" && window.__PIXEL_RPG_INPUT_MODE__) || "keyboard";
          const kTag = im === "gamepad" ? "[A]" : (im === "touch" ? "タップ" : "[E]");
          const nmText = roleLabel ? `${kTag} ${n.name}（${roleLabel}）` : `${kTag} ${n.name}`;
          window.__OVERLAY_LABELS__ = window.__OVERLAY_LABELS__ || [];
          window.__OVERLAY_LABELS__.push({ kind: "tag", u, v: v - 48 + breathe, text: nmText, col: roleCol });
        }
      }]);
    }
    // Arriving traveler on the wooden jetty once pierLit === true (litna_town only)!
    const curArea = typeof window !== "undefined" ? (window.__PIXEL_RPG_AREA_ID__ || "litna_town") : "litna_town";
    const p1State = window.__PIXEL_RPG_P1__;
    if (curArea === "litna_town" && p1State?.pierLit && this.pierGuestBmp) {
      const gp = [-7.8, -2.0, 0.0];
      const near = (gp[0] - gp[1]) * Math.SQRT1_2 + 0.05;
      out.push([near, (g) => {
        const [u, v] = this.w.px(gp);
        const X = Math.round(u) - 32, Y = Math.round(v) - 58;
        const breathe = Math.sin(this.t * 2.2 + 0.7) > 0.45 ? -1 : 0;
        g.fillStyle = "rgba(24,18,22,0.34)";
        g.fillRect(Math.round(u) - 7, Math.round(v) - 1, 14, 3);
        this.sg.clearRect(0, 0, 64, 64);
        const hasG2 = this.pierGuestBmp.width >= 128;
        const gIdx = hasG2 && Math.sin(this.t * 2.0 + 0.7) > 0.35 ? 1 : 0;
        if (hasG2) this.sg.drawImage(this.pierGuestBmp, gIdx * 64, 0, 64, 64, 0, 0, 64, 64);
        else this.sg.drawImage(this.pierGuestBmp, 0, breathe);
        const im = this.sg.getImageData(0, 0, 64, 64), a = im.data;
        const [r1, g1, b1] = this.w.shine(u, v - 10, mood);
        const own = (gp[0] - gp[1]) * S38 + gp[2] * 0.5;
        for (let y = 0; y < 64; y++) for (let x = 0, k = y * 256; x < 64; x++, k += 4) {
          if (!a[k + 3]) continue;
          const q = X + x, r = Y + y;
          const d = q >= 0 && r >= 0 && q < W && r < H ? this.w.depth[r * W + q] : 0;
          if (d && d / 100 - 64 > own + (58 - y) * 0.5 / (32 * S34) + 0.14) a[k + 3] = 0;
          a[k] = Math.min(255, a[k] * r1); a[k + 1] = Math.min(255, a[k + 1] * g1); a[k + 2] = Math.min(255, a[k + 2] * b1);
        }
        this.sg.putImageData(im, 0, 0);
        g.drawImage(this.sc, X, Y);
        if (typeof window !== "undefined") {
          window.__OVERLAY_LABELS__ = window.__OVERLAY_LABELS__ || [];
          window.__OVERLAY_LABELS__.push({ kind: "tag", u, v: v - 48 + breathe, text: "最初の客", col: "#ffe278" });
        }
      }]);
    }
    return out;
  }
}
