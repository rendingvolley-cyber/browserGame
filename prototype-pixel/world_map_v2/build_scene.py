"""World Map v2 — Unified Blender 5.3.1 + _kit continuous miniature overworld (1440x810).

Strictly follows Astra WORLD_MAP_V2_ASTRA.md:
- Same orthographic camera (45° azimuth, 30° elevation, 32 px/m, ortho_scale=45.0)
- One continuous terrain grid spanning [-38, 38] with excavated river/creek/estuary bay
- Catmull-Rom continuous main river + crisp vertical waterfall + meadow creek + open sea
- Miniature Litna Town (red-roof inn, chimney, waterwheel house, 12-blade wheel, pier, 2 cottages)
- Miniature Riverside Meadow (wooden bridge, 6 stepping stones, sunlit clearing)
- Miniature Mist Forest (waterfall ledge, rocky plunge pool, boat landing)
- Miniature Old Mine (craggy red-rock cliff, heavy timber portal, rails, ore cart, bell tower, lantern)
- Distant Ch.2 Port (white walls, teal roofs, striped lighthouse, wooden pier)
- Conformed stone/dirt roads right on the continuous heightfield
- 3 moods (morning / sunset / night) synced directly with the playable game!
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

# Cohesive palette matching litna_town_v3 & riverside_meadow_v2!
P['sea'] = water('wm_sea', '#0c4f67', '#187d8f', '#4ab5b6', rough=.07, wave=.95, glossy=.28)
P['river'] = water('wm_river', '#126474', '#22969c', '#74d2c4', rough=.07, wave=.85, glossy=.30)
P['foam'] = flat('wm_foam', '#dcf6f5', rough=.45, vary=.04)
P['grass_mdw'] = flat('wm_grass_mdw', '#78ab52', vary=.08)
P['grass_lit'] = flat('wm_grass_lit', '#6c9a4c', vary=.08)
P['grass_for'] = flat('wm_grass_for', '#467450', vary=.09)
P['sand'] = flat('wm_sand', '#d6c69c', vary=.07)
P['gravel'] = flat('wm_gravel', '#afa690', vary=.08)
P['rock_grey'] = flat('wm_rock_grey', '#7c7672', vary=.10)
P['rock_mine'] = flat('wm_rock_mine', '#8d5b49', vary=.10)
P['rock_peak'] = flat('wm_rock_peak', '#6b5350', vary=.10)
P['road_stone'] = flat('wm_road_stone', '#cfc2a6', vary=.07)
P['road_dirt'] = flat('wm_road_dirt', '#c09c6a', vary=.08)
P['deck'] = planks('wm_deck', '#a8784e', '#8e603a', '#5e3f2b', .16, 1.4)
P['inn_roof'] = rooftile('wm_inn_roof', '#88382c', '#b44c38', '#d2684c', pitch=.22, row=.26)
P['plaster'] = flat('wm_plaster', '#eee0c4', vary=.05)
P['port_wall'] = flat('wm_port_wall', '#e6ebf0', vary=.04)
P['port_roof'] = rooftile('wm_port_roof', '#24585c', '#367c7c', '#4ea098', pitch=.20, row=.24)
P['red_stripe'] = flat('wm_red_stripe', '#c64c40', vary=.03)
P['win_day'] = darkglass('wm_win_day', '#24465a', '#6ea2ba')
P['win_lit'] = litglass('wm_win_lit', '#c8742a', '#f2a848', '#ffe39a', s=2.2, scale=1.8, cam=1.0)
P['lamp_glow'] = litglass('wm_lamp_glow', '#d9882f', '#ffc658', '#fff2be', s=2.8, scale=1.6, cam=1.0)
P['dark_hole'] = flat('wm_dark_hole', '#1d1624', rough=1.0, spec=0.0, vary=0.0)
P['iron'] = flat('wm_iron', '#484b58', rough=.55, metal=.65, vary=.05)
P['bell_brass'] = flat('wm_bell_brass', '#c49642', rough=.35, metal=.85, vary=.04)
P['step_stone'] = flat('wm_step_stone', '#d2ccb8', vary=.05)

# 1. Continuous High-Resolution Terrain Mesh [-42, 42] with smooth organic strata (zero corner gaps!)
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
            # Subtle organic contour jitter so beach/grass/rock edges curve naturally (no diagonal zig-zag!)
            jit = 0.14 * math.sin(cx * 0.9 + cy * 0.6) + 0.08 * math.cos(cx * 1.4 - cy * 1.1)
            czj = cz + jit * 0.45
            if czj < 0.17:
                mi = 0  # sand seabed / beach
            elif czj < 0.36:
                mi = 1 if slope > 0.28 else 0
            elif czj > 4.65:
                mi = 7  # dark highland peak
            elif slope > 0.52:
                mi = 6 if (cx + jit * 2.5 > 5.4 and cy + jit * 2.0 > 3.2) else 5
            elif cx + jit * 3.0 > 6.8 and cy + jit * 2.5 > 4.5:
                mi = 6 if (czj > 2.65 or slope > 0.24) else 4
            elif cy + jit * 3.0 > 3.4 and cx + jit * 2.5 < 8.4:
                mi = 4  # mist forest moss
            elif cx + jit * 3.0 > -2.0 and cy + jit * 3.0 > -11.5 and cy < 3.6:
                mi = 3  # sunlit riverside meadow
            else:
                mi = 2  # warm litna / valley grass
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

# 2. Sea plane (Z = 0.0) + continuous Catmull-Rom Main River + Waterfall + Meadow Creek!
wb = MB('Sea', 'Water')
wb.face([(-56, -56, WATER_SEA_Z), (12, -56, WATER_SEA_Z), (12, 48, WATER_SEA_Z), (-56, 48, WATER_SEA_Z)], P['sea'])
wb.done()


def build_ribbon(name, samples, mat, z_lift=0.025):
    me = bpy.data.meshes.new(name)
    verts, faces = [], []
    n = len(samples)
    for i in range(n):
        p = samples[i]
        p_prev = samples[max(0, i - 1)]
        p_next = samples[min(n - 1, i + 1)]
        tx = p_next[0] - p_prev[0]
        ty = p_next[1] - p_prev[1]
        tl = math.hypot(tx, ty) + 1e-6
        nx, ny = -ty / tl, tx / tl
        hw = p[3] * 0.72
        verts.append((float(p[0] + nx * hw), float(p[1] + ny * hw), float(p[2] + z_lift)))
        verts.append((float(p[0] - nx * hw), float(p[1] - ny * hw), float(p[2] + z_lift)))
    for i in range(n - 1):
        # Skip flat face across the steep waterfall plunge, replace with crisp vertical cascade below!
        if abs(samples[i + 1][2] - samples[i][2]) > 0.65:
            continue
        a = i * 2
        faces.append((a, a + 1, a + 3, a + 2))
    me.from_pydata(verts, [], faces)
    me.materials.append(mat)
    me.update()
    ob = bpy.data.objects.new(name, me)
    coll('Water').objects.link(ob)

build_ribbon('River', RIVER_SAMPLES, P['river'], z_lift=0.025)
build_ribbon('MeadowCreek', CREEK_SAMPLES, P['river'], z_lift=0.045)

# Crisp vertical Waterfall cascade & foamy plunge pool at (-2, 10.0 -> 9.4)
wf = MB('Waterfall', 'Water')
wf.face([(-2.85, 10.05, 2.66), (-1.15, 10.05, 2.66), (-1.10, 9.52, 0.65), (-2.90, 9.52, 0.65)], P['foam'])
wf.box(-3.05, 9.10, 0.56, -0.95, 9.75, 0.72, P['foam'])
wf.done()

# 3. Conformed Stone/Dirt Roads (sitting cleanly at terrain_z + 0.04m — ZERO floating!)
def build_roads():
    rb = MB('Roads', 'Ground')
    widths = {'town_meadow': 0.58, 'meadow_forest': 0.44, 'forest_mine': 0.46}
    mats = {'town_meadow': P['road_stone'], 'meadow_forest': P['road_dirt'], 'forest_mine': P['road_dirt']}
    for rname, ctrl in ROADS.items():
        pts = catmull(ctrl, step=0.32)
        hw = widths[rname] * 0.52
        mat = mats[rname]
        for i in range(len(pts) - 1):
            p0, p1 = pts[i], pts[i + 1]
            # Leave bridge gap cleanly over meadow creek around (1, -6)
            midx, midy = 0.5 * (p0[0] + p1[0]), 0.5 * (p0[1] + p1[1])
            if 0.1 < midx < 1.9 and -6.8 < midy < -5.2:
                continue
            dx, dy = p1[0] - p0[0], p1[1] - p0[1]
            ln = math.hypot(dx, dy) + 1e-6
            nx, ny = -dy / ln * hw, dx / ln * hw
            z0 = max(terrain_z(p0[0], p0[1]), 0.25) + 0.055
            z1 = max(terrain_z(p1[0], p1[1]), 0.25) + 0.055
            rb.face([
                (p0[0] + nx, p0[1] + ny, z0),
                (p0[0] - nx, p0[1] - ny, z0),
                (p1[0] - nx, p1[1] - ny, z1),
                (p1[0] + nx, p1[1] + ny, z1),
            ], mat)
    rb.done()

build_roads()

# Helper for crisp miniature gable houses matching litna_town_v3 architecture
def mini_house(b, cx, cy, z0, w, d, h, rheight, wall_m, roof_m, win_m, rot_x=False, chimney=False):
    x0, x1 = cx - w / 2, cx + w / 2
    y0, y1 = cy - d / 2, cy + d / 2
    b.box(x0, y0, z0 - 0.35, x1, y1, z0 + h, wall_m)
    # Dark timber corner posts for cozy silhouette
    for tx in (x0, x1):
        for ty in (y0, y1):
            b.box(tx - 0.05, ty - 0.05, z0, tx + 0.05, ty + 0.05, z0 + h + 0.02, P['wood_dk'])
    # Pitched gable roof with crisp overhang!
    oh = 0.22
    zt = z0 + h
    zr = zt + rheight
    if not rot_x:
        # Ridge runs along X
        b.face([(x0 - oh, y0 - oh, zt), (x1 + oh, y0 - oh, zt), (x1 + oh, cy, zr), (x0 - oh, cy, zr)], roof_m)
        b.face([(x0 - oh, cy, zr), (x1 + oh, cy, zr), (x1 + oh, y1 + oh, zt), (x0 - oh, y1 + oh, zt)], roof_m)
        # Gables
        b.face([(x0, y0, zt), (x0, y1, zt), (x0, cy, zr)], wall_m)
        b.face([(x1, y1, zt), (x1, y0, zt), (x1, cy, zr)], wall_m)
    else:
        # Ridge runs along Y
        b.face([(x0 - oh, y0 - oh, zt), (cx, y0 - oh, zr), (cx, y1 + oh, zr), (x0 - oh, y1 + oh, zt)], roof_m)
        b.face([(cx, y0 - oh, zr), (x1 + oh, y0 - oh, zt), (x1 + oh, y1 + oh, zt), (cx, y1 + oh, zr)], roof_m)
        b.face([(x0, y0, zt), (x1, y0, zt), (cx, y0, zr)], wall_m)
        b.face([(x1, y1, zt), (x0, y1, zt), (cx, y1, zr)], wall_m)
    # Visible South (-Y) and East (+X) glowing windows!
    wz0, wz1 = z0 + h * 0.34, z0 + h * 0.72
    for off in (-w * 0.24, w * 0.24):
        b.box(cx + off - 0.14, y0 - 0.04, wz0, cx + off + 0.14, y0 + 0.02, wz1, win_m)
    b.box(x1 - 0.02, cy - 0.14, wz0, x1 + 0.04, cy + 0.14, wz1, win_m)
    if chimney:
        b.box(cx - 0.55, cy + 0.15, zt, cx - 0.15, cy + 0.55, zr + 0.65, P['stone_lt'])


# 4. Landmark 1: litna_town — Red-roof Inn, Chimney, Waterwheel House, 12-blade Wheel, Pier, 2 Cottages!
tb = MB('LitnaTown', 'Ground')
iz = 0.50
# Stone square foundation apron
tb.box(-6.0, -15.6, iz - 0.2, -0.6, -11.4, iz + 0.05, P['road_stone'])
win_m = P['win_lit']
mini_house(tb, -4.0, -14.0, iz, 3.0, 2.2, 1.45, 1.15, P['plaster'], P['inn_roof'], win_m, rot_x=False, chimney=True)
# Waterwheel house hugging the riverbank!
mini_house(tb, -4.8, -11.9, iz, 1.65, 1.45, 1.05, 0.75, P['plaster'], P['inn_roof'], win_m, rot_x=True)
# 2 cozy small cottages framing the town lane
mini_house(tb, -1.7, -13.1, iz, 1.55, 1.35, 0.95, 0.70, P['plaster'], P['inn_roof'], win_m, rot_x=False)
mini_house(tb, -2.1, -15.2, iz, 1.35, 1.20, 0.85, 0.65, P['plaster'], P['inn_roof'], win_m, rot_x=True)
# Ferry wooden pier projecting smoothly onto river!
tb.box(-7.8, -14.28, 0.22, -5.3, -13.52, 0.34, P['deck'])
for px_ in (-7.6, -6.6, -5.6):
    for py_ in (-14.22, -13.58):
        tb.cyl(px_, py_, -0.35, 0.42, 0.06, P['wood_dk'], n=6)
# Warm pier lantern post
tb.box(-7.68, -14.18, 0.34, -7.58, -14.08, 0.96, P['wood_dk'])
tb.box(-7.75, -14.25, 0.96, -7.51, -13.99, 1.18, P['lamp_glow'])
tb.done()

# Separate animated-ready 12-blade Waterwheel object (`LitnaWheel`) clearly visible beside river!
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

# 5. Landmark 2: riverside_meadow — Wooden Arched Bridge + 6 Stepping Stones across Creek!
mb = MB('MeadowBridge', 'Ground')
bx0, by0, bx1, by1 = 0.05, -6.85, 2.05, -5.25
for i in range(8):
    t = i / 8.0
    t2 = (i + 1) / 8.0
    ya = by0 + (by1 - by0) * t
    yb = by0 + (by1 - by0) * t2
    h = 0.72 + 0.28 * math.sin(math.pi * (t + t2) * 0.5)
    mb.box(bx0 + 0.55, ya, h - 0.10, bx1 - 0.55, yb, h, P['deck'])
for rx in (bx0 + 0.55, bx1 - 0.55):
    for ry in (by0 + 0.15, (by0 + by1) * 0.5, by1 - 0.15):
        mb.box(rx - 0.05, ry - 0.05, 0.52, rx + 0.05, ry + 0.05, 1.24, P['wood_dk'])
    mb.box(rx - 0.04, by0 + 0.1, 1.12, rx + 0.04, by1 - 0.1, 1.20, P['wood'])
# 6 crisp flat-topped stepping stones curving across the shallow creek!
for sx_, sy_ in STEPPING_STONES:
    mb.cyl(sx_, sy_, 0.0, 0.42, 0.16, P['step_stone'], n=7)
mb.done()

# 6. Landmark 3: mist_forest — Wooden Boat Landing Jetty + Waterfall Boulder Flanks!
fb = MB('MistForestProps', 'Ground')
# Small boat landing jutting out from East bank at (-1.65, 7.0)
fb.box(-2.15, 6.62, 0.62, -0.55, 7.38, 0.74, P['deck'])
for px_ in (-2.05, -1.25, -0.65):
    for py_ in (6.68, 7.32):
        fb.cyl(px_, py_, 0.10, 0.80, 0.05, P['wood_dk'], n=6)
# Flanking mossy waterfall cliff boulders
for bx_, by_, bz_, br_ in ((-3.25, 9.75, 2.55, 0.72), (-0.75, 9.70, 2.50, 0.68), (-3.15, 9.10, 1.15, 0.55), (-0.85, 9.15, 1.10, 0.52)):
    fb.box(bx_ - br_, by_ - br_ * 0.8, 0.3, bx_ + br_, by_ + br_ * 0.8, bz_, P['rock_grey'])
fb.done()

# 7. Landmark 4: old_mine — Heavy Timber Portal, Dark Cave Opening, Rail Tracks, Ore Cart, Bell Tower, Lantern!
ob_ = MB('OldMineProps', 'Ground')
mz = 3.55
# Flat stone quarry apron so rails & ore cart stand 100% proud above rock!
ob_.box(8.8, 5.6, mz - 0.8, 13.4, 10.6, mz + 0.04, P['rock_grey'])
# Rock buttress framing carved portal facing camera (-Y / -X)
ob_.box(9.6, 8.7, mz - 0.6, 12.4, 10.8, mz + 2.65, P['rock_mine'])
ob_.box(9.95, 8.35, mz, 12.05, 8.85, mz + 2.05, P['wood_dk'])
ob_.box(10.25, 8.26, mz, 11.75, 8.72, mz + 1.72, P['dark_hole'])
# Rail ties & twin iron rails heading straight toward mine yard!
for i in range(8):
    ty = 8.4 - i * 0.34
    ob_.box(10.66, ty - 0.04, mz + 0.04, 11.34, ty + 0.04, mz + 0.11, P['wood_dk'])
for rx_ in (10.82, 11.18):
    ob_.box(rx_ - 0.035, 5.85, mz + 0.09, rx_ + 0.035, 8.5, mz + 0.16, P['iron'])
# Cute timber ore cart parked cleanly at (11.0, 7.15)
ob_.box(10.60, 6.80, mz + 0.24, 11.40, 7.50, mz + 0.82, P['wood'])
ob_.box(10.68, 6.88, mz + 0.72, 11.32, 7.42, mz + 0.90, P['iron'])
for wx_ in (10.72, 11.28):
    for wy_ in (6.92, 7.38):
        ob_.cyl(wx_, wy_, mz + 0.12, mz + 0.28, 0.12, P['iron'], n=8)
# Warm Amber Mine Portal Lantern!
ob_.box(10.02, 8.18, mz, 10.16, 8.32, mz + 1.52, P['wood_dk'])
ob_.box(9.92, 8.08, mz + 1.32, 10.26, 8.42, mz + 1.62, P['lamp_glow'])
# Old Bell Tower perched above right ridge at (12.5, 10.5)
bz = max(terrain_z(12.5, 10.5), 4.05)
ob_.box(12.05, 10.05, bz - 0.5, 12.95, 10.95, bz + 2.0, P['rock_grey'])
for px_ in (12.1, 12.9):
    for py_ in (10.1, 10.9):
        ob_.box(px_ - 0.07, py_ - 0.07, bz + 2.0, px_ + 0.07, py_ + 0.07, bz + 2.95, P['wood_dk'])
ob_.box(11.95, 9.95, bz + 2.95, 13.05, 11.05, bz + 3.25, P['inn_roof'])
ob_.cyl(12.5, 10.5, bz + 2.25, bz + 2.75, 0.26, P['bell_brass'], n=10)
ob_.done()

# 8. Landmark 5: ch2_port — Whitewashed Harbor Houses, Teal Roofs, Striped Lighthouse, Pier!
pb_ = MB('Ch2Port', 'Ground')
pz = 0.40
pb_.box(-16.8, -4.8, pz - 0.3, -13.2, -1.6, pz + 0.06, P['road_stone'])
mini_house(pb_, -14.8, -2.9, pz, 1.95, 1.45, 1.15, 0.85, P['port_wall'], P['port_roof'], win_m, rot_x=False)
mini_house(pb_, -16.1, -3.9, pz, 1.55, 1.25, 0.98, 0.72, P['port_wall'], P['port_roof'], win_m, rot_x=True)
mini_house(pb_, -13.8, -4.0, pz, 1.35, 1.15, 0.88, 0.64, P['port_wall'], P['port_roof'], win_m, rot_x=False)
# Iconic striped miniature lighthouse (-17.1, -5.0)
lx, ly = -17.1, -5.0
lz = max(terrain_z(lx, ly), 0.32)
pb_.cyl(lx, ly, lz - 0.4, lz + 0.75, 0.56, P['port_wall'], n=10)
pb_.cyl(lx, ly, lz + 0.75, lz + 1.45, 0.48, P['red_stripe'], n=10)
pb_.cyl(lx, ly, lz + 1.45, lz + 2.15, 0.42, P['port_wall'], n=10)
pb_.cyl(lx, ly, lz + 2.15, lz + 2.65, 0.36, P['lamp_glow'], n=10)
pb_.cyl(lx, ly, lz + 2.65, lz + 3.12, 0.44, P['port_roof'], n=10)
# Port wooden pier reaching into estuary bay!
pb_.box(-15.4, -7.8, 0.16, -14.6, -4.5, 0.30, P['deck'])
for px_ in (-15.32, -14.68):
    for py_ in (-7.6, -6.4, -5.2):
        pb_.cyl(px_, py_, -0.5, 0.40, 0.06, P['wood_dk'], n=6)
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
        _set_emit(P['win_lit'], 0.05)
        _set_emit(P['lamp_glow'], 0.35)
        world_gradient('#88bef6', '#e4e8ff', .64)
        sun('Morning_sun', (-.68, -.90, 1.04), '#ffeab8', 5.2, 1.0)
        sun('Bounce', (.9, -.5, .38), '#c8f0e6', .48, 60)
        sun('Water_bounce', (.75, -.62, -.42), '#9be6de', .75, 50)
    elif mood == 'sunset':
        _set_emit(P['win_lit'], 0.95)
        _set_emit(P['lamp_glow'], 1.45)
        world_gradient('#aa9de2', '#ffd1a8', .80)
        sun('Low_sun', (.88, -.40, .42), '#ffb462', 4.6, 1.5)
        sun('Bounce', (-.6, -.75, .55), '#bdb4f0', .62, 60)
        point('Litna_glow', (-4.0, -14.0, 1.6), '#ffd08a', 26, .45)
        point('Mine_glow', (10.2, 8.3, 4.7), '#ffbe6b', 22, .35)
        point('Port_glow', (-17.1, -5.0, 3.0), '#ffe3a0', 22, .35)
    else:
        _set_emit(P['win_lit'], 1.35)
        _set_emit(P['lamp_glow'], 2.40)
        world_gradient('#4668be', '#344c94', .52)
        sun('Moon', (-.55, -.80, 1.25), '#b4caff', 1.38, 1.5)
        sun('Bounce', (.8, -.6, .35), '#687fd0', .36, 60)
        point('Litna_glow', (-4.0, -14.0, 1.6), '#ffcf80', 46, .45)
        point('Pier_glow', (-6.9, -13.2, 1.3), '#ffd58c', 22, .30)
        point('Mine_glow', (10.2, 8.3, 4.7), '#ffbe6b', 38, .35)
        point('Port_glow', (-17.1, -5.0, 3.0), '#ffe6a8', 42, .35)


GONE, CAST = ('Nothing_gone',), ('Nothing_cast',)
setup_cycles(W, H, A.spp, transparent=True, exposure=-.04)
if A.live:
    from pvjobs import run
    run(A, globals(), dict(
        gone=GONE, cast=CAST, afloat=(),
        solo={}, poses={}, houses=(),
        dark=.2,
    ))
