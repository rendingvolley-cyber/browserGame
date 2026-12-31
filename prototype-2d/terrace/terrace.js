// Wind-Join Terrace ("風継ぎの段丘") Isolated Vertical Slice — TERRACE-01
// Reuses existing phase0a/assets/muse/* assets and 16:9 1280x720 U viewport contract.
// Completely isolated from prototype-2d/src/* and never reads/writes localStorage.
(function (global) {
  "use strict";

  const VIEW_W = 1280;
  const VIEW_H = 720;
  const HALF_W = VIEW_W / 2;
  const HALF_H = VIEW_H / 2;

  const WORLD_W = 2400;
  const WORLD_H = 2200;

  const ASSET_ROOT = "../../phase0a/assets/muse/";
  const MANIFEST = {
    grassPainterlySun: ASSET_ROOT + "batch9/grass_painterly_sun_a.webp",
    grassPainterlyShade: ASSET_ROOT + "batch9/grass_painterly_shade_a.webp",
    dirt: ASSET_ROOT + "selected/dirt_path.webp",
    grassSoil: ASSET_ROOT + "selected/grass_soil.webp",
    water: ASSET_ROOT + "selected/water.webp",
    stoneWall: ASSET_ROOT + "selected/stone_wall.webp",
    stoneWallMoss: ASSET_ROOT + "moss-stone-wall-texture.webp",
    cliffSeamless: ASSET_ROOT + "batch5/cliff_front_seamless.webp",
    tower: ASSET_ROOT + "tower.webp",
    blades: ASSET_ROOT + "blades.webp",
    hut: ASSET_ROOT + "batch6/hut_variant_a.webp",
    sign: ASSET_ROOT + "sign.webp",
    treeBroad: ASSET_ROOT + "batch2/tree_broad_main.webp",
    treeTall: ASSET_ROOT + "batch2/tree_tall_variant.webp",
    treeWind: ASSET_ROOT + "batch2/tree_windswept_variant.webp",
    bush: ASSET_ROOT + "selected/bush.webp",
    fern: ASSET_ROOT + "batch4/fern_cluster.webp",
    fernFlower: ASSET_ROOT + "batch4/fern_flower_cluster.webp",
    reeds: ASSET_ROOT + "batch2/waterside_reeds.webp",
    iris: ASSET_ROOT + "batch2/waterside_iris.webp",
    sedge: ASSET_ROOT + "batch2/waterside_sedge.webp",
    boulders: ASSET_ROOT + "batch2/stones_boulders.webp",
    flatStones: ASSET_ROOT + "batch2/stones_flat_cluster.webp",
    slatePebblesA: ASSET_ROOT + "batch9/slate_pebble_clusters_a.webp",
    slatePebblesC: ASSET_ROOT + "batch9/slate_pebble_clusters_c.webp",
    fenceBroken: ASSET_ROOT + "batch9/wooden_fence_broken_b.webp",
    stump: ASSET_ROOT + "batch9/stump_a.webp",
    logsA: ASSET_ROOT + "batch9/logs_a.webp",
    logsB: ASSET_ROOT + "batch9/logs_b.webp",
    bridgeFloor: ASSET_ROOT + "batch8/bridge_parts_b_floor.webp",
    bridgeBackRail: ASSET_ROOT + "batch8/bridge_parts_b_back_rail.webp",
    bridgeFrontRail: ASSET_ROOT + "batch8/bridge_parts_b_front_rail.webp",
    mossSlimeIdle: ASSET_ROOT + "batch8/moss_slime_idle_a.webp",
    mossSlimeHop: ASSET_ROOT + "batch8/moss_slime_hop_a.webp",
    dewWisp: ASSET_ROOT + "batch8/dew_wisp_a.webp",
    playerDoll: ASSET_ROOT + "batch9/player_doll_v2_b.webp",
    mielDoll: ASSET_ROOT + "batch9/companion_miel_v2_a.webp",
  };

  // Key design landmarks (WORLD_AND_LEVEL_DESIGN.md exact U coordinates)
  const LANDMARKS = {
    A: { x: 400, y: 1510, label: "着き場 A" },
    F: { x: 950, y: 1350, radius: 160, label: "分岐広場 F" },
    T: { x: 1380, y: 1370, radius: 150, label: "集荷塔 T" },
    T_PANORAMA: { x: 1100, y: 1240, label: "集荷塔全景" },
    N1: { x: 1250, y: 790, label: "北尾根 N1" },
    S1: { x: 1430, y: 1780, label: "南水辺 S1" },
    WIND_BANNER: { x: 1090, y: 1140 },
    BOAT_PROW: { x: 1180, y: 1540 },
  };

  // ---------------------------------------------------------------------------
  // Single Source of Truth: Elevation & Walkable Terrain Geometry
  // ---------------------------------------------------------------------------
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  // North cliff (+96 U) edge curves across x in [840..1720]
  function northCliffBaseY(x) {
    return 1116 + Math.sin((x - 950) * 0.0045) * 16;
  }
  function northCliffTopY(x) {
    return northCliffBaseY(x) - 96;
  }
  const NORTH_STAIR = { xMin: 1010, xMax: 1190 }; // width 180 U >= 160 U

  // South retaining wall (-72 U) edge curves across x in [940..1820]
  function southWallTopY(x) {
    return 1492 + Math.sin((x - 1100) * 0.005) * 12;
  }
  function southWallBaseY(x) {
    return southWallTopY(x) + 72;
  }
  const SOUTH_STAIR = { xMin: 980, xMax: 1148 }; // width 168 U >= 160 U

  // Thin upper brook between A and F (crossed by small wooden bridge)
  function westBrookCenterX(y) {
    return 672 + Math.sin((y - 1430) * 0.0075) * 24;
  }
  const WEST_BRIDGE = { xLeft: 616, xRight: 728, yTop: 1384, yBottom: 1474 };

  // Lower south shallow water channel flowing from boat cove (1180, 1540) past S1
  function southStreamCenterX(y) {
    if (y <= 1580) return 1196;
    if (y <= 1875) return 1196 + Math.sin((y - 1580) * 0.011) * 16;
    return 1196 + (y - 1875) * 2.2;
  }
  function isInSouthWater(x, y) {
    // Boat cove right beneath retaining wall flume at (1180, 1540)
    if (x >= 1152 && x <= 1258 && y >= 1510 && y <= 1595) return true;
    // South channel running down west edge of S1, then curving east along y ~ 1920..1995
    if (y >= 1580 && y <= 1905) {
      const cx = southStreamCenterX(y);
      if (Math.abs(x - cx) < 28) return true;
    }
    if (y > 1905 && y <= 2010 && x >= 1165 && x <= 1840) {
      const bankTop = 1916 + Math.sin((x - 1300) * 0.008) * 12;
      if (y >= bankTop && y <= bankTop + 74) return true;
    }
    return false;
  }
  // Wide flat-stone / plank ford across south stream connecting stair landing to S1
  const SOUTH_FORD = { xMin: 1136, xMax: 1246, yMin: 1690, yMax: 1806 };

  // Props with physical collision ellipses (shared between bake, draw, walkability, LoS)
  const PROPS = [
    // Arrival A (400, 1510) bottom-left framing roof, logs & cart shadow
    { type: "hut", img: "hut", x: 245, y: 1690, h: 320, anchorY: 0.90, collide: { rx: 98, ry: 42, ox: 0, oy: -32 }, fade: true, elev: 0 },
    { type: "logs", img: "logsB", x: 298, y: 1584, h: 76, anchorY: 0.96, collide: { rx: 24, ry: 11, ox: 0, oy: -4 }, elev: 0 },
    { type: "stump", img: "stump", x: 344, y: 1612, h: 62, anchorY: 0.96, collide: { rx: 20, ry: 10, ox: 0, oy: -4 }, elev: 0 },
    { type: "fence", img: "fenceBroken", x: 474, y: 1606, h: 68, anchorY: 0.96, collide: { rx: 24, ry: 10, ox: 0, oy: -4 }, elev: 0 },
    { type: "fence", img: "fenceBroken", x: 544, y: 1564, h: 68, anchorY: 0.96, collide: { rx: 24, ry: 10, ox: 0, oy: -4 }, elev: 0 },

    // Mid Terrace F (950, 1350) & T (1380, 1370)
    // Tower footprint placed at y=1342 so doorstep T (1380, 1370) is 100% walkable!
    { type: "collection_tower", img: "tower", x: 1380, y: 1342, h: 376, anchorY: 0.92, collide: { rx: 58, ry: 22, ox: 0, oy: -26 }, fade: true, elev: 0 },
    { type: "logs", img: "logsA", x: 1474, y: 1348, h: 68, anchorY: 0.96, collide: { rx: 22, ry: 10, ox: 0, oy: -4 }, elev: 0 },
    { type: "sign", img: "sign", x: 856, y: 1286, h: 86, anchorY: 0.94, collide: { rx: 14, ry: 9, ox: 0, oy: -4 }, elev: 0 },
    { type: "boulder", img: "boulders", x: 816, y: 1218, h: 88, anchorY: 0.90, collide: { rx: 34, ry: 16, ox: 0, oy: -10 }, elev: 0 },
    { type: "boulder", img: "boulders", x: 1268, y: 1188, h: 84, anchorY: 0.90, collide: { rx: 34, ry: 16, ox: 0, oy: -10 }, elev: 0 },

    // Upper Terrace N1 (+96 U) — ochre boulders to break wisp line-of-sight while leaving (1250, 790) clear
    { type: "boulder", img: "boulders", x: 1138, y: 762, h: 94, anchorY: 0.90, collide: { rx: 38, ry: 18, ox: 0, oy: -10 }, elev: 96 },
    { type: "boulder", img: "boulders", x: 1368, y: 834, h: 96, anchorY: 0.90, collide: { rx: 40, ry: 18, ox: 0, oy: -10 }, elev: 96 },
    { type: "boulder", img: "boulders", x: 988, y: 874, h: 92, anchorY: 0.90, collide: { rx: 36, ry: 17, ox: 0, oy: -10 }, elev: 96 },
    { type: "boulder", img: "boulders", x: 1484, y: 694, h: 90, anchorY: 0.90, collide: { rx: 36, ry: 17, ox: 0, oy: -10 }, elev: 96 },
    { type: "sign", img: "sign", x: 1640, y: 760, h: 88, anchorY: 0.94, collide: { rx: 14, ry: 9, ox: 0, oy: -4 }, elev: 96, label: "試作境界（次は N2）" },

    // Lower Terrace S1 (-72 U) — boulders, wet flat stones, reeds & boundary sign
    { type: "boulder", img: "boulders", x: 1316, y: 1666, h: 86, anchorY: 0.90, collide: { rx: 34, ry: 16, ox: 0, oy: -10 }, elev: -72 },
    { type: "boulder", img: "boulders", x: 1588, y: 1696, h: 88, anchorY: 0.90, collide: { rx: 36, ry: 17, ox: 0, oy: -10 }, elev: -72 },
    { type: "sign", img: "sign", x: 1736, y: 1790, h: 88, anchorY: 0.94, collide: { rx: 14, ry: 9, ox: 0, oy: -4 }, elev: -72, label: "試作境界（次は S2）" },

    // Framing watercolor trees (outside core road & combat lanes)
    { type: "tree", img: "treeBroad", x: 240, y: 1360, h: 376, anchorY: 0.96, collide: { rx: 30, ry: 15 }, sway: 0.9, fade: true, elev: 0 },
    { type: "tree", img: "treeTall", x: 560, y: 1230, h: 392, anchorY: 0.96, collide: { rx: 28, ry: 15 }, sway: 1.0, fade: true, elev: 0 },
    { type: "tree", img: "treeWind", x: 924, y: 632, h: 372, anchorY: 0.96, collide: { rx: 28, ry: 14 }, sway: 1.5, fade: true, elev: 96 },
    { type: "tree", img: "treeWind", x: 1588, y: 618, h: 388, anchorY: 0.96, collide: { rx: 30, ry: 15 }, sway: 1.6, fade: true, elev: 96 },
    { type: "tree", img: "treeBroad", x: 1546, y: 1260, h: 366, anchorY: 0.96, collide: { rx: 30, ry: 15 }, sway: 0.85, fade: true, elev: 0 },
    { type: "tree", img: "treeTall", x: 970, y: 1854, h: 376, anchorY: 0.96, collide: { rx: 28, ry: 14 }, sway: 1.0, fade: true, elev: -72 },
    { type: "tree", img: "treeBroad", x: 1710, y: 1620, h: 364, anchorY: 0.96, collide: { rx: 30, ry: 15 }, sway: 0.9, fade: true, elev: -72 },

    // Decorative flat stones, pebbles, flora & waterside reeds (non-blocking)
    { type: "flatStones", img: "flatStones", x: 1126, y: 1574, h: 58, anchorY: 0.86 },
    { type: "flatStones", img: "flatStones", x: 1244, y: 1630, h: 58, anchorY: 0.86 },
    { type: "flatStones", img: "flatStones", x: 1094, y: 1054, h: 56, anchorY: 0.86 },
    { type: "pebble", img: "slatePebblesA", x: 882, y: 1310, h: 40, anchorY: 0.96 },
    { type: "pebble", img: "slatePebblesC", x: 1024, y: 1396, h: 40, anchorY: 0.96 },
    { type: "pebble", img: "slatePebblesA", x: 1296, y: 1412, h: 40, anchorY: 0.96 },
    { type: "pebble", img: "slatePebblesC", x: 1068, y: 1538, h: 40, anchorY: 0.96 },
    { type: "pebble", img: "slatePebblesA", x: 1196, y: 924, h: 40, anchorY: 0.96 },

    // Waterside reeds, iris & sedge framing the thin brook and south water channel
    { type: "plant", img: "reeds", x: 632, y: 1352, h: 82, anchorY: 0.94, sway: 1.5 },
    { type: "plant", img: "iris", x: 716, y: 1362, h: 72, anchorY: 0.94, sway: 1.3 },
    { type: "plant", img: "reeds", x: 636, y: 1510, h: 86, anchorY: 0.94, sway: 1.5 },
    { type: "plant", img: "sedge", x: 712, y: 1528, h: 70, anchorY: 0.94, sway: 1.4 },
    { type: "plant", img: "reeds", x: 1146, y: 1598, h: 84, anchorY: 0.94, sway: 1.6 },
    { type: "plant", img: "iris", x: 1246, y: 1594, h: 74, anchorY: 0.94, sway: 1.3 },
    { type: "plant", img: "reeds", x: 1236, y: 1860, h: 88, anchorY: 0.94, sway: 1.6 },
    { type: "plant", img: "sedge", x: 1166, y: 1838, h: 72, anchorY: 0.94, sway: 1.4 },
    { type: "plant", img: "reeds", x: 1344, y: 1906, h: 88, anchorY: 0.94, sway: 1.5 },
    { type: "plant", img: "iris", x: 1478, y: 1904, h: 76, anchorY: 0.94, sway: 1.3 },
    { type: "plant", img: "reeds", x: 1594, y: 1900, h: 86, anchorY: 0.94, sway: 1.5 },

    // Wind-swept ridge flora & meadow shrubs
    { type: "plant", img: "fernFlower", x: 1004, y: 980, h: 70, anchorY: 0.92, sway: 1.8 },
    { type: "plant", img: "fern", x: 1240, y: 988, h: 68, anchorY: 0.92, sway: 1.8 },
    { type: "plant", img: "bush", x: 1390, y: 974, h: 82, anchorY: 0.92, sway: 1.4 },
    { type: "plant", img: "fernFlower", x: 1540, y: 896, h: 72, anchorY: 0.92, sway: 1.7 },
    { type: "plant", img: "bush", x: 874, y: 1430, h: 80, anchorY: 0.92, sway: 0.8 },
    { type: "plant", img: "fernFlower", x: 1492, y: 1424, h: 72, anchorY: 0.92, sway: 1.0 },
  ];

  // Unified zone + elevation lookup (drives rendering, walkability, and cross-elevation combat lock)
  function getZoneInfo(x, y) {
    if (x < 180 || x > WORLD_W - 140 || y < 520 || y > 2020) {
      return { zone: "void", elev: null, walkable: false };
    }

    // 1. North Upper Terrace (+96 U) and North Stair
    const nTop = northCliffTopY(x);
    const nBase = northCliffBaseY(x);
    if (x >= 840 && x <= 1700 && y >= 560 && y <= nBase) {
      if (y <= nTop) {
        return { zone: "upper_N1", elev: 96, walkable: true };
      }
      if (x >= NORTH_STAIR.xMin && x <= NORTH_STAIR.xMax) {
        const t = clamp((nBase - y) / (nBase - nTop), 0, 1);
        return { zone: "stair_north", elev: t * 96, walkable: true };
      }
      return { zone: "cliff_north", elev: null, walkable: false };
    }

    // 2. South Lower Terrace (-72 U) and South Stair
    const sTop = southWallTopY(x);
    const sBase = southWallBaseY(x);
    if (x >= 960 && x <= 1800 && y >= sTop && y <= 1940) {
      if (y < sBase) {
        if (x >= SOUTH_STAIR.xMin && x <= SOUTH_STAIR.xMax) {
          const t = clamp((y - sTop) / (sBase - sTop), 0, 1);
          return { zone: "stair_south", elev: -t * 72, walkable: true };
        }
        return { zone: "wall_south", elev: null, walkable: false };
      }
      const onFord = x >= SOUTH_FORD.xMin && x <= SOUTH_FORD.xMax && y >= SOUTH_FORD.yMin && y <= SOUTH_FORD.yMax;
      if (!onFord && isInSouthWater(x, y)) {
        return { zone: "water_south", elev: -72, walkable: false };
      }
      return { zone: "lower_S1", elev: -72, walkable: true };
    }

    // 3. Mid Terrace (0 U): Arrival A -> Bridge -> Crossroads F -> Tower T
    const inWestMeadow = x >= 220 && x <= 960 && y >= 1210 - 95 * smoothstep(540, 960, x) && y <= 1650 - 155 * smoothstep(700, 960, x);
    const inEastMeadow = x >= 940 && x <= 1560 && y >= nBase && y <= sTop;
    if (inWestMeadow || inEastMeadow) {
      const onWestBridge = x >= WEST_BRIDGE.xLeft && x <= WEST_BRIDGE.xRight && y >= WEST_BRIDGE.yTop + 14 && y <= WEST_BRIDGE.yBottom - 14;
      if (!onWestBridge) {
        // Bridge railings block stepping off bridge sides
        if (x > WEST_BRIDGE.xLeft + 4 && x < WEST_BRIDGE.xRight - 4) {
          if ((y > WEST_BRIDGE.yTop - 14 && y < WEST_BRIDGE.yTop + 14) || (y > WEST_BRIDGE.yBottom - 14 && y < WEST_BRIDGE.yBottom + 14)) {
            return { zone: "bridge_rail", elev: 0, walkable: false };
          }
        }
        const bx = westBrookCenterX(y);
        if (Math.abs(x - bx) < 28) {
          return { zone: "water_brook", elev: 0, walkable: false };
        }
      }
      return { zone: "mid", elev: 0, walkable: true };
    }

    return { zone: "border", elev: null, walkable: false };
  }

  function getElevation(x, y) {
    return getZoneInfo(x, y).elev;
  }

  function isWalkable(x, y, radius = 16) {
    // Check center + cardinal perimeter samples so player cannot clip into cliff edges or water
    const probes = radius > 0
      ? [[x, y], [x - radius * 0.7, y], [x + radius * 0.7, y], [x, y - radius * 0.7], [x, y + radius * 0.7]]
      : [[x, y]];
    for (const [px, py] of probes) {
      if (!getZoneInfo(px, py).walkable) return false;
    }
    for (const p of PROPS) {
      if (!p.collide) continue;
      const cx = p.x + (p.collide.ox || 0);
      const cy = p.y + (p.collide.oy || 0);
      const dx = (x - cx) / (p.collide.rx + radius * 0.65);
      const dy = (y - cy) / (p.collide.ry + radius * 0.65);
      if (dx * dx + dy * dy < 1) return false;
    }
    return true;
  }

  function canInteractAcross(x1, y1, x2, y2) {
    const z1 = getZoneInfo(x1, y1);
    const z2 = getZoneInfo(x2, y2);
    if (z1.elev === null || z2.elev === null) return false;
    // Disallow crossing between Mid (0) and Upper (+96) or Lower (-72) across cliff/wall
    if (Math.abs(z1.elev - z2.elev) > 48) return false;
    // Also verify straight segment does not pass through cliff/wall or boulders
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.max(2, Math.ceil(dist / 16));
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const sx = x1 + (x2 - x1) * t;
      const sy = y1 + (y2 - y1) * t;
      const sz = getZoneInfo(sx, sy);
      if (sz.zone === "cliff_north" || sz.zone === "wall_south" || sz.zone === "border" || sz.zone === "void") {
        return false;
      }
      for (const p of PROPS) {
        if (!p.collide || p.type === "sign") continue;
        const cx = p.x + (p.collide.ox || 0);
        const cy = p.y + (p.collide.oy || 0);
        const dx = (sx - cx) / p.collide.rx;
        const dy = (sy - cy) / p.collide.ry;
        if (dx * dx + dy * dy < 1) return false;
      }
    }
    return true;
  }

  function isInSafeZone(x, y) {
    if (Math.hypot(x - LANDMARKS.F.x, y - LANDMARKS.F.y) <= LANDMARKS.F.radius + 24) return true;
    if (Math.hypot(x - LANDMARKS.T.x, y - LANDMARKS.T.y) <= LANDMARKS.T.radius + 16) return true;
    if (x < 960 && y >= 1120 && y <= 1650) return true;
    return false;
  }

  // Export geometry helpers immediately for Node verification when loaded in non-DOM test contexts
  global.__TERRACE_GEO__ = {
    WORLD_W, WORLD_H, LANDMARKS, PROPS, MANIFEST,
    NORTH_STAIR, SOUTH_STAIR, SOUTH_FORD, WEST_BRIDGE,
    northCliffBaseY, northCliffTopY, southWallTopY, southWallBaseY,
    getZoneInfo, getElevation, isWalkable, canInteractAcross, isInSafeZone,
  };

  if (typeof document === "undefined" || !document.getElementById("game-canvas")) {
    return;
  }

  // ---------------------------------------------------------------------------
  // Runtime State & DOM Setup
  // ---------------------------------------------------------------------------
  const stageFrame = document.getElementById("stage-frame");
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const ui = {
    veil: document.getElementById("loading-veil"),
    loadText: document.getElementById("loading-text"),
    loadFill: document.getElementById("loading-fill"),
    hud: document.getElementById("hud"),
    elev: document.getElementById("hud-elev"),
    coord: document.getElementById("hud-coord"),
    hpFill: document.getElementById("hud-hp-fill"),
    hpText: document.getElementById("hud-hp-text"),
    btnHud: document.getElementById("btn-hud-toggle"),
    cdAttack: document.getElementById("cd-attack"),
    cdDodge: document.getElementById("cd-dodge"),
  };

  const display = { cssW: VIEW_W, cssH: VIEW_H, bufW: VIEW_W, bufH: VIEW_H, dpr: 1, scale: 1 };
  const assets = {};
  let terrainCanvas = null;
  let paperPattern = null;

  const state = {
    started: false,
    hudVisible: true,
    clock: 0,
    sailAngle: 0,
    cam: { x: LANDMARKS.A.x, y: LANDMARKS.A.y },
    player: {
      x: LANDMARKS.A.x,
      y: LANDMARKS.A.y,
      vx: 0, vy: 0,
      speed: 215,
      hp: 128, maxHp: 128,
      dir: "e", facing: "se",
      moving: false, walkTime: 0,
      dest: null,
      attackCd: 0, attackAnim: 0,
      dodgeCd: 0, dodgeTimer: 0, dodgeDx: 1, dodgeDy: 0,
      invuln: 0, hurtFlash: 0,
    },
    courier: {
      x: 454, y: 1482,
      dir: "sw",
      bob: 0,
    },
    enemies: [],
    projectiles: [],
    slashes: [],
    ripples: [],
    floats: [],
    motes: [],
  };

  function spawnInitialEntities() {
    state.enemies = [
      // N1 (+96 U): 3 moss_slime + 1 dew_wisp with boulder LoS cover
      makeEnemy("moss_slime", 1184, 738, "N1", 96, "n1_0"),
      makeEnemy("moss_slime", 1310, 756, "N1", 96, "n1_1"),
      makeEnemy("moss_slime", 1272, 876, "N1", 96, "n1_2"),
      makeEnemy("dew_wisp",   1384, 718, "N1", 96, "n1_3"),
      // S1 (-72 U): 3 moss_slime + 1 dew_wisp along waterside clearing
      makeEnemy("moss_slime", 1356, 1732, "S1", -72, "s1_0"),
      makeEnemy("moss_slime", 1482, 1750, "S1", -72, "s1_1"),
      makeEnemy("moss_slime", 1410, 1848, "S1", -72, "s1_2"),
      makeEnemy("dew_wisp",   1548, 1802, "S1", -72, "s1_3"),
    ];
    state.motes = [];
    for (let i = 0; i < 48; i++) {
      state.motes.push({
        x: Math.random() * WORLD_W,
        y: Math.random() * WORLD_H,
        vx: 22 + Math.random() * 24,
        vy: -5 + Math.random() * 10,
        r: 1.5 + Math.random() * 2.2,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  function makeEnemy(type, x, y, zone, homeElev, id) {
    const isWisp = type === "dew_wisp";
    return {
      id, type, zone, homeElev,
      name: isWisp ? "露ボタル" : "苔スライム",
      x, y, homeX: x, homeY: y,
      hp: isWisp ? 92 : 74,
      maxHp: isWisp ? 92 : 74,
      atk: isWisp ? 15 : 12,
      radius: isWisp ? 19 : 21,
      hop: Math.random() * Math.PI * 2,
      hitFlash: 0,
      knockX: 0, knockY: 0,
      attackCd: 1.1 + Math.random() * 0.8,
      telegraph: 0, telegraphMax: 0.40, telegraphRadius: isWisp ? 58 : 66,
      telegraphX: x, telegraphY: y,
      dead: false, respawn: 0,
    };
  }

  // ---------------------------------------------------------------------------
  // Display Layout (16:9 Centered Frame, DPR-independent U coordinates)
  // ---------------------------------------------------------------------------
  function updateLayout() {
    const root = document.getElementById("game-root");
    const cs = getComputedStyle(root);
    const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    const padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    const availW = Math.max(320, root.clientWidth - padX);
    const availH = Math.max(200, root.clientHeight - padY);
    const s = Math.min(availW / VIEW_W, availH / VIEW_H);

    display.scale = s;
    display.cssW = Math.round(VIEW_W * s);
    display.cssH = Math.round(VIEW_H * s);
    stageFrame.style.width = `${display.cssW}px`;
    stageFrame.style.height = `${display.cssH}px`;

    const dpr = window.devicePixelRatio || 1;
    display.dpr = dpr;
    const targetW = Math.min(1920, Math.round(display.cssW * dpr));
    const targetH = Math.min(1080, Math.round(display.cssH * dpr));
    const k = Math.min(targetW / VIEW_W, targetH / VIEW_H);
    display.bufW = Math.max(640, Math.round(VIEW_W * k));
    display.bufH = Math.max(360, Math.round(VIEW_H * k));
    canvas.width = display.bufW;
    canvas.height = display.bufH;
  }

  function screenToWorld(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const rx = (clientX - rect.left) / rect.width;
    const ry = (clientY - rect.top) / rect.height;
    return {
      x: state.cam.x + (rx - 0.5) * VIEW_W,
      y: state.cam.y + (ry - 0.5) * VIEW_H,
    };
  }

  function clampCam(x, y) {
    return {
      x: clamp(x, HALF_W, WORLD_W - HALF_W),
      y: clamp(y, HALF_H, WORLD_H - HALF_H),
    };
  }

  // ---------------------------------------------------------------------------
  // Terrain Baking (Single Geometry Driving All Three Elevations + Paths + Walls)
  // ---------------------------------------------------------------------------
  function makeRng(seed) {
    let s = seed >>> 0;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  }

  function traceOrganicBlob(g, cx, cy, rx, ry, rot, lobes, rnd, wobble = 0.24) {
    const pts = [];
    for (let i = 0; i < lobes; i++) {
      const a = (i / lobes) * Math.PI * 2 + (rnd() - 0.5) * (Math.PI / lobes) * 0.45;
      const rScale = 1 + (rnd() - 0.5) * 2 * wobble;
      const lx = Math.cos(a) * rx * rScale;
      const ly = Math.sin(a) * ry * rScale;
      const cr = Math.cos(rot), sr = Math.sin(rot);
      pts.push([cx + lx * cr - ly * sr, cy + lx * sr + ly * cr]);
    }
    g.beginPath();
    const last = pts[pts.length - 1];
    g.moveTo((last[0] + pts[0][0]) * 0.5, (last[1] + pts[0][1]) * 0.5);
    for (let i = 0; i < pts.length; i++) {
      const next = pts[(i + 1) % pts.length];
      g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + next[0]) * 0.5, (pts[i][1] + next[1]) * 0.5);
    }
    g.closePath();
  }

  function drawPainterlyBlob(g, cx, cy, rx, ry, rot, lobes, rnd, fillStyle, alpha = 1, blurPx = 0) {
    g.save();
    g.globalAlpha = alpha;
    if (blurPx > 0) g.filter = `blur(${blurPx}px)`;
    g.fillStyle = fillStyle;
    traceOrganicBlob(g, cx, cy, rx, ry, rot, lobes, rnd, 0.24);
    g.fill();
    g.restore();
  }

  function strokeSmoothPath(g, pts) {
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) {
      const xc = (pts[i][0] + pts[i + 1][0]) * 0.5;
      const yc = (pts[i][1] + pts[i + 1][1]) * 0.5;
      g.quadraticCurveTo(pts[i][0], pts[i][1], xc, yc);
    }
    g.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  }

  function createPaperCanvas() {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const g = c.getContext("2d");
    g.fillStyle = "#f9f3e6";
    g.fillRect(0, 0, 256, 256);
    const rnd = makeRng(1337);
    for (let i = 0; i < 32; i++) {
      const x = rnd() * 256, y = rnd() * 256, r = 18 + rnd() * 38;
      const gr = g.createRadialGradient(x, y, 2, x, y, r);
      gr.addColorStop(0, rnd() > 0.5 ? "rgba(216,198,164,0.13)" : "rgba(182,194,170,0.09)");
      gr.addColorStop(1, "rgba(249,243,230,0)");
      g.fillStyle = gr;
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    for (let i = 0; i < 1400; i++) {
      const x = rnd() * 256, y = rnd() * 256, a = 0.025 + rnd() * 0.04;
      g.fillStyle = rnd() > 0.45 ? `rgba(98,78,56,${a})` : `rgba(255,252,244,${a * 1.4})`;
      g.fillRect(x, y, 1 + rnd() * 1.5, 1 + rnd() * 1.2);
    }
    return c;
  }

  function bakeTerrain() {
    const scale = 1.0; // 2400x2200 crisp offscreen buffer
    const c = document.createElement("canvas");
    c.width = Math.round(WORLD_W * scale);
    c.height = Math.round(WORLD_H * scale);
    const g = c.getContext("2d");
    g.scale(scale, scale);

    const rnd = makeRng(4419);

    // 1. Base gouache meadow washes (warm olive-sage midtone, cool outer blue-green edges)
    g.fillStyle = "#7f9277";
    g.fillRect(0, 0, WORLD_W, WORLD_H);

    const sunPat = assets.grassPainterlySun ? g.createPattern(assets.grassPainterlySun, "repeat") : null;
    if (sunPat) {
      sunPat.setTransform(new DOMMatrix().scale(0.5, 0.5));
      g.save();
      g.globalAlpha = 0.58;
      g.fillStyle = sunPat;
      g.fillRect(0, 0, WORLD_W, WORLD_H);
      g.restore();
    }

    // Cool shaded forest perimeters & lower-terrace moisture wash
    const shadePat = assets.grassPainterlyShade ? g.createPattern(assets.grassPainterlyShade, "repeat") : null;
    if (shadePat) {
      shadePat.setTransform(new DOMMatrix().scale(0.55, 0.55));
      g.save();
      g.globalAlpha = 0.46;
      g.fillStyle = shadePat;
      // Outer margin + Lower terrace cool water-side meadow
      g.fillRect(0, 0, WORLD_W, 560);
      g.fillRect(0, 1490, WORLD_W, WORLD_H - 1490);
      g.fillRect(0, 0, 260, WORLD_H);
      g.fillRect(1720, 0, WORLD_W - 1720, WORLD_H);
      g.restore();
    }

    // Sunlit warm upland grass on N1 (+96 U) and Mid plaza F -> T
    drawPainterlyBlob(g, 1260, 780, 340, 210, -0.05, 10, rnd, "#b9bc82", 0.55, 22);
    drawPainterlyBlob(g, 950, 1340, 290, 190, 0.08, 10, rnd, "#b6bc84", 0.62, 20);
    drawPainterlyBlob(g, 1340, 1340, 250, 150, -0.1, 10, rnd, "#aab27b", 0.58, 20);
    drawPainterlyBlob(g, 440, 1500, 260, 150, -0.12, 10, rnd, "#aab27b", 0.58, 20);

    // Lower terrace (-72 U) cool blue-green reflection tint
    drawPainterlyBlob(g, 1420, 1780, 360, 210, 0.04, 10, rnd, "#688987", 0.42, 22);

    // 2. Roads & Safe Plazas (warm ecru dirt path 88 U center + 144..192 U shoulders)
    const roadMask = document.createElement("canvas");
    roadMask.width = WORLD_W; roadMask.height = WORLD_H;
    const rmg = roadMask.getContext("2d");
    rmg.fillStyle = "#ffffff";
    rmg.lineCap = "round";
    rmg.lineJoin = "round";

    // Main A -> F -> T -> North Stair -> N1 -> N2, and F -> South Stair -> Ford -> S1 -> S2
    const paths = [
      [[[320, 1530], [400, 1510], [675, 1430], [950, 1350], [1100, 1270], [1380, 1370]], 116],
      [[[950, 1350], [1070, 1210], [1095, 1120], [1100, 960], [1250, 790], [1460, 750], [1640, 760]], 104],
      [[[950, 1350], [1045, 1445], [1065, 1580], [1085, 1730], [1210, 1750], [1430, 1780], [1740, 1790]], 108],
    ];
    for (const [pts, w] of paths) {
      rmg.lineWidth = w;
      strokeSmoothPath(rmg, pts);
      rmg.stroke();
    }
    // Safe Plaza F (diameter 320 U) + T apron + N1/S1 combat clearings
    drawPainterlyBlob(rmg, LANDMARKS.F.x, LANDMARKS.F.y, 168, 144, 0.05, 12, rnd, "#ffffff", 1, 0);
    drawPainterlyBlob(rmg, 1380, 1376, 125, 86, -0.06, 10, rnd, "#ffffff", 1, 0);
    drawPainterlyBlob(rmg, LANDMARKS.N1.x, LANDMARKS.N1.y, 215, 148, 0.04, 12, rnd, "#ffffff", 1, 0);
    drawPainterlyBlob(rmg, LANDMARKS.S1.x, LANDMARKS.S1.y, 224, 145, -0.04, 12, rnd, "#ffffff", 1, 0);

    const roadPaint = document.createElement("canvas");
    roadPaint.width = WORLD_W; roadPaint.height = WORLD_H;
    const rpg = roadPaint.getContext("2d");
    rpg.drawImage(roadMask, 0, 0);
    rpg.globalCompositeOperation = "source-in";
    rpg.fillStyle = "#d9c7a0";
    rpg.fillRect(0, 0, WORLD_W, WORLD_H);
    if (assets.dirt) {
      const dPat = rpg.createPattern(assets.dirt, "repeat");
      dPat.setTransform(new DOMMatrix().scale(0.52, 0.52));
      rpg.globalCompositeOperation = "source-atop";
      rpg.globalAlpha = 0.65;
      rpg.fillStyle = dPat;
      rpg.fillRect(0, 0, WORLD_W, WORLD_H);
    }
    // Soft soil halo along paths
    g.save();
    g.globalAlpha = 0.42;
    g.filter = "blur(8px)";
    g.drawImage(roadPaint, 0, 0);
    g.restore();
    g.drawImage(roadPaint, 0, 0);

    // Subtle inlaid F plaza ring motif (hand-painted stone compass edge)
    g.save();
    g.strokeStyle = "rgba(116, 102, 82, 0.34)";
    g.lineWidth = 3;
    g.setLineDash([16, 10]);
    g.beginPath();
    g.ellipse(LANDMARKS.F.x, LANDMARKS.F.y, 152, 122, 0, 0, Math.PI * 2);
    g.stroke();
    g.restore();

    // 3. West Brook & South Water Channel (textured with Muse water)
    const waterMask = document.createElement("canvas");
    waterMask.width = WORLD_W; waterMask.height = WORLD_H;
    const wmg = waterMask.getContext("2d");
    wmg.fillStyle = "#ffffff";
    wmg.lineCap = "round";
    // West thin brook
    wmg.beginPath();
    for (let y = 1140; y <= 1740; y += 16) {
      const x = westBrookCenterX(y) - 24;
      if (y === 1140) wmg.moveTo(x, y); else wmg.lineTo(x, y);
    }
    for (let y = 1740; y >= 1140; y -= 16) {
      wmg.lineTo(westBrookCenterX(y) + 24, y);
    }
    wmg.closePath();
    wmg.fill();
    // South cove + channel
    wmg.beginPath();
    wmg.roundRect(1148, 1506, 114, 92, 24);
    wmg.fill();
    wmg.lineWidth = 54;
    wmg.strokeStyle = "#ffffff";
    wmg.beginPath();
    wmg.moveTo(1196, 1570);
    for (let y = 1580; y <= 1930; y += 18) {
      wmg.lineTo(southStreamCenterX(y), Math.min(1945, y));
    }
    wmg.lineTo(1860, 1954);
    wmg.stroke();

    const waterPaint = document.createElement("canvas");
    waterPaint.width = WORLD_W; waterPaint.height = WORLD_H;
    const wpg = waterPaint.getContext("2d");
    wpg.drawImage(waterMask, 0, 0);
    wpg.globalCompositeOperation = "source-in";
    wpg.fillStyle = "#4d858c";
    wpg.fillRect(0, 0, WORLD_W, WORLD_H);
    if (assets.water) {
      const wPat = wpg.createPattern(assets.water, "repeat");
      wPat.setTransform(new DOMMatrix().scale(0.55, 0.55));
      wpg.globalCompositeOperation = "source-atop";
      wpg.globalAlpha = 0.78;
      wpg.fillStyle = wPat;
      wpg.fillRect(0, 0, WORLD_W, WORLD_H);
    }
    // Wet stone shore border
    g.save();
    g.globalAlpha = 0.45;
    g.filter = "blur(6px)";
    g.drawImage(waterMask, 0, 0);
    g.restore();
    g.drawImage(waterPaint, 0, 0);

    // 4. North 96 U Cliff Wall + Stone Stairs (base shadow -> front face -> coping lip)
    drawNorthCliffAndStair(g);

    // 5. South 72 U Stone Retaining Wall + Stone Stairs + Ford
    drawSouthWallStairAndFord(g);

    // 6. Prop contact shadows
    for (const p of PROPS) {
      drawContactShadow(g, p.x + 10, p.y + 4, (p.h || 70) * 0.34, (p.h || 70) * 0.11, 0.24);
    }

    // 7. Subtle watercolor tooth
    const paperPat = g.createPattern(createPaperCanvas(), "repeat");
    if (paperPat) {
      g.save();
      g.globalCompositeOperation = "multiply";
      g.globalAlpha = 0.11;
      paperPat.setTransform(new DOMMatrix().scale(1.6, 1.6));
      g.fillStyle = paperPat;
      g.fillRect(0, 0, WORLD_W, WORLD_H);
      g.restore();
    }

    return c;
  }

  function drawContactShadow(g, x, y, rx, ry, alpha) {
    g.save();
    const gr = g.createRadialGradient(x, y, 2, x, y, rx);
    gr.addColorStop(0, `rgba(42, 54, 78, ${alpha})`);
    gr.addColorStop(1, "rgba(42, 54, 78, 0)");
    g.translate(x, y);
    g.scale(1, ry / Math.max(1, rx));
    g.fillStyle = gr;
    g.beginPath();
    g.arc(0, 0, rx, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  function drawNorthCliffAndStair(g) {
    const xStart = 840, xEnd = 1700, step = 12;

    // Root shadow along cliff base (根元の影)
    g.save();
    g.fillStyle = "rgba(42, 52, 74, 0.36)";
    g.beginPath();
    for (let x = xStart; x <= xEnd; x += step) {
      const yb = northCliffBaseY(x);
      if (x === xStart) g.moveTo(x, yb - 4); else g.lineTo(x, yb - 4);
    }
    for (let x = xEnd; x >= xStart; x -= step) {
      g.lineTo(x, northCliffBaseY(x) + 22);
    }
    g.closePath();
    g.filter = "blur(5px)";
    g.fill();
    g.restore();

    // 96 U Ochre cliff face clipped to [cliffTopY .. cliffBaseY]
    g.save();
    g.beginPath();
    for (let x = xStart; x <= xEnd; x += step) {
      const yt = northCliffTopY(x);
      if (x === xStart) g.moveTo(x, yt); else g.lineTo(x, yt);
    }
    for (let x = xEnd; x >= xStart; x -= step) {
      g.lineTo(x, northCliffBaseY(x));
    }
    g.closePath();
    g.clip();

    const grad = g.createLinearGradient(0, 1000, 0, 1140);
    grad.addColorStop(0, "#b99a69");
    grad.addColorStop(0.5, "#9c7c52");
    grad.addColorStop(1, "#6f5940");
    g.fillStyle = grad;
    g.fillRect(xStart, 980, xEnd - xStart, 180);

    if (assets.cliffSeamless) {
      const cPat = g.createPattern(assets.cliffSeamless, "repeat");
      cPat.setTransform(new DOMMatrix().scale(0.32, 0.32));
      g.globalAlpha = 0.75;
      g.fillStyle = cPat;
      g.fillRect(xStart, 980, xEnd - xStart, 180);
    }
    // Ochre vertical strata lines
    g.globalAlpha = 0.32;
    g.strokeStyle = "#4d3c2b";
    g.lineWidth = 2;
    for (let x = xStart + 24; x < xEnd; x += 44) {
      const yt = northCliffTopY(x), yb = northCliffBaseY(x);
      g.beginPath();
      g.moveTo(x, yt + 8);
      g.lineTo(x + ((x % 88 === 0) ? 7 : -6), yb - 6);
      g.stroke();
    }
    g.restore();

    // Coping rim (天端)
    g.save();
    g.strokeStyle = "#dfc696";
    g.lineWidth = 7;
    g.lineCap = "round";
    g.beginPath();
    for (let x = xStart; x <= xEnd; x += step) {
      const yt = northCliffTopY(x);
      if (x === xStart) g.moveTo(x, yt); else g.lineTo(x, yt);
    }
    g.stroke();
    g.strokeStyle = "#5b4835";
    g.lineWidth = 2;
    g.stroke();
    g.restore();

    // North Stone Staircase (180 U wide >= 160 U) carving visibly up the cliff
    const sx0 = NORTH_STAIR.xMin, sx1 = NORTH_STAIR.xMax;
    const yt0 = northCliffTopY(sx0), yb0 = northCliffBaseY(sx0);
    const yt1 = northCliffTopY(sx1), yb1 = northCliffBaseY(sx1);
    const stepsCount = 7;
    g.save();
    for (let i = 0; i < stepsCount; i++) {
      const t0 = i / stepsCount;
      const t1 = (i + 1) / stepsCount;
      const yL0 = yt0 + (yb0 - yt0) * t0;
      const yR0 = yt1 + (yb1 - yt1) * t0;
      const yL1 = yt0 + (yb0 - yt0) * t1;
      const yR1 = yt1 + (yb1 - yt1) * t1;
      g.fillStyle = i % 2 === 0 ? "#cfc4ae" : "#c2b69e";
      g.beginPath();
      g.moveTo(sx0 + 6, yL0);
      g.lineTo(sx1 - 6, yR0);
      g.lineTo(sx1 - 6, yR1);
      g.lineTo(sx0 + 6, yL1);
      g.closePath();
      g.fill();
      g.strokeStyle = "#56493b";
      g.lineWidth = 1.6;
      g.stroke();
      // Step riser shadow
      g.fillStyle = "rgba(52, 42, 34, 0.24)";
      g.beginPath();
      g.moveTo(sx0 + 6, yL1 - 4);
      g.lineTo(sx1 - 6, yR1 - 4);
      g.lineTo(sx1 - 6, yR1);
      g.lineTo(sx0 + 6, yL1);
      g.closePath();
      g.fill();
    }
    // Stair stone side curbs
    g.fillStyle = "#968a76";
    g.strokeStyle = "#473b2f";
    g.lineWidth = 1.6;
    g.fillRect(sx0 - 4, Math.min(yt0, yt1), 12, yb0 - yt0 + 6);
    g.strokeRect(sx0 - 4, Math.min(yt0, yt1), 12, yb0 - yt0 + 6);
    g.fillRect(sx1 - 8, Math.min(yt0, yt1), 12, yb1 - yt1 + 6);
    g.strokeRect(sx1 - 8, Math.min(yt0, yt1), 12, yb1 - yt1 + 6);
    g.restore();
  }

  function drawSouthWallStairAndFord(g) {
    const xStart = 960, xEnd = 1800, step = 12;

    // 72 U stone retaining wall face
    g.save();
    g.beginPath();
    for (let x = xStart; x <= xEnd; x += step) {
      const yt = southWallTopY(x);
      if (x === xStart) g.moveTo(x, yt); else g.lineTo(x, yt);
    }
    for (let x = xEnd; x >= xStart; x -= step) {
      g.lineTo(x, southWallBaseY(x));
    }
    g.closePath();
    g.clip();

    g.fillStyle = "#7a7669";
    g.fillRect(xStart, 1470, xEnd - xStart, 120);
    const wallImg = assets.stoneWall || assets.stoneWallMoss;
    if (wallImg) {
      const wPat = g.createPattern(wallImg, "repeat");
      wPat.setTransform(new DOMMatrix().scale(0.28, 0.28));
      g.globalAlpha = 0.88;
      g.fillStyle = wPat;
      g.fillRect(xStart, 1470, xEnd - xStart, 120);
    }
    // Lower moisture band near water level
    const wetGrad = g.createLinearGradient(0, 1520, 0, 1575);
    wetGrad.addColorStop(0, "rgba(38, 62, 68, 0)");
    wetGrad.addColorStop(1, "rgba(32, 54, 60, 0.45)");
    g.fillStyle = wetGrad;
    g.fillRect(xStart, 1520, xEnd - xStart, 60);
    g.restore();

    // Wall coping top & base contact shadow
    g.save();
    g.strokeStyle = "#cbc1ad";
    g.lineWidth = 6;
    g.beginPath();
    for (let x = xStart; x <= xEnd; x += step) {
      const yt = southWallTopY(x);
      if (x === xStart) g.moveTo(x, yt); else g.lineTo(x, yt);
    }
    g.stroke();
    g.strokeStyle = "#483d33";
    g.lineWidth = 1.8;
    g.stroke();
    g.restore();

    // South Stone Stair (168 U wide >= 160 U)
    const sx0 = SOUTH_STAIR.xMin, sx1 = SOUTH_STAIR.xMax;
    const yt0 = southWallTopY(sx0), yb0 = southWallBaseY(sx0);
    const yt1 = southWallTopY(sx1), yb1 = southWallBaseY(sx1);
    const stepsCount = 6;
    g.save();
    for (let i = 0; i < stepsCount; i++) {
      const t0 = i / stepsCount, t1 = (i + 1) / stepsCount;
      const yL0 = yt0 + (yb0 - yt0) * t0, yR0 = yt1 + (yb1 - yt1) * t0;
      const yL1 = yt0 + (yb0 - yt0) * t1, yR1 = yt1 + (yb1 - yt1) * t1;
      g.fillStyle = i % 2 === 0 ? "#c7bea9" : "#b9b09a";
      g.beginPath();
      g.moveTo(sx0 + 6, yL0); g.lineTo(sx1 - 6, yR0);
      g.lineTo(sx1 - 6, yR1); g.lineTo(sx0 + 6, yL1);
      g.closePath();
      g.fill();
      g.strokeStyle = "#4e4338";
      g.lineWidth = 1.5;
      g.stroke();
    }
    g.fillStyle = "#8a8272";
    g.strokeStyle = "#43382e";
    g.lineWidth = 1.6;
    g.fillRect(sx0 - 4, Math.min(yt0, yt1), 12, yb0 - yt0 + 4);
    g.strokeRect(sx0 - 4, Math.min(yt0, yt1), 12, yb0 - yt0 + 4);
    g.fillRect(sx1 - 8, Math.min(yt0, yt1), 12, yb1 - yt1 + 4);
    g.strokeRect(sx1 - 8, Math.min(yt0, yt1), 12, yb1 - yt1 + 4);
    g.restore();

    // Wooden downspout flume (樋) overhanging retaining wall at x = 1200 into boat cove
    g.save();
    g.fillStyle = "#7c5838";
    g.strokeStyle = "#3c2a1b";
    g.lineWidth = 1.8;
    g.beginPath();
    g.roundRect(1192, 1478, 22, 34, 3);
    g.fill();
    g.stroke();
    g.fillStyle = "#92c4cc";
    g.fillRect(1197, 1482, 12, 26);
    g.restore();

    // Wide flat-stone / timber ford across south stream into S1
    g.save();
    g.fillStyle = "#b59a74";
    g.strokeStyle = "#4a3827";
    g.lineWidth = 1.8;
    for (let y = SOUTH_FORD.yMin + 8; y <= SOUTH_FORD.yMax - 12; y += 18) {
      g.beginPath();
      g.roundRect(SOUTH_FORD.xMin + 4, y, SOUTH_FORD.xMax - SOUTH_FORD.xMin - 8, 14, 3);
      g.fill();
      g.stroke();
    }
    g.restore();
  }

  // ---------------------------------------------------------------------------
  // Combat, Player, and Enemy Update
  // ---------------------------------------------------------------------------
  const keys = new Set();
  let holdAttackKey = false;

  function triggerAttack() {
    const p = state.player;
    if (p.attackCd > 0) return;
    p.attackCd = 0.34;
    p.attackAnim = 1.0;

    const dirVec = dirToVector(p.facing);
    const baseAngle = Math.atan2(dirVec.y, dirVec.x);
    state.slashes.push({ x: p.x, y: p.y - 24, angle: baseAngle, t: 0, maxT: 0.22 });

    const pElev = getElevation(p.x, p.y);
    for (const e of state.enemies) {
      if (e.dead) continue;
      if (pElev === null || Math.abs(pElev - e.homeElev) > 48) continue;
      if (!canInteractAcross(p.x, p.y, e.x, e.y)) continue;
      const d = Math.hypot(e.x - p.x, e.y - p.y);
      if (d <= 78 + e.radius) {
        const dmg = 22;
        e.hp = Math.max(0, e.hp - dmg);
        e.hitFlash = 0.16;
        const nx = (e.x - p.x) / Math.max(1, d);
        const ny = (e.y - p.y) / Math.max(1, d);
        e.knockX = nx * 160;
        e.knockY = ny * 160;
        state.floats.push({ x: e.x, y: e.y - 44, text: `-${dmg}`, color: "#c85c38", life: 0.7 });
        if (e.hp <= 0) {
          e.dead = true;
          e.respawn = 10;
          e.telegraph = 0;
        }
      }
    }
  }

  function triggerDodge() {
    const p = state.player;
    if (p.dodgeCd > 0 || p.dodgeTimer > 0) return;
    let dx = (keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0) - (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0);
    let dy = (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0) - (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0);
    if (dx === 0 && dy === 0) {
      const v = dirToVector(p.facing);
      dx = v.x; dy = v.y;
    }
    const len = Math.hypot(dx, dy) || 1;
    p.dodgeDx = dx / len;
    p.dodgeDy = dy / len;
    p.dodgeTimer = 0.20;
    p.dodgeCd = 0.85;
    p.invuln = Math.max(p.invuln, 0.26);
    p.dest = null;
  }

  function dirToVector(facing) {
    const map = {
      e: { x: 1, y: 0 }, w: { x: -1, y: 0 }, n: { x: 0, y: -1 }, s: { x: 0, y: 1 },
      ne: { x: 0.707, y: -0.707 }, nw: { x: -0.707, y: -0.707 },
      se: { x: 0.707, y: 0.707 }, sw: { x: -0.707, y: 0.707 },
    };
    return map[facing] || { x: 1, y: 0 };
  }

  function vectorToFacing(dx, dy) {
    const a = Math.atan2(dy, dx);
    const oct = Math.round((a / Math.PI) * 4);
    const names = { 0: "e", 1: "se", 2: "s", 3: "sw", 4: "w", "-4": "w", "-3": "nw", "-2": "n", "-1": "ne" };
    return names[oct] || "se";
  }

  function update(dt) {
    state.clock += dt;
    state.sailAngle += dt * 0.72;

    const p = state.player;
    p.attackCd = Math.max(0, p.attackCd - dt);
    p.attackAnim = Math.max(0, p.attackAnim - dt * 4.5);
    p.dodgeCd = Math.max(0, p.dodgeCd - dt);
    p.invuln = Math.max(0, p.invuln - dt);
    p.hurtFlash = Math.max(0, p.hurtFlash - dt);

    if (holdAttackKey && p.attackCd <= 0) {
      triggerAttack();
    }

    // Movement (WASD / Arrows / Click-to-move)
    let mx = (keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0) - (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0);
    let my = (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0) - (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0);
    if (mx !== 0 || my !== 0) {
      p.dest = null;
      const len = Math.hypot(mx, my);
      mx /= len; my /= len;
    } else if (p.dest) {
      const dx = p.dest.x - p.x;
      const dy = p.dest.y - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= 8) {
        p.dest = null;
      } else {
        mx = dx / dist;
        my = dy / dist;
      }
    }

    if (p.dodgeTimer > 0) {
      p.dodgeTimer -= dt;
      mx = p.dodgeDx;
      my = p.dodgeDy;
    }

    const spd = p.dodgeTimer > 0 ? p.speed * 2.3 : p.speed;
    p.moving = Math.abs(mx) > 0.01 || Math.abs(my) > 0.01;
    if (p.moving) {
      p.walkTime += dt * 4.2;
      p.facing = vectorToFacing(mx, my);
      p.dir = Math.abs(mx) >= Math.abs(my) ? (mx > 0 ? "e" : "w") : (my > 0 ? "s" : "n");
      const nx = p.x + mx * spd * dt;
      const ny = p.y + my * spd * dt;
      let moved = false;
      if (isWalkable(nx, p.y, 16)) { p.x = nx; moved = true; }
      if (isWalkable(p.x, ny, 16)) { p.y = ny; moved = true; }
      if (!moved && p.dest) p.dest = null;
    }

    // Smooth camera follow clamped inside WORLD
    const targetCam = clampCam(p.x, p.y);
    const camLerp = 1 - Math.exp(-8.5 * dt);
    state.cam.x += (targetCam.x - state.cam.x) * camLerp;
    state.cam.y += (targetCam.y - state.cam.y) * camLerp;

    // Courier idle bob at A
    state.courier.bob += dt * 2.4;

    // Enemies (elevation-locked, F and T safe zones respected, 0R-A circular telegraph)
    const pElev = getElevation(p.x, p.y);
    const playerSafe = isInSafeZone(p.x, p.y);
    for (const e of state.enemies) {
      if (e.dead) {
        e.respawn -= dt;
        if (e.respawn <= 0) {
          e.dead = false; e.hp = e.maxHp;
          e.x = e.homeX; e.y = e.homeY;
          e.telegraph = 0; e.knockX = 0; e.knockY = 0;
        }
        continue;
      }
      e.hop += dt * (e.type === "dew_wisp" ? 3.2 : 4.2);
      e.hitFlash = Math.max(0, e.hitFlash - dt);
      e.attackCd = Math.max(0, e.attackCd - dt);
      e.knockX *= Math.pow(0.001, dt);
      e.knockY *= Math.pow(0.001, dt);

      const kx = e.x + e.knockX * dt;
      const ky = e.y + e.knockY * dt;
      if (isWalkable(kx, e.y, 14) && Math.abs((getElevation(kx, e.y) ?? 999) - e.homeElev) < 12) e.x = kx;
      if (isWalkable(e.x, ky, 14) && Math.abs((getElevation(e.x, ky) ?? 999) - e.homeElev) < 12) e.y = ky;

      const d = Math.hypot(p.x - e.x, p.y - e.y);
      const sameTerrace = pElev !== null && Math.abs(pElev - e.homeElev) <= 48;
      const canAggro = !playerSafe && sameTerrace && canInteractAcross(e.x, e.y, p.x, p.y);

      if (e.telegraph > 0) {
        e.telegraph -= dt;
        if (e.telegraph <= 0) {
          const hitDist = Math.hypot(p.x - e.telegraphX, p.y - e.telegraphY);
          if (hitDist <= e.telegraphRadius && sameTerrace && p.invuln <= 0) {
            p.hp = Math.max(1, p.hp - e.atk);
            p.hurtFlash = 0.2;
            p.invuln = 0.45;
            state.floats.push({ x: p.x, y: p.y - 52, text: `-${e.atk}`, color: "#b83b2a", life: 0.7 });
          }
        }
      } else if (canAggro && e.type === "dew_wisp" && d <= 260 && e.attackCd <= 0) {
        e.attackCd = 2.1;
        const a = Math.atan2(p.y - e.y, p.x - e.x);
        state.projectiles.push({
          x: e.x, y: e.y - 22,
          vx: Math.cos(a) * 230, vy: Math.sin(a) * 230,
          dmg: e.atk, life: 1.5, elev: e.homeElev,
        });
      } else if (canAggro && e.type !== "dew_wisp" && d <= 52 && e.attackCd <= 0) {
        e.telegraphMax = 0.42;
        e.telegraph = 0.42;
        e.telegraphX = e.x;
        e.telegraphY = e.y;
        e.attackCd = 1.65;
      } else if (canAggro && d < 260 && d > 44) {
        const spdE = e.type === "dew_wisp" ? 48 : 62;
        const nx = e.x + ((p.x - e.x) / d) * spdE * dt;
        const ny = e.y + ((p.y - e.y) / d) * spdE * dt;
        // Never chase into safe zone or off home terrace
        if (!isInSafeZone(nx, e.y) && isWalkable(nx, e.y, 14) && Math.abs((getElevation(nx, e.y) ?? 999) - e.homeElev) < 12) {
          e.x = nx;
        }
        if (!isInSafeZone(e.x, ny) && isWalkable(e.x, ny, 14) && Math.abs((getElevation(e.x, ny) ?? 999) - e.homeElev) < 12) {
          e.y = ny;
        }
      }
    }

    // Wisp projectiles blocked by boulders / cliff walls / elevation difference
    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const pr = state.projectiles[i];
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.life -= dt;
      const z = getZoneInfo(pr.x, pr.y);
      let blocked = z.zone === "cliff_north" || z.zone === "wall_south" || z.zone === "void";
      if (!blocked) {
        for (const prop of PROPS) {
          if (!prop.collide || prop.type === "sign") continue;
          const cx = prop.x + (prop.collide.ox || 0);
          const cy = prop.y + (prop.collide.oy || 0);
          const dx = (pr.x - cx) / prop.collide.rx;
          const dy = (pr.y + 18 - cy) / prop.collide.ry;
          if (dx * dx + dy * dy < 1) { blocked = true; break; }
        }
      }
      if (blocked || pr.life <= 0) {
        state.projectiles.splice(i, 1);
        continue;
      }
      if (pElev !== null && Math.abs(pElev - pr.elev) <= 48 && Math.hypot(p.x - pr.x, (p.y - 22) - pr.y) < 22 && p.invuln <= 0) {
        p.hp = Math.max(1, p.hp - pr.dmg);
        p.hurtFlash = 0.2;
        p.invuln = 0.45;
        state.floats.push({ x: p.x, y: p.y - 52, text: `-${pr.dmg}`, color: "#b83b2a", life: 0.7 });
        state.projectiles.splice(i, 1);
      }
    }

    // Visual effects
    for (let i = state.slashes.length - 1; i >= 0; i--) {
      state.slashes[i].t += dt;
      if (state.slashes[i].t >= state.slashes[i].maxT) state.slashes.splice(i, 1);
    }
    for (let i = state.floats.length - 1; i >= 0; i--) {
      state.floats[i].y -= 32 * dt;
      state.floats[i].life -= dt;
      if (state.floats[i].life <= 0) state.floats.splice(i, 1);
    }
    if (Math.random() < 0.08) {
      state.ripples.push({ x: LANDMARKS.BOAT_PROW.x + (Math.random() - 0.5) * 26, y: LANDMARKS.BOAT_PROW.y + 10, r: 4, maxR: 26, life: 1.2, maxLife: 1.2 });
    }
    for (let i = state.ripples.length - 1; i >= 0; i--) {
      const r = state.ripples[i];
      r.life -= dt;
      r.r = r.maxR * (1 - r.life / r.maxLife);
      if (r.life <= 0) state.ripples.splice(i, 1);
    }
    for (const m of state.motes) {
      m.x += m.vx * dt;
      m.y += (m.vy + Math.sin(state.clock * 1.8 + m.phase) * 10) * dt;
      if (m.x > WORLD_W) m.x -= WORLD_W;
      if (m.y < 0) m.y += WORLD_H;
      if (m.y > WORLD_H) m.y -= WORLD_H;
    }

    syncHud();
  }

  function syncHud() {
    const p = state.player;
    const z = getZoneInfo(p.x, p.y);
    const elevVal = Math.round(z.elev ?? 0);
    ui.elev.classList.remove("up", "down");
    if (elevVal >= 60) {
      ui.elev.textContent = `上段 +${elevVal}U`;
      ui.elev.classList.add("up");
    } else if (elevVal <= -40) {
      ui.elev.textContent = `下段 ${elevVal}U`;
      ui.elev.classList.add("down");
    } else if (z.zone.startsWith("stair")) {
      ui.elev.textContent = `石段 ${elevVal >= 0 ? "+" : ""}${elevVal}U`;
    } else {
      ui.elev.textContent = "中段 0U";
    }
    ui.coord.textContent = `(${Math.round(p.x)}, ${Math.round(p.y)})`;
    ui.hpFill.style.width = `${Math.max(0, (p.hp / p.maxHp) * 100)}%`;
    ui.hpText.textContent = `${Math.ceil(p.hp)}/${p.maxHp}`;
    ui.cdAttack.textContent = p.attackCd > 0.04 ? `${p.attackCd.toFixed(1)}s` : "";
    ui.cdDodge.textContent = p.dodgeCd > 0.04 ? `${p.dodgeCd.toFixed(1)}s` : "";
  }

  // ---------------------------------------------------------------------------
  // Rendering (Canvas 2D Hand-Painted Landmarks + Muse Sprites + Y-Sorted Depth)
  // ---------------------------------------------------------------------------
  function draw() {
    ctx.save();
    ctx.setTransform(display.bufW / VIEW_W, 0, 0, display.bufH / VIEW_H, 0, 0);
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);

    const camLeft = state.cam.x - HALF_W;
    const camTop = state.cam.y - HALF_H;

    ctx.save();
    ctx.translate(-camLeft, -camTop);

    // 1. Baked terrain slice
    ctx.drawImage(terrainCanvas, camLeft, camTop, VIEW_W, VIEW_H, camLeft, camTop, VIEW_W, VIEW_H);

    // 2. Animated water flume splash, ripples, and west footbridge deck
    drawAnimatedWaterDetails();
    drawWestBridgeDeck();

    // 3. Y-sorted Props, Placeholders, Courier, Enemies, and Player
    const drawList = [];
    PROPS.forEach((p, idx) => drawList.push({ y: p.y, id: idx, fn: () => drawProp(p) }));
    drawList.push({ y: LANDMARKS.WIND_BANNER.y, id: 5001, fn: drawWindBanner });
    drawList.push({ y: LANDMARKS.BOAT_PROW.y, id: 5002, fn: drawBoatProw });
    drawList.push({ y: 1618, id: 5003, fn: drawDeliveryCartA });
    drawList.push({ y: 1368, id: 5004, fn: drawCargoSacksT });
    drawList.push({ y: WEST_BRIDGE.yTop + 26, id: 5101, fn: () => drawWestBridgeRail(WEST_BRIDGE.yTop + 18, false) });
    drawList.push({ y: WEST_BRIDGE.yBottom - 2, id: 5102, fn: () => drawWestBridgeRail(WEST_BRIDGE.yBottom - 6, true) });
    drawList.push({ y: state.courier.y, id: 6000, fn: drawCourier });
    state.enemies.forEach((e, idx) => {
      if (!e.dead) drawList.push({ y: e.y, id: 7000 + idx, fn: () => drawEnemy(e) });
    });
    drawList.push({ y: state.player.y, id: 8000, fn: drawPlayer });

    drawList.sort((a, b) => (a.y !== b.y ? a.y - b.y : a.id - b.id));
    for (const item of drawList) item.fn();

    // 4. Projectiles, Slashes, Floating Damage, Wind Motes
    for (const pr of state.projectiles) {
      ctx.save();
      const gr = ctx.createRadialGradient(pr.x, pr.y, 1, pr.x, pr.y, 13);
      gr.addColorStop(0, "#e8fbff");
      gr.addColorStop(0.55, "rgba(104, 198, 224, 0.78)");
      gr.addColorStop(1, "rgba(104, 198, 224, 0)");
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.arc(pr.x, pr.y, 13, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    for (const s of state.slashes) {
      const p = s.t / s.maxT;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);
      ctx.strokeStyle = `rgba(255, 246, 214, ${(1 - p) * 0.9})`;
      ctx.lineWidth = 6 * (1 - p * 0.4);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(0, 0, 48 + p * 18, -0.75, 0.75);
      ctx.stroke();
      ctx.restore();
    }

    for (const f of state.floats) {
      ctx.save();
      ctx.globalAlpha = clamp(f.life / 0.7, 0, 1);
      ctx.font = "bold 15px sans-serif";
      ctx.textAlign = "center";
      ctx.strokeStyle = "#fffaf0";
      ctx.lineWidth = 3;
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }

    for (const m of state.motes) {
      ctx.fillStyle = "rgba(255, 250, 232, 0.45)";
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore(); // world space

    // 5. Screen-space warm sunlight + paper unification + vignette
    const beam = ctx.createLinearGradient(0, 0, VIEW_W * 0.6, VIEW_H * 0.7);
    beam.addColorStop(0, "rgba(255, 244, 206, 0.10)");
    beam.addColorStop(1, "rgba(255, 244, 206, 0)");
    ctx.fillStyle = beam;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    if (paperPattern) {
      ctx.save();
      ctx.globalCompositeOperation = "multiply";
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = paperPattern;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.restore();
    }

    const vig = ctx.createRadialGradient(HALF_W, VIEW_H * 0.48, VIEW_H * 0.36, HALF_W, HALF_H, VIEW_W * 0.68);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(52, 42, 32, 0.18)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    ctx.restore();
  }

  function drawAnimatedWaterDetails() {
    // Downspout falling water stream at (1203, 1506..1554)
    ctx.save();
    const t = state.clock * 8;
    ctx.strokeStyle = "rgba(226, 246, 250, 0.75)";
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      const off = ((t + i * 1.4) % 4) / 4;
      const y0 = 1504 + off * 42;
      ctx.beginPath();
      ctx.moveTo(1198 + i * 4, y0);
      ctx.lineTo(1197 + i * 4, Math.min(1552, y0 + 14));
      ctx.stroke();
    }
    // Foam ring where flume hits water cove
    const splashR = 10 + Math.sin(state.clock * 5) * 3;
    ctx.strokeStyle = "rgba(240, 252, 255, 0.65)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(1203, 1554, splashR, splashR * 0.45, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Boat ripples
    for (const r of state.ripples) {
      ctx.strokeStyle = `rgba(232, 248, 252, ${(r.life / r.maxLife) * 0.55})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.r, r.r * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawWestBridgeDeck() {
    const img = assets.bridgeFloor;
    const w = WEST_BRIDGE.xRight - WEST_BRIDGE.xLeft;
    const h = WEST_BRIDGE.yBottom - WEST_BRIDGE.yTop;
    if (img) {
      ctx.drawImage(img, WEST_BRIDGE.xLeft, WEST_BRIDGE.yTop, w, h);
    } else {
      ctx.fillStyle = "#9b8162";
      ctx.fillRect(WEST_BRIDGE.xLeft, WEST_BRIDGE.yTop, w, h);
    }
  }

  function drawWestBridgeRail(y, isFront) {
    const img = isFront ? assets.bridgeFrontRail : assets.bridgeBackRail;
    const w = WEST_BRIDGE.xRight - WEST_BRIDGE.xLeft;
    if (img) {
      const h = 38;
      ctx.drawImage(img, WEST_BRIDGE.xLeft, y - h + 8, w, h);
    }
  }

  // Canvas hand-drawn placeholder: North Wind Banner (1090, 1140) — split pennant fluttering downwind
  function drawWindBanner() {
    const { x, y } = LANDMARKS.WIND_BANNER;
    const sway1 = Math.sin(state.clock * 4.2) * 8;
    const sway2 = Math.cos(state.clock * 5.6) * 11;
    ctx.save();
    // Contact shadow
    ctx.fillStyle = "rgba(42, 54, 78, 0.34)";
    ctx.beginPath(); ctx.ellipse(x + 8, y + 2, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
    // Wooden pole
    ctx.strokeStyle = "#4b3827";
    ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 122); ctx.stroke();
    ctx.fillStyle = "#d9c296";
    ctx.beginPath(); ctx.arc(x, y - 124, 4, 0, Math.PI * 2); ctx.fill();
    // Split white/ecru pennant fluttering eastward (downwind)
    ctx.fillStyle = "#faf4e4";
    ctx.strokeStyle = "#6c5947";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x + 2, y - 118);
    ctx.quadraticCurveTo(x + 34, y - 124 + sway1 * 0.5, x + 70, y - 112 + sway2);
    ctx.lineTo(x + 48, y - 98 + sway1);
    ctx.lineTo(x + 68, y - 84 + sway2 * 0.9);
    ctx.quadraticCurveTo(x + 34, y - 88 + sway1 * 0.4, x + 2, y - 92);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Subtle vermilion stitch stripe along pennant base
    ctx.strokeStyle = "#c85c38";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 6, y - 114);
    ctx.lineTo(x + 6, y - 96);
    ctx.stroke();
    ctx.restore();
  }

  // Canvas hand-drawn placeholder: South Boat Prow (1180, 1540) — reddish-brown hull + mooring post
  function drawBoatProw() {
    const { x, y } = LANDMARKS.BOAT_PROW;
    const bob = Math.sin(state.clock * 2.1) * 2.0;
    ctx.save();
    ctx.translate(x, y + bob);
    // Water shadow
    ctx.fillStyle = "rgba(28, 48, 56, 0.36)";
    ctx.beginPath(); ctx.ellipse(4, 12, 46, 15, -0.15, 0, Math.PI * 2); ctx.fill();
    // Reddish-brown wooden hull & upturned prow
    ctx.fillStyle = "#8a422b";
    ctx.strokeStyle = "#3a2218";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-42, -4);
    ctx.quadraticCurveTo(-8, -24, 34, -18);
    ctx.quadraticCurveTo(48, -10, 38, 12);
    ctx.quadraticCurveTo(0, 22, -40, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Interior warm deck planks
    ctx.fillStyle = "#c49a6c";
    ctx.beginPath();
    ctx.ellipse(-4, -2, 26, 9, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Mooring post on stone rim
    ctx.fillStyle = "#5c432d";
    ctx.fillRect(-44, -22, 8, 22);
    ctx.strokeRect(-44, -22, 8, 22);
    ctx.restore();
  }

  // Canvas hand-drawn foreground cart at A (400, 1510) bottom-left
  function drawDeliveryCartA() {
    const x = 304, y = 1618;
    ctx.save();
    ctx.fillStyle = "rgba(42, 54, 78, 0.30)";
    ctx.beginPath(); ctx.ellipse(x + 6, y + 6, 42, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#8f6944";
    ctx.strokeStyle = "#3c2a1a";
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.roundRect(x - 32, y - 28, 64, 24, 3); ctx.fill(); ctx.stroke();
    // Mail parcels on cart
    ctx.fillStyle = "#d9c297";
    ctx.fillRect(x - 24, y - 40, 22, 14); ctx.strokeRect(x - 24, y - 40, 22, 14);
    ctx.fillStyle = "#c85c38";
    ctx.fillRect(x + 2, y - 38, 18, 12); ctx.strokeRect(x + 2, y - 38, 18, 12);
    // Wheels
    ctx.fillStyle = "#583d25";
    for (const wx of [x - 20, x + 20]) {
      ctx.beginPath(); ctx.arc(wx, y, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  // Cargo sacks stacked beside Collection Tower T (1380, 1370)
  function drawCargoSacksT() {
    const baseX = 1432, baseY = 1364;
    ctx.save();
    ctx.fillStyle = "rgba(42, 54, 78, 0.28)";
    ctx.beginPath(); ctx.ellipse(baseX, baseY + 3, 28, 10, 0, 0, Math.PI * 2); ctx.fill();
    const sacks = [[-10, 0, "#d2bc93"], [10, 2, "#c6ae82"], [0, -12, "#c85c38"]];
    ctx.strokeStyle = "#463526";
    ctx.lineWidth = 1.6;
    for (const [ox, oy, col] of sacks) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(baseX + ox, baseY + oy - 8, 13, 10, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // Collection Tower T: Muse tower + rotating white bifurcated sails + cargo hoist basket
  function drawCollectionTower(p, dw, dh) {
    const img = assets[p.img];
    if (img) ctx.drawImage(img, -dw * 0.5, -dh * p.anchorY, dw, dh);

    // Side davit beam & hanging cargo hoist basket (distinguishes T from Wind Canal windmill)
    ctx.save();
    const beamY = -dh * 0.44;
    ctx.strokeStyle = "#4b3826";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(28, beamY);
    ctx.lineTo(74, beamY - 8);
    ctx.stroke();
    const sway = Math.sin(state.clock * 1.9) * 3;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(72, beamY - 8);
    ctx.lineTo(72 + sway, beamY + 46);
    ctx.stroke();
    ctx.fillStyle = "#b58b56";
    ctx.strokeStyle = "#3f2e1f";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(58 + sway, beamY + 46, 28, 22, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Rotating white bifurcated sails (白い二股帆)
    ctx.save();
    ctx.translate(2, -dh * 0.62);
    ctx.rotate(state.sailAngle);
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 2);
      // Spar
      ctx.strokeStyle = "#5c4532";
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -156); ctx.stroke();
      // Bifurcated white-ecru sail cloth
      ctx.fillStyle = "#faf3e3";
      ctx.strokeStyle = "#6c5a49";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(4, -36);
      ctx.lineTo(42, -52);
      ctx.lineTo(36, -154);
      ctx.lineTo(18, -134);
      ctx.lineTo(4, -154);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = "#5a4431";
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawProp(p) {
    const img = assets[p.img];
    if (!img) return;
    const scale = p.h / img.height;
    const dw = img.width * scale;
    const dh = p.h;
    const left = p.x - dw * 0.6, right = p.x + dw * 0.6, top = p.y - dh * 1.15, bot = p.y + dh * 0.15;
    if (right < state.cam.x - HALF_W || left > state.cam.x + HALF_W || bot < state.cam.y - HALF_H || top > state.cam.y + HALF_H) return;

    let alpha = 1;
    if (p.fade && state.player.y < p.y - 6 && Math.abs(state.player.x - p.x) < dw * 0.42 && p.y - state.player.y < dh * 0.9) {
      alpha = 0.56;
    }

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(p.x, p.y);
    if (p.sway) {
      ctx.transform(1, 0, Math.sin(state.clock * 1.3 + p.x * 0.015) * 0.018 * p.sway + 0.015, 1, 0, 0);
    }
    if (p.type === "collection_tower") {
      drawCollectionTower(p, dw, dh);
    } else {
      ctx.drawImage(img, -dw * 0.5, -dh * p.anchorY, dw, dh);
    }
    if (p.label) {
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      const tw = ctx.measureText(p.label).width + 12;
      ctx.fillStyle = "rgba(251, 246, 234, 0.92)";
      ctx.strokeStyle = "#342921";
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(-tw * 0.5, -dh - 20, tw, 18, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#342921";
      ctx.fillText(p.label, 0, -dh - 7);
    }
    ctx.restore();
  }

  function drawCourier() {
    const c = state.courier;
    const img = assets.mielDoll;
    if (!img) return;
    const h = 84, dw = img.width * (h / img.height);
    ctx.save();
    drawContactShadow(ctx, c.x, c.y, 17, 6, 0.34);
    ctx.translate(c.x, c.y - Math.sin(c.bob) * 0.9);
    ctx.drawImage(img, -dw * 0.5, -h * 0.9688, dw, h);
    ctx.restore();
  }

  function drawPlayer() {
    const p = state.player;
    const doll = assets.playerDoll;
    if (!doll) return;
    const h = 82, dw = doll.width * (h / doll.height);
    const flip = p.dir === "e" || (p.dir !== "w" && p.facing.includes("e"));
    const bob = p.moving ? Math.abs(Math.sin(p.walkTime * Math.PI)) * 3.0 : Math.sin(state.clock * 2.4) * 0.9;

    ctx.save();
    drawContactShadow(ctx, p.x, p.y - 1, 17, 6, 0.38);
    ctx.translate(p.x, p.y - bob);
    if (p.invuln > 0 && Math.floor(state.clock * 14) % 2 === 0) ctx.globalAlpha = 0.65;
    if (flip) ctx.scale(-1, 1);
    if (p.attackAnim > 0) ctx.rotate(p.attackAnim * 0.45);
    if (p.hurtFlash > 0) ctx.filter = "brightness(1.5)";
    ctx.drawImage(doll, -dw * 0.5, -h * 0.9688, dw, h);
    ctx.restore();
  }

  function drawEnemy(e) {
    if (e.telegraph > 0) {
      ctx.save();
      const prog = clamp(1 - e.telegraph / e.telegraphMax, 0, 1);
      const r = e.telegraphRadius;
      ctx.strokeStyle = "rgba(196, 72, 48, 0.88)";
      ctx.lineWidth = 2.2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.ellipse(e.telegraphX, e.telegraphY, r, r, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = `rgba(204, 82, 54, ${0.14 + prog * 0.22})`;
      ctx.beginPath(); ctx.ellipse(e.telegraphX, e.telegraphY, r * prog, r * prog, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.save();
    if (e.type === "dew_wisp") {
      const hover = 7 + Math.sin(e.hop) * 5.5;
      drawContactShadow(ctx, e.x, e.y + 1, 15, 5.5, 0.32);
      const img = assets.dewWisp;
      if (img) {
        const h = 70, dw = img.width * (h / img.height);
        ctx.translate(e.x, e.y - hover);
        if (e.hitFlash > 0) ctx.filter = "brightness(1.5)";
        ctx.drawImage(img, -dw * 0.5, -h * 0.9453, dw, h);
      }
    } else {
      const sq = Math.sin(e.hop);
      const hopping = sq > 0.25;
      const img = hopping ? assets.mossSlimeHop : assets.mossSlimeIdle;
      const anchorY = hopping ? 0.875 : 0.9688;
      const h = 78, dw = img ? img.width * (h / img.height) : h;
      const lift = hopping ? ((sq - 0.25) / 0.75) * 7 : 0;
      drawContactShadow(ctx, e.x, e.y + 1, 20, 7, 0.34);
      if (img) {
        ctx.translate(e.x, e.y - lift);
        if (e.hitFlash > 0) ctx.filter = "brightness(1.5)";
        ctx.drawImage(img, -dw * 0.5, -h * anchorY, dw, h);
      }
    }
    ctx.restore();
    if (e.hp < e.maxHp) {
      const bw = 42, barY = e.y - 66;
      ctx.fillStyle = "#342921"; ctx.fillRect(e.x - bw / 2 - 1, barY, bw + 2, 6);
      ctx.fillStyle = "#e8dfc8"; ctx.fillRect(e.x - bw / 2, barY + 1, bw, 4);
      ctx.fillStyle = "#c85c38"; ctx.fillRect(e.x - bw / 2, barY + 1, bw * Math.max(0, e.hp / e.maxHp), 4);
    }
  }

  // ---------------------------------------------------------------------------
  // Controls & Test Hook
  // ---------------------------------------------------------------------------
  function goTo(x, y) {
    state.player.x = x;
    state.player.y = y;
    state.player.dest = null;
    state.cam = clampCam(x, y);
    syncHud();
  }

  function setHud(visible) {
    state.hudVisible = Boolean(visible);
    ui.hud.classList.toggle("hud-off", !state.hudVisible);
    return state.hudVisible;
  }

  window.addEventListener("keydown", (e) => {
    keys.add(e.code);
    if (e.code === "Digit1" || e.code === "Numpad1") holdAttackKey = true;
    if (e.code === "Space") { e.preventDefault(); triggerDodge(); }
    if (e.code === "KeyH" && !e.repeat) setHud(!state.hudVisible);
  });
  window.addEventListener("keyup", (e) => {
    keys.delete(e.code);
    if (e.code === "Digit1" || e.code === "Numpad1") holdAttackKey = false;
  });
  window.addEventListener("blur", () => { keys.clear(); holdAttackKey = false; });

  canvas.addEventListener("pointerdown", (e) => {
    if (!state.started) return;
    const w = screenToWorld(e.clientX, e.clientY);
    state.player.dest = { x: w.x, y: w.y };
  });

  document.querySelectorAll("[data-jump]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-jump");
      const pt = key === "T" ? LANDMARKS.T_PANORAMA : LANDMARKS[key];
      if (pt) goTo(pt.x, pt.y);
    });
  });
  ui.btnHud.addEventListener("click", () => setHud(!state.hudVisible));

  window.__TERRACE_TEST__ = {
    goTo,
    setHud,
    getElevation,
    isWalkable,
    canInteractAcross,
    getState() {
      const p = state.player;
      const z = getZoneInfo(p.x, p.y);
      return {
        player: { x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10, elev: z.elev, zone: z.zone, hp: p.hp, maxHp: p.maxHp },
        cam: { x: Math.round(state.cam.x * 10) / 10, y: Math.round(state.cam.y * 10) / 10 },
        hudVisible: state.hudVisible,
        viewport: { w: VIEW_W, h: VIEW_H },
        world: { w: WORLD_W, h: WORLD_H },
        enemies: state.enemies.map((e) => ({ id: e.id, zone: e.zone, type: e.type, x: e.x, y: e.y, hp: e.hp, dead: e.dead })),
      };
    },
  };

  function loadAll(onProgress) {
    const entries = Object.entries(MANIFEST);
    let done = 0;
    return Promise.all(entries.map(([key, url]) => new Promise((resolve) => {
      const img = new Image();
      img.onload = () => { assets[key] = img; done++; onProgress(done / entries.length); resolve(); };
      img.onerror = () => { console.warn("Failed terrace asset:", url); done++; onProgress(done / entries.length); resolve(); };
      img.src = url;
    })));
  }

  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    if (state.started) {
      update(dt);
      draw();
    }
    requestAnimationFrame(loop);
  }

  updateLayout();
  window.addEventListener("resize", updateLayout);

  loadAll((pct) => {
    ui.loadFill.style.width = `${Math.round(pct * 100)}%`;
  }).then(() => {
    ui.loadText.textContent = "水彩地形を焼き付けています…";
    terrainCanvas = bakeTerrain();
    paperPattern = ctx.createPattern(createPaperCanvas(), "repeat");
    if (paperPattern) paperPattern.setTransform(new DOMMatrix().scale(1.6, 1.6));
    spawnInitialEntities();
    goTo(LANDMARKS.A.x, LANDMARKS.A.y);
    state.started = true;
    ui.veil.classList.add("fade");
    setTimeout(() => ui.veil.classList.add("hidden"), 400);
    requestAnimationFrame(loop);
  });
})(window);
