// Generates 1920x1080 technical guides for TERRACE-04A directly from live global.__TERRACE_GEO__.
// Zero external dependencies: encodes RGBA PNGs via Node built-in zlib.
"use strict";

const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

global.window = global;
require(path.resolve(__dirname, "../terrace.js"));
const geo = global.__TERRACE_GEO__;

const W = 1920;
const H = 1080;
const SCALE = 1.5; // 1280x720 U -> 1920x1080 px
const X0 = geo.F_VIEW_BOUNDS.xMin; // 310
const Y0 = geo.F_VIEW_BOUNDS.yMin; // 990

function hexToRgba(hex, a = 255) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, a];
}

function createBuffer() {
  return Buffer.alloc(W * H * 4);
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

function worldToPx(wx, wy) {
  return [Math.round((wx - X0) * SCALE), Math.round((wy - Y0) * SCALE)];
}

function drawFilledRectWorld(buf, wx0, wy0, wx1, wy1, rgba) {
  const x0 = Math.max(0, Math.floor((wx0 - X0) * SCALE));
  const x1 = Math.min(W - 1, Math.ceil((wx1 - X0) * SCALE));
  const y0 = Math.max(0, Math.floor((wy0 - Y0) * SCALE));
  const y1 = Math.min(H - 1, Math.ceil((wy1 - Y0) * SCALE));
  for (let py = y0; py <= y1; py++) {
    for (let px = x0; px <= x1; px++) {
      setPixel(buf, px, py, rgba);
    }
  }
}

function drawFilledEllipseWorld(buf, cx, cy, rx, ry, rgba) {
  const x0 = Math.max(0, Math.floor((cx - rx - X0) * SCALE));
  const x1 = Math.min(W - 1, Math.ceil((cx + rx - X0) * SCALE));
  const y0 = Math.max(0, Math.floor((cy - ry - Y0) * SCALE));
  const y1 = Math.min(H - 1, Math.ceil((cy + ry - Y0) * SCALE));
  for (let py = y0; py <= y1; py++) {
    const wy = Y0 + (py + 0.5) / SCALE;
    for (let px = x0; px <= x1; px++) {
      const wx = X0 + (px + 0.5) / SCALE;
      const dx = (wx - cx) / rx;
      const dy = (wy - cy) / ry;
      if (dx * dx + dy * dy <= 1) setPixel(buf, px, py, rgba);
    }
  }
}

function drawDashedEllipseWorld(buf, cx, cy, rx, ry, rgba, thickness = 2, dashes = 28) {
  const steps = Math.max(240, Math.round((rx + ry) * 12));
  for (let i = 0; i < steps; i++) {
    const phase = (i / steps) * dashes;
    if (phase - Math.floor(phase) > 0.58) continue;
    const t = (i / steps) * Math.PI * 2;
    const [px, py] = worldToPx(cx + Math.cos(t) * rx, cy + Math.sin(t) * ry);
    drawDiscPx(buf, px, py, thickness * 0.5, rgba);
  }
}

function drawDashedRectWorld(buf, wx0, wy0, wx1, wy1, rgba, thickness = 2, dashPx = 10) {
  const [x0, y0] = worldToPx(wx0, wy0);
  const [x1, y1] = worldToPx(wx1, wy1);
  drawDashedLinePx(buf, x0, y0, x1, y0, rgba, thickness, dashPx);
  drawDashedLinePx(buf, x1, y0, x1, y1, rgba, thickness, dashPx);
  drawDashedLinePx(buf, x1, y1, x0, y1, rgba, thickness, dashPx);
  drawDashedLinePx(buf, x0, y1, x0, y0, rgba, thickness, dashPx);
}

function drawDashedLinePx(buf, x0, y0, x1, y1, rgba, thickness = 2, dashPx = 10) {
  const dist = Math.hypot(x1 - x0, y1 - y0);
  const steps = Math.max(1, Math.ceil(dist));
  for (let i = 0; i <= steps; i++) {
    if (dashPx > 0 && (i % (dashPx * 2)) >= dashPx) continue;
    const t = i / steps;
    drawDiscPx(buf, Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), thickness * 0.5, rgba);
  }
}

function drawSolidLinePx(buf, x0, y0, x1, y1, rgba, thickness = 2) {
  drawDashedLinePx(buf, x0, y0, x1, y1, rgba, thickness, 0);
}

function drawDiscPx(buf, cx, cy, r, rgba) {
  const ri = Math.ceil(r);
  for (let dy = -ri; dy <= ri; dy++) {
    for (let dx = -ri; dx <= ri; dx++) {
      if (dx * dx + dy * dy <= r * r + 0.3) {
        setPixel(buf, cx + dx, cy + dy, rgba);
      }
    }
  }
}

// Distance from point (x, y) to quadratic spline segments (matching bakeTerrain paths)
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

const ROAD_POLYLINES = [
  { pts: sampleQuadPath([[320, 1530], [400, 1510], [675, 1430], [950, 1350], [1100, 1270], [1380, 1370]]), r: 58 },
  { pts: sampleQuadPath([[950, 1350], [1070, 1210], [1095, 1120], [1100, 960], [1250, 790]]), r: 52 },
  { pts: sampleQuadPath([[950, 1350], [1045, 1445], [1065, 1580], [1085, 1730], [1210, 1750], [1430, 1780]]), r: 54 },
];

function isOnRoadOrPlaza(wx, wy) {
  const fDx = (wx - geo.LANDMARKS.F.x) / 160;
  const fDy = (wy - geo.LANDMARKS.F.y) / 140;
  if (fDx * fDx + fDy * fDy <= 1) return true;
  const tDx = (wx - 1380) / 120;
  const tDy = (wy - 1376) / 84;
  if (tDx * tDx + tDy * tDy <= 1) return true;
  for (const road of ROAD_POLYLINES) {
    const r2 = road.r * road.r;
    const pts = road.pts;
    for (let i = 0; i < pts.length; i++) {
      const dx = wx - pts[i][0];
      const dy = wy - pts[i][1];
      if (dx * dx + dy * dy <= r2) return true;
    }
  }
  return false;
}

function isInFramingFoliageZone(wx, wy, zone) {
  if (zone === "border" || zone === "void") return true;
  // Smooth organic corner framing ellipses away from F, T, A, roads, bridge, stairs, cove
  const corners = [
    [320, 1020, 210, 160],
    [1575, 1015, 115, 110],
    [1575, 1685, 115, 115],
    [325, 1695, 100, 95],
  ];
  for (const [cx, cy, rx, ry] of corners) {
    const dx = (wx - cx) / rx;
    const dy = (wy - cy) / ry;
    if (dx * dx + dy * dy <= 1) return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// 1. terrace04a_layout.png (NO text, NO numbers, NO UI — crisp flat guide)
// ---------------------------------------------------------------------------
function generateLayoutPng() {
  const buf = createBuffer();

  const COL_UPPER = hexToRgba("#b8c68a");
  const COL_MID = hexToRgba("#95ab78");
  const COL_LOWER = hexToRgba("#7e9b86");
  const COL_BORDER_BASE = hexToRgba("#6b8562");
  const COL_CLIFF = hexToRgba("#7b6a56");
  const COL_WALL = hexToRgba("#6e6f68");
  const COL_STAIR = hexToRgba("#d8cdb2");
  const COL_STAIR_TREAD = hexToRgba("#a99b7f");
  const COL_ROAD = hexToRgba("#dfc28a");
  const COL_WATER = hexToRgba("#5d98a1");
  const COL_BRIDGE_RAIL = hexToRgba("#6f4b2f");
  const COL_BRIDGE_DECK = hexToRgba("#c99c62");
  const COL_BRIDGE_SEAM = hexToRgba("#a37843");
  const COL_FOLIAGE = hexToRgba("#44663c", 118);

  const wb = geo.WEST_BRIDGE;
  const ns = geo.NORTH_STAIR;
  const ss = geo.SOUTH_STAIR;

  for (let py = 0; py < H; py++) {
    const wy = Y0 + (py + 0.5) / SCALE;
    for (let px = 0; px < W; px++) {
      const wx = X0 + (px + 0.5) / SCALE;
      const zi = geo.getZoneInfo(wx, wy);
      let col = COL_BORDER_BASE;

      if (wx >= wb.xLeft && wx <= wb.xRight && wy >= wb.yTop && wy <= wb.yBottom) {
        if (wy >= wb.yTop + 14 && wy <= wb.yBottom - 14) {
          const plankMod = ((wx - wb.xLeft) % 12);
          col = plankMod < 1.2 ? COL_BRIDGE_SEAM : COL_BRIDGE_DECK;
        } else {
          col = COL_BRIDGE_RAIL;
        }
      } else if (zi.zone === "upper_N1") {
        col = isOnRoadOrPlaza(wx, wy) ? COL_ROAD : COL_UPPER;
      } else if (zi.zone === "mid" || zi.zone === "bridge_rail") {
        const bx = geo.westBrookCenterX(wy);
        if (Math.abs(wx - bx) < geo.westBrookHalfW(wy)) {
          col = COL_WATER;
        } else {
          col = isOnRoadOrPlaza(wx, wy) ? COL_ROAD : COL_MID;
        }
      } else if (zi.zone === "lower_S1") {
        // Keep SOUTH_FORD clearly visible as road/ford at bottom edge
        const onFord = wx >= geo.SOUTH_FORD.xMin && wx <= geo.SOUTH_FORD.xMax &&
                       wy >= geo.SOUTH_FORD.yMin && wy <= geo.SOUTH_FORD.yMax;
        col = (onFord || isOnRoadOrPlaza(wx, wy)) ? COL_ROAD : COL_LOWER;
      } else if (zi.zone === "cliff_north") {
        col = COL_CLIFF;
      } else if (zi.zone === "wall_south") {
        col = COL_WALL;
      } else if (zi.zone === "stair_north") {
        const nTop = geo.northCliffTopY(wx);
        const nBase = geo.northCliffBaseY(wx);
        const t = (wy - nTop) / Math.max(1, nBase - nTop);
        const tread = (t * 8) % 1;
        col = (tread < 0.16 || wx < ns.xMin + 5 || wx > ns.xMax - 5) ? COL_STAIR_TREAD : COL_STAIR;
      } else if (zi.zone === "stair_south") {
        const sTop = geo.southWallTopY(wx);
        const sBase = geo.southWallBaseY(wx);
        const t = (wy - sTop) / Math.max(1, sBase - sTop);
        const tread = (t * 7) % 1;
        col = (tread < 0.16 || wx < ss.xMin + 5 || wx > ss.xMax - 5) ? COL_STAIR_TREAD : COL_STAIR;
      } else if (zi.zone === "water_brook" || zi.zone === "water_south") {
        col = COL_WATER;
      }

      setPixel(buf, px, py, col);

      if (!(wx >= wb.xLeft && wx <= wb.xRight && wy >= wb.yTop && wy <= wb.yBottom) &&
          zi.zone !== "cliff_north" && zi.zone !== "wall_south" &&
          zi.zone !== "stair_north" && zi.zone !== "stair_south" &&
          zi.zone !== "water_brook" && zi.zone !== "water_south" &&
          isInFramingFoliageZone(wx, wy, zi.zone)) {
        setPixel(buf, px, py, COL_FOLIAGE);
      }
    }
  }

  // Reserved footprint outlines (subtle tinted markers + dashed outlines, ZERO text!)
  // 1. Collection tower footprint at (1380, 1342) (rx=58, ry=22, oy=-26) + faint dashed dome silhouette
  drawFilledEllipseWorld(buf, 1380, 1316, 58, 22, [110, 96, 78, 72]);
  drawDashedEllipseWorld(buf, 1380, 1316, 58, 22, [78, 62, 46, 210], 2.5, 22);
  // Faint dashed tower dome silhouette behind/above tower base so Muse leaves open painted ground behind it
  const domePts = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const a = Math.PI * (1 - t);
    const sx = 1380 + Math.cos(a) * 62 * (0.72 + 0.28 * Math.sin(a * 0.5 + 0.5));
    const sy = 1316 - 295 * Math.sin(a);
    domePts.push(worldToPx(sx, sy));
  }
  for (let i = 0; i < domePts.length - 1; i++) {
    drawDashedLinePx(buf, domePts[i][0], domePts[i][1], domePts[i + 1][0], domePts[i + 1][1], [78, 62, 46, 155], 2, 10);
  }

  // 2. Hut corner footprint intersecting left edge (245, 1690, rx=98, ry=42, oy=-32) + dashed corner arc
  drawFilledEllipseWorld(buf, 245, 1658, 98, 42, [110, 96, 78, 72]);
  drawDashedEllipseWorld(buf, 245, 1658, 98, 42, [78, 62, 46, 210], 2.5, 26);
  drawDashedEllipseWorld(buf, 245, 1555, 108, 120, [78, 62, 46, 145], 2, 30);

  // 3. Boat cove marker ellipse at (1194, 1590) & flume slot at x=1238
  drawFilledEllipseWorld(buf, 1194, 1590, 42, 15, [225, 244, 248, 52]);
  drawDashedEllipseWorld(buf, 1194, 1590, 42, 15, [232, 248, 252, 215], 2, 18);
  drawFilledRectWorld(buf, 1226, 1496, 1250, 1572, [225, 244, 248, 56]);
  drawDashedRectWorld(buf, 1226, 1496, 1250, 1572, [232, 248, 252, 215], 2, 8);

  return buf;
}

// ---------------------------------------------------------------------------
// Minimal 5x7 Pixel Font for terrace04a_collision.png verification labels
// ---------------------------------------------------------------------------
const FONT_5X7 = {
  " ": [0, 0, 0, 0, 0, 0, 0],
  "A": [0x0e, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  "B": [0x1e, 0x11, 0x11, 0x1e, 0x11, 0x11, 0x1e],
  "C": [0x0e, 0x11, 0x10, 0x10, 0x10, 0x11, 0x0e],
  "D": [0x1c, 0x12, 0x11, 0x11, 0x11, 0x12, 0x1c],
  "E": [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x1f],
  "F": [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x10],
  "G": [0x0e, 0x11, 0x10, 0x17, 0x11, 0x11, 0x0f],
  "H": [0x11, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  "I": [0x0e, 0x04, 0x04, 0x04, 0x04, 0x04, 0x0e],
  "K": [0x11, 0x12, 0x14, 0x18, 0x14, 0x12, 0x11],
  "L": [0x10, 0x10, 0x10, 0x10, 0x10, 0x10, 0x1f],
  "M": [0x11, 0x1b, 0x15, 0x15, 0x11, 0x11, 0x11],
  "N": [0x11, 0x19, 0x15, 0x13, 0x11, 0x11, 0x11],
  "O": [0x0e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  "P": [0x1e, 0x11, 0x11, 0x1e, 0x10, 0x10, 0x10],
  "R": [0x1e, 0x11, 0x11, 0x1e, 0x14, 0x12, 0x11],
  "S": [0x0f, 0x10, 0x10, 0x0e, 0x01, 0x01, 0x1e],
  "T": [0x1f, 0x04, 0x04, 0x04, 0x04, 0x04, 0x04],
  "U": [0x11, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  "V": [0x11, 0x11, 0x11, 0x11, 0x11, 0x0a, 0x04],
  "W": [0x11, 0x11, 0x11, 0x15, 0x15, 0x1b, 0x11],
  "X": [0x11, 0x11, 0x0a, 0x04, 0x0a, 0x11, 0x11],
  "Y": [0x11, 0x11, 0x0a, 0x04, 0x04, 0x04, 0x04],
  "0": [0x0e, 0x11, 0x13, 0x15, 0x19, 0x11, 0x0e],
  "1": [0x04, 0x0c, 0x04, 0x04, 0x04, 0x04, 0x0e],
  "2": [0x0e, 0x11, 0x01, 0x06, 0x08, 0x10, 0x1f],
  "3": [0x1e, 0x01, 0x01, 0x0e, 0x01, 0x01, 0x1e],
  "4": [0x02, 0x06, 0x0a, 0x12, 0x1f, 0x02, 0x02],
  "5": [0x1f, 0x10, 0x1e, 0x01, 0x01, 0x11, 0x0e],
  "6": [0x0e, 0x10, 0x10, 0x1e, 0x11, 0x11, 0x0e],
  "7": [0x1f, 0x01, 0x02, 0x04, 0x08, 0x08, 0x08],
  "8": [0x0e, 0x11, 0x11, 0x0e, 0x11, 0x11, 0x0e],
  "9": [0x0e, 0x11, 0x11, 0x0f, 0x01, 0x01, 0x0e],
  "(": [0x02, 0x04, 0x08, 0x08, 0x08, 0x04, 0x02],
  ")": [0x08, 0x04, 0x02, 0x02, 0x02, 0x04, 0x08],
  ",": [0x00, 0x00, 0x00, 0x00, 0x00, 0x04, 0x08],
  ".": [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x04],
  ":": [0x00, 0x04, 0x04, 0x00, 0x04, 0x04, 0x00],
  "-": [0x00, 0x00, 0x00, 0x1f, 0x00, 0x00, 0x00],
  "_": [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x1f],
  "=": [0x00, 0x00, 0x1f, 0x00, 0x1f, 0x00, 0x00],
};

function drawTextPx(buf, x, y, text, scale = 2, fg = [255, 255, 255, 255], bg = [24, 20, 18, 210]) {
  const s = text.toUpperCase();
  const charW = 6 * scale;
  const pad = 4;
  const boxW = s.length * charW + pad * 2 - scale;
  const boxH = 7 * scale + pad * 2;
  for (let py = y - pad; py < y + boxH - pad; py++) {
    for (let px = x - pad; px < x + boxW - pad; px++) {
      setPixel(buf, px, py, bg);
    }
  }
  for (let i = 0; i < s.length; i++) {
    const glyph = FONT_5X7[s[i]] || FONT_5X7[" "];
    const gx = x + i * charW;
    for (let row = 0; row < 7; row++) {
      const bits = glyph[row];
      for (let col = 0; col < 5; col++) {
        if ((bits >> (4 - col)) & 1) {
          for (let sy = 0; sy < scale; sy++) {
            for (let sx = 0; sx < scale; sx++) {
              setPixel(buf, gx + col * scale + sx, y + row * scale + sy, fg);
            }
          }
        }
      }
    }
  }
}

function drawCrosshairWorld(buf, wx, wy, label, offsetX = 12, offsetY = -18) {
  const [px, py] = worldToPx(wx, wy);
  const col = [255, 255, 255, 255];
  const shadow = [20, 16, 14, 230];
  drawSolidLinePx(buf, px - 14, py, px + 14, py, shadow, 4);
  drawSolidLinePx(buf, px, py - 14, px, py + 14, shadow, 4);
  drawSolidLinePx(buf, px - 12, py, px + 12, py, col, 2);
  drawSolidLinePx(buf, px, py - 12, px, py + 12, col, 2);
  if (label) drawTextPx(buf, px + offsetX, py + offsetY, label, 2);
}

// ---------------------------------------------------------------------------
// 2. terrace04a_collision.png (1920x1080 verification diagram)
// ---------------------------------------------------------------------------
function generateCollisionPng() {
  const buf = createBuffer();

  const COL_WALK_MARGIN = [52, 138, 66, 255];     // isWalkable(0) but not R=16
  const COL_WALK_INNER = [124, 214, 92, 255];     // isWalkable(16)
  const COL_BLOCKED = [128, 62, 54, 255];         // cliff / wall / border
  const COL_RAIL = [184, 72, 48, 255];            // bridge rail exclusion
  const COL_WATER = [58, 136, 204, 255];          // water_brook / water_south
  const COL_BRIDGE_DECK = [166, 224, 114, 255];   // walkable bridge deck

  const wb = geo.WEST_BRIDGE;

  for (let py = 0; py < H; py++) {
    const wy = Y0 + (py + 0.5) / SCALE;
    for (let px = 0; px < W; px++) {
      const wx = X0 + (px + 0.5) / SCALE;
      const zi = geo.getZoneInfo(wx, wy);
      let col = COL_BLOCKED;

      if (zi.zone === "water_brook" || zi.zone === "water_south") {
        col = COL_WATER;
      } else if (zi.zone === "bridge_rail") {
        col = COL_RAIL;
      } else if (zi.zone === "stair_north") {
        const t = Math.max(0, Math.min(1, (zi.elev || 0) / 96));
        col = [Math.round(206 + 44 * t), Math.round(142 + 68 * t), Math.round(48 + 46 * t), 255];
      } else if (zi.zone === "stair_south") {
        const t = Math.max(0, Math.min(1, -(zi.elev || 0) / 72));
        col = [Math.round(244 - 48 * t), Math.round(202 - 64 * t), Math.round(92 - 44 * t), 255];
      } else if (geo.isWalkable(wx, wy, 16, "04a")) {
        const onDeck = wx >= wb.xLeft && wx <= wb.xRight && wy >= wb.yTop + 14 && wy <= wb.yBottom - 14;
        col = onDeck ? COL_BRIDGE_DECK : COL_WALK_INNER;
      } else if (geo.isWalkable(wx, wy, 0, "04a")) {
        col = COL_WALK_MARGIN;
      }
      setPixel(buf, px, py, col);
    }
  }

  // Active 04A prop collision ellipses
  for (const p of geo.activeProps("04a")) {
    if (!p.collide) continue;
    const cx = p.x + (p.collide.ox || 0);
    const cy = p.y + (p.collide.oy || 0);
    drawFilledEllipseWorld(buf, cx, cy, p.collide.rx, p.collide.ry, [212, 74, 58, 160]);
    drawDashedEllipseWorld(buf, cx, cy, p.collide.rx, p.collide.ry, [255, 240, 140, 255], 2.5, 24);
  }

  // Key zone bounding boxes
  drawDashedRectWorld(buf, wb.xLeft, wb.yTop, wb.xRight, wb.yBottom, [255, 255, 255, 230], 2, 8);
  drawDashedRectWorld(buf, 1150, 1510, 1276, 1616, [180, 232, 255, 230], 2, 8);

  // Crosshair markers & labels
  drawCrosshairWorld(buf, 950, 1350, "F (950, 1350)", 14, -18);
  drawCrosshairWorld(buf, 1380, 1370, "T (1380, 1370)", -170, 16);
  drawCrosshairWorld(buf, 1380, 1342, "TOWER FOOT (1380, 1342)", -220, -34);
  drawCrosshairWorld(buf, 1100, 1068, "NORTH_STAIR (1010..1190)", 16, -12);
  drawCrosshairWorld(buf, 1064, 1528, "SOUTH_STAIR (980..1148)", -270, 16);
  drawCrosshairWorld(buf, 672, 1429, "WEST_BRIDGE (616..728, 1384..1474)", -120, -56);
  drawCrosshairWorld(buf, 1213, 1563, "BOAT_COVE (1150..1276, 1510..1616)", 24, 18);
  drawCrosshairWorld(buf, 1238, 1534, "FLUME (1238)", 20, -28);
  drawCrosshairWorld(buf, 316, 1658, "HUT (245, 1690)", 18, -28);

  // Legend
  drawTextPx(buf, 20, 20, "04A COLLISION (1920X1080 = 310..1590, 990..1710)", 2);
  drawTextPx(buf, 20, 48, "LIME: WALK R=16  GREEN: R=0 MARGIN  AMBER: STAIR  BLUE: WATER  RED: BLOCKED", 2);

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
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (stride + 1);
    raw[rowStart] = 0; // filter None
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

const layoutPath = path.join(__dirname, "terrace04a_layout.png");
const collisionPath = path.join(__dirname, "terrace04a_collision.png");

fs.writeFileSync(layoutPath, encodePngRgba(generateLayoutPng(), W, H));
fs.writeFileSync(collisionPath, encodePngRgba(generateCollisionPng(), W, H));

console.log("Generated:", layoutPath, fs.statSync(layoutPath).size, "bytes");
console.log("Generated:", collisionPath, fs.statSync(collisionPath).size, "bytes");
