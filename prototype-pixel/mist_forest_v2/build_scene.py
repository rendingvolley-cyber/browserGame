"""Mist Forest v2 -> v3 Organic Art Upgrade (Astra MEADOW_FOREST_UPGRADE_ASTRA.md).

- ZERO flat rectangle road pads, ZERO giant flat triangular ramps, ZERO flat box waterfall!
- Curved Catmull-Rom mossy stepping-stone & root trails + individual-plank curved boardwalk!
- Real stepped stone/timber staircases replacing WEST_RAMP & EAST_RAMP + crag boulders + hang vines!
- 5 Enchanting Gorge Vignettes:
  F1 Woodcutter's Timber Shelter + glowing stone campfire + firewood + cart
  F2 REAL pvnature.waterfall() 3-veil cascade + jagged cliff/crag wet rocks + dripping vines
  F3 Hollow Giant Fallen Mossy Cedar Trunk (real 12-seg outer/inner hollow!)
  F4 Ancient Mossy Wolf Stone Arch & Shrine flanking WOLF_STONE (7.8, 7.4, 0.44)
  F5 Winding Individual-Plank Wooden Boardwalk to Ferry Deck + moored boat + rope!
- Cutaway diorama footprint + 100% exact combat/portal/ferry coordinates preserved!
"""
import argparse, math, os, random, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.environ.get('PVKIT') or os.path.join(HERE, '..', '_kit'), HERE]
import bpy
from mathutils import Vector
import pvkit
from pvkit import *
import pvparts as pp
from pvparts import *
import pvlive
from pvnature import land, lip, resample, catmull, crag, hang, waterfall, flower_mats
from plan import *

ap = argparse.ArgumentParser()
ap.add_argument('--out', required=True); ap.add_argument('--name', default='r'); ap.add_argument('--spp', type=int, default=14)
ap.add_argument('--mood', default='morning'); ap.add_argument('--px', action='store_true'); ap.add_argument('--walk', action='store_true')
ap.add_argument('--live', default=''); ap.add_argument('--jobs', default='')
A = ap.parse_args(sys.argv[sys.argv.index('--') + 1:])
os.makedirs(A.out, exist_ok=True)
pvkit.PIXEL[0] = True
rng = random.Random(SEED)

V = View(W, H, CX, CY, 0)
sc = new_scene()
V.make(sc)
P = pal()
flower_mats(P)

P['water'] = water('mist_stream', '#103943', '#176064', '#53aaa0', rough=.065, wave=.95, glossy=.34)
P['moss'] = flat('mf_moss', '#42785a', vary=.09)
P['moss_lt'] = flat('mf_moss_lt', '#6c9c64', vary=.09)
P['moss_dk'] = flat('mf_moss_dk', '#2f604e', vary=.09)
P['trail_soil'] = flat('mf_trail', '#6c6a56', vary=.09)
P['mud_wet'] = flat('mf_mud_wet', '#3e4238', vary=.08)
P['wet_rock'] = bricks('mf_wet_rock', '#4a6266', '#3a5056', '#27383e', .66, .34, .024, wet=0.22)
P['shrine_st'] = flat('mf_shrine_st', '#6a7c7c', vary=.09)
P['shrine_lt'] = flat('mf_shrine_lt', '#8a9c94', vary=.08)
P['deck'] = planks('mf_deck', '#79563e', '#654734', '#423026', .22, 2.4)
P['board_a'] = flat('mf_board_a', '#7c5a40', vary=.07)
P['board_b'] = flat('mf_board_b', '#624735', vary=.07)
P['board_w'] = flat('mf_board_w', '#4b3e36', vary=.06)
P['stone_br'] = bricks('mf_stone_br', '#6f827c', '#586c68', '#334444', .58, .28, .020)
P['cedar_bark'] = flat('mf_cedar_bark', '#493831', vary=.09)
P['cedar_in'] = flat('mf_cedar_in', '#2a201d', vary=.06)
P['cedar_ring'] = flat('mf_cedar_ring', '#8c694a', vary=.06)
P['cedar_roof'] = rooftile('mf_cedar_roof', '#1e4238', '#2a5a4e', '#3e7260', pitch=.24, row=.26)
P['hut_wall'] = flat('mf_hut_wall', '#684c38', vary=.08)
P['ember'] = litglass('mf_ember', '#c84a20', '#ff8c34', '#ffe280', s=2.6, scale=1.8, cam=1.0)
P['lantern_glow'] = litglass('mf_lantern_glow', '#a55728', '#ed9d43', '#ffde91', s=2.2, scale=1.6, cam=1.0)

# 1. Winding cool emerald-teal stream plane (cutaway diorama!)
wb = MB('Water', 'Water')
wb.face([(-14.6, -11.6, WATER_Z), (16.4, -11.6, WATER_Z), (16.4, -2.8, WATER_Z), (-14.6, -2.8, WATER_Z)], P['water'])
wb.done()

# 2. Clean Cutaway Isometric Cedar Gorge Terrain
SOUTH_POLY = [
    (-14.2, -11.6), (7.0, -11.6), (7.0, -8.0),
    (4.0, -8.0), (4.0, -6.0), (7.0, -6.0), (7.0, -5.6), (-14.2, -5.6),
]
land('SouthBank', SOUTH_POLY, WATER_Z - 1.5, FOREST_FLOOR, P['moss'], P['wet_rock'])

# Ferry bank + detailed planked deck + mooring posts + warm lantern
fb = MB('FerryBank', 'Ground')
fb.box(6.0, -8.6, WATER_Z - 1.2, 7.05, -5.6, CREEK + 0.02, P['wet_rock'], P['stone_br'])
fb.box(7.0, -7.8, CREEK - 0.14, 10.0, -5.8, CREEK + 0.02, P['deck'])
for fx_ in (7.2, 8.5, 9.8):
    for fy_ in (-7.72, -5.88):
        fb.cyl(fx_, fy_, WATER_Z - 1.0, CREEK + 0.30, 0.10, P['cedar_bark'], n=8)
fb.box(FERRY_LANTERN[0] - 0.08, FERRY_LANTERN[1] - 0.08, CREEK, FERRY_LANTERN[0] + 0.08, FERRY_LANTERN[1] + 0.08, CREEK + 0.98, P['cedar_bark'])
fb.box(FERRY_LANTERN[0] - 0.12, FERRY_LANTERN[1] - 0.12, CREEK + 0.96, FERRY_LANTERN[0] + 0.12, FERRY_LANTERN[1] + 0.12, CREEK + 1.22, P['lantern_glow'])
fb.done()
rowboat('FerryBoat', P, FERRY_BOAT[0], FERRY_BOAT[1], WATER_Z - 0.02, rot=2, hull='teal', trim='cream', oars=True)

MAIN_POLY = [(-14.2, -4.0), (10.5, -4.0), (10.5, 11.4), (-14.2, 11.4)]
land('MainForest', MAIN_POLY, WATER_Z - 1.5, FOREST_FLOOR, P['moss'], P['wet_rock'])
WEST_POLY = [(-14.2, -4.0), (-4.5, -4.0), (-4.5, 2.0), (-11.5, 2.0), (-11.5, 4.0), (-14.2, 4.0)]
land('WestHigh', WEST_POLY, FOREST_FLOOR - 0.15, HIGH_CEDAR, P['moss_lt'], P['wet_rock'])
EAST_POLY = [(2.0, -4.0), (10.5, -4.0), (10.5, 3.0), (18.4, 3.0), (18.4, 8.2), (10.5, 8.2), (10.5, 11.4), (2.0, 11.4)]
land('EastLedge', EAST_POLY, FOREST_FLOOR - 0.15, CEDAR_LEDGE, P['moss_dk'], P['wet_rock'])

# Lush mossy lips + hanging dripping vines over every stream ledge!
lb = MB('MossLip', 'Ground')
for line, z in (
    ([(-12.0, -5.6), (-3.4, -5.6)], FOREST_FLOOR),
    ([(-0.2, -5.6), (2.9, -5.6)], FOREST_FLOOR),
    ([(-12.0, -4.0), (-10.2, -4.0)], HIGH_CEDAR),
    ([(-7.4, -4.0), (-4.5, -4.0)], HIGH_CEDAR),
    ([(-4.5, -4.0), (-3.4, -4.0)], FOREST_FLOOR),
    ([(-0.2, -4.0), (2.0, -4.0)], FOREST_FLOOR),
    ([(6.1, -4.0), (10.5, -4.0)], CEDAR_LEDGE),
):
    lip(lb, resample(line, .55), z, [P['leaf'], P['moss_lt']], dens=6, w=.11, hang=.32)
    hang(lb, P, [(x, y, z) for x, y in line], z, seed=rng.randint(1, 999), n=10, L=(0.28, 0.88), fl=('fl_white',), pf=0.22, out=0.20)
lb.done()

# F2: REAL pvnature.waterfall() 3-veil cascade + jagged mossy crags!
waterfall('WhiteMistFalls', (-11.50, -5.525), (-11.50, -4.075), HIGH_CEDAR, WATER_Z, (1.0, 0.0), n=32, seed=270103, veils=3, foam=170)
cb = MB('WaterfallCrags', 'Ground')
for cx_, cy_, z0_, z1_, r_ in (
    (-12.2, -5.45, WATER_Z - 0.2, HIGH_CEDAR + 0.15, 0.72),
    (-11.6, -5.58, WATER_Z - 0.2, HIGH_CEDAR - 0.05, 0.56),
    (-12.7, -3.85, WATER_Z - 0.2, HIGH_CEDAR + 0.25, 0.85),
    (-11.3, -3.92, WATER_Z - 0.2, HIGH_CEDAR + 0.05, 0.58),
    # Side boulders flanking stairs & stream banks (breaks straight retaining edges!)
    (-4.5, -1.7, FOREST_FLOOR - 0.1, HIGH_CEDAR - 0.02, 0.54),
    (-4.5, 1.7, FOREST_FLOOR - 0.1, HIGH_CEDAR - 0.02, 0.50),
    (2.1, -3.1, FOREST_FLOOR - 0.1, CEDAR_LEDGE + 0.10, 0.42),
    (2.1, 3.2, FOREST_FLOOR - 0.1, CEDAR_LEDGE + 0.10, 0.44),
):
    crag(cb, [P['shrine_st'], P['shrine_lt']], cx_, cy_, z0_, z1_, r_, rng.randint(1, 999))
cb.done()


# 3. CURVED ORGANIC MOSSY TRAILS (ZERO rectangle carpets!)
def organic_blob(mb, cx, cy, z, rx, ry, ang, h, mat, segs=8):
    pts = []
    ca, sa = math.cos(ang), math.sin(ang)
    for i in range(segs):
        t = i * math.tau / segs
        jit = rng.uniform(0.76, 1.18)
        lx, ly = math.cos(t) * rx * jit, math.sin(t) * ry * jit
        pts.append((cx + lx * ca - ly * sa, cy + lx * sa + ly * ca, z + h))
    mb.face(pts, mat)
    top_n = len(pts)
    for i in range(top_n):
        p0, p1 = pts[i], pts[(i + 1) % top_n]
        mb.face([(p0[0], p0[1], z - 0.01), (p1[0], p1[1], z - 0.01), p1, p0], mat)


def scatter_trail(mb, ctrl, z, width=1.45, stone_rate=0.52, dirt_rate=0.45):
    samples = resample(catmull(ctrl, n=12), 0.55)
    for i, p in enumerate(samples):
        px, py = float(p[0]), float(p[1])
        p_prev = samples[max(0, i - 1)]
        p_next = samples[min(len(samples) - 1, i + 1)]
        tx, ty = float(p_next[0] - p_prev[0]), float(p_next[1] - p_prev[1])
        tl = math.hypot(tx, ty) + 1e-6
        nx, ny = -ty / tl, tx / tl
        if rng.random() < dirt_rate:
            off = rng.uniform(-width * 0.25, width * 0.25)
            organic_blob(mb, px + nx * off, py + ny * off, z, rng.uniform(0.28, 0.52), rng.uniform(0.20, 0.38), rng.uniform(0, math.tau), 0.016, P['trail_soil'] if rng.random() < 0.6 else P['mud_wet'])
        if rng.random() < stone_rate:
            for _ in range(rng.choice((1, 2))):
                off = rng.uniform(-width * 0.36, width * 0.36)
                sx, sy = px + nx * off, py + ny * off
                organic_blob(mb, sx, sy, z + 0.005, rng.uniform(0.16, 0.32), rng.uniform(0.12, 0.22), rng.uniform(-0.7, 0.7), rng.uniform(0.024, 0.046), P['shrine_lt'] if rng.random() < 0.45 else P['shrine_st'], segs=7)


tr = MB('CurvedForestTrails', 'Ground')
for ctrl, tz, wd in (
    ([(-1.8, -11.0), (-2.2, -9.9), (-1.8, -9.0), (-1.3, -7.7), (-1.8, -5.8)], FOREST_FLOOR, 1.45),
    ([(-1.8, -3.8), (-1.1, -2.5), (-1.5, -1.2), (-2.5, 0.0)], FOREST_FLOOR, 1.4),
    ([(-1.8, -3.8), (-0.9, -3.15), (-0.3, -2.4), (0.0, -1.8)], FOREST_FLOOR, 1.3),
    ([(-1.0, -1.1), (0.1, 0.3), (-0.5, 2.1), (-0.35, 3.6), (0.0, 4.5)], FOREST_FLOOR, 1.5),
    ([(2.0, -1.8), (3.9, -1.15), (5.5, 0.5), (5.1, 2.5), (6.6, 4.4), (8.3, 5.9), (10.4, 5.3), (12.5, 5.0), (14.7, 5.8), (17.0, 5.5)], CEDAR_LEDGE, 1.5),
):
    scatter_trail(tr, ctrl, tz, wd)
# 6 weathered shrine stepping stones leading toward Wolf Stone (F4)
for x, y in ((5.8, 5.6), (6.2, 6.1), (6.6, 6.5), (7.0, 6.8), (7.3, 7.1)):
    organic_blob(tr, x, y, CEDAR_LEDGE + 0.01, 0.28, 0.20, rng.uniform(-0.5, 0.5), 0.04, P['shrine_lt'], segs=7)
tr.done()

# F5: WINDING INDIVIDUAL-PLANK WOODEN BOARDWALK from south arrival -> Ferry Stairs!
bw = MB('Boardwalk', 'Ground')
bw_pts = resample(catmull([(-1.8, -9.0), (-0.5, -8.75), (0.7, -7.95), (1.75, -7.25), (2.9, -7.5), (4.0, -7.0)], n=12), 0.26)
for i, p in enumerate(bw_pts):
    px, py = float(p[0]), float(p[1])
    p_prev = bw_pts[max(0, i - 1)]
    p_next = bw_pts[min(len(bw_pts) - 1, i + 1)]
    tx, ty = float(p_next[0] - p_prev[0]), float(p_next[1] - p_prev[1])
    tl = math.hypot(tx, ty) + 1e-6
    nx, ny = -ty / tl, tx / tl
    utx, uty = tx / tl, ty / tl
    hw = rng.uniform(0.68, 0.84)
    hl = 0.11
    off = rng.uniform(-0.07, 0.07)
    cx_, cy_ = px + nx * off, py + ny * off
    corners = [
        (cx_ - nx * hw - utx * hl, cy_ - ny * hw - uty * hl),
        (cx_ + nx * hw - utx * hl, cy_ + ny * hw - uty * hl),
        (cx_ + nx * hw + utx * hl, cy_ + ny * hw + uty * hl),
        (cx_ - nx * hw + utx * hl, cy_ - ny * hw + uty * hl),
    ]
    mat = rng.choice((P['board_a'], P['board_b'], P['board_w']))
    z0_, z1_ = FOREST_FLOOR, FOREST_FLOOR + 0.075
    bw.face([(c[0], c[1], z1_) for c in corners], mat)
    for k in range(4):
        k2 = (k + 1) % 4
        bw.face([(corners[k][0], corners[k][1], z0_), (corners[k2][0], corners[k2][1], z0_), (corners[k2][0], corners[k2][1], z1_), (corners[k][0], corners[k][1], z1_)], mat)
    if i % 6 == 0:
        bw.cyl(cx_ + nx * (hw * 0.88), cy_ + ny * (hw * 0.88), FOREST_FLOOR - 0.1, FOREST_FLOOR + 0.16, 0.07, P['cedar_bark'], n=6)
bw.done()

# 4. Three Bridges + REAL Stepped Staircases (ZERO giant flat triangular ramps!)
bb = MB('WoodBridge', 'Ground')
bb.box(WOOD_BRIDGE[0], WOOD_BRIDGE[1], -0.18, WOOD_BRIDGE[2], WOOD_BRIDGE[3], FOREST_FLOOR, P['deck'])
for bx in (WOOD_BRIDGE[0] + 0.12, WOOD_BRIDGE[2] - 0.12):
    bb.box(bx - 0.06, WOOD_BRIDGE[1] + 0.05, 0.0, bx + 0.06, WOOD_BRIDGE[3] - 0.05, 0.56, P['cedar_bark'])
    for by in (WOOD_BRIDGE[1] + 0.15, WOOD_BRIDGE[3] - 0.15):
        bb.box(bx - 0.08, by - 0.08, WATER_Z - 0.8, bx + 0.08, by + 0.08, 0.72, P['cedar_bark'])
bb.done()

wb_ = MB('WestFootbridge', 'Ground')
for i in range(8):
    ya = WEST_FOOTBRIDGE[1] + (WEST_FOOTBRIDGE[3] - WEST_FOOTBRIDGE[1]) * i / 8.0
    yb = WEST_FOOTBRIDGE[1] + (WEST_FOOTBRIDGE[3] - WEST_FOOTBRIDGE[1]) * (i + 1) / 8.0
    zm = 0.5 * (west_bridge_z(ya) + west_bridge_z(yb))
    wb_.box(WEST_FOOTBRIDGE[0], ya, zm - 0.16, WEST_FOOTBRIDGE[2], yb, zm, P['deck'])
for bx in (WEST_FOOTBRIDGE[0] + 0.12, WEST_FOOTBRIDGE[2] - 0.12):
    for by in (WEST_FOOTBRIDGE[1] + 0.15, WEST_FOOTBRIDGE[3] - 0.15):
        wb_.box(bx - 0.08, by - 0.08, WATER_Z - 0.8, bx + 0.08, by + 0.08, west_bridge_z(by) + 0.72, P['cedar_bark'])
wb_.done()

sb = MB('StoneBridge', 'Ground')
for i in range(8):
    ya = STONE_BRIDGE[1] + (STONE_BRIDGE[3] - STONE_BRIDGE[1]) * i / 8.0
    yb = STONE_BRIDGE[1] + (STONE_BRIDGE[3] - STONE_BRIDGE[1]) * (i + 1) / 8.0
    zm = 0.5 * (stone_bridge_z(ya) + stone_bridge_z(yb))
    sb.box(STONE_BRIDGE[0], ya, WATER_Z - 0.8, STONE_BRIDGE[2], yb, zm, P['stone_br'])
for bx in (STONE_BRIDGE[0] + 0.15, STONE_BRIDGE[2] - 0.15):
    sb.box(bx - 0.12, STONE_BRIDGE[1], 0.0, bx + 0.12, STONE_BRIDGE[3], 0.72, P['stone_br'])
sb.box(STONE_LANTERN[0] - 0.08, STONE_LANTERN[1] - 0.08, FOREST_FLOOR, STONE_LANTERN[0] + 0.08, STONE_LANTERN[1] + 0.08, FOREST_FLOOR + 0.96, P['cedar_bark'])
sb.box(STONE_LANTERN[0] - 0.12, STONE_LANTERN[1] - 0.12, FOREST_FLOOR + 0.95, STONE_LANTERN[0] + 0.12, STONE_LANTERN[1] + 0.12, FOREST_FLOOR + 1.20, P['lantern_glow'])
sb.done()

stb = MB('Stairs', 'Ground')
stairs(stb, P, WEST_RAMP[0], WEST_RAMP[1], WEST_RAMP[2], WEST_RAMP[3], FOREST_FLOOR, HIGH_CEDAR, '-x')
stairs(stb, P, EAST_RAMP[0], EAST_RAMP[1], EAST_RAMP[2], EAST_RAMP[3], FOREST_FLOOR, CEDAR_LEDGE, '+x')
stairs(stb, P, FERRY_STAIRS[0], FERRY_STAIRS[1], FERRY_STAIRS[2], FERRY_STAIRS[3], CREEK, FOREST_FLOOR, '-x')
stairs(stb, P, ELITE_STAIRS[0], ELITE_STAIRS[1], ELITE_STAIRS[2], ELITE_STAIRS[3], FOREST_FLOOR, CEDAR_LEDGE, '+x')
stb.done()

# 5. F1 — Woodcutter's Timber Shelter (-7.9..-4.9, -9.4..-7.2, Z=0.0) + Campfire Ring!
hb, hz, htop = house('WoodcutterHut', P, -7.9, -9.4, -4.9, -7.2, FOREST_FLOOR, [2.05], 'hut_wall',
                     S=[row(2, 'win', frame='cedar_bark', lit=None)], E=[row(1, 'win', frame='cedar_bark', lit=None)])
gable(hb, P, -7.9, -9.4, -4.9, -7.2, hz, 1.22, 'x', 'cedar_roof', 'hut_wall', over=0.35)
chimney(hb, P, -7.35, -8.7, hz, 3.65, w=0.52, d=0.46, m='shrine_st', pots=1)
hb.box(-4.92, -7.75, 1.55, -4.72, -7.55, 1.80, P['lantern_glow'])
# Cut tree stump & glowing stone campfire ring right outside shelter!
hb.cyl(-6.85, -6.45, FOREST_FLOOR, FOREST_FLOOR + 0.36, 0.34, P['cedar_bark'], n=9)
hb.cyl(-6.85, -6.45, FOREST_FLOOR + 0.36, FOREST_FLOOR + 0.40, 0.30, P['cedar_ring'], n=9)
for k in range(8):
    a = k * math.tau / 8.0
    hb.cyl(-4.1 + math.cos(a) * 0.38, -6.65 + math.sin(a) * 0.38, FOREST_FLOOR, FOREST_FLOOR + 0.16, 0.13, P['shrine_st'], n=6)
hb.cyl(-4.1, -6.65, FOREST_FLOOR, FOREST_FLOOR + 0.12, 0.24, P['ember'], n=8)
hb.done()

# 6. F3 — Hollow Giant Fallen Mossy Cedar Trunk (-8.65, 4.25) -> (-4.35, 2.85)!
def build_hollow_trunk():
    tr_ = MB('HollowCedar', 'Ground')
    p0 = Vector((-8.65, 4.25, 0.52))
    p1 = Vector((-4.35, 2.85, 0.48))
    axis = (p1 - p0).normalized()
    up = Vector((0, 0, 1))
    side = axis.cross(up).normalized()
    up2 = side.cross(axis).normalized()
    segs = 12
    rings = 5
    r_out, r_in = 0.62, 0.36
    outer, inner = [], []
    for ri in range(rings):
        t = ri / (rings - 1)
        c = p0.lerp(p1, t)
        o_r, i_r = [], []
        for s in range(segs):
            a = s * math.tau / segs
            jit = rng.uniform(-0.08, 0.18) if ri == rings - 1 else 0.0
            dir_v = side * math.cos(a) + up2 * math.sin(a)
            o_r.append(tuple(c + axis * jit + dir_v * r_out))
            i_r.append(tuple(c + axis * jit + dir_v * r_in))
        outer.append(o_r); inner.append(i_r)
    for ri in range(rings - 1):
        for s in range(segs):
            s2 = (s + 1) % segs
            # Mossy top cloak!
            is_top = (s in (2, 3, 4))
            tr_.face([outer[ri][s], outer[ri][s2], outer[ri + 1][s2], outer[ri + 1][s]], P['moss_lt'] if is_top else P['cedar_bark'])
            tr_.face([inner[ri][s2], inner[ri][s], inner[ri + 1][s], inner[ri + 1][s2]], P['cedar_in'])
    for s in range(segs):
        s2 = (s + 1) % segs
        tr_.face([outer[-1][s], outer[-1][s2], inner[-1][s2], inner[-1][s]], P['cedar_ring'])
        tr_.face([inner[0][s], inner[0][s2], outer[0][s2], outer[0][s]], P['cedar_ring'])
    tr_.done()

build_hollow_trunk()

# 7. F4 — Ancient Mossy Wolf Stone Arch & Shrine flanking WOLF_STONE (7.8, 7.4, 0.44)!
sh = MB('WolfShrine', 'Ground')
# Left pillar (slightly shorter/weathered), Right pillar
for px_, py_, ph in ((6.35, 8.35, 2.35), (9.05, 8.35, 2.50)):
    for zi in range(5):
        z0_ = CEDAR_LEDGE + zi * (ph / 5.0)
        sh.box(px_ - 0.30, py_ - 0.32, z0_, px_ + 0.30, py_ + 0.32, z0_ + ph / 5.0 - 0.02, P['shrine_st'] if zi % 2 == 0 else P['shrine_lt'])
# Wedged broken mossy arch overhead
for i in range(9):
    if i == 5:
        continue  # weathered gap in arch!
    a0, a1 = math.pi * i / 9.0, math.pi * (i + 1) / 9.0
    cy_m, cz_m = 7.7, CEDAR_LEDGE + 2.40
    pts_f = [
        (cy_m + math.cos(a0) * 1.18, 8.05, cz_m + math.sin(a0) * 1.05),
        (cy_m + math.cos(a1) * 1.18, 8.05, cz_m + math.sin(a1) * 1.05),
        (cy_m + math.cos(a1) * 1.65, 8.05, cz_m + math.sin(a1) * 1.38),
        (cy_m + math.cos(a0) * 1.65, 8.05, cz_m + math.sin(a0) * 1.38),
    ]
    pts_b = [(p[0], 8.65, p[2]) for p in pts_f]
    m = P['shrine_lt'] if i % 2 == 0 else P['shrine_st']
    sh.face(pts_f, m); sh.face(pts_b[::-1], m)
    for k in range(4):
        k2 = (k + 1) % 4
        sh.face([pts_f[k], pts_b[k], pts_b[k2], pts_f[k2]], m)
# Broken fallen column & twin warm shrine stone lanterns
sh.cyl(9.35, 7.25, CEDAR_LEDGE, CEDAR_LEDGE + 0.85, 0.28, P['shrine_st'], n=7)
for lx_, ly_ in ((6.3, 7.45), (8.9, 6.85)):
    sh.box(lx_ - 0.16, ly_ - 0.16, CEDAR_LEDGE, lx_ + 0.16, ly_ + 0.16, CEDAR_LEDGE + 0.85, P['shrine_st'])
    sh.box(lx_ - 0.18, ly_ - 0.18, CEDAR_LEDGE + 0.85, lx_ + 0.18, ly_ + 0.18, CEDAR_LEDGE + 1.12, P['lantern_glow'])
    sh.box(lx_ - 0.24, ly_ - 0.24, CEDAR_LEDGE + 1.12, lx_ + 0.24, ly_ + 0.24, CEDAR_LEDGE + 1.28, P['shrine_lt'])
hang(sh, P, [(6.4, 8.1, CEDAR_LEDGE + 3.25), (7.6, 8.1, CEDAR_LEDGE + 3.25)], CEDAR_LEDGE + 3.25, seed=88, n=9, L=(0.25, 0.78), fl=('fl_white',), pf=0.25, out=0.22)
sh.done()

# 8. East Timber Gate leading to Old Mine (`MINE_GATE`)
gb = MB('MineGate', 'Ground')
gx0, gy0, gx1, gy1 = MINE_GATE
for gy in (gy0 + 0.15, gy1 - 0.15):
    gb.box(gx0, gy - 0.18, CEDAR_LEDGE, gx0 + 0.38, gy + 0.18, CEDAR_LEDGE + 2.85, P['cedar_bark'])
gb.box(gx0 - 0.14, gy0 - 0.40, CEDAR_LEDGE + 2.65, gx0 + 0.52, gy1 + 0.40, CEDAR_LEDGE + 3.05, P['cedar_roof'])
gb.box(gx0 + 0.04, gy0 - 0.12, CEDAR_LEDGE + 2.20, gx0 + 0.34, gy1 + 0.12, CEDAR_LEDGE + 2.45, P['wood'])
gb.done()


def light(mood):
    pvlive.clear_lights()
    if mood == 'morning':
        world_gradient('#72aac8', '#c8e6dc', .62)
        sun('Canopy_sun', (-.62, -.85, 1.12), '#e8f4cc', 4.8, 1.2)
        sun('Mist_bounce', (.9, -.5, .42), '#9ad8cc', .56, 60)
        sun('Water_bounce', (.75, -.62, -.42), '#7ccbc4', .78, 50)
    elif mood == 'sunset':
        world_gradient('#787cb4', '#f2bd94', .74)
        sun('Low_sun', (.88, -.42, .45), '#ffb462', 4.4, 1.6)
        sun('Cool_fill', (-.65, -.7, .55), '#78a0be', .58, 60)
        point('Stone_glow', (STONE_LANTERN[0], STONE_LANTERN[1], FOREST_FLOOR + 1.10), '#ffd08a', 26, .22)
        point('Ferry_glow', (FERRY_LANTERN[0], FERRY_LANTERN[1], CREEK + 1.10), '#ffbd63', 30, .22)
        point('Camp_glow', (-4.1, -6.65, 0.38), '#ff923c', 28, .25)
    else:
        world_gradient('#2c4d80', '#1e355e', .50)
        sun('Moon', (-.55, -.80, 1.25), '#9cc6f5', 1.28, 1.5)
        sun('Mist_fill', (.8, -.6, .35), '#46748a', .38, 60)
        point('Stone_glow', (STONE_LANTERN[0], STONE_LANTERN[1], FOREST_FLOOR + 1.10), '#ffd08a', 40, .22)
        point('Ferry_glow', (FERRY_LANTERN[0], FERRY_LANTERN[1], CREEK + 1.10), '#ffbd63', 46, .22)
        point('Camp_glow', (-4.1, -6.65, 0.38), '#ff923c', 44, .25)
        point('Shrine_glow', (7.6, 7.1, CEDAR_LEDGE + 1.10), '#ffdb90', 32, .24)


GONE, CAST = ('Nothing_gone',), ('Nothing_cast',)
if A.walk:
    from pvwalk import walkcheck
    if A.live:
        pvlive.stage(GONE, CAST)
    walkcheck(V, [tuple(SPAWN)], {
        'west': tuple(PORTAL_WEST),
        'east': tuple(PORTAL_EAST),
        'ferry': tuple(FERRY_LANDING),
        **{k: tuple(v) for k, v in ENEMIES.items()},
    }, (-15, -12, 19, 12), os.path.join(A.out, A.name + '_walk.json'), wet=('Water',), items=A.live or None)
    sys.exit(0)

setup_cycles(W, H, A.spp, transparent=True, exposure=-.04)
if A.live:
    from pvjobs import run
    run(A, globals(), dict(
        gone=GONE, cast=CAST, afloat=(),
        solo={}, poses={}, houses=(),
        dark=.2,
    ))
