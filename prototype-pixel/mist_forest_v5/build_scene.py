"""Mist Forest v5 — Cohesive 2240x1260 sunlit cutaway diorama (Astra MIST_FOREST_V5_ASTRA.md!).

Key upgrades over v4:
- Single organic sculpted island wrapped cleanly in gleaming teal water (ZERO floating Tetris blocks, ZERO black voids!)
- Natural carved twin-tier waterfall with dark wet backing rock + thin flat foam arcs (ZERO black hole, ZERO snowballs!)
- Tapered tilted mossy fallen hollow log with dark interior, broken branches & roots (ZERO green sausage!)
- Cozy woodcutter cottage with stone foundation, timber beams, porch, fence, chimney & glowing lamp!
- Properly oriented stone mine gate arch (facing +b!) embedded straight into the eastern granite cliff face!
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

# Cohesive sunlit emerald-meadow & misty-cedar palette matching riverside_meadow_v2!
P['stream']    = water('mist_stream', '#146070', '#2aa0ad', '#7ad8d2', rough=.07, wave=.78, glossy=.28)
P['moss_sun']  = pn.grass('mf5_moss_sun', '#568d46', '#74b054', '#96ca66', s=0.40)
P['moss_mid']  = pn.grass('mf5_moss_mid', '#3e7246', '#569458', '#78b46e', s=0.42)
P['moss_shd']  = pn.grass('mf5_moss_shd', '#2e5942', '#427756', '#60986b', s=0.44)
P['earth_cut'] = flat('mf5_earth', '#6a523c', vary=.12)
P['cliff_dk']  = pn.rockmat('mf5_cliff_dk', '#3f4850', '#5a666f', '#7d8a91', s=0.60, strata=True)
P['cliff_ms']  = pn.rockmat('mf5_cliff_ms', '#4c5f55', '#6b8170', '#8fa38f', s=0.56, strata=True)
P['cliff_wet'] = pn.rockmat('mf5_cliff_wet', '#223840', '#314f58', '#486d74', s=0.58, strata=True)
P['ashlar']    = bricks('mf5_ashlar', '#7e8380', '#a4a89e', '#4c504e', w=0.46, h=0.24)
P['ashlar_dk'] = bricks('mf5_ashlar_dk', '#525a5d', '#6d7778', '#33393e', w=0.44, h=0.24)
P['deck']      = planks('mf5_deck', '#966e4a', '#785638', '#4b3322', .15, 1.3)
P['wet_deck']  = planks('mf5_wet_deck', '#6e523a', '#543e2c', '#36261a', .15, 1.3)
P['dirt']      = flat('mf5_dirt', '#9a805c', vary=.10)
P['stone_stp'] = flat('mf5_stone_stp', '#bebca8', vary=.09)
P['step_lt']   = flat('mf5_step_lt', '#c4c2b0', vary=.08)
P['shingle']   = rooftile('mf5_shingle', '#2b5848', '#3c7660', '#56987e', pitch=.20, row=.24)
P['timber']    = flat('mf5_timber', '#5c402c', vary=.09)
P['plank_w']   = planks('mf5_plank_w', '#b8946c', '#987652', '#684c34', .18, 1.4)
P['bark']      = flat('mf5_bark', '#5a3f2c', vary=.12)
P['bark_lt']   = flat('mf5_bark_lt', '#78563c', vary=.10)
P['bark_dk']   = flat('mf5_bark_dk', '#3a281d', vary=.10)
P['bark_in']   = flat('mf5_bark_in', '#261b14', vary=.08)
P['moss_cap']  = flat('mf5_moss_cap', '#4f864c', vary=.10)
P['mush_cap']  = flat('mf5_mush_cap', '#c44d38', vary=.08)
P['mush_dot']  = flat('mf5_mush_dot', '#f4ebd4', vary=.04)
P['mush_stem'] = flat('mf5_mush_stem', '#e4d6b8', vary=.06)
P['shelf_msh'] = flat('mf5_shelf_msh', '#c99352', vary=.08)
P['heartwood'] = flat('mf5_heartwood', '#9c7852', vary=.10)
P['win_lit']   = litglass('mf5_win_lit', '#c8782c', '#f5b24c', '#ffe8a4', s=2.2, scale=1.8, cam=1.0)
P['lamp_glow'] = litglass('mf5_lamp_glow', '#d98c32', '#ffc95e', '#fff2be', s=2.8, scale=1.6, cam=1.0)
P['fire_glow'] = litglass('mf5_fire_glow', '#dc5a20', '#ffa034', '#ffea98', s=3.4, scale=1.4, cam=1.0)
P['wf_foam']   = flat('mf5_wf_foam', '#d8f4f6', rough=.46, vary=.05)
P['iron']      = flat('mf5_iron', '#3e444e', rough=.52, metal=.76, vary=.05)
P['chest_wd']  = flat('mf5_chest_wd', '#7f512e', vary=.08)
P['gold']      = flat('mf5_gold', '#dfb246', rough=.30, metal=.86, vary=.04)
P['plaster']   = flat('mf5_plaster', '#e4dcc4', vary=.06)
P['dark_hole'] = flat('mf5_dark_hole', '#181416', vary=.02)
P['leaf']      = flat('mf5_leaf', '#3c6e46', vary=.08)
P['leaf_lt']   = flat('mf5_leaf_lt', '#609858', vary=.08)
P['leaf_dk']   = flat('mf5_leaf_dk', '#284c36', vary=.08)
P['blade']     = P['leaf_lt']
pn.flower_mats(P)

def jitter_poly_ab(ab_pts, amp=0.55, subdiv=1, seed=SEED):
    rs_ = np.random.RandomState(seed)
    pts = list(ab_pts)
    for _ in range(subdiv):
        nxt = []
        for i in range(len(pts)):
            p, q = pts[i], pts[(i + 1) % len(pts)]
            nxt.append(p)
            mx, my = (p[0] + q[0]) * 0.5, (p[1] + q[1]) * 0.5
            dx, dy = q[0] - p[0], q[1] - p[1]
            ln = math.hypot(dx, dy) + 1e-6
            off = float(rs_.uniform(-amp, amp))
            nxt.append((mx - dy / ln * off, my + dx / ln * off))
        pts = nxt
    return pts

def ab_slab(name, ab_pts, z_bot, z_top, top_m, side_m, rim_m=None, group='Ground'):
    xy = [XY(a, b) for a, b in ab_pts]
    # Thick natural cutaway slab: bedrock + optional moss lip + warm earth band!
    pn.land(name, xy, z_bot, z_top, top_m, side_m, group=group)
    if rim_m is not None:
        pn.land(name + '_Earth', xy, z_top - 0.42, z_top - 0.12, top_m, P['earth_cut'], group=group)
        pn.land(name + '_Rim', xy, z_top - 0.12, z_top + 0.005, top_m, rim_m, group=group)

def build_stairs_ab(b, a0, b0, a1, b1, z0, z1, steps, axis, mat_top, mat_side):
    rs_ = np.random.RandomState(SEED + int(a0 * 11 + b0 * 19))
    for i in range(steps):
        t0, t1 = i / steps, (i + 1) / steps
        zt = z0 + (z1 - z0) * t1
        zb = min(z0, z1) - 0.45
        jit = float(rs_.uniform(-0.08, 0.08))
        if axis == 'a':
            aa0, aa1 = a0 + (a1 - a0) * t0, a0 + (a1 - a0) * t1
            pts = [XY(aa0, b0 + jit), XY(aa1, b0 + jit), XY(aa1, b1 + jit), XY(aa0, b1 + jit)]
        else:
            bb0, bb1 = b0 + (b1 - b0) * t0, b0 + (b1 - b0) * t1
            pts = [XY(a0 + jit, bb0), XY(a1 + jit, bb0), XY(a1 + jit, bb1), XY(a0 + jit, bb1)]
        b.face([(p[0], p[1], zt) for p in pts], mat_top)
        for k in range(4):
            p, q = pts[k], pts[(k + 1) % 4]
            b.face([(p[0], p[1], zb), (q[0], q[1], zb), (q[0], q[1], zt), (p[0], p[1], zt)], mat_side)

# 1. Cohesive Cutaway Forest Island — wrapped smoothly by a broad ocean/river diamond!
# West Bank (Z1 + Z2 + Ferry edge)
WEST_AB = jitter_poly_ab([
    (-43.5, 5), (-40.5, -10), (-32, -21), (-19, -29), (-11.5, -30),
    (-11.5, -20), (-8.5, -10), (-7.8, 0), (-8.0, 10), (-6.2, 20),
    (-8.2, 28), (-13, 33), (-23, 30), (-35, 24), (-43, 15),
], amp=0.50, subdiv=1, seed=101)
ab_slab('WestIsland', WEST_AB, -3.2, FOREST_FLOOR, P['moss_sun'], P['cliff_dk'], P['moss_mid'])

# East Bank (Z4 Deep Cedar + Z5 Wolf Shrine + base of Z6-E Granite Mountain)
EAST_AB = jitter_poly_ab([
    (-2.8, -28), (9, -30), (23, -26), (36, -20), (43, -10), (45, 3),
    (41, 15), (32, 24), (20, 30), (7, 33.5), (-0.8, 32),
    (-0.8, 22), (-1.4, 14), (-3.8, 6), (-3.4, -2), (-2.6, -12), (-3.5, -20),
], amp=0.50, subdiv=1, seed=103)
ab_slab('EastIsland', EAST_AB, -3.2, CEDAR_LEDGE, P['moss_mid'], P['cliff_dk'], P['moss_shd'])

# Z3 Waterfall Viewing Terrace (seamlessly integrated into northwest cliff!)
Z3_AB = jitter_poly_ab([
    (-28, -22.5), (-20, -27.5), (-12.5, -23.5), (-12.0, -4.5),
    (-22.5, -4.0), (-27.0, -10.0),
], amp=0.35, subdiv=1, seed=107)
ab_slab('NorthTerrace', Z3_AB, -1.2, HIGH_CEDAR, P['moss_shd'], P['cliff_ms'], P['moss_mid'])

# Z6-E Sculpted Granite Mountain Massif (NO floating Tetris slabs — solid rock mountain integrated into east island!)
MTN_AB = jitter_poly_ab([
    (27.0, -23.5), (37.5, -21.5), (42.5, -13.0), (41.0, -8.5), (27.5, -8.5),
], amp=0.35, subdiv=1, seed=111)
ab_slab('MineMountainBase', MTN_AB, -1.0, MINE_GATE_Z, P['cliff_ms'], P['cliff_dk'])
# High craggy rock brow rising behind the mine portal so the arch sits EMBEDDED inside a sculpted mountain!
MTN_BACK = jitter_poly_ab([
    (26.5, -24.5), (38.5, -22.5), (43.0, -14.8), (27.5, -14.5),
], amp=0.45, subdiv=1, seed=113)
ab_slab('MineMountainTop', MTN_BACK, MINE_GATE_Z - 0.1, MINE_GATE_Z + 3.4, P['moss_shd'], P['cliff_dk'])
# Sculpted crags softening the corners & top shoulder of the mine mountain!
mc = MB('MineCrags', 'Ground')
m_rock = (P['cliff_dk'], P['cliff_ms'], P['cliff_dk'])
for aa, bb, z0_, z1_, r_, sd_ in (
    (27.8, -14.5, MINE_GATE_Z, MINE_GATE_Z + 4.3, 2.2, 401),
    (40.8, -14.6, MINE_GATE_Z, MINE_GATE_Z + 4.1, 2.4, 402),
    (34.0, -18.5, MINE_GATE_Z + 2.2, MINE_GATE_Z + 4.9, 3.6, 403),
    (29.8, -15.6, MINE_GATE_Z + 2.0, MINE_GATE_Z + 4.2, 2.5, 404),
    (38.2, -16.0, MINE_GATE_Z + 2.0, MINE_GATE_Z + 4.2, 2.6, 405),
    (27.2, -11.0, CEDAR_LEDGE, MINE_GATE_Z + 0.6, 1.8, 406),
    (41.4, -10.5, CEDAR_LEDGE, MINE_GATE_Z + 0.8, 1.9, 407),
):
    cx_, cy_ = XY(aa, bb)
    pn.crag(mc, m_rock, cx_, cy_, z0_, z1_, r_, sd_)
# Lush mossy vines hanging over the granite brow above the mine arch
pn.hang(mc, P, [P3(31.2, -14.2, MINE_GATE_Z + 3.6), P3(36.8, -14.2, MINE_GATE_Z + 3.5), P3(28.5, -13.5, MINE_GATE_Z + 2.8)], 2.2, seed=67, n=14, L=(0.7, 1.5), fl=('fl_white',), pf=.16, out=0.4)
mc.done()

# Broad gleaming teal stream & surrounding lake extended seamlessly past camera frustum (ZERO black top void!)
wb = MB('WaterSurface', 'Water')
W_AB = [(-110, -110), (110, -110), (110, 110), (-110, 110)]
wb.face([P3(a, b, WATER_Z) for a, b in W_AB], P['stream'])
wb.done()

# Soft sandy-pebble submerged shallow shelves around the island & river mouth
sh = MB('WaterShallows', 'Ground')
for aa, bb, rx, ry, sd in (
    (-10.0, -17.0, 4.2, 3.6, 201), (-5.0, 29.5, 5.2, 4.2, 202), (-18.0, 32.0, 4.5, 2.8, 203),
):
    cx_, cy_ = XY(aa, bb)
    sh.cyl(cx_, cy_, WATER_Z - 0.12, WATER_Z - 0.02, rx, P['cliff_wet'], n=10)
sh.done()

# 2. Natural Carved Twin-Tier Waterfall (NO black hole! NO snowball spheres!)
fc = MB('WaterfallGorge', 'Ground')
# Solid dark wet rock backing spanning the entire drop behind both curtains!
wf_l, wf_r = XY(-13.8, -24.5), XY(-6.2, -24.5)
wf_bl, wf_br = XY(-13.8, -21.0), XY(-6.2, -21.0)
fc.face([(wf_l[0], wf_l[1], WATER_Z - 0.3), (wf_r[0], wf_r[1], WATER_Z - 0.3),
         (wf_r[0], wf_r[1], FALL_TOP + 0.8), (wf_l[0], wf_l[1], FALL_TOP + 0.8)], P['cliff_wet'])
# Sculpted mossy cliff crags flanking waterfall seamlessly
w_rock = (P['cliff_dk'], P['cliff_ms'], P['cliff_wet'])
for aa, bb, z0_, z1_, r_, sd_ in (
    (-14.0, -24.0, WATER_Z, 5.6, 2.5, 301), (-5.8, -23.5, WATER_Z, 5.5, 2.6, 302),
    (-10.0, -26.5, 2.0, 6.2, 3.8, 303), (-14.5, -20.0, WATER_Z, 3.0, 1.9, 304),
    (-5.2, -19.5, WATER_Z, 2.8, 1.9, 305), (-10.0, -22.2, WATER_Z, FALL_POOL_1 + 0.1, 2.6, 306),
):
    cx_, cy_ = XY(aa, bb)
    pn.crag(fc, w_rock, cx_, cy_, z0_, z1_, r_, sd_)
# Thin flat white-aqua foam arcs floating smoothly on water surface (0.04m thick!)
for aa, bb, rx, zf in (
    (-10.0, -19.2, 2.4, WATER_Z + 0.04), (-9.2, -17.6, 1.7, WATER_Z + 0.03),
    (-11.2, -17.8, 1.4, WATER_Z + 0.03), (-10.0, -21.8, 1.8, FALL_POOL_1 + 0.04),
):
    cx_, cy_ = XY(aa, bb)
    fc.cyl(cx_, cy_, zf - 0.025, zf + 0.025, rx, P['wf_foam'], n=10)
# Lush hanging vines draping the wet cliff shoulders
vine_pts = [P3(-13.2, -21.5, 4.1), P3(-13.0, -18.5, 2.5), P3(-6.6, -21.0, 4.0), P3(-6.8, -18.0, 2.4)]
pn.hang(fc, P, vine_pts, 2.6, seed=55, n=16, L=(0.8, 1.9), fl=('fl_white', 'fl_pink'), pf=.26, out=0.4)
fc.done()

# Twin overlapping waterfall veils (overlap +0.15m vertically, foam=0 -> silky painted water with flat foam arcs!)
pn.waterfall('MF5_Fall_1', XY(-11.2, -22.6), XY(-8.8, -22.6), FALL_TOP + 0.15, FALL_POOL_1 - 0.15, XY(0, 1), n=22, seed=31, veils=2, foam=0)
pn.waterfall('MF5_Fall_2', XY(-11.6, -20.2), XY(-8.4, -20.2), FALL_POOL_1 + 0.15, WATER_Z - 0.15, XY(0, 1), n=24, seed=43, veils=2, foam=0)

# 3. Grounded Stone Stairs, Curved Individual-Plank Bridge & Ferry Pier!
st = MB('StairsAndBridges', 'Ground')
# Z2 -> Z3 mossy stone stairs (climb north into waterfall terrace: b=0.0 -> -4.5)
build_stairs_ab(st, -22.0, 0.0, -17.5, -4.5, FOREST_FLOOR, HIGH_CEDAR, 5, 'b', P['step_lt'], P['ashlar'])
# Z5 -> Z6-E carved stone stairs climbing STRAIGHT up the granite massif toward the Mine Gate!
build_stairs_ab(st, 31.6, 0.5, 36.4, -8.8, CEDAR_LEDGE, MINE_GATE_Z, 10, 'b', P['step_lt'], P['ashlar_dk'])
# Z2 -> Z6-F wide wooden pier steps descending south to Ferry Landing
build_stairs_ab(st, -9.8, 24.5, -5.2, 27.6, FOREST_FLOOR, FERRY_Z, 3, 'b', P['wet_deck'], P['timber'])

# Ferry Landing Wooden Pier + Mooring Posts + Lantern!
fp0, fp1 = XY(-10.5, 27.2), XY(-4.0, 31.2)
st.box(min(fp0[0], fp1[0]), min(fp0[1], fp1[1]), WATER_Z - 0.6, max(fp0[0], fp1[0]), max(fp0[1], fp1[1]), FERRY_Z, P['wet_deck'])
for pa, pb in ((-10.2, 27.6), (-4.4, 27.6), (-10.2, 30.8), (-4.4, 30.8)):
    px_, py_ = XY(pa, pb)
    st.box(px_ - 0.14, py_ - 0.14, WATER_Z - 0.5, px_ + 0.14, py_ + 0.14, FERRY_Z + 0.72, P['bark'])
# Warm ferry lantern post
flx, fly = XY(-4.6, 28.0)
st.box(flx - 0.12, fly - 0.12, FERRY_Z, flx + 0.12, fly + 0.12, FERRY_Z + 1.35, P['timber'])
st.box(flx - 0.18, fly - 0.18, FERRY_Z + 1.35, flx + 0.18, fly + 0.18, FERRY_Z + 1.68, P['lamp_glow'])

# Z2 Curved Individual-Plank Wooden Arch Bridge (17 planks + twin rope handrails!)
for i in range(17):
    a0 = -9.0 + 6.4 * (i / 17.0)
    a1 = -9.0 + 6.4 * ((i + 1) / 17.0)
    zm = bridge_z(0.5 * (a0 + a1))
    pts = [XY(a0 - 0.08, 4.4), XY(a1 + 0.08, 4.4), XY(a1 + 0.08, 7.6), XY(a0 - 0.08, 7.6)]
    st.face([(p[0], p[1], zm) for p in pts], P['deck'])
    st.face([(pts[0][0], pts[0][1], zm - 0.16), (pts[1][0], pts[1][1], zm - 0.16), (pts[1][0], pts[1][1], zm), (pts[0][0], pts[0][1], zm)], P['timber'])
    st.face([(pts[3][0], pts[3][1], zm - 0.16), (pts[2][0], pts[2][1], zm - 0.16), (pts[2][0], pts[2][1], zm), (pts[3][0], pts[3][1], zm)], P['timber'])
for b_side in (4.35, 7.65):
    pts_rail = [P3(-9.0 + 6.4 * (k / 8.0), b_side, bridge_z(-9.0 + 6.4 * (k / 8.0)) + 0.62) for k in range(9)]
    st.tube(pts_rail, 0.045, P['timber'], n=6)
    for k in (0, 2, 4, 6, 8):
        aa = -9.0 + 6.4 * (k / 8.0)
        zz = bridge_z(aa)
        px_, py_ = XY(aa, b_side)
        st.box(px_ - 0.08, py_ - 0.08, zz - 0.85, px_ + 0.08, py_ + 0.08, zz + 0.72, P['bark'])
st.done()

# 4. Warm Organic Stepping-Stone Dirt Trails — STRICT global overlap rejection (ZERO coplanar black blotches!)
placed_dirt = []
placed_stones = []
def _can_place(lst, x, y, r, pad=0.06):
    for ox, oy, or_ in lst:
        if math.hypot(x - ox, y - oy) < r + or_ + pad:
            return False
    return True

def scatter_trail(b, curve, z_fn, step=0.78, seed=7):
    rs_ = np.random.RandomState(seed)
    for i, pt in enumerate(pn.resample(curve, step)):
        px_, py_ = pt[0], pt[1]
        aa, bb = ab_of(px_, py_)
        if -9.0 < aa < -2.4 and 4.0 < bb < 8.0:
            continue
        if 31.2 < aa < 36.8 and -9.0 < bb < 0.8:
            continue
        z_ = z_fn(aa, bb)
        # Non-overlapping flat warm soil patches (z + 0.015)
        if i % 2 == 0:
            dx_ = px_ + float(rs_.uniform(-0.18, 0.18))
            dy_ = py_ + float(rs_.uniform(-0.18, 0.18))
            rd_ = float(rs_.uniform(0.30, 0.48))
            if _can_place(placed_dirt, dx_, dy_, rd_, pad=0.08):
                placed_dirt.append((dx_, dy_, rd_))
                b.cyl(dx_, dy_, z_ - 0.02, z_ + 0.016, rd_, P['dirt'], n=8)
        # Non-overlapping flat natural stepping stones cleanly above soil (z + 0.055)
        if rs_.rand() < 0.85:
            for _ in range(int(rs_.randint(1, 3))):
                for _try in range(6):
                    sx_ = px_ + float(rs_.uniform(-0.58, 0.58))
                    sy_ = py_ + float(rs_.uniform(-0.58, 0.58))
                    rs_r = float(rs_.uniform(0.16, 0.30))
                    if _can_place(placed_stones, sx_, sy_, rs_r, pad=0.09):
                        placed_stones.append((sx_, sy_, rs_r))
                        b.cyl(sx_, sy_, z_ - 0.01, z_ + 0.055, rs_r, P['stone_stp'], n=7)
                        break

tr = MB('ForestTrails', 'Ground')
# Single curated fork hub stones BEFORE branch scatters so paths meet cleanly without overlap
for fa, fb, fr in [(-17.0, 7.0, 0.34), (-16.1, 6.2, 0.24), (-18.0, 7.6, 0.26), (-17.2, 8.2, 0.22), (-15.8, 7.5, 0.22)]:
    fx_, fy_ = XY(fa, fb)
    placed_stones.append((fx_, fy_, fr))
    tr.cyl(fx_, fy_, FOREST_FLOOR - 0.01, FOREST_FLOOR + 0.055, fr, P['stone_stp'], n=7)
scatter_trail(tr, pn.catmull(ROAD_WEST, n=12), lambda a, b: FOREST_FLOOR, seed=11)
scatter_trail(tr, pn.catmull(ROAD_NORTH, n=12), lambda a, b: HIGH_CEDAR if b < -4.0 else FOREST_FLOOR, seed=19)
scatter_trail(tr, pn.catmull(ROAD_MAIN, n=14), lambda a, b: CEDAR_LEDGE if a > -3.0 else FOREST_FLOOR, seed=23)
scatter_trail(tr, pn.catmull(ROAD_FERRY, n=12), lambda a, b: FERRY_Z if b > 27.0 else FOREST_FLOOR, seed=29)
tr.done()

# 5. Handcrafted Story Landmarks!
lm = MB('Landmarks', 'Ground')

# Z1 Cozy Woodcutter Cottage (stone foundation + timber beams + porch + fence + chimney + glowing window!)
hx, hy, hz = CAMP_HUT
# Stone foundation (0.35m)
lm.box(hx - 2.35, hy - 1.9, hz - 0.25, hx + 2.35, hy + 1.85, hz + 0.35, P['ashlar'])
# Timber-framed warm plaster cottage
lm.box(hx - 2.15, hy - 1.7, hz + 0.35, hx + 2.15, hy + 1.65, hz + 2.25, P['plaster'])
for cx_ in (hx - 2.15, hx + 2.15):
    for cy_ in (hy - 1.7, hy + 1.65):
        lm.box(cx_ - 0.13, cy_ - 0.13, hz + 0.3, cx_ + 0.13, cy_ + 0.13, hz + 2.35, P['timber'])
# Deep emerald pitched shingle roof + overhanging eaves
lm.face([(hx - 2.65, hy - 2.25, hz + 2.18), (hx + 2.65, hy - 2.25, hz + 2.18), (hx + 2.65, hy, hz + 3.85), (hx - 2.65, hy, hz + 3.85)], P['shingle'])
lm.face([(hx - 2.65, hy, hz + 3.85), (hx + 2.65, hy, hz + 3.85), (hx + 2.65, hy + 2.20, hz + 2.18), (hx - 2.65, hy + 2.20, hz + 2.18)], P['shingle'])
lm.face([(hx - 2.15, hy - 1.7, hz + 2.25), (hx - 2.15, hy + 1.65, hz + 2.25), (hx - 2.15, hy, hz + 3.78)], P['plaster'])
lm.face([(hx + 2.15, hy + 1.65, hz + 2.25), (hx + 2.15, hy - 1.7, hz + 2.25), (hx + 2.15, hy, hz + 3.78)], P['plaster'])
# Cozy front wooden porch deck + posts + glowing windows & timber beams on BOTH visible walls!
lm.box(hx - 1.8, hy + 1.65, hz - 0.1, hx + 1.8, hy + 2.85, hz + 0.30, P['deck'])
lm.box(hx - 0.55, hy + 1.62, hz + 0.90, hx + 0.45, hy + 1.72, hz + 1.65, P['win_lit'])
lm.box(hx + 0.85, hy + 1.62, hz + 0.30, hx + 1.55, hy + 1.72, hz + 1.80, P['timber'])
# Camera-facing east gable wall (+x) detail: cozy warm window, timber framing & dark door trim!
lm.box(hx + 2.12, hy - 0.52, hz + 0.88, hx + 2.22, hy + 0.48, hz + 1.68, P['timber'])
lm.box(hx + 2.15, hy - 0.40, hz + 0.98, hx + 2.24, hy + 0.36, hz + 1.56, P['win_lit'])
lm.box(hx + 2.12, hy - 1.72, hz + 1.25, hx + 2.21, hy + 1.68, hz + 1.40, P['timber'])
lm.box(hx + 2.12, hy - 1.72, hz + 2.12, hx + 2.21, hy + 1.68, hz + 2.28, P['timber'])
lm.box(hx - 1.45, hy - 0.95, hz + 2.2, hx - 0.72, hy - 0.25, hz + 4.55, P['ashlar'])
# Short cozy split-rail wooden fence beside the cottage yard
for p0, p1 in ((P3(-37.0, 9.0, 0), P3(-33.0, 9.2, 0)), (P3(-28.0, 6.2, 0), P3(-25.2, 4.0, 0))):
    for t_ in (0.0, 0.5, 1.0):
        px_ = p0[0] + (p1[0] - p0[0]) * t_; py_ = p0[1] + (p1[1] - p0[1]) * t_
        lm.box(px_ - 0.08, py_ - 0.08, 0.0, px_ + 0.08, py_ + 0.08, 0.82, P['bark'])
    lm.tube([(p0[0], p0[1], 0.36), (p1[0], p1[1], 0.36)], 0.05, P['timber'], n=5)
    lm.tube([(p0[0], p0[1], 0.68), (p1[0], p1[1], 0.68)], 0.05, P['timber'], n=5)
# Campfire ring
fx_, fy_, fz_ = CAMP_FIRE
for k in range(8):
    ang = k * math.tau / 8
    lm.cyl(fx_ + math.cos(ang) * 0.58, fy_ + math.sin(ang) * 0.58, fz_, fz_ + 0.24, 0.16, P['ashlar_dk'], n=6)
lm.cyl(fx_, fy_, fz_ + 0.06, fz_ + 0.44, 0.26, P['fire_glow'], n=7)

# Z3 Hidden Treasure Chest is rendered dynamically at runtime (animated closed/open sprite + loot!) — NOT baked as a box!

# Z4 Storybook Fallen Mossy Hollow Log (S-curved fluted bark trunk, recessed hollow rim, billowing moss cushions, roots, ferns & mushrooms!)
lx_, ly_, lz_ = HOLLOW_LOG
ang_l = math.radians(20.0)
ca_, sa_ = math.cos(ang_l), math.sin(ang_l)
def lpt(u, v, z):
    # Gentle natural S-bend + root flare height curve so it nestles into the mossy soil
    bend = 0.24 * math.sin(u * 0.72 + 0.3)
    return (lx_ + u * ca_ - (v + bend) * sa_, ly_ + u * sa_ + (v + bend) * ca_, lz_ + z)

segs, rads = 12, 16
def log_r(t, a, jagged=False):
    # Flared cedar root buttress at t=0 -> tapering gently toward broken mouth at t=1
    base = 0.66 - 0.24 * t + 0.28 * ((1.0 - t) ** 3.2)
    ridge = 0.042 * math.sin(a * 7.0 + t * 5.0) + 0.025 * math.cos(a * 11.0 - t * 3.0)
    if jagged:
        return base + ridge + 0.03 * math.sin(a * 5.0)
    return base + ridge

# Outer fluted cedar bark shell (slightly sunken into soil so zero floating seam!)
for s_i in range(segs):
    t0, t1 = s_i / segs, (s_i + 1) / segs
    u0, u1 = -2.25 + 4.45 * t0, -2.25 + 4.45 * t1
    for k in range(rads):
        a0, a1 = k * math.tau / rads, (k + 1) * math.tau / rads
        r00, r10 = log_r(t0, a0), log_r(t0, a1)
        r01, r11 = log_r(t1, a0), log_r(t1, a1)
        # Jagged snapped rim at hollow end (u1)
        j0 = 0.14 * math.sin(a0 * 4.0 + 0.5) if s_i == segs - 1 else 0.0
        j1 = 0.14 * math.sin(a1 * 4.0 + 0.5) if s_i == segs - 1 else 0.0
        zc0 = 0.34 - 0.08 * t0
        zc1 = 0.34 - 0.08 * t1
        p00 = lpt(u0, math.cos(a0) * r00, max(-0.22, math.sin(a0) * r00 + zc0))
        p10 = lpt(u0, math.cos(a1) * r10, max(-0.22, math.sin(a1) * r10 + zc0))
        p11 = lpt(u1 + j1, math.cos(a1) * r11, max(-0.22, math.sin(a1) * r11 + zc1))
        p01 = lpt(u1 + j0, math.cos(a0) * r01, max(-0.22, math.sin(a0) * r01 + zc1))
        # Natural vertical shading: brighter bark on sunlit flank, deep dark bark underneath/in crevices
        ang_mid = (a0 + a1) * 0.5
        if math.sin(ang_mid) < -0.15:
            bm = P['bark_dk']
        elif (k + s_i) % 3 == 0 and math.cos(ang_mid) < 0.35:
            bm = P['bark_lt']
        else:
            bm = P['bark']
        lm.face([p00, p01, p11, p10], bm, smooth=True)

# Thick splintered heartwood rim + recessed hollow tunnel (NO flat black sticker!)
t_end = 1.0
u_end = 2.20
zc_end = 0.26
inner_pts, outer_pts, deep_pts = [], [], []
for k in range(rads):
    a = k * math.tau / rads
    ro = log_r(t_end, a)
    ri = ro * 0.66
    ju = 0.14 * math.sin(a * 4.0 + 0.5)
    outer_pts.append(lpt(u_end + ju, math.cos(a) * ro, max(-0.18, math.sin(a) * ro + zc_end)))
    inner_pts.append(lpt(u_end + ju * 0.7 - 0.04, math.cos(a) * ri, max(-0.14, math.sin(a) * ri + zc_end)))
    deep_pts.append(lpt(u_end - 0.85, math.cos(a) * ri * 0.84, max(-0.10, math.sin(a) * ri * 0.84 + zc_end)))
for k in range(rads):
    k2 = (k + 1) % rads
    lm.face([outer_pts[k], outer_pts[k2], inner_pts[k2], inner_pts[k]], P['heartwood'])
    lm.face([inner_pts[k], inner_pts[k2], deep_pts[k2], deep_pts[k]], P['bark_in'])
lm.face(deep_pts, P['dark_hole'])

# Closed gnarled root stump base at t=0
root_cap = [lpt(-2.25, math.cos(k*math.tau/rads)*log_r(0, k*math.tau/rads)*0.95, max(-0.22, math.sin(k*math.tau/rads)*log_r(0, k*math.tau/rads)+0.34)) for k in range(rads)]
lm.face(root_cap, P['bark_dk'])

# Billowing organic moss cushions draped gracefully across the crest & cascading down sides (NO flat green rectangles!)
moss_puffs = [
    (-1.75,  0.08, 0.90, 0.56, 0.30, 'moss_sun'),
    (-1.20, -0.18, 0.86, 0.48, 0.25, 'moss_mid'),
    (-0.78,  0.14, 0.84, 0.52, 0.24, 'moss_sun'),
    (-0.22, -0.10, 0.78, 0.46, 0.22, 'moss_cap'),
    ( 0.32,  0.16, 0.73, 0.44, 0.21, 'moss_mid'),
    ( 0.84, -0.14, 0.67, 0.40, 0.19, 'moss_sun'),
    ( 1.38,  0.08, 0.62, 0.38, 0.18, 'moss_cap'),
    ( 1.76, -0.10, 0.56, 0.30, 0.15, 'moss_mid'),
    # Overhanging moss lips on sunlit north flank
    (-1.42,  0.48, 0.56, 0.26, 0.20, 'moss_mid'),
    (-0.52,  0.46, 0.50, 0.24, 0.18, 'moss_cap'),
    ( 0.58,  0.42, 0.46, 0.22, 0.16, 'moss_mid'),
    (-1.98,  0.34, 0.62, 0.34, 0.22, 'moss_shd'),
]
for mu, mv, mz, mr, mh, mk in moss_puffs:
    lm.ball(lpt(mu, mv, mz), mr, P[mk], n=10, sz=(mr, mr, mh))

# Gnarled spreading roots gripping the forest floor & curved broken stub branches
root_paths = [
    [lpt(-1.95, -0.45, 0.38), lpt(-2.55, -0.82, 0.14), lpt(-3.08, -1.16, -0.08)],
    [lpt(-2.05,  0.22, 0.52), lpt(-2.72,  0.60, 0.20), lpt(-3.24,  0.96, -0.08)],
    [lpt(-2.12, -0.05, 0.22), lpt(-2.85, -0.14, 0.02), lpt(-3.36, -0.26, -0.10)],
    [lpt(-1.82,  0.54, 0.32), lpt(-2.18,  1.05, 0.08), lpt(-2.45,  1.38, -0.08)],
    [lpt(-1.72, -0.62, 0.28), lpt(-2.02, -1.12, 0.06), lpt(-2.30, -1.42, -0.08)],
]
for rp in root_paths:
    lm.tube(rp, 0.17, P['bark_dk'], n=7, smooth=True, taper=0.42)
# Natural curved broken fork branch + side knot stub (tapered, never straight dowels!)
lm.tube([lpt(-0.55, 0.34, 0.68), lpt(-0.22, 0.72, 1.02), lpt(0.08, 0.94, 1.24)], 0.13, P['bark'], n=7, smooth=True, taper=0.46)
lm.tube([lpt(-0.22, 0.72, 1.02), lpt(-0.52, 0.96, 1.28)], 0.08, P['bark_lt'], n=6, smooth=True, taper=0.45)
lm.tube([lpt(0.95, -0.34, 0.48), lpt(1.26, -0.78, 0.72), lpt(1.52, -0.96, 0.86)], 0.09, P['bark_dk'], n=6, smooth=True, taper=0.42)

# Storybook Shelf Mushrooms sprouting along the shaded side + Red-cap Toadstools on the floor!
for su, sv, sz, sr in ((-0.95, -0.58, 0.42, 0.18), (-0.72, -0.62, 0.31, 0.14), (0.48, -0.52, 0.36, 0.16), (0.68, -0.49, 0.24, 0.12), (-1.52, -0.68, 0.48, 0.15)):
    lm.ball(lpt(su, sv, sz), sr, P['shelf_msh'], n=8, sz=(sr, sr, sr * 0.34))
for tu, tv, th, tr in ((-1.45, -1.08, 0.26, 0.18), (-1.18, -1.24, 0.19, 0.13), (1.72, -0.82, 0.24, 0.16), (2.02, -0.66, 0.16, 0.11), (-2.38, 0.46, 0.22, 0.15)):
    tp = lpt(tu, tv, 0.0)
    lm.cyl(tp[0], tp[1], tp[2] - 0.04, tp[2] + th, tr * 0.30, P['mush_stem'], r1=tr * 0.24, n=6)
    lm.ball((tp[0], tp[1], tp[2] + th + 0.01), tr, P['mush_cap'], n=9, sz=(tr, tr, tr * 0.58))
    lm.ball((tp[0] + tr * 0.35, tp[1] - tr * 0.15, tp[2] + th + tr * 0.36), tr * 0.18, P['mush_dot'], n=6, sz=(tr * 0.18, tr * 0.18, tr * 0.12))

# Lush leafy fern clusters & mossy companion boulders nestled at both ends of the log
for fu, fv, fs in ((-2.45, -0.58, 1.0), (-2.12, 0.88, 0.92), (1.92, 0.72, 0.86), (0.12, 0.88, 0.76), (1.65, -1.05, 0.70)):
    fp = lpt(fu, fv, 0.0)
    for k in range(5):
        fa = ang_l + k * math.tau / 5.0 + 0.3
        lm.tube([
            (fp[0], fp[1], fp[2] - 0.02),
            (fp[0] + math.cos(fa) * 0.34 * fs, fp[1] + math.sin(fa) * 0.34 * fs, fp[2] + 0.36 * fs),
            (fp[0] + math.cos(fa) * 0.68 * fs, fp[1] + math.sin(fa) * 0.68 * fs, fp[2] + 0.20 * fs),
        ], 0.095 * fs, P['leaf_lt'] if k % 2 == 0 else P['leaf'], n=4, smooth=False, taper=0.22)
lm.ball(lpt(-1.92, -0.96, 0.14), 0.34, P['cliff_ms'], n=8, sz=(0.34, 0.34, 0.20))
lm.ball(lpt(-1.92, -0.94, 0.28), 0.26, P['moss_sun'], n=7, sz=(0.26, 0.26, 0.10))
lm.ball(lpt(2.38, 0.36, 0.12), 0.26, P['cliff_dk'], n=7, sz=(0.26, 0.26, 0.15))

# Z5 Ancient Wolf Shrine (broken asymmetric mossy stone circle + twin glowing lanterns + open 120° south entrance!)
wx_, wy_, wz_ = WOLF_SHRINE
# Weathered broken cobblestone plaza disc
lm.cyl(wx_, wy_, wz_ - 0.04, wz_ + 0.04, 3.2, P['stone_stp'], n=12)
# Asymmetric standing stone arch pillars (one tall intact, one weathered shorter!)
for da, ph in ((-2.3, 2.95), (2.3, 2.45)):
    sx_, sy_ = XY(26.0 + da, 2.6)
    lm.box(sx_ - 0.40, sy_ - 0.40, wz_ - 0.1, sx_ + 0.40, sy_ + 0.40, wz_ + ph, P['ashlar'])
    lm.box(sx_ - 0.48, sy_ - 0.48, wz_ + ph - 0.1, sx_ + 0.48, sy_ + 0.48, wz_ + ph + 0.18, P['ashlar_dk'])
# Lintel beam resting cleanly on intact left pillar & canted onto right
sl0, sl1 = XY(23.2, 2.6), XY(28.8, 2.6)
lm.tube([(sl0[0], sl0[1], wz_ + 3.16), (sl1[0], sl1[1], wz_ + 2.68)], 0.34, P['ashlar'], n=6)
lm.tube([(sl0[0], sl0[1], wz_ + 3.44), (sl1[0], sl1[1], wz_ + 2.96)], 0.14, P['moss_cap'], n=5)
# Twin stone lanterns flanking the open front
for da in (-3.2, 3.2):
    lx2, ly2 = XY(26.0 + da, 5.4)
    lm.box(lx2 - 0.22, ly2 - 0.22, wz_, lx2 + 0.22, ly2 + 0.22, wz_ + 1.0, P['ashlar_dk'])
    lm.box(lx2 - 0.18, ly2 - 0.18, wz_ + 1.0, lx2 + 0.18, ly2 + 0.18, wz_ + 1.38, P['lamp_glow'])
    lm.box(lx2 - 0.32, ly2 - 0.32, wz_ + 1.38, lx2 + 0.32, ly2 + 0.32, wz_ + 1.60, P['ashlar'])

# Z6-E PROPERLY ORIENTED Stone Mine Gate Arch — facing +b, embedded into MineMountainTop!
# Pillars lie at identical b=-13.0, arch spans along a ∈ [34-1.85, 34+1.85] -> ZERO sideways rotation!
mx_, my_, mz_ = MINE_GATE
for da in (-1.85, 1.85):
    gx_, gy_ = XY(34.0 + da, -13.0)
    lm.box(gx_ - 0.46, gy_ - 0.46, mz_ - 0.2, gx_ + 0.46, gy_ + 0.46, mz_ + 3.25, P['ashlar'])
    lm.box(gx_ - 0.54, gy_ - 0.54, mz_ + 3.10, gx_ + 0.54, gy_ + 0.54, mz_ + 3.38, P['ashlar_dk'])
    # Iron bracket + glowing warm lantern flanking portal mouth
    lx3, ly3 = XY(34.0 + da * 1.18, -11.9)
    lm.box(lx3 - 0.16, ly3 - 0.16, mz_ + 1.48, lx3 + 0.16, ly3 + 0.16, mz_ + 1.86, P['lamp_glow'])
# 11-stone voussoir arch spanning a-z plane cleanly!
for k in range(11):
    ang = math.pi * (k / 10.0)
    aa = 34.0 - math.cos(ang) * 1.85
    zz = mz_ + 2.85 + math.sin(ang) * 1.15
    vx_, vy_ = XY(aa, -13.0)
    lm.box(vx_ - 0.28, vy_ - 0.28, zz - 0.24, vx_ + 0.28, vy_ + 0.24, zz + 0.24, P['ashlar'] if k % 2 == 0 else P['ashlar_dk'])
# Heavy timber cross-beam + dark recessed mine interior wall + faint warm lantern deep inside
gl0, gl1 = XY(34.0 - 2.35, -13.0), XY(34.0 + 2.35, -13.0)
lm.tube([(gl0[0], gl0[1], mz_ + 3.35), (gl1[0], gl1[1], mz_ + 3.35)], 0.22, P['timber'], n=6)
mh0, mh1 = XY(34.0 - 1.38, -14.1), XY(34.0 + 1.38, -14.1)
lm.face([(mh0[0], mh0[1], mz_), (mh1[0], mh1[1], mz_), (mh1[0], mh1[1], mz_ + 3.15), (mh0[0], mh0[1], mz_ + 3.15)], P['dark_hole'])

# Z6-F Moored wooden rowboat at Ferry Pier
bx_, by_, bz_ = FERRY_BOAT
lm.box(bx_ - 1.35, by_ - 0.65, bz_ + 0.08, bx_ + 1.35, by_ + 0.65, bz_ + 0.52, P['timber'])
lm.box(bx_ - 1.12, by_ - 0.45, bz_ + 0.26, bx_ + 1.12, by_ + 0.45, bz_ + 0.58, P['bark'])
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
        _set_emit(P['win_lit'], 0.14)
        _set_emit(P['lamp_glow'], 0.65)
        _set_emit(P['fire_glow'], 1.90)
        world_gradient('#92cde0', '#d8f2ee', .64)
        sun('Morning_sun', (-.62, -.85, 1.05), '#fff2cd', 4.8, 1.2)
        sun('Bounce', (.85, -.42, .44), '#bcebd8', .60, 60)
        point('Camp_fire', (fx_, fy_, fz_ + 0.9), '#ffb050', 26, .35)
    elif mood == 'sunset':
        _set_emit(P['win_lit'], 1.20)
        _set_emit(P['lamp_glow'], 1.95)
        _set_emit(P['fire_glow'], 2.75)
        world_gradient('#8278b8', '#f5bc94', .78)
        sun('Sunset_sun', (.85, -.42, .45), '#ffb268', 4.4, 1.5)
        sun('Bounce', (-.6, -.7, .52), '#a2a6de', .60, 60)
        point('Camp_fire', (fx_, fy_, fz_ + 0.9), '#ff9c42', 44, .45)
        point('Shrine_glow', (wx_, wy_, wz_ + 2.0), '#ffd28a', 48, .50)
    else:
        _set_emit(P['win_lit'], 1.65)
        _set_emit(P['lamp_glow'], 2.95)
        _set_emit(P['fire_glow'], 3.35)
        world_gradient('#34529a', '#243c78', .56)
        sun('Moon', (-.52, -.82, 1.20), '#a8c6ff', 1.48, 1.5)
        sun('Bounce', (.78, -.55, .36), '#5c7ac8', .40, 60)
        point('Camp_fire', (fx_, fy_, fz_ + 0.9), '#ff9a3e', 58, .45)
        point('Shrine_glow', (wx_, wy_, wz_ + 2.0), '#ffd28a', 72, .55)
        point('Ferry_glow', (flx, fly, FERRY_Z + 1.8), '#ffd088', 44, .40)
        point('Mine_glow', (mx_, my_, mz_ + 2.4), '#ffbe68', 62, .45)

GONE, CAST = ('Nothing_gone',), ('Nothing_cast',)
setup_cycles(W, H, A.spp, transparent=True, exposure=-.02)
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
        'fork': tuple(FORK),
        'chest': tuple(CHEST_POS),
        'ferry': tuple(FERRY_LANDING),
        'portal_east': tuple(PORTAL_EAST),
        **{k: tuple(v) for k, v in ENEMIES.items()},
    }
    walkcheck(V, [tuple(SPAWN)], pts, BOUNDS, os.path.join(A.out, A.name + '_walk.json'), wet=('Water',), items=A.live or None)
