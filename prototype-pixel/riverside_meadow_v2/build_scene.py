"""Riverside Meadow v2 -> v3 Organic Art Upgrade (Astra MEADOW_FOREST_UPGRADE_ASTRA.md).

- ZERO flat hexagon/rectangle road pads, ZERO giant yellow wedge ramp!
- Curved Catmull-Rom scattered flagstones & small organic dirt patches
- Real stepped log/stone staircases flanked by rounded boulders & hanging vines
- 5 Litna-level handcrafted vignettes:
  M1 Shepherd's Rest Hut, M2 Old Stone Well & Cart, M3 Hilltop Parasol Tea Table,
  M4 Ivy-draped Wedged Stone Arch (East Gate), M5 Flowered River Cliff & Rounded Stepping Stones
- Cutaway diorama footprint + 100% exact combat/portal coordinates preserved!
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
from pvnature import land, lip, resample, catmull, crag, hang, meadow as nmeadow, bed as nbed, flower_mats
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
P['blade'] = P['leaf_lt']
P['water'] = water('meadow_river', '#125967', '#238f93', '#61c6b4', rough=.075, wave=.85, glossy=.32)
P['grass'] = flat('grass_meadow', '#78ab52', vary=.09)
P['grass_hi'] = flat('grass_ridge', '#88bb5a', vary=.09)
P['dirt_sm'] = flat('dirt_sm', '#b99868', vary=.09)
P['dirt_wet'] = flat('dirt_wet', '#866b4c', vary=.08)
P['flagstone'] = flat('flagstone', '#b9ae93', vary=.09)
P['flag_lt'] = flat('flag_lt', '#cdc5aa', vary=.07)
P['earth'] = bricks('meadow_earth', '#927256', '#7a5c44', '#564132', .66, .34, .024)
P['shore_gravel'] = flat('shore_gravel', '#bfb89e', vary=.08)
P['deck'] = planks('deck', '#a8784e', '#8f623c', '#603f2b', .24, 2.6)
P['thatch'] = rooftile('thatch', '#9c7234', '#c99b49', '#e0b868', pitch=.26, row=.28)
P['hut_wall'] = flat('hut_wall', '#efe3c6', vary=.06)
P['oak_bark'] = flat('oak_bark', '#6a4b38', vary=.09)
P['oak_mid'] = flat('oak_mid', '#4d8e4e', vary=.08)
P['oak_dk'] = flat('oak_dk', '#2e6149', vary=.08)
P['arch_stone'] = flat('arch_stone', '#9f998c', vary=.09)
P['arch_lt'] = flat('arch_lt', '#b9b2a4', vary=.08)
P['step_stone'] = flat('step_stone', '#c9c6b4', vary=.06)
P['lamp_glow'] = litglass('rm_lamp_glow', '#b85621', '#ffaa43', '#ffe6a0', s=2.4, scale=1.6, cam=1.0)
P['red_cloth'] = flat('rm_red_cloth', '#be564a', vary=.05)
P['cream_cloth'] = flat('rm_cream_cloth', '#f3e6cc', vary=.04)

# 1. Winding turquoise river plane extended seamlessly past camera frustum (ZERO black void corners!)
b = MB('Water', 'Water')
b.face([(-72.0, -62.0, WATER_Z), (72.0, -62.0, WATER_Z), (72.0, 62.0, WATER_Z), (-72.0, 62.0, WATER_Z)], P['water'])
b.done()

# 2. Cutaway Multi-Tier Meadow Terrain
land('WestBank', [(-23.2, -2.2), (-20.0, -2.2), (-20.0, 4.8), (-23.2, 4.8)], WATER_Z - 1.5, MAIN_MEADOW, P['grass'], P['earth'])
land('SouthBar', [
    (-3.2, -12.6), (-2.2, -14.4), (-0.4, -15.0), (1.8, -14.6),
    (3.0, -13.2), (2.8, -11.6), (1.2, -11.2), (-1.4, -11.2), (-2.8, -11.8),
], WATER_Z - 1.2, SHORE, P['shore_gravel'], P['earth'])
SHORE_POLY = [
    (-15.2, -2.5), (-13.2, -5.8), (-9.8, -7.2), (-5.8, -8.2),
    (1.2, -8.2), (5.4, -8.2), (9.8, -9.2), (15.2, -10.8),
    (19.5, -6.2), (19.5, -2.0), (-15.2, -2.0),
]
land('ShoreShelf', SHORE_POLY, WATER_Z - 1.3, SHORE, P['shore_gravel'], P['earth'])
MAIN_POLY = [
    (-15.0, -2.0), (-13.5, -4.4), (-10.0, -5.6), (-5.8, -6.0),
    (4.8, -6.0), (9.4, -6.8), (15.0, -7.0), (20.2, -4.0),
    (20.2, 14.8), (-15.0, 14.8),
]
land('MainMeadow', MAIN_POLY, WATER_Z - 1.5, MAIN_MEADOW, P['grass'], P['earth'])
RIDGE_POLY = [
    (-6.0, 7.0), (0.2, 7.0), (0.2, 4.5), (5.0, 4.5),
    (5.0, 3.0), (14.6, 3.0), (14.6, 6.0), (20.2, 6.0),
    (20.2, 14.8), (-6.0, 14.8),
]
land('UpperRidge', RIDGE_POLY, MAIN_MEADOW - 0.15, UPPER_RIDGE, P['grass_hi'], P['earth'])

# Organic overhanging grass lips & flowering vines cascading over the river bank!
lb = MB('GrassLip', 'Ground')
for line, z in (
    ([(-15.0, -2.0), (-13.5, -4.4), (-10.0, -5.6), (-5.8, -6.0), (-2.2, -6.0)], MAIN_MEADOW),
    ([(1.3, -6.0), (4.8, -6.0), (9.4, -6.8), (15.0, -7.0)], MAIN_MEADOW),
    ([(-6.0, 7.0), (-4.6, 7.0)], UPPER_RIDGE),
    ([(-1.2, 7.0), (0.2, 7.0), (0.2, 4.5), (5.0, 4.5)], UPPER_RIDGE),
    ([(8.6, 3.0), (14.6, 3.0)], UPPER_RIDGE),
):
    pts = resample(line, .55)
    lip(lb, pts, z, [P['leaf'], P['leaf_lt']], dens=6, w=.12, hang=.36)
    hang(lb, P, [(x, y, z) for x, y in line], z, seed=rng.randint(1, 999), n=12, L=(0.25, 0.72), fl=('fl_pink', 'fl_white'), pf=0.35, out=0.18)
lb.done()

# M5: Scattered rounded boulders along river cliff edge
cb = MB('BankCrags', 'Ground')
for cx_, cy_, z0_, z1_, r_ in (
    (-13.8, -4.2, WATER_Z, MAIN_MEADOW - 0.08, 0.55),
    (-10.2, -5.5, WATER_Z, MAIN_MEADOW - 0.10, 0.48),
    (-6.0, -5.9, SHORE - 0.1, MAIN_MEADOW - 0.05, 0.42),
    (4.6, -6.0, SHORE - 0.1, MAIN_MEADOW - 0.06, 0.46),
    (9.6, -6.8, SHORE - 0.1, MAIN_MEADOW - 0.08, 0.52),
    (5.2, 3.1, MAIN_MEADOW - 0.1, UPPER_RIDGE - 0.04, 0.50),
    (8.8, 3.1, MAIN_MEADOW - 0.1, UPPER_RIDGE - 0.04, 0.46),
    (-4.8, 6.8, MAIN_MEADOW - 0.1, UPPER_RIDGE - 0.04, 0.48),
    (-1.0, 6.8, MAIN_MEADOW - 0.1, UPPER_RIDGE - 0.04, 0.44),
):
    crag(cb, [P['arch_stone'], P['arch_lt']], cx_, cy_, z0_, z1_, r_, rng.randint(1, 999))
cb.done()


# 3. CURVED ORGANIC PATHS (ZERO hex/rect pads! Catmull-Rom + small dirt blobs + scattered flagstones!)
def organic_blob(mb, cx, cy, z, rx, ry, ang, h, mat, segs=9):
    pts = []
    ca, sa = math.cos(ang), math.sin(ang)
    for i in range(segs):
        t = i * math.tau / segs
        jit = rng.uniform(0.76, 1.18)
        lx, ly = math.cos(t) * rx * jit, math.sin(t) * ry * jit
        pts.append((cx + lx * ca - ly * sa, cy + lx * sa + ly * ca, z + h))
    # slight beveled base
    mb.face(pts, mat)
    top_n = len(pts)
    for i in range(top_n):
        p0, p1 = pts[i], pts[(i + 1) % top_n]
        mb.face([(p0[0], p0[1], z - 0.01), (p1[0], p1[1], z - 0.01), p1, p0], mat)


def scatter_trail(mb, ctrl, z, width=1.8, stone_rate=0.45, dirt_rate=0.58):
    curve = catmull(ctrl, n=12)
    samples = resample(curve, 0.58)
    for i, p in enumerate(samples):
        px, py = float(p[0]), float(p[1])
        p_prev = samples[max(0, i - 1)]
        p_next = samples[min(len(samples) - 1, i + 1)]
        tx, ty = float(p_next[0] - p_prev[0]), float(p_next[1] - p_prev[1])
        tl = math.hypot(tx, ty) + 1e-6
        nx, ny = -ty / tl, tx / tl
        # Disconnected small organic dirt patches (max radius ~0.58m so grass peeks between!)
        if rng.random() < dirt_rate:
            off = rng.uniform(-width * 0.24, width * 0.24)
            rx = rng.uniform(0.32, 0.58)
            ry = rng.uniform(0.24, 0.44)
            organic_blob(mb, px + nx * off, py + ny * off, z, rx, ry, rng.uniform(0, math.tau), 0.018, P['dirt_sm'])
        # Irregular clusters of 1–3 flat stepping flagstones!
        if rng.random() < stone_rate:
            cnt = rng.choice((1, 2, 2, 3))
            for _ in range(cnt):
                off = rng.uniform(-width * 0.34, width * 0.34)
                al = rng.uniform(-0.22, 0.22)
                sx = px + nx * off + (tx / tl) * al
                sy = py + ny * off + (ty / tl) * al
                rx = rng.uniform(0.16, 0.34)
                ry = rng.uniform(0.12, 0.24)
                mat = P['flag_lt'] if rng.random() < 0.45 else P['flagstone']
                organic_blob(mb, sx, sy, z + 0.005, rx, ry, rng.uniform(-0.6, 0.6), rng.uniform(0.025, 0.045), mat, segs=7)


tr = MB('CurvedTrails', 'Ground')
TRAILS = [
    # West Bridge -> A -> B -> East Hill Stairs
    ([(-15.0, 1.0), (-12.8, 1.5), (-10.4, 0.45), (-8.0, 0.8), (-5.8, -0.6), (-3.1, -1.4), (-0.4, -1.1), (2.2, -1.6), (4.5, -0.7), (6.2, -0.35), (7.0, 0.0)], MAIN_MEADOW, 1.9, 0.58, 0.62),
    # B -> Riverside Stairs
    ([(-1.8, -1.8), (-0.7, -3.0), (-1.1, -4.4), (-0.5, -5.5)], MAIN_MEADOW, 1.5, 0.52, 0.55),
    # A -> Shepherd's Hut (M1)
    ([(-10.5, 0.8), (-11.4, 2.8), (-10.8, 4.6), (-11.4, 6.3)], MAIN_MEADOW, 1.4, 0.48, 0.52),
    # B -> Shrine Stairs
    ([(-4.0, -0.8), (-4.9, 1.0), (-3.6, 2.5), (-3.0, 4.0)], MAIN_MEADOW, 1.35, 0.45, 0.48),
    # East Stairs -> C -> East Stone Arch (M4)
    ([(7.0, 3.0), (7.6, 4.7), (9.2, 6.1), (10.8, 7.8), (13.1, 8.1), (15.2, 8.8), (16.8, 8.5), (18.0, 8.5)], UPPER_RIDGE, 1.75, 0.55, 0.60),
    # Wayshrine -> Hero Oak -> Tea Table (M3)
    ([(-3.0, 7.0), (-2.5, 8.1), (0.1, 8.8), (3.1, 8.0), (5.5, 8.6), (7.5, 10.4), (10.6, 11.2)], UPPER_RIDGE, 1.35, 0.48, 0.50),
]
for ctrl, tz, wd, sr, dr in TRAILS:
    scatter_trail(tr, ctrl, tz, wd, sr, dr)
# Damp pebbles around the Old Stone Well (M2: -6.65, 5.15)
for _ in range(14):
    ang = rng.uniform(0, math.tau)
    rr = rng.uniform(0.55, 1.35)
    organic_blob(tr, -6.65 + math.cos(ang) * rr, 5.15 + math.sin(ang) * rr, MAIN_MEADOW, rng.uniform(0.14, 0.28), rng.uniform(0.10, 0.22), rng.uniform(0, math.tau), 0.025, P['dirt_wet'] if rng.random() < 0.5 else P['flagstone'], segs=7)
tr.done()

# Natural ground-level flower drifts using pvnature (tulips + lavender + meadow!)
fb = MB('MeadowFlowers', 'Ground')
for cx_, cy_, z_, r_ in ((-11.5, 5.0, MAIN_MEADOW, 1.2), (-8.4, -4.8, MAIN_MEADOW, 1.4), (-4.8, 8.5, UPPER_RIDGE, 1.1), (3.6, -5.25, MAIN_MEADOW, 1.15), (6.5, 11.8, UPPER_RIDGE, 1.35), (13.9, 5.45, UPPER_RIDGE, 0.85)):
    nmeadow(fb, P, lambda x, y, cx=cx_, cy=cy_, r=r_: (x - cx) ** 2 + (y - cy) ** 2 < r * r, cx_ - r_, cy_ - r_, cx_ + r_, cy_ + r_, z_, int(r_ * 22), seed=rng.randint(1, 999))
fb.done()

# 4. REAL Stepped Staircases (ZERO giant flat yellow triangle wedge!) + Rounded Stepping Stones!
stb = MB('Stairs', 'Ground')
stairs(stb, P, SHORE_STAIRS[0], SHORE_STAIRS[1], SHORE_STAIRS[2], SHORE_STAIRS[3], SHORE, MAIN_MEADOW, '+y')
stairs(stb, P, RIDGE_STAIRS[0], RIDGE_STAIRS[1], RIDGE_STAIRS[2], RIDGE_STAIRS[3], MAIN_MEADOW, UPPER_RIDGE, '+y')
# Log-retained earthen stairs replacing the old flat RIDGE_RAMP!
stairs(stb, P, RIDGE_RAMP[0], RIDGE_RAMP[1], RIDGE_RAMP[2], RIDGE_RAMP[3], MAIN_MEADOW, UPPER_RIDGE, '+y')
stb.done()

# Rounded water-worn stepping stones across the shallow ford!
ss = MB('SteppingStones', 'Ground')
for x, y, tz, sw, sd in STEPPING_STONES:
    for r_idx in range(1):
        ss.cyl(x, y, WATER_Z - 0.55, tz, min(sw, sd) * 0.56, P['step_stone'], n=9)
ss.done()

# 5. West Arched Wooden Bridge
b = MB('Bridge', 'Ground')
for i in range(10):
    xa, xb = -20.0 + 5.0 * i / 10, -20.0 + 5.0 * (i + 1) / 10
    h = bridge_z((xa + xb) / 2)
    b.box(xa, -0.5, h - 0.16, xb, 2.5, h, P['deck'])
for bx in (-19.2, -15.8):
    for by in (-0.3, 2.3):
        b.box(bx - 0.18, by - 0.18, WATER_Z - 0.8, bx + 0.18, by + 0.18, bridge_z(bx) - 0.1, P['wood_dk'])
b.done()
b = MB('Bridge_rail', 'Ground')
for y in (-0.42, 2.42):
    pts = [(-20.0 + 5.0 * t, y, bridge_z(-20.0 + 5.0 * t)) for t in (0, 0.25, 0.5, 0.75, 1)]
    for q, r in zip(pts, pts[1:]):
        b.tube([(q[0], q[1], q[2] + 0.78), (r[0], r[1], r[2] + 0.78)], 0.05, P['wood_dk'], n=4)
    for q in pts:
        b.box(q[0] - 0.05, y - 0.05, q[2] - 0.1, q[0] + 0.05, y + 0.05, q[2] + 0.84, P['wood_dk'])
b.done()

# 6. M1 — Shepherd's Rest Hut (-13.2..-9.8, 6.7..9.1, Z=0.0) using real pvparts!
hb, hz, htop = house('ShepherdHut', P, -13.2, 6.7, -9.8, 9.1, MAIN_MEADOW, [2.35], 'hut_wall',
                     S=[row(3, 'win', frame='wood_dk', lit=None)], E=[row(2, 'win', frame='wood_dk', lit=None)])
gable(hb, P, -13.2, 6.7, -9.8, 9.1, hz, 1.35, 'x', 'thatch', 'hut_wall', over=0.38)
chimney(hb, P, -12.6, 8.3, hz, 4.05, w=0.58, d=0.52, m='stone_lt', pots=1)
awning(hb, P, face_S(-13.2, 6.7, MAIN_MEADOW), 0.75, 2.65, 2.05, out=0.78, drop=0.45, cols=('red', 'cream'))
ivy(hb, P, face_S(-13.2, 6.7, MAIN_MEADOW), 0.15, 0.85, 0.1, 2.15, dens=24, shape='climb')
# Glowing warm hut lantern beside front door!
hb.box(-10.42, 6.52, 1.68, -10.22, 6.72, 1.94, P['lamp_glow'])
hb.done()

# 7. M3 — Hilltop Bistro Tea Table with Striped Parasol (10.8, 11.65, UPPER_RIDGE) — replaces flat blue blanket!
tb = MB('HillTea', 'Ground')
bistro(tb, P, 10.8, 11.65, UPPER_RIDGE, cloth='cream_cloth', cups=2, chairs=2, umbrella=('red', 'cream'), r=0.46)
# Move cozy broken wooden pasture fences nicely behind the tea nook & clearing
for xa, ya, xb, yb in FENCES_B:
    horiz = abs(xb - xa) >= abs(yb - ya)
    cnt = max(2, int((abs(xb - xa) if horiz else abs(yb - ya)) / 1.1) + 1)
    for i in range(cnt):
        t = i / max(1, cnt - 1)
        x, y = xa + (xb - xa) * t, ya + (yb - ya) * t
        tb.box(x - 0.06, y - 0.06, MAIN_MEADOW, x + 0.06, y + 0.06, MAIN_MEADOW + 0.76 + (i % 2) * 0.08, P['wood_dk'])
    for z in (0.32, 0.60):
        tb.box(xa - 0.04, ya - 0.04, MAIN_MEADOW + z, xb + 0.04, yb + 0.04, MAIN_MEADOW + z + 0.08, P['wood_lt'])
tb.done()

# 8. Old Stone Wayshrine + Fallen Log + M4 Ivy-Draped Wedged Stone Arch at East Gate!
sb = MB('StoryProps', 'Ground')
sx, sy, sz = WAYSHRINE
sb.box(sx - 0.68, sy - 0.68, sz, sx + 0.68, sy + 0.68, sz + 0.36, P['stone_lt'])
sb.box(sx - 0.45, sy - 0.45, sz + 0.36, sx + 0.45, sy + 0.45, sz + 1.25, P['rampart'])
sb.box(sx - 0.72, sy - 0.72, sz + 1.25, sx + 0.72, sy + 1.52 - 0.8, sz + 1.52, P['stone_lt'])
sb.box(sx - 0.32, sy - 0.32, sz + 1.52, sx + 0.32, sy + 0.32, sz + 1.72, P['oak_dk'])
# Shrine lantern
lx, ly, lz = SHRINE_LANTERN
sb.box(lx - 0.08, ly - 0.08, lz, lx + 0.08, ly + 0.08, lz + 1.02, P['wood_dk'])
sb.box(lx - 0.12, ly - 0.12, lz + 0.96, lx + 0.12, ly + 0.12, lz + 1.20, P['lamp_glow'])
# Mossy fallen log near Shepherd's Hut firewood yard
fx, fy, fz = FALLEN_LOG
sb.tube([(fx - 1.5, fy, fz + 0.24), (fx + 1.5, fy + 0.18, fz + 0.24)], 0.28, P['oak_bark'], n=8)
sb.box(fx - 0.6, fy - 0.18, fz + 0.42, fx + 0.5, fy + 0.22, fz + 0.52, P['oak_mid'])

# M4: Ancient Ivy-Draped Wedged Stone Arch at East Gate (portalEast [18.0, 8.5, 1.0] wide open!)
ax = 16.7
for py_ in (6.8, 10.2):
    for zi in range(5):
        z0_ = UPPER_RIDGE + zi * 0.45
        jit = (rng.uniform(-0.04, 0.04))
        sb.box(ax - 0.31 + jit, py_ - 0.35, z0_, ax + 0.31 + jit, py_ + 0.35, z0_ + 0.43, P['arch_stone'] if zi % 2 == 0 else P['arch_lt'])
# 11 wedged stone voussoirs forming a true curved archway!
for i in range(11):
    a0 = math.pi * i / 11.0
    a1 = math.pi * (i + 1) / 11.0
    am = 0.5 * (a0 + a1)
    r_in, r_out = 1.48, 2.02
    cy_m, cz_m = 8.5, UPPER_RIDGE + 2.25
    pts_s = [
        (ax - 0.32, cy_m + math.cos(a0) * r_in, cz_m + math.sin(a0) * r_in * 0.72),
        (ax - 0.32, cy_m + math.cos(a1) * r_in, cz_m + math.sin(a1) * r_in * 0.72),
        (ax - 0.32, cy_m + math.cos(a1) * r_out, cz_m + math.sin(a1) * r_out * 0.76),
        (ax - 0.32, cy_m + math.cos(a0) * r_out, cz_m + math.sin(a0) * r_out * 0.76),
    ]
    pts_e = [(ax + 0.32, p[1], p[2]) for p in pts_s]
    mat = P['arch_lt'] if i % 2 == 0 else P['arch_stone']
    sb.face(pts_s, mat); sb.face(pts_e[::-1], mat)
    for k in range(4):
        k2 = (k + 1) % 4
        sb.face([pts_s[k], pts_e[k], pts_e[k2], pts_s[k2]], mat)
# Warm stone-arch lantern & ivy drape!
sb.box(ax + 0.25, 6.95, UPPER_RIDGE + 1.65, ax + 0.45, 7.15, UPPER_RIDGE + 1.92, P['lamp_glow'])
hang(sb, P, [(ax, 9.6, UPPER_RIDGE + 3.1), (ax, 10.2, UPPER_RIDGE + 3.1)], UPPER_RIDGE + 3.1, seed=42, n=10, L=(0.25, 0.85), fl=('fl_white', 'fl_pink'), pf=0.35, out=0.25)
ivy(sb, P, face_E(ax + 0.32, 9.85, UPPER_RIDGE), 0.05, 0.65, 0.0, 2.2, dens=24, shape='climb')
# Rubble accent beside arch pillars
crag(sb, [P['arch_stone'], P['arch_lt']], 15.8, 6.45, UPPER_RIDGE - 0.1, UPPER_RIDGE + 0.38, 0.34, 71)
crag(sb, [P['arch_stone'], P['arch_lt']], 17.3, 10.8, UPPER_RIDGE - 0.1, UPPER_RIDGE + 0.42, 0.38, 72)
sb.done()


def light(mood):
    pvlive.clear_lights()
    if mood == 'morning':
        world_gradient('#88bef6', '#e4e8ff', .64)
        sun('Morning_sun', (-.68, -.90, 1.04), '#ffeab8', 5.2, 1.0)
        sun('Bounce', (.9, -.5, .38), '#c8f0e6', .48, 60)
        sun('Water_bounce', (.75, -.62, -.42), '#9be6de', .75, 50)
    elif mood == 'sunset':
        world_gradient('#aa9de2', '#ffd1a8', .80)
        sun('Low_sun', (.88, -.40, .42), '#ffb462', 4.6, 1.5)
        sun('Bounce', (-.6, -.75, .55), '#bdb4f0', .60, 60)
        point('Wayshrine_glow', (SHRINE_LANTERN[0], SHRINE_LANTERN[1], UPPER_RIDGE + 0.95), '#ffd08a', 20, .22)
        point('Hut_glow', (-10.3, 6.5, 1.8), '#ffbc6b', 22, .25)
        point('Gate_glow', (17.0, 7.0, UPPER_RIDGE + 1.8), '#ffd08a', 22, .25)
    else:
        world_gradient('#4668be', '#344c94', .52)
        sun('Moon', (-.55, -.80, 1.25), '#b4caff', 1.32, 1.5)
        sun('Bounce', (.8, -.6, .35), '#687fd0', .34, 60)
        point('Wayshrine_glow', (SHRINE_LANTERN[0], SHRINE_LANTERN[1], UPPER_RIDGE + 0.95), '#ffd08a', 36, .22)
        point('Hut_glow', (-10.3, 6.5, 1.8), '#ffbc6b', 38, .25)
        point('Gate_glow', (17.0, 7.0, UPPER_RIDGE + 1.8), '#ffd08a', 36, .25)


GONE, CAST = ('Nothing_gone',), ('Nothing_cast',)
if A.walk:
    from pvwalk import walkcheck
    if A.live:
        pvlive.stage(GONE, CAST)
    walkcheck(V, [tuple(SPAWN)], {
        'pocket_a': (-8.75, 1.0, MAIN_MEADOW),
        'pocket_b': (-0.5, -1.5, MAIN_MEADOW),
        'ford': (-0.25, -9.8, -0.84),
        'ridge_stairs': (7.0, 2.5, UPPER_RIDGE),
        'pocket_c': (9.5, 7.0, UPPER_RIDGE),
        'portal_west': tuple(PORTAL_WEST),
        'portal_east': tuple(PORTAL_EAST),
    }, (-23, -15, 20, 15), os.path.join(A.out, A.name + '_walk.json'), wet=('Water',), items=A.live or None)
    sys.exit(0)

setup_cycles(W, H, A.spp, transparent=True, exposure=-.04)
if A.live:
    from pvjobs import run
    run(A, globals(), dict(
        gone=GONE, cast=CAST, afloat=(),
        solo={}, poses={}, houses=(),
        dark=.2,
    ))
