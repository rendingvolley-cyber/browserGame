"""Mist Forest v4 — 2560x1440 cutaway multi-screen adventure diorama (6 zones!).

Follows Astra MIST_FOREST_V4_EXPANSION_ASTRA.md:
- Z1 West Trailhead & Woodcutter Camp (no spoiler view of waterfall/shrine/exit!)
- Z2 Y-Fork & Individual-Plank Curved Wooden Arch Bridge (17 planks, rope handrail)
- Z3 North 3-Tier Cascading Waterfall Ravine & Hidden Treasure Alcove
- Z4 Deep Cedar Clearing & Hollow Giant Fallen Mossy Cedar Trunk
- Z5 Ancient Wolf Shrine Plaza (broken wedged arch, twin stone lanterns, white blossom ring)
- Z6-F Curved Individual-Plank Boardwalk -> Ferry Landing Pier + Moored Boat
- Z6-E Switchback Stone Stairs -> Carved Stone Mine Gate Arch!
- Strictly ZERO flat rectangular road carpets, ZERO triangle wedges, ZERO box waterfall!
"""
import argparse, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.environ.get('PVKIT') or os.path.join(HERE, '..', '_kit'), HERE]
import bpy
import numpy as np
import pvkit
from pvkit import *
import pvparts as pp
from pvparts import *
import pvnature as pn
import pvlive
from plan import *

ap = argparse.ArgumentParser()
ap.add_argument('--out', required=True)
ap.add_argument('--name', default='r')
ap.add_argument('--spp', type=int, default=16)
ap.add_argument('--mood', default='morning')
ap.add_argument('--px', action='store_true')
ap.add_argument('--live', default='')
ap.add_argument('--jobs', default='')
ap.add_argument('--walk', action='store_true')
A = ap.parse_args(sys.argv[sys.argv.index('--') + 1:])
os.makedirs(A.out, exist_ok=True)
pvkit.PIXEL[0] = True

V = View(W, H, CX, CY, 0)
sc = new_scene()
V.make(sc)
P = pal()

# Cohesive emerald-mist palette matching mist_forest_v2 v3 & litna_town_v3!
P['stream']    = water('mist_stream', '#104f5c', '#208694', '#6ec8c4', rough=.08, wave=.85, glossy=.28)
P['moss_lo']   = pn.grass('mf_moss_lo', '#2e5842', '#427656', '#5e9668', s=0.45)
P['moss_mid']  = pn.grass('mf_moss_mid', '#3b6a4b', '#528a5e', '#74ac74', s=0.42)
P['moss_hi']   = pn.grass('mf_moss_hi', '#487a52', '#649a66', '#86ba7c', s=0.40)
P['cliff_dk']  = pn.rockmat('mf_cliff_dk', '#444c54', '#606a72', '#828b92', s=0.62, strata=True)
P['cliff_ms']  = pn.rockmat('mf_cliff_ms', '#4e5e56', '#6c7e70', '#90a08e', s=0.58, strata=True)
P['ashlar']    = bricks('mf_ashlar', '#6e767a', '#90989a', '#444b52', w=0.48, h=0.25)
P['ashlar_dk'] = bricks('mf_ashlar_dk', '#444d54', '#5c666e', '#2e343c', w=0.46, h=0.24)
P['deck']      = planks('mf_deck', '#8a6646', '#6e4e34', '#443022', .15, 1.3)
P['wet_deck']  = planks('mf_wet_deck', '#684e38', '#523c2c', '#34241a', .15, 1.3)
P['dirt']      = flat('mf_dirt', '#6e5c48', vary=.12)
P['stone_stp'] = flat('mf_stone_stp', '#9aa298', vary=.10)
P['step_lt']   = flat('mf_step_lt', '#b2baae', vary=.08)
P['shingle']   = rooftile('mf_shingle', '#284d42', '#386858', '#528872', pitch=.20, row=.24)
P['timber']    = flat('mf_timber', '#5a402e', vary=.09)
P['bark']      = flat('mf_bark', '#4c3828', vary=.10)
P['moss_cap']  = flat('mf_moss_cap', '#487a4e', vary=.10)
P['win_lit']   = litglass('mf_win_lit', '#c8742a', '#f2a848', '#ffe39a', s=2.2, scale=1.8, cam=1.0)
P['lamp_glow'] = litglass('mf_lamp_glow', '#d9882f', '#ffc658', '#fff2be', s=2.8, scale=1.6, cam=1.0)
P['fire_glow'] = litglass('mf_fire_glow', '#d95820', '#ff9c34', '#ffea98', s=3.4, scale=1.4, cam=1.0)
P['foam']      = flat('mf_foam', '#cfeff0', rough=.45, vary=.05)
P['leaf']      = flat('mf_leaf', '#3c6e46', vary=.08)
P['leaf_lt']   = flat('mf_leaf_lt', '#5e9658', vary=.08)
P['leaf_dk']   = flat('mf_leaf_dk', '#284c36', vary=.08)
P['blade']     = P['leaf_lt']
P['gold']      = flat('mf_gold', '#d8aa42', rough=.32, metal=.85, vary=.04)
P['chest_wd']  = flat('mf_chest_wd', '#784e2c', vary=.08)
P['plaster']   = flat('mf_plaster', '#d8d2b8', vary=.07)
P['iron']      = flat('mf_iron', '#444a56', rough=.55, metal=.70, vary=.05)
pn.flower_mats(P)

# Helper: build solid thick ground slab from (a, b) polygon!
def ab_slab(name, ab_pts, z_bot, z_top, top_m, side_m, group='Ground'):
    xy_pts = [XY(a, b) for a, b in ab_pts]
    return pn.land(name, xy_pts, z_bot, z_top, top_m, side_m, group=group)

# Helper: crisp stepped stairs between two (a,b) rectangles along 'a' or 'b' axis!
def build_stairs_ab(b, a0, b0, a1, b1, z0, z1, steps, axis, mat_top, mat_side):
    rs_ = np.random.RandomState(SEED + int(a0 * 13 + b0 * 7))
    for i in range(steps):
        t0, t1 = i / steps, (i + 1) / steps
        zt = z0 + (z1 - z0) * t1
        zb = min(z0, z1) - 0.35
        jit = float(rs_.uniform(-0.14, 0.14))
        if axis == 'a':
            aa0 = a0 + (a1 - a0) * t0
            aa1 = a0 + (a1 - a0) * t1
            pts = [XY(aa0, b0 + jit), XY(aa1, b0 + jit), XY(aa1, b1 + jit), XY(aa0, b1 + jit)]
        else:
            bb0 = b0 + (b1 - b0) * t0
            bb1 = b0 + (b1 - b0) * t1
            pts = [XY(a0 + jit, bb0), XY(a1 + jit, bb0), XY(a1 + jit, bb1), XY(a0 + jit, bb1)]
        # Top tread + solid side riser prism
        b.face([(p[0], p[1], zt) for p in pts], mat_top)
        for k in range(4):
            p, q = pts[k], pts[(k + 1) % 4]
            b.face([(p[0], p[1], zb), (q[0], q[1], zb), (q[0], q[1], zt), (p[0], p[1], zt)], mat_side)

# 1. Cutaway Terrain Landmasses — 6 Distinct Seamless Zones (strictly clipped outside the stream!)
# Z1 West Trailhead + Z2 Fork Plaza (z=0.00)
Z1_Z2_AB = [
    (-52, 16), (-44, 10), (-34,  8), (-23,  2), (-17, -2),
    ( -9, -1), ( -8,  5), ( -8, 12), ( -9, 17), (-11, 24),
    (-11, 34), (-20, 35), (-25, 29), (-34, 30), (-45, 27), (-52, 25),
]
ab_slab('WestMain', Z1_Z2_AB, WATER_Z - 1.2, FOREST_FLOOR, P['moss_mid'], P['ashlar_dk'])

# Z3 North High Cedar Terrace & Waterfall Alcove (z=1.00)
Z3_AB = [
    (-28, -28), (-20, -34), (-9, -31), (-9, -14), (-8, -5), (-20, -5), (-26, -12),
]
ab_slab('NorthHigh', Z3_AB, WATER_Z - 1.0, HIGH_CEDAR, P['moss_hi'], P['cliff_ms'])

# Z4 East Deep Cedar Clearing & Hollow Log (z=0.44)
Z4_AB = [
    (-3, -2), (4, -10), (13, -18), (24, -18), (26, -8),
    (25,  6), (18, 14), ( 6, 15), (-2, 14), (-3,  4),
]
ab_slab('EastCedar', Z4_AB, WATER_Z - 1.2, CEDAR_LEDGE, P['moss_mid'], P['ashlar_dk'])

# Z5 Ancient Wolf Shrine Plaza (z=0.44, stone-rimmed ceremonial clearing!)
Z5_AB = [
    (23, -8), (32, -10), (40, -4), (40, 10), (34, 16), (24, 15), (22, 5),
]
ab_slab('WolfPlaza', Z5_AB, WATER_Z - 1.2, CEDAR_LEDGE, P['moss_lo'], P['ashlar_dk'])

# Z6-E Switchback Stone Terraces rising to Old Mine Stone Gate (each terrace starts cleanly at top of its stairs!)
ab_slab('MineT1', [(42.0, -0.2), (47.5, -0.2), (47.5,  5.0), (42.0,  5.0)], WATER_Z - 1.0, MINE_LEDGE_1, P['moss_lo'], P['ashlar'])
ab_slab('MineT2', [(37.0, -7.2), (47.5, -7.2), (47.5, -3.2), (37.0, -3.2)], WATER_Z - 1.0, MINE_LEDGE_2, P['cliff_dk'], P['ashlar'])
ab_slab('MineT3', [(37.0, -16.0), (52.0, -16.0), (52.0, -10.2), (37.0, -10.2)], WATER_Z - 1.0, MINE_GATE_Z, P['cliff_dk'], P['ashlar_dk'])

# Z6-F Ferry Landing Bank & Stone Sub-Dock (z=-0.55)
ab_slab('FerryBank', [(-18, 38), (-9, 38), (-9, 44), (-18, 44)], WATER_Z - 1.0, FERRY_Z, P['wet_deck'], P['ashlar_dk'])

# 2. Meandering Continuous Stream Ribbon & Waterfall Plunge Basin (WATER_Z = -1.25)
wb = MB('Stream', 'Water')
wb.face([P3(-10, -32, WATER_Z), P3(2, -32, WATER_Z), P3(2, 48, WATER_Z), P3(-16, 48, WATER_Z)], P['stream'])
wb.face([P3(-18, 36, WATER_Z), P3(2, 36, WATER_Z), P3(2, 49, WATER_Z), P3(-18, 49, WATER_Z)], P['stream'])
wb.done()

# Massive 3-Tier Cascading Waterfall at Z3 (toned-down foam so night looks dreamy, not blinding white!)
P['wf_foam'] = flat('mf_wf_foam', '#a8d6da', rough=.48, vary=.06)
f_a0, f_a1 = -8.6, -3.4
pn.waterfall('MF4_Fall_1', XY(f_a0, -40.0), XY(f_a1, -40.0), FALL_TOP, FALL_POOL_1, XY(0, 1), n=22, seed=31, veils=2, foam=42)
pn.waterfall('MF4_Fall_2', XY(f_a0 + 0.3, -35.6), XY(f_a1 - 0.3, -35.6), FALL_POOL_1 + 0.05, FALL_POOL_2, XY(0, 1), n=22, seed=37, veils=2, foam=44)
pn.waterfall('MF4_Fall_3', XY(f_a0, -31.0), XY(f_a1, -31.0), FALL_POOL_2 + 0.05, WATER_Z, XY(0, 1), n=24, seed=43, veils=2, foam=56)
fc = MB('WaterfallGorge', 'Ground')
w_rock = (P['cliff_dk'], P['cliff_ms'], P['cliff_dk'])
for aa, bb, z0_, z1_, r_, sd_ in (
    (-11.0, -39.0, WATER_Z, 6.9, 1.9, 301), (-1.2, -39.0, WATER_Z, 6.8, 1.8, 302),
    (-11.5, -34.0, WATER_Z, 4.6, 1.7, 303), (-0.8, -34.0, WATER_Z, 4.5, 1.7, 304),
    (-10.8, -29.0, WATER_Z, 2.4, 1.5, 305), (-1.4, -29.0, WATER_Z, 2.3, 1.4, 306),
    ( -6.0, -42.0, 3.0, 7.6, 3.4, 307),
):
    cx_, cy_ = XY(aa, bb)
    pn.crag(fc, w_rock, cx_, cy_, z0_, z1_, r_, sd_)
# Lush hanging flowering vines draping over the waterfall cliff!
vine_pts = [P3(-10.2, -35.0, 4.3), P3(-9.8, -31.0, 2.6), P3(-2.0, -35.0, 4.2), P3(-1.8, -30.5, 2.5)]
pn.hang(fc, P, vine_pts, 3.4, seed=55, n=18, L=(0.9, 2.2), fl=('fl_white', 'fl_pink'), pf=.28, out=0.45)
a_f, b_f = XY(-9.2, -29.5), XY(-2.8, -26.5)
fc.box(min(a_f[0], b_f[0]), min(a_f[1], b_f[1]), WATER_Z + 0.02, max(a_f[0], b_f[0]), max(a_f[1], b_f[1]), WATER_Z + 0.14, P['wf_foam'])
fc.done()

# 3. Stepped Real Stairs & Bridges (ZERO flat triangle wedges, ZERO box bridge!)
st = MB('StairsAndBridges', 'Ground')
# Z2 -> Z3 mossy stone stairs (climb NORTH: b=-0.5 -> -5.5 = FOREST_FLOOR -> HIGH_CEDAR!)
build_stairs_ab(st, -18.0, -0.5, -12.0, -5.5, FOREST_FLOOR, HIGH_CEDAR, 6, 'b', P['step_lt'], P['ashlar_dk'])
# Z2 -> Z6-F wet wooden steps descending SOUTH to Ferry Landing (b=33.5 -> 38.5)
build_stairs_ab(st, -16.0, 33.5, -11.0, 38.5, FOREST_FLOOR, FERRY_Z, 4, 'b', P['wet_deck'], P['timber'])
# Z5 -> Z6-E switchback stone stairs climbing EAST then NORTH to Old Mine Gate!
build_stairs_ab(st, 36.5, 0.0, 42.5, 4.5, CEDAR_LEDGE, MINE_LEDGE_1, 5, 'a', P['step_lt'], P['ashlar'])
build_stairs_ab(st, 41.0, 0.0, 46.5, -3.5, MINE_LEDGE_1, MINE_LEDGE_2, 5, 'b', P['step_lt'], P['ashlar'])
build_stairs_ab(st, 39.0, -7.0, 45.5, -10.5, MINE_LEDGE_2, MINE_GATE_Z, 5, 'b', P['step_lt'], P['ashlar'])

# Z2 Individual-Plank Curved Wooden Arch Bridge (continuous walkable deck under 17 visual planks!)
b_deck_pts = [XY(-9.8, 6.2), XY(-2.2, 6.2), XY(-2.2, 9.8), XY(-9.8, 9.8)]
st.face([(p[0], p[1], 0.0) for p in [XY(-9.8, 6.2), XY(-8.8, 6.2), XY(-8.8, 9.8), XY(-9.8, 9.8)]], P['timber'])
for i in range(17):
    t0, t1 = i / 17.0, (i + 1) / 17.0
    a0 = -9.5 + 7.0 * t0
    a1 = -9.5 + 7.0 * t1
    zm = bridge_z(0.5 * (a0 + a1))
    pts = [XY(a0 - 0.08, 6.2), XY(a1 + 0.08, 6.2), XY(a1 + 0.08, 9.8), XY(a0 - 0.08, 9.8)]
    st.face([(p[0], p[1], zm) for p in pts], P['deck'])
    st.face([(pts[0][0], pts[0][1], zm - 0.14), (pts[1][0], pts[1][1], zm - 0.14), (pts[1][0], pts[1][1], zm), (pts[0][0], pts[0][1], zm)], P['timber'])
    st.face([(pts[3][0], pts[3][1], zm - 0.14), (pts[2][0], pts[2][1], zm - 0.14), (pts[2][0], pts[2][1], zm), (pts[3][0], pts[3][1], zm)], P['timber'])
# Bridge beams & mooring posts
for b_side in (6.15, 9.85):
    pts_rail = [P3(-9.0 + 6.0 * (k / 8.0), b_side, bridge_z(-9.0 + 6.0 * (k / 8.0)) + 0.62) for k in range(9)]
    st.tube(pts_rail, 0.045, P['timber'], n=6)
    for k in (0, 2, 4, 6, 8):
        aa = -9.0 + 6.0 * (k / 8.0)
        zz = bridge_z(aa)
        px_, py_ = XY(aa, b_side)
        st.box(px_ - 0.08, py_ - 0.08, zz - 0.9, px_ + 0.08, py_ + 0.08, zz + 0.72, P['bark'])

# Z6-F Curved Individual-Plank Wooden Boardwalk approaching Ferry Dock!
bw_pts = pn.resample(pn.catmull([(-14.0, 32.0), (-15.0, 35.0), (-13.5, 38.5), (-11.0, 40.0)], n=8), 0.55)
for i in range(len(bw_pts) - 1):
    p0, p1 = bw_pts[i], bw_pts[i + 1]
    tx, ty = p1[0] - p0[0], p1[1] - p0[1]
    ln = math.hypot(tx, ty) + 1e-6
    nx, ny = -ty / ln * 1.15, tx / ln * 1.15
    z_ = ferry_stair_z(0.5 * (p0[1] + p1[1])) + 0.04
    pts = [XY(p0[0] + nx, p0[1] + ny), XY(p0[0] - nx, p0[1] - ny), XY(p1[0] - nx, p1[1] - ny), XY(p1[0] + nx, p1[1] + ny)]
    st.face([(q[0], q[1], z_) for q in pts], P['wet_deck'])
    st.face([(pts[0][0], pts[0][1], z_ - 0.14), (pts[3][0], pts[3][1], z_ - 0.14), (pts[3][0], pts[3][1], z_), (pts[0][0], pts[0][1], z_)], P['timber'])
st.done()

# 4. Curved Organic Scattered Flagstones & Wet Forest Soil Blobs (NO flat rectangular carpets!)
def scatter_trail(b, curve, z_fn, step=0.72, seed=7):
    rs_ = np.random.RandomState(seed)
    pts = pn.resample(curve, step)
    for i, pt in enumerate(pts):
        px_, py_ = pt[0], pt[1]
        aa, bb = ab_of(px_, py_)
        # Skip wooden bridge / waterfall / stairs
        if -9.2 < aa < -2.8 and 5.5 < bb < 10.5:
            continue
        z_ = z_fn(px_, py_) + 0.025
        # Soft small soil patch with plenty of mossy grass peeking through!
        if i % 2 == 0:
            b.cyl(px_ + rs_.uniform(-0.18, 0.18), py_ + rs_.uniform(-0.18, 0.18), z_ - 0.04, z_ + 0.015, float(rs_.uniform(0.32, 0.56)), P['dirt'], n=7)
        # Scattered mossy flagstones
        if rs_.rand() < 0.72:
            for _ in range(int(rs_.randint(1, 3))):
                b.cyl(px_ + rs_.uniform(-0.55, 0.55), py_ + rs_.uniform(-0.55, 0.55), z_ - 0.02, z_ + 0.04, float(rs_.uniform(0.18, 0.36)), P['stone_stp'], n=6)

tr = MB('ForestTrails', 'Ground')
scatter_trail(tr, pn.catmull(ROAD_WEST, n=12), lambda x, y: FOREST_FLOOR, seed=11)
scatter_trail(tr, pn.catmull(ROAD_NORTH, n=12), lambda x, y: HIGH_CEDAR if (x - y) < -5 else FOREST_FLOOR, seed=19)
scatter_trail(tr, pn.catmull(ROAD_MAIN, n=12), lambda x, y: CEDAR_LEDGE if (x + y) > -3 else FOREST_FLOOR, seed=23)
scatter_trail(tr, pn.catmull(ROAD_FERRY, n=12), lambda x, y: ferry_stair_z(x - y), seed=29)
tr.done()

# 5. Story Landmarks Across All 6 Zones!
lm = MB('Landmarks', 'Ground')

# Z1 Woodcutter's Timber Shelter + glowing campfire!
hx, hy, hz = CAMP_HUT
lm.box(hx - 2.2, hy - 1.6, hz - 0.3, hx + 2.2, hy + 1.6, hz + 2.05, P['plaster'])
for cx_ in (hx - 2.2, hx + 2.2):
    for cy_ in (hy - 1.6, hy + 1.6):
        lm.box(cx_ - 0.12, cy_ - 0.12, hz, cx_ + 0.12, cy_ + 0.12, hz + 2.1, P['bark'])
# Pitched moss-green shingle roof
lm.face([(hx - 2.6, hy - 2.0, hz + 2.0), (hx + 2.6, hy - 2.0, hz + 2.0), (hx + 2.6, hy, hz + 3.65), (hx - 2.6, hy, hz + 3.65)], P['shingle'])
lm.face([(hx - 2.6, hy, hz + 3.65), (hx + 2.6, hy, hz + 3.65), (hx + 2.6, hy + 2.0, hz + 2.0), (hx - 2.6, hy + 2.0, hz + 2.0)], P['shingle'])
lm.face([(hx - 2.2, hy - 1.6, hz + 2.05), (hx - 2.2, hy + 1.6, hz + 2.05), (hx - 2.2, hy, hz + 3.6)], P['plaster'])
lm.face([(hx + 2.2, hy + 1.6, hz + 2.05), (hx + 2.2, hy - 1.6, hz + 2.05), (hx + 2.2, hy, hz + 3.6)], P['plaster'])
# Glowing window & stone chimney
lm.box(hx - 0.45, hy - 1.64, hz + 0.72, hx + 0.45, hy - 1.56, hz + 1.48, P['win_lit'])
lm.box(hx + 1.1, hy + 0.4, hz + 2.0, hx + 1.8, hy + 1.1, hz + 4.3, P['ashlar'])
# Stone-ring campfire glowing warmly!
fx_, fy_, fz_ = CAMP_FIRE
for k in range(8):
    ang = k * math.tau / 8
    lm.cyl(fx_ + math.cos(ang) * 0.62, fy_ + math.sin(ang) * 0.62, fz_, fz_ + 0.24, 0.16, P['ashlar_dk'], n=6)
lm.cyl(fx_, fy_, fz_ + 0.05, fz_ + 0.42, 0.26, P['fire_glow'], n=7)

# Z3 Hidden Alcove Treasure Chest overlooking the 3-tier waterfall!
tx_, ty_, tz_ = CHEST_POS
lm.box(tx_ - 0.55, ty_ - 0.38, tz_, tx_ + 0.55, ty_ + 0.38, tz_ + 0.58, P['chest_wd'])
lm.box(tx_ - 0.58, ty_ - 0.40, tz_ + 0.52, tx_ + 0.58, ty_ + 0.40, tz_ + 0.78, P['chest_wd'])
lm.box(tx_ - 0.12, ty_ - 0.43, tz_ + 0.38, tx_ + 0.12, ty_ - 0.36, tz_ + 0.62, P['gold'])

# Z4 Giant Hollow Fallen Mossy Cedar Log (12-seg real hollow interior!)
lx_, ly_, lz_ = HOLLOW_LOG
for k in range(12):
    a0, a1 = k * math.tau / 12, (k + 1) * math.tau / 12
    # Slightly flattened bottom resting cleanly on forest floor
    r_out, r_in = 1.25, 0.92
    y0o, z0o = math.cos(a0) * r_out, max(-0.1, math.sin(a0) * r_out + 0.85)
    y1o, z1o = math.cos(a1) * r_out, max(-0.1, math.sin(a1) * r_out + 0.85)
    y0i, z0i = math.cos(a0) * r_in, max(0.02, math.sin(a0) * r_in + 0.85)
    y1i, z1i = math.cos(a1) * r_in, max(0.02, math.sin(a1) * r_in + 0.85)
    p0, p1 = (lx_ - 2.6, ly_ + y0o, lz_ + z0o), (lx_ + 2.6, ly_ + y0o, lz_ + z0o)
    p2, p3 = (lx_ + 2.6, ly_ + y1o, lz_ + z1o), (lx_ - 2.6, ly_ + y1o, lz_ + z1o)
    lm.face([p0, p1, p2, p3], P['moss_cap'] if math.sin((a0 + a1) * 0.5) > 0.35 else P['bark'])
    lm.face([(lx_ - 2.6, ly_ + y0i, lz_ + z0i), (lx_ - 2.6, ly_ + y1i, lz_ + z1i), (lx_ + 2.6, ly_ + y1i, lz_ + z1i), (lx_ + 2.6, ly_ + y0i, lz_ + z0i)], P['timber'])

# Z5 Ancient Mossy Wolf Shrine — Open Carved Stone Gate (2 separated ashlar pillars + notched lintel beam + moss cap!)
wx_, wy_, wz_ = WOLF_SHRINE
for off in (-2.5, 2.5):
    sx_, sy_ = XY(30.0 + off, -0.8)
    lm.box(sx_ - 0.42, sy_ - 0.42, wz_ - 0.2, sx_ + 0.42, sy_ + 0.42, wz_ + 3.05, P['ashlar'])
    lm.box(sx_ - 0.50, sy_ - 0.50, wz_ + 2.95, sx_ + 0.50, sy_ + 0.50, wz_ + 3.20, P['ashlar_dk'])
    # Twin ceremonial stone lanterns flanking the shrine opening
    lx2, ly2 = XY(30.0 + off * 1.38, 1.4)
    lm.box(lx2 - 0.24, ly2 - 0.24, wz_, lx2 + 0.24, ly2 + 0.24, wz_ + 1.05, P['ashlar_dk'])
    lm.box(lx2 - 0.20, ly2 - 0.20, wz_ + 1.05, lx2 + 0.20, ly2 + 0.20, wz_ + 1.42, P['lamp_glow'])
    lm.box(lx2 - 0.34, ly2 - 0.34, wz_ + 1.42, lx2 + 0.34, ly2 + 0.34, wz_ + 1.65, P['ashlar'])
# True slim wedged stone lintel beam spanning cleanly between both pillars!
sl_l, sl_r = XY(26.8, -0.8), XY(33.2, -0.8)
lm.tube([(sl_l[0], sl_l[1], wz_ + 3.38), (sl_r[0], sl_r[1], wz_ + 3.38)], 0.38, P['ashlar'], n=6)
lm.tube([(sl_l[0], sl_l[1], wz_ + 3.72), (sl_r[0], sl_r[1], wz_ + 3.72)], 0.16, P['moss_cap'], n=5)

# Z6-F Ferry Pier Moored Wooden Boat + Pier Lantern!
bx_, by_, bz_ = FERRY_BOAT
lm.box(bx_ - 1.35, by_ - 0.65, bz_ + 0.08, bx_ + 1.35, by_ + 0.65, bz_ + 0.55, P['timber'])
lm.box(bx_ - 1.15, by_ - 0.48, bz_ + 0.28, bx_ + 1.15, by_ + 0.48, bz_ + 0.60, P['bark'])
flx, fly = XY(-10.0, 39.2)
lm.box(flx - 0.16, fly - 0.16, FERRY_Z, flx + 0.16, fly + 0.16, FERRY_Z + 1.25, P['timber'])
lm.box(flx - 0.22, fly - 0.22, FERRY_Z + 1.25, flx + 0.22, fly + 0.22, FERRY_Z + 1.62, P['lamp_glow'])

# Z6-E Carved Twin-Pillar Stone Mine Gate Arch flanking PORTAL_EAST (true open archway!)
mx_, my_, mz_ = MINE_ARCH
for off in (-2.2, 2.2):
    gx_, gy_ = XY(47.2, -12.0 + off)
    lm.box(gx_ - 0.46, gy_ - 0.46, mz_ - 0.2, gx_ + 0.46, gy_ + 0.46, mz_ + 3.25, P['ashlar'])
    lm.box(gx_ - 0.54, gy_ - 0.54, mz_ + 3.15, gx_ + 0.54, gy_ + 0.54, mz_ + 3.40, P['ashlar_dk'])
    lm.box(gx_ - 0.20, gy_ - 0.20, mz_ + 1.45, gx_ + 0.20, gy_ + 0.20, mz_ + 1.85, P['lamp_glow'])
gl0, gl1 = XY(47.2, -14.8), XY(47.2, -9.2)
lm.tube([(gl0[0], gl0[1], mz_ + 3.55), (gl1[0], gl1[1], mz_ + 3.55)], 0.40, P['ashlar_dk'], n=6)
lm.tube([(gl0[0], gl0[1], mz_ + 3.88), (gl1[0], gl1[1], mz_ + 3.88)], 0.20, P['moss_cap'], n=5)
lm.done()

def _set_emit(mat, strength):
    if not mat or not mat.node_tree:
        return
    for n in mat.node_tree.nodes:
        if n.type == 'EMISSION':
            n.inputs[1].default_value = strength
            return

def light(mood):
    pvlive.clear_lights()
    if mood == 'morning':
        _set_emit(P['win_lit'], 0.12)
        _set_emit(P['lamp_glow'], 0.65)
        _set_emit(P['fire_glow'], 1.85)
        world_gradient('#8ec4d8', '#d2edea', .62)
        sun('Morning_sun', (-.65, -.85, 1.05), '#fff0ca', 4.6, 1.2)
        sun('Bounce', (.85, -.45, .42), '#b8e8dc', .55, 60)
        point('Camp_fire', (fx_, fy_, fz_ + 0.9), '#ffb050', 22, .35)
    elif mood == 'sunset':
        _set_emit(P['win_lit'], 1.15)
        _set_emit(P['lamp_glow'], 1.85)
        _set_emit(P['fire_glow'], 2.65)
        world_gradient('#7c76b4', '#f2b894', .76)
        sun('Sunset_sun', (.85, -.42, .45), '#ffb268', 4.2, 1.5)
        sun('Bounce', (-.6, -.7, .52), '#9ea4dc', .58, 60)
        point('Camp_fire', (fx_, fy_, fz_ + 0.9), '#ff9c42', 42, .45)
        point('Shrine_glow', (wx_, wy_, wz_ + 2.0), '#ffd28a', 46, .50)
    else:
        _set_emit(P['win_lit'], 1.55)
        _set_emit(P['lamp_glow'], 2.85)
        _set_emit(P['fire_glow'], 3.25)
        world_gradient('#345096', '#243a74', .54)
        sun('Moon', (-.52, -.82, 1.20), '#a8c6ff', 1.42, 1.5)
        sun('Bounce', (.78, -.55, .36), '#5c7ac8', .38, 60)
        point('Camp_fire', (fx_, fy_, fz_ + 0.9), '#ff9a3e', 56, .45)
        point('Shrine_glow', (wx_, wy_, wz_ + 2.0), '#ffd28a', 68, .55)
        point('Ferry_glow', (flx, fly, FERRY_Z + 1.8), '#ffd088', 42, .40)
        point('Mine_glow', (mx_, my_, mz_ + 2.4), '#ffbe68', 58, .45)

GONE, CAST = ('Nothing_gone',), ('Nothing_cast',)
setup_cycles(W, H, A.spp, transparent=True, exposure=-.04)
if A.live:
    from pvjobs import run
    run(A, globals(), dict(
        gone=GONE, cast=CAST, afloat=(),
        solo={}, poses={}, houses=(),
        dark=.2,
    ))
if A.walk:
    from pvwalk import walkcheck
    pts = {
        'portal_west': tuple(PORTAL_WEST),
        'fork': P3(-12, 8, FOREST_FLOOR),
        'chest': tuple(CHEST_POS),
        'ferry': tuple(FERRY_LANDING),
        'portal_east': tuple(PORTAL_EAST),
        **{k: tuple(v) for k, v in ENEMIES.items()},
    }
    walkcheck(V, [tuple(SPAWN)], pts, (-38, -42, 38, 40), os.path.join(A.out, A.name + '_walk.json'), wet=('Water',), items=A.live or None)
