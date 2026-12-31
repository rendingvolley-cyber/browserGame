// 2.5D Watercolor Scene Engine — reuses real hand-painted Muse WebP assets with Y-sorting
(function (global) {
  const ASSET_ROOT = "../phase0a/assets/muse/";

  const MANIFEST = {
    // Terrain & surfaces
    grass: ASSET_ROOT + "batch2/grassland_seamless.webp",
    dirt: ASSET_ROOT + "selected/dirt_path.webp",
    water: ASSET_ROOT + "selected/water.webp",
    bridgeWood: ASSET_ROOT + "batch4/bridge_wood_grey_variant.webp",
    stoneWall: ASSET_ROOT + "batch2/stone_wall_seamless.webp",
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
    // Trees
    treeBroad: ASSET_ROOT + "batch2/tree_broad_main.webp",
    treeTall: ASSET_ROOT + "batch2/tree_tall_variant.webp",
    treeWind: ASSET_ROOT + "batch2/tree_windswept_variant.webp",
    // Flora
    fern: ASSET_ROOT + "batch4/fern_cluster.webp",
    fernFlower: ASSET_ROOT + "batch4/fern_flower_cluster.webp",
    violet: ASSET_ROOT + "batch4/broadleaf_violet_cluster.webp",
    denseLeaf: ASSET_ROOT + "batch4/dense_leaf_cluster.webp",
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
    // West bank cottage (left mid-ground)
    { type: "hut", img: "hut", x: 515, y: 500, h: 274, anchorY: 0.90, collide: { rx: 92, ry: 44, ox: 0, oy: -28 }, fade: true },
    // Signpost right at the bridge west approach
    { type: "sign", img: "sign", x: 716, y: 604, h: 96, anchorY: 0.94, collide: { rx: 14, ry: 10, ox: 0, oy: -4 } },
    // Single cohesive mossy rocky outcrop beneath the windmill (no awkward block seams!)
    { type: "cliff", img: "cliff", x: 1272, y: 428, h: 204, anchorY: 0.88, collide: { rx: 92, ry: 42, ox: 0, oy: -34 } },
    { type: "boulder", img: "boulders", x: 1170, y: 446, h: 112, anchorY: 0.90, collide: { rx: 46, ry: 24, ox: 0, oy: -12 } },
    { type: "boulder", img: "boulders", x: 1384, y: 452, h: 122, anchorY: 0.90, collide: { rx: 48, ry: 24, ox: 0, oy: -12 } },
    // Windmill landmark crowning the east ridge (visible in the opening postcard frame!)
    { type: "windmill", img: "tower", x: 1296, y: 378, h: 268, anchorY: 0.92, collide: { rx: 56, ry: 30, ox: 0, oy: -18 }, fade: true },
    // Flat stepping boulders along meadow edges
    { type: "flatStones", img: "flatStones", x: 636, y: 766, h: 66, anchorY: 0.86 },
    { type: "flatStones", img: "flatStones", x: 1142, y: 752, h: 64, anchorY: 0.86 },
    // Mossy boulder clusters
    { type: "boulder", img: "boulders", x: 356, y: 790, h: 86, anchorY: 0.90, collide: { rx: 38, ry: 18, ox: 0, oy: -10 } },
    { type: "boulder", img: "boulders", x: 1492, y: 690, h: 98, anchorY: 0.90, collide: { rx: 42, ry: 20, ox: 0, oy: -10 } },
    { type: "boulder", img: "boulders", x: 740, y: 446, h: 74, anchorY: 0.90, collide: { rx: 30, ry: 15, ox: 0, oy: -8 } },
    { type: "boulder", img: "boulders", x: 1094, y: 842, h: 80, anchorY: 0.90, collide: { rx: 34, ry: 16, ox: 0, oy: -8 } },

    // Framing & background swaying watercolor trees (with canopy fade!)
    { type: "tree", img: "treeBroad", x: 312, y: 472, h: 312, anchorY: 0.96, collide: { rx: 26, ry: 14 }, sway: 0.8, fade: true },
    { type: "tree", img: "treeTall", x: 696, y: 382, h: 325, anchorY: 0.96, collide: { rx: 24, ry: 14 }, sway: 1.0, fade: true },
    { type: "tree", img: "treeWind", x: 1510, y: 454, h: 330, anchorY: 0.96, collide: { rx: 26, ry: 14 }, sway: 1.3, fade: true },
    { type: "tree", img: "treeBroad", x: 1656, y: 610, h: 296, anchorY: 0.96, collide: { rx: 24, ry: 14 }, sway: 0.9, fade: true },
    { type: "tree", img: "treeTall", x: 246, y: 748, h: 288, anchorY: 0.96, collide: { rx: 22, ry: 12 }, sway: 1.1, fade: true },
    { type: "tree", img: "treeWind", x: 1092, y: 330, h: 274, anchorY: 0.96, collide: { rx: 22, ry: 12 }, sway: 1.4, fade: true },
    { type: "tree", img: "treeBroad", x: 1682, y: 892, h: 332, anchorY: 0.96, collide: { rx: 28, ry: 14 }, sway: 0.85, fade: true },
    { type: "tree", img: "treeTall", x: 438, y: 988, h: 316, anchorY: 0.96, collide: { rx: 24, ry: 14 }, sway: 1.0, fade: true },
    { type: "tree", img: "treeBroad", x: 582, y: 970, h: 280, anchorY: 0.96, collide: { rx: 22, ry: 12 }, sway: 1.0, fade: true },

    // Grounding shrubbery hugging cliff bases (makes cliff merge naturally into grass!)
    { type: "plant", img: "denseLeaf", x: 1120, y: 468, h: 92, anchorY: 0.92, sway: 0.8 },
    { type: "plant", img: "fern", x: 1226, y: 472, h: 86, anchorY: 0.92, sway: 1.0 },
    { type: "plant", img: "fernFlower", x: 1328, y: 478, h: 90, anchorY: 0.92, sway: 1.0 },
    { type: "plant", img: "denseLeaf", x: 1442, y: 476, h: 96, anchorY: 0.92, sway: 0.8 },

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

    // Meadow wildflower & fern clusters (hugging hut, rocks, roadsides)
    { type: "plant", img: "fernFlower", x: 422, y: 528, h: 74, anchorY: 0.92, sway: 1.0 },
    { type: "plant", img: "violet", x: 616, y: 530, h: 68, anchorY: 0.92, sway: 0.9 },
    { type: "plant", img: "fern", x: 378, y: 696, h: 62, anchorY: 0.92, sway: 1.0 },
    { type: "plant", img: "fernFlower", x: 664, y: 724, h: 70, anchorY: 0.92, sway: 1.1 },
    { type: "plant", img: "violet", x: 1126, y: 584, h: 70, anchorY: 0.92, sway: 0.9 },
    { type: "plant", img: "fernFlower", x: 1368, y: 528, h: 74, anchorY: 0.92, sway: 1.1 },
    { type: "plant", img: "violet", x: 1166, y: 806, h: 74, anchorY: 0.92, sway: 0.9 },
    { type: "plant", img: "fern", x: 1424, y: 734, h: 66, anchorY: 0.92, sway: 1.0 },
    { type: "plant", img: "fernFlower", x: 1320, y: 866, h: 74, anchorY: 0.92, sway: 1.1 },
    { type: "plant", img: "denseLeaf", x: 540, y: 760, h: 72, anchorY: 0.92, sway: 0.85 },
    { type: "plant", img: "fernFlower", x: 748, y: 862, h: 78, anchorY: 0.92, sway: 1.0 },
  ];

  // Warm oil lanterns around the hut and bridge for twilight/night glow
  const LANTERNS = [
    { x: 462, y: 452 }, // Hut porch lantern
    { x: 754, y: 612 }, // Bridge west post
    { x: 1058, y: 612 }, // Bridge east post
    { x: 1272, y: 342 }, // Windmill window glow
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

  // Bake cohesive base terrain ONCE onto an offscreen canvas at terrainScale (default 1.5 px/U = Full HD crisp!)
  function bakeTerrain(assets, terrainScale = 1.5) {
    const c = document.createElement("canvas");
    c.width = Math.round(WORLD_W * terrainScale);
    c.height = Math.round(WORLD_H * terrainScale);
    const g = c.getContext("2d");
    g.scale(terrainScale, terrainScale);

    // 1. Soft sage meadow wash base
    g.fillStyle = "#9aa864";
    g.fillRect(0, 0, WORLD_W, WORLD_H);

    // 2. Generous multi-scale blended grass patches (avoids 220px mirror grid!)
    const gPat = g.createPattern(assets.grass, "repeat");
    g.save();
    g.globalAlpha = 0.58;
    const mat = new DOMMatrix().scale(0.85, 0.85);
    gPat.setTransform(mat);
    g.fillStyle = gPat;
    g.fillRect(0, 0, WORLD_W, WORLD_H);
    g.restore();

    // Offset second grass layer at slightly larger scale to break ALL repetition
    g.save();
    g.globalAlpha = 0.34;
    const mat2 = new DOMMatrix().translate(180, 210).rotate(14).scale(1.18, 1.18);
    gPat.setTransform(mat2);
    g.fillStyle = gPat;
    g.fillRect(0, 0, WORLD_W, WORLD_H);
    g.restore();

    // 3. Large low-frequency sunlit / cool-shadow watercolor washes
    let seed = 8842;
    const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    const washes = [
      // Bright sunlit central valley & bridge approach
      { x: 640, y: 660, r: 460, c0: "rgba(232,222,152,0.34)", c1: "rgba(232,222,152,0)" },
      { x: 1240, y: 580, r: 420, c0: "rgba(226,214,142,0.32)", c1: "rgba(226,214,142,0)" },
      { x: 1320, y: 260, r: 340, c0: "rgba(244,230,174,0.32)", c1: "rgba(244,230,174,0)" },
      // Soft cool-blue-violet ambient shadows beneath tree groves & north cliff
      { x: 320, y: 470, r: 280, c0: "rgba(74,82,110,0.22)", c1: "rgba(74,82,110,0)" },
      { x: 1270, y: 420, r: 300, c0: "rgba(70,76,104,0.24)", c1: "rgba(70,76,104,0)" },
      { x: 1580, y: 520, r: 320, c0: "rgba(68,78,96,0.20)", c1: "rgba(68,78,96,0)" },
      { x: 520, y: 980, r: 360, c0: "rgba(68,86,82,0.22)", c1: "rgba(68,86,82,0)" },
    ];
    for (let i = 0; i < 24; i++) {
      washes.push({
        x: rnd() * WORLD_W, y: rnd() * WORLD_H, r: 140 + rnd() * 220,
        c0: rnd() > 0.48 ? "rgba(214,210,132,0.18)" : "rgba(86,112,72,0.16)",
        c1: "rgba(0,0,0,0)",
      });
    }
    for (const w of washes) {
      const gr = g.createRadialGradient(w.x, w.y, 10, w.x, w.y, w.r);
      gr.addColorStop(0, w.c0);
      gr.addColorStop(1, w.c1);
      g.fillStyle = gr;
      g.beginPath(); g.arc(w.x, w.y, w.r, 0, Math.PI * 2); g.fill();
    }

    // 4. Organic feathered dirt roads (painted from Muse dirt_path.webp)
    const roadLayer = document.createElement("canvas");
    roadLayer.width = WORLD_W; roadLayer.height = WORLD_H;
    const rg = roadLayer.getContext("2d");
    const dPat = rg.createPattern(assets.dirt, "repeat");
    dPat.setTransform(new DOMMatrix().scale(0.55, 0.55));
    rg.lineCap = "round"; rg.lineJoin = "round";
    rg.strokeStyle = dPat;
    for (const [pts, w] of [[ROAD_MAIN, 88], [ROAD_NORTH, 58], [ROAD_SOUTH, 66], [ROAD_WEST_HUT, 62]]) {
      rg.lineWidth = w;
      strokeSmoothPath(rg, pts);
      rg.stroke();
    }
    // Soft feathered mossy lip along road edges
    g.save();
    g.globalAlpha = 0.24;
    g.lineCap = "round"; g.lineJoin = "round";
    g.strokeStyle = "#6e6840";
    for (const [pts, w] of [[ROAD_MAIN, 102], [ROAD_NORTH, 72], [ROAD_SOUTH, 80], [ROAD_WEST_HUT, 74]]) {
      g.lineWidth = w; strokeSmoothPath(g, pts); g.stroke();
    }
    g.restore();
    // Draw dirt softly blurred at edges + crisp center
    g.save();
    g.filter = "blur(5px)";
    g.globalAlpha = 0.85;
    g.drawImage(roadLayer, 0, 0);
    g.filter = "none";
    g.globalAlpha = 0.72;
    g.drawImage(roadLayer, 0, 0);
    g.restore();

    // Subtle sunlit warm center along main road
    g.save();
    g.lineCap = "round"; g.lineJoin = "round";
    g.strokeStyle = "rgba(242, 224, 178, 0.20)";
    g.lineWidth = 40;
    strokeSmoothPath(g, ROAD_MAIN); g.stroke();
    g.restore();

    // 5. Riverbed wet mossy shoreline & bank recess (water itself is animated live!)
    const traceRiver = (ctx, pad) => {
      ctx.beginPath();
      for (let y = -40; y <= WORLD_H + 40; y += 22) {
        const x = riverCenterX(y) - riverHalfW(y) - pad;
        if (y === -40) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      for (let y = WORLD_H + 40; y >= -40; y -= 22) {
        ctx.lineTo(riverCenterX(y) + riverHalfW(y) + pad, y);
      }
      ctx.closePath();
    };
    g.save();
    traceRiver(g, 28);
    g.fillStyle = "rgba(80, 92, 62, 0.48)";
    g.filter = "blur(6px)";
    g.fill();
    g.filter = "none";
    traceRiver(g, 14);
    g.fillStyle = "#6c6449";
    g.fill();
    traceRiver(g, 4);
    g.fillStyle = "#3f696b";
    g.fill();
    g.restore();

    // 6. Scattered hand-painted grass tufts & fallen tiny blossom dots (micro detail without clutter)
    for (let i = 0; i < 420; i++) {
      const x = rnd() * WORLD_W, y = rnd() * WORLD_H;
      if (Math.abs(x - riverCenterX(y)) < riverHalfW(y) + 22) continue;
      g.strokeStyle = rnd() > 0.45 ? "rgba(74, 96, 48, 0.34)" : "rgba(202, 206, 128, 0.42)";
      g.lineWidth = 1.4;
      const h = 5 + rnd() * 6;
      g.beginPath();
      g.moveTo(x, y); g.quadraticCurveTo(x - 2, y - h * 0.6, x - 3 + rnd() * 2, y - h);
      g.moveTo(x + 2, y); g.quadraticCurveTo(x + 4, y - h * 0.5, x + 5, y - h * 0.85);
      g.stroke();
    }
    for (let i = 0; i < 120; i++) {
      const x = rnd() * WORLD_W, y = rnd() * WORLD_H;
      if (Math.abs(x - riverCenterX(y)) < riverHalfW(y) + 26) continue;
      g.fillStyle = rnd() > 0.5 ? "rgba(252, 244, 212, 0.65)" : rnd() > 0.5 ? "rgba(222, 198, 224, 0.6)" : "rgba(244, 210, 128, 0.6)";
      g.beginPath(); g.arc(x, y, 2 + rnd() * 2.1, 0, Math.PI * 2); g.fill();
    }

    // 7. Ground contact shadows under static buildings/cliffs/trees (top-left warm light -> shadow lower-right)
    for (const p of PROPS) {
      if (p.type === "tree") {
        drawShadowEllipse(g, p.x + 24, p.y + 8, p.h * 0.34, p.h * 0.12, 0.25);
        drawShadowEllipse(g, p.x + 6, p.y + 2, p.h * 0.16, p.h * 0.06, 0.30);
      } else if (p.type === "hut") {
        drawShadowEllipse(g, p.x + 24, p.y - 8, 128, 46, 0.28);
      } else if (p.type === "windmill") {
        drawShadowEllipse(g, p.x + 22, p.y - 2, 86, 32, 0.28);
      } else if (p.type === "boulder") {
        drawShadowEllipse(g, p.x + 8, p.y + 2, p.h * 0.62, p.h * 0.22, 0.28);
      } else if (p.type === "sign") {
        drawShadowEllipse(g, p.x + 8, p.y + 1, 26, 9, 0.25);
      }
    }

    // 8. Bridge mossy stone abutments on both banks
    drawAbutment(g, BRIDGE.xLeft - 14, BRIDGE.yTop - 4, 28, BRIDGE.yBottom - BRIDGE.yTop + 8);
    drawAbutment(g, BRIDGE.xRight - 14, BRIDGE.yTop - 4, 28, BRIDGE.yBottom - BRIDGE.yTop + 8);

    return c;
  }

  function drawShadowEllipse(g, x, y, rx, ry, a) {
    g.save();
    const gr = g.createRadialGradient(x, y, 2, x, y, rx);
    gr.addColorStop(0, `rgba(52, 48, 72, ${a})`);
    gr.addColorStop(0.65, `rgba(56, 52, 74, ${a * 0.55})`);
    gr.addColorStop(1, "rgba(56, 52, 74, 0)");
    g.translate(x, y);
    g.scale(1, ry / rx);
    g.fillStyle = gr;
    g.beginPath(); g.arc(0, 0, rx, 0, Math.PI * 2); g.fill();
    g.restore();
  }

  function drawAbutment(g, x, y, w, h) {
    // Soft feathered earthen dirt/stone ramp blending bridge naturally into the path!
    g.save();
    const grad = g.createRadialGradient(x + w * 0.5, y + h * 0.5, 8, x + w * 0.5, y + h * 0.5, h * 0.65);
    grad.addColorStop(0, "rgba(138, 126, 102, 0.78)");
    grad.addColorStop(0.7, "rgba(116, 104, 78, 0.35)");
    grad.addColorStop(1, "rgba(116, 104, 78, 0)");
    g.fillStyle = grad;
    g.beginPath(); g.ellipse(x + w * 0.5, y + h * 0.5, w * 0.78, h * 0.52, 0, 0, Math.PI * 2); g.fill();
    // Subtle hand-drawn mossy curb stones
    g.fillStyle = "#918976";
    g.strokeStyle = "#4b3d30";
    g.lineWidth = 1.4;
    for (let yy = y + 8; yy < y + h - 8; yy += 18) {
      g.beginPath(); g.roundRect(x + 4, yy, w - 8, 14, 4); g.fill(); g.stroke();
      g.fillStyle = "rgba(242, 232, 200, 0.24)";
      g.fillRect(x + 6, yy + 2, w - 12, 4);
      g.fillStyle = "#918976";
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
