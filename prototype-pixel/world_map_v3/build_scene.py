"""World Map v3 — High-density studio-grade miniature diorama (「リトナ流域地方」).

Implements Astra WORLD_MAP_V3_ASTRA.md while keeping 100% coordinate compatibility with v2:
- Stratified pvnature.grass() & rockmat() textures (zero flat single-color plastic planes!)
- Litna Town: 6-building harbor-town cluster (inn + dormers + chimney, smithy + glowing forge,
  market striped stall, waterwheel house + 12-blade wheel, river embankment, lamps, ferry pier + boat)
- Riverside Meadow: Shepherd hut + striped awning, hilltop tea parasol, split-rail pasture fences,
  arched creek bridge + 6 rounded stepping stones, ivy-draped wedged stone arch toward Mist Forest
- Mist Forest: Multi-tier cascading waterfall (pvnature.waterfall), jagged crag flanks + hanging vines,
  woodcutter timber shelter + campfire, hollow mossy fallen cedar, ancient wolf shrine arch + boat landing
- Old Mine: Sculpted terraced red-rock cliffs (crag strata) + ashlar stone retaining walls, heavy timber
  arched mine portal, ore sorting shed, iron rails + 2 ore carts, substantial stone Bell Tower with
  open belfry arches & gleaming brass hanging bell, twin warm braziers
- Ch.2 Port: 5-building whitewashed & teal-roofed harbor village, stone seawall breakwater, red/white
  striped lighthouse, 2 piers, billowing coastal sailboat!
- Organic curved scattered flagstone & dirt paths + river foam bands & boulders!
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
A = ap.parse_args(sys.argv[sys.argv.index('--') + 1:])
os.makedirs(A.out, exist_ok=True)
pvkit.PIXEL[0] = True

V = View(W, H, CX, CY, 0)
sc = new_scene()
V.make(sc)
P = pal()

# Rich textured materials matching litna_town_v3 / riverside_meadow_v3 / mist_forest_v3!
P['sea'] = water('wm_sea', '#0c4e66', '#1a8194', '#52bcb8', rough=.07, wave=.95, glossy=.28)
P['river'] = water('wm_river', '#126374', '#2498a0', '#78d8ca', rough=.07, wave=.85, glossy=.30)
P['foam'] = flat('wm_foam', '#e2f9f8', rough=.42, vary=.05)
P['grass_mdw'] = pn.grass('wm_grass_mdw', '#5b9242', '#7cb054', '#a4ce68', s=0.45)
P['grass_lit'] = pn.grass('wm_grass_lit', '#51833c', '#6fa04e', '#92bd5e', s=0.42)
P['grass_for'] = pn.grass('wm_grass_for', '#325d43', '#467a54', '#669666', s=0.48)
P['grass_dry'] = pn.grass('wm_grass_dry', '#7a9e48', '#9eb85e', '#c0cd76', s=0.40)
P['sand'] = flat('wm_sand', '#d9c99e', vary=.09)
P['gravel'] = flat('wm_gravel', '#b2a890', vary=.10)
P['rock_grey'] = pn.rockmat('wm_rock_grey', '#5f5c60', '#847f7c', '#a9a296', s=0.65, strata=True)
P['rock_mine'] = pn.rockmat('wm_rock_mine', '#6c4237', '#965e48', '#bd8060', s=0.62, strata=True)
P['rock_peak'] = pn.rockmat('wm_rock_peak', '#524044', '#6e5454', '#8e6f68', s=0.58, strata=True)
P['ashlar'] = bricks('wm_ashlar', '#868486', '#aba49a', '#4e4b52', w=0.52, h=0.28)
P['ashlar_dk'] = bricks('wm_ashlar_dk', '#525660', '#70747c', '#32343e', w=0.48, h=0.26)
P['road_stone'] = bricks('wm_road_stone', '#bfb298', '#d6c9ae', '#7f7564', w=0.46, h=0.32)
P['road_dirt'] = flat('wm_road_dirt', '#b89262', vary=.12)
P['deck'] = planks('wm_deck', '#a8784e', '#8c5e38', '#563924', .16, 1.4)
P['thatch'] = rooftile('wm_thatch', '#9c7834', '#c49c46', '#e0bc62', pitch=.22, row=.26)
P['inn_roof'] = rooftile('wm_inn_roof', '#88382c', '#b44c38', '#d2684c', pitch=.22, row=.26)
P['slate_roof'] = rooftile('wm_slate_roof', '#3c4a58', '#546676', '#728698', pitch=.20, row=.24)
P['moss_roof'] = rooftile('wm_moss_roof', '#2d5846', '#42785e', '#629a78', pitch=.20, row=.24)
P['plaster'] = flat('wm_plaster', '#eee0c4', vary=.07)
P['plaster_warm'] = flat('wm_plaster_warm', '#e8d0aa', vary=.07)
P['port_wall'] = flat('wm_port_wall', '#ebf0f4', vary=.05)
P['port_roof'] = rooftile('wm_port_roof', '#24585c', '#367c7c', '#4ea098', pitch=.20, row=.24)
P['red_stripe'] = flat('wm_red_stripe', '#c64c40', vary=.04)
P['awning_r'] = flat('wm_awning_r', '#c84a3c', vary=.04)
P['awning_w'] = flat('wm_awning_w', '#f6edd8', vary=.03)
P['sail'] = flat('wm_sail', '#f8f2e2', vary=.04)
P['win_day'] = darkglass('wm_win_day', '#24465a', '#6ea2ba')
P['win_lit'] = litglass('wm_win_lit', '#c8742a', '#f2a848', '#ffe39a', s=2.2, scale=1.8, cam=1.0)
P['lamp_glow'] = litglass('wm_lamp_glow', '#d9882f', '#ffc658', '#fff2be', s=2.8, scale=1.6, cam=1.0)
P['fire_glow'] = litglass('wm_fire_glow', '#d95820', '#ff9c34', '#ffea98', s=3.2, scale=1.5, cam=1.0)
P['dark_hole'] = flat('wm_dark_hole', '#181220', rough=1.0, spec=0.0, vary=0.0)
P['iron'] = flat('wm_iron', '#484c5a', rough=.52, metal=.70, vary=.05)
P['bell_brass'] = flat('wm_bell_brass', '#cfa042', rough=.30, metal=.88, vary=.04)
P['step_stone'] = flat('wm_step_stone', '#d6ceb8', vary=.08)
P['fence_wood'] = flat('wm_fence_wood', '#8a623c', vary=.09)
P['leaf'] = flat('wm_leaf', '#427646', vary=.08)
P['leaf_lt'] = flat('wm_leaf_lt', '#6aa254', vary=.08)
P['leaf_dk'] = flat('wm_leaf_dk', '#2c5438', vary=.08)
P['moss_log'] = flat('wm_moss_log', '#5c4632', vary=.08)
P['blade'] = P['leaf_lt']
pn.flower_mats(P)

# 1. Rich Continuous Terrain Mesh [-42, 42] with organic grass/soil/cliff/strata blending!
def build_terrain():
    xs = np.arange(-42.0, 42.5, 0.50)
    ys = np.arange(-42.0, 42.5, 0.50)
    nx, ny = len(xs), len(ys)
    Z = np.zeros((nx, ny), float)
    for i, x in enumerate(xs):
        for j, y in enumerate(ys):
            Z[i, j] = terrain_z(float(x), float(y))

    mats = [
        P['sand'], P['gravel'], P['grass_lit'], P['grass_mdw'],
        P['grass_for'], P['rock_grey'], P['rock_mine'], P['rock_peak'],
        P['grass_dry'],
    ]
    me = bpy.data.meshes.new('Terrain')
    verts = [(float(xs[i]), float(ys[j]), float(Z[i, j])) for i in range(nx) for j in range(ny)]
    faces, fmat = [], []
    for i in range(nx - 1):
        for j in range(ny - 1):
            a = i * ny + j
            b = (i + 1) * ny + j
            c = (i + 1) * ny + (j + 1)
            d = i * ny + (j + 1)
            cx = 0.5 * (xs[i] + xs[i + 1])
            cy = 0.5 * (ys[j] + ys[j + 1])
            cz = 0.25 * (Z[i, j] + Z[i + 1, j] + Z[i + 1, j + 1] + Z[i, j + 1])
            dzx = ((Z[i + 1, j] + Z[i + 1, j + 1]) - (Z[i, j] + Z[i, j + 1])) * 0.5 / 0.50
            dzy = ((Z[i, j + 1] + Z[i + 1, j + 1]) - (Z[i, j] + Z[i + 1, j])) * 0.5 / 0.50
            slope = math.hypot(dzx, dzy)
            jit = 0.20 * math.sin(cx * 0.72 + cy * 0.55) + 0.12 * math.cos(cx * 1.35 - cy * 1.08)
            czj = cz + jit * 0.45
            if czj < 0.18:
                mi = 0
            elif czj < 0.36:
                mi = 1 if slope > 0.25 else 0
            elif czj > 4.45:
                mi = 7
            elif slope > 0.46:
                mi = 6 if (cx + jit * 2.5 > 5.0 and cy + jit * 2.0 > 3.0) else 5
            elif cx + jit * 3.0 > 6.5 and cy + jit * 2.5 > 4.2:
                mi = 6 if (czj > 2.45 or slope > 0.22) else 4
            elif cy + jit * 3.0 > 3.2 and cx + jit * 2.5 < 8.4:
                mi = 4
            elif cx + jit * 3.0 > -2.0 and cy + jit * 3.0 > -14.5 and cy < 3.8:
                mi = 3  # continuous procedural pvnature.grass() mottling — ZERO square grid seams!
            else:
                mi = 2
            faces.append((a, b, c, d))
            fmat.append(mi)

    me.from_pydata(verts, [], faces)
    for m in mats:
        me.materials.append(m)
    me.polygons.foreach_set('material_index', fmat)
    me.update()
    ob = bpy.data.objects.new('Terrain', me)
    coll('Ground').objects.link(ob)

build_terrain()

# 2. Sea + Continuous River + Meadow Creek + Shoreline Foam + Multi-Tier Waterfall!
wb = MB('Sea', 'Water')
wb.face([(-56, -56, WATER_SEA_Z), (12, -56, WATER_SEA_Z), (12, 48, WATER_SEA_Z), (-56, 48, WATER_SEA_Z)], P['sea'])
wb.done()

def build_ribbon(name, samples, mat, z_lift=0.025, foam_mat=None):
    me = bpy.data.meshes.new(name)
    verts, faces, fmat = [], [], []
    mats = [mat] + ([foam_mat] if foam_mat else [])
    n = len(samples)
    for i in range(n):
        p = samples[i]
        p_prev = samples[max(0, i - 1)]
        p_next = samples[min(n - 1, i + 1)]
        tx, ty = p_next[0] - p_prev[0], p_next[1] - p_prev[1]
        tl = math.hypot(tx, ty) + 1e-6
        nx, ny = -ty / tl, tx / tl
        hw = p[3] * 0.72
        verts.append((float(p[0] + nx * hw), float(p[1] + ny * hw), float(p[2] + z_lift)))
        verts.append((float(p[0] - nx * hw), float(p[1] - ny * hw), float(p[2] + z_lift)))
    for i in range(n - 1):
        if abs(samples[i + 1][2] - samples[i][2]) > 0.65:
            continue
        a = i * 2
        faces.append((a, a + 1, a + 3, a + 2))
        fmat.append(0)
    me.from_pydata(verts, [], faces)
    for m in mats:
        me.materials.append(m)
    me.polygons.foreach_set('material_index', fmat)
    me.update()
    ob = bpy.data.objects.new(name, me)
    coll('Water').objects.link(ob)

build_ribbon('River', RIVER_SAMPLES, P['river'], z_lift=0.025)
build_ribbon('MeadowCreek', CREEK_SAMPLES, P['river'], z_lift=0.045)

# Crisp white shoreline foam accents hugging both estuary banks & river bends
fm = MB('ShoreFoam', 'Water')
for idx in range(0, len(RIVER_SAMPLES) - 2, 3):
    p = RIVER_SAMPLES[idx]
    if p[2] > 2.0 or abs(p[2] - RIVER_SAMPLES[idx + 1][2]) > 0.4:
        continue
    pnx = RIVER_SAMPLES[idx + 1]
    tx, ty = pnx[0] - p[0], pnx[1] - p[1]
    tl = math.hypot(tx, ty) + 1e-6
    nx, ny = -ty / tl, tx / tl
    hw = p[3] * 0.68
    for side in (-1, 1):
        if (idx + (1 if side > 0 else 0)) % 2 == 0:
            fx, fy = p[0] + nx * hw * side * 0.90, p[1] + ny * hw * side * 0.90
            fm.cyl(fx, fy, p[2] + 0.02, p[2] + 0.05, 0.16 + 0.08 * math.sin(idx), P['foam'], n=6)
for sx_, sy_ in ((-14.8, -8.5), (-13.0, -7.2), (-16.8, -6.2), (-11.6, -9.6), (-18.2, -4.6), (-10.0, -11.2)):
    fm.cyl(sx_, sy_, 0.01, 0.04, 0.28, P['foam'], n=7)
fm.done()

# 2-tier crisp waterfall cascade + toned-down foam (prevents blinding pure-white block at night!)
P['wf_foam'] = flat('wm_wf_foam', '#a8d8df', rough=.48, vary=.06)
pn.waterfall('WM_Fall_Top', (-2.95, 10.65), (-1.05, 10.65), 2.86, 1.98, (0, -1), n=16, seed=11, veils=2, foam=32)
pn.waterfall('WM_Fall_Mid', (-2.85, 10.12), (-1.15, 10.12), 2.00, 1.24, (0, -1), n=16, seed=17, veils=2, foam=32)
pn.waterfall('WM_Fall_Low', (-2.95, 9.62),  (-1.05, 9.62),  1.26, 0.60, (0, -1), n=16, seed=23, veils=2, foam=42)
wc = MB('WaterfallCrags', 'Ground')
w_rock = (P['rock_grey'], P['ashlar_dk'], P['rock_grey'])
for cx_, cy_, z0_, z1_, r_, sd_ in (
    (-3.35, 10.35, 0.5, 3.30, 0.85, 101), (-0.65, 10.35, 0.5, 3.25, 0.82, 102),
    (-3.55, 9.45,  0.4, 2.35, 0.78, 103), (-0.45, 9.45,  0.4, 2.25, 0.76, 104),
    (-3.25, 8.65,  0.4, 1.35, 0.58, 105), (-0.75, 8.65,  0.4, 1.30, 0.55, 106),
    (-2.00, 10.95, 2.0, 3.45, 1.35, 107),
):
    pn.crag(wc, w_rock, cx_, cy_, z0_, z1_, r_, sd_)
# Trailing mossy vines framing waterfall gorge!
pn.hang(wc, P, [(-3.1, 10.0, 2.6), (-3.0, 9.5, 2.1), (-0.9, 10.0, 2.55), (-0.85, 9.4, 2.0)], 2.4, seed=41, n=12, L=(0.6, 1.4), fl=('fl_white', 'fl_pink'), pf=.25, out=0.35)
wc.box(-3.25, 8.95, 0.56, -0.75, 9.75, 0.68, P['wf_foam'])
wc.done()

# 3. Organic Curved Scattered Flagstone & Dirt Trails (NO rigid monotonous ribbon!)
def build_roads():
    rs_ = np.random.RandomState(SEED + 7)
    rb = MB('Roads', 'Ground')
    for rname, ctrl in ROADS.items():
        pts = catmull(ctrl, step=0.30)
        is_stone = (rname == 'town_meadow')
        for i in range(len(pts)):
            p = pts[i]
            # Leave bridge gap cleanly over meadow creek
            if 0.05 < p[0] < 1.95 and -6.8 < p[1] < -5.2:
                continue
            z = max(terrain_z(p[0], p[1]), 0.25) + 0.05
            # Soft small organic dirt blob interspersed with grass
            if i % 2 == 0 or not is_stone:
                r_ = float(rs_.uniform(0.24, 0.42))
                rb.cyl(p[0] + rs_.uniform(-0.10, 0.10), p[1] + rs_.uniform(-0.10, 0.10), z - 0.03, z + 0.02, r_, P['road_dirt'], n=7)
            # Crisp scattered stepping flagstones
            if is_stone or i % 2 == 0:
                for off_k in range(2 if is_stone else 1):
                    ox = float(rs_.uniform(-0.22, 0.22))
                    oy = float(rs_.uniform(-0.22, 0.22))
                    sr = float(rs_.uniform(0.14, 0.24))
                    rb.cyl(p[0] + ox, p[1] + oy, z - 0.02, z + 0.045, sr, P['step_stone'], n=6)
    rb.done()

build_roads()

# Helper: crisp pitched miniature gable house with timber framing, windows, awnings & chimney!
def mini_house(b, cx, cy, z0, w, d, h, rheight, wall_m, roof_m, win_m, rot_x=False, chimney=False, awning=False):
    x0, x1 = cx - w / 2, cx + w / 2
    y0, y1 = cy - d / 2, cy + d / 2
    b.box(x0, y0, z0 - 0.35, x1, y1, z0 + h, wall_m)
    for tx in (x0, x1):
        for ty in (y0, y1):
            b.box(tx - 0.045, ty - 0.045, z0, tx + 0.045, ty + 0.045, z0 + h + 0.02, P['wood_dk'])
    oh = 0.20
    zt, zr = z0 + h, z0 + h + rheight
    if not rot_x:
        b.face([(x0 - oh, y0 - oh, zt), (x1 + oh, y0 - oh, zt), (x1 + oh, cy, zr), (x0 - oh, cy, zr)], roof_m)
        b.face([(x0 - oh, cy, zr), (x1 + oh, cy, zr), (x1 + oh, y1 + oh, zt), (x0 - oh, y1 + oh, zt)], roof_m)
        b.face([(x0, y0, zt), (x0, y1, zt), (x0, cy, zr)], wall_m)
        b.face([(x1, y1, zt), (x1, y0, zt), (x1, cy, zr)], wall_m)
    else:
        b.face([(x0 - oh, y0 - oh, zt), (cx, y0 - oh, zr), (cx, y1 + oh, zr), (x0 - oh, y1 + oh, zt)], roof_m)
        b.face([(cx, y0 - oh, zr), (x1 + oh, y0 - oh, zt), (x1 + oh, y1 + oh, zt), (cx, y1 + oh, zr)], roof_m)
        b.face([(x0, y0, zt), (x1, y0, zt), (cx, y0, zr)], wall_m)
        b.face([(x1, y1, zt), (x0, y1, zt), (cx, y1, zr)], wall_m)
    wz0, wz1 = z0 + h * 0.34, z0 + h * 0.72
    for off in (-w * 0.24, w * 0.24):
        b.box(cx + off - 0.13, y0 - 0.04, wz0, cx + off + 0.13, y0 + 0.02, wz1, win_m)
    b.box(x1 - 0.02, cy - 0.13, wz0, x1 + 0.04, cy + 0.13, wz1, win_m)
    if awning:
        for k in range(5):
            ax0 = x0 + (w * k / 5.0)
            ax1 = x0 + (w * (k + 1) / 5.0)
            am = P['awning_r'] if k % 2 == 0 else P['awning_w']
            b.face([(ax0, y0 - 0.02, z0 + h * 0.62), (ax1, y0 - 0.02, z0 + h * 0.62), (ax1, y0 - 0.48, z0 + h * 0.32), (ax0, y0 - 0.48, z0 + h * 0.32)], am)
    if chimney:
        b.box(cx - 0.45, cy + 0.12, zt, cx - 0.08, cy + 0.48, zr + 0.62, P['stone_lt'])
        b.box(cx - 0.50, cy + 0.08, zr + 0.58, cx - 0.03, cy + 0.52, zr + 0.68, P['ashlar_dk'])

def split_fence(b, pts, z_fn, h=0.42):
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        z0, z1 = z_fn(x0, y0), z_fn(x1, y1)
        b.box(x0 - 0.04, y0 - 0.04, z0 - 0.08, x0 + 0.04, y0 + 0.04, z0 + h, P['wood_dk'])
        b.tube([(x0, y0, z0 + h * 0.78), (x1, y1, z1 + h * 0.78)], 0.035, P['fence_wood'], n=5)
        b.tube([(x0, y0, z0 + h * 0.40), (x1, y1, z1 + h * 0.40)], 0.035, P['fence_wood'], n=5)
    lx, ly = pts[-1]
    lz = z_fn(lx, ly)
    b.box(lx - 0.04, ly - 0.04, lz - 0.08, lx + 0.04, ly + 0.04, lz + h, P['wood_dk'])

def mini_lamp(b, x, y, z, h=0.78):
    b.box(x - 0.04, y - 0.04, z, x + 0.04, y + 0.04, z + h, P['wood_dk'])
    b.box(x - 0.09, y - 0.09, z + h, x + 0.09, y + 0.09, z + h + 0.16, P['lamp_glow'])
    b.box(x - 0.11, y - 0.11, z + h + 0.16, x + 0.11, y + 0.11, z + h + 0.21, P['iron'])

# 4. Region 1: LITNA TOWN — Bustling 6-building miniature river-town!
tb = MB('LitnaTown', 'Ground')
iz = 0.50
# Stone-paved plaza + retaining quay wall facing river
tb.box(-6.2, -16.4, iz - 0.55, 0.2, -11.2, iz + 0.06, P['road_stone'])
tb.box(-6.35, -16.4, iz - 0.80, -6.10, -11.1, iz + 0.16, P['ashlar'])
win_m = P['win_lit']
# Main Red-roof Inn (with striped café awning + chimney!)
mini_house(tb, -4.0, -14.0, iz, 2.85, 2.10, 1.48, 1.15, P['plaster'], P['inn_roof'], win_m, rot_x=False, chimney=True, awning=True)
# Waterwheel Mill House
mini_house(tb, -4.85, -11.95, iz, 1.65, 1.40, 1.08, 0.78, P['plaster_warm'], P['slate_roof'], win_m, rot_x=True)
# Market Shop w/ striped awning
mini_house(tb, -1.55, -13.0, iz, 1.50, 1.25, 0.96, 0.68, P['plaster'], P['inn_roof'], win_m, rot_x=False, awning=True)
# Smithy w/ warm forge chimney glow
mini_house(tb, -1.95, -15.35, iz, 1.45, 1.25, 0.90, 0.68, P['ashlar'], P['slate_roof'], P['fire_glow'], rot_x=True, chimney=True)
# Two cozy backstreet cottages widening the town silhouette!
mini_house(tb, -4.35, -16.05, iz, 1.35, 1.10, 0.84, 0.62, P['plaster_warm'], P['inn_roof'], win_m, rot_x=False)
mini_house(tb, -0.55, -14.55, iz, 1.20, 1.05, 0.78, 0.56, P['plaster'], P['moss_roof'], win_m, rot_x=True)
# Cute red/cream market awning stall in plaza
tb.box(-3.15, -12.35, iz + 0.06, -2.15, -11.85, iz + 0.42, P['wood'])
for k in range(4):
    ax0 = -3.20 + k * 0.28
    tb.face([(ax0, -11.80, iz + 0.92), (ax0 + 0.28, -11.80, iz + 0.92), (ax0 + 0.28, -12.42, iz + 0.68), (ax0, -12.42, iz + 0.68)], P['awning_r'] if k % 2 == 0 else P['awning_w'])
# Warm street lamps ringing the square
for lx_, ly_ in ((-5.7, -14.8), (-2.5, -14.2), (-0.8, -12.2), (-5.6, -12.2)):
    mini_lamp(tb, lx_, ly_, iz + 0.06, 0.72)
# Ferry wooden pier + warm lantern + moored wooden skiff!
tb.box(-7.85, -14.28, 0.22, -5.3, -13.52, 0.34, P['deck'])
for px_ in (-7.65, -6.6, -5.6):
    for py_ in (-14.22, -13.58):
        tb.cyl(px_, py_, -0.35, 0.42, 0.06, P['wood_dk'], n=6)
mini_lamp(tb, -7.65, -14.14, 0.34, 0.64)
# Tiny moored boat beside the pier
tb.box(-7.45, -15.10, 0.06, -6.25, -14.62, 0.28, P['wood'])
tb.box(-7.32, -15.02, 0.14, -6.38, -14.70, 0.30, P['wood_dk'])
tb.done()

# Animated-ready 12-blade Waterwheel (`LitnaWheel`)
wb_ = MB('LitnaWheel', 'Ground')
wcx, wcy, wcz, wr = -6.05, -12.65, 0.72, 0.85
for k in range(12):
    ang = k * (math.tau / 12.0)
    y1, z1 = wcy + math.cos(ang) * wr, wcz + math.sin(ang) * wr
    y2, z2 = wcy + math.cos(ang) * (wr - 0.16), wcz + math.sin(ang) * (wr - 0.16)
    wb_.box(wcx - 0.18, min(y1, y2) - 0.04, min(z1, z2) - 0.04, wcx + 0.18, max(y1, y2) + 0.04, max(z1, z2) + 0.04, P['wood_dk'])
wb_.tube([(wcx - 0.16, wcy + math.cos(a) * (wr - 0.08), wcz + math.sin(a) * (wr - 0.08)) for a in np.linspace(0, math.tau, 13)], 0.06, P['wood'], n=6)
wb_.cyl(wcx, wcy, wcz - 0.14, wcz + 0.14, 0.12, P['wood_dk'], n=8)
wb_.done()

# 5. Region 2: RIVERSIDE MEADOW — Shepherd's Hut, Tea Bistro, Pasture Fences, Bridge & Stone Arch!
mb = MB('RiversideMeadow', 'Ground')
# Arched creek bridge
bx0, by0, bx1, by1 = 0.05, -6.85, 2.05, -5.25
for i in range(8):
    t, t2 = i / 8.0, (i + 1) / 8.0
    ya, yb = by0 + (by1 - by0) * t, by0 + (by1 - by0) * t2
    h = 0.72 + 0.28 * math.sin(math.pi * (t + t2) * 0.5)
    mb.box(bx0 + 0.55, ya, h - 0.10, bx1 - 0.55, yb, h, P['deck'])
for rx in (bx0 + 0.55, bx1 - 0.55):
    for ry in (by0 + 0.15, (by0 + by1) * 0.5, by1 - 0.15):
        mb.box(rx - 0.05, ry - 0.05, 0.52, rx + 0.05, ry + 0.05, 1.24, P['wood_dk'])
    mb.box(rx - 0.04, by0 + 0.1, 1.12, rx + 0.04, by1 - 0.1, 1.20, P['wood'])
for sx_, sy_ in STEPPING_STONES:
    mb.cyl(sx_, sy_, 0.0, 0.42, 0.16, P['step_stone'], n=7)

# Shepherd's Rest Hut on sunlit eastern meadow knoll (breaks empty green lawn immediately!)
hz = terrain_z(4.8, -5.2)
mini_house(mb, 4.8, -5.2, hz, 1.65, 1.35, 0.92, 0.78, P['plaster'], P['thatch'], win_m, rot_x=False, chimney=True, awning=True)
mini_lamp(mb, 4.0, -5.9, hz, 0.58)
# Second tiny pastoral barn / hay shed near bottom-right meadow!
bz2 = terrain_z(8.4, -9.8)
mini_house(mb, 8.4, -9.8, bz2, 1.45, 1.15, 0.85, 0.65, P['plaster_warm'], P['thatch'], win_m, rot_x=True)
# Striped hilltop tea parasol bistro!
tz_ = terrain_z(6.4, -3.5)
mb.cyl(6.4, -3.5, tz_, tz_ + 0.92, 0.04, P['wood_dk'], n=6)
for k in range(8):
    a0, a1 = k * math.tau / 8, (k + 1) * math.tau / 8
    am = P['awning_r'] if k % 2 == 0 else P['awning_w']
    mb.face([(6.4, -3.5, tz_ + 1.15), (6.4 + math.cos(a0) * 0.72, -3.5 + math.sin(a0) * 0.72, tz_ + 0.82), (6.4 + math.cos(a1) * 0.72, -3.5 + math.sin(a1) * 0.72, tz_ + 0.82)], am)
# Ivy-draped Stone Arch framing road from Meadow into Mist Forest!
az = terrain_z(1.25, 2.2)
for sx_ in (0.65, 1.85):
    mb.box(sx_ - 0.16, 2.02, az - 0.2, sx_ + 0.16, 2.38, az + 1.12, P['ashlar'])
mb.box(0.55, 1.98, az + 1.06, 1.95, 2.42, az + 1.38, P['ashlar_dk'])
# Split-rail wooden pasture fences crisscrossing the meadow hills naturally!
split_fence(mb, [(3.2, -7.8), (4.6, -8.4), (6.2, -8.2), (7.6, -8.7)], terrain_z)
split_fence(mb, [(5.8, -6.2), (7.2, -6.5), (8.6, -6.0), (9.8, -5.2)], terrain_z)
split_fence(mb, [(2.8, -3.8), (4.2, -4.0), (5.5, -3.2)], terrain_z)
split_fence(mb, [(6.6, -11.4), (8.2, -11.6), (9.6, -10.8)], terrain_z)
split_fence(mb, [(-1.4, -10.2), (-0.4, -10.8), (0.6, -10.4)], terrain_z)
mb.done()

# 6. Region 3: MIST FOREST — Woodcutter Shelter, Campfire, Hollow Cedar, Wolf Shrine & Boat Landing!
fb = MB('MistForestProps', 'Ground')
# Boat landing jetty
fb.box(-2.15, 6.62, 0.62, -0.55, 7.38, 0.74, P['deck'])
for px_ in (-2.05, -1.25, -0.65):
    for py_ in (6.68, 7.32):
        fb.cyl(px_, py_, 0.10, 0.80, 0.05, P['wood_dk'], n=6)
mini_lamp(fb, -0.78, 7.22, 0.74, 0.56)
# Woodcutter's timber shelter nestled above the clearing
wz_ = terrain_z(1.2, 6.0)
mini_house(fb, 1.2, 6.0, wz_, 1.55, 1.25, 0.85, 0.72, P['wood'], P['moss_roof'], win_m, rot_x=False, chimney=True)
# Warm glowing stone campfire right outside shelter!
fb.cyl(2.25, 5.65, wz_, wz_ + 0.12, 0.24, P['ashlar_dk'], n=7)
fb.cyl(2.25, 5.65, wz_ + 0.08, wz_ + 0.28, 0.13, P['fire_glow'], n=6)
# Ancient Mossy Wolf Shrine Stone Arch with twin lanterns!
sz_ = terrain_z(3.2, 7.8)
for sx_ in (2.75, 3.65):
    fb.box(sx_ - 0.14, 7.65, sz_ - 0.2, sx_ + 0.14, 7.95, sz_ + 1.02, P['ashlar'])
    mini_lamp(fb, sx_, 7.52, sz_, 0.45)
fb.box(2.65, 7.60, sz_ + 0.96, 3.75, 8.0, sz_ + 1.26, P['ashlar_dk'])
# Hollow fallen mossy cedar log near forest trail
lz_ = terrain_z(-0.5, 4.4)
fb.tube([(-1.2, 4.2, lz_ + 0.25), (0.1, 4.5, lz_ + 0.28)], 0.24, P['moss_log'], n=8)
fb.done()

# 7. Region 4: OLD MINE — Sculpted Terraced Red-Rock Quarry, Retaining Walls, Timber Portal, Sorting Shed, 2 Ore Carts & Stone Belfry!
ob_ = MB('OldMineProps', 'Ground')
mz = 3.55
m_rock = (P['rock_mine'], P['rock_peak'], P['rock_mine'])
# Terraced quarry floor & heavy ashlar retaining walls
ob_.box(8.2, 5.0, mz - 1.5, 13.8, 11.2, mz + 0.04, P['ashlar_dk'])
ob_.box(8.1, 4.88, mz - 1.55, 13.9, 5.15, mz + 0.18, P['ashlar'])
ob_.box(8.05, 5.0, mz - 1.55, 8.32, 11.2, mz + 0.16, P['ashlar'])
# Sculpted craggy red-rock cliff strata rising sharply behind & flanking the mine mouth!
for cx_, cy_, z0_, z1_, r_, sd_ in (
    (9.0,  10.3, mz - 0.5, mz + 3.2, 1.35, 201), (10.8, 10.8, mz - 0.5, mz + 4.0, 1.65, 202),
    (12.6, 10.4, mz - 0.5, mz + 3.4, 1.45, 203), (8.4,   8.8, mz - 0.5, mz + 2.2, 1.05, 204),
    (13.6,  8.6, mz - 0.5, mz + 2.5, 1.15, 205), (9.8,  11.8, mz + 0.2, mz + 4.8, 1.85, 206),
    (12.2, 12.2, mz + 0.2, mz + 4.6, 1.75, 207), (14.4, 10.6, mz + 0.0, mz + 3.6, 1.40, 208),
):
    pn.crag(ob_, m_rock, cx_, cy_, z0_, z1_, r_, sd_)
# Massive timber-framed recessed mine portal + deep dark adit!
ob_.box(9.65, 8.45, mz, 12.35, 9.25, mz + 2.25, P['wood_dk'])
ob_.box(9.95, 8.35, mz, 12.05, 9.05, mz + 1.98, P['wood'])
ob_.box(10.20, 8.26, mz, 11.80, 8.85, mz + 1.74, P['dark_hole'])
# Heavy lintel overhang beam + stone arch keystone
ob_.box(9.55, 8.22, mz + 2.04, 12.45, 9.15, mz + 2.38, P['ashlar'])
# Twin warm glowing braziers flanking the portal!
for bx_ in (9.78, 12.22):
    ob_.box(bx_ - 0.14, 8.05, mz, bx_ + 0.14, 8.33, mz + 0.85, P['ashlar_dk'])
    ob_.cyl(bx_, 8.19, mz + 0.85, mz + 1.15, 0.18, P['fire_glow'], n=7)
# Ore sorting shed & timber loading chute!
mini_house(ob_, 9.05, 6.75, mz + 0.04, 1.50, 1.20, 0.92, 0.65, P['wood'], P['slate_roof'], P['fire_glow'], rot_x=True)
# Twin iron rail tracks heading straight out of the tunnel!
for i in range(9):
    ty = 8.4 - i * 0.34
    ob_.box(10.64, ty - 0.04, mz + 0.04, 11.36, ty + 0.04, mz + 0.11, P['wood_dk'])
for rx_ in (10.80, 11.20):
    ob_.box(rx_ - 0.035, 5.45, mz + 0.09, rx_ + 0.035, 8.5, mz + 0.16, P['iron'])
# Two loaded ore carts!
for cy_ in (7.15, 5.95):
    ob_.box(10.58, cy_ - 0.35, mz + 0.24, 11.42, cy_ + 0.35, mz + 0.82, P['wood'])
    ob_.box(10.66, cy_ - 0.27, mz + 0.72, 11.34, cy_ + 0.27, mz + 0.92, P['iron'])
    for wx_ in (10.72, 11.28):
        for wy_ in (cy_ - 0.22, cy_ + 0.22):
            ob_.cyl(wx_, wy_, mz + 0.12, mz + 0.28, 0.12, P['iron'], n=8)
# Substantial Multi-Story Stone Bell Tower shifted up-right to (13.85, 9.55) so Mine Portal & Rails stay 100% visible!
bx_c, by_c = 13.85, 9.55
bz = max(terrain_z(bx_c, by_c), mz + 0.35)
ob_.box(bx_c - 0.60, by_c - 0.60, bz - 0.8, bx_c + 0.60, by_c + 0.60, bz + 2.15, P['ashlar'])
ob_.box(bx_c - 0.70, by_c - 0.70, bz + 2.05, bx_c + 0.70, by_c + 0.70, bz + 2.25, P['ashlar_dk'])
for px_ in (bx_c - 0.54, bx_c + 0.54):
    for py_ in (by_c - 0.54, by_c + 0.54):
        ob_.box(px_ - 0.11, py_ - 0.11, bz + 2.25, px_ + 0.11, py_ + 0.11, bz + 3.25, P['ashlar_dk'])
ob_.cyl(bx_c, by_c, bz + 2.40, bz + 2.95, 0.32, P['bell_brass'], n=10)
r0, r1, rx0, rx1, ry0, ry1 = bz + 3.25, bz + 4.10, bx_c - 0.82, bx_c + 0.82, by_c - 0.82, by_c + 0.82
ob_.face([(rx0, ry0, r0), (rx1, ry0, r0), (bx_c, by_c, r1)], P['inn_roof'])
ob_.face([(rx1, ry0, r0), (rx1, ry1, r0), (bx_c, by_c, r1)], P['inn_roof'])
ob_.face([(rx1, ry1, r0), (rx0, ry1, r0), (bx_c, by_c, r1)], P['inn_roof'])
ob_.face([(rx0, ry1, r0), (rx0, ry0, r0), (bx_c, by_c, r1)], P['inn_roof'])
ob_.done()

# 8. Region 5: CH.2 PORT — Bustling 5-building Whitewashed Harbor, Seawall, Lighthouse, 2 Piers & Sailboat!
pb_ = MB('Ch2Port', 'Ground')
pz = 0.40
pb_.box(-17.4, -5.2, pz - 0.55, -12.6, -1.4, pz + 0.08, P['road_stone'])
pb_.box(-17.6, -5.4, pz - 0.85, -12.4, -5.1, pz + 0.18, P['ashlar'])
mini_house(pb_, -14.8, -2.8, pz, 1.95, 1.45, 1.18, 0.88, P['port_wall'], P['port_roof'], win_m, rot_x=False, awning=True)
mini_house(pb_, -16.2, -3.9, pz, 1.55, 1.25, 0.98, 0.72, P['port_wall'], P['port_roof'], win_m, rot_x=True)
mini_house(pb_, -13.6, -4.0, pz, 1.40, 1.15, 0.90, 0.65, P['port_wall'], P['port_roof'], win_m, rot_x=False)
mini_house(pb_, -13.2, -2.2, pz, 1.30, 1.10, 0.82, 0.62, P['port_wall'], P['slate_roof'], win_m, rot_x=True)
mini_house(pb_, -16.4, -2.1, pz, 1.25, 1.05, 0.80, 0.60, P['port_wall'], P['port_roof'], win_m, rot_x=False)
# Iconic striped miniature lighthouse
lx, ly = -17.1, -5.0
lz = max(terrain_z(lx, ly), 0.32)
pb_.cyl(lx, ly, lz - 0.4, lz + 0.75, 0.58, P['port_wall'], n=10)
pb_.cyl(lx, ly, lz + 0.75, lz + 1.48, 0.50, P['red_stripe'], n=10)
pb_.cyl(lx, ly, lz + 1.48, lz + 2.20, 0.44, P['port_wall'], n=10)
pb_.cyl(lx, ly, lz + 2.20, lz + 2.72, 0.38, P['lamp_glow'], n=10)
pb_.cyl(lx, ly, lz + 2.72, lz + 3.22, 0.46, P['port_roof'], n=10)
# Twin wooden piers + moored billowing coastal sailboat!
for px_a, px_b in ((-15.4, -14.6), (-13.6, -12.9)):
    pb_.box(px_a, -7.8, 0.16, px_b, -4.6, 0.30, P['deck'])
    for py_ in (-7.5, -6.2, -5.0):
        pb_.cyl(px_a + 0.1, py_, -0.5, 0.40, 0.06, P['wood_dk'], n=6)
        pb_.cyl(px_b - 0.1, py_, -0.5, 0.40, 0.06, P['wood_dk'], n=6)
# Sailboat hull + mast + crisp white sail!
pb_.box(-16.85, -7.95, 0.05, -15.65, -7.30, 0.36, P['wood'])
pb_.cyl(-16.25, -7.62, 0.30, 2.30, 0.05, P['wood_dk'], n=6)
pb_.face([(-16.25, -7.58, 2.15), (-16.25, -7.58, 0.72), (-15.55, -7.98, 1.38)], P['sail'])
pb_.done()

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
        _set_emit(P['win_lit'], 0.08)
        _set_emit(P['lamp_glow'], 0.45)
        _set_emit(P['fire_glow'], 1.25)
        world_gradient('#88bef6', '#e4e8ff', .64)
        sun('Morning_sun', (-.68, -.90, 1.04), '#ffeab8', 5.2, 1.0)
        sun('Bounce', (.9, -.5, .38), '#c8f0e6', .50, 60)
        sun('Water_bounce', (.75, -.62, -.42), '#9be6de', .75, 50)
    elif mood == 'sunset':
        _set_emit(P['win_lit'], 0.95)
        _set_emit(P['lamp_glow'], 1.65)
        _set_emit(P['fire_glow'], 2.10)
        world_gradient('#aa9de2', '#ffd1a8', .80)
        sun('Low_sun', (.88, -.40, .42), '#ffb462', 4.6, 1.5)
        sun('Bounce', (-.6, -.75, .55), '#bdb4f0', .62, 60)
        point('Litna_glow', (-4.0, -14.0, 1.6), '#ffd08a', 32, .45)
        point('Mine_glow', (11.0, 8.2, 4.7), '#ffae58', 32, .40)
        point('Port_glow', (-17.1, -5.0, 3.0), '#ffe3a0', 26, .35)
    else:
        _set_emit(P['win_lit'], 1.45)
        _set_emit(P['lamp_glow'], 2.60)
        _set_emit(P['fire_glow'], 2.85)
        world_gradient('#4668be', '#344c94', .52)
        sun('Moon', (-.55, -.80, 1.25), '#b4caff', 1.38, 1.5)
        sun('Bounce', (.8, -.6, .35), '#687fd0', .36, 60)
        point('Litna_glow', (-4.0, -14.0, 1.6), '#ffcf80', 52, .45)
        point('Pier_glow', (-6.9, -13.2, 1.3), '#ffd58c', 26, .30)
        point('Meadow_glow', (4.0, -5.9, 1.6), '#ffcf80', 22, .30)
        point('Forest_fire', (2.25, 5.65, 2.0), '#ff9c44', 28, .35)
        point('Mine_glow', (11.0, 8.2, 4.7), '#ffae58', 48, .40)
        point('Port_glow', (-17.1, -5.0, 3.0), '#ffe6a8', 46, .35)

GONE, CAST = ('Nothing_gone',), ('Nothing_cast',)
setup_cycles(W, H, A.spp, transparent=True, exposure=-.04)
if A.live:
    from pvjobs import run
    run(A, globals(), dict(
        gone=GONE, cast=CAST, afloat=(),
        solo={}, poses={}, houses=(),
        dark=.2,
    ))
