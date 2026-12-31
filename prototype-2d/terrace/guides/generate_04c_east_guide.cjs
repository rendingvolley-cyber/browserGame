// Generates 1920x1080 East Extension layout guide (terrace04c_east_layout.png)
// directly from live global.__TERRACE_GEO__ + verbatim 705x1080 overlap from terrace04a_bg_a.webp.
"use strict";

const fs = require("fs");
const path = require("path");
const zlib = require("zlib");
const { execFileSync } = require("child_process");

global.window = global;
require(path.resolve(__dirname, "../terrace.js"));
const geo = global.__TERRACE_GEO__;

const W = 1920;
const H = 1080;
const SCALE = 1.5; // 1280x720 U -> 1920x1080 px
const EAST_X0 = 1120; // World X of left edge of East panel (1120..2400)
const EAST_Y0 = 990;  // World Y of top edge of East panel (990..1710)
const OVERLAP_PX = 705; // (1590 - 1120) * 1.5 = 470 U * 1.5 = 705 px
const SRC_CROP_X = 1215; // 1920 - 705 = 1215

const WEBP_PATH = path.resolve(__dirname, "../../../phase0a/assets/muse/batch11/terrace04a_bg_a.webp");
const OUT_PATH = path.join(__dirname, "terrace04c_east_layout.png");

function hexToRgba(hex, a = 255) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, a];
}

function setPixel(buf, px, py, rgba) {
  if (px < 0 || px >= W || py < 0 || py >= H) return;
  const i = (py * W + px) * 4;
  const a = rgba[3] ?? 255;
  if (a >= 255) {
    buf[i] = rgba[0];
    buf[i + 1] = rgba[1];
    buf[i + 2] = rgba[2];
    buf[i + 3] = 255;
  } else if (a > 0) {
    const inv = 255 - a;
    buf[i] = Math.round((rgba[0] * a + buf[i] * inv) / 255);
    buf[i + 1] = Math.round((rgba[1] * a + buf[i + 1] * inv) / 255);
    buf[i + 2] = Math.round((rgba[2] * a + buf[i + 2] * inv) / 255);
    buf[i + 3] = 255;
  }
}

function sampleQuadPath(pts, step = 4) {
  const out = [];
  let prev = pts[0];
  out.push(prev);
  for (let i = 1; i < pts.length - 1; i++) {
    const xc = (pts[i][0] + pts[i + 1][0]) * 0.5;
    const yc = (pts[i][1] + pts[i + 1][1]) * 0.5;
    const p0 = prev, p1 = pts[i], p2 = [xc, yc];
    const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) + Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const n = Math.max(4, Math.ceil(len / step));
    for (let k = 1; k <= n; k++) {
      const t = k / n, mt = 1 - t;
      out.push([
        mt * mt * p0[0] + 2 * mt * t * p1[0] + t * t * p2[0],
        mt * mt * p0[1] + 2 * mt * t * p1[1] + t * t * p2[1],
      ]);
    }
    prev = p2;
  }
  const last = pts[pts.length - 1];
  const nLast = Math.max(2, Math.ceil(Math.hypot(last[0] - prev[0], last[1] - prev[1]) / step));
  for (let k = 1; k <= nLast; k++) {
    const t = k / nLast;
    out.push([prev[0] + (last[0] - prev[0]) * t, prev[1] + (last[1] - prev[1]) * t]);
  }
  return out;
}

// Gentle sweeping S-curve dirt path from T (1590, 1345) -> clearing (1920, 1315) -> ridge (2340, 1265)
const EAST_PATH_PTS = sampleQuadPath([
  [1580, 1345],
  [1715, 1362],
  [1840, 1340],
  [1920, 1315],
  [2035, 1288],
  [2185, 1272],
  [2340, 1265],
  [2410, 1262],
], 3);

function smoothstep(e0, e1, x) {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

function isOnEastDirtPath(wx, wy) {
  // Smoothly widened open meadow clearing around (1920, 1315) & signpost clearing (1960, 1310)
  for (let i = 0; i < EAST_PATH_PTS.length; i++) {
    const px = EAST_PATH_PTS[i][0];
    const py = EAST_PATH_PTS[i][1];
    const clearingBoost = 20 * Math.exp(-Math.pow((px - 1940) / 85, 2));
    const r = 48 - 4 * smoothstep(2000, 2360, px) + clearingBoost;
    const dx = wx - px;
    const dy = wy - py;
    if (dx * dx + dy * dy <= r * r) return true;
  }
  return false;
}

// Small circular stone-lined rim around signpost clearing (1960, 1310) — open ground, no sign painted
const SIGN_CLEAR_STONES = (() => {
  const stones = [];
  const cx = 1960, cy = 1310, ringR = 54;
  const count = 14;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + 0.18;
    // Leave west/east path entry gaps open so path flows cleanly through
    if (Math.abs(Math.sin(a)) < 0.34) continue;
    stones.push({
      x: cx + Math.cos(a) * ringR,
      y: cy + Math.sin(a) * (ringR * 0.86),
      rx: 6.5 + (i % 3) * 1.4,
      ry: 4.5 + ((i + 1) % 2) * 1.2,
    });
  }
  return stones;
})();

function isInForestMargin(wx, wy) {
  // Soft organic framing along far top, far bottom, and far east edge (X > 2180),
  // smoothly curving open around the east ridge path corridor (2340, 1265).
  const topCornerDrop = 70 * smoothstep(2180, 2380, wx);
  const waveTop = 1004 + Math.sin(wx * 0.015) * 4 + topCornerDrop;
  if (wy < waveTop) return true;

  const botCornerLift = 85 * smoothstep(2180, 2380, wx);
  const waveBot = 1656 + Math.cos(wx * 0.014) * 8 - botCornerLift;
  if (wy > waveBot) return true;

  // Far east framing forest (X > 2180), smoothly parted around ridge path y ~ 1266
  const pathClearance = 135 * Math.exp(-Math.pow((wy - 1266) / 110, 2));
  const eastEdge = 2215 + Math.sin(wy * 0.016) * 18 + pathClearance;
  if (wx > eastEdge) return true;

  return false;
}

function extractOverlapRgba() {
  const pyCode = [
    "import sys",
    "from PIL import Image",
    "im = Image.open(sys.argv[1]).convert('RGBA')",
    "assert im.size == (1920, 1080), f'Unexpected size: {im.size}'",
    `crop = im.crop((${SRC_CROP_X}, 0, ${SRC_CROP_X + OVERLAP_PX}, ${H}))`,
    "sys.stdout.buffer.write(crop.tobytes())",
  ].join("; ");

  const raw = execFileSync("python", ["-c", pyCode, WEBP_PATH], {
    maxBuffer: 16 * 1024 * 1024,
  });
  const expected = OVERLAP_PX * H * 4;
  if (raw.length !== expected) {
    throw new Error(`Unexpected overlap buffer size: ${raw.length} !== ${expected}`);
  }
  return raw;
}

function generateEastLayout() {
  const buf = Buffer.alloc(W * H * 4);

  // 1. Copy verbatim 705x1080 rightmost strip of terrace04a_bg_a.webp to left side (px = 0..705)
  const overlapRgba = extractOverlapRgba();
  for (let py = 0; py < H; py++) {
    const srcStart = py * OVERLAP_PX * 4;
    const dstStart = py * W * 4;
    overlapRgba.copy(buf, dstStart, srcStart, srcStart + OVERLAP_PX * 4);
  }

  // 2. Draw exact flat-colored extension guide across px = 705..1920 (X: 1590..2400)
  const COL_UPPER = hexToRgba("#b8c68a");
  const COL_CLIFF = hexToRgba("#7b6a56");
  const COL_MID = hexToRgba("#95ab78");
  const COL_ROAD = hexToRgba("#dfc28a");
  const COL_WALL = hexToRgba("#6e6f68");
  const COL_LOWER = hexToRgba("#7e9b86");
  const COL_FOLIAGE = hexToRgba("#44663c", 136);
  const COL_STONE = hexToRgba("#9f9683");
  const COL_STONE_RIM = hexToRgba("#756d5c");

  for (let py = 0; py < H; py++) {
    const wy = EAST_Y0 + (py + 0.5) / SCALE;
    for (let px = OVERLAP_PX; px < W; px++) {
      const wx = EAST_X0 + (px + 0.5) / SCALE;
      const nTop = geo.northCliffTopY(wx);
      const nBase = geo.northCliffBaseY(wx);
      const sTop = geo.southWallTopY(wx);
      const sBase = geo.southWallBaseY(wx);

      let col;
      if (wy <= nTop) {
        col = COL_UPPER;
      } else if (wy <= nBase) {
        col = COL_CLIFF;
      } else if (wy < sTop) {
        col = isOnEastDirtPath(wx, wy) ? COL_ROAD : COL_MID;
      } else if (wy < sBase) {
        col = COL_WALL;
      } else {
        col = COL_LOWER;
      }

      setPixel(buf, px, py, col);

      if (wy > nBase || wy <= nTop) {
        if ((wy <= nTop || wy >= sBase || (wy > nBase && wy < sTop)) && isInForestMargin(wx, wy)) {
          setPixel(buf, px, py, COL_FOLIAGE);
        }
      }
    }
  }

  // 3. Draw subtle stone-lined rim around signpost clearing (1960, 1310) — open ground only
  for (const st of SIGN_CLEAR_STONES) {
    const x0 = Math.max(OVERLAP_PX, Math.floor((st.x - st.rx - 2 - EAST_X0) * SCALE));
    const x1 = Math.min(W - 1, Math.ceil((st.x + st.rx + 2 - EAST_X0) * SCALE));
    const y0 = Math.max(0, Math.floor((st.y - st.ry - 2 - EAST_Y0) * SCALE));
    const y1 = Math.min(H - 1, Math.ceil((st.y + st.ry + 2 - EAST_Y0) * SCALE));
    for (let py = y0; py <= y1; py++) {
      const wy = EAST_Y0 + (py + 0.5) / SCALE;
      for (let px = x0; px <= x1; px++) {
        const wx = EAST_X0 + (px + 0.5) / SCALE;
        const d = Math.hypot((wx - st.x) / st.rx, (wy - st.y) / st.ry);
        if (d <= 0.78) {
          setPixel(buf, px, py, COL_STONE);
        } else if (d <= 1.0) {
          setPixel(buf, px, py, COL_STONE_RIM);
        }
      }
    }
  }

  return buf;
}

// ---------------------------------------------------------------------------
// Minimal Pure-JS PNG Encoder (RGBA 8-bit)
// ---------------------------------------------------------------------------
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePngRgba(rgbaBuf, width, height) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (stride + 1);
    raw[rowStart] = 0;
    rgbaBuf.copy(raw, rowStart + 1, y * stride, (y + 1) * stride);
  }
  const compressed = zlib.deflateSync(raw, { level: 6 });

  return Buffer.concat([
    sig,
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", compressed),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

const outBuf = generateEastLayout();
fs.writeFileSync(OUT_PATH, encodePngRgba(outBuf, W, H));
console.log("Generated:", OUT_PATH, fs.statSync(OUT_PATH).size, "bytes");
