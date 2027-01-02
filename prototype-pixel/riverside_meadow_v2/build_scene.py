"""Riverside Meadow v2 — Astra RIVERSIDE_MEADOW_ASTRA.md Blender 5.3.1 true-45° multi-tier diorama (1440x810)!"""
import argparse, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.environ.get('PVKIT') or os.path.join(HERE, '..', '_kit'), HERE]
import bpy
import pvkit
from pvkit import *
import pvparts as pp
from pvparts import *
import pvlive
from pvnature import land, lip, resample
from plan import *

ap = argparse.ArgumentParser()
ap.add_argument('--out', required=True); ap.add_argument('--name', default='t'); ap.add_argument('--spp', type=int, default=18)
ap.add_argument('--mood', default='morning'); ap.add_argument('--px', action='store_true'); ap.add_argument('--walk', action='store_true')
ap.add_argument('--live', default=''); ap.add_argument('--jobs', default=''); ap.add_argument('--save', action='store_true'); ap.add_argument('--solo', default=''); ap.add_argument('--wall', action='store_true')
A = ap.parse_args(sys.argv[sys.argv.index('--') + 1:])
os.makedirs(A.out, exist_ok=True)
pvkit.PIXEL[0] = True

V = View(W, H, CX, CY, 0)
sc = new_scene()
V.make(sc)
P = pal()
P['water'] = water('meadow_river', '#125967', '#238f93', '#61c6b4', rough=.075, wave=.85, glossy=.32)
P['grass'] = flat('grass_meadow', '#78ab52', vary=.08)
P['grass_hi'] = flat('grass_ridge', '#88bb5a', vary=.08)
P['grass_worn'] = flat('grass_worn', '#b9bd78', vary=.07)
P['dirt_path'] = flat('dirt_path', '#c8a674', vary=.06)
P['earth'] = bricks('meadow_earth', '#927256', '#7a5c44', '#564132', .66, .34, .024)
P['shore_gravel'] = flat('shore_gravel', '#bfb89e', vary=.08)
P['deck'] = planks('deck', '#a8784e', '#8f623c', '#603f2b', .24, 2.6)
P['oak_bark'] = flat('oak_bark', '#6a4b38', vary=.09)
P['oak_dk'] = flat('oak_dk', '#2e6149', vary=.08)
P['oak_mid'] = flat('oak_mid', '#4d8e4e', vary=.08)
P['oak_lt'] = flat('oak_lt', '#93c25b', vary=.07)
P['willow_leaf'] = flat('willow_leaf', '#6da665', vary=.08)
P['cedar_dk'] = flat('cedar_dk', '#274f48', vary=.06)
P['picnic_cloth'] = flat('picnic_cloth', '#dce8ee', vary=.05)
P['step_stone'] = flat('step_stone', '#c9c6b4', vary=.06)

# 1. Winding turquoise river plane (WATER_Z = -1.25) — trimmed cleanly to diorama!
b = MB('Water', 'Water')
b.face([(-23.6, -15.8, WATER_Z), (20.6, -15.8, WATER_Z), (20.6, 15.4, WATER_Z), (-23.6, 15.4, WATER_Z)], P['water'])
b.done()

# 2. Clean Cutaway Isometric Meadow Diorama (ZERO infinite ±52m dead grass!)
#    West Litna Bridge Landing (compact landing dock right at portalWest!)
land('WestBank', [(-23.2, -2.2), (-20.0, -2.2), (-20.0, 4.8), (-23.2, 4.8)], WATER_Z - 1.5, MAIN_MEADOW, P['grass'], P['earth'])

# Natural organic sandy islet & curved shore bank
land('SouthBar', [
    (-3.2, -12.6), (-2.2, -14.4), (-0.4, -15.0), (1.8, -14.6),
    (3.0, -13.2), (2.8, -11.6), (1.2, -11.2), (-1.4, -11.2), (-2.8, -11.8),
], WATER_Z - 1.2, SHORE, P['shore_gravel'], P['earth'])

#    Lower Riverside Shore shelf (Z = SHORE = -0.90) hugging main meadow edge!
SHORE_POLY = [
    (-15.2, -2.5), (-13.2, -5.8), (-9.8, -7.2), (-5.8, -8.2),
    (1.2, -8.2), (5.4, -8.2), (9.8, -9.2), (15.2, -10.8),
    (19.5, -6.2), (19.5, -2.0), (-15.2, -2.0),
]
land('ShoreShelf', SHORE_POLY, WATER_Z - 1.3, SHORE, P['shore_gravel'], P['earth'])

#    Main Sunlit Meadow (Z = MAIN_MEADOW = 0.0) — strictly playable meadow footprint!
MAIN_POLY = [
    (-15.0, -2.0), (-13.5, -4.4), (-10.0, -5.6), (-5.8, -6.0),
    (4.8, -6.0), (9.4, -6.8), (15.0, -7.0), (20.2, -4.0),
    (20.2, 14.8), (-15.0, 14.8),
]
land('MainMeadow', MAIN_POLY, WATER_Z - 1.5, MAIN_MEADOW, P['grass'], P['earth'])

#    Upper Oak & Wayshrine Ridge (Z = UPPER_RIDGE = +1.0) — trimmed right past East Cedar Gate!
RIDGE_POLY = [
    (-6.0, 7.0), (0.2, 7.0), (0.2, 4.5), (5.0, 4.5),
    (5.0, 3.0), (14.6, 3.0), (14.6, 6.0), (20.2, 6.0),
    (20.2, 14.8), (-6.0, 14.8),
]
land('UpperRidge', RIDGE_POLY, MAIN_MEADOW - 0.15, UPPER_RIDGE, P['grass_hi'], P['earth'])

# Overhanging lush grass lips framing the river bank & terrace edge!
b = MB('GrassLip', 'Ground')
for line, z in (
    ([(-15.0, -2.0), (-13.5, -4.4), (-10.0, -5.6), (-5.8, -6.0), (-2.0, -6.0)], MAIN_MEADOW),
    ([(1.0, -6.0), (4.8, -6.0), (9.4, -6.8), (15.0, -7.0)], MAIN_MEADOW),
    ([(-6.0, 7.0), (0.2, 7.0), (0.2, 4.5), (5.0, 4.5)], UPPER_RIDGE),
    ([(8.5, 3.0), (14.6, 3.0)], UPPER_RIDGE),
):
    lip(b, resample(line, .55), z, [P['leaf'], P['leaf_lt']], dens=6, w=.11, hang=.34)
b.done()

# 3. Organic sunlit trampled dirt trails & meadow clearing pads (NO boxy beige carpet tiles!)
P['grass_worn'] = flat('grass_worn', '#96be64', vary=.09)
P['dirt_path'] = flat('dirt_path', '#c2a678', vary=.08)

def organic_pad(name, pts, z0, z1, mat):
    pb = MB(name, 'Ground')
    pb.face([(x, y, z1) for x, y in pts], mat)
    pb.done()

organic_pad('PadLanding', [(-15.0,-0.4),(-12.2,-0.8),(-11.2,0.8),(-11.6,2.4),(-13.6,2.8),(-15.0,2.2)], MAIN_MEADOW, MAIN_MEADOW + 0.025, P['dirt_path'])
organic_pad('PadA', [(-11.8,-0.6),(-9.8,-2.1),(-7.2,-1.6),(-6.2,0.8),(-6.8,3.2),(-9.2,3.8),(-11.5,2.6)], MAIN_MEADOW, MAIN_MEADOW + 0.022, P['grass_worn'])
organic_pad('RoadAB', [(-6.8,-0.9),(-3.5,-1.6),(4.2,-1.5),(4.8,-0.2),(3.4,0.4),(-3.2,0.4),(-6.6,0.6)], MAIN_MEADOW, MAIN_MEADOW + 0.028, P['dirt_path'])
organic_pad('PadB', [(-3.8,-4.2),(-1.4,-5.0),(2.8,-4.6),(4.1,-2.6),(3.6,0.4),(1.0,1.4),(-2.8,1.2),(-4.0,-1.2)], MAIN_MEADOW, MAIN_MEADOW + 0.022, P['grass_worn'])
organic_pad('BranchFord', [(-1.8,-6.0),(0.8,-6.0),(0.6,-4.4),(-1.4,-4.4)], MAIN_MEADOW, MAIN_MEADOW + 0.03, P['dirt_path'])
organic_pad('RoadBRidge', [(4.2,-0.8),(8.2,-0.8),(8.6,0.4),(4.4,0.5)], MAIN_MEADOW, MAIN_MEADOW + 0.028, P['dirt_path'])
organic_pad('PadC', [(6.2,4.2),(9.2,3.6),(12.6,4.6),(13.2,7.6),(12.0,9.8),(8.6,10.2),(6.0,8.2)], UPPER_RIDGE, UPPER_RIDGE + 0.022, P['grass_worn'])
organic_pad('RoadEast', [(12.6,7.1),(19.4,7.1),(19.4,9.8),(12.6,9.8)], UPPER_RIDGE, UPPER_RIDGE + 0.03, P['dirt_path'])
organic_pad('RoadShrine', [(-4.4,7.1),(6.4,7.1),(6.4,8.6),(-4.4,8.6)], UPPER_RIDGE, UPPER_RIDGE + 0.026, P['dirt_path'])

# 4. Natural Stone Staircases (2) + Smooth Grass Ramp (1) + 5 Stepping Stones across Ford!
b = MB('Stairs', 'Ground')
stairs(b, P, SHORE_STAIRS[0], SHORE_STAIRS[1], SHORE_STAIRS[2], SHORE_STAIRS[3], SHORE, MAIN_MEADOW, '+y')
stairs(b, P, RIDGE_STAIRS[0], RIDGE_STAIRS[1], RIDGE_STAIRS[2], RIDGE_STAIRS[3], MAIN_MEADOW, UPPER_RIDGE, '+y')
b.done()

# Smooth walkable grass/earth ramp connecting Main Meadow to Wayshrine Ridge!
rb = MB('RidgeRamp', 'Ground')
rx0, ry0, rx1, ry1 = RIDGE_RAMP
n_r = 8
for i in range(n_r):
    ya = ry0 + (ry1 - ry0) * i / n_r
    yb = ry0 + (ry1 - ry0) * (i + 1) / n_r
    za, zb = ramp_z(ya), ramp_z(yb)
    rb.face([(rx0, ya, za), (rx1, ya, za), (rx1, yb, zb), (rx0, yb, zb)], P['grass_worn'])
    rb.face([(rx0, ya, MAIN_MEADOW - 0.1), (rx0, ya, za), (rx0, yb, zb), (rx0, yb, MAIN_MEADOW - 0.1)], P['earth'])
    rb.face([(rx1, ya, MAIN_MEADOW - 0.1), (rx1, yb, zb), (rx1, yb, MAIN_MEADOW - 0.1), (rx1, ya, za)], P['earth'])
rb.done()

# 5 flat-topped river stepping stones across the shallow ford!
sb = MB('SteppingStones', 'Ground')
for x, y, tz, sw, sd in STEPPING_STONES:
    sb.box(x - sw / 2, y - sd / 2, WATER_Z - 0.6, x + sw / 2, y + sd / 2, tz, P['step_stone'], P['stone_lt'])
sb.done()

# 5. West Arched Wooden Bridge (EXACT Litna Town v3 bridge_z curve & dimensions!)
b = MB('Bridge', 'Ground')
n = 10
for i in range(n):
    xa, xb = -20.0 + 5.0 * i / n, -20.0 + 5.0 * (i + 1) / n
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

# 6. Stepping stones & natural islet rim rocks (Hero Oak & Willow rendered with lush _kit pixel-art trees in place.py — ZERO low-poly soccer balls!)
#    Keep only a subtle mossy boulder base & stone lip around the islet edge so everything blends organically!
ir = MB('IsletRim', 'Ground')
for x, y, r in ((-2.4, -12.8, 0.45), (1.8, -14.1, 0.52), (-0.8, -14.5, 0.38)):
    ir.box(x - r, y - r, SHORE - 0.1, x + r, y + r, SHORE + 0.22, P['stone_lt'])
ir.done()

# 8. Old Stone Wayshrine + Picnic Blanket + Mossy Fallen Log + Broken Pasture Fences + East Cedar Gate!
sb = MB('StoryProps', 'Ground')
# Wayshrine
sx, sy, sz = WAYSHRINE
sb.box(sx - 0.68, sy - 0.68, sz, sx + 0.68, sy + 0.68, sz + 0.36, P['stone_lt'])
sb.box(sx - 0.45, sy - 0.45, sz + 0.36, sx + 0.45, sy + 0.45, sz + 1.25, P['rampart'])
sb.box(sx - 0.72, sy - 0.72, sz + 1.25, sx + 0.72, sy + 0.72, sz + 1.52, P['stone_lt'])
sb.box(sx - 0.32, sy - 0.32, sz + 1.52, sx + 0.32, sy + 0.32, sz + 1.72, P['oak_dk'])
# Shrine wooden lantern post
lx, ly, lz = SHRINE_LANTERN
sb.box(lx - 0.08, ly - 0.08, lz, lx + 0.08, ly + 0.08, lz + 1.02, P['wood_dk'])
# Picnic blanket on upper ridge
px, py, pz = PICNIC
sb.box(px - 0.9, py - 0.62, pz + 0.01, px + 0.9, py + 0.62, pz + 0.05, P['picnic_cloth'])
# Mossy fallen log
fx, fy, fz = FALLEN_LOG
sb.tube([(fx - 1.5, fy, fz + 0.24), (fx + 1.5, fy + 0.18, fz + 0.24)], 0.28, P['oak_bark'], n=8)
sb.box(fx - 0.6, fy - 0.18, fz + 0.42, fx + 0.5, fy + 0.22, fz + 0.52, P['oak_mid'])
# Broken pasture fences around Encounter B + Ridge Fence
for xa, ya, xb, yb in FENCES_B:
    horiz = abs(xb - xa) >= abs(yb - ya)
    cnt = max(2, int((abs(xb - xa) if horiz else abs(yb - ya)) / 1.1) + 1)
    for i in range(cnt):
        t = i / max(1, cnt - 1)
        x, y = xa + (xb - xa) * t, ya + (yb - ya) * t
        sb.box(x - 0.06, y - 0.06, MAIN_MEADOW, x + 0.06, y + 0.06, MAIN_MEADOW + 0.78 + (i % 2) * 0.08, P['wood_dk'])
    for z in (0.32, 0.62):
        sb.box(xa - 0.04, ya - 0.04, MAIN_MEADOW + z, xb + 0.04, yb + 0.04, MAIN_MEADOW + z + 0.08, P['wood_lt'])
for i in range(4):
    x = RIDGE_FENCE[0] + i * 1.1
    sb.box(x - 0.06, RIDGE_FENCE[1] - 0.06, UPPER_RIDGE, x + 0.06, RIDGE_FENCE[1] + 0.06, UPPER_RIDGE + 0.72 + (i % 2) * 0.14, P['wood_dk'])
sb.box(RIDGE_FENCE[0], RIDGE_FENCE[1] - 0.04, UPPER_RIDGE + 0.36, RIDGE_FENCE[0] + 3.3, RIDGE_FENCE[1] + 0.04, UPPER_RIDGE + 0.45, P['wood_lt'])
# East Cedar Gate (Portal to Mist Forest!)
gx0, gy0, gx1, gy1 = CEDAR_GATE
for gy in (gy0, gy1):
    sb.box(gx0, gy - 0.18, UPPER_RIDGE, gx0 + 0.38, gy + 0.18, UPPER_RIDGE + 2.75, P['wood_dk'])
sb.box(gx0 - 0.12, gy0 - 0.45, UPPER_RIDGE + 2.55, gx0 + 0.52, gy1 + 0.45, UPPER_RIDGE + 2.95, P['cedar_dk'])
sb.box(gx0 + 0.05, gy0 - 0.15, UPPER_RIDGE + 2.15, gx0 + 0.35, gy1 + 0.15, UPPER_RIDGE + 2.38, P['wood'])
sb.done()


def light(mood):
    pvlive.clear_lights()
    if mood == 'morning':
        world_gradient('#88bef6', '#e4e8ff', .64)
        sun('Morning_sun', (-.68, -.90, 1.04), '#ffeab8', 5.2, 1.0)
        sun('Bounce', (.9, -.5, .38), '#c8f0e6', .45, 60)
        sun('Water_bounce', (.75, -.62, -.42), '#9be6de', .75, 50)
    elif mood == 'sunset':
        world_gradient('#aa9de2', '#ffd1a8', .80)
        sun('Low_sun', (.88, -.40, .42), '#ffb462', 4.6, 1.5)
        sun('Bounce', (-.6, -.75, .55), '#bdb4f0', .60, 60)
        point('Wayshrine_glow', (SHRINE_LANTERN[0], SHRINE_LANTERN[1], UPPER_RIDGE + 0.95), '#ffd08a', 18, .22)
    else:
        world_gradient('#4668be', '#344c94', .52)
        sun('Moon', (-.55, -.80, 1.25), '#b4caff', 1.30, 1.5)
        sun('Bounce', (.8, -.6, .35), '#687fd0', .32, 60)
        point('Wayshrine_glow', (SHRINE_LANTERN[0], SHRINE_LANTERN[1], UPPER_RIDGE + 0.95), '#ffd08a', 32, .22)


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
    }, (-21, -15, 20, 14), os.path.join(A.out, A.name + '_walk.json'), wet=('Water',), items=A.live or None)
    sys.exit(0)

setup_cycles(W, H, A.spp, transparent=True, exposure=-.04)
if A.live:
    from pvjobs import run
    run(A, globals(), dict(
        gone=GONE, cast=CAST, afloat=(),
        solo={}, poses={}, houses=(),
        dark=.2,
    ))
