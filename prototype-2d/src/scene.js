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
    // Cohesive terraced rocky outcrop beneath the east windmill (cliffLeft + cliff + cliffRight + moss stone terrace)
    { type: "cliff", img: "cliffLeft", x: 1210, y: 480, h: 204, anchorY: 0.88, collide: { rx: 52, ry: 30, ox: 0, oy: -48 } },
    { type: "cliff", img: "cliff", x: 1286, y: 484, h: 212, anchorY: 0.88, collide: { rx: 84, ry: 32, ox: 0, oy: -50 } },
    { type: "cliff", img: "cliffRight", x: 1362, y: 486, h: 204, anchorY: 0.88, collide: { rx: 52, ry: 30, ox: 0, oy: -48 } },
    // Windmill landmark crowning the east ridge (5.3x player; framed so roof eaves & blades read from bridge & start)
    { type: "windmill", img: "tower", x: 1286, y: 462, h: 376, anchorY: 0.92, collide: { rx: 68, ry: 32, ox: 0, oy: -34 }, fade: true },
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

  // Bake cohesive base terrain ONCE onto an offscreen canvas at terrainScale (default 1.5 px/U = Full HD crisp!)
  function bakeTerrain(assets, terrainScale = 1.5) {
    const c = document.createElement("canvas");
    c.width = Math.round(WORLD_W * terrainScale);
    c.height = Math.round(WORLD_H * terrainScale);
    const g = c.getContext("2d");
    g.scale(terrainScale, terrainScale);

    // 1. Calm low-saturation sage ground base (15-35% ToS environment saturation)
    g.fillStyle = "#808967";
    g.fillRect(0, 0, WORLD_W, WORLD_H);

    // 2. Multi-scale rotated hand-painted grass brushwork (0.72 / 1.08 / 1.45)
    if (assets.grass) {
      const gPat = g.createPattern(assets.grass, "repeat");
      const grassLayers = [
        { alpha: 0.68, mat: new DOMMatrix().scale(0.72, 0.72) },
        { alpha: 0.42, mat: new DOMMatrix().translate(210, 140).rotate(16).scale(1.08, 1.08) },
        { alpha: 0.28, mat: new DOMMatrix().translate(440, 310).rotate(-11).scale(1.45, 1.45) },
      ];
      for (const layer of grassLayers) {
        g.save();
        g.globalAlpha = layer.alpha;
        gPat.setTransform(layer.mat);
        g.fillStyle = gPat;
        g.fillRect(0, 0, WORLD_W, WORLD_H);
        g.restore();
      }
      // Gentle sage-cream glaze to keep meadow saturation restrained while preserving brush texture
      g.save();
      g.fillStyle = "rgba(130, 138, 108, 0.24)";
      g.fillRect(0, 0, WORLD_W, WORLD_H);
      g.restore();
    }

    let seed = 8842;
    const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

    // 3. Irregular grassSoil blending around roads, cottage yard, trees & cliff base
    stampMaskedTexture(g, assets.grassSoil, 0.62, 7, 40, 80, 0.80, (mg) => {
      const softDab = (x, y, r, a = 1) => {
        const gr = mg.createRadialGradient(x, y, r * 0.14, x, y, r);
        gr.addColorStop(0, `rgba(255,255,255,${a})`);
        gr.addColorStop(0.55, `rgba(255,255,255,${a * 0.55})`);
        gr.addColorStop(1, "rgba(255,255,255,0)");
        mg.fillStyle = gr;
        mg.beginPath(); mg.arc(x, y, r, 0, Math.PI * 2); mg.fill();
      };
      // Soft halo along road margins
      mg.save();
      mg.filter = "blur(18px)";
      mg.lineCap = "round"; mg.lineJoin = "round";
      mg.strokeStyle = "rgba(255,255,255,0.78)";
      for (const [pts, w] of [[ROAD_MAIN, 144], [ROAD_NORTH, 102], [ROAD_SOUTH, 112], [ROAD_WEST_HUT, 106]]) {
        mg.lineWidth = w; strokeSmoothPath(mg, pts); mg.stroke();
      }
      mg.restore();
      // Cottage yard & cliff apron
      softDab(515, 500, 195, 0.92);
      softDab(1286, 488, 220, 0.90);
      softDab(1184, 496, 135, 0.72);
      softDab(1402, 498, 135, 0.72);
      // Tree root soil beds
      for (const p of PROPS) {
        if (p.type === "tree") softDab(p.x + (rnd() - 0.5) * 16, p.y + 4, 94 + rnd() * 28, 0.78);
        else if (p.type === "boulder") softDab(p.x, p.y + 2, p.h * 0.85, 0.65);
      }
      // Organic outer meadow patches
      for (let i = 0; i < 18; i++) {
        softDab(rnd() * WORLD_W, rnd() * WORLD_H, 80 + rnd() * 95, 0.42);
      }
    });

    // 4. Value & temperature hierarchy: bright sunlit clearing vs cool blue-violet ambient shadows
    const washes = [
      // Bright warm cream-ivory sunlit pools on road, bridge & central clearing
      { x: 660, y: 662, r: 440, c0: "rgba(244,236,204,0.32)", c1: "rgba(244,236,204,0)" },
      { x: 960, y: 664, r: 360, c0: "rgba(246,238,208,0.28)", c1: "rgba(246,238,208,0)" },
      { x: 1265, y: 615, r: 410, c0: "rgba(240,232,196,0.30)", c1: "rgba(240,232,196,0)" },
      // Deep cool blue-violet ambient shadows on perimeter, groves, cliff base & corners
      { x: 120, y: 160, r: 420, c0: "rgba(54,58,86,0.36)", c1: "rgba(54,58,86,0)" },
      { x: 1780, y: 180, r: 440, c0: "rgba(54,58,86,0.34)", c1: "rgba(54,58,86,0)" },
      { x: 160, y: 1080, r: 440, c0: "rgba(52,58,84,0.36)", c1: "rgba(52,58,84,0)" },
      { x: 1760, y: 1040, r: 460, c0: "rgba(52,58,84,0.36)", c1: "rgba(52,58,84,0)" },
      { x: 312, y: 472, r: 290, c0: "rgba(56,60,90,0.30)", c1: "rgba(56,60,90,0)" },
      { x: 1286, y: 468, r: 320, c0: "rgba(54,58,86,0.34)", c1: "rgba(54,58,86,0)" },
      { x: 1560, y: 520, r: 320, c0: "rgba(54,60,84,0.28)", c1: "rgba(54,60,84,0)" },
      { x: 520, y: 980, r: 350, c0: "rgba(50,60,82,0.32)", c1: "rgba(50,60,82,0)" },
    ];
    for (const w of washes) {
      const gr = g.createRadialGradient(w.x, w.y, 12, w.x, w.y, w.r);
      gr.addColorStop(0, w.c0);
      gr.addColorStop(1, w.c1);
      g.fillStyle = gr;
      g.beginPath(); g.arc(w.x, w.y, w.r, 0, Math.PI * 2); g.fill();
    }

    // Subtle watercolor pigment-edge rings (drying blooms) in outer grass
    for (let i = 0; i < 16; i++) {
      const x = rnd() * WORLD_W, y = rnd() * WORLD_H, r = 100 + rnd() * 160;
      const gr = g.createRadialGradient(x, y, r * 0.45, x, y, r);
      gr.addColorStop(0, "rgba(0,0,0,0)");
      gr.addColorStop(0.82, rnd() > 0.5 ? "rgba(62,68,90,0.06)" : "rgba(116,120,76,0.06)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr;
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }

    // 5. Organic feathered dirt roads (bright readable walking lanes)
    const roadLayer = document.createElement("canvas");
    roadLayer.width = WORLD_W; roadLayer.height = WORLD_H;
    const rg = roadLayer.getContext("2d");
    const dPat = rg.createPattern(assets.dirt, "repeat");
    dPat.setTransform(new DOMMatrix().scale(0.54, 0.54));
    rg.lineCap = "round"; rg.lineJoin = "round";
    rg.strokeStyle = dPat;
    for (const [pts, w] of [[ROAD_MAIN, 88], [ROAD_NORTH, 58], [ROAD_SOUTH, 66], [ROAD_WEST_HUT, 62]]) {
      rg.lineWidth = w;
      strokeSmoothPath(rg, pts);
      rg.stroke();
    }
    // Soft soil-moss lip along road edge
    g.save();
    g.globalAlpha = 0.26;
    g.lineCap = "round"; g.lineJoin = "round";
    g.strokeStyle = "#625c42";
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
    g.globalAlpha = 0.74;
    g.drawImage(roadLayer, 0, 0);
    g.restore();
    // Warm sunlit center highlight along main road (keeps combat/travel lane readable)
    g.save();
    g.lineCap = "round"; g.lineJoin = "round";
    g.strokeStyle = "rgba(244, 230, 194, 0.22)";
    g.lineWidth = 42;
    strokeSmoothPath(g, ROAD_MAIN); g.stroke();
    g.restore();

    // 6. Cohesive east ridge stone-wall & cliff backing (bridges rock_left/front/right seamlessly)
    stampMaskedTexture(g, assets.cliffSeamless, 0.36, 0, 1115, 340, 0.88, (mg) => {
      mg.filter = "blur(10px)";
      mg.fillStyle = "rgba(255,255,255,0.95)";
      mg.beginPath();
      mg.ellipse(1286, 448, 152, 58, 0, 0, Math.PI * 2);
      mg.fill();
    });
    stampMaskedTexture(g, assets.stoneWallMoss, 0.28, 0, 1135, 448, 0.82, (mg) => {
      mg.filter = "blur(7px)";
      mg.fillStyle = "rgba(255,255,255,0.92)";
      mg.beginPath();
      mg.roundRect(1152, 464, 268, 38, 16);
      mg.fill();
    });

    // 7. Riverbed depth gradient, undercut wet soil & masked watersideRock shoreline
    g.save();
    traceRiverRibbon(g, 26);
    g.fillStyle = "rgba(44, 48, 66, 0.45)";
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
    // Multi-stop water depth from shallow mossy bank to deep channel center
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

    // 8. Low-contrast micro detail (outer grass tufts, pebbles, fallen leaves — clear of center roads)
    for (let i = 0; i < 360; i++) {
      const x = rnd() * WORLD_W, y = rnd() * WORLD_H;
      if (Math.abs(x - riverCenterX(y)) < riverHalfW(y) + 26) continue;
      if (Math.abs(y - 660) < 70 && x > 420 && x < 1420) continue;
      g.strokeStyle = rnd() > 0.45 ? "rgba(64, 80, 48, 0.30)" : "rgba(176, 180, 120, 0.32)";
      g.lineWidth = 1.3;
      const h = 5 + rnd() * 5;
      g.beginPath();
      g.moveTo(x, y); g.quadraticCurveTo(x - 2, y - h * 0.6, x - 3 + rnd() * 2, y - h);
      g.moveTo(x + 2, y); g.quadraticCurveTo(x + 4, y - h * 0.5, x + 5, y - h * 0.85);
      g.stroke();
    }
    for (let i = 0; i < 160; i++) {
      const x = rnd() * WORLD_W, y = rnd() * WORLD_H;
      if (Math.abs(x - riverCenterX(y)) < riverHalfW(y) + 24) continue;
      g.fillStyle = rnd() > 0.5 ? "rgba(116, 108, 86, 0.32)" : "rgba(164, 146, 98, 0.28)";
      g.beginPath();
      g.ellipse(x, y, 2.2 + rnd() * 2.2, 1.4 + rnd() * 1.4, rnd() * Math.PI, 0, Math.PI * 2);
      g.fill();
    }

    // 9. Two-layer ground shadows (tight dark contact AO + lower-right cast shadow from top-left light)
    for (const p of PROPS) {
      if (p.type === "tree") {
        drawShadowEllipse(g, p.x + 28, p.y + 10, p.h * 0.38, p.h * 0.13, 0.24);
        drawShadowEllipse(g, p.x + 4, p.y + 2, p.h * 0.15, p.h * 0.055, 0.42);
      } else if (p.type === "hut") {
        drawShadowEllipse(g, p.x + 30, p.y - 6, p.h * 0.48, p.h * 0.17, 0.24);
        drawShadowEllipse(g, p.x + 4, p.y - 10, p.h * 0.34, p.h * 0.12, 0.42);
      } else if (p.type === "windmill") {
        drawShadowEllipse(g, p.x + 26, p.y + 2, p.h * 0.34, p.h * 0.12, 0.24);
        drawShadowEllipse(g, p.x + 4, p.y - 2, p.h * 0.22, p.h * 0.08, 0.40);
      } else if (p.type === "cliff") {
        drawShadowEllipse(g, p.x + 16, p.y + 6, p.h * 0.56, p.h * 0.16, 0.26);
        drawShadowEllipse(g, p.x + 3, p.y + 1, p.h * 0.42, p.h * 0.11, 0.42);
      } else if (p.type === "boulder") {
        drawShadowEllipse(g, p.x + 10, p.y + 3, p.h * 0.66, p.h * 0.23, 0.24);
        drawShadowEllipse(g, p.x + 2, p.y + 1, p.h * 0.44, p.h * 0.15, 0.38);
      } else if (p.type === "sign") {
        drawShadowEllipse(g, p.x + 9, p.y + 2, 26, 9, 0.24);
        drawShadowEllipse(g, p.x + 2, p.y, 14, 5, 0.38);
      }
    }

    // 10. Bridge mossy stone abutments textured with stoneWallMoss
    drawAbutment(g, assets.stoneWallMoss, BRIDGE.xLeft - 14, BRIDGE.yTop - 4, 28, BRIDGE.yBottom - BRIDGE.yTop + 8);
    drawAbutment(g, assets.stoneWallMoss, BRIDGE.xRight - 14, BRIDGE.yTop - 4, 28, BRIDGE.yBottom - BRIDGE.yTop + 8);

    // 11. Subtle baked watercolor paper tooth so terrain avoids flat digital smoothness
    const paperPat = g.createPattern(createPaperCanvas(), "repeat");
    if (paperPat) {
      g.save();
      g.globalCompositeOperation = "multiply";
      g.globalAlpha = 0.14;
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
    gr.addColorStop(0, `rgba(42, 46, 70, ${a})`);
    gr.addColorStop(0.65, `rgba(54, 58, 86, ${a * 0.52})`);
    gr.addColorStop(1, "rgba(54, 58, 86, 0)");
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
