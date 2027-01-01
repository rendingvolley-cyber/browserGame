"""Mossvale Valley v2 (1280x720 true 45-deg seamless world):
Uses the EXACT real Heron Mill architecture (angled gable roof, shutters, quay, 12-paddle wheel, boat, arched bridge)
seamlessly connected across the east bank to the towering twin-arch Sluice Gate Boss Arena."""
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
ap.add_argument('--out', required=True); ap.add_argument('--name', default='t'); ap.add_argument('--spp', type=int, default=20)
ap.add_argument('--mood', default='morning'); ap.add_argument('--px', action='store_true'); ap.add_argument('--walk', action='store_true')
ap.add_argument('--live', default=''); ap.add_argument('--jobs', default=''); ap.add_argument('--save', action='store_true'); ap.add_argument('--solo', default=''); ap.add_argument('--wall', action='store_true')
A = ap.parse_args(sys.argv[sys.argv.index('--') + 1:])
os.makedirs(A.out, exist_ok=True)
pvkit.PIXEL[0] = True

V = View(W, H, CX, CY, 0)
sc = new_scene()
V.make(sc)
P = pal()
P['water'] = water('harbour', '#0a5668', '#128089', '#2fb0a6', rough=.06, wave=1.1, glossy=.30)
P['grass'] = flat('grass', '#6f9a4c', vary=.06)
P['earth'] = bricks('bank_stone', '#a08f7c', '#8b7b70', '#66605f', .62, .30, .026)
P['deck'] = planks('deck', '#b98a5a', '#a4774c', '#6d4a34', .24, 2.6)
P['kerb'] = bricks('kerb', '#dccfb2', '#cfc0a0', '#9d8f7a', .68, .30, .012, big=.35)
P['pave_arena'] = bricks('arena_stone', '#b9ae98', '#a69a84', '#6d6355', .78, .78, .020, big=.32)
P['dam_stone'] = bricks('dam_stone', '#8f867a', '#7c7469', '#524b45', .72, .34, .022)
P['iron'] = flat('iron', '#3f454c', vary=.04)
P['gate_wood'] = planks('gate_wood', '#6e4e34', '#5c402a', '#3b281a', .26, 2.2)
P['gate_pool'] = flat('gate_pool', '#205f70', vary=.05)


def plank(b, c, along, across, thick, m):
    c, u, v, n = Vector(c), Vector(along), Vector(across), Vector(thick)
    p = [c + u * i + v * j + n * k for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)]
    for q in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)):
        b.face([p[i] for i in q], m)


# #################################################################################################### Heron Mill (exact original!)
b = MB('Water', 'Water')
b.face([(-60, -60, LOW), (60, -60, LOW), (60, 60, LOW), (-60, 60, LOW)], P['water'])
b.done()

land('Yard', YARD_EDGE + [(-60, 40), (-60, -40)], LOW - 2, YARD, P['grass'], P['earth'])
land('Bank', BANK_EDGE + [(60, 40)], LOW - 2, YARD, P['grass'], P['earth'])
b = MB('Lip', 'Ground')
for line in (YARD_EDGE[:5] + [(1.6, -7.5)], [(1.53, -5.9), (1.88, -4.5)], YARD_EDGE[7:], BANK_EDGE):
    lip(b, resample(line, .5), YARD, [P['leaf'], P['leaf_lt']], dens=7, w=.10, hang=.34)
b.done()
b = MB('Quay', 'Ground')
b.box(MILL[0], MILL[1] - .08, LOW - 2, MILL[2] + .10, MILL[3] + 1.6, YARD + .02, P['rampart'], P['stone_lt'])
b.done()

# Continuous bright cobblestone routes: Village -> West/East Terrace Stairs -> Arched Bridge -> Boss Arena!
b = MB('Path', 'Ground')
path_ribbon(b, [(-.75, -4.1), (-.8, -5.6), (-1.3, -7.6), (-2.2, -10.5), (-2.6, -13.0)], 1.55, YARD + .03, P['pave_warm'])
path_ribbon(b, [(-4.0, -5.9), (-2.6, -6.2), (-1.0, -6.6), (1.55, -6.7)], 1.4, YARD + .025, P['pave_warm'])
# Bright sunny top-of-terrace promenade linking West Stairs directly to new East Stairs!
path_ribbon(b, [(-7.0, -5.9), (-7.2, -1.0), (-7.0, 4.8), (-5.5, 4.8)], 1.45, TER + .025, P['pave_warm'])
# Wide east exit directly from East Stairs to Arched Wooden Bridge!
path_ribbon(b, [(-4.0, 4.8), (-1.2, 4.9), (1.6, 5.25)], 1.65, YARD + .028, P['pave_warm'])
# Back quay path linking Mill front door north along quay onto the Bridge (secondary shortcut)
path_ribbon(b, [(-0.75, -4.0), (-0.8, 1.5), (-0.6, 4.4), (1.6, 5.25)], 1.45, YARD + .025, P['pave_warm'])
# Path continuing from east bridge landing directly into the Sluice Gate Boss Arena!
path_ribbon(b, [(5.9, 5.25), (7.6, 5.25), (9.8, 5.4), (10.8, 7.2)], 1.75, YARD + .028, P['pave_warm'])
b.done()

b = MB('Terrace', 'Ground')
b.box(-60, -40, -1, -5.5, 40, TER - .05, P['rampart'], P['stone_lt'])
b.prism([(-60, -40), (-5.95, -40), (-5.95, 40), (-60, 40)], TER - .05, TER, P['grass'])
b.done()
b = MB('Stairs', 'Ground')
stairs(b, P, -5.5, -6.8, -4.0, -5.0, YARD, TER, '-x')
b.done()
b = MB('Stairs_E', 'Ground')
stairs(b, P, -5.5, 3.8, -4.0, 5.8, YARD, TER, '-x')
b.done()
b = MB('Fence', 'Ground')
for y0, y1 in ((-16, -7.0), (-4.8, 3.6), (6.0, 16)):
    for i in range(int((y1 - y0) / 1.3) + 1):
        y = y0 + 1.3 * i if y0 > -10 else y1 - 1.3 * i
        b.box(-5.79, y - .07, TER, -5.65, y + .07, TER + .92, P['wood'])
    for z in (.38, .72):
        b.box(-5.75, y0, TER + z, -5.69, y1, TER + z + .10, P['wood_lt'])
b.done()

# Exact original Heron Mill House!
x0, y0, x1, y1 = MILL
b, z, ft = house('Mill', P, x0, y0, x1, y1, YARD, [2.3, 1.95], 'st_cream', wall0='ashlar',
                 S=[[(.42, 'door', dict(m='teal', lit=False)), (.82, 'win', dict(w=.75, H=1.0))], [(.24, 'win', dict(w=.85, H=1.1, shut='teal')), (.74, 'win', dict(w=.85, H=1.1, shut='teal'))]],
                 E=[[(.86, 'win', dict(w=.75, H=1.0))], [(.24, 'win', dict(w=.8, H=.62)), (.76, 'win', dict(w=.8, H=.62))]])
gable(b, P, x0, y0, x1, y1, z, 1.8, 'y', 'tile_red', 'st_cream', over=.36)
window(b, P, face_S(x0, y0, 0), (x1 - x0) / 2, z + .25, w=.62, H=.72, arch=True)
b.box((x0 + x1) / 2 - .07, y0 - .95, z + 1.18, (x0 + x1) / 2 + .07, y0 + .3, z + 1.34, P['wood_dk'])
b.tube([((x0 + x1) / 2, y0 - .82, z + 1.2), ((x0 + x1) / 2, y0 - .82, z - .15)], .022, P['cream'], n=4)
chimney(b, P, x0 + 1.1, y1 - 1.2, z + .5, z + 2.35)
b.done()

# Exact original 12-paddle rotating wooden Waterwheel!
cx, cy, cz = WHEEL
b, R = MB('Wheel', 'Wheel'), 1.55
for x in (cx - .36, cx + .36):
    ring_ = [(x, cy + R * .86 * math.cos(math.pi * i / 18), cz + R * .86 * math.sin(math.pi * i / 18)) for i in range(37)]
    b.tube(ring_, .075, P['wood'], n=4)
    for i in range(PADDLES // 2):
        a = 2 * math.pi * i / (PADDLES // 2)
        b.tube([(x, cy, cz), (x, cy + R * .84 * math.cos(a), cz + R * .84 * math.sin(a))], .055, P['wood_dk'], n=4)
for i in range(PADDLES):
    a = 2 * math.pi * i / PADDLES
    c, s = math.cos(a), math.sin(a)
    plank(b, (cx, cy + R * .86 * c, cz + R * .86 * s), (.40, 0, 0), (0, .24 * c, .24 * s), (0, -.035 * s, .035 * c), P['wood_lt'])
b.done()
b = MB('Axle', 'Wheel_frame')
b.tube([(x1, cy, cz), (cx + .62, cy, cz)], .10, P['iron'], n=8)
b.box(cx + .52, cy - .11, LOW - 1, cx + .72, cy + .11, cz + .16, P['wood_dk'])
b.done()

b = MB('Jetty', 'Ground')
b.box(1.3, -7.3, -.30, 5.1, -6.1, -.18, P['deck'])
for x in (2.4, 3.7, 4.95):
    for y in (-7.32, -6.08):
        b.cyl(x, y, LOW - 1, .22 if x > 4 else -.12, .10, P['wood_dk'], n=8)
b.done()
rowboat('Boat', P, 4.0, -4.85, LOW - .02, rot=4, hull='teal', trim='cream', oars=True)

b = MB('Bridge', 'Ground')
n = 9
for i in range(n):
    xa, xb, h = 1.5 + 4.5 * i / n, 1.5 + 4.5 * (i + 1) / n, .06 + .42 * math.sin(math.pi * (i + .5) / n)
    b.box(xa, 4.55, h - .16, xb, 5.95, h, P['deck'])
b.done()
b = MB('Bridge_rail', 'Ground')
for y in (4.6, 5.9):
    p = [(1.5 + 4.5 * t, y, .06 + .42 * math.sin(math.pi * t)) for t in (0, .25, .5, .75, 1)]
    for q, r in zip(p, p[1:]):
        b.tube([(q[0], q[1], q[2] + .78), (r[0], r[1], r[2] + .78)], .05, P['wood_dk'], n=4)
    for q in p:
        b.box(q[0] - .05, y - .05, q[2] - .1, q[0] + .05, y + .05, q[2] + .84, P['wood_dk'])
b.done()

# #################################################################################################### Sluice Gate Boss Arena (NE, true 45-deg iso!)
b = MB('Arena', 'Ground')
b.box(ARENA[0], ARENA[1], YARD - .04, ARENA[2], ARENA[3], YARD + .03, P['pave_arena'], P['dam_stone'])
b.done()
b = MB('Rim', 'Ground')
for xa, ya, xb, yb in (
    (6.65, 6.85, 9.6, 7.10),       # south-west kerb (leaving wide entrance 9.6..12.2!)
    (12.2, 6.85, 15.35, 7.10),     # south-east kerb
    (6.65, 6.85, 6.90, 15.55),     # west kerb overlooking river
    (15.10, 6.85, 15.35, 15.55),   # east kerb
):
    b.box(xa, ya, YARD, xb, yb, YARD + .22, P['kerb'])
b.done()

# Towering Twin-Arch Stone Sluice Gate Dam crowning the NE face of the arena!
b = MB('Dam', 'Ground')
for px0, px1 in ((6.2, 7.8), (10.2, 11.8), (14.2, 15.8)):
    b.box(px0, 15.4, LOW - 1, px1, 17.7, 3.6, P['dam_stone'], P['rampart'])
    b.box(px0 - .12, 15.28, 3.55, px1 + .12, 17.82, 3.85, P['stone_lt'], P['st_cream'])
b.box(6.1, 15.4, 2.55, 15.9, 17.7, 3.6, P['dam_stone'], P['rampart'])
b.box(6.05, 15.35, 3.60, 15.95, 15.70, 4.15, P['stone_lt'], P['st_cream'])
b.box(6.05, 17.40, 3.60, 15.95, 17.75, 4.15, P['stone_lt'], P['st_cream'])
for ax0, ax1 in ((7.8, 10.2), (11.8, 14.2)):
    b.box(ax0, 15.32, 2.38, ax1, 15.52, 2.66, P['stone_lt'], P['st_cream'])
    b.box(ax0, 15.35, 1.95, ax0 + .40, 15.58, 2.40, P['stone_lt'])
    b.box(ax1 - .40, 15.35, 1.95, ax1, 15.58, 2.40, P['stone_lt'])
b.done()

b = MB('Gates', 'Ground')
for ax0, ax1 in ((7.82, 10.18), (11.82, 14.18)):
    b.box(ax0, 15.95, 0.05, ax1, 16.28, 2.55, P['gate_wood'])
    for z in (.45, 1.05, 1.65, 2.25):
        b.box(ax0 - .02, 15.88, z, ax1 + .02, 15.98, z + .11, P['iron'])
    cx_g = (ax0 + ax1) * 0.5
    b.box(cx_g - .10, 15.78, 2.4, cx_g + .10, 15.94, 4.65, P['iron'])
    b.box(cx_g - .65, 15.74, 4.48, cx_g + .65, 15.98, 4.68, P['iron'])
    b.tube([(cx_g + .55 * math.cos(t), 15.86, 4.62 + .55 * math.sin(t)) for t in [i * math.pi / 5 for i in range(11)]], .06, P['iron'], n=4)
    b.box(ax0 - .05, 15.15, YARD - .02, ax1 + .05, 15.95, YARD + .06, P['dam_stone'])
    b.box(ax0 + .08, 15.25, YARD + .02, ax1 - .08, 15.95, YARD + .07, P['gate_pool'])
b.done()

b = MB('Kerbs', 'Ground')
for (p, q), w, z, _p in BEDS:
    (xa, xb), (ya, yb) = sorted((p[0], q[0])), sorted((p[1], q[1]))
    xa, xb, ya, yb = (xa, xb, ya - w / 2, yb + w / 2) if ya == yb else (xa - w / 2, xb + w / 2, ya, yb)
    for c in ((xa - .1, ya - .1, xb + .1, ya), (xa - .1, yb, xb + .1, yb + .1), (xa - .1, ya, xa, yb), (xb, ya, xb + .1, yb)):
        b.box(c[0], c[1], z, c[2], c[3], z + .14, P['kerb'])
    b.box(xa, ya, z, xb, yb, z + .06, P['soil'])
b.done()
# ####################################################################################################


def light(mood):
    pvlive.clear_lights()
    if mood == 'morning':
        world_gradient('#7fb2f4', '#d6dcff', .62)
        sun('Morning_sun', (-.70, -.92, 1.02), '#ffe6b4', 5.0, 1.0)
        sun('Bounce', (.9, -.5, .35), '#bfe3f2', .40, 60)
        sun('Water_bounce', (.75, -.62, -.42), '#a9dcf0', .75, 50)
    elif mood == 'sunset':
        world_gradient('#a3a0e6', '#ffd0b0', .80)
        sun('Low_sun', (.90, -.42, .44), '#ffb565', 4.5, 1.6)
        sun('Bounce', (-.6, -.75, .55), '#b9b2f2', .62, 60)
        sun('Water_bounce', (.75, -.62, -.42), '#ffb48e', .45, 50)
    else:
        world_gradient('#4868c2', '#37509c', .52)
        sun('Moon', (-.55, -.80, 1.25), '#b4c8ff', 1.25, 1.5)
        sun('Bounce', (.8, -.6, .35), '#687fd0', .30, 60)
        point('Door_glow', (-.8, -4.9, 1.7), '#ffb861', 30, .25)


GONE, CAST = ('Nothing_gone',), ('Nothing_cast',)
if A.walk:
    from pvwalk import walkcheck
    if A.live:
        pvlive.stage(GONE, CAST)
    walkcheck(V, [(-1.6, -8.0, YARD)], {
        'door': (-.75, -4.7, YARD),
        'jetty': (4.6, -6.7, -.18),
        'terrace': (-7.4, -6.0, TER),
        'bridge': (3.7, 5.2, .45),
        'arena_entry': (10.9, 7.6, YARD),
        'boss_arena': (11.0, 11.4, YARD),
    }, (-16, -14, 22, 24), os.path.join(A.out, A.name + '_walk.json'), wet=('Water',), items=A.live or None)
    sys.exit(0)

setup_cycles(W, H, A.spp, transparent=True, exposure=-.05)
if A.live:
    from pvjobs import run, spin
    run(A, globals(), dict(gone=GONE, cast=CAST, afloat=('Boat',), solo=dict(boat=('Boat',), wheel=('Wheel',)), poses=dict(wheel=spin(WHEEL, 'x', -360 / PADDLES / STEPS)), houses=('Mill',), dark=.2))
