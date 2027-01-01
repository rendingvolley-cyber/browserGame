// Unified Watercolor Plate World for MOSSVALE Main Game (UNIFY-01)
// Single source of truth replacing procedural bakeTerrain() in prototype-2d/index.html.
// Preserves full RPG compatibility (SAVE_VERSION=2, quests, workshop, 4 cards, T3 weapons, Miel companion, boss).
(function (global) {
  "use strict";

  const ASSET_ROOT = "../phase0a/assets/muse/";

  const MANIFEST = {
    // Integrated watercolor plates (FULL 9-plate rectangle: 3157x1697 U, zero camera locks!)
    bgMain: ASSET_ROOT + "batch11/terrace04a_bg_a.webp",
    bgEast: ASSET_ROOT + "batch12/terrace04c_bg_east.webp",
    bgNorth: ASSET_ROOT + "batch14/terrace05_bg_north.webp",
    bgSouth: ASSET_ROOT + "batch16/terrace05_bg_south.webp",
    bgWest: ASSET_ROOT + "batch17/terrace05_bg_west.webp",
    bgCornerNW: ASSET_ROOT + "batch19/terrace06_corner_nw.webp",
    bgCornerNE: ASSET_ROOT + "batch19/terrace06_corner_ne.webp",
    bgCornerSW: ASSET_ROOT + "batch19/terrace06_corner_sw.webp",
    bgCornerSE: ASSET_ROOT + "batch19/terrace06_corner_se.webp",
    // Binary painted collision mask matching the 9-plate watercolor terrain (789x424, 4U/px)
    walkmask: ASSET_ROOT + "walkmask_9plate.png",
    // Village courier NPC (Batch16)
    courierIdle: ASSET_ROOT + "batch16/courier_npc_idle.webp",
    courierWalk: ASSET_ROOT + "batch16/courier_npc_walk.webp",
    courierWalk2: ASSET_ROOT + "batch16/courier_npc_walk2.webp",
    // Modular dynamic / occluding watercolor assets
    tower: ASSET_ROOT + "tower.webp",
    hut: ASSET_ROOT + "batch6/hut_variant_a.webp",
    sign: ASSET_ROOT + "sign.webp",
    logsA: ASSET_ROOT + "batch9/logs_a.webp",
    logsB: ASSET_ROOT + "batch9/logs_b.webp",
    stump: ASSET_ROOT + "batch9/stump_a.webp",
    fenceBroken: ASSET_ROOT + "batch9/wooden_fence_broken_b.webp",
    bridgeLantern: ASSET_ROOT + "batch8/bridge_lantern_post_a.webp",
    dewHerbNode: ASSET_ROOT + "batch8/dew_herb_node_c.webp",
    copperOreNode: ASSET_ROOT + "batch8/copper_ore_node_b.webp",
    mossSlimeIdle: ASSET_ROOT + "batch8/moss_slime_idle_a.webp",
    mossSlimeHop: ASSET_ROOT + "batch8/moss_slime_hop_a.webp",
    dewWisp: ASSET_ROOT + "batch8/dew_wisp_a.webp",
    terraceWindmillSailWhite: ASSET_ROOT + "batch10/terrace_windmill_sail_white.webp",
    terraceSplitFlag: ASSET_ROOT + "batch10/terrace_split_flag.webp",
    terraceBoatHull: ASSET_ROOT + "batch10/terrace_boat_hull.webp",
    terraceWaterFlume: ASSET_ROOT + "batch10/terrace_water_flume.webp",
    terraceCargoSacks: ASSET_ROOT + "batch10/terrace_cargo_sacks.webp",
    terraceFgFoliage: ASSET_ROOT + "batch10/terrace_fg_foliage.webp",
    // Unified Nano Banana characters + East Waystone Shrine landmark
    playerDoll: ASSET_ROOT + "batch9/player_doll_v2_b.webp",
    playerNbA: ASSET_ROOT + "batch13_hero_nb/player_nb_a.webp",
    playerNbAWalk: ASSET_ROOT + "batch13_hero_nb/player_nb_a_walk.webp",
    playerNbAWalk2: ASSET_ROOT + "batch13_hero_nb/player_nb_a_walk2.webp",
    playerNbADodge: ASSET_ROOT + "batch13_hero_nb/player_nb_a_dodge.webp",
    playerNbASlash: ASSET_ROOT + "batch13_hero_nb/player_nb_a_slash.webp",
    playerNbB: ASSET_ROOT + "batch13_hero_nb/player_nb_b.webp",
    playerNbBWalk: ASSET_ROOT + "batch13_hero_nb/player_nb_b_walk.webp",
    playerNbBWalk2: ASSET_ROOT + "batch13_hero_nb/player_nb_b_walk2.webp",
    playerNbBDodge: ASSET_ROOT + "batch13_hero_nb/player_nb_b_dodge.webp",
    playerNbBSlash: ASSET_ROOT + "batch13_hero_nb/player_nb_b_slash.webp",
    // Articulated 2D walk rig parts (true opposite-leg 60fps gait!)
    playerNbATorso: ASSET_ROOT + "batch13_hero_nb/rig/player_nb_a_torso.webp",
    playerNbALegFar: ASSET_ROOT + "batch13_hero_nb/rig/player_nb_a_leg_far.webp",
    playerNbALegNear: ASSET_ROOT + "batch13_hero_nb/rig/player_nb_a_leg_near.webp",
    playerNbBTorso: ASSET_ROOT + "batch13_hero_nb/rig/player_nb_b_torso.webp",
    playerNbBLegFar: ASSET_ROOT + "batch13_hero_nb/rig/player_nb_b_leg_far.webp",
    playerNbBLegNear: ASSET_ROOT + "batch13_hero_nb/rig/player_nb_b_leg_near.webp",
    mielDoll: ASSET_ROOT + "batch13_hero_nb/companion_miel_nb.webp",
    mielWalk: ASSET_ROOT + "batch13_hero_nb/companion_miel_nb_walk.webp",
    mielCast: ASSET_ROOT + "batch13_hero_nb/companion_miel_nb_cast.webp",
    eastWaystoneShrine: ASSET_ROOT + "batch13_hero_nb/east_waystone_shrine.webp",
  };

  // World coordinate contract: FULL 9-plate continuous rectangle (3157x1697 U)
  const VIEW_BOUNDS = { xMin: -757, xMax: 2400, yMin: 520, yMax: 2217 };
  const WORLD_W = 2400;
  const WORLD_H = 2217;
  const MAIN_PLATE = { xMin: 310, xMax: 1590, yMin: 990, yMax: 1710, w: 1280, h: 720 };
  const EAST_PLATE = { xMin: 1120, xMax: 2400, yMin: 990, yMax: 1710, w: 1280, h: 720 };
  const WEST_PLATE = { xMin: -757, xMax: 523, yMin: 990, yMax: 1710, w: 1280, h: 720 };
  const NORTH_PLATE = { xMin: 310, xMax: 1590, yMin: 520, yMax: 1240, w: 1280, h: 720 };
  const SOUTH_PLATE = { xMin: 310, xMax: 1590, yMin: 1497, yMax: 2217, w: 1280, h: 720 };
  const CORNER_NW = { xMin: -757, xMax: 523, yMin: 520, yMax: 1240, w: 1280, h: 720 };
  const CORNER_NE = { xMin: 1120, xMax: 2400, yMin: 520, yMax: 1240, w: 1280, h: 720 };
  const CORNER_SW = { xMin: -757, xMax: 523, yMin: 1497, yMax: 2217, w: 1280, h: 720 };
  const CORNER_SE = { xMin: 1120, xMax: 2400, yMin: 1497, yMax: 2217, w: 1280, h: 720 };
  const SEAM_FEATHER = { xStart: 1480, xEnd: 1580 };
  const WEST_SEAM_FEATHER = { xStart: 350, xEnd: 480 };
  const NORTH_SEAM_FEATHER = { yStart: 1030, yEnd: 1120 };
  const SOUTH_SEAM_FEATHER = { yStart: 1550, yEnd: 1660 };

  const SPAWN = { x: 950, y: 1350 };
  const MIEL_HOME = { x: 520, y: 1468 };
  const WORKSHOP_POS = { x: 405, y: 1516, radius: 96 };
  const SIGNPOST = { x: 896, y: 1258, radius: 84 };
  const GATE_PREVIEW = { x: 1966, y: 1288, radius: 98 };
  const CHESTS = [
    { id: "windmill_chest_1", name: "古い宝箱", x: 1476, y: 1388, radius: 92 },
  ];

  // Key bridge & cliff geometry (identical to verified terrace.js 04C)
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function northCliffBaseY(x) { return 1116 + Math.sin((x - 950) * 0.0045) * 16; }
  function northCliffTopY(x) { return northCliffBaseY(x) - 96; }
  const NORTH_STAIR = { xMin: 1010, xMax: 1190 };
  const SOUTH_STAIR = { xMin: 980, xMax: 1152 };
  function southWallTopY(x) { return 1492 + Math.sin((x - 1100) * 0.005) * 12; }
  function westBrookCenterX(y) { return 672 + Math.sin((y - 1430) * 0.0075) * 24; }
  function westBrookHalfW(y) { return 28 + Math.sin((y - 1220) * 0.013) * 5 + Math.cos((y - 1460) * 0.022) * 2.5; }
  const WEST_BRIDGE = { xLeft: 616, xRight: 728, yTop: 1384, yBottom: 1474 };

  // Dynamic & occluding props on the watercolor plates (Y-sorted with entities)
  const PROPS = [
    { type: "hut", img: "hut", x: 245, y: 1690, h: 320, anchorY: 0.90, collide: { rx: 98, ry: 42, ox: 0, oy: -32 }, fade: true },
    { type: "collection_tower", img: "tower", x: 1380, y: 1342, h: 376, anchorY: 0.92, collide: { rx: 58, ry: 22, ox: 0, oy: -26 }, fade: true },
    { type: "cargo_sacks", img: "terraceCargoSacks", x: 1440, y: 1356, h: 86, anchorY: 0.9688, collide: { rx: 24, ry: 12, ox: 0, oy: -5 } },
    // Bridge & plaza framing lanterns (warm pools)
    { type: "lantern", img: "bridgeLantern", x: 752, y: 1368, h: 98, anchorY: 0.96, light: { r: 90, color: "rgba(255, 224, 148, 0.25)", oy: -72 } },
    { type: "lantern", img: "bridgeLantern", x: 1282, y: 1404, h: 94, anchorY: 0.96, light: { r: 86, color: "rgba(255, 220, 140, 0.24)", oy: -68 } },
    { type: "sign", img: "sign", x: 896, y: 1258, h: 78, anchorY: 0.94 },
    { type: "fence", img: "fenceBroken", x: 544, y: 1554, h: 58, anchorY: 0.96 },
    // East clearing focal landmark: ancient mossy stone waystone shrine!
    { type: "shrine", img: "eastWaystoneShrine", x: 1966, y: 1244, h: 224, anchorY: 0.9688, collide: { rx: 54, ry: 22, ox: 0, oy: -12 }, light: { r: 112, color: "rgba(116, 228, 240, 0.34)", oy: -124 } },
    // East clearing camp & lantern waystones
    { type: "lantern", img: "bridgeLantern", x: 1844, y: 1244, h: 102, anchorY: 0.96, light: { r: 98, color: "rgba(255, 226, 152, 0.28)", oy: -76 } },
    { type: "lantern", img: "bridgeLantern", x: 2028, y: 1376, h: 98, anchorY: 0.96, light: { r: 94, color: "rgba(255, 218, 138, 0.26)", oy: -72 } },
    { type: "cargo_sacks", img: "terraceCargoSacks", x: 1796, y: 1266, h: 70, anchorY: 0.9688 },
    { type: "logs", img: "logsA", x: 1764, y: 1296, h: 54, anchorY: 0.96 },
    { type: "logs", img: "logsB", x: 1796, y: 1412, h: 60, anchorY: 0.96 },
    { type: "stump", img: "stump", x: 1924, y: 1228, h: 50, anchorY: 0.96 },
    { type: "sign", img: "sign", x: 2158, y: 1272, h: 80, anchorY: 0.94, label: "東の古道" },
    // North N1 high terrace subtle signpost & camp lantern
    { type: "lantern", img: "bridgeLantern", x: 1188, y: 970, h: 92, anchorY: 0.96, light: { r: 84, color: "rgba(255, 226, 152, 0.24)", oy: -68 } },
    { type: "sign", img: "sign", x: 1510, y: 742, h: 78, anchorY: 0.94, label: "北尾根 N1" },
  ];

  const LANDMARKS = {
    WIND_BANNER: { x: 1222, y: 1128 },
    FLUME: { x: 1250, y: 1574, h: 124, splashTopY: 1510, splashBotY: 1562 },
    BOAT: { x: 1218, y: 1606, h: 100 },
  };

  function onBridge(x, y) {
    return x >= WEST_BRIDGE.xLeft - 2 && x <= WEST_BRIDGE.xRight + 2 &&
      y >= WEST_BRIDGE.yTop + 14 && y <= WEST_BRIDGE.yBottom - 14;
  }

  // Binary painted walkmask state (789x424 at 0.25 px/U -> 4 U per pixel)
  const WALK_MASK_SCALE = 0.25;
  let walkMaskData = null;
  let walkMaskW = 0;
  let walkMaskH = 0;
  let walkDebugCanvas = null;

  function ingestWalkMask(img) {
    if (!img || !img.naturalWidth) return;
    const c = document.createElement("canvas");
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(img, 0, 0);
    const id = g.getImageData(0, 0, c.width, c.height).data;
    const out = new Uint8Array(c.width * c.height);
    for (let i = 0; i < out.length; i++) {
      out[i] = id[i * 4] >= 128 ? 1 : 0;
    }
    walkMaskData = out;
    walkMaskW = c.width;
    walkMaskH = c.height;
    walkDebugCanvas = null;
  }

  function getWalkDebugCanvas() {
    if (!walkMaskData) return null;
    if (walkDebugCanvas) return walkDebugCanvas;
    const c = document.createElement("canvas");
    c.width = walkMaskW;
    c.height = walkMaskH;
    const g = c.getContext("2d");
    const img = g.createImageData(walkMaskW, walkMaskH);
    const d = img.data;
    for (let i = 0; i < walkMaskData.length; i++) {
      const ok = walkMaskData[i] === 1;
      d[i * 4] = ok ? 50 : 225;
      d[i * 4 + 1] = ok ? 225 : 48;
      d[i * 4 + 2] = ok ? 95 : 42;
      d[i * 4 + 3] = ok ? 92 : 82;
    }
    g.putImageData(img, 0, 0);
    walkDebugCanvas = c;
    return c;
  }

  function isWalkableRaw(x, y) {
    if (x < VIEW_BOUNDS.xMin + 18 || x > VIEW_BOUNDS.xMax - 18 || y < VIEW_BOUNDS.yMin + 18 || y > VIEW_BOUNDS.yMax - 18) {
      return false;
    }
    if (walkMaskData) {
      const mx = Math.floor((x - VIEW_BOUNDS.xMin) * WALK_MASK_SCALE);
      const my = Math.floor((y - VIEW_BOUNDS.yMin) * WALK_MASK_SCALE);
      if (mx < 0 || mx >= walkMaskW || my < 0 || my >= walkMaskH) return false;
      return walkMaskData[my * walkMaskW + mx] === 1;
    }
    const nBase = northCliffBaseY(x);
    const nTop = northCliffTopY(x);
    const sTop = southWallTopY(x);
    // North upper terrace N1 + NE mossy ruin trail + north stone stair
    if (x >= 840 && x <= 2120 && y >= 560 && y <= nBase) {
      if (y <= nTop) return true;
      if (x >= NORTH_STAIR.xMin && x <= NORTH_STAIR.xMax) return true;
      return false;
    }
    // South stone stairs leading down into S1 lower hunting meadow
    if (x >= SOUTH_STAIR.xMin && x <= SOUTH_STAIR.xMax && y >= sTop - 4 && y <= 1665) {
      return true;
    }
    // South S1 sunlit hunting clearing (bounded between left & right brooks)
    if (y >= 1625 && y <= 2145) {
      const leftBank = 620 + smoothstep(1625, 2100, y) * 110 - Math.sin((y - 1700) * 0.008) * 35;
      const rightBank = 1230 + smoothstep(1625, 2000, y) * 70 + Math.cos((y - 1700) * 0.009) * 35;
      if (x >= leftBank && x <= rightBank) return true;
    }
    // Mid terrace (West A landing yard -> Cottage -> Bridge -> F -> T -> East shrine)
    const inWestLanding = x >= -620 && x <= 345 && y >= 1245 + smoothstep(-620, 260, x) * 145 && y <= 1620 - smoothstep(-620, -100, x) * 40;
    const inWestMeadow = x >= 328 && x <= 960 && y >= 1210 - 95 * smoothstep(540, 960, x) && y <= 1650 - 155 * smoothstep(700, 960, x);
    const inEastMeadow = x >= 940 && x <= 2260 && y >= nBase && y <= sTop;
    if (!inWestLanding && !inWestMeadow && !inEastMeadow) return false;

    if (!onBridge(x, y)) {
      if (x > WEST_BRIDGE.xLeft + 4 && x < WEST_BRIDGE.xRight - 4) {
        if ((y > WEST_BRIDGE.yTop - 14 && y < WEST_BRIDGE.yTop + 14) || (y > WEST_BRIDGE.yBottom - 14 && y < WEST_BRIDGE.yBottom + 14)) {
          return false;
        }
      }
      if (Math.abs(x - westBrookCenterX(y)) < westBrookHalfW(y)) return false;
    }
    return true;
  }

  function isBlocked(x, y, radius = 16) {
    const probes = radius > 0
      ? [[x, y], [x - radius * 0.7, y], [x + radius * 0.7, y], [x, y - radius * 0.7], [x, y + radius * 0.7]]
      : [[x, y]];
    for (const [px, py] of probes) {
      if (!isWalkableRaw(px, py)) return true;
    }
    for (const p of PROPS) {
      if (!p.collide) continue;
      const cx = p.x + (p.collide.ox || 0);
      const cy = p.y + (p.collide.oy || 0);
      const dx = (x - cx) / (p.collide.rx + radius * 0.65);
      const dy = (y - cy) / (p.collide.ry + radius * 0.65);
      if (dx * dx + dy * dy < 1) return true;
    }
    return false;
  }

  function findNearestWalkable(x, y, maxR = 160, radius = 16) {
    if (!isBlocked(x, y, radius)) return { x, y };
    for (let r = 8; r <= maxR; r += 8) {
      const steps = Math.max(8, Math.round((Math.PI * 2 * r) / 10));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const cx = x + Math.cos(a) * r;
        const cy = y + Math.sin(a) * r;
        if (!isBlocked(cx, cy, radius)) return { x: Math.round(cx), y: Math.round(cy) };
      }
    }
    return { x: SPAWN.x, y: SPAWN.y };
  }

  function isSafeZone(x, y) {
    if (x < 980 && y >= 1120 && y <= 1650 && x >= -680) return true;
    if (Math.hypot(x - SPAWN.x, y - SPAWN.y) <= 185) return true;
    if (Math.hypot(x - 1380, y - 1370) <= 145) return true;
    return false;
  }

  let eastMaskedCanvas = null;
  function buildMaskedEast(img) {
    if (!img) return null;
    if (eastMaskedCanvas) return eastMaskedCanvas;
    const w = img.naturalWidth || img.width || 1920;
    const h = img.naturalHeight || img.height || 1080;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d");
    g.drawImage(img, 0, 0, w, h);
    const t0 = clamp((SEAM_FEATHER.xStart - EAST_PLATE.xMin) / EAST_PLATE.w, 0, 1);
    const t1 = clamp((SEAM_FEATHER.xEnd - EAST_PLATE.xMin) / EAST_PLATE.w, t0, 1);
    g.globalCompositeOperation = "destination-in";
    const grad = g.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, "rgba(255,255,255,0)");
    if (t0 > 0) grad.addColorStop(t0, "rgba(255,255,255,0)");
    for (const s of [0.2, 0.4, 0.5, 0.6, 0.8]) {
      const a = s * s * (3 - 2 * s);
      grad.addColorStop(t0 + (t1 - t0) * s, `rgba(255,255,255,${a.toFixed(4)})`);
    }
    grad.addColorStop(t1, "rgba(255,255,255,1)");
    grad.addColorStop(1, "rgba(255,255,255,1)");
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = "source-over";
    eastMaskedCanvas = c;
    return c;
  }

  function loadAll(onProgress) {
    const entries = Object.entries(MANIFEST);
    let done = 0;
    const assets = {};
    return Promise.all(entries.map(([key, url]) => new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        assets[key] = img;
        if (key === "walkmask") ingestWalkMask(img);
        done++;
        onProgress?.(done / entries.length, key);
        resolve();
      };
      img.onerror = () => {
        console.warn("Failed terrace-world asset:", url);
        done++;
        onProgress?.(done / entries.length, key);
        resolve();
      };
      img.src = url;
    }))).then(() => assets);
  }

  let northMaskedCanvas = null;
  function buildMaskedNorth(img) {
    if (!img) return null;
    if (northMaskedCanvas) return northMaskedCanvas;
    const w = img.naturalWidth || img.width || 1920;
    const h = img.naturalHeight || img.height || 1080;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d");
    g.drawImage(img, 0, 0, w, h);
    const t0 = clamp((NORTH_SEAM_FEATHER.yStart - NORTH_PLATE.yMin) / NORTH_PLATE.h, 0, 1);
    const t1 = clamp((NORTH_SEAM_FEATHER.yEnd - NORTH_PLATE.yMin) / NORTH_PLATE.h, t0, 1);
    g.globalCompositeOperation = "destination-in";
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    if (t0 > 0) grad.addColorStop(t0, "rgba(255,255,255,1)");
    for (const s of [0.2, 0.4, 0.5, 0.6, 0.8]) {
      const a = 1 - s * s * (3 - 2 * s);
      grad.addColorStop(t0 + (t1 - t0) * s, `rgba(255,255,255,${a.toFixed(4)})`);
    }
    grad.addColorStop(t1, "rgba(255,255,255,0)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = "source-over";
    northMaskedCanvas = c;
    return c;
  }

  let southMaskedCanvas = null;
  function buildMaskedSouth(img) {
    if (!img) return null;
    if (southMaskedCanvas) return southMaskedCanvas;
    const w = img.naturalWidth || img.width || 1920;
    const h = img.naturalHeight || img.height || 1080;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d");
    g.drawImage(img, 0, 0, w, h);
    const t0 = clamp((SOUTH_SEAM_FEATHER.yStart - SOUTH_PLATE.yMin) / SOUTH_PLATE.h, 0, 1);
    const t1 = clamp((SOUTH_SEAM_FEATHER.yEnd - SOUTH_PLATE.yMin) / SOUTH_PLATE.h, t0, 1);
    g.globalCompositeOperation = "destination-in";
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "rgba(255,255,255,0)");
    if (t0 > 0) grad.addColorStop(t0, "rgba(255,255,255,0)");
    for (const s of [0.2, 0.4, 0.5, 0.6, 0.8]) {
      const a = s * s * (3 - 2 * s);
      grad.addColorStop(t0 + (t1 - t0) * s, `rgba(255,255,255,${a.toFixed(4)})`);
    }
    grad.addColorStop(t1, "rgba(255,255,255,1)");
    grad.addColorStop(1, "rgba(255,255,255,1)");
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = "source-over";
    southMaskedCanvas = c;
    return c;
  }

  let westMaskedCanvas = null;
  function buildMaskedWest(img) {
    if (!img) return null;
    if (westMaskedCanvas) return westMaskedCanvas;
    const w = img.naturalWidth || img.width || 1920;
    const h = img.naturalHeight || img.height || 1080;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d");
    g.drawImage(img, 0, 0, w, h);
    const t0 = clamp((WEST_SEAM_FEATHER.xStart - WEST_PLATE.xMin) / WEST_PLATE.w, 0, 1);
    const t1 = clamp((WEST_SEAM_FEATHER.xEnd - WEST_PLATE.xMin) / WEST_PLATE.w, t0, 1);
    g.globalCompositeOperation = "destination-in";
    const grad = g.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    if (t0 > 0) grad.addColorStop(t0, "rgba(255,255,255,1)");
    for (const s of [0.2, 0.4, 0.5, 0.6, 0.8]) {
      const a = 1 - s * s * (3 - 2 * s);
      grad.addColorStop(t0 + (t1 - t0) * s, `rgba(255,255,255,${a.toFixed(4)})`);
    }
    grad.addColorStop(t1, "rgba(255,255,255,0)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = "source-over";
    westMaskedCanvas = c;
    return c;
  }

  const featheredCache = {};
  function buildFeatheredPlate(cacheKey, img, fl, fr, ft, fb) {
    if (!img) return null;
    if (featheredCache[cacheKey]) return featheredCache[cacheKey];
    const w = img.naturalWidth || img.width || 1920;
    const h = img.naturalHeight || img.height || 1080;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d");
    g.drawImage(img, 0, 0, w, h);
    g.globalCompositeOperation = "destination-in";
    const applyGrad = (x0, y0, x1, y1, fPx) => {
      if (fPx <= 0) return;
      const grad = g.createLinearGradient(x0, y0, x1, y1);
      grad.addColorStop(0, "rgba(255,255,255,0)");
      for (const s of [0.2, 0.4, 0.5, 0.6, 0.8]) {
        const a = s * s * (3 - 2 * s);
        grad.addColorStop(s, `rgba(255,255,255,${a.toFixed(4)})`);
      }
      grad.addColorStop(1, "rgba(255,255,255,1)");
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);
    };
    if (fl > 0) applyGrad(0, 0, fl * (w / 1280), 0, fl);
    if (fr > 0) applyGrad(w, 0, w - fr * (w / 1280), 0, fr);
    if (ft > 0) applyGrad(0, 0, 0, ft * (h / 720), ft);
    if (fb > 0) applyGrad(0, h, 0, h - fb * (h / 720), fb);
    g.globalCompositeOperation = "source-over";
    featheredCache[cacheKey] = c;
    return c;
  }

  function computeCam(px, py, halfW, halfH) {
    // TRUE free-scrolling 1-map rectangle (3157x1697 U): ZERO axis locks, full diagonal pan!
    return {
      x: clamp(px, VIEW_BOUNDS.xMin + halfW, VIEW_BOUNDS.xMax - halfW),
      y: clamp(py, VIEW_BOUNDS.yMin + halfH, VIEW_BOUNDS.yMax - halfH),
    };
  }

  global.TERRACE_WORLD = {
    VIEW_BOUNDS, WORLD_W, WORLD_H,
    MAIN_PLATE, EAST_PLATE, WEST_PLATE, NORTH_PLATE, SOUTH_PLATE,
    CORNER_NW, CORNER_NE, CORNER_SW, CORNER_SE,
    WEST_BRIDGE, NORTH_STAIR, SOUTH_STAIR, PROPS, LANDMARKS,
    SPAWN, MIEL_HOME, WORKSHOP_POS, SIGNPOST, GATE_PREVIEW, CHESTS,
    onBridge, isBlocked, findNearestWalkable, getWalkDebugCanvas, isSafeZone,
    buildMaskedEast, buildMaskedWest, buildMaskedNorth, buildMaskedSouth, buildFeatheredPlate,
    computeCam, westBrookCenterX, loadAll,
  };
})(window);
