// Generates 1920x1080 North Upper Terrace layout guide (terrace05_north_layout.png)
// directly from live global.__TERRACE_GEO__ + verbatim 1920x375 top overlap from terrace04a_bg_a.webp.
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
const NORTH_X0 = 310;  // World X of left edge of North panel (310..1590)
const NORTH_Y0 = 520;  // World Y of top edge of North panel (520..1240)
const EXT_H_PX = 705;  // Top extension (Y: 520..990 = 470 U * 1.5 = 705 px)
const OVERLAP_PX = 375; // Bottom overlap (Y: 990..1240 = 250 U * 1.5 = 375 px)

const WEBP_PATH = path.resolve(__dirname, "../../../phase0a/assets/muse/batch11/terrace04a_bg_a.webp");
const OUT_PATH = path.join(__dirname, "terrace05_north_layout.png");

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

function smoothstep(e0, e1, x) {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

function sampleQuadPath(pts, step = 3) {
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

// Dirt path curving cleanly northward from top of NORTH_STAIR (X~1126, Y=990)
// into open combat clearing N1 (1250, 790) and exiting gently east (X=1590, Y~760)
const NORTH_PATH_PTS = sampleQuadPath([
  [1128, 1004],
  [1124, 962],
  [1140, 892],
  [1202, 824],
  [1250, 790],
  [1390, 764],
  [1515, 756],
  [1605, 760],
], 3);

function isOnNorthDirtPathOrN1(wx, wy) {
  // Open circular combat clearing N1 (1250, 790), rx=215, ry=148
  const n1Dx = (wx - geo.LANDMARKS.N1.x) / 215;
  const n1Dy = (wy - geo.LANDMARKS.N1.y) / 148;
  if (n1Dx * n1Dx + n1Dy * n1Dy <= 1.0) return true;

  for (let i = 0; i < NORTH_PATH_PTS.length; i++) {
    const px = NORTH_PATH_PTS[i][0];
    const py = NORTH_PATH_PTS[i][1];
    const r = px > 1380 ? 48 - 4 * smoothstep(1400, 1590, px) : 52;
    const dx = wx - px;
    const dy = wy - py;
    if (dx * dx + dy * dy <= r * r) return true;
  }
  return false;
}

function isInWestUplandSlope(wx, wy) {
  // Left side (X: 310..840): shaded upland slope framing west brook headwaters
  const curve = 842 + Math.sin((wy - 560) * 0.011) * 24 - smoothstep(820, 990, wy) * 18;
  return wx < curve;
}

function isInForestMargin(wx, wy) {
  // Smooth continuous deep-green forest enclosure along far top (Y < 580) & far left (X < 740)
  const rightTopDip = 72 * smoothstep(1380, 1595, wx);
  const leftTopDip = 68 * smoothstep(920, 720, wx);
  const waveTop = 576 + Math.sin(wx * 0.012) * 8 + rightTopDip + leftTopDip;
  if (wy < waveTop) return true;

  const leftWave = 738 + Math.sin((wy - 540) * 0.013) * 20 + 60 * smoothstep(660, 540, wy);
  if (wx < leftWave) return true;

  return false;
}

// Subtle darker moss-rock boulder footprint accents around N1 outer perimeter
// (leaving combat center (1250, 790) completely open!)
const N1_PERIMETER_ROCKS = [
  { x: 988, y: 874, rx: 34, ry: 17 },
  { x: 1484, y: 694, rx: 34, ry: 17 },
  { x: 1022, y: 716, rx: 28, ry: 15 },
  { x: 1176, y: 626, rx: 30, ry: 15 },
  { x: 1368, y: 632, rx: 32, ry: 16 },
  { x: 1426, y: 924, rx: 30, ry: 15 },
  { x: 1034, y: 938, rx: 24, ry: 13 },
];

function extractTopOverlapRgba() {
  const pyCode = [
    "import sys",
    "from PIL import Image",
    "im = Image.open(sys.argv[1]).convert('RGBA')",
    "assert im.size == (1920, 1080), f'Unexpected size: {im.size}'",
    `crop = im.crop((0, 0, ${W}, ${OVERLAP_PX}))`,
    "sys.stdout.buffer.write(crop.tobytes())",
  ].join("; ");

  const raw = execFileSync("python", ["-c", pyCode, WEBP_PATH], {
    maxBuffer: 16 * 1024 * 1024,
  });
  const expected = W * OVERLAP_PX * 4;
  if (raw.length !== expected) {
    throw new Error(`Unexpected overlap buffer size: ${raw.length} !== ${expected}`);
  }
  return raw;
}

function generateNorthLayout() {
  const buf = Buffer.alloc(W * H * 4);

  const COL_UPPER = hexToRgba("#b8c68a");
  const COL_UPLAND_SLOPE = hexToRgba("#7b946a");
  const COL_ROAD = hexToRgba("#dfc28a");
  const COL_FOLIAGE = hexToRgba("#44663c", 168);
  const COL_BROOK_HEAD = hexToRgba("#5c8576", 120);
  const COL_ROCK_FILL = hexToRgba("#6c7858");
  const COL_ROCK_RIM = hexToRgba("#4e5a40");

  // 1. Draw crisp flat-colored top extension (py = 0..704, world Y: 520..990)
  for (let py = 0; py < EXT_H_PX; py++) {
    const wy = NORTH_Y0 + (py + 0.5) / SCALE;
    for (let px = 0; px < W; px++) {
      const wx = NORTH_X0 + (px + 0.5) / SCALE;

      let col;
      if (isOnNorthDirtPathOrN1(wx, wy)) {
        col = COL_ROAD;
      } else if (isInWestUplandSlope(wx, wy)) {
        col = COL_UPLAND_SLOPE;
      } else {
        col = COL_UPPER;
      }
      setPixel(buf, px, py, col);

      // Subtle shaded headwater seep depression on west hillside above brook (X~672, Y: 910..990)
      const brookDist = Math.hypot((wx - 672) / 36, (wy - 970) / 56);
      if (brookDist <= 1.0) {
        setPixel(buf, px, py, COL_BROOK_HEAD);
      }

      if (!isOnNorthDirtPathOrN1(wx, wy) && isInForestMargin(wx, wy)) {
        setPixel(buf, px, py, COL_FOLIAGE);
      }
    }
  }

  // 2. Subtle moss-rock boulder footprint accents around N1 outer perimeter
  for (const rk of N1_PERIMETER_ROCKS) {
    const x0 = Math.max(0, Math.floor((rk.x - rk.rx - 2 - NORTH_X0) * SCALE));
    const x1 = Math.min(W - 1, Math.ceil((rk.x + rk.rx + 2 - NORTH_X0) * SCALE));
    const y0 = Math.max(0, Math.floor((rk.y - rk.ry - 2 - NORTH_Y0) * SCALE));
    const y1 = Math.min(EXT_H_PX - 1, Math.ceil((rk.y + rk.ry + 2 - NORTH_Y0) * SCALE));
    for (let py = y0; py <= y1; py++) {
      const wy = NORTH_Y0 + (py + 0.5) / SCALE;
      for (let px = x0; px <= x1; px++) {
        const wx = NORTH_X0 + (px + 0.5) / SCALE;
        const d = Math.hypot((wx - rk.x) / rk.rx, (wy - rk.y) / rk.ry);
        if (d <= 0.80) {
          setPixel(buf, px, py, COL_ROCK_FILL);
        } else if (d <= 1.0) {
          setPixel(buf, px, py, COL_ROCK_RIM);
        }
      }
    }
  }

  // 3. Paste verbatim top 375 px (1920x375) of terrace04a_bg_a.webp onto bottom (py = 705..1079)
  const overlapRgba = extractTopOverlapRgba();
  overlapRgba.copy(buf, EXT_H_PX * W * 4);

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

const outBuf = generateNorthLayout();
fs.writeFileSync(OUT_PATH, encodePngRgba(outBuf, W, H));
console.log("Generated:", OUT_PATH, fs.statSync(OUT_PATH).size, "bytes");
