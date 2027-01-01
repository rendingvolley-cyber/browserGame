// 2.5D Watercolor Scene Engine — reuses real hand-painted Muse WebP assets with Y-sorting
(function (global) {
  const ASSET_ROOT = "../phase0a/assets/muse/";

  const MANIFEST = {
    // Terrain & surfaces
    grass: ASSET_ROOT + "batch2/grassland_seamless.webp",
    grassSoil: ASSET_ROOT + "selected/grass_soil.webp",
    dirt: ASSET_ROOT + "selected/dirt_path.webp",
    water: ASSET_ROOT + "selected/water.webp",
    bridgeWood: ASSET_ROOT + "batch4/bridge_wood_grey_variant.webp",
    stoneWall: ASSET_ROOT + "batch2/stone_wall_seamless.webp",
    stoneWallMoss: ASSET_ROOT + "moss-stone-wall-texture.webp",
    cliffSeamless: ASSET_ROOT + "batch5/cliff_front_seamless.webp",
    watersideRock: ASSET_ROOT + "batch4/waterside_rocky_variant.webp",
    // Architecture & props
    hut: ASSET_ROOT + "batch6/hut_variant_a.webp",
    tower: ASSET_ROOT + "tower.webp",
    blades: ASSET_ROOT + "blades.webp",
    sign: ASSET_ROOT + "sign.webp",
    cliff: ASSET_ROOT + "batch6/rock_front.webp",
    cliffLeft: ASSET_ROOT + "batch6/rock_left_end.webp",
    cliffRight: ASSET_ROOT + "batch6/rock_right_end.webp",
    boulders: ASSET_ROOT + "batch2/stones_boulders.webp",
    flatStones: ASSET_ROOT + "batch2/stones_flat_cluster.webp",
    // Trees & canopies
    treeBroad: ASSET_ROOT + "batch2/tree_broad_main.webp",
    treeTall: ASSET_ROOT + "batch2/tree_tall_variant.webp",
    treeWind: ASSET_ROOT + "batch2/tree_windswept_variant.webp",
    treeCanopy: ASSET_ROOT + "batch5/tree_canopy.webp",
    // Flora
    fern: ASSET_ROOT + "batch4/fern_cluster.webp",
    fernFlower: ASSET_ROOT + "batch4/fern_flower_cluster.webp",
    violet: ASSET_ROOT + "batch4/broadleaf_violet_cluster.webp",
    denseLeaf: ASSET_ROOT + "batch4/dense_leaf_cluster.webp",
    bush: ASSET_ROOT + "selected/bush.webp",
    leafLarge: ASSET_ROOT + "selected/leaf_cluster_large.webp",
    leafSmall: ASSET_ROOT + "selected/leaf_cluster_small.webp",
    wildflowers: ASSET_ROOT + "selected/wildflowers.webp",
    iris: ASSET_ROOT + "batch2/waterside_iris.webp",
    reeds: ASSET_ROOT + "batch2/waterside_reeds.webp",
    sedge: ASSET_ROOT + "batch2/waterside_sedge.webp",
    // Player (batch3: 8-dir idle + 4-frame front/back/side walk)
    p_idle_s: ASSET_ROOT + "batch3/idle_front.webp",
    p_idle_n: ASSET_ROOT + "batch3/idle_back.webp",
    p_idle_e: ASSET_ROOT + "batch3/idle_right.webp",
    p_idle_w: ASSET_ROOT + "batch3/idle_left.webp",
    p_idle_se: ASSET_ROOT + "batch3/idle_front_right.webp",
    p_idle_sw: ASSET_ROOT + "batch3/idle_front_left.webp",
    p_idle_ne: ASSET_ROOT + "batch3/idle_back_right.webp",
    p_idle_nw: ASSET_ROOT + "batch3/idle_back_left.webp",
    p_walk_s_1: ASSET_ROOT + "batch3/walk_front_1.webp",
    p_walk_s_2: ASSET_ROOT + "batch3/walk_front_2.webp",
    p_walk_s_3: ASSET_ROOT + "batch3/walk_front_3.webp",
    p_walk_s_4: ASSET_ROOT + "batch3/walk_front_4.webp",
    p_walk_n_1: ASSET_ROOT + "batch3/walk_back_1.webp",
    p_walk_n_2: ASSET_ROOT + "batch3/walk_back_2.webp",
    p_walk_n_3: ASSET_ROOT + "batch3/walk_back_3.webp",
    p_walk_n_4: ASSET_ROOT + "batch3/walk_back_4.webp",
    p_walk_e_1: ASSET_ROOT + "batch3/walk_side_1.webp",
    p_walk_e_2: ASSET_ROOT + "batch3/walk_side_2.webp",
    p_walk_e_3: ASSET_ROOT + "batch3/walk_side_3.webp",
    p_walk_e_4: ASSET_ROOT + "batch3/walk_side_4.webp",
    // Companion / Guide NPC (batch6 painted courier)
    npc_idle_se: ASSET_ROOT + "batch6/idle_front_right.webp",
    npc_idle_sw: ASSET_ROOT + "batch6/idle_front_left.webp",
    npc_idle_s: ASSET_ROOT + "batch6/idle_front.webp",
    npc_idle_ne: ASSET_ROOT + "batch6/idle_back_right.webp",
    npc_idle_nw: ASSET_ROOT + "batch6/idle_back_left.webp",
    npc_idle_n: ASSET_ROOT + "batch6/idle_back.webp",
    npc_idle_e: ASSET_ROOT + "batch6/idle_right.webp",
    npc_idle_w: ASSET_ROOT + "batch6/idle_left.webp",
    // Enemies, gather nodes, bridge & lanterns (batch8)
    mossSlimeIdle: ASSET_ROOT + "batch8/moss_slime_idle_a.webp",
    mossSlimeHop: ASSET_ROOT + "batch8/moss_slime_hop_a.webp",
    dewWisp: ASSET_ROOT + "batch8/dew_wisp_a.webp",
    dewHerbNode: ASSET_ROOT + "batch8/dew_herb_node_c.webp",
    copperOreNode: ASSET_ROOT + "batch8/copper_ore_node_b.webp",
    bridgeFloor: ASSET_ROOT + "batch8/bridge_parts_b_floor.webp",
    bridgeBackRail: ASSET_ROOT + "batch8/bridge_parts_b_back_rail.webp",
    bridgeFrontRail: ASSET_ROOT + "batch8/bridge_parts_b_front_rail.webp",
    bridgeLantern: ASSET_ROOT + "batch8/bridge_lantern_post_a.webp",
    // Batch9 painterly grass tiles, props, pebbles & doll characters
    grassPainterlySun: ASSET_ROOT + "batch9/grass_painterly_sun_a.webp",
    grassPainterlyShade: ASSET_ROOT + "batch9/grass_painterly_shade_a.webp",
    slatePebblesA: ASSET_ROOT + "batch9/slate_pebble_clusters_a.webp",
    slatePebblesC: ASSET_ROOT + "batch9/slate_pebble_clusters_c.webp",
    fenceBroken: ASSET_ROOT + "batch9/wooden_fence_broken_b.webp",
    stump: ASSET_ROOT + "batch9/stump_a.webp",
    logsA: ASSET_ROOT + "batch9/logs_a.webp",
    logsB: ASSET_ROOT + "batch9/logs_b.webp",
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
    mielDoll: ASSET_ROOT + "batch13_hero_nb/companion_miel_nb.webp",
    mielWalk: ASSET_ROOT + "batch13_hero_nb/companion_miel_nb_walk.webp",
    mielCast: ASSET_ROOT + "batch13_hero_nb/companion_miel_nb_cast.webp",
  };

  const WORLD_W = 1920;
  const WORLD_H = 1220;

  // River geometry (winding north → south through the middle-left of the valley)
  function riverCenterX(y) {
    return 890 + Math.sin((y - 120) * 0.0052) * 86 + Math.sin(y * 0.011) * 26;
  }
  function riverHalfW(y) {
    return 76 + Math.sin(y * 0.008) * 14;
  }

  // Bridge sits comfortably near the center of the opening camera view
  const BRIDGE = {
    yTop: 612,
    yBottom: 724,
    xLeft: 760,
    xRight: 1052,
  };

  // Winding road polylines
  const ROAD_MAIN = [
    [-40, 678], [210, 670], [430, 646], [620, 668], [760, 668],
    [1052, 668], [1220, 650], [1390, 598], [1570, 560], [1960, 552],
  ];
  const ROAD_NORTH = [
    [1220, 650], [1190, 540], [1185, 420], [1230, 310],
  ];
  const ROAD_SOUTH = [
    [1220, 650], [1255, 790], [1320, 940], [1420, 1080],
  ];
  const ROAD_WEST_HUT = [
    [430, 646], [495, 588], [520, 520],
  ];

  // World prop placements (carefully composed so first viewport = postcard!)
  const PROPS = [
    // West bank cottage (left mid-ground, ToS diorama scale ~5.0x player)
    { type: "hut", img: "hut", x: 515, y: 500, h: 352, anchorY: 0.90, collide: { rx: 112, ry: 50, ox: 0, oy: -38 }, fade: true },
    // Signpost right at the bridge west approach
    { type: "sign", img: "sign", x: 716, y: 604, h: 96, anchorY: 0.94, collide: { rx: 14, ry: 10, ox: 0, oy: -4 } },
    // Windmill landmark crowning the east meadow directly (removed blocky 3-piece cliff wall that obscured the tower!)
    { type: "windmill", img: "tower", x: 1286, y: 472, h: 376, anchorY: 0.92, collide: { rx: 68, ry: 34, ox: 0, oy: -28 }, fade: true },
    { type: "boulder", img: "boulders", x: 1106, y: 448, h: 92, anchorY: 0.90, collide: { rx: 38, ry: 18, ox: 0, oy: -10 } },
    { type: "boulder", img: "boulders", x: 1404, y: 480, h: 96, anchorY: 0.90, collide: { rx: 40, ry: 19, ox: 0, oy: -10 } },
    // Flat stepping boulders along meadow edges & riverbank accents (clear of bridge!)
    { type: "flatStones", img: "flatStones", x: 636, y: 766, h: 66, anchorY: 0.86 },
    { type: "flatStones", img: "flatStones", x: 1142, y: 752, h: 64, anchorY: 0.86 },
    { type: "flatStones", img: "flatStones", x: 822, y: 468, h: 58, anchorY: 0.86 },
    { type: "flatStones", img: "flatStones", x: 998, y: 804, h: 62, anchorY: 0.86 },
    // Mossy boulder clusters
    { type: "boulder", img: "boulders", x: 356, y: 790, h: 96, anchorY: 0.90, collide: { rx: 40, ry: 19, ox: 0, oy: -10 } },
    { type: "boulder", img: "boulders", x: 1492, y: 690, h: 108, anchorY: 0.90, collide: { rx: 44, ry: 21, ox: 0, oy: -10 } },
    { type: "boulder", img: "boulders", x: 740, y: 446, h: 82, anchorY: 0.90, collide: { rx: 32, ry: 16, ox: 0, oy: -8 } },
    { type: "boulder", img: "boulders", x: 1094, y: 842, h: 88, anchorY: 0.90, collide: { rx: 36, ry: 17, ox: 0, oy: -8 } },

    // Framing & background swaying watercolor trees (ToS diorama scale 5.2-6.0x player, with canopy fade!)
    { type: "tree", img: "treeBroad", x: 312, y: 472, h: 392, anchorY: 0.96, collide: { rx: 32, ry: 16 }, sway: 0.8, fade: true },
    { type: "tree", img: "treeTall", x: 696, y: 382, h: 416, anchorY: 0.96, collide: { rx: 30, ry: 16 }, sway: 1.0, fade: true },
    { type: "tree", img: "treeWind", x: 1510, y: 454, h: 422, anchorY: 0.96, collide: { rx: 32, ry: 16 }, sway: 1.3, fade: true },
    { type: "tree", img: "treeBroad", x: 1656, y: 610, h: 384, anchorY: 0.96, collide: { rx: 30, ry: 16 }, sway: 0.9, fade: true },
    { type: "tree", img: "treeTall", x: 246, y: 748, h: 378, anchorY: 0.96, collide: { rx: 28, ry: 14 }, sway: 1.1, fade: true },
    { type: "tree", img: "treeWind", x: 1092, y: 330, h: 368, anchorY: 0.96, collide: { rx: 28, ry: 14 }, sway: 1.4, fade: true },
    { type: "tree", img: "treeBroad", x: 1682, y: 892, h: 430, anchorY: 0.96, collide: { rx: 34, ry: 18 }, sway: 0.85, fade: true },
    { type: "tree", img: "treeTall", x: 438, y: 988, h: 408, anchorY: 0.96, collide: { rx: 30, ry: 16 }, sway: 1.0, fade: true },
    { type: "tree", img: "treeBroad", x: 582, y: 970, h: 372, anchorY: 0.96, collide: { rx: 28, ry: 14 }, sway: 1.0, fade: true },

    // Grounding shrubbery hugging cliff bases (aligned beneath repositioned east cliff)
    { type: "plant", img: "bush", x: 1154, y: 492, h: 90, anchorY: 0.92, sway: 0.7 },
    { type: "plant", img: "leafLarge", x: 1204, y: 496, h: 82, anchorY: 0.92, sway: 0.8 },
    { type: "plant", img: "fern", x: 1252, y: 498, h: 82, anchorY: 0.92, sway: 1.0 },
    { type: "plant", img: "fernFlower", x: 1338, y: 500, h: 86, anchorY: 0.92, sway: 1.0 },
    { type: "plant", img: "bush", x: 1408, y: 496, h: 92, anchorY: 0.92, sway: 0.75 },
    { type: "plant", img: "denseLeaf", x: 1456, y: 502, h: 92, anchorY: 0.92, sway: 0.8 },

    // Waterside plants (pushed cleanly clear of bridge railings!)
    { type: "plant", img: "reeds", x: 774, y: 544, h: 86, anchorY: 0.94, sway: 1.6 },
    { type: "plant", img: "iris", x: 804, y: 504, h: 72, anchorY: 0.94, sway: 1.4 },
    { type: "plant", img: "sedge", x: 1006, y: 552, h: 70, anchorY: 0.94, sway: 1.5 },
    { type: "plant", img: "iris", x: 1038, y: 502, h: 76, anchorY: 0.94, sway: 1.3 },
    { type: "plant", img: "reeds", x: 806, y: 786, h: 92, anchorY: 0.94, sway: 1.7 },
    { type: "plant", img: "iris", x: 774, y: 816, h: 78, anchorY: 0.94, sway: 1.4 },
    { type: "plant", img: "reeds", x: 1026, y: 794, h: 90, anchorY: 0.94, sway: 1.6 },
    { type: "plant", img: "sedge", x: 992, y: 836, h: 74, anchorY: 0.94, sway: 1.4 },
    { type: "plant", img: "reeds", x: 862, y: 438, h: 80, anchorY: 0.94, sway: 1.5 },
    { type: "plant", img: "iris", x: 1054, y: 446, h: 76, anchorY: 0.94, sway: 1.4 },

    // Meadow wildflower & fern clusters (hugging hut, rocks, roadsides — center kept clean!)
    { type: "plant", img: "fernFlower", x: 422, y: 528, h: 74, anchorY: 0.92, sway: 1.0 },
    { type: "plant", img: "wildflowers", x: 454, y: 552, h: 52, anchorY: 0.92, sway: 1.0 },
    { type: "plant", img: "violet", x: 616, y: 530, h: 68, anchorY: 0.92, sway: 0.9 },
    { type: "plant", img: "leafSmall", x: 382, y: 504, h: 62, anchorY: 0.92, sway: 0.9 },
    { type: "plant", img: "fern", x: 378, y: 696, h: 62, anchorY: 0.92, sway: 1.0 },
    { type: "plant", img: "wildflowers", x: 644, y: 742, h: 50, anchorY: 0.92, sway: 1.0 },
    { type: "plant", img: "fernFlower", x: 664, y: 724, h: 70, anchorY: 0.92, sway: 1.1 },
    { type: "plant", img: "violet", x: 1126, y: 584, h: 70, anchorY: 0.92, sway: 0.9 },
    { type: "plant", img: "leafSmall", x: 1368, y: 528, h: 64, anchorY: 0.92, sway: 1.0 },
    { type: "plant", img: "wildflowers", x: 1472, y: 724, h: 54, anchorY: 0.92, sway: 1.0 },
    { type: "plant", img: "violet", x: 1166, y: 806, h: 74, anchorY: 0.92, sway: 0.9 },
    { type: "plant", img: "fern", x: 1424, y: 734, h: 66, anchorY: 0.92, sway: 1.0 },
    { type: "plant", img: "fernFlower", x: 1320, y: 866, h: 74, anchorY: 0.92, sway: 1.1 },
    { type: "plant", img: "bush", x: 540, y: 764, h: 78, anchorY: 0.92, sway: 0.8 },
    { type: "plant", img: "leafLarge", x: 320, y: 814, h: 80, anchorY: 0.92, sway: 0.85 },
    { type: "plant", img: "fernFlower", x: 748, y: 862, h: 78, anchorY: 0.92, sway: 1.0 },

    // Rustic boundary fences, stumps & woodcraft props (batch9, clear of all roads & onBridge)
    { type: "fence", img: "fenceBroken", x: 362, y: 602, h: 72, anchorY: 0.9688, collide: { rx: 24, ry: 10, ox: 0, oy: -4 } },
    { type: "fence", img: "fenceBroken", x: 598, y: 588, h: 72, anchorY: 0.9688, collide: { rx: 24, ry: 10, ox: 0, oy: -4 } },
    { type: "fence", img: "fenceBroken", x: 584, y: 734, h: 72, anchorY: 0.9688, collide: { rx: 24, ry: 10, ox: 0, oy: -4 } },
    { type: "fence", img: "fenceBroken", x: 1486, y: 520, h: 72, anchorY: 0.9688, collide: { rx: 24, ry: 10, ox: 0, oy: -4 } },

    { type: "stump", img: "stump", x: 364, y: 576, h: 68, anchorY: 0.9688, collide: { rx: 22, ry: 10, ox: 0, oy: -4 } },
    { type: "stump", img: "stump", x: 642, y: 448, h: 66, anchorY: 0.9688, collide: { rx: 20, ry: 10, ox: 0, oy: -4 } },
    { type: "stump", img: "stump", x: 1376, y: 782, h: 70, anchorY: 0.9688, collide: { rx: 22, ry: 10, ox: 0, oy: -4 } },

    { type: "logs", img: "logsB", x: 568, y: 522, h: 84, anchorY: 0.9688, collide: { rx: 24, ry: 10, ox: 0, oy: -4 } },
    { type: "logs", img: "logsA", x: 1454, y: 462, h: 74, anchorY: 0.9688, collide: { rx: 22, ry: 10, ox: 0, oy: -4 } },
    { type: "logs", img: "logsA", x: 1424, y: 774, h: 72, anchorY: 0.9688, collide: { rx: 22, ry: 10, ox: 0, oy: -4 } },

    // Natural slate pebble clusters along road edges, riverbanks, boulders & stumps (9 subtle placements)
    { type: "pebble", img: "slatePebblesA", x: 674, y: 608, h: 42, anchorY: 0.9688 },
    { type: "pebble", img: "slatePebblesC", x: 704, y: 728, h: 40, anchorY: 0.9688 },
    { type: "pebble", img: "slatePebblesA", x: 386, y: 594, h: 38, anchorY: 0.9688 },
    { type: "pebble", img: "slatePebblesC", x: 478, y: 696, h: 38, anchorY: 0.9688 },
    { type: "pebble", img: "slatePebblesA", x: 776, y: 476, h: 42, anchorY: 0.9688 },
    { type: "pebble", img: "slatePebblesC", x: 1074, y: 722, h: 40, anchorY: 0.9688 },
    { type: "pebble", img: "slatePebblesA", x: 1178, y: 598, h: 38, anchorY: 0.9688 },
    { type: "pebble", img: "slatePebblesC", x: 1398, y: 512, h: 40, anchorY: 0.9688 },
    { type: "pebble", img: "slatePebblesA", x: 1356, y: 796, h: 42, anchorY: 0.9688 },
  ];

  // Warm oil lanterns around the hut and bridge for twilight/night glow
  const LANTERNS = [
    { x: 447, y: 438 }, // Hut porch lantern (scaled for 352U hut)
    { x: 754, y: 612 }, // Bridge west post
    { x: 1058, y: 612 }, // Bridge east post
    { x: 1316, y: 372 }, // Windmill window glow (scaled & repositioned)
  ];

  function createPaperCanvas() {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const g = c.getContext("2d");
    g.fillStyle = "#f9f3e6";
    g.fillRect(0, 0, 256, 256);
    let s = 1337;
    const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 36; i++) {
      const x = rnd() * 256, y = rnd() * 256, r = 18 + rnd() * 42;
      const gr = g.createRadialGradient(x, y, 2, x, y, r);
      gr.addColorStop(0, rnd() > 0.5 ? "rgba(216,198,164,0.13)" : "rgba(182,194,170,0.09)");
      gr.addColorStop(1, "rgba(249,243,230,0)");
      g.fillStyle = gr;
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    for (let i = 0; i < 1600; i++) {
      const x = rnd() * 256, y = rnd() * 256, a = 0.025 + rnd() * 0.045;
      g.fillStyle = rnd() > 0.45 ? `rgba(98,78,56,${a})` : `rgba(255,252,244,${a * 1.4})`;
      g.fillRect(x, y, 1 + rnd() * 1.5, 1 + rnd() * 1.2);
    }
    return c;
  }

  function strokeSmoothPath(ctx, pts) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) {
      const xc = (pts[i][0] + pts[i + 1][0]) * 0.5;
      const yc = (pts[i][1] + pts[i + 1][1]) * 0.5;
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], xc, yc);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last[0], last[1]);
  }

  function stampMaskedTexture(targetCtx, img, scale, rotDeg, offsetX, offsetY, alpha, drawMaskFn) {
    if (!img) return;
    const mask = document.createElement("canvas");
    mask.width = WORLD_W;
    mask.height = WORLD_H;
    const mg = mask.getContext("2d");
    drawMaskFn(mg);
    mg.globalCompositeOperation = "source-in";
    const pat = mg.createPattern(img, "repeat");
    pat.setTransform(new DOMMatrix().translate(offsetX, offsetY).rotate(rotDeg).scale(scale, scale));
    mg.fillStyle = pat;
    mg.fillRect(0, 0, WORLD_W, WORLD_H);
    targetCtx.save();
    targetCtx.globalAlpha = alpha;
    targetCtx.drawImage(mask, 0, 0);
    targetCtx.restore();
  }

  function traceRiverRibbon(ctx, pad) {
    ctx.beginPath();
    for (let y = -40; y <= WORLD_H + 40; y += 20) {
      const x = riverCenterX(y) - riverHalfW(y) - pad;
      if (y === -40) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    for (let y = WORLD_H + 40; y >= -40; y -= 20) {
      ctx.lineTo(riverCenterX(y) + riverHalfW(y) + pad, y);
    }
    ctx.closePath();
  }

  function makeRng(seed) {
    let s = seed >>> 0;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  }

  function traceOrganicBlob(ctx, cx, cy, rx, ry, rot, lobes, rnd, wobble = 0.24) {
    const pts = [];
    for (let i = 0; i < lobes; i++) {
      const a = (i / lobes) * Math.PI * 2 + (rnd() - 0.5) * (Math.PI / lobes) * 0.45;
      const rScale = 1 + (rnd() - 0.5) * 2 * wobble;
      const lx = Math.cos(a) * rx * rScale;
      const ly = Math.sin(a) * ry * rScale;
      const cr = Math.cos(rot), sr = Math.sin(rot);
      pts.push([cx + lx * cr - ly * sr, cy + lx * sr + ly * cr]);
    }
    ctx.beginPath();
    const last = pts[pts.length - 1];
    ctx.moveTo((last[0] + pts[0][0]) * 0.5, (last[1] + pts[0][1]) * 0.5);
    for (let i = 0; i < pts.length; i++) {
      const next = pts[(i + 1) % pts.length];
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + next[0]) * 0.5, (pts[i][1] + next[1]) * 0.5);
    }
    ctx.closePath();
  }

  function drawPainterlyBlob(ctx, cx, cy, rx, ry, rot, lobes, rnd, fillStyle, alpha = 1, blurPx = 0, wobble = 0.26) {
    ctx.save();
    ctx.globalAlpha = alpha;
    if (blurPx > 0) ctx.filter = `blur(${blurPx}px)`;
    ctx.fillStyle = fillStyle;
    traceOrganicBlob(ctx, cx, cy, rx, ry, rot, lobes, rnd, wobble);
    ctx.fill();
    ctx.restore();
  }

  function sampleSmoothPolyline(pts, step = 12) {
    const segs = [];
    let p0 = pts[0];
    for (let i = 1; i < pts.length - 1; i++) {
      const xc = (pts[i][0] + pts[i + 1][0]) * 0.5;
      const yc = (pts[i][1] + pts[i + 1][1]) * 0.5;
      segs.push([p0, pts[i], [xc, yc]]);
      p0 = [xc, yc];
    }
    segs.push([p0, pts[pts.length - 1], pts[pts.length - 1]]);

    const out = [];
    for (const [a, c, b] of segs) {
      const len = Math.hypot(c[0] - a[0], c[1] - a[1]) + Math.hypot(b[0] - c[0], b[1] - c[1]);
      const n = Math.max(2, Math.ceil(len / step));
      for (let k = 0; k < n; k++) {
        const t = k / n;
        const mt = 1 - t;
        out.push([
          mt * mt * a[0] + 2 * mt * t * c[0] + t * t * b[0],
          mt * mt * a[1] + 2 * mt * t * c[1] + t * t * b[1],
        ]);
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }

  function traceVariableRoadPolygon(ctx, pts, baseHalfW, amp, seed, widenZones = []) {
    const samples = sampleSmoothPolyline(pts, 14);
    const left = [];
    const right = [];
    for (let i = 0; i < samples.length; i++) {
      const prev = samples[Math.max(0, i - 1)];
      const next = samples[Math.min(samples.length - 1, i + 1)];
      let tx = next[0] - prev[0];
      let ty = next[1] - prev[1];
      const len = Math.hypot(tx, ty) || 1;
      tx /= len; ty /= len;
      const nx = -ty, ny = tx;
      const x = samples[i][0], y = samples[i][1];

      let extra = 0;
      for (const wz of widenZones) {
        const d = Math.hypot(x - wz.x, y - wz.y);
        if (d < wz.r) extra += wz.add * (0.5 + 0.5 * Math.cos((d / wz.r) * Math.PI));
      }
      const u = i * 0.31 + seed;
      const wL = Math.max(12, baseHalfW + extra + Math.sin(u * 1.1) * amp * 0.62 + Math.sin(u * 2.7 + 1.3) * amp * 0.38);
      const wR = Math.max(12, baseHalfW + extra + Math.cos(u * 0.95 + 0.8) * amp * 0.62 + Math.sin(u * 2.4 + 2.1) * amp * 0.38);
      left.push([x + nx * wL, y + ny * wL]);
      right.push([x - nx * wR, y - ny * wR]);
    }
    const poly = left.concat(right.reverse());
    ctx.beginPath();
    ctx.moveTo(poly[0][0], poly[0][1]);
    for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i][0], poly[i][1]);
    ctx.closePath();
  }

  function drawGoboCluster(sg, x, y, angleRad, reach, spread, seed) {
    const rnd = makeRng(seed);
    const cosA = Math.cos(angleRad), sinA = Math.sin(angleRad);
    const px = -sinA, py = cosA;

    // Main crooked branch + 2 forked limbs (readable wooden limb skeleton)
    const branches = [
      { off: 0, len: reach, w0: 9, w1: 2.5 },
      { off: -spread * 0.38, len: reach * 0.78, w0: 6.5, w1: 2.0 },
      { off: spread * 0.36, len: reach * 0.82, w0: 6.5, w1: 2.0 },
    ];
    for (const br of branches) {
      const steps = 6;
      sg.strokeStyle = "#334f73";
      sg.lineCap = "round";
      let cx = x + px * br.off * 0.35;
      let cy = y + py * br.off * 0.35;
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const drift = (rnd() - 0.5) * 14 + br.off * t * 0.55;
        const nx = x + cosA * br.len * t + px * drift;
        const ny = y + sinA * br.len * t + py * drift;
        sg.lineWidth = br.w0 * (1 - t) + br.w1 * t;
        sg.beginPath(); sg.moveTo(cx, cy); sg.lineTo(nx, ny); sg.stroke();
        cx = nx; cy = ny;
      }
    }

    // Dappled foliage clusters along branches with intentional sky gaps ("木漏れ日")
    const clusterCount = 4 + Math.floor(rnd() * 2);
    for (let c = 0; c < clusterCount; c++) {
      const frac = 0.28 + (c / clusterCount) * 0.72 + (rnd() - 0.5) * 0.08;
      const lat = (rnd() - 0.5) * spread * 1.15;
      const bx = x + cosA * reach * frac + px * lat;
      const by = y + sinA * reach * frac + py * lat;
      const leaves = 5 + Math.floor(rnd() * 4);
      for (let l = 0; l < leaves; l++) {
        const lx = bx + (rnd() - 0.5) * 58;
        const ly = by + (rnd() - 0.5) * 34;
        const rx = 14 + rnd() * 20;
        const ry = 8 + rnd() * 11;
        const rot = angleRad + (rnd() - 0.5) * 1.2;
        sg.fillStyle = rnd() > 0.42 ? "#334f73" : "#415d7e";
        traceOrganicBlob(sg, lx, ly, rx, ry, rot, 7, rnd, 0.28);
        sg.fill();
      }
    }
  }

  // Bake cohesive base terrain ONCE onto an offscreen canvas at terrainScale (default 1.5 px/U = Full HD crisp!)
  function bakeTerrain(assets, terrainScale = 1.5) {
    const c = document.createElement("canvas");
    c.width = Math.round(WORLD_W * terrainScale);
    c.height = Math.round(WORLD_H * terrainScale);
    const g = c.getContext("2d");
    g.scale(terrainScale, terrainScale);

    const rnd = makeRng(8842);

    // 1. Noise-free smooth gouache / watercolor base color blocks (no grainy grassland_seamless lead!)
    g.fillStyle = "#7e9176";
    g.fillRect(0, 0, WORLD_W, WORLD_H);

    // Broad painterly midtone & meadow washes (no outlines)
    const colorBlocks = [
      // Sunlit warm olive-cream meadow zones (#a9b17a ~ #b6bc84)
      { x: 640,  y: 650, rx: 270, ry: 175, rot: -0.15, col: "#a9b17a", a: 0.72, blur: 22 },
      { x: 690,  y: 660, rx: 195, ry: 120, rot: 0.12,  col: "#b6bc84", a: 0.68, blur: 18 },
      { x: 320,  y: 640, rx: 220, ry: 135, rot: 0.18,  col: "#aeb67e", a: 0.66, blur: 22 },
      { x: 1245, y: 655, rx: 290, ry: 185, rot: -0.12, col: "#aab27b", a: 0.74, blur: 22 },
      { x: 1340, y: 620, rx: 210, ry: 135, rot: 0.14,  col: "#b6bc84", a: 0.64, blur: 18 },
      { x: 1475, y: 585, rx: 175, ry: 115, rot: -0.20, col: "#a9b17a", a: 0.56, blur: 20 },
      { x: 1265, y: 865, rx: 185, ry: 120, rot: 0.28,  col: "#a9b17a", a: 0.52, blur: 22 },
      // Midtone smoky sage brushwork (#7e9176 ~ #869478)
      { x: 470,  y: 530, rx: 210, ry: 140, rot: 0.22,  col: "#869478", a: 0.64, blur: 20 },
      { x: 960,  y: 480, rx: 220, ry: 150, rot: -0.14, col: "#869478", a: 0.62, blur: 22 },
      { x: 1090, y: 785, rx: 210, ry: 145, rot: 0.10,  col: "#7e9176", a: 0.64, blur: 20 },
      { x: 640,  y: 840, rx: 240, ry: 150, rot: -0.18, col: "#869478", a: 0.60, blur: 22 },
      // Cool blue-green / slate-green forest margins, cliff apron & hollows (#4d6670 ~ #5c7474)
      { x: 180,  y: 230, rx: 310, ry: 240, rot: 0.25,  col: "#4d6670", a: 0.72, blur: 26 },
      { x: 700,  y: 260, rx: 290, ry: 210, rot: -0.18, col: "#5c7474", a: 0.68, blur: 24 },
      { x: 1280, y: 390, rx: 280, ry: 185, rot: 0.08,  col: "#4d6670", a: 0.70, blur: 22 },
      { x: 1690, y: 290, rx: 320, ry: 250, rot: -0.22, col: "#4d6670", a: 0.74, blur: 26 },
      { x: 1740, y: 760, rx: 260, ry: 240, rot: 0.18,  col: "#5c7474", a: 0.66, blur: 24 },
      { x: 260,  y: 980, rx: 340, ry: 230, rot: -0.16, col: "#4d6670", a: 0.72, blur: 26 },
      { x: 1650, y: 1050, rx: 340, ry: 230, rot: 0.20, col: "#4d6670", a: 0.72, blur: 26 },
      { x: 560,  y: 1040, rx: 260, ry: 180, rot: 0.12, col: "#5c7474", a: 0.64, blur: 24 },
    ];
    for (const b of colorBlocks) {
      drawPainterlyBlob(g, b.x, b.y, b.rx, b.ry, b.rot, 10, rnd, b.col, b.a, b.blur, 0.26);
    }
    // Extra organic gouache dabs for soft hand-painted transitions
    const dabPalette = ["#a9b17a", "#b6bc84", "#7e9176", "#869478", "#5c7474", "#4d6670"];
    for (let i = 0; i < 26; i++) {
      const x = rnd() * WORLD_W;
      const y = rnd() * WORLD_H;
      const isOuter = y < 410 || y > 880 || x < 340 || x > 1580;
      const col = isOuter ? dabPalette[3 + (i % 3)] : dabPalette[i % 4];
      drawPainterlyBlob(g, x, y, 85 + rnd() * 95, 52 + rnd() * 68, rnd() * Math.PI, 9, rnd, col, 0.28 + rnd() * 0.14, 18, 0.28);
    }

    // 2. Primary meadow textures: broad-brush batch9 grassPainterlySun & grassPainterlyShade (2 layers each, no tiling seams)
    const sunGrass = assets.grassPainterlySun || assets.grassSoil;
    const shadeGrass = assets.grassPainterlyShade || assets.grassSoil;

    stampMaskedTexture(g, sunGrass, 0.46, 7, 36, 68, 0.84, (mg) => {
      mg.save();
      mg.filter = "blur(16px)";
      mg.fillStyle = "rgba(255,255,255,0.86)";
      for (const [pts, w] of [[ROAD_MAIN, 180], [ROAD_NORTH, 128], [ROAD_SOUTH, 136], [ROAD_WEST_HUT, 130]]) {
        mg.lineCap = "round"; mg.lineJoin = "round";
        mg.lineWidth = w; strokeSmoothPath(mg, pts); mg.stroke();
      }
      mg.restore();
      drawPainterlyBlob(mg, 640, 650, 310, 195, -0.10, 10, rnd, "rgba(255,255,255,0.94)", 1, 20, 0.22);
      drawPainterlyBlob(mg, 340, 640, 230, 150, 0.14, 10, rnd, "rgba(255,255,255,0.86)", 1, 18, 0.24);
      drawPainterlyBlob(mg, 515, 515, 200, 140, 0.08, 10, rnd, "rgba(255,255,255,0.88)", 1, 16, 0.22);
      drawPainterlyBlob(mg, 1275, 645, 340, 205, -0.10, 10, rnd, "rgba(255,255,255,0.94)", 1, 20, 0.22);
      drawPainterlyBlob(mg, 1265, 860, 210, 135, 0.20, 9, rnd, "rgba(255,255,255,0.74)", 1, 20, 0.24);
    });
    stampMaskedTexture(g, sunGrass, 0.72, -16, 310, 195, 0.44, (mg) => {
      for (let i = 0; i < 14; i++) {
        const x = 220 + rnd() * 1440;
        const y = 390 + rnd() * 520;
        drawPainterlyBlob(mg, x, y, 135 + rnd() * 105, 88 + rnd() * 68, rnd() * Math.PI, 9, rnd, "rgba(255,255,255,0.72)", 1, 22, 0.26);
      }
    });

    // Cool shaded & forest-edge painterly grass (2 layers at distinct scale & rotation)
    stampMaskedTexture(g, shadeGrass, 0.48, -9, 124, 88, 0.84, (mg) => {
      // Forest perimeter & north/south margin bands
      drawPainterlyBlob(mg, 200, 240, 360, 260, 0.20, 10, rnd, "rgba(255,255,255,0.92)", 1, 24, 0.24);
      drawPainterlyBlob(mg, 740, 240, 340, 230, -0.14, 10, rnd, "rgba(255,255,255,0.90)", 1, 24, 0.24);
      drawPainterlyBlob(mg, 1280, 290, 330, 220, 0.08, 10, rnd, "rgba(255,255,255,0.88)", 1, 24, 0.24);
      drawPainterlyBlob(mg, 1710, 300, 350, 260, -0.20, 10, rnd, "rgba(255,255,255,0.94)", 1, 24, 0.24);
      drawPainterlyBlob(mg, 1750, 770, 290, 250, 0.16, 10, rnd, "rgba(255,255,255,0.88)", 1, 24, 0.24);
      drawPainterlyBlob(mg, 260, 990, 370, 250, -0.16, 10, rnd, "rgba(255,255,255,0.92)", 1, 24, 0.24);
      drawPainterlyBlob(mg, 620, 1040, 290, 195, 0.12, 10, rnd, "rgba(255,255,255,0.84)", 1, 24, 0.24);
      drawPainterlyBlob(mg, 1650, 1050, 370, 250, 0.20, 10, rnd, "rgba(255,255,255,0.92)", 1, 24, 0.24);
      // Tree & riverbank cool pools
      for (const p of PROPS) {
        if (p.type === "tree") drawPainterlyBlob(mg, p.x + 12, p.y + 8, 130, 88, rnd() * Math.PI, 9, rnd, "rgba(255,255,255,0.82)", 1, 18, 0.25);
        else if (p.type === "stump") drawPainterlyBlob(mg, p.x, p.y + 2, 74, 50, 0.1, 8, rnd, "rgba(255,255,255,0.62)", 1, 14, 0.24);
      }
      drawPainterlyBlob(mg, 910, 440, 180, 130, 0.05, 9, rnd, "rgba(255,255,255,0.68)", 1, 18, 0.24);
      drawPainterlyBlob(mg, 930, 830, 185, 135, -0.08, 9, rnd, "rgba(255,255,255,0.68)", 1, 18, 0.24);
    });
    stampMaskedTexture(g, shadeGrass, 0.76, 18, 430, 260, 0.42, (mg) => {
      for (let i = 0; i < 14; i++) {
        const outer = i % 3 !== 0;
        const x = outer ? (i % 2 === 0 ? rnd() * 440 : 1480 + rnd() * 440) : 440 + rnd() * 1040;
        const y = outer ? rnd() * WORLD_H : (i % 2 === 0 ? rnd() * 410 : 830 + rnd() * 390);
        drawPainterlyBlob(mg, x, y, 130 + rnd() * 105, 86 + rnd() * 68, rnd() * Math.PI, 9, rnd, "rgba(255,255,255,0.68)", 1, 22, 0.26);
      }
    });

    // Subtle earthy transition only beneath hut & windmill bases
    stampMaskedTexture(g, assets.grassSoil, 0.56, 6, 40, 80, 0.26, (mg) => {
      drawPainterlyBlob(mg, 515, 505, 150, 96, 0.1, 9, rnd, "rgba(255,255,255,0.85)", 1, 16, 0.22);
      drawPainterlyBlob(mg, 1286, 488, 175, 96, -0.08, 9, rnd, "rgba(255,255,255,0.85)", 1, 16, 0.22);
    });

    // 3. Organic dirt roads with inlets ("入り江"), grass peninsulas ("食い込み"), and grass islands ("草の小島")
    const roadMask = document.createElement("canvas");
    roadMask.width = WORLD_W; roadMask.height = WORLD_H;
    const rmg = roadMask.getContext("2d");
    rmg.fillStyle = "#ffffff";
    const roadWidenMain = [
      { x: 488, y: 632, r: 95, add: 18 },  // hut junction pocket
      { x: 705, y: 668, r: 78, add: 14 },  // bridge west plaza
      { x: 1120, y: 664, r: 90, add: 18 }, // bridge east approach
      { x: 1225, y: 650, r: 125, add: 28 }, // east crossroads
      { x: 1355, y: 618, r: 120, add: 24 }, // sunlit combat clearing
    ];
    traceVariableRoadPolygon(rmg, ROAD_MAIN, 45, 22, 1.4, roadWidenMain); rmg.fill();
    traceVariableRoadPolygon(rmg, ROAD_NORTH, 30, 16, 4.1, [{ x: 1210, y: 570, r: 75, add: 12 }]); rmg.fill();
    traceVariableRoadPolygon(rmg, ROAD_SOUTH, 34, 18, 7.3, [{ x: 1290, y: 860, r: 85, add: 14 }]); rmg.fill();
    traceVariableRoadPolygon(rmg, ROAD_WEST_HUT, 32, 16, 9.7, [{ x: 510, y: 545, r: 80, add: 22 }]); rmg.fill();

    // Organic soil coves spilling softly out along hut apron & crossroads
    drawPainterlyBlob(rmg, 502, 560, 74, 42, -0.18, 9, rnd, "#ffffff", 1, 0, 0.24);
    drawPainterlyBlob(rmg, 1278, 636, 92, 56, 0.22, 9, rnd, "#ffffff", 1, 0, 0.24);

    // Grass peninsulas biting organically into road borders (clear of bridge deck x=745..1068!)
    rmg.save();
    rmg.globalCompositeOperation = "destination-out";
    const grassPeninsulas = [
      [155, 628, 34, 20, 0.2], [250, 708, 38, 22, -0.3], [380, 608, 30, 18, 0.1],
      [560, 708, 36, 20, 0.25], [648, 616, 28, 17, -0.2], [1148, 606, 32, 18, 0.15],
      [1156, 714, 34, 20, -0.2], [1425, 668, 36, 21, 0.3], [1495, 534, 30, 18, -0.1],
      [1640, 594, 38, 22, 0.15], [1238, 488, 26, 16, 0.4], [1345, 868, 32, 18, -0.25],
    ];
    for (const [px, py, rx, ry, rot] of grassPeninsulas) {
      drawPainterlyBlob(rmg, px, py, rx, ry, rot, 8, rnd, "#000000", 1, 0, 0.26);
    }
    // Small living grass islands inside wider road pockets (without obstructing main center lane)
    const grassIslands = [
      [292, 650, 19, 11, 0.18],
      [452, 622, 16, 10, -0.24],
      [1202, 678, 20, 11, 0.22],
      [1352, 626, 17, 10, -0.18],
      [1510, 574, 18, 10, 0.12],
    ];
    for (const [ix, iy, rx, ry, rot] of grassIslands) {
      drawPainterlyBlob(rmg, ix, iy, rx, ry, rot, 8, rnd, "#000000", 1, 0, 0.24);
    }
    rmg.restore();

    // Paint soil-edge lip, warm golden-beige gouache base (#c8ae7d ~ #d2ba8a), and dirtPath texture inside roadMask
    const roadPaint = document.createElement("canvas");
    roadPaint.width = WORLD_W; roadPaint.height = WORLD_H;
    const rpg = roadPaint.getContext("2d");
    rpg.drawImage(roadMask, 0, 0);
    rpg.globalCompositeOperation = "source-in";
    rpg.fillStyle = "#c8ae7d";
    rpg.fillRect(0, 0, WORLD_W, WORLD_H);
    rpg.globalCompositeOperation = "source-atop";
    drawPainterlyBlob(rpg, 650, 666, 240, 110, 0, 9, rnd, "#d2ba8a", 0.72, 16, 0.22);
    drawPainterlyBlob(rpg, 1265, 640, 290, 150, -0.1, 9, rnd, "#d2ba8a", 0.76, 18, 0.22);
    if (assets.dirt) {
      const dPat = rpg.createPattern(assets.dirt, "repeat");
      dPat.setTransform(new DOMMatrix().scale(0.54, 0.54));
      rpg.globalAlpha = 0.74;
      rpg.fillStyle = dPat;
      rpg.fillRect(0, 0, WORLD_W, WORLD_H);
    }

    // Tint roadMask to mossy-earth (#5c6347) for soft edge transition halo
    rmg.globalCompositeOperation = "source-in";
    rmg.fillStyle = "#5c6347";
    rmg.fillRect(0, 0, WORLD_W, WORLD_H);

    // Soft mossy-earth transition halo around road edges, then feathered + crisp road body
    g.save();
    g.filter = "blur(8px)";
    g.globalAlpha = 0.28;
    g.drawImage(roadMask, 0, 0);
    g.filter = "blur(4px)";
    g.globalAlpha = 0.88;
    g.drawImage(roadPaint, 0, 0);
    g.filter = "none";
    g.globalAlpha = 0.86;
    g.drawImage(roadPaint, 0, 0);
    g.restore();

    // Re-kiss grass islands & peninsulas with painterly sun-grass brushwork so edges blend naturally
    stampMaskedTexture(g, sunGrass, 0.48, 12, 90, 50, 0.84, (mg) => {
      for (const [ix, iy, rx, ry, rot] of grassIslands) {
        drawPainterlyBlob(mg, ix, iy, rx + 5, ry + 4, rot, 8, rnd, "rgba(255,255,255,0.95)", 1, 3, 0.22);
      }
      for (const [px, py, rx, ry, rot] of grassPeninsulas) {
        drawPainterlyBlob(mg, px, py, rx + 4, ry + 4, rot, 8, rnd, "rgba(255,255,255,0.88)", 1, 4, 0.22);
      }
    });

    // Clean sunlit beige highlight along central walkable lanes (keeps player, enemies & telegraphs crisp!)
    g.save();
    g.lineCap = "round"; g.lineJoin = "round";
    g.strokeStyle = "rgba(242, 226, 186, 0.24)";
    g.lineWidth = 44;
    strokeSmoothPath(g, ROAD_MAIN); g.stroke();
    drawPainterlyBlob(g, 1270, 646, 165, 86, -0.08, 8, rnd, "rgba(244, 228, 190, 0.20)", 1, 16, 0.18);
    g.restore();

    // 4. Subtle stone & mossy ground apron hugging the east windmill base (replaces blocky cliff pedestal)
    stampMaskedTexture(g, assets.grassSoil, 0.54, -8, 1180, 410, 0.68, (mg) => {
      drawPainterlyBlob(mg, 1286, 468, 152, 54, -0.04, 9, rnd, "rgba(255,255,255,0.92)", 1, 14, 0.24);
    });

    // 5. Riverbed depth gradient, undercut wet soil & masked watersideRock shoreline
    g.save();
    traceRiverRibbon(g, 26);
    g.fillStyle = "rgba(44, 56, 74, 0.44)";
    g.filter = "blur(8px)";
    g.fill();
    g.filter = "none";
    g.restore();

    stampMaskedTexture(g, assets.watersideRock, 0.52, 90, 620, 0, 0.90, (mg) => {
      mg.filter = "blur(6px)";
      traceRiverRibbon(mg, 20);
      mg.fillStyle = "rgba(255,255,255,0.96)";
      mg.fill();
      mg.globalCompositeOperation = "destination-out";
      traceRiverRibbon(mg, 1);
      mg.fillStyle = "rgba(255,255,255,0.90)";
      mg.fill();
    });

    g.save();
    traceRiverRibbon(g, 7);
    g.fillStyle = "rgba(40, 46, 54, 0.62)";
    g.fill();
    traceRiverRibbon(g, 3);
    g.fillStyle = "#365c60";
    g.fill();
    traceRiverRibbon(g, -12);
    g.fillStyle = "#294c51";
    g.fill();
    traceRiverRibbon(g, -30);
    g.fillStyle = "#203f46";
    g.fill();
    g.restore();

    // 6. Readable cool slate-blue tree/branch gobo shadows (#334f73 ~ #415d7e, multiply) + sunlit stripes!
    const goboCanvas = document.createElement("canvas");
    goboCanvas.width = WORLD_W; goboCanvas.height = WORLD_H;
    const sg = goboCanvas.getContext("2d");

    // Soft ambient canopy/cliff base shadow washes in cool slate-blue
    const shadeAnchors = [
      [110, 180, 290, 210, 0.2], [1760, 210, 310, 220, -0.2],
      [180, 1040, 320, 220, -0.15], [1760, 1010, 320, 220, 0.15],
      [1286, 488, 175, 58, 0.0],
    ];
    for (const [sx, sy, rx, ry, rot] of shadeAnchors) {
      drawPainterlyBlob(sg, sx, sy, rx, ry, rot, 9, rnd, "#415d7e", 0.58, 18, 0.22);
    }

    // Diagonal top-left -> bottom-right branch & leaf gobo silhouettes framing sunlit stripes:
    // West side (hut flank -> west bridge edge) + southwest trees
    drawGoboCluster(sg, 90,  290, 0.58, 300, 130, 3101);
    drawGoboCluster(sg, 295, 455, 0.56, 260, 125, 3102);
    drawGoboCluster(sg, 535, 515, 0.60, 175, 88,  3103); // dappled tip grazing west bridge approach north edge
    drawGoboCluster(sg, 235, 735, 0.57, 255, 118, 3104);
    drawGoboCluster(sg, 430, 950, 0.55, 270, 135, 3105);
    drawGoboCluster(sg, 575, 930, 0.58, 225, 110, 3106);
    // Bridge north riverbank
    drawGoboCluster(sg, 675, 365, 0.60, 240, 112, 3107);
    drawGoboCluster(sg, 1075, 315, 0.58, 245, 115, 3108);
    // East windmill cliff base
    drawGoboCluster(sg, 1215, 455, 0.54, 210, 96,  3109);
    drawGoboCluster(sg, 1340, 445, 0.56, 225, 102, 3110);
    // East outer road & perimeter (leaving central plaza x=1120..1450, y=585..755 sunlit!)
    drawGoboCluster(sg, 1500, 435, 0.58, 275, 125, 3111);
    drawGoboCluster(sg, 1635, 585, 0.56, 265, 122, 3112);
    drawGoboCluster(sg, 1640, 860, 0.58, 285, 130, 3113);
    drawGoboCluster(sg, 1245, 830, 0.56, 220, 108, 3114);

    // Composite readable gobo layer onto terrain (multiply 0.30, crisp-soft 2.5px edge)
    g.save();
    g.filter = "blur(2.5px)";
    g.globalCompositeOperation = "multiply";
    g.globalAlpha = 0.30;
    g.drawImage(goboCanvas, 0, 0);
    g.restore();

    // Warm sunlit pools ("木漏れ日ストライプ" sunlit bands) for strong warm-vs-cool contrast
    const sunBands = [
      { x: 645,  y: 660, rx: 165, ry: 82,  rot: -0.06, a: 0.16 },
      { x: 906,  y: 668, rx: 175, ry: 68,  rot: 0.0,   a: 0.15 },
      { x: 1275, y: 650, rx: 215, ry: 108, rot: -0.10, a: 0.16 },
      { x: 485,  y: 590, rx: 115, ry: 62,  rot: 0.12,  a: 0.13 },
    ];
    for (const sb of sunBands) {
      drawPainterlyBlob(g, sb.x, sb.y, sb.rx, sb.ry, sb.rot, 8, rnd, "#fff3cc", sb.a, 24, 0.16);
    }

    // 7. Two-layer prop contact & directional shadows (cool slate-blue)
    for (const p of PROPS) {
      if (p.type === "tree") {
        drawShadowEllipse(g, p.x + 28, p.y + 10, p.h * 0.36, p.h * 0.12, 0.24);
        drawShadowEllipse(g, p.x + 4, p.y + 2, p.h * 0.15, p.h * 0.055, 0.42);
      } else if (p.type === "hut") {
        drawShadowEllipse(g, p.x + 30, p.y - 6, p.h * 0.46, p.h * 0.16, 0.24);
        drawShadowEllipse(g, p.x + 4, p.y - 10, p.h * 0.34, p.h * 0.12, 0.42);
      } else if (p.type === "windmill") {
        drawShadowEllipse(g, p.x + 26, p.y + 2, p.h * 0.34, p.h * 0.12, 0.24);
        drawShadowEllipse(g, p.x + 4, p.y - 2, p.h * 0.22, p.h * 0.08, 0.40);
      } else if (p.type === "cliff") {
        drawShadowEllipse(g, p.x + 16, p.y + 6, p.h * 0.54, p.h * 0.15, 0.26);
        drawShadowEllipse(g, p.x + 3, p.y + 1, p.h * 0.42, p.h * 0.11, 0.42);
      } else if (p.type === "boulder") {
        drawShadowEllipse(g, p.x + 10, p.y + 3, p.h * 0.64, p.h * 0.22, 0.24);
        drawShadowEllipse(g, p.x + 2, p.y + 1, p.h * 0.44, p.h * 0.15, 0.38);
      } else if (p.type === "sign") {
        drawShadowEllipse(g, p.x + 9, p.y + 2, 26, 9, 0.24);
        drawShadowEllipse(g, p.x + 2, p.y, 14, 5, 0.38);
      } else if (p.type === "fence") {
        drawShadowEllipse(g, p.x + 9, p.y + 3, p.h * 0.46, p.h * 0.15, 0.24);
        drawShadowEllipse(g, p.x + 2, p.y + 1, p.h * 0.34, p.h * 0.11, 0.38);
      } else if (p.type === "stump") {
        drawShadowEllipse(g, p.x + 10, p.y + 3, p.h * 0.48, p.h * 0.16, 0.24);
        drawShadowEllipse(g, p.x + 2, p.y + 1, p.h * 0.36, p.h * 0.12, 0.40);
      } else if (p.type === "logs") {
        drawShadowEllipse(g, p.x + 11, p.y + 3, p.h * 0.48, p.h * 0.16, 0.24);
        drawShadowEllipse(g, p.x + 2, p.y + 1, p.h * 0.36, p.h * 0.12, 0.40);
      } else if (p.type === "pebble") {
        drawShadowEllipse(g, p.x + 5, p.y + 2, p.h * 0.46, p.h * 0.16, 0.22);
        drawShadowEllipse(g, p.x + 1, p.y + 0.5, p.h * 0.34, p.h * 0.12, 0.34);
      }
    }

    // 8. Bridge mossy stone abutments textured with stoneWallMoss
    drawAbutment(g, assets.stoneWallMoss, BRIDGE.xLeft - 14, BRIDGE.yTop - 4, 28, BRIDGE.yBottom - BRIDGE.yTop + 8);
    drawAbutment(g, assets.stoneWallMoss, BRIDGE.xRight - 14, BRIDGE.yTop - 4, 28, BRIDGE.yBottom - BRIDGE.yTop + 8);

    // 10. Subtle baked watercolor paper tooth so terrain avoids flat digital smoothness
    const paperPat = g.createPattern(createPaperCanvas(), "repeat");
    if (paperPat) {
      g.save();
      g.globalCompositeOperation = "multiply";
      g.globalAlpha = 0.12;
      paperPat.setTransform(new DOMMatrix().scale(1.6, 1.6));
      g.fillStyle = paperPat;
      g.fillRect(0, 0, WORLD_W, WORLD_H);
      g.restore();
    }

    return c;
  }

  function drawShadowEllipse(g, x, y, rx, ry, a) {
    g.save();
    const gr = g.createRadialGradient(x, y, 2, x, y, rx);
    gr.addColorStop(0, `rgba(42, 54, 78, ${a})`);
    gr.addColorStop(0.65, `rgba(51, 79, 115, ${a * 0.52})`);
    gr.addColorStop(1, "rgba(51, 79, 115, 0)");
    g.translate(x, y);
    g.scale(1, ry / rx);
    g.fillStyle = gr;
    g.beginPath(); g.arc(0, 0, rx, 0, Math.PI * 2); g.fill();
    g.restore();
  }

  function drawAbutment(g, stoneTex, x, y, w, h) {
    // Soft feathered earthen dirt/stone ramp blending bridge naturally into the path!
    g.save();
    const grad = g.createRadialGradient(x + w * 0.5, y + h * 0.5, 8, x + w * 0.5, y + h * 0.5, h * 0.65);
    grad.addColorStop(0, "rgba(118, 108, 88, 0.78)");
    grad.addColorStop(0.7, "rgba(96, 86, 68, 0.35)");
    grad.addColorStop(1, "rgba(96, 86, 68, 0)");
    g.fillStyle = grad;
    g.beginPath(); g.ellipse(x + w * 0.5, y + h * 0.5, w * 0.78, h * 0.52, 0, 0, Math.PI * 2); g.fill();
    const stonePat = stoneTex ? g.createPattern(stoneTex, "repeat") : null;
    if (stonePat) stonePat.setTransform(new DOMMatrix().scale(0.14, 0.14));
    g.strokeStyle = "#4b3d30";
    g.lineWidth = 1.4;
    for (let yy = y + 8; yy < y + h - 8; yy += 18) {
      g.fillStyle = stonePat || "#8a8270";
      g.beginPath(); g.roundRect(x + 4, yy, w - 8, 14, 4); g.fill(); g.stroke();
      g.fillStyle = "rgba(242, 232, 200, 0.18)";
      g.fillRect(x + 6, yy + 2, w - 12, 3.5);
    }
    g.restore();
  }

  function loadAll(onProgress) {
    const entries = Object.entries(MANIFEST);
    let done = 0;
    const assets = {};
    return Promise.all(entries.map(([key, url]) => new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        assets[key] = img;
        done++;
        onProgress?.(done / entries.length, key);
        resolve();
      };
      img.onerror = () => {
        console.warn("Failed asset:", url);
        done++;
        onProgress?.(done / entries.length, key);
        resolve();
      };
      img.src = url;
    }))).then(() => assets);
  }

  global.SCENE = {
    WORLD_W, WORLD_H, BRIDGE, PROPS, LANTERNS,
    riverCenterX, riverHalfW,
    loadAll, bakeTerrain, createPaperCanvas,
  };
})(window);
