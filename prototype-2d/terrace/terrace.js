// Wind-Join Terrace ("風継ぎの段丘") Isolated Vertical Slice — TERRACE-02
// Integrates verified Muse batch10 modular watercolor sprites and 16:9 1280x720 U viewport contract.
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
    playerNbA: ASSET_ROOT + "batch13_hero_nb/player_nb_a.webp",
    playerNbB: ASSET_ROOT + "batch13_hero_nb/player_nb_b.webp",
    mielDoll: ASSET_ROOT + "batch13_hero_nb/companion_miel_nb.webp",
    eastWaystoneShrine: ASSET_ROOT + "batch13_hero_nb/east_waystone_shrine.webp",
    terraceCliff96: ASSET_ROOT + "batch10/terrace_cliff_96.webp",
    terraceStoneWall72: ASSET_ROOT + "batch10/terrace_stone_wall_72.webp",
    terraceStoneStair: ASSET_ROOT + "batch10/terrace_stone_stair.webp",
    terraceWindmillSailWhite: ASSET_ROOT + "batch10/terrace_windmill_sail_white.webp",
    terraceSplitFlag: ASSET_ROOT + "batch10/terrace_split_flag.webp",
    terraceBoatHull: ASSET_ROOT + "batch10/terrace_boat_hull.webp",
    terraceWaterFlume: ASSET_ROOT + "batch10/terrace_water_flume.webp",
    terraceCargoSacks: ASSET_ROOT + "batch10/terrace_cargo_sacks.webp",
    terraceFgFoliage: ASSET_ROOT + "batch10/terrace_fg_foliage.webp",
    bridgeLanternPost: ASSET_ROOT + "batch8/bridge_lantern_post_a.webp",
    copperOreNode: ASSET_ROOT + "batch8/copper_ore_node_b.webp",
    dewHerbNode: ASSET_ROOT + "batch8/dew_herb_node_c.webp",
  };

  // Option 2 Hybrid (TERRACE-04A) fixed F-view background plates (loaded lazily)
  const F_VIEW_CAM = { x: 950, y: 1350 };
  const F_VIEW_BOUNDS = {
    xMin: F_VIEW_CAM.x - HALF_W,
    xMax: F_VIEW_CAM.x + HALF_W,
    yMin: F_VIEW_CAM.y - HALF_H,
    yMax: F_VIEW_CAM.y + HALF_H,
  };
  const BG_CANDIDATES = {
    layout: "./guides/terrace04a_layout.png",
    a: ASSET_ROOT + "batch11/terrace04a_bg_a.webp",
    b: ASSET_ROOT + "batch11/terrace04a_bg_b.webp",
    c: ASSET_ROOT + "batch11/terrace04a_bg_c.webp",
    east: ASSET_ROOT + "batch12/terrace04c_bg_east.webp",
    eastLayout: "./guides/terrace04c_east_layout.png",
    north: ASSET_ROOT + "batch14/terrace05_bg_north.webp",
    northLayout: "./guides/terrace05_north_layout.png",
  };
  const EAST_VIEW_BOUNDS = {
    xMin: 1120,
    xMax: 2400,
    yMin: F_VIEW_BOUNDS.yMin,
    yMax: F_VIEW_BOUNDS.yMax,
  };
  const NORTH_VIEW_BOUNDS = {
    xMin: F_VIEW_BOUNDS.xMin,
    xMax: F_VIEW_BOUNDS.xMax,
    yMin: 520,
    yMax: 1240,
  };
  const PAN_04C_BOUNDS = {
    xMin: F_VIEW_BOUNDS.xMin,
    xMax: EAST_VIEW_BOUNDS.xMax,
    yMin: NORTH_VIEW_BOUNDS.yMin,
    yMax: F_VIEW_BOUNDS.yMax,
  };
  const PAN_04C_CAM = {
    xMin: F_VIEW_CAM.x, // 950 -> shows X: 310..1590 (pure 04A-A / North)
    xMax: 1760,         // 1760 -> shows X: 1120..2400 (pure East)
    yMin: 880,          // 880 -> shows Y: 520..1240 (pure North)
    yMax: F_VIEW_CAM.y, // 1350 -> shows Y: 990..1710 (pure 04A-A / East)
    y: F_VIEW_CAM.y,
  };
  const DEFAULT_SEAM_FEATHER = { xStart: 1480, xEnd: 1580 };
  const DEFAULT_NORTH_SEAM_FEATHER = { yStart: 1030, yEnd: 1120 };
  const ACTIVE_04A_PROP_TYPES = new Set(["collection_tower", "hut", "cargo_sacks"]);

  // Living storybook world-life props rendered in 04C (East clearing, bridge & windmill plaza)
  // Uses existing verified Muse assets; intentionally tucked beside edges/clearings without blocking paths.
  const STORY_PROPS_04C = [
    // Bridge & plaza framing lantern posts (warm light pools, clear of windmill door!)
    { img: "bridgeLanternPost", x: 752, y: 1368, h: 98, anchorY: 0.96, light: { r: 84, color: "rgba(255, 224, 148, 0.24)", oy: -72 } },
    { img: "bridgeLanternPost", x: 1282, y: 1404, h: 94, anchorY: 0.96, light: { r: 82, color: "rgba(255, 220, 140, 0.24)", oy: -68 } },
    // Crossroads signpost & rustic props tucked cleanly off main roads
    { img: "sign", x: 896, y: 1258, h: 78, anchorY: 0.94 },
    { img: "fenceBroken", x: 544, y: 1554, h: 58, anchorY: 0.96 },
    // Gatherable river herbs & subtle cliff ore glint nodes
    { img: "dewHerbNode", x: 794, y: 1510, h: 52, anchorY: 0.95, sway: 1.0, glint: true },
    { img: "dewHerbNode", x: 1624, y: 1396, h: 50, anchorY: 0.95, sway: 1.1, glint: true },
    { img: "copperOreNode", x: 1682, y: 1196, h: 48, anchorY: 0.92, glint: true },
    // East clearing focal landmark: ancient mossy stone waystone shrine!
    { img: "eastWaystoneShrine", x: 1966, y: 1244, h: 224, anchorY: 0.9688, light: { r: 108, color: "rgba(116, 228, 240, 0.34)", oy: -124 } },
    // East clearing camp & lantern waystones (clear focal point!)
    { img: "bridgeLanternPost", x: 1844, y: 1244, h: 102, anchorY: 0.96, light: { r: 96, color: "rgba(255, 226, 152, 0.28)", oy: -76 } },
    { img: "bridgeLanternPost", x: 2028, y: 1376, h: 98, anchorY: 0.96, light: { r: 92, color: "rgba(255, 218, 138, 0.26)", oy: -72 } },
    { img: "terraceCargoSacks", x: 1796, y: 1266, h: 70, anchorY: 0.9688 },
    { img: "logsA", x: 1764, y: 1296, h: 54, anchorY: 0.96 },
    { img: "logsB", x: 1862, y: 1398, h: 60, anchorY: 0.96 },
    { img: "stump", x: 1924, y: 1228, h: 50, anchorY: 0.96 },
    { img: "sign", x: 2158, y: 1272, h: 80, anchorY: 0.94, label: "東の古道" },
    { img: "copperOreNode", x: 2106, y: 1226, h: 50, anchorY: 0.92, glint: true },
  ];

  // Key design landmarks (WORLD_AND_LEVEL_DESIGN.md exact U coordinates)
  const LANDMARKS = {
    A: { x: 400, y: 1510, label: "着き場 A" },
    F: { x: 950, y: 1350, radius: 160, label: "分岐広場 F" },
    T: { x: 1380, y: 1370, radius: 150, label: "集荷塔 T" },
    T_PANORAMA: { x: 1100, y: 1240, label: "集荷塔全景" },
    N1: { x: 1250, y: 790, label: "北尾根 N1" },
    S1: { x: 1430, y: 1780, label: "南水辺 S1" },
    WIND_BANNER: { x: 1222, y: 1128 },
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
  function westBrookHalfW(y) {
    return 28 + Math.sin((y - 1220) * 0.013) * 5 + Math.cos((y - 1460) * 0.022) * 2.5;
  }
  const WEST_BRIDGE = { xLeft: 616, xRight: 728, yTop: 1384, yBottom: 1474 };

  // Lower south shallow water channel flowing from boat cove (1180, 1540) past S1
  function southStreamCenterX(y) {
    if (y <= 1580) return 1196;
    if (y <= 1885) return 1196 + Math.sin((y - 1580) * 0.011) * 12 + smoothstep(1820, 1885, y) * 18;
    return 1214 + (y - 1885) * 1.45;
  }
  function isInSouthWater(x, y) {
    // Boat cove right beneath retaining wall flume at (1180..1276, 1510..1616)
    if (x >= 1150 && x <= 1276 && y >= 1510 && y <= 1616) return true;
    // South channel running down west edge of S1, then smoothly curving east along y ~ 1920..1990
    if (y >= 1580 && y <= 1895) {
      const cx = southStreamCenterX(y);
      if (Math.abs(x - cx) < 28) return true;
    }
    if (y > 1895 && y <= 2010 && x >= 1175 && x <= 1850) {
      const curveLift = x < 1265 ? smoothstep(1265, 1185, x) * 22 : 0;
      const bankTop = 1916 + Math.sin((x - 1300) * 0.008) * 10 - curveLift;
      if (y >= bankTop && y <= bankTop + 72) return true;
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
    { type: "cargo_sacks", img: "terraceCargoSacks", x: 1440, y: 1356, h: 86, anchorY: 0.9688, collide: { rx: 24, ry: 12, ox: 0, oy: -5 }, elev: 0 },
    { type: "logs", img: "logsA", x: 1502, y: 1346, h: 66, anchorY: 0.96, collide: { rx: 22, ry: 10, ox: 0, oy: -4 }, elev: 0 },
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
    { type: "tree", img: "treeTall", x: 152, y: 1548, h: 356, anchorY: 0.96, collide: { rx: 28, ry: 14 }, sway: 0.95, fade: true, elev: 0, flipX: true },
    { type: "tree", img: "treeWind", x: 752, y: 1126, h: 348, anchorY: 0.96, collide: { rx: 26, ry: 14 }, sway: 1.3, fade: true, elev: 0, flipX: true },
    { type: "tree", img: "treeWind", x: 924, y: 632, h: 372, anchorY: 0.96, collide: { rx: 28, ry: 14 }, sway: 1.5, fade: true, elev: 96 },
    { type: "tree", img: "treeTall", x: 1606, y: 640, h: 416, anchorY: 0.96, collide: { rx: 30, ry: 15 }, sway: 1.05, fade: true, elev: 96, flipX: true },
    { type: "tree", img: "treeBroad", x: 1546, y: 1260, h: 366, anchorY: 0.96, collide: { rx: 30, ry: 15 }, sway: 0.85, fade: true, elev: 0 },
    { type: "tree", img: "treeTall", x: 970, y: 1854, h: 376, anchorY: 0.96, collide: { rx: 28, ry: 14 }, sway: 1.0, fade: true, elev: -72 },
    { type: "tree", img: "treeBroad", x: 1710, y: 1620, h: 364, anchorY: 0.96, collide: { rx: 30, ry: 15 }, sway: 0.9, fade: true, elev: -72 },
    { type: "tree", img: "treeWind", x: 1852, y: 1742, h: 346, anchorY: 0.96, collide: { rx: 28, ry: 14 }, sway: 1.2, fade: true, elev: -72, flipX: true },

    // Decorative flat stones, pebbles, flora & waterside reeds (non-blocking)
    { type: "flatStones", img: "flatStones", x: 1126, y: 1574, h: 58, anchorY: 0.86 },
    { type: "flatStones", img: "flatStones", x: 1262, y: 1638, h: 58, anchorY: 0.86 },
    { type: "boulder", img: "boulders", x: 820, y: 1092, h: 86, anchorY: 0.90 },
    { type: "bush", img: "bush", x: 1696, y: 1096, h: 84, anchorY: 0.92, sway: 0.9 },
    { type: "boulder", img: "boulders", x: 948, y: 1528, h: 80, anchorY: 0.90 },
    { type: "bush", img: "bush", x: 1784, y: 1534, h: 82, anchorY: 0.92, sway: 0.9 },
    { type: "pebble", img: "slatePebblesA", x: 882, y: 1310, h: 40, anchorY: 0.96 },
    { type: "pebble", img: "slatePebblesC", x: 1024, y: 1396, h: 40, anchorY: 0.96 },
    { type: "pebble", img: "slatePebblesA", x: 1296, y: 1412, h: 40, anchorY: 0.96 },
    { type: "pebble", img: "slatePebblesC", x: 1068, y: 1538, h: 40, anchorY: 0.96 },
    { type: "pebble", img: "slatePebblesA", x: 1196, y: 924, h: 40, anchorY: 0.96 },

    // Clustered boulders, bushes & ferns wrapping cliff_96 and stone_wall_72 outer ends
    { type: "boulder", img: "boulders", x: 836, y: 1038, h: 86, anchorY: 0.90, flipX: true },
    { type: "boulder", img: "boulders", x: 846, y: 1110, h: 92, anchorY: 0.90, flipX: true },
    { type: "bush", img: "bush", x: 818, y: 1068, h: 84, anchorY: 0.92, sway: 0.9 },
    { type: "bush", img: "bush", x: 860, y: 1122, h: 78, anchorY: 0.92, sway: 0.95, flipX: true },
    { type: "plant", img: "fern", x: 834, y: 1130, h: 68, anchorY: 0.92, sway: 1.2 },
    { type: "plant", img: "fernFlower", x: 856, y: 1028, h: 66, anchorY: 0.92, sway: 1.3, flipX: true },
    { type: "boulder", img: "boulders", x: 1682, y: 1044, h: 88, anchorY: 0.90 },
    { type: "boulder", img: "boulders", x: 1668, y: 1114, h: 92, anchorY: 0.90, flipX: true },
    { type: "boulder", img: "boulders", x: 1714, y: 1106, h: 84, anchorY: 0.90 },
    { type: "bush", img: "bush", x: 1654, y: 1126, h: 80, anchorY: 0.92, sway: 0.9, flipX: true },
    { type: "plant", img: "fern", x: 1708, y: 1132, h: 70, anchorY: 0.92, sway: 1.2, flipX: true },
    { type: "plant", img: "fernFlower", x: 1660, y: 1026, h: 68, anchorY: 0.92, sway: 1.3 },
    { type: "boulder", img: "boulders", x: 964, y: 1554, h: 82, anchorY: 0.90, flipX: true },
    { type: "boulder", img: "boulders", x: 944, y: 1492, h: 76, anchorY: 0.90 },
    { type: "bush", img: "bush", x: 938, y: 1546, h: 82, anchorY: 0.92, sway: 0.85 },
    { type: "plant", img: "fern", x: 966, y: 1568, h: 66, anchorY: 0.92, sway: 1.1, flipX: true },
    { type: "plant", img: "fernFlower", x: 924, y: 1516, h: 64, anchorY: 0.92, sway: 1.1 },
    { type: "boulder", img: "boulders", x: 1744, y: 1556, h: 88, anchorY: 0.90 },
    { type: "boulder", img: "boulders", x: 1782, y: 1562, h: 84, anchorY: 0.90, flipX: true },
    { type: "boulder", img: "boulders", x: 1762, y: 1498, h: 80, anchorY: 0.90, flipX: true },
    { type: "bush", img: "bush", x: 1724, y: 1564, h: 80, anchorY: 0.92, sway: 0.9, flipX: true },
    { type: "plant", img: "fern", x: 1756, y: 1574, h: 68, anchorY: 0.92, sway: 1.2 },
    { type: "plant", img: "fernFlower", x: 1796, y: 1512, h: 66, anchorY: 0.92, sway: 1.2, flipX: true },

    // Waterside reeds, iris & sedge framing the thin brook and south water channel (anchored boulder/reed ends)
    { type: "boulder", img: "boulders", x: 646, y: 1166, h: 82, anchorY: 0.90 },
    { type: "boulder", img: "boulders", x: 718, y: 1178, h: 78, anchorY: 0.90, flipX: true },
    { type: "plant", img: "iris", x: 678, y: 1160, h: 74, anchorY: 0.94, sway: 1.3 },
    { type: "plant", img: "reeds", x: 664, y: 1172, h: 82, anchorY: 0.94, sway: 1.4 },
    { type: "plant", img: "reeds", x: 710, y: 1192, h: 84, anchorY: 0.94, sway: 1.4, flipX: true },
    { type: "plant", img: "sedge", x: 698, y: 1198, h: 70, anchorY: 0.94, sway: 1.3 },
    { type: "plant", img: "sedge", x: 644, y: 1204, h: 68, anchorY: 0.94, sway: 1.3 },
    { type: "pebble", img: "slatePebblesA", x: 654, y: 1214, h: 42, anchorY: 0.96 },
    { type: "plant", img: "reeds", x: 632, y: 1352, h: 82, anchorY: 0.94, sway: 1.5 },
    { type: "plant", img: "iris", x: 716, y: 1362, h: 72, anchorY: 0.94, sway: 1.3 },
    { type: "plant", img: "reeds", x: 636, y: 1510, h: 86, anchorY: 0.94, sway: 1.5 },
    { type: "plant", img: "sedge", x: 712, y: 1528, h: 70, anchorY: 0.94, sway: 1.4 },
    { type: "plant", img: "reeds", x: 642, y: 1648, h: 84, anchorY: 0.94, sway: 1.4 },
    { type: "plant", img: "iris", x: 676, y: 1676, h: 72, anchorY: 0.94, sway: 1.3 },
    { type: "plant", img: "sedge", x: 622, y: 1682, h: 70, anchorY: 0.94, sway: 1.3 },
    { type: "plant", img: "iris", x: 694, y: 1686, h: 72, anchorY: 0.94, sway: 1.3, flipX: true },
    { type: "flatStones", img: "flatStones", x: 660, y: 1696, h: 52, anchorY: 0.86 },
    { type: "boulder", img: "boulders", x: 626, y: 1708, h: 86, anchorY: 0.90 },
    { type: "boulder", img: "boulders", x: 696, y: 1716, h: 82, anchorY: 0.90, flipX: true },
    { type: "plant", img: "reeds", x: 658, y: 1724, h: 88, anchorY: 0.94, sway: 1.4, flipX: true },
    { type: "plant", img: "sedge", x: 664, y: 1738, h: 72, anchorY: 0.94, sway: 1.3 },
    { type: "plant", img: "reeds", x: 1146, y: 1598, h: 84, anchorY: 0.94, sway: 1.6 },
    { type: "plant", img: "iris", x: 1278, y: 1602, h: 74, anchorY: 0.94, sway: 1.3 },
    { type: "plant", img: "reeds", x: 1236, y: 1860, h: 88, anchorY: 0.94, sway: 1.6 },
    { type: "plant", img: "sedge", x: 1166, y: 1838, h: 72, anchorY: 0.94, sway: 1.4 },
    { type: "plant", img: "reeds", x: 1344, y: 1906, h: 88, anchorY: 0.94, sway: 1.5 },
    { type: "plant", img: "iris", x: 1478, y: 1904, h: 76, anchorY: 0.94, sway: 1.3 },
    { type: "plant", img: "reeds", x: 1594, y: 1900, h: 86, anchorY: 0.94, sway: 1.5 },
    { type: "plant", img: "reeds", x: 1746, y: 1918, h: 90, anchorY: 0.94, sway: 1.5 },
    { type: "plant", img: "sedge", x: 1770, y: 1940, h: 72, anchorY: 0.94, sway: 1.4 },
    { type: "plant", img: "sedge", x: 1812, y: 1948, h: 76, anchorY: 0.94, sway: 1.4 },
    { type: "plant", img: "reeds", x: 1796, y: 1962, h: 90, anchorY: 0.94, sway: 1.5 },
    { type: "plant", img: "iris", x: 1834, y: 1956, h: 74, anchorY: 0.94, sway: 1.4, flipX: true },
    { type: "boulder", img: "boulders", x: 1814, y: 1930, h: 86, anchorY: 0.90, flipX: true },
    { type: "boulder", img: "boulders", x: 1848, y: 1946, h: 82, anchorY: 0.90 },
    { type: "boulder", img: "boulders", x: 1858, y: 1966, h: 88, anchorY: 0.90 },

    // North cliff base tufts (softening cliff root to mid-terrace)
    { type: "plant", img: "sedge", x: 924, y: 1126, h: 66, anchorY: 0.94, sway: 1.2 },
    { type: "plant", img: "fern", x: 984, y: 1134, h: 64, anchorY: 0.92, sway: 1.3 },
    { type: "plant", img: "fernFlower", x: 1254, y: 1138, h: 68, anchorY: 0.92, sway: 1.4 },
    { type: "plant", img: "sedge", x: 1336, y: 1142, h: 66, anchorY: 0.94, sway: 1.3 },
    { type: "plant", img: "bush", x: 1482, y: 1138, h: 76, anchorY: 0.92, sway: 1.0 },
    { type: "plant", img: "fern", x: 1624, y: 1126, h: 68, anchorY: 0.92, sway: 1.3 },

    // Asymmetric clustered framing flora around A, F, T base, N1 boulders & S1 edges
    { type: "plant", img: "fern", x: 454, y: 1612, h: 62, anchorY: 0.92, sway: 1.1 },
    { type: "plant", img: "sedge", x: 512, y: 1588, h: 60, anchorY: 0.94, sway: 1.1, flipX: true },
    { type: "bush", img: "bush", x: 576, y: 1554, h: 78, anchorY: 0.92, sway: 0.9 },
    { type: "plant", img: "fernFlower", x: 560, y: 1576, h: 62, anchorY: 0.92, sway: 1.2, flipX: true },
    { type: "pebble", img: "slatePebblesA", x: 486, y: 1614, h: 36, anchorY: 0.96 },
    { type: "pebble", img: "slatePebblesC", x: 368, y: 1622, h: 38, anchorY: 0.96 },
    { type: "plant", img: "fernFlower", x: 348, y: 1412, h: 68, anchorY: 0.92, sway: 1.1 },
    { type: "bush", img: "bush", x: 292, y: 1384, h: 82, anchorY: 0.92, sway: 0.9, flipX: true },
    { type: "plant", img: "fern", x: 472, y: 1296, h: 66, anchorY: 0.92, sway: 1.1, flipX: true },
    { type: "bush", img: "bush", x: 526, y: 1262, h: 82, anchorY: 0.92, sway: 0.9 },

    { type: "bush", img: "bush", x: 778, y: 1292, h: 82, anchorY: 0.92, sway: 0.9, flipX: true },
    { type: "plant", img: "fernFlower", x: 794, y: 1318, h: 66, anchorY: 0.92, sway: 1.1 },
    { type: "plant", img: "fern", x: 846, y: 1446, h: 68, anchorY: 0.92, sway: 1.0, flipX: true },
    { type: "pebble", img: "slatePebblesA", x: 896, y: 1438, h: 38, anchorY: 0.96 },
    { type: "plant", img: "fern", x: 1178, y: 1188, h: 66, anchorY: 0.92, sway: 1.1 },
    { type: "bush", img: "bush", x: 1298, y: 1204, h: 78, anchorY: 0.92, sway: 0.9, flipX: true },
    { type: "pebble", img: "slatePebblesC", x: 1326, y: 1346, h: 38, anchorY: 0.96 },
    { type: "plant", img: "sedge", x: 1318, y: 1336, h: 58, anchorY: 0.94, sway: 1.0 },
    { type: "pebble", img: "slatePebblesA", x: 1428, y: 1342, h: 36, anchorY: 0.96, flipX: true },
    { type: "plant", img: "fern", x: 1476, y: 1412, h: 66, anchorY: 0.92, sway: 1.0, flipX: true },
    { type: "bush", img: "bush", x: 1528, y: 1396, h: 82, anchorY: 0.92, sway: 0.9 },

    { type: "plant", img: "fern", x: 1112, y: 774, h: 62, anchorY: 0.92, sway: 1.5 },
    { type: "pebble", img: "slatePebblesA", x: 1158, y: 778, h: 36, anchorY: 0.96 },
    { type: "plant", img: "fernFlower", x: 1342, y: 846, h: 66, anchorY: 0.92, sway: 1.6, flipX: true },
    { type: "pebble", img: "slatePebblesC", x: 1392, y: 848, h: 38, anchorY: 0.96 },
    { type: "bush", img: "bush", x: 954, y: 886, h: 78, anchorY: 0.92, sway: 1.4 },
    { type: "plant", img: "fern", x: 1012, y: 890, h: 64, anchorY: 0.92, sway: 1.6, flipX: true },
    { type: "plant", img: "fernFlower", x: 1460, y: 706, h: 64, anchorY: 0.92, sway: 1.6 },
    { type: "pebble", img: "slatePebblesA", x: 1506, y: 710, h: 38, anchorY: 0.96, flipX: true },
    { type: "bush", img: "bush", x: 912, y: 724, h: 84, anchorY: 0.92, sway: 1.4, flipX: true },
    { type: "plant", img: "fern", x: 1554, y: 664, h: 68, anchorY: 0.92, sway: 1.5 },

    { type: "plant", img: "fern", x: 1292, y: 1680, h: 64, anchorY: 0.92, sway: 1.1 },
    { type: "pebble", img: "slatePebblesC", x: 1338, y: 1682, h: 38, anchorY: 0.96 },
    { type: "plant", img: "fernFlower", x: 1564, y: 1712, h: 66, anchorY: 0.92, sway: 1.2, flipX: true },
    { type: "pebble", img: "slatePebblesA", x: 1614, y: 1712, h: 38, anchorY: 0.96 },
    { type: "bush", img: "bush", x: 1676, y: 1678, h: 82, anchorY: 0.92, sway: 0.9, flipX: true },
    { type: "bush", img: "bush", x: 1728, y: 1858, h: 84, anchorY: 0.92, sway: 1.0 },
    { type: "plant", img: "fernFlower", x: 1688, y: 1874, h: 68, anchorY: 0.92, sway: 1.2 },
    { type: "plant", img: "sedge", x: 1038, y: 1872, h: 70, anchorY: 0.94, sway: 1.1, flipX: true },
    { type: "bush", img: "bush", x: 1018, y: 1834, h: 82, anchorY: 0.92, sway: 0.9 },

    // Wind-swept ridge flora & meadow shrubs
    { type: "plant", img: "fernFlower", x: 1004, y: 980, h: 70, anchorY: 0.92, sway: 1.8 },
    { type: "plant", img: "fern", x: 1240, y: 988, h: 68, anchorY: 0.92, sway: 1.8 },
    { type: "plant", img: "bush", x: 1390, y: 974, h: 82, anchorY: 0.92, sway: 1.4 },
    { type: "plant", img: "fernFlower", x: 1540, y: 896, h: 72, anchorY: 0.92, sway: 1.7 },
    { type: "plant", img: "bush", x: 874, y: 1430, h: 80, anchorY: 0.92, sway: 0.8 },
    { type: "plant", img: "fernFlower", x: 1492, y: 1424, h: 72, anchorY: 0.92, sway: 1.0 },
  ];

  // Unified zone + elevation lookup (drives rendering, walkability, and cross-elevation combat lock)
  function getZoneInfo(x, y, mode = (state ? state.mode : "03b")) {
    if (x < 180 || x > WORLD_W - 140 || y < 520 || y > 2020) {
      return { zone: "void", elev: null, walkable: false };
    }

    // 1. North Upper Terrace (+96 U) and North Stair
    const nTop = northCliffTopY(x);
    const nBase = northCliffBaseY(x);
    const northMaxX = mode === "04c" ? F_VIEW_BOUNDS.xMax : 1700;
    if (x >= 840 && x <= northMaxX && y >= 560 && y <= nBase) {
      if (y <= nTop) {
        return { zone: "upper_N1", elev: 96, walkable: true };
      }
      if (x >= NORTH_STAIR.xMin && x <= NORTH_STAIR.xMax) {
        const t = clamp((nBase - y) / (nBase - nTop), 0, 1);
        return { zone: "stair_north", elev: t * 96, walkable: true };
      }
      return { zone: "cliff_north", elev: null, walkable: false };
    }
    if (mode === "04c" && x > northMaxX && x <= WORLD_W && y >= nTop && y <= nBase) {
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
    if (mode === "04c" && x > 1800 && x <= WORLD_W && y >= sTop && y < sBase) {
      return { zone: "wall_south", elev: null, walkable: false };
    }

    // 3. Mid Terrace (0 U): Arrival A -> Bridge -> Crossroads F -> Tower T (-> East extension in 04C)
    const inWestMeadow = x >= 220 && x <= 960 && y >= 1210 - 95 * smoothstep(540, 960, x) && y <= 1650 - 155 * smoothstep(700, 960, x);
    const eastMaxX = mode === "04c" ? 2260 : 1560;
    const inEastMeadow = x >= 940 && x <= eastMaxX && y >= nBase && y <= sTop;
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
        if (Math.abs(x - bx) < westBrookHalfW(y)) {
          return { zone: "water_brook", elev: 0, walkable: false };
        }
      }
      return { zone: "mid", elev: 0, walkable: true };
    }

    return { zone: "border", elev: null, walkable: false };
  }

  function getElevation(x, y, mode = (state ? state.mode : "03b")) {
    return getZoneInfo(x, y, mode).elev;
  }

  function activeProps(mode = "03b") {
    if (mode === "04a" || mode === "04c") {
      return PROPS.filter((p) => ACTIVE_04A_PROP_TYPES.has(p.type));
    }
    return PROPS;
  }

  let state = null;

  function isWalkable(x, y, radius = 16, mode = (state ? state.mode : "03b")) {
    // Check center + cardinal perimeter samples so player cannot clip into cliff edges or water
    const probes = radius > 0
      ? [[x, y], [x - radius * 0.7, y], [x + radius * 0.7, y], [x, y - radius * 0.7], [x, y + radius * 0.7]]
      : [[x, y]];
    for (const [px, py] of probes) {
      if (!getZoneInfo(px, py, mode).walkable) return false;
    }
    for (const p of activeProps(mode)) {
      if (!p.collide) continue;
      const cx = p.x + (p.collide.ox || 0);
      const cy = p.y + (p.collide.oy || 0);
      const dx = (x - cx) / (p.collide.rx + radius * 0.65);
      const dy = (y - cy) / (p.collide.ry + radius * 0.65);
      if (dx * dx + dy * dy < 1) return false;
    }
    return true;
  }

  function canInteractAcross(x1, y1, x2, y2, mode = (state ? state.mode : "03b")) {
    const z1 = getZoneInfo(x1, y1, mode);
    const z2 = getZoneInfo(x2, y2, mode);
    if (z1.elev === null || z2.elev === null) return false;
    // Disallow crossing between Mid (0) and Upper (+96) or Lower (-72) across cliff/wall
    if (Math.abs(z1.elev - z2.elev) > 48) return false;
    // Also verify straight segment does not pass through cliff/wall or boulders
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.max(2, Math.ceil(dist / 16));
    const props = activeProps(mode);
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const sx = x1 + (x2 - x1) * t;
      const sy = y1 + (y2 - y1) * t;
      const sz = getZoneInfo(sx, sy, mode);
      if (sz.zone === "cliff_north" || sz.zone === "wall_south" || sz.zone === "border" || sz.zone === "void") {
        return false;
      }
      for (const p of props) {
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
    WORLD_W, WORLD_H, VIEW_W, VIEW_H, LANDMARKS, PROPS, MANIFEST,
    BG_CANDIDATES, F_VIEW_CAM, F_VIEW_BOUNDS, EAST_VIEW_BOUNDS, NORTH_VIEW_BOUNDS,
    PAN_04C_BOUNDS, PAN_04C_CAM, DEFAULT_SEAM_FEATHER, DEFAULT_NORTH_SEAM_FEATHER,
    ACTIVE_04A_PROP_TYPES,
    NORTH_STAIR, SOUTH_STAIR, SOUTH_FORD, WEST_BRIDGE,
    northCliffBaseY, northCliffTopY, southWallTopY, southWallBaseY,
    westBrookCenterX, westBrookHalfW, southStreamCenterX, isInSouthWater,
    activeProps, getZoneInfo, getElevation, isWalkable, canInteractAcross, isInSafeZone,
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
    btnHudRestore: document.getElementById("btn-hud-restore"),
    btnCollision: document.getElementById("btn-collision-toggle"),
    btnPlayer: document.getElementById("btn-player-toggle"),
    heroBtns: Array.from(document.querySelectorAll("[data-hero]")),
    modeBtns: Array.from(document.querySelectorAll("[data-mode]")),
    o4aOnlyBtns: Array.from(document.querySelectorAll(".hud-04a-only")),
    cdAttack: document.getElementById("cd-attack"),
    cdDodge: document.getElementById("cd-dodge"),
  };

  const urlParams = (typeof location !== "undefined" && location.search)
    ? new URLSearchParams(location.search)
    : new URLSearchParams();
  const paramMode = urlParams.get("mode");
  const paramBg = urlParams.get("bg");
  const initialBg = (paramBg && ["none", "layout", "a", "b", "c"].includes(paramBg)) ? paramBg : "layout";
  const initialMode = (paramMode === "04a" || paramMode === "04c" || paramMode === "05" || paramMode === "03b")
    ? (paramMode === "05" ? "04c" : paramMode)
    : (paramBg && ["none", "layout", "a", "b", "c"].includes(paramBg) ? "04a" : "03b");

  const display = { cssW: VIEW_W, cssH: VIEW_H, bufW: VIEW_W, bufH: VIEW_H, dpr: 1, scale: 1 };
  const assets = {};
  const bgCache = {};
  let terrainCanvas = null;
  let collisionOverlayCanvas = null;
  let collisionOverlay04CCanvas = null;
  let eastMaskedCanvas = null;
  let eastMaskedKey = "";
  let northMaskedCanvas = null;
  let northMaskedKey = "";
  let paperPattern = null;

  state = {
    started: false,
    mode: initialMode,
    bgCandidate: initialBg,
    seamFeather: { ...DEFAULT_SEAM_FEATHER },
    collisionOverlay: false,
    showPlayer: true,
    heroVariant: (() => {
      const h = new URLSearchParams(window.location.search).get("hero");
      return (h === "b" || h === "old") ? h : "a";
    })(),
    hudVisible: true,
    clock: 0,
    sailAngle: 0,
    cam: (initialMode === "04a" || initialMode === "04c") ? { x: F_VIEW_CAM.x, y: F_VIEW_CAM.y } : { x: LANDMARKS.A.x, y: LANDMARKS.A.y },
    player: {
      x: LANDMARKS.A.x,
      y: LANDMARKS.A.y,
      vx: 0, vy: 0,
      speed: 215,
      hp: 128, maxHp: 128,
      dir: "e", facing: "se",
      moving: false, walkTime: 0,
      dest: null,
      attackCd: 0, attackAnim: 0, comboStep: 0, comboTimer: 0,
      squashX: 1, squashY: 1,
      lungeVx: 0, lungeVy: 0,
      stepDustTimer: 0,
      dodgeCd: 0, dodgeTimer: 0, dodgeDx: 1, dodgeDy: 0,
      ghostTimer: 0,
      invuln: 0, hurtFlash: 0,
    },
    courier: {
      x: 454, y: 1482,
      dir: "sw",
      bob: 0,
    },
    // Real-time game-feel state (game-feel skill: hit-stop + trauma shake decay on unscaled dt)
    hitStopTimer: 0,
    trauma: 0,
    shakeT: 0,
    shakeX: 0,
    shakeY: 0,
    enemies: [],
    projectiles: [],
    slashes: [],
    particles: [],
    ghosts: [],
    butterflies: [],
    birds: [],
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
      makeEnemy("moss_slime", 1356, 1778, "S1", -72, "s1_0"),
      makeEnemy("moss_slime", 1482, 1772, "S1", -72, "s1_1"),
      makeEnemy("moss_slime", 1410, 1848, "S1", -72, "s1_2"),
      makeEnemy("dew_wisp",   1548, 1802, "S1", -72, "s1_3"),
      // East Clearing (0 U, active in 04C live vertical slice!)
      makeEnemy("moss_slime", 1882, 1304, "E1", 0, "e1_0"),
      makeEnemy("moss_slime", 1978, 1344, "E1", 0, "e1_1"),
      makeEnemy("dew_wisp",   2046, 1286, "E1", 0, "e1_2"),
    ];
    state.motes = [];
    for (let i = 0; i < 64; i++) {
      state.motes.push({
        x: Math.random() * WORLD_W,
        y: Math.random() * WORLD_H,
        vx: 16 + Math.random() * 20,
        vy: -5 + Math.random() * 10,
        r: 1.5 + Math.random() * 2.4,
        phase: Math.random() * Math.PI * 2,
        gold: Math.random() < 0.55,
      });
    }
    state.butterflies = [];
    for (let i = 0; i < 7; i++) {
      const bx = i < 4 ? 760 + Math.random() * 680 : 1720 + Math.random() * 440;
      const by = 1180 + Math.random() * 300;
      state.butterflies.push({
        x: bx, y: by, homeX: bx, homeY: by,
        phase: Math.random() * Math.PI * 2,
        speed: 0.7 + Math.random() * 0.5,
        wingSpeed: 9 + Math.random() * 4,
        color: i % 2 === 0 ? "#fff9e4" : "#f7e39c",
      });
    }
    state.birds = [
      { x: 420, y: 1090, vx: 34, vy: -3, phase: 0.2, scale: 1.0 },
      { x: 1080, y: 1120, vx: 29, vy: 2, phase: 1.9, scale: 0.85 },
      { x: 1660, y: 1070, vx: 38, vy: -2, phase: 3.6, scale: 0.92 },
    ];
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
      squashX: 1, squashY: 1,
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

    // 1. Base gouache meadow washes (organic sunlit/shaded blending with zero hard rects)
    g.fillStyle = "#819476";
    g.fillRect(0, 0, WORLD_W, WORLD_H);

    const sunPat = assets.grassPainterlySun ? g.createPattern(assets.grassPainterlySun, "repeat") : null;
    if (sunPat) {
      sunPat.setTransform(new DOMMatrix().scale(0.5, 0.5));
      g.save();
      g.globalAlpha = 0.72;
      g.fillStyle = sunPat;
      g.fillRect(0, 0, WORLD_W, WORLD_H);
      g.restore();
    }

    // Organic soft-feathered mask for cool shaded forest margins & lower waterside terrace
    const shadePat = assets.grassPainterlyShade ? g.createPattern(assets.grassPainterlyShade, "repeat") : null;
    if (shadePat) {
      const shadeMask = document.createElement("canvas");
      shadeMask.width = WORLD_W; shadeMask.height = WORLD_H;
      const smg = shadeMask.getContext("2d");

      // Soft perimeter vignette gradients (no straight seams)
      const topGrad = smg.createLinearGradient(0, 320, 0, 680);
      topGrad.addColorStop(0, "rgba(255,255,255,1)");
      topGrad.addColorStop(1, "rgba(255,255,255,0)");
      smg.fillStyle = topGrad;
      smg.fillRect(0, 0, WORLD_W, 680);

      const botGrad = smg.createLinearGradient(0, 1420, 0, 1690);
      botGrad.addColorStop(0, "rgba(255,255,255,0)");
      botGrad.addColorStop(1, "rgba(255,255,255,0.92)");
      smg.fillStyle = botGrad;
      smg.fillRect(0, 1420, WORLD_W, WORLD_H - 1420);

      const leftGrad = smg.createLinearGradient(120, 0, 440, 0);
      leftGrad.addColorStop(0, "rgba(255,255,255,1)");
      leftGrad.addColorStop(1, "rgba(255,255,255,0)");
      smg.fillStyle = leftGrad;
      smg.fillRect(0, 0, 440, WORLD_H);

      const rightGrad = smg.createLinearGradient(1580, 0, 1900, 0);
      rightGrad.addColorStop(0, "rgba(255,255,255,0)");
      rightGrad.addColorStop(1, "rgba(255,255,255,1)");
      smg.fillStyle = rightGrad;
      smg.fillRect(1580, 0, WORLD_W - 1580, WORLD_H);

      // Large organic shade blobs around S1 waterside & northern ridge woods
      drawPainterlyBlob(smg, 1430, 1810, 410, 240, 0.05, 12, rnd, "#ffffff", 0.72, 36);
      drawPainterlyBlob(smg, 920, 620, 290, 180, -0.1, 10, rnd, "#ffffff", 0.70, 32);
      drawPainterlyBlob(smg, 1640, 620, 290, 180, 0.12, 10, rnd, "#ffffff", 0.70, 32);
      drawPainterlyBlob(smg, 240, 1440, 260, 240, 0.08, 10, rnd, "#ffffff", 0.78, 34);

      // Keep sunlit clearings A, F, T, N1 warm by softly carving shadeMask
      smg.save();
      smg.globalCompositeOperation = "destination-out";
      drawPainterlyBlob(smg, 430, 1500, 230, 160, -0.08, 10, rnd, "#ffffff", 0.78, 34);
      drawPainterlyBlob(smg, 950, 1340, 270, 190, 0.06, 10, rnd, "#ffffff", 0.85, 34);
      drawPainterlyBlob(smg, 1360, 1345, 240, 150, -0.05, 10, rnd, "#ffffff", 0.82, 30);
      drawPainterlyBlob(smg, 1255, 790, 300, 190, 0.04, 10, rnd, "#ffffff", 0.85, 32);
      smg.restore();

      const shadePaint = document.createElement("canvas");
      shadePaint.width = WORLD_W; shadePaint.height = WORLD_H;
      const spg = shadePaint.getContext("2d");
      spg.drawImage(shadeMask, 0, 0);
      spg.globalCompositeOperation = "source-in";
      shadePat.setTransform(new DOMMatrix().scale(0.55, 0.55));
      spg.fillStyle = shadePat;
      spg.fillRect(0, 0, WORLD_W, WORLD_H);

      g.save();
      g.globalAlpha = 0.60;
      g.drawImage(shadePaint, 0, 0);
      g.restore();
    }

    // Sunlit warm upland grass on N1 (+96 U), Mid plaza A -> F -> T (soft feathered blobs)
    drawPainterlyBlob(g, 1260, 785, 360, 220, -0.05, 12, rnd, "#b9bc82", 0.52, 30);
    drawPainterlyBlob(g, 950, 1340, 310, 200, 0.08, 12, rnd, "#b6bc84", 0.58, 28);
    drawPainterlyBlob(g, 1340, 1340, 270, 165, -0.1, 10, rnd, "#aeb47c", 0.54, 28);
    drawPainterlyBlob(g, 430, 1505, 280, 175, -0.12, 10, rnd, "#aeb47c", 0.54, 28);

    // Layered organic warm/cool gouache washes to break flat sage expanses across A, F, N1, S1
    const gouacheWashes = [
      [390, 1440, 190, 115, 0.14, "#bcc07e", 0.34, 26],
      [515, 1555, 155, 95, -0.18, "#6f8a73", 0.32, 24],
      [810, 1365, 185, 115, 0.10, "#688272", 0.30, 24],
      [1045, 1285, 175, 105, -0.12, "#c2c282", 0.32, 24],
      [1275, 1280, 165, 100, 0.08, "#6c8675", 0.28, 24],
      [1135, 760, 210, 125, -0.10, "#c0c080", 0.34, 26],
      [1395, 835, 195, 115, 0.14, "#6b8573", 0.32, 26],
      [1315, 1755, 220, 125, -0.08, "#5d7b7b", 0.34, 26],
      [1545, 1775, 200, 120, 0.12, "#9eac76", 0.28, 24],
      [1445, 1885, 210, 105, -0.06, "#567477", 0.34, 24],
    ];
    for (const [wx, wy, wrx, wry, wrot, wcol, walpha, wblur] of gouacheWashes) {
      drawPainterlyBlob(g, wx, wy, wrx, wry, wrot, 10, rnd, wcol, walpha, wblur);
    }

    // Lower terrace (-72 U) cool blue-green reflection tint (soft organic wash)
    drawPainterlyBlob(g, 1420, 1790, 410, 235, 0.04, 12, rnd, "#668886", 0.38, 34);

    // 2. Roads & Safe Plazas (warm ecru dirt path softened by grass_soil border)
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

    // Wide grass_soil shoulder so road borders melt into meadow grass
    const soilPaint = document.createElement("canvas");
    soilPaint.width = WORLD_W; soilPaint.height = WORLD_H;
    const spg2 = soilPaint.getContext("2d");
    spg2.save();
    spg2.filter = "blur(18px)";
    spg2.drawImage(roadMask, 0, 0);
    spg2.restore();
    spg2.globalCompositeOperation = "source-in";
    spg2.fillStyle = "#a3a776";
    spg2.fillRect(0, 0, WORLD_W, WORLD_H);
    if (assets.grassSoil) {
      const gsPat = spg2.createPattern(assets.grassSoil, "repeat");
      gsPat.setTransform(new DOMMatrix().scale(0.50, 0.50));
      spg2.globalCompositeOperation = "source-atop";
      spg2.globalAlpha = 0.78;
      spg2.fillStyle = gsPat;
      spg2.fillRect(0, 0, WORLD_W, WORLD_H);
    }
    g.save();
    g.globalAlpha = 0.78;
    g.drawImage(soilPaint, 0, 0);
    g.restore();

    const roadPaint = document.createElement("canvas");
    roadPaint.width = WORLD_W; roadPaint.height = WORLD_H;
    const rpg = roadPaint.getContext("2d");
    rpg.drawImage(roadMask, 0, 0);
    rpg.globalCompositeOperation = "source-in";
    rpg.fillStyle = "#dccaa3";
    rpg.fillRect(0, 0, WORLD_W, WORLD_H);
    if (assets.dirt) {
      const dPat = rpg.createPattern(assets.dirt, "repeat");
      dPat.setTransform(new DOMMatrix().scale(0.52, 0.52));
      rpg.globalCompositeOperation = "source-atop";
      rpg.globalAlpha = 0.62;
      rpg.fillStyle = dPat;
      rpg.fillRect(0, 0, WORLD_W, WORLD_H);
    }
    // Soft feathered dirt blend (halo + soft edge core)
    g.save();
    g.globalAlpha = 0.48;
    g.filter = "blur(10px)";
    g.drawImage(roadPaint, 0, 0);
    g.restore();
    g.save();
    g.globalAlpha = 0.84;
    g.filter = "blur(2.8px)";
    g.drawImage(roadPaint, 0, 0);
    g.restore();

    // Subtle natural warm cobble/pebble dabs around F plaza rim (replaces debug dashed circle)
    g.save();
    for (let i = 0; i < 34; i++) {
      const a = (i / 34) * Math.PI * 2 + (rnd() - 0.5) * 0.14;
      const rx = 132 + rnd() * 26;
      const ry = 104 + rnd() * 22;
      const px = LANDMARKS.F.x + Math.cos(a) * rx;
      const py = LANDMARKS.F.y + Math.sin(a) * ry;
      const pw = 5 + rnd() * 7;
      const ph = 3 + rnd() * 4;
      g.save();
      g.translate(px, py);
      g.rotate(a + Math.PI * 0.5 + (rnd() - 0.5) * 0.4);
      g.fillStyle = rnd() > 0.45
        ? `rgba(176, 162, 132, ${0.22 + rnd() * 0.16})`
        : `rgba(132, 122, 104, ${0.18 + rnd() * 0.14})`;
      g.beginPath();
      g.ellipse(0, 0, pw, ph, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    g.restore();

    // Subtle low-alpha micro grass-blade tufts & tiny muted wildflower dabs on meadow patches
    g.save();
    g.lineCap = "round";
    for (let i = 0; i < 420; i++) {
      const gx = 200 + rnd() * 1720;
      const gy = 560 + rnd() * 1380;
      const zi = getZoneInfo(gx, gy);
      if (!zi.walkable || zi.zone === "stair_north" || zi.zone === "stair_south") continue;
      const dF = Math.hypot(gx - LANDMARKS.F.x, gy - LANDMARKS.F.y);
      if (dF < 118) continue;
      const bladeAlpha = 0.16 + rnd() * 0.14;
      g.strokeStyle = rnd() > 0.42
        ? `rgba(74, 98, 66, ${bladeAlpha})`
        : `rgba(154, 168, 104, ${bladeAlpha})`;
      g.lineWidth = 1.25;
      const h = 5 + rnd() * 5;
      g.beginPath();
      g.moveTo(gx, gy);
      g.lineTo(gx - 2 - rnd() * 2, gy - h);
      g.moveTo(gx + 2, gy + 1);
      g.lineTo(gx + 3 + rnd() * 2.5, gy - h * 0.85);
      g.stroke();
      if (rnd() < 0.24) {
        const flowerColors = [
          "rgba(244, 236, 198, 0.42)",
          "rgba(226, 206, 134, 0.40)",
          "rgba(182, 194, 224, 0.38)",
          "rgba(218, 168, 152, 0.34)",
        ];
        g.fillStyle = flowerColors[Math.floor(rnd() * flowerColors.length)];
        g.beginPath();
        g.arc(gx + (rnd() - 0.5) * 6, gy - h * 0.6, 1.5 + rnd() * 1.4, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.restore();

    // Diagonal cool slate-blue dappled tree/structure shadows (angled down-right) vs warm sun pockets
    const goboShadows = [
      [295, 1395, 155, 62, 0.45, 0.26, 12],
      [610, 1268, 175, 68, 0.46, 0.25, 12],
      [205, 1574, 150, 58, 0.44, 0.24, 12],
      [795, 1152, 145, 56, 0.46, 0.24, 11],
      [978, 668, 168, 66, 0.45, 0.26, 12],
      [1656, 682, 176, 68, 0.46, 0.26, 13],
      [1598, 1296, 155, 62, 0.45, 0.26, 12],
      [1022, 1888, 168, 64, 0.46, 0.25, 12],
      [1756, 1658, 172, 66, 0.44, 0.26, 12],
      [1895, 1768, 142, 56, 0.46, 0.24, 11],
      [1438, 1372, 126, 52, 0.47, 0.27, 11], // collection_tower angled cast shadow
      [312, 1718, 146, 58, 0.44, 0.27, 13],  // hut angled cast shadow
    ];
    for (const [gx, gy, rx, ry, rot, alpha, blurPx] of goboShadows) {
      drawPainterlyBlob(g, gx, gy, rx, ry, rot, 10, rnd, "rgba(52, 70, 106, 1)", alpha, blurPx);
    }
    // Warm sunlight pockets on clearings for color-temperature contrast
    for (const [sx, sy, rx, ry] of [[950, 1345, 165, 115], [1365, 1365, 135, 90], [1250, 790, 180, 115], [1430, 1775, 175, 110]]) {
      drawPainterlyBlob(g, sx, sy, rx, ry, -0.15, 8, rnd, "rgba(255, 244, 200, 1)", 0.14, 24);
    }

    // 3. West Brook & South Water Channel (textured with Muse water + wet stone/moss bank + soft faded cutoffs)
    const waterMask = document.createElement("canvas");
    waterMask.width = WORLD_W; waterMask.height = WORLD_H;
    const wmg = waterMask.getContext("2d");
    wmg.fillStyle = "#ffffff";
    wmg.lineCap = "round";
    // West thin brook with gentle width variation
    wmg.beginPath();
    for (let y = 1140; y <= 1740; y += 14) {
      const x = westBrookCenterX(y) - westBrookHalfW(y);
      if (y === 1140) wmg.moveTo(x, y); else wmg.lineTo(x, y);
    }
    for (let y = 1740; y >= 1140; y -= 14) {
      wmg.lineTo(westBrookCenterX(y) + westBrookHalfW(y), y);
    }
    wmg.closePath();
    wmg.fill();
    // South cove + channel (smooth sweeping curve matching isInSouthWater)
    wmg.beginPath();
    wmg.roundRect(1148, 1506, 130, 112, 26);
    wmg.fill();
    wmg.lineWidth = 54;
    wmg.lineJoin = "round";
    wmg.strokeStyle = "#ffffff";
    strokeSmoothPath(wmg, [
      [1196, 1570],
      [1202, 1685],
      [1196, 1795],
      [1204, 1878],
      [1234, 1928],
      [1306, 1948],
      [1430, 1950],
      [1635, 1946],
      [1845, 1952],
    ]);
    wmg.stroke();

    // Softly dissolve brook top/bottom & south stream right end behind boulders/reeds
    wmg.save();
    wmg.globalCompositeOperation = "destination-out";
    const brookTopFade = wmg.createLinearGradient(0, 1135, 0, 1218);
    brookTopFade.addColorStop(0, "rgba(255,255,255,1)");
    brookTopFade.addColorStop(1, "rgba(255,255,255,0)");
    wmg.fillStyle = brookTopFade;
    wmg.fillRect(580, 1130, 220, 95);

    const brookBotFade = wmg.createLinearGradient(0, 1648, 0, 1745);
    brookBotFade.addColorStop(0, "rgba(255,255,255,0)");
    brookBotFade.addColorStop(1, "rgba(255,255,255,1)");
    wmg.fillStyle = brookBotFade;
    wmg.fillRect(560, 1648, 220, 110);

    const southEndFade = wmg.createLinearGradient(1745, 0, 1865, 0);
    southEndFade.addColorStop(0, "rgba(255,255,255,0)");
    southEndFade.addColorStop(1, "rgba(255,255,255,1)");
    wmg.fillStyle = southEndFade;
    wmg.fillRect(1745, 1860, 150, 160);
    wmg.restore();

    // Wet-stone / moss bank rim surrounding brook, cove, and south stream
    const bankPaint = document.createElement("canvas");
    bankPaint.width = WORLD_W; bankPaint.height = WORLD_H;
    const bpg = bankPaint.getContext("2d");
    bpg.save();
    bpg.filter = "blur(9px)";
    bpg.drawImage(waterMask, 0, 0);
    bpg.restore();
    bpg.globalCompositeOperation = "source-in";
    bpg.fillStyle = "#566a5c";
    bpg.fillRect(0, 0, WORLD_W, WORLD_H);
    g.save();
    g.globalAlpha = 0.56;
    g.drawImage(bankPaint, 0, 0);
    g.restore();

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
    // Wet stone shore border + water surface
    g.save();
    g.globalAlpha = 0.44;
    g.filter = "blur(6px)";
    g.drawImage(waterMask, 0, 0);
    g.restore();
    g.drawImage(waterPaint, 0, 0);

    // Short, staggered, broken organic shimmer dashes along brook and south creek
    g.save();
    g.lineCap = "round";
    for (let y = 1205; y <= 1670; y += 18 + Math.floor(rnd() * 14)) {
      if (y > WEST_BRIDGE.yTop - 8 && y < WEST_BRIDGE.yBottom + 8) continue;
      const lane = (rnd() - 0.5) * 2 * (westBrookHalfW(y) - 7);
      const len = 10 + rnd() * 16;
      const x0 = westBrookCenterX(y) + lane;
      const x1 = westBrookCenterX(y + len) + lane + (rnd() - 0.5) * 3.5;
      g.strokeStyle = `rgba(234, 250, 254, ${(0.28 + rnd() * 0.14).toFixed(2)})`;
      g.lineWidth = 1.1 + rnd() * 0.7;
      g.beginPath();
      g.moveTo(x0, y);
      g.quadraticCurveTo((x0 + x1) * 0.5 + (rnd() - 0.5) * 4, y + len * 0.5, x1, y + len);
      g.stroke();
    }
    for (let y = 1618; y <= 1872; y += 20 + Math.floor(rnd() * 16)) {
      if (y > SOUTH_FORD.yMin - 6 && y < SOUTH_FORD.yMax + 6) continue;
      const lane = (rnd() - 0.5) * 32;
      const len = 11 + rnd() * 16;
      const x0 = southStreamCenterX(y) + lane;
      const x1 = southStreamCenterX(y + len) + lane + (rnd() - 0.5) * 4;
      g.strokeStyle = `rgba(234, 250, 254, ${(0.28 + rnd() * 0.14).toFixed(2)})`;
      g.lineWidth = 1.1 + rnd() * 0.7;
      g.beginPath();
      g.moveTo(x0, y);
      g.quadraticCurveTo((x0 + x1) * 0.5 + (rnd() - 0.5) * 4, y + len * 0.5, x1, y + len);
      g.stroke();
    }
    for (let x = 1236; x <= 1796; x += 24 + Math.floor(rnd() * 18)) {
      const curveLift = x < 1265 ? smoothstep(1265, 1185, x) * 22 : 0;
      const bankCenter = 1950 + Math.sin((x - 1300) * 0.008) * 10 - curveLift;
      const lane = (rnd() - 0.5) * 30;
      const len = 12 + rnd() * 18;
      const y0 = bankCenter + lane;
      const y1 = bankCenter + lane + (rnd() - 0.5) * 4;
      g.strokeStyle = `rgba(234, 250, 254, ${(0.28 + rnd() * 0.14).toFixed(2)})`;
      g.lineWidth = 1.1 + rnd() * 0.7;
      g.beginPath();
      g.moveTo(x, y0);
      g.quadraticCurveTo(x + len * 0.5, (y0 + y1) * 0.5 + (rnd() - 0.5) * 3.5, x + len, y1);
      g.stroke();
    }
    g.restore();

    // 4. North 96 U Cliff Wall + Stone Stairs (batch10 modular sprites)
    drawNorthCliffAndStair(g);

    // 5. South 72 U Stone Retaining Wall + Stone Stairs + Ford (batch10 modular sprites)
    drawSouthWallStairAndFord(g);

    // 6. Soft soil/moss aprons + stronger dual-layer contact shadows beneath trees, boulders, fences, hut, and tower
    for (const p of PROPS) {
      if (p.type === "tree" || p.type === "boulder" || p.type === "fence" || p.type === "hut" || p.type === "collection_tower") {
        const apronRx = p.type === "hut" ? 112 : p.type === "collection_tower" ? 76 : p.type === "fence" ? 32 : (p.h || 70) * 0.24;
        const apronRy = apronRx * 0.42;
        const apronCol = p.type === "collection_tower" || p.type === "hut" ? "#7e785a" : "#787c5a";
        drawPainterlyBlob(g, p.x, p.y + 2, apronRx, apronRy, 0.08, 8, rnd, apronCol, 0.32, 8);
      }
      if (p.type === "collection_tower") {
        drawContactShadow(g, p.x + 2, p.y + 2, 74, 24, 0.42);
        drawContactShadow(g, p.x + 18, p.y + 8, 92, 30, 0.26);
      } else if (p.type === "hut") {
        drawContactShadow(g, p.x + 2, p.y + 2, 114, 38, 0.40);
        drawContactShadow(g, p.x + 22, p.y + 10, 134, 44, 0.26);
      } else if (p.type === "fence") {
        drawContactShadow(g, p.x + 6, p.y + 3, 28, 10, 0.32);
      } else {
        drawContactShadow(g, p.x + 10, p.y + 4, (p.h || 70) * 0.34, (p.h || 70) * 0.11, 0.24);
      }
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

  function drawTiledWallSegment(g, img, cx, cy, dw, dh, angle, flipX) {
    g.save();
    g.translate(cx, cy);
    g.rotate(angle);
    if (flipX) g.scale(-1, 1);
    g.drawImage(img, -dw * 0.5, -dh * 0.9844, dw, dh);
    g.restore();
  }

  function drawNorthCliffAndStair(g) {
    const xStart = 835, xEnd = 1705, step = 12;
    const stairCx = (NORTH_STAIR.xMin + NORTH_STAIR.xMax) * 0.5;

    // Soft blue-violet AO shadow along cliff root (根元の柔らかい青紫AO)
    g.save();
    g.fillStyle = "rgba(48, 54, 88, 0.38)";
    g.beginPath();
    for (let x = xStart; x <= xEnd; x += step) {
      const yb = northCliffBaseY(x);
      if (x === xStart) g.moveTo(x, yb - 4); else g.lineTo(x, yb - 4);
    }
    for (let x = xEnd; x >= xStart; x -= step) {
      g.lineTo(x, northCliffBaseY(x) + 24);
    }
    g.closePath();
    g.filter = "blur(7px)";
    g.fill();
    g.restore();

    // 96 U Cliff Wall via Muse batch10 terrace_cliff_96 (rendered to temp layer for soft outer fades)
    const cliffImg = assets.terraceCliff96;
    if (cliffImg) {
      const dw = 512, dh = 256;
      const bufX0 = 760, bufY0 = 860, bufW = 1000, bufH = 340;
      const cb = document.createElement("canvas");
      cb.width = bufW; cb.height = bufH;
      const cg = cb.getContext("2d");
      cg.translate(-bufX0, -bufY0);

      // Left cliff segment tucked behind stair's left curb (clipped x <= stairCx)
      cg.save();
      cg.beginPath();
      cg.rect(bufX0, bufY0, stairCx - bufX0, bufH);
      cg.clip();
      const lAngle = Math.atan2(northCliffBaseY(1020) - northCliffBaseY(820), 200);
      drawTiledWallSegment(cg, cliffImg, 885, northCliffBaseY(885) + 6, dw, dh, lAngle, false);
      cg.restore();

      // Right cliff segments overlapping seamlessly along curve (clipped x >= stairCx)
      cg.save();
      cg.beginPath();
      cg.rect(stairCx, bufY0, bufX0 + bufW - stairCx, bufH);
      cg.clip();
      const r1Angle = Math.atan2(northCliffBaseY(1440) - northCliffBaseY(1180), 260);
      drawTiledWallSegment(cg, cliffImg, 1320, northCliffBaseY(1320) + 6, dw, dh, r1Angle, false);
      const r2Angle = Math.atan2(northCliffBaseY(1690) - northCliffBaseY(1430), 260);
      drawTiledWallSegment(cg, cliffImg, 1545, northCliffBaseY(1545) + 6, dw, dh, r2Angle, true);
      cg.restore();

      // Softly fade far outer left/right ends into surrounding forest terrain (no straight clip edge)
      cg.save();
      cg.globalCompositeOperation = "destination-out";
      const fadeL = cg.createLinearGradient(760, 0, 848, 0);
      fadeL.addColorStop(0, "rgba(255,255,255,1)");
      fadeL.addColorStop(1, "rgba(255,255,255,0)");
      cg.fillStyle = fadeL;
      cg.fillRect(760, bufY0, 92, bufH);
      const fadeR = cg.createLinearGradient(1660, 0, 1745, 0);
      fadeR.addColorStop(0, "rgba(255,255,255,0)");
      fadeR.addColorStop(1, "rgba(255,255,255,1)");
      cg.fillStyle = fadeR;
      cg.fillRect(1660, bufY0, 100, bufH);
      cg.restore();

      g.drawImage(cb, bufX0, bufY0);
    }

    // North Stone Staircase via Muse batch10 terrace_stone_stair (width ~220 U matching 180 U walkable)
    const stairImg = assets.terraceStoneStair;
    if (stairImg) {
      const stairW = 220, stairH = 220;
      const sy = northCliffBaseY(stairCx) + 6;
      drawContactShadow(g, stairCx, sy + 4, 102, 16, 0.28);
      g.drawImage(stairImg, stairCx - stairW * 0.5, sy - stairH * 0.9688, stairW, stairH);
    }
  }

  function drawSouthWallStairAndFord(g) {
    const xStart = 950, xEnd = 1805, step = 12;
    const stairCx = (SOUTH_STAIR.xMin + SOUTH_STAIR.xMax) * 0.5;

    // Soft blue-violet AO shadow along retaining wall base + wet moisture shadow at cove
    g.save();
    g.fillStyle = "rgba(44, 52, 82, 0.36)";
    g.beginPath();
    for (let x = xStart; x <= xEnd; x += step) {
      const yb = southWallBaseY(x);
      if (x === xStart) g.moveTo(x, yb - 4); else g.lineTo(x, yb - 4);
    }
    for (let x = xEnd; x >= xStart; x -= step) {
      g.lineTo(x, southWallBaseY(x) + 22);
    }
    g.closePath();
    g.filter = "blur(6px)";
    g.fill();
    g.restore();

    // 72 U Stone Retaining Wall via Muse batch10 terrace_stone_wall_72 (soft outer fades)
    const wallImg = assets.terraceStoneWall72;
    if (wallImg) {
      const dw = 460, dh = 216;
      const bufX0 = 920, bufY0 = 1350, bufW = 910, bufH = 280;
      const wb = document.createElement("canvas");
      wb.width = bufW; wb.height = bufH;
      const wg = wb.getContext("2d");
      wg.translate(-bufX0, -bufY0);

      // Short western shoulder left of South Stair
      wg.save();
      wg.beginPath();
      wg.rect(bufX0, bufY0, stairCx - bufX0, bufH);
      wg.clip();
      const lAngle = Math.atan2(southWallBaseY(1050) - southWallBaseY(940), 110);
      drawTiledWallSegment(wg, wallImg, 920, southWallBaseY(920) + 4, dw, dh, lAngle, false);
      wg.restore();

      // Main retaining wall extending east of South Stair
      wg.save();
      wg.beginPath();
      wg.rect(stairCx, bufY0, bufX0 + bufW - stairCx, bufH);
      wg.clip();
      const r1Angle = Math.atan2(southWallBaseY(1430) - southWallBaseY(1150), 280);
      drawTiledWallSegment(wg, wallImg, 1280, southWallBaseY(1280) + 4, dw, dh, r1Angle, false);
      const r2Angle = Math.atan2(southWallBaseY(1780) - southWallBaseY(1470), 310);
      drawTiledWallSegment(wg, wallImg, 1605, southWallBaseY(1605) + 4, dw, dh, r2Angle, true);
      wg.restore();

      // Softly dissolve left/right wall terminations into grass & mossy boulders
      wg.save();
      wg.globalCompositeOperation = "destination-out";
      const fadeL = wg.createLinearGradient(935, 0, 978, 0);
      fadeL.addColorStop(0, "rgba(255,255,255,1)");
      fadeL.addColorStop(1, "rgba(255,255,255,0)");
      wg.fillStyle = fadeL;
      wg.fillRect(920, bufY0, 62, bufH);
      const fadeR = wg.createLinearGradient(1735, 0, 1815, 0);
      fadeR.addColorStop(0, "rgba(255,255,255,0)");
      fadeR.addColorStop(1, "rgba(255,255,255,1)");
      wg.fillStyle = fadeR;
      wg.fillRect(1735, bufY0, 95, bufH);
      wg.restore();

      g.drawImage(wb, bufX0, bufY0);
    }

    // South Stone Stair via Muse batch10 terrace_stone_stair (width ~204 U matching 168 U walkable)
    const stairImg = assets.terraceStoneStair;
    if (stairImg) {
      const stairW = 204, stairH = 192;
      const sy = southWallBaseY(stairCx) + 6;
      drawContactShadow(g, stairCx, sy + 4, 94, 15, 0.28);
      g.drawImage(stairImg, stairCx - stairW * 0.5, sy - stairH * 0.9688, stairW, stairH);
    }

    // Weathered watercolor timber/stone ford across south stream into S1
    const fordCx = (SOUTH_FORD.xMin + SOUTH_FORD.xMax) * 0.5;
    const fordCy = (SOUTH_FORD.yMin + SOUTH_FORD.yMax) * 0.5;
    const fordW = SOUTH_FORD.xMax - SOUTH_FORD.xMin;
    const fordH = SOUTH_FORD.yMax - SOUTH_FORD.yMin;
    drawContactShadow(g, fordCx + 2, fordCy + 6, fordW * 0.56, fordH * 0.44, 0.26);
    if (assets.bridgeFloor) {
      g.save();
      g.drawImage(assets.bridgeFloor, SOUTH_FORD.xMin - 4, SOUTH_FORD.yMin + 12, fordW + 8, fordH - 24);
      g.restore();
    }
    if (assets.flatStones) {
      g.save();
      g.globalAlpha = 0.72;
      g.drawImage(assets.flatStones, fordCx - 38, SOUTH_FORD.yMin - 24, 76, 28);
      g.drawImage(assets.flatStones, fordCx - 38, SOUTH_FORD.yMax - 2, 76, 28);
      g.restore();
    }
  }

  // ---------------------------------------------------------------------------
  // Lightweight Synthesized Web Audio SFX + Game-Feel Helpers (zero external files)
  // ---------------------------------------------------------------------------
  let audioCtx = null;
  function unlockAudio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
      return audioCtx;
    } catch (_) {
      return null;
    }
  }
  function playSfx(kind) {
    const ac = audioCtx;
    if (!ac || ac.state !== "running") return;
    const t = ac.currentTime;
    try {
      if (kind === "slash" || kind === "combo" || kind === "dodge") {
        const dur = kind === "dodge" ? 0.14 : (kind === "combo" ? 0.19 : 0.12);
        const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
        const ch = buf.getChannelData(0);
        for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
        const src = ac.createBufferSource();
        src.buffer = buf;
        const filt = ac.createBiquadFilter();
        filt.type = "bandpass";
        filt.frequency.setValueAtTime(kind === "dodge" ? 720 : (kind === "combo" ? 1350 : 980), t);
        filt.frequency.exponentialRampToValueAtTime(kind === "dodge" ? 280 : 320, t + dur);
        filt.Q.value = 1.6;
        const gain = ac.createGain();
        gain.gain.setValueAtTime(kind === "combo" ? 0.18 : 0.12, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
        src.connect(filt).connect(gain).connect(ac.destination);
        src.start(t);
      } else if (kind === "hit" || kind === "crit" || kind === "hurt") {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = kind === "crit" ? "triangle" : "sine";
        const f0 = kind === "crit" ? 310 : (kind === "hurt" ? 150 : 220);
        osc.frequency.setValueAtTime(f0, t);
        osc.frequency.exponentialRampToValueAtTime(52, t + (kind === "crit" ? 0.14 : 0.09));
        gain.gain.setValueAtTime(kind === "crit" ? 0.24 : 0.16, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + (kind === "crit" ? 0.15 : 0.1));
        osc.connect(gain).connect(ac.destination);
        osc.start(t);
        osc.stop(t + 0.16);
      } else if (kind === "defeat") {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(340, t);
        osc.frequency.exponentialRampToValueAtTime(680, t + 0.12);
        gain.gain.setValueAtTime(0.14, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
        osc.connect(gain).connect(ac.destination);
        osc.start(t);
        osc.stop(t + 0.19);
      }
    } catch (_) {}
  }

  function addTrauma(amount) {
    state.trauma = Math.min(1.0, state.trauma + Math.max(0, amount));
  }
  function triggerHitStop(duration) {
    state.hitStopTimer = Math.max(state.hitStopTimer, duration);
  }
  function spawnBurst(x, y, count, color, speedMin, speedMax, size = 3.2, life = 0.36, gravity = 180) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = speedMin + Math.random() * (speedMax - speedMin);
      state.particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 45,
        r: size * (0.65 + Math.random() * 0.7),
        color,
        life: life * (0.7 + Math.random() * 0.5),
        maxLife: life,
        gravity,
      });
    }
  }
  function spawnDust(x, y, count = 3) {
    for (let i = 0; i < count; i++) {
      state.particles.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 4,
        vx: (Math.random() - 0.5) * 34,
        vy: -14 - Math.random() * 22,
        r: 3 + Math.random() * 3.5,
        color: "rgba(232, 214, 174, 0.62)",
        life: 0.34,
        maxLife: 0.34,
        gravity: -18,
      });
    }
  }

  // ---------------------------------------------------------------------------
  // Combat, Player, and Enemy Update
  // ---------------------------------------------------------------------------
  const keys = new Set();
  let holdAttackKey = false;

  function triggerAttack() {
    const p = state.player;
    if (p.attackCd > 0) return;
    unlockAudio();

    const isFinisher = p.comboTimer > 0 && p.comboStep === 2;
    p.comboStep = p.comboTimer > 0 ? (p.comboStep + 1) % 3 : 1;
    p.comboTimer = 0.85;
    p.attackCd = isFinisher ? 0.42 : 0.28;
    p.attackAnim = 1.0;

    // Lunge & squash-stretch anticipation
    const dirVec = dirToVector(p.facing);
    const lungeSpd = isFinisher ? 260 : 155;
    p.lungeVx = dirVec.x * lungeSpd;
    p.lungeVy = dirVec.y * lungeSpd;
    p.squashX = isFinisher ? 1.24 : 1.14;
    p.squashY = isFinisher ? 0.80 : 0.88;
    spawnDust(p.x, p.y - 2, isFinisher ? 5 : 2);
    playSfx(isFinisher ? "combo" : "slash");

    const baseAngle = Math.atan2(dirVec.y, dirVec.x);
    state.slashes.push({
      x: p.x + dirVec.x * 16,
      y: p.y - 28 + dirVec.y * 8,
      angle: baseAngle,
      swingDir: (p.comboStep % 2 === 0) ? -1 : 1,
      finisher: isFinisher,
      t: 0,
      maxT: isFinisher ? 0.26 : 0.20,
    });

    const combatActive = state.mode === "03b" || state.mode === "04c";
    if (combatActive) {
      const pElev = getElevation(p.x, p.y, state.mode);
      const reach = (isFinisher ? 104 : 84);
      let hits = 0;
      let killed = false;
      for (const e of state.enemies) {
        if (e.dead) continue;
        if (state.mode === "04c" && e.zone !== "E1" && e.zone !== "N1") continue;
        if (pElev === null || Math.abs(pElev - e.homeElev) > 48) continue;
        if (!canInteractAcross(p.x, p.y, e.x, e.y, state.mode)) continue;
        const d = Math.hypot(e.x - p.x, e.y - p.y);
        if (d <= reach + e.radius) {
          hits++;
          const dmg = isFinisher ? 34 : 22;
          e.hp = Math.max(0, e.hp - dmg);
          e.hitFlash = 0.16;
          e.squashX = isFinisher ? 1.38 : 1.26;
          e.squashY = isFinisher ? 0.68 : 0.76;
          const nx = (e.x - p.x) / Math.max(1, d);
          const ny = (e.y - p.y) / Math.max(1, d);
          const knock = isFinisher ? 260 : 175;
          e.knockX = nx * knock;
          e.knockY = ny * knock;
          spawnBurst(e.x, e.y - 24, isFinisher ? 14 : 8, isFinisher ? "#ffe699" : "#d9f0a3", 70, isFinisher ? 240 : 170, isFinisher ? 4.2 : 3.0, 0.38);
          state.floats.push({
            x: e.x + (Math.random() - 0.5) * 14,
            y: e.y - 46,
            text: isFinisher ? `${dmg}!` : `-${dmg}`,
            color: isFinisher ? "#f0a024" : "#d45c36",
            scale: isFinisher ? 1.32 : 1.0,
            life: isFinisher ? 0.85 : 0.70,
          });
          if (e.hp <= 0) {
            e.dead = true;
            e.respawn = 9;
            e.telegraph = 0;
            killed = true;
            spawnBurst(e.x, e.y - 20, 18, "#9fd17b", 60, 210, 4.4, 0.52);
          }
        }
      }
      if (hits > 0) {
        triggerHitStop(isFinisher || killed ? 0.075 : 0.044);
        addTrauma(isFinisher || killed ? 0.58 : 0.32);
        playSfx(killed ? "defeat" : (isFinisher ? "crit" : "hit"));
      }
    }
  }

  function triggerDodge(padDx = 0, padDy = 0) {
    const p = state.player;
    if (p.dodgeCd > 0 || p.dodgeTimer > 0) return;
    unlockAudio();
    let dx = (keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0) - (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0) + padDx;
    let dy = (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0) - (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) + padDy;
    if (dx === 0 && dy === 0) {
      const v = dirToVector(p.facing);
      dx = v.x; dy = v.y;
    }
    const len = Math.hypot(dx, dy) || 1;
    p.dodgeDx = dx / len;
    p.dodgeDy = dy / len;
    p.dodgeTimer = 0.20;
    p.dodgeCd = 0.78;
    p.invuln = Math.max(p.invuln, 0.28);
    p.dest = null;
    p.squashX = 1.24;
    p.squashY = 0.80;
    p.ghostTimer = 0;
    spawnDust(p.x, p.y - 2, 6);
    addTrauma(0.10);
    playSfx("dodge");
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

  // Standard Gamepad polling (matches prototype-2d/src/game.js deadzone & bindings)
  let activePadIndex = null;
  let activePadId = null;
  const prevPadBtns = Object.create(null);

  function resetPadState() {
    activePadIndex = null;
    activePadId = null;
    for (const k of Object.keys(prevPadBtns)) delete prevPadBtns[k];
  }

  function pollGamepad() {
    const rawPads = typeof navigator !== "undefined" && navigator.getGamepads
      ? Array.from(navigator.getGamepads() || [])
      : [];
    let pad = null;
    if (activePadIndex !== null) {
      const candidate = rawPads[activePadIndex];
      if (candidate && candidate.connected && (candidate.id || "") === activePadId) {
        pad = candidate;
      } else {
        resetPadState();
        return null;
      }
    } else {
      const idx = rawPads.findIndex((p) => p && p.connected);
      if (idx < 0) return null;
      pad = rawPads[idx];
      activePadIndex = idx;
      activePadId = pad.id || "";
      // Seed held buttons so connecting mid-press does not fire spurious edge actions
      if (pad.buttons) {
        pad.buttons.forEach((b, i) => { prevPadBtns[i] = Boolean(b && b.pressed); });
      }
    }

    const btnEdge = (idx) => {
      const now = Boolean(pad.buttons && pad.buttons[idx] && pad.buttons[idx].pressed);
      const edge = now && !prevPadBtns[idx];
      prevPadBtns[idx] = now;
      return edge;
    };

    const rawLx = pad.axes && pad.axes[0] ? pad.axes[0] : 0;
    const rawLy = pad.axes && pad.axes[1] ? pad.axes[1] : 0;
    let mx = Math.abs(rawLx) > 0.2 ? rawLx : 0;
    let my = Math.abs(rawLy) > 0.2 ? rawLy : 0;
    if (pad.buttons && pad.buttons[14] && pad.buttons[14].pressed) mx -= 1; // D-pad left
    if (pad.buttons && pad.buttons[15] && pad.buttons[15].pressed) mx += 1; // D-pad right
    if (pad.buttons && pad.buttons[12] && pad.buttons[12].pressed) my -= 1; // D-pad up
    if (pad.buttons && pad.buttons[13] && pad.buttons[13].pressed) my += 1; // D-pad down

    if (btnEdge(8)) setHud(!state.hudVisible); // Select / View -> HUD
    if (btnEdge(3) && (state.mode === "04a" || state.mode === "04c")) setCollisionOverlay(!state.collisionOverlay); // Y -> Collision
    const dodgeEdge = btnEdge(1); // B -> Dodge
    const xHeld = Boolean(pad.buttons && pad.buttons[2] && pad.buttons[2].pressed); // X -> Hold Attack
    btnEdge(2);
    return { mx, my, dodgeEdge, xHeld };
  }

  function update(rawDt) {
    // Real-time trauma shake decay (runs smoothly even during hit-stop!)
    if (state.trauma > 0) {
      state.trauma = Math.max(0, state.trauma - 2.6 * rawDt);
      const shake = state.trauma * state.trauma;
      state.shakeT += rawDt * 34;
      state.shakeX = Math.sin(state.shakeT * 1.7) * 11 * shake;
      state.shakeY = Math.sin(state.shakeT * 2.3) * 7.5 * shake;
    } else {
      state.shakeX = 0;
      state.shakeY = 0;
    }

    // Visual-only particles keep moving slightly even in hit-stop
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.life -= rawDt;
      pt.vy += pt.gravity * rawDt;
      pt.x += pt.vx * rawDt;
      pt.y += pt.vy * rawDt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }

    // Hit-stop freezes gameplay simulation briefly for punchy impact feel
    let dt = rawDt;
    if (state.hitStopTimer > 0) {
      state.hitStopTimer = Math.max(0, state.hitStopTimer - rawDt);
      syncHud();
      return;
    }

    state.clock += dt;
    state.sailAngle += dt * 0.72;

    const p = state.player;
    p.attackCd = Math.max(0, p.attackCd - dt);
    p.attackAnim = Math.max(0, p.attackAnim - dt * 4.5);
    p.comboTimer = Math.max(0, p.comboTimer - dt);
    p.dodgeCd = Math.max(0, p.dodgeCd - dt);
    p.invuln = Math.max(0, p.invuln - dt);
    p.hurtFlash = Math.max(0, p.hurtFlash - dt);

    // Eased squash/stretch spring back to (1, 1)
    const sqEase = 1 - Math.exp(-16 * dt);
    p.squashX += (1 - p.squashX) * sqEase;
    p.squashY += (1 - p.squashY) * sqEase;

    // Lunge impulse decay
    p.lungeVx *= Math.pow(0.0008, dt);
    p.lungeVy *= Math.pow(0.0008, dt);
    if (Math.hypot(p.lungeVx, p.lungeVy) > 8) {
      const lx = p.x + p.lungeVx * dt;
      const ly = p.y + p.lungeVy * dt;
      if (isWalkable(lx, p.y, 16)) p.x = lx;
      if (isWalkable(p.x, ly, 16)) p.y = ly;
    }

    const padInput = pollGamepad();
    if (padInput && padInput.dodgeEdge) {
      triggerDodge(padInput.mx, padInput.my);
    }

    if ((holdAttackKey || (padInput && padInput.xHeld)) && p.attackCd <= 0) {
      triggerAttack();
    }

    // Movement (WASD / Arrows / Gamepad Left Stick & D-pad / Click-to-move)
    let mx = (keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0) - (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0);
    let my = (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0) - (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0);
    if (padInput) {
      mx += padInput.mx;
      my += padInput.my;
    }
    if (Math.abs(mx) > 0.01 || Math.abs(my) > 0.01) {
      p.dest = null;
      const len = Math.hypot(mx, my);
      mx /= Math.max(1, len);
      my /= Math.max(1, len);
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
      p.ghostTimer -= dt;
      if (p.ghostTimer <= 0) {
        p.ghostTimer = 0.048;
        state.ghosts.push({ x: p.x, y: p.y, facing: p.facing, dir: p.dir, life: 0.22, maxLife: 0.22 });
      }
    }

    const spd = p.dodgeTimer > 0 ? p.speed * 2.35 : p.speed;
    p.moving = Math.abs(mx) > 0.01 || Math.abs(my) > 0.01;
    if (p.moving) {
      p.walkTime += dt * 4.8;
      p.stepDustTimer -= dt;
      if (p.stepDustTimer <= 0 && p.dodgeTimer <= 0) {
        p.stepDustTimer = 0.24;
        spawnDust(p.x, p.y - 1, 2);
      }
      p.facing = vectorToFacing(mx, my);
      p.dir = Math.abs(mx) >= Math.abs(my) ? (mx > 0 ? "e" : "w") : (my > 0 ? "s" : "n");
      const nx = p.x + mx * spd * dt;
      const ny = p.y + my * spd * dt;
      let moved = false;
      if (isWalkable(nx, p.y, 16)) { p.x = nx; moved = true; }
      if (isWalkable(p.x, ny, 16)) { p.y = ny; moved = true; }
      if (state.mode === "04a") {
        p.x = clamp(p.x, F_VIEW_BOUNDS.xMin + 18, F_VIEW_BOUNDS.xMax - 18);
        p.y = clamp(p.y, F_VIEW_BOUNDS.yMin + 18, F_VIEW_BOUNDS.yMax - 18);
      } else if (state.mode === "04c") {
        p.x = clamp(p.x, PAN_04C_BOUNDS.xMin + 18, PAN_04C_BOUNDS.xMax - 18);
        p.y = clamp(p.y, PAN_04C_BOUNDS.yMin + 18, PAN_04C_BOUNDS.yMax - 18);
      }
      if (!moved && p.dest) p.dest = null;
    }

    if (state.mode === "04a") {
      state.cam.x = F_VIEW_CAM.x;
      state.cam.y = F_VIEW_CAM.y;
      updatePropFades04A(dt);
    } else if (state.mode === "04c") {
      const targetCam = compute04CTargetCam(p.x, p.y, state.cam.y);
      const camLerp = 1 - Math.exp(-8.5 * dt);
      state.cam.x += (targetCam.x - state.cam.x) * camLerp;
      state.cam.y += (targetCam.y - state.cam.y) * camLerp;
      updatePropFades04A(dt);
    } else {
      // Smooth camera follow clamped inside WORLD
      const targetCam = clampCam(p.x, p.y);
      const camLerp = 1 - Math.exp(-8.5 * dt);
      state.cam.x += (targetCam.x - state.cam.x) * camLerp;
      state.cam.y += (targetCam.y - state.cam.y) * camLerp;
    }

    // Courier idle bob at A
    state.courier.bob += dt * 2.4;

    // Enemies & projectiles active in 03b and 04c live vertical slice (paused only in 04A plate comparison)
    if (state.mode === "03b" || state.mode === "04c") {
      const pElev = getElevation(p.x, p.y, state.mode);
      const playerSafe = isInSafeZone(p.x, p.y);
      for (const e of state.enemies) {
        if (state.mode === "04c" && e.zone !== "E1" && e.zone !== "N1") continue;
        if (e.dead) {
          e.respawn -= dt;
          if (e.respawn <= 0) {
            e.dead = false; e.hp = e.maxHp;
            e.x = e.homeX; e.y = e.homeY;
            e.telegraph = 0; e.knockX = 0; e.knockY = 0;
            e.squashX = 1.25; e.squashY = 0.78;
            spawnDust(e.x, e.y, 6);
          }
          continue;
        }
        e.hop += dt * (e.type === "dew_wisp" ? 3.2 : 4.2);
        e.hitFlash = Math.max(0, e.hitFlash - dt);
        e.attackCd = Math.max(0, e.attackCd - dt);
        const esq = 1 - Math.exp(-15 * dt);
        e.squashX += (1 - e.squashX) * esq;
        e.squashY += (1 - e.squashY) * esq;
        e.knockX *= Math.pow(0.001, dt);
        e.knockY *= Math.pow(0.001, dt);

        const kx = e.x + e.knockX * dt;
        const ky = e.y + e.knockY * dt;
        if (isWalkable(kx, e.y, 14) && Math.abs((getElevation(kx, e.y) ?? 999) - e.homeElev) < 12) e.x = kx;
        if (isWalkable(e.x, ky, 14) && Math.abs((getElevation(e.x, ky) ?? 999) - e.homeElev) < 12) e.y = ky;

        const d = Math.hypot(p.x - e.x, p.y - e.y);
        const sameTerrace = pElev !== null && Math.abs(pElev - e.homeElev) <= 48;
        const canAggro = !playerSafe && sameTerrace && canInteractAcross(e.x, e.y, p.x, p.y, state.mode);

        if (e.telegraph > 0) {
          e.telegraph -= dt;
          if (e.telegraph <= 0) {
            e.squashX = 1.30; e.squashY = 0.74;
            spawnBurst(e.telegraphX, e.telegraphY - 10, 7, "rgba(218, 128, 92, 0.72)", 40, 120, 3.0, 0.28, 80);
            const hitDist = Math.hypot(p.x - e.telegraphX, p.y - e.telegraphY);
            if (hitDist <= e.telegraphRadius && sameTerrace && p.invuln <= 0) {
              p.hp = Math.max(1, p.hp - e.atk);
              p.hurtFlash = 0.22;
              p.invuln = 0.50;
              addTrauma(0.45);
              playSfx("hurt");
              state.floats.push({ x: p.x, y: p.y - 52, text: `-${e.atk}`, color: "#b83b2a", scale: 1.05, life: 0.7 });
            }
          }
        } else if (canAggro && e.type === "dew_wisp" && d <= 260 && e.attackCd <= 0) {
          e.attackCd = 2.2;
          const a = Math.atan2(p.y - e.y, p.x - e.x);
          state.projectiles.push({
            x: e.x, y: e.y - 22,
            vx: Math.cos(a) * 230, vy: Math.sin(a) * 230,
            dmg: e.atk, life: 1.5, elev: e.homeElev,
          });
        } else if (canAggro && e.type !== "dew_wisp" && d <= 58 && e.attackCd <= 0) {
          e.telegraphMax = 0.48;
          e.telegraph = 0.48;
          e.telegraphX = e.x;
          e.telegraphY = e.y;
          e.attackCd = 1.65;
        } else if (canAggro && d < 280 && d > 44) {
          const spdE = e.type === "dew_wisp" ? 50 : 66;
          const nx = e.x + ((p.x - e.x) / d) * spdE * dt;
          const ny = e.y + ((p.y - e.y) / d) * spdE * dt;
          if (!isInSafeZone(nx, e.y) && isWalkable(nx, e.y, 14) && Math.abs((getElevation(nx, e.y) ?? 999) - e.homeElev) < 12) {
            e.x = nx;
          }
          if (!isInSafeZone(e.x, ny) && isWalkable(e.x, ny, 14) && Math.abs((getElevation(e.x, ny) ?? 999) - e.homeElev) < 12) {
            e.y = ny;
          }
        } else if (!canAggro) {
          // Gentle patrol drift around home point so monsters feel alive
          const px = e.homeX + Math.sin(state.clock * 0.6 + e.hop * 0.1) * 18;
          const py = e.homeY + Math.cos(state.clock * 0.45 + e.hop * 0.1) * 10;
          e.x += (px - e.x) * Math.min(1, dt * 1.4);
          e.y += (py - e.y) * Math.min(1, dt * 1.4);
        }

        // Soft pack separation steering so enemies never stack into a single blob (game-ai skill)
        for (const other of state.enemies) {
          if (other === e || other.dead || other.zone !== e.zone) continue;
          const sx = e.x - other.x;
          const sy = e.y - other.y;
          const sd = Math.hypot(sx, sy);
          const minSep = 48;
          if (sd > 0.01 && sd < minSep) {
            const push = ((minSep - sd) / minSep) * 110 * dt;
            const nx = e.x + (sx / sd) * push;
            const ny = e.y + (sy / sd) * push;
            if (!isInSafeZone(nx, e.y) && isWalkable(nx, e.y, 14) && Math.abs((getElevation(nx, e.y) ?? 999) - e.homeElev) < 12) e.x = nx;
            if (!isInSafeZone(e.x, ny) && isWalkable(e.x, ny, 14) && Math.abs((getElevation(e.x, ny) ?? 999) - e.homeElev) < 12) e.y = ny;
          }
        }
      }

      // Wisp projectiles blocked by boulders / cliff walls / elevation difference
      for (let i = state.projectiles.length - 1; i >= 0; i--) {
        const pr = state.projectiles[i];
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;
        pr.life -= dt;
        const z = getZoneInfo(pr.x, pr.y, state.mode);
        let blocked = z.zone === "cliff_north" || z.zone === "wall_south" || z.zone === "void";
        if (!blocked) {
          for (const prop of activeProps(state.mode)) {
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
          p.hurtFlash = 0.22;
          p.invuln = 0.50;
          addTrauma(0.42);
          playSfx("hurt");
          state.floats.push({ x: p.x, y: p.y - 52, text: `-${pr.dmg}`, color: "#b83b2a", scale: 1.05, life: 0.7 });
          state.projectiles.splice(i, 1);
        }
      }
    }

    // Visual effects
    for (let i = state.ghosts.length - 1; i >= 0; i--) {
      state.ghosts[i].life -= dt;
      if (state.ghosts[i].life <= 0) state.ghosts.splice(i, 1);
    }
    for (let i = state.slashes.length - 1; i >= 0; i--) {
      state.slashes[i].t += dt;
      if (state.slashes[i].t >= state.slashes[i].maxT) state.slashes.splice(i, 1);
    }
    for (let i = state.floats.length - 1; i >= 0; i--) {
      state.floats[i].y -= 36 * dt;
      state.floats[i].life -= dt;
      if (state.floats[i].life <= 0) state.floats.splice(i, 1);
    }
    for (const bf of state.butterflies) {
      bf.phase += dt * bf.speed;
      bf.x = bf.homeX + Math.sin(bf.phase * 1.1) * 48 + Math.cos(bf.phase * 2.3) * 16;
      bf.y = bf.homeY + Math.cos(bf.phase * 0.8) * 28 + Math.sin(bf.phase * 1.9) * 10;
    }
    for (const b of state.birds) {
      b.x += b.vx * dt;
      b.y += b.vy * dt + Math.sin(state.clock * 1.2 + b.phase) * 4 * dt;
      if (b.x > WORLD_W + 60) {
        b.x = 180;
        b.y = 1040 + Math.random() * 160;
      }
    }
    if (Math.random() < 0.11) {
      const cove = getCoveLayout();
      const fromFlume = Math.random() < 0.55;
      state.ripples.push({
        x: fromFlume ? cove.splashX + (Math.random() - 0.5) * 14 : cove.boatX + (Math.random() - 0.5) * 34,
        y: fromFlume ? cove.splashBotY + (Math.random() - 0.5) * 6 : cove.boatY + cove.shadowOy + (Math.random() - 0.5) * 10,
        r: 4,
        maxR: fromFlume ? 24 : 30,
        life: 1.15,
        maxLife: 1.15,
      });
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
  function ensurePaperPattern() {
    if (!paperPattern) {
      paperPattern = ctx.createPattern(createPaperCanvas(), "repeat");
      if (paperPattern && typeof paperPattern.setTransform === "function") {
        paperPattern.setTransform(new DOMMatrix().scale(1.6, 1.6));
      }
    }
    return paperPattern;
  }

  function ensureBgLoaded(key) {
    if (!key || key === "none" || !BG_CANDIDATES[key]) return null;
    if (bgCache[key]) return bgCache[key];
    const entry = { img: new Image(), status: "loading" };
    bgCache[key] = entry;
    entry.img.onload = () => {
      entry.status = "ready";
      syncToolbarUI();
      if (state.started) draw();
    };
    entry.img.onerror = () => {
      entry.status = "error";
      if (key === "east") {
        ensureBgLoaded("eastLayout");
      } else if (key === "north") {
        ensureBgLoaded("northLayout");
      } else if (key !== "layout" && key !== "eastLayout" && key !== "northLayout") {
        ensureBgLoaded("layout");
      }
      syncToolbarUI();
      if (state.started) draw();
    };
    entry.img.src = BG_CANDIDATES[key];
    return entry;
  }

  function getBgResolution() {
    if (state.bgCandidate === "none") {
      return { img: null, activeKey: "none", fallbackFrom: null };
    }
    const entry = ensureBgLoaded(state.bgCandidate);
    if (entry && entry.status === "ready") {
      return { img: entry.img, activeKey: state.bgCandidate, fallbackFrom: null };
    }
    if (entry && entry.status === "error" && state.bgCandidate !== "layout") {
      const fb = ensureBgLoaded("layout");
      return {
        img: (fb && fb.status === "ready") ? fb.img : null,
        activeKey: "layout",
        fallbackFrom: state.bgCandidate,
      };
    }
    if (state.bgCandidate !== "layout") {
      const fb = ensureBgLoaded("layout");
      if (fb && fb.status === "ready") {
        return { img: fb.img, activeKey: state.bgCandidate, fallbackFrom: null };
      }
    }
    return { img: null, activeKey: state.bgCandidate, fallbackFrom: null };
  }

  function getLeft04CImage() {
    const entry = ensureBgLoaded("a");
    if (entry && entry.status === "ready") return entry.img;
    if (entry && entry.status === "error") {
      const fb = ensureBgLoaded("layout");
      return (fb && fb.status === "ready") ? fb.img : null;
    }
    return null;
  }

  function getEastBgResolution() {
    const entry = ensureBgLoaded("east");
    if (entry && entry.status === "ready") {
      return { img: entry.img, isFallback: false, status: "ready" };
    }
    if (entry && entry.status === "error") {
      const fb = ensureBgLoaded("eastLayout");
      return {
        img: (fb && fb.status === "ready") ? fb.img : null,
        isFallback: true,
        status: fb ? fb.status : "loading",
      };
    }
    return { img: null, isFallback: false, status: entry ? entry.status : "loading" };
  }

  function getMaskedEastCanvas(eastImg, isFallback) {
    if (!eastImg) return null;
    const w = eastImg.naturalWidth || eastImg.width || 1920;
    const h = eastImg.naturalHeight || eastImg.height || 1080;
    const { xStart, xEnd } = state.seamFeather;
    const key = `${isFallback ? "fb" : "b12"}:${w}x${h}:${xStart}:${xEnd}`;
    if (eastMaskedCanvas && eastMaskedKey === key) return eastMaskedCanvas;

    if (!eastMaskedCanvas) eastMaskedCanvas = document.createElement("canvas");
    eastMaskedCanvas.width = w;
    eastMaskedCanvas.height = h;
    const mg = eastMaskedCanvas.getContext("2d");
    mg.clearRect(0, 0, w, h);
    mg.globalCompositeOperation = "source-over";
    mg.drawImage(eastImg, 0, 0, w, h);

    // Feathered horizontal alpha mask inside the 470 U overlap (X: 1120..1590)
    const spanU = EAST_VIEW_BOUNDS.xMax - EAST_VIEW_BOUNDS.xMin; // 1280 U
    const t0 = clamp((xStart - EAST_VIEW_BOUNDS.xMin) / spanU, 0, 1);
    const t1 = clamp((xEnd - EAST_VIEW_BOUNDS.xMin) / spanU, t0, 1);
    mg.globalCompositeOperation = "destination-in";
    if (t1 <= t0) {
      mg.fillStyle = "#ffffff";
      const cutX = Math.round(t0 * w);
      mg.fillRect(cutX, 0, w - cutX, h);
    } else {
      const grad = mg.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, "rgba(255,255,255,0)");
      if (t0 > 0) grad.addColorStop(t0, "rgba(255,255,255,0)");
      for (const s of [0.2, 0.4, 0.5, 0.6, 0.8]) {
        const smoothAlpha = s * s * (3 - 2 * s);
        grad.addColorStop(t0 + (t1 - t0) * s, `rgba(255,255,255,${smoothAlpha.toFixed(4)})`);
      }
      if (t1 < 1) grad.addColorStop(t1, "rgba(255,255,255,1)");
      grad.addColorStop(1, "rgba(255,255,255,1)");
      mg.fillStyle = grad;
      mg.fillRect(0, 0, w, h);
    }
    mg.globalCompositeOperation = "source-over";
    eastMaskedKey = key;
    return eastMaskedCanvas;
  }

  function getNorthBgResolution() {
    const entry = ensureBgLoaded("north");
    if (entry && entry.status === "ready") {
      return { img: entry.img, isFallback: false, status: "ready" };
    }
    if (entry && entry.status === "error") {
      const fb = ensureBgLoaded("northLayout");
      return {
        img: (fb && fb.status === "ready") ? fb.img : null,
        isFallback: true,
        status: fb ? fb.status : "loading",
      };
    }
    return { img: null, isFallback: false, status: entry ? entry.status : "loading" };
  }

  function getMaskedNorthCanvas(northImg, isFallback) {
    if (!northImg) return null;
    const w = northImg.naturalWidth || northImg.width || 1920;
    const h = northImg.naturalHeight || northImg.height || 1080;
    const { yStart, yEnd } = DEFAULT_NORTH_SEAM_FEATHER;
    const key = `${isFallback ? "fb" : "b14"}:${w}x${h}:${yStart}:${yEnd}`;
    if (northMaskedCanvas && northMaskedKey === key) return northMaskedCanvas;

    if (!northMaskedCanvas) northMaskedCanvas = document.createElement("canvas");
    northMaskedCanvas.width = w;
    northMaskedCanvas.height = h;
    const mg = northMaskedCanvas.getContext("2d");
    mg.clearRect(0, 0, w, h);
    mg.globalCompositeOperation = "source-over";
    mg.drawImage(northImg, 0, 0, w, h);

    // Feathered horizontal alpha blend across Y: 1030..1120 inside the Y: 990..1240 overlap
    const spanU = NORTH_VIEW_BOUNDS.yMax - NORTH_VIEW_BOUNDS.yMin; // 720 U
    const t0 = clamp((yStart - NORTH_VIEW_BOUNDS.yMin) / spanU, 0, 1);
    const t1 = clamp((yEnd - NORTH_VIEW_BOUNDS.yMin) / spanU, t0, 1);
    mg.globalCompositeOperation = "destination-in";
    const grad = mg.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    if (t0 > 0) grad.addColorStop(t0, "rgba(255,255,255,1)");
    for (const s of [0.2, 0.4, 0.5, 0.6, 0.8]) {
      const smoothAlpha = 1 - s * s * (3 - 2 * s);
      grad.addColorStop(t0 + (t1 - t0) * s, `rgba(255,255,255,${smoothAlpha.toFixed(4)})`);
    }
    if (t1 < 1) grad.addColorStop(t1, "rgba(255,255,255,0)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    mg.fillStyle = grad;
    mg.fillRect(0, 0, w, h);
    mg.globalCompositeOperation = "source-over";
    northMaskedKey = key;
    return northMaskedCanvas;
  }

  function compute04CTargetCam(px, py, refCamY = PAN_04C_CAM.yMax) {
    const zi = getZoneInfo(px, py, "04c");
    const onNorthZone = zi.zone === "upper_N1" || zi.zone === "stair_north" || (px <= F_VIEW_BOUNDS.xMax && py < 1100);
    let targetY = PAN_04C_CAM.yMax;
    if (onNorthZone) {
      const t = clamp((1122 - py) / (1122 - PAN_04C_CAM.yMin), 0, 1);
      targetY = PAN_04C_CAM.yMax - (PAN_04C_CAM.yMax - PAN_04C_CAM.yMin) * t;
    }
    const yForClamp = refCamY !== null ? refCamY : targetY;
    const eastMix = yForClamp >= 1345 ? 1 : smoothstep(1180, 1345, yForClamp);
    const maxCamX = PAN_04C_CAM.xMin + (PAN_04C_CAM.xMax - PAN_04C_CAM.xMin) * eastMix;
    return {
      x: clamp(px, PAN_04C_CAM.xMin, maxCamX),
      y: targetY,
    };
  }

  function getActiveBgImage() {
    return getBgResolution().img;
  }

  function updatePropFades04A(dt) {
    const H = 12; // 12 U hysteresis
    for (const p of activeProps("04a")) {
      if (!p.fade) continue;
      const img = assets[p.img];
      const dw = img ? img.width * (p.h / img.height) : p.h;
      const dh = p.h;
      const halfSpan = dw * 0.42;
      const topSpan = dh * 0.9;
      const px = state.player.x;
      const py = state.player.y;
      if (p._occluding) {
        if (py >= p.y - 6 + H || Math.abs(px - p.x) >= halfSpan + H || (p.y - py) >= topSpan + H) {
          p._occluding = false;
        }
      } else {
        if (py < p.y - 6 && Math.abs(px - p.x) < halfSpan && (p.y - py) < topSpan) {
          p._occluding = true;
        }
      }
      const targetAlpha = (state.showPlayer && p._occluding) ? 0.35 : 1.0;
      if (p._fadeAlpha === undefined) p._fadeAlpha = 1.0;
      if (p._fadeAlpha > targetAlpha) {
        p._fadeAlpha = Math.max(targetAlpha, p._fadeAlpha - (0.65 / 0.20) * dt);
      } else if (p._fadeAlpha < targetAlpha) {
        p._fadeAlpha = Math.min(targetAlpha, p._fadeAlpha + (0.65 / 0.12) * dt);
      }
    }
  }

  function buildCollisionOverlayCanvas() {
    if (collisionOverlayCanvas) return collisionOverlayCanvas;
    const SCALE = 1.5; // 1920x1080 crisp plate-matched resolution
    const base = document.createElement("canvas");
    base.width = VIEW_W;
    base.height = VIEW_H;
    const bg = base.getContext("2d");
    const imgData = bg.createImageData(VIEW_W, VIEW_H);
    const data = imgData.data;

    for (let sy = 0; sy < VIEW_H; sy++) {
      const wy = F_VIEW_BOUNDS.yMin + sy;
      const yMargin = sy < 18 || sy >= VIEW_H - 18;
      for (let sx = 0; sx < VIEW_W; sx++) {
        const wx = F_VIEW_BOUNDS.xMin + sx;
        const inViewMargin = yMargin || sx < 18 || sx >= VIEW_W - 18;
        const zi = getZoneInfo(wx, wy);
        let r = 224, g = 46, b = 48, a = 236;
        if (zi.zone === "water_brook" || zi.zone === "water_south") {
          r = 36; g = 136; b = 242; a = 236;
        } else if (zi.zone === "stair_north" || zi.zone === "stair_south") {
          r = 246; g = 184; b = 38; a = 240;
        } else if (!inViewMargin && isWalkable(wx, wy, 16, "04a")) {
          r = 68; g = 218; b = 92; a = 216;
        } else if (isWalkable(wx, wy, 0, "04a")) {
          r = 36; g = 148; b = 66; a = 232;
        }
        const idx = (sy * VIEW_W + sx) * 4;
        data[idx] = r; data[idx + 1] = g; data[idx + 2] = b; data[idx + 3] = a;
      }
    }
    bg.putImageData(imgData, 0, 0);

    const oc = document.createElement("canvas");
    oc.width = Math.round(VIEW_W * SCALE);
    oc.height = Math.round(VIEW_H * SCALE);
    const og = oc.getContext("2d");
    og.imageSmoothingEnabled = false;
    og.drawImage(base, 0, 0, oc.width, oc.height);

    // Crisp 1920x1080 viewport clamp frame, prop collision ellipses & key landmarks
    og.save();
    og.scale(SCALE, SCALE);
    og.strokeStyle = "rgba(255, 246, 184, 0.72)";
    og.lineWidth = 1.6;
    og.setLineDash([6, 4]);
    og.strokeRect(18, 18, VIEW_W - 36, VIEW_H - 36);
    og.setLineDash([]);
    og.translate(-F_VIEW_BOUNDS.xMin, -F_VIEW_BOUNDS.yMin);
    for (const p of activeProps("04a")) {
      if (!p.collide) continue;
      const cx = p.x + (p.collide.ox || 0);
      const cy = p.y + (p.collide.oy || 0);
      og.strokeStyle = "#fff6b8";
      og.lineWidth = 2.2;
      og.beginPath();
      og.ellipse(cx, cy, p.collide.rx, p.collide.ry, 0, 0, Math.PI * 2);
      og.stroke();
    }
    for (const [label, pt] of [["F(950,1350)", LANDMARKS.F], ["T(1380,1370)", LANDMARKS.T]]) {
      og.strokeStyle = "#ffffff";
      og.lineWidth = 1.8;
      og.beginPath();
      og.moveTo(pt.x - 10, pt.y); og.lineTo(pt.x + 10, pt.y);
      og.moveTo(pt.x, pt.y - 10); og.lineTo(pt.x, pt.y + 10);
      og.stroke();
      og.font = "bold 12px monospace";
      og.fillStyle = "#000000";
      og.fillText(label, pt.x + 13, pt.y - 3);
      og.fillStyle = "#ffffff";
      og.fillText(label, pt.x + 12, pt.y - 4);
    }
    og.restore();

    collisionOverlayCanvas = oc;
    return oc;
  }

  function buildCollisionOverlay04CCanvas() {
    if (collisionOverlay04CCanvas) return collisionOverlay04CCanvas;
    const totalW = PAN_04C_BOUNDS.xMax - PAN_04C_BOUNDS.xMin; // 2090 U
    const totalH = PAN_04C_BOUNDS.yMax - PAN_04C_BOUNDS.yMin; // 1190 U (520..1710)
    const oc = document.createElement("canvas");
    oc.width = totalW;
    oc.height = totalH;
    const og = oc.getContext("2d");
    const imgData = og.createImageData(totalW, totalH);
    const data = imgData.data;

    for (let sy = 0; sy < totalH; sy++) {
      const wy = PAN_04C_BOUNDS.yMin + sy;
      const yMargin = sy < 18 || sy >= totalH - 18;
      for (let sx = 0; sx < totalW; sx++) {
        const wx = PAN_04C_BOUNDS.xMin + sx;
        const inViewMargin = yMargin || sx < 18 || sx >= totalW - 18;
        const zi = getZoneInfo(wx, wy, "04c");
        let r = 224, g = 46, b = 48, a = 236;
        if (zi.zone === "water_brook" || zi.zone === "water_south") {
          r = 36; g = 136; b = 242; a = 236;
        } else if (zi.zone === "stair_north" || zi.zone === "stair_south") {
          r = 246; g = 184; b = 38; a = 240;
        } else if (!inViewMargin && isWalkable(wx, wy, 16, "04c")) {
          r = 68; g = 218; b = 92; a = 216;
        } else if (isWalkable(wx, wy, 0, "04c")) {
          r = 36; g = 148; b = 66; a = 232;
        }
        const idx = (sy * totalW + sx) * 4;
        data[idx] = r; data[idx + 1] = g; data[idx + 2] = b; data[idx + 3] = a;
      }
    }
    og.putImageData(imgData, 0, 0);

    og.save();
    og.translate(-PAN_04C_BOUNDS.xMin, -PAN_04C_BOUNDS.yMin);
    for (const p of activeProps("04c")) {
      if (!p.collide) continue;
      const cx = p.x + (p.collide.ox || 0);
      const cy = p.y + (p.collide.oy || 0);
      og.strokeStyle = "#fff6b8";
      og.lineWidth = 2.2;
      og.beginPath();
      og.ellipse(cx, cy, p.collide.rx, p.collide.ry, 0, 0, Math.PI * 2);
      og.stroke();
    }
    for (const [label, pt] of [["F(950,1350)", LANDMARKS.F], ["T(1380,1370)", LANDMARKS.T], ["N1(1250,790)", LANDMARKS.N1], ["E(1920,1315)", { x: 1920, y: 1315 }]]) {
      og.strokeStyle = "#ffffff";
      og.lineWidth = 1.8;
      og.beginPath();
      og.moveTo(pt.x - 10, pt.y); og.lineTo(pt.x + 10, pt.y);
      og.moveTo(pt.x, pt.y - 10); og.lineTo(pt.x, pt.y + 10);
      og.stroke();
      og.font = "bold 12px monospace";
      og.fillStyle = "#000000";
      og.fillText(label, pt.x + 13, pt.y - 3);
      og.fillStyle = "#ffffff";
      og.fillText(label, pt.x + 12, pt.y - 4);
    }
    og.restore();

    collisionOverlay04CCanvas = oc;
    return oc;
  }

  function draw() {
    ctx.save();
    ctx.setTransform(display.bufW / VIEW_W, 0, 0, display.bufH / VIEW_H, 0, 0);
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);

    if (state.mode === "04a") {
      draw04A();
    } else if (state.mode === "04c") {
      draw04C();
    } else {
      draw03B();
    }
    ctx.restore();
  }

  function drawHybridWorldLayers(mode) {
    const isLive = mode === "04c";

    // L2: Contact shadows under active 04A/04C structures
    for (const p of activeProps(mode)) {
      if (p.type === "collection_tower") {
        drawContactShadow(ctx, p.x + 2, p.y + 2, 74, 24, 0.36);
        drawContactShadow(ctx, p.x + 18, p.y + 8, 92, 30, 0.20);
      } else if (p.type === "hut") {
        drawContactShadow(ctx, p.x + 2, p.y + 2, 114, 38, 0.34);
      } else if (p.type === "cargo_sacks") {
        drawContactShadow(ctx, p.x + 6, p.y + 3, 28, 10, 0.28);
      }
    }

    // L2b: Subtle glowing mossy waystone circle at East clearing (04C only) so the stone ring reads as a landmark!
    if (isLive) {
      const pulse = 0.55 + Math.sin(state.clock * 2.2) * 0.2;
      ctx.save();
      const ringGrad = ctx.createRadialGradient(1960, 1316, 10, 1960, 1316, 76);
      ringGrad.addColorStop(0, `rgba(130, 224, 212, ${0.22 * pulse})`);
      ringGrad.addColorStop(0.55, `rgba(214, 244, 196, ${0.12 * pulse})`);
      ringGrad.addColorStop(1, "rgba(130, 224, 212, 0)");
      ctx.fillStyle = ringGrad;
      ctx.beginPath();
      ctx.ellipse(1960, 1316, 78, 36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(196, 248, 232, ${0.32 * pulse})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(1960, 1316, 46 + (1 - pulse) * 8, 21 + (1 - pulse) * 3.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // L3: Animated water ripples, shimmer & flume spray
    drawAnimatedWaterDetails();

    // L4: Y-sorted active dynamic/occluding objects
    const cove = getCoveLayout();
    const drawList = [];
    activeProps(mode).forEach((p, idx) => drawList.push({ y: p.y, id: idx, fn: () => drawProp(p) }));
    if (isLive) {
      STORY_PROPS_04C.forEach((sp, idx) => drawList.push({ y: sp.y, id: 2000 + idx, fn: () => drawStoryProp(sp) }));
      state.enemies.forEach((e, idx) => {
        if (!e.dead && (e.zone === "E1" || e.zone === "N1")) {
          drawList.push({ y: e.y, id: 7000 + idx, fn: () => drawEnemy(e) });
        }
      });
    }
    drawList.push({ y: LANDMARKS.WIND_BANNER.y, id: 5001, fn: drawWindBanner });
    drawList.push({ y: cove.flumeY, id: 5002, fn: drawWaterFlume });
    drawList.push({ y: cove.boatY, id: 5003, fn: drawBoatProw });
    drawList.push({ y: state.courier.y, id: 6000, fn: drawCourier });
    if (state.showPlayer) {
      drawList.push({ y: state.player.y, id: 8000, fn: drawPlayer });
    }
    drawList.sort((a, b) => (a.y !== b.y ? a.y - b.y : a.id - b.id));
    for (const item of drawList) item.fn();

    // Warm additive lantern light pools (04C)
    if (isLive) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const sp of STORY_PROPS_04C) {
        if (!sp.light) continue;
        const flick = 0.9 + Math.sin(state.clock * 4.5 + sp.x * 0.1) * 0.1;
        const ly = sp.y + sp.light.oy;
        const lg = ctx.createRadialGradient(sp.x, ly, 4, sp.x, ly, sp.light.r * flick);
        lg.addColorStop(0, sp.light.color);
        lg.addColorStop(1, "rgba(255, 220, 140, 0)");
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(sp.x, ly, sp.light.r * flick, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Projectiles (04C)
    if (isLive) {
      for (const pr of state.projectiles) {
        ctx.save();
        const gr = ctx.createRadialGradient(pr.x, pr.y, 1, pr.x, pr.y, 14);
        gr.addColorStop(0, "#f2fdff");
        gr.addColorStop(0.5, "rgba(96, 206, 232, 0.85)");
        gr.addColorStop(1, "rgba(96, 206, 232, 0)");
        ctx.fillStyle = gr;
        ctx.beginPath(); ctx.arc(pr.x, pr.y, 14, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }

    drawSlashesAndParticles();

    // Floating damage numbers
    for (const f of state.floats) {
      ctx.save();
      const sc = (f.scale || 1) * (f.life > 0.58 ? 1.18 : 1.0);
      ctx.globalAlpha = clamp(f.life / 0.55, 0, 1);
      ctx.translate(f.x, f.y);
      ctx.scale(sc, sc);
      ctx.font = "bold 16px sans-serif";
      ctx.textAlign = "center";
      ctx.strokeStyle = "#fffaf0";
      ctx.lineWidth = 3.2;
      ctx.strokeText(f.text, 0, 0);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, 0, 0);
      ctx.restore();
    }

    // Fluttering tiny butterflies
    for (const bf of state.butterflies) {
      const flap = Math.abs(Math.sin(state.clock * bf.wingSpeed + bf.phase));
      ctx.save();
      ctx.translate(bf.x, bf.y);
      ctx.fillStyle = bf.color;
      ctx.beginPath();
      ctx.ellipse(-2.5 * flap, 0, 2.8 * flap + 0.6, 2.1, -0.3, 0, Math.PI * 2);
      ctx.ellipse(2.5 * flap, 0, 2.8 * flap + 0.6, 2.1, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Drifting golden sunlit pollen motes
    for (const m of state.motes) {
      const a = 0.25 + 0.30 * (0.5 + 0.5 * Math.sin(state.clock * 2.1 + m.phase));
      ctx.fillStyle = m.gold ? `rgba(255, 240, 178, ${a})` : `rgba(255, 252, 236, ${a * 0.85})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawStoryProp(sp) {
    const img = assets[sp.img];
    if (!img) return;
    const scale = sp.h / img.height;
    const dw = img.width * scale;
    const dh = sp.h;
    if (sp.x + dw < state.cam.x - HALF_W || sp.x - dw > state.cam.x + HALF_W ||
        sp.y + 40 < state.cam.y - HALF_H || sp.y - dh - 40 > state.cam.y + HALF_H) return;

    ctx.save();
    drawContactShadow(ctx, sp.x + 2, sp.y + 1, Math.max(14, dw * 0.34), Math.max(5, dw * 0.11), 0.30);
    ctx.translate(sp.x, sp.y);
    if (sp.sway) {
      ctx.transform(1, 0, Math.sin(state.clock * 1.4 + sp.x * 0.02) * 0.024 * sp.sway, 1, 0, 0);
    }
    ctx.drawImage(img, -dw * 0.5, -dh * sp.anchorY, dw, dh);
    if (sp.glint) {
      const gp = Math.pow(Math.max(0, Math.sin(state.clock * 2.6 + sp.x * 0.05)), 6);
      if (gp > 0.05) {
        ctx.fillStyle = `rgba(255, 252, 224, ${gp * 0.85})`;
        const gy = -dh * 0.55;
        ctx.beginPath();
        ctx.moveTo(0, gy - 6 * gp);
        ctx.lineTo(2 * gp, gy);
        ctx.lineTo(0, gy + 6 * gp);
        ctx.lineTo(-2 * gp, gy);
        ctx.closePath();
        ctx.fill();
      }
    }
    if (sp.label) {
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      const tw = ctx.measureText(sp.label).width + 12;
      ctx.fillStyle = "rgba(251, 246, 234, 0.90)";
      ctx.strokeStyle = "#342921";
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(-tw * 0.5, -dh - 18, tw, 17, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#342921";
      ctx.fillText(sp.label, 0, -dh - 6);
    }
    ctx.restore();
  }

  function drawSlashesAndParticles() {
    // Rich tapered multi-layer painted slash crescent arcs
    for (const s of state.slashes) {
      const p = s.t / s.maxT;
      const alpha = Math.pow(1 - p, 1.3);
      const r = (s.finisher ? 62 : 48) + p * (s.finisher ? 26 : 16);
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);
      ctx.scale(1, s.swingDir || 1);
      const startA = -1.05 + p * 0.35;
      const endA = 0.88 + p * 0.25;
      ctx.strokeStyle = s.finisher
        ? `rgba(248, 188, 66, ${alpha * 0.55})`
        : `rgba(220, 238, 255, ${alpha * 0.45})`;
      ctx.lineWidth = (s.finisher ? 22 : 14) * (1 - p * 0.65);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(0, 0, r, startA, endA);
      ctx.stroke();
      ctx.strokeStyle = s.finisher
        ? `rgba(255, 248, 206, ${alpha * 0.96})`
        : `rgba(255, 252, 238, ${alpha * 0.94})`;
      ctx.lineWidth = (s.finisher ? 9 : 6) * (1 - p * 0.6);
      ctx.beginPath();
      ctx.arc(0, 0, r + 2, startA + 0.14, endA - 0.04);
      ctx.stroke();
      ctx.strokeStyle = `rgba(92, 66, 44, ${alpha * 0.36})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, r - 6, startA + 0.22, endA - 0.12);
      ctx.stroke();
      ctx.restore();
    }

    for (const pt of state.particles) {
      const a = clamp(pt.life / pt.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r * (0.4 + 0.6 * a), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawSunbeamsAndBirds(camLeft, camTop) {
    ctx.save();
    ctx.strokeStyle = "rgba(62, 54, 44, 0.52)";
    ctx.lineWidth = 1.5;
    for (const b of state.birds) {
      const sx = b.x - camLeft;
      const sy = b.y - camTop;
      if (sx < -40 || sx > VIEW_W + 40 || sy < -40 || sy > VIEW_H + 40) continue;
      const wing = Math.sin(state.clock * 5.4 + b.phase) * 4.5 * b.scale;
      ctx.beginPath();
      ctx.moveTo(sx - 8 * b.scale, sy - wing);
      ctx.quadraticCurveTo(sx - 3 * b.scale, sy - 3 * b.scale, sx, sy);
      ctx.quadraticCurveTo(sx + 3 * b.scale, sy - 3 * b.scale, sx + 8 * b.scale, sy - wing);
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const drift = Math.sin(state.clock * 0.35) * 18;
    const beam = ctx.createLinearGradient(0, 0, VIEW_W * 0.72, VIEW_H * 0.85);
    beam.addColorStop(0, "rgba(255, 238, 178, 0.13)");
    beam.addColorStop(0.45, "rgba(255, 232, 168, 0.05)");
    beam.addColorStop(1, "rgba(255, 232, 168, 0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(-80 + drift, 0);
    ctx.lineTo(340 + drift, 0);
    ctx.lineTo(920 + drift, VIEW_H);
    ctx.lineTo(380 + drift, VIEW_H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function draw04A() {
    // L1: Integrated hand-painted plate drawn directly at main canvas resolution (preserves native 1920x1080)
    const bgImg = getActiveBgImage();
    if (bgImg) {
      ctx.drawImage(bgImg, 0, 0, VIEW_W, VIEW_H);
    } else {
      ctx.fillStyle = state.bgCandidate === "none" ? "#efe7d3" : "#e5dcc5";
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }

    const camLeft = F_VIEW_CAM.x - HALF_W;
    const camTop = F_VIEW_CAM.y - HALF_H;

    ctx.save();
    ctx.translate(-camLeft, -camTop);
    drawHybridWorldLayers("04a");
    ctx.restore(); // world space

    // L5: Subtle 4-corner foreground foliage
    drawForegroundFoliage();

    // Optional live collision & elevation overlay ([C])
    if (state.collisionOverlay) {
      ctx.save();
      ctx.globalAlpha = 0.48;
      ctx.drawImage(buildCollisionOverlayCanvas(), 0, 0, VIEW_W, VIEW_H);
      ctx.restore();
    }
  }

  function draw04C() {
    const camLeft = state.cam.x - HALF_W - state.shakeX;
    const camTop = state.cam.y - HALF_H - state.shakeY;

    ctx.save();
    ctx.translate(-camLeft, -camTop);

    ctx.fillStyle = "#e5dcc5";
    ctx.fillRect(camLeft, camTop, VIEW_W, VIEW_H);

    // L1: Composite 04A-A (X: 310..1590, Y: 990..1710) + East (X: 1120..2400, Y: 990..1710) + North (X: 310..1590, Y: 520..1240)
    const leftImg = getLeft04CImage();
    if (leftImg && camLeft < F_VIEW_BOUNDS.xMax && camTop + VIEW_H > F_VIEW_BOUNDS.yMin) {
      ctx.drawImage(leftImg, F_VIEW_BOUNDS.xMin, F_VIEW_BOUNDS.yMin, VIEW_W, VIEW_H);
    }
    const eastRes = getEastBgResolution();
    if (eastRes.img && state.cam.y >= 1200 && camLeft + VIEW_W > EAST_VIEW_BOUNDS.xMin) {
      const maskedEast = getMaskedEastCanvas(eastRes.img, eastRes.isFallback);
      if (maskedEast) {
        ctx.drawImage(maskedEast, EAST_VIEW_BOUNDS.xMin, EAST_VIEW_BOUNDS.yMin, VIEW_W, VIEW_H);
      }
    }
    if (camTop < NORTH_VIEW_BOUNDS.yMax) {
      const northRes = getNorthBgResolution();
      if (northRes.img) {
        const maskedNorth = getMaskedNorthCanvas(northRes.img, northRes.isFallback);
        if (maskedNorth) {
          ctx.drawImage(maskedNorth, NORTH_VIEW_BOUNDS.xMin, NORTH_VIEW_BOUNDS.yMin, VIEW_W, VIEW_H);
        }
      }
    }

    drawHybridWorldLayers("04c");

    // Optional live collision & seam feather overlay ([C])
    if (state.collisionOverlay) {
      ctx.save();
      ctx.globalAlpha = 0.48;
      ctx.drawImage(
        buildCollisionOverlay04CCanvas(),
        PAN_04C_BOUNDS.xMin,
        PAN_04C_BOUNDS.yMin,
        PAN_04C_BOUNDS.xMax - PAN_04C_BOUNDS.xMin,
        PAN_04C_BOUNDS.yMax - PAN_04C_BOUNDS.yMin
      );
      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = "#fff6b8";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      for (const sx of [state.seamFeather.xStart, state.seamFeather.xEnd]) {
        ctx.beginPath();
        ctx.moveTo(sx, EAST_VIEW_BOUNDS.yMin);
        ctx.lineTo(sx, EAST_VIEW_BOUNDS.yMax);
        ctx.stroke();
      }
      for (const sy of [DEFAULT_NORTH_SEAM_FEATHER.yStart, DEFAULT_NORTH_SEAM_FEATHER.yEnd]) {
        ctx.beginPath();
        ctx.moveTo(NORTH_VIEW_BOUNDS.xMin, sy);
        ctx.lineTo(NORTH_VIEW_BOUNDS.xMax, sy);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore(); // world space

    drawSunbeamsAndBirds(camLeft, camTop);

    // L5: Subtle 4-corner foreground foliage
    drawForegroundFoliage();
  }

  function draw03B() {
    if (!terrainCanvas) terrainCanvas = bakeTerrain();
    const camLeft = state.cam.x - HALF_W;
    const camTop = state.cam.y - HALF_H;

    ctx.save();
    ctx.translate(-camLeft, -camTop);

    // 1. Baked terrain slice
    ctx.drawImage(terrainCanvas, camLeft, camTop, VIEW_W, VIEW_H, camLeft, camTop, VIEW_W, VIEW_H);

    // 2. Animated water flume splash, ripples, and west footbridge deck
    drawAnimatedWaterDetails();
    drawWestBridgeDeck();

    // 3. Y-sorted Props, Muse Landmarks, Courier, Enemies, and Player
    const cove = getCoveLayout();
    const drawList = [];
    PROPS.forEach((p, idx) => drawList.push({ y: p.y, id: idx, fn: () => drawProp(p) }));
    drawList.push({ y: LANDMARKS.WIND_BANNER.y, id: 5001, fn: drawWindBanner });
    drawList.push({ y: cove.flumeY, id: 5002, fn: drawWaterFlume });
    drawList.push({ y: cove.boatY, id: 5003, fn: drawBoatProw });
    drawList.push({ y: 1618, id: 5004, fn: drawDeliveryCartA });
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

    // 5. Screen-space 4-corner parallax foreground foliage + sunlight + paper unification + vignette
    drawForegroundFoliage();

    const beam = ctx.createLinearGradient(0, 0, VIEW_W * 0.6, VIEW_H * 0.7);
    beam.addColorStop(0, "rgba(255, 244, 206, 0.10)");
    beam.addColorStop(1, "rgba(255, 244, 206, 0)");
    ctx.fillStyle = beam;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    if (ensurePaperPattern()) {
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
  }

  function drawAnimatedWaterDetails() {
    // Animated splash streaks & foam ripples at south water flume drop
    const cove = getCoveLayout();
    ctx.save();
    const t = state.clock * 8.5;
    ctx.strokeStyle = "rgba(232, 249, 255, 0.72)";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      const off = ((t + i * 1.35) % 4) / 4;
      const y0 = cove.splashTopY + off * 40;
      ctx.beginPath();
      ctx.moveTo(cove.splashX - 4 + i * 4, y0);
      ctx.lineTo(cove.splashX - 5 + i * 4, Math.min(cove.splashBotY, y0 + 13));
      ctx.stroke();
    }
    // Pulsing white spray ring where flume water hits cove
    const splashR = 11 + Math.sin(state.clock * 5.2) * 3.2;
    ctx.strokeStyle = "rgba(244, 253, 255, 0.68)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(cove.splashX, cove.splashBotY, splashR, splashR * 0.44, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Gentle animated ripple/shimmer lines along West Brook & South Stream
    ctx.strokeStyle = "rgba(232, 249, 255, 0.36)";
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 6; i++) {
      const phase = ((state.clock * 0.32 + i * 0.17) % 1);
      const by = 1225 + phase * 440;
      if (by > WEST_BRIDGE.yTop - 6 && by < WEST_BRIDGE.yBottom + 6) continue;
      const bx = westBrookCenterX(by) + Math.sin(i * 2.1) * 7;
      ctx.beginPath();
      ctx.moveTo(bx - 3, by - 7);
      ctx.quadraticCurveTo(bx + 2, by, bx - 2, by + 8);
      ctx.stroke();
    }
    for (let i = 0; i < 5; i++) {
      const phase = ((state.clock * 0.28 + i * 0.2) % 1);
      const sy = 1610 + phase * 270;
      if (sy > SOUTH_FORD.yMin && sy < SOUTH_FORD.yMax) continue;
      const sx = southStreamCenterX(sy) + Math.cos(i * 1.9) * 8;
      ctx.beginPath();
      ctx.moveTo(sx - 2, sy - 7);
      ctx.quadraticCurveTo(sx + 3, sy, sx - 1, sy + 7);
      ctx.stroke();
    }
    for (let i = 0; i < 5; i++) {
      const phase = ((state.clock * 0.25 + i * 0.21) % 1);
      const sx = 1280 + phase * 480;
      const sy = 1946 + Math.sin((sx - 1300) * 0.008) * 9 + Math.sin(i * 2.3) * 8;
      ctx.beginPath();
      ctx.moveTo(sx - 9, sy);
      ctx.quadraticCurveTo(sx, sy - 2.5, sx + 10, sy + 0.5);
      ctx.stroke();
    }

    // Boat & cove ripples
    for (const r of state.ripples) {
      ctx.strokeStyle = `rgba(234, 249, 255, ${(r.life / r.maxLife) * 0.58})`;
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

  // North Wind Banner (1090, 1140) — Muse batch10 terrace_split_flag with gentle downwind lean/sway
  function drawWindBanner() {
    const { x, y } = LANDMARKS.WIND_BANNER;
    const img = assets.terraceSplitFlag;
    ctx.save();
    drawContactShadow(ctx, x + 8, y + 2, 18, 6, 0.34);
    if (img) {
      const h = 156;
      const dw = img.width * (h / img.height);
      const skew = 0.016 + Math.sin(state.clock * 3.2) * 0.015;
      ctx.translate(x, y);
      ctx.transform(1, 0, skew, 1, 0, 0);
      ctx.drawImage(img, -dw * 0.5, -h * 0.9688, dw, h);
    }
    ctx.restore();
  }

  // Mode-specific cove alignment: 03b preserves procedural cove; 04a/04c align cleanly to painted plate
  function getCoveLayout(mode = state.mode) {
    if (mode === "04a" || mode === "04c") {
      return {
        flumeX: 1250, flumeY: 1574, flumeH: 124,
        splashX: 1250, splashTopY: 1510, splashBotY: 1562,
        boatX: 1218, boatY: 1606, boatH: 100,
        shadowRx: 40, shadowRy: 12.5, shadowOy: -8,
      };
    }
    return {
      flumeX: 1238, flumeY: 1580, flumeH: 124,
      splashX: 1238, splashTopY: 1516, splashBotY: 1568,
      boatX: 1194, boatY: 1602, boatH: 122,
      shadowRx: 48, shadowRy: 15, shadowOy: -10,
    };
  }

  // South Water Flume — Muse batch10 terrace_water_flume overhanging retaining wall into cove
  function drawWaterFlume() {
    const img = assets.terraceWaterFlume;
    if (!img) return;
    const cove = getCoveLayout();
    const dw = img.width * (cove.flumeH / img.height);
    ctx.save();
    ctx.drawImage(img, cove.flumeX - dw * 0.5, cove.flumeY - cove.flumeH * 0.9688, dw, cove.flumeH);
    ctx.restore();
  }

  // South Boat Hull — Muse batch10 terrace_boat_hull cradled cleanly in cove water
  function drawBoatProw() {
    const img = assets.terraceBoatHull;
    const cove = getCoveLayout();
    const bob = Math.sin(state.clock * 2.1) * 1.8;
    ctx.save();
    ctx.translate(cove.boatX, cove.boatY + bob);
    // Soft underwater shadow
    ctx.fillStyle = "rgba(28, 48, 56, 0.32)";
    ctx.beginPath(); ctx.ellipse(2, cove.shadowOy, cove.shadowRx, cove.shadowRy, -0.15, 0, Math.PI * 2); ctx.fill();
    if (img) {
      const dw = img.width * (cove.boatH / img.height);
      ctx.drawImage(img, -dw * 0.5, -cove.boatH * 0.9688, dw, cove.boatH);
    }
    ctx.restore();
  }

  // 4-Corner Foreground Foliage (terrace_fg_foliage, 1.14..1.18 bounded parallax, unobstructed center & HUD)
  function drawForegroundFoliage() {
    const img = assets.terraceFgFoliage;
    if (!img) return;
    const corners = [
      { x: -16, y: -14, sx: 1, sy: 1, size: 268, alpha: 0.60, parallax: 1.16, phase: 0.0 },
      { x: VIEW_W + 16, y: -14, sx: -1, sy: 1, size: 268, alpha: 0.60, parallax: 1.15, phase: 1.7 },
      { x: -16, y: VIEW_H + 14, sx: 1, sy: -1, size: 248, alpha: 0.48, parallax: 1.17, phase: 3.1 },
      { x: VIEW_W + 16, y: VIEW_H + 14, sx: -1, sy: -1, size: 244, alpha: 0.45, parallax: 1.18, phase: 4.5 },
    ];
    const normX = Math.tanh((state.cam.x - 1100) / 260);
    const normY = Math.tanh((state.cam.y - 1250) / 260);
    for (const c of corners) {
      const extra = (c.parallax - 1) * 145;
      const px = -normX * extra + Math.sin(state.clock * 1.1 + c.phase) * 2.2;
      const py = -normY * extra + Math.cos(state.clock * 0.9 + c.phase) * 1.6;
      ctx.save();
      ctx.globalAlpha = c.alpha;
      ctx.translate(c.x + px, c.y + py);
      ctx.scale(c.sx, c.sy);
      ctx.drawImage(img, 0, 0, c.size, c.size);
      ctx.restore();
    }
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

  // Collection Tower T: Muse tower + rotating white bifurcated sails (center strictly 256, 256)
  function drawCollectionTower(p, dw, dh) {
    const img = assets[p.img];
    if (img) ctx.drawImage(img, -dw * 0.5, -dh * p.anchorY, dw, dh);

    const sailImg = assets.terraceWindmillSailWhite;
    if (!sailImg) return;
    const sailSize = 316;
    ctx.save();
    ctx.translate(2, -dh * 0.62);
    ctx.rotate(state.sailAngle);
    ctx.drawImage(sailImg, -sailSize * 0.5, -sailSize * 0.5, sailSize, sailSize);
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
    if (p.fade) {
      if (state.mode === "04a" || state.mode === "04c") {
        alpha = p._fadeAlpha !== undefined ? p._fadeAlpha : 1;
      } else if (state.player.y < p.y - 6 && Math.abs(state.player.x - p.x) < dw * 0.42 && p.y - state.player.y < dh * 0.9) {
        alpha = 0.56;
      }
    }

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(p.x, p.y);
    if (p.sway) {
      ctx.transform(1, 0, Math.sin(state.clock * 1.3 + p.x * 0.015) * 0.018 * p.sway + 0.015, 1, 0, 0);
    }
    ctx.save();
    if (p.flipX) ctx.scale(-1, 1);
    if (p.type === "collection_tower") {
      drawCollectionTower(p, dw, dh);
    } else {
      ctx.drawImage(img, -dw * 0.5, -dh * p.anchorY, dw, dh);
    }
    ctx.restore();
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
    const h = 94, dw = img.width * (h / img.height);
    ctx.save();
    drawContactShadow(ctx, c.x, c.y, 17, 6, 0.34);
    ctx.translate(c.x, c.y - Math.sin(c.bob) * 0.9);
    ctx.drawImage(img, -dw * 0.5, -h * 0.9688, dw, h);
    ctx.restore();
  }

  function drawPlayer() {
    const p = state.player;
    const doll = state.heroVariant === "b"
      ? (assets.playerNbB || assets.playerDoll)
      : state.heroVariant === "old"
        ? assets.playerDoll
        : (assets.playerNbA || assets.playerDoll);
    if (!doll) return;
    const h = state.heroVariant === "old" ? 82 : 94;
    const dw = doll.width * (h / doll.height);

    // Dodge afterimage ghosts
    for (const gh of state.ghosts) {
      const ga = (gh.life / gh.maxLife) * 0.36;
      const gFlip = gh.dir === "e" || (gh.dir !== "w" && gh.facing.includes("e"));
      ctx.save();
      ctx.globalAlpha = ga;
      ctx.translate(gh.x, gh.y);
      if (gFlip) ctx.scale(-1, 1);
      ctx.drawImage(doll, -dw * 0.5, -h * 0.9688, dw, h);
      ctx.restore();
    }

    const flip = p.dir === "e" || (p.dir !== "w" && p.facing.includes("e"));
    const bob = p.moving ? Math.abs(Math.sin(p.walkTime * Math.PI)) * 3.8 : Math.sin(state.clock * 2.4) * 1.1;
    const runLean = p.moving ? Math.sin(p.walkTime * Math.PI * 0.5) * 0.045 + 0.04 : 0;

    ctx.save();
    drawContactShadow(ctx, p.x, p.y - 1, 18, 6.2, 0.38);
    ctx.translate(p.x, p.y - bob);
    if (p.invuln > 0 && Math.floor(state.clock * 14) % 2 === 0) ctx.globalAlpha = 0.65;
    if (flip) ctx.scale(-1, 1);
    ctx.scale(p.squashX || 1, p.squashY || 1);
    if (p.attackAnim > 0) ctx.rotate(-p.attackAnim * 0.28);
    else if (p.moving) ctx.transform(1, 0, -runLean, 1, 0, 0);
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
    const sx = e.squashX || 1;
    const sy = e.squashY || 1;
    if (e.type === "dew_wisp") {
      const hover = 7 + Math.sin(e.hop) * 5.5;
      drawContactShadow(ctx, e.x, e.y + 1, 15, 5.5, 0.32);
      const img = assets.dewWisp;
      if (img) {
        const h = 70, dw = img.width * (h / img.height);
        ctx.translate(e.x, e.y - hover);
        ctx.scale(sx, sy);
        if (e.hitFlash > 0) ctx.filter = "brightness(1.65)";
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
        ctx.scale(sx, sy);
        if (e.hitFlash > 0) ctx.filter = "brightness(1.65)";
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
    if (state.mode === "04a") {
      state.player.x = clamp(state.player.x, F_VIEW_BOUNDS.xMin + 18, F_VIEW_BOUNDS.xMax - 18);
      state.player.y = clamp(state.player.y, F_VIEW_BOUNDS.yMin + 18, F_VIEW_BOUNDS.yMax - 18);
      state.cam = { x: F_VIEW_CAM.x, y: F_VIEW_CAM.y };
    } else if (state.mode === "04c") {
      state.player.x = clamp(state.player.x, PAN_04C_BOUNDS.xMin + 18, PAN_04C_BOUNDS.xMax - 18);
      state.player.y = clamp(state.player.y, PAN_04C_BOUNDS.yMin + 18, PAN_04C_BOUNDS.yMax - 18);
      state.cam = compute04CTargetCam(state.player.x, state.player.y, null);
    } else {
      state.cam = clampCam(x, y);
    }
    syncHud();
    if (state.started) draw();
  }

  function setHud(visible) {
    state.hudVisible = Boolean(visible);
    ui.hud.classList.toggle("hud-off", !state.hudVisible);
    if (ui.btnHudRestore) ui.btnHudRestore.classList.toggle("hidden", state.hudVisible);
    if (state.started) draw();
    return state.hudVisible;
  }

  function syncToolbarUI() {
    const bgRes = state.mode === "04a" ? getBgResolution() : null;
    const isHybrid = state.mode === "04a" || state.mode === "04c";
    for (const btn of ui.modeBtns) {
      const m = btn.getAttribute("data-mode");
      const b = btn.getAttribute("data-bg");
      if (!btn.dataset.baseLabel) btn.dataset.baseLabel = btn.textContent;
      if (!btn.dataset.baseTitle) btn.dataset.baseTitle = btn.title || "";
      let isFallbackBtn = false;
      let fallbackTag = "(代替)";
      let fallbackDetail = "ガイド代替";
      let active = false;
      if (m === "03b") {
        active = state.mode === "03b";
      } else if (m === "04c") {
        const eastFb = Boolean(bgCache.east && bgCache.east.status === "error");
        const northFb = Boolean(bgCache.north && bgCache.north.status === "error");
        isFallbackBtn = eastFb || northFb;
        if (northFb && !eastFb) {
          fallbackTag = "(北ガイド)";
          fallbackDetail = "北側ガイド代替";
        } else if (eastFb && !northFb) {
          fallbackTag = "(東ガイド)";
          fallbackDetail = "東側ガイド代替";
        } else if (isFallbackBtn) {
          fallbackDetail = "延長ガイド代替";
        }
        active = state.mode === "04c";
      } else {
        isFallbackBtn = Boolean(b && b !== "none" && b !== "layout" && bgCache[b] && bgCache[b].status === "error");
        active = state.mode === "04a" && bgRes && b === bgRes.activeKey && !isFallbackBtn;
      }
      btn.classList.toggle("is-fallback", isFallbackBtn);
      btn.textContent = isFallbackBtn ? `${btn.dataset.baseLabel}${fallbackTag}` : btn.dataset.baseLabel;
      btn.title = isFallbackBtn
        ? `${btn.dataset.baseTitle}（未読込のため${fallbackDetail}）`
        : btn.dataset.baseTitle;
      btn.classList.toggle("active", active);
    }
    for (const btn of ui.o4aOnlyBtns) {
      btn.classList.toggle("is-hidden", !isHybrid);
    }
    if (ui.btnCollision) ui.btnCollision.classList.toggle("active", isHybrid && state.collisionOverlay);
    if (ui.btnPlayer) ui.btnPlayer.classList.toggle("active", isHybrid && state.showPlayer);
    for (const btn of ui.heroBtns) {
      btn.classList.toggle("active", btn.getAttribute("data-hero") === state.heroVariant);
    }
  }

  function findNearestWalkable(x, y, mode) {
    if (isWalkable(x, y, 16, mode)) return { x, y };
    for (let r = 16; r <= 240; r += 16) {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const cx = x + Math.cos(a) * r;
        const cy = y + Math.sin(a) * r;
        if (isWalkable(cx, cy, 16, mode)) return { x: cx, y: cy };
      }
    }
    return { x: LANDMARKS.F.x, y: LANDMARKS.F.y };
  }

  function setMode(mode) {
    const nextMode = (mode === "04a" || mode === "04c" || mode === "05")
      ? (mode === "05" ? "04c" : mode)
      : "03b";
    state.mode = nextMode;
    state.ripples = [];
    if (nextMode === "04a") {
      state.projectiles.length = 0;
      state.slashes.length = 0;
      for (const e of state.enemies) e.telegraph = 0;
      ensureBgLoaded(state.bgCandidate);
      if (state.player.x < F_VIEW_BOUNDS.xMin + 18 || state.player.x > F_VIEW_BOUNDS.xMax - 18 ||
          state.player.y < F_VIEW_BOUNDS.yMin + 18 || state.player.y > F_VIEW_BOUNDS.yMax - 18) {
        goTo(LANDMARKS.F.x, LANDMARKS.F.y);
      } else {
        state.cam = { x: F_VIEW_CAM.x, y: F_VIEW_CAM.y };
      }
    } else if (nextMode === "04c") {
      state.projectiles.length = 0;
      state.slashes.length = 0;
      for (const e of state.enemies) e.telegraph = 0;
      ensureBgLoaded("a");
      ensureBgLoaded("east");
      ensureBgLoaded("north");
      if (state.player.x < PAN_04C_BOUNDS.xMin + 18 || state.player.x > PAN_04C_BOUNDS.xMax - 18 ||
          state.player.y < PAN_04C_BOUNDS.yMin + 18 || state.player.y > PAN_04C_BOUNDS.yMax - 18) {
        goTo(LANDMARKS.F.x, LANDMARKS.F.y);
      } else {
        if (!isWalkable(state.player.x, state.player.y, 16, "04c")) {
          const safePt = findNearestWalkable(state.player.x, state.player.y, "04c");
          state.player.x = safePt.x;
          state.player.y = safePt.y;
          state.player.dest = null;
        }
        state.cam = compute04CTargetCam(state.player.x, state.player.y, null);
      }
    } else {
      if (!terrainCanvas) terrainCanvas = bakeTerrain();
      ensurePaperPattern();
      if (!isWalkable(state.player.x, state.player.y, 16, "03b")) {
        const safePt = findNearestWalkable(state.player.x, state.player.y, "03b");
        state.player.x = safePt.x;
        state.player.y = safePt.y;
        state.player.dest = null;
      }
      state.cam = clampCam(state.player.x, state.player.y);
    }
    syncToolbarUI();
    syncHud();
    if (state.started) draw();
    return state.mode;
  }

  function setBgCandidate(key) {
    const nextKey = (key === "none" || BG_CANDIDATES[key]) ? key : "layout";
    state.bgCandidate = nextKey;
    if (state.mode === "04a") ensureBgLoaded(nextKey);
    syncToolbarUI();
    if (state.started) draw();
    return state.bgCandidate;
  }

  function setSeamFeather(xStart, xEnd) {
    const lo = clamp(Number(xStart), EAST_VIEW_BOUNDS.xMin, F_VIEW_BOUNDS.xMax);
    const hi = clamp(Number(xEnd), lo, F_VIEW_BOUNDS.xMax);
    state.seamFeather = {
      xStart: Number.isFinite(lo) ? lo : DEFAULT_SEAM_FEATHER.xStart,
      xEnd: Number.isFinite(hi) ? hi : DEFAULT_SEAM_FEATHER.xEnd,
    };
    eastMaskedKey = "";
    if (state.started) draw();
    return { ...state.seamFeather };
  }

  function setCollisionOverlay(on) {
    state.collisionOverlay = Boolean(on);
    syncToolbarUI();
    if (state.started) draw();
    return state.collisionOverlay;
  }

  function setShowPlayer(on) {
    state.showPlayer = Boolean(on);
    syncToolbarUI();
    if (state.started) draw();
    return state.showPlayer;
  }

  function setHeroVariant(variant) {
    state.heroVariant = (variant === "b" || variant === "old") ? variant : "a";
    syncToolbarUI();
    if (state.started) draw();
    return state.heroVariant;
  }

  function matchesKey(e, code, ch) {
    if (e.code === code) return true;
    return !e.ctrlKey && !e.metaKey && !e.altKey && typeof e.key === "string" && e.key.toLowerCase() === ch;
  }

  window.addEventListener("keydown", (e) => {
    keys.add(e.code);
    if (e.code === "Digit1" || e.code === "Numpad1") holdAttackKey = true;
    if (e.code === "Space") { e.preventDefault(); triggerDodge(); }
    if (matchesKey(e, "KeyH", "h") && !e.repeat) {
      e.preventDefault();
      setHud(!state.hudVisible);
    }
    if (matchesKey(e, "KeyC", "c") && !e.repeat && (state.mode === "04a" || state.mode === "04c")) {
      e.preventDefault();
      setCollisionOverlay(!state.collisionOverlay);
    }
    if (matchesKey(e, "KeyP", "p") && !e.repeat && (state.mode === "04a" || state.mode === "04c")) {
      e.preventDefault();
      setShowPlayer(!state.showPlayer);
    }
  });
  window.addEventListener("keyup", (e) => {
    keys.delete(e.code);
    if (e.code === "Digit1" || e.code === "Numpad1") holdAttackKey = false;
  });
  window.addEventListener("blur", () => { keys.clear(); holdAttackKey = false; resetPadState(); });
  window.addEventListener("gamepaddisconnected", resetPadState);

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
  if (ui.btnHudRestore) ui.btnHudRestore.addEventListener("click", () => setHud(true));
  for (const btn of ui.modeBtns) {
    btn.addEventListener("click", () => {
      const m = btn.getAttribute("data-mode");
      const b = btn.getAttribute("data-bg");
      if (b) setBgCandidate(b);
      setMode(m);
    });
  }
  if (ui.btnCollision) ui.btnCollision.addEventListener("click", () => setCollisionOverlay(!state.collisionOverlay));
  if (ui.btnPlayer) ui.btnPlayer.addEventListener("click", () => setShowPlayer(!state.showPlayer));
  for (const btn of ui.heroBtns) {
    btn.addEventListener("click", () => setHeroVariant(btn.getAttribute("data-hero")));
  }

  window.__TERRACE_TEST__ = {
    goTo,
    setHud,
    setMode,
    setBgCandidate,
    setSeamFeather,
    setCollisionOverlay,
    setShowPlayer,
    setHeroVariant,
    getElevation,
    isWalkable,
    canInteractAcross,
    getState() {
      const p = state.player;
      const z = getZoneInfo(p.x, p.y);
      const eastRes = state.mode === "04c" ? getEastBgResolution() : null;
      const northRes = state.mode === "04c" ? getNorthBgResolution() : null;
      return {
        mode: state.mode,
        bgCandidate: state.bgCandidate,
        seamFeather: { ...state.seamFeather },
        northSeamFeather: { ...DEFAULT_NORTH_SEAM_FEATHER },
        eastPlate: eastRes ? (eastRes.isFallback ? "fallback_layout" : (eastRes.img ? "batch12" : eastRes.status)) : null,
        northPlate: northRes ? (northRes.isFallback ? "fallback_layout" : (northRes.img ? "batch14" : northRes.status)) : null,
        collisionOverlay: state.collisionOverlay,
        showPlayer: state.showPlayer,
        hasPaperPattern: Boolean(paperPattern),
        ripplesCount: state.ripples.length,
        projectilesCount: state.projectiles.length,
        player: { x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10, elev: z.elev, zone: z.zone, hp: p.hp, maxHp: p.maxHp },
        cam: { x: Math.round(state.cam.x * 10) / 10, y: Math.round(state.cam.y * 10) / 10 },
        hudVisible: state.hudVisible,
        viewport: { w: VIEW_W, h: VIEW_H },
        world: { w: WORLD_W, h: WORLD_H },
        enemies: state.enemies.map((e) => ({ id: e.id, zone: e.zone, type: e.type, x: e.x, y: e.y, hp: e.hp, dead: e.dead, telegraph: e.telegraph })),
      };
    },
    step(dt = 0.016) {
      if (state.started) update(dt);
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
  syncToolbarUI();
  window.addEventListener("resize", updateLayout);

  loadAll((pct) => {
    ui.loadFill.style.width = `${Math.round(pct * 100)}%`;
  }).then(() => {
    if (state.mode === "04a") {
      ui.loadText.textContent = "ハイブリッド背景を準備しています…";
      ensureBgLoaded(state.bgCandidate);
    } else if (state.mode === "04c") {
      ui.loadText.textContent = "東側・北側延長背景と継ぎ目マスクを準備しています…";
      ensureBgLoaded("a");
      ensureBgLoaded("east");
      ensureBgLoaded("north");
    } else {
      ui.loadText.textContent = "水彩地形を焼き付けています…";
      terrainCanvas = bakeTerrain();
      ensurePaperPattern();
    }
    spawnInitialEntities();
    if (state.mode === "04a" || state.mode === "04c") {
      goTo(LANDMARKS.F.x, LANDMARKS.F.y);
    } else {
      goTo(LANDMARKS.A.x, LANDMARKS.A.y);
    }
    state.started = true;
    ui.veil.classList.add("fade");
    setTimeout(() => ui.veil.classList.add("hidden"), 400);
    requestAnimationFrame(loop);
  });
})(window);
