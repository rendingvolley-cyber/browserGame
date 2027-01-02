"""Litna Town v2 — TRUE 45-degree isometric multi-tiered waterfront diorama (Heron Mill / Canal Ridge DNA!)."""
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


def plank(b, c, along, across, thick, m):
    c, u, v, n = Vector(c), Vector(along), Vector(across), Vector(thick)
    p = [c + u * i + v * j + n * k for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)]
    for q in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)):
        b.face([p[i] for i in q], m)


# Diagonal turquoise canal + lush hanging grass lips!
b = MB('Water', 'Water')
b.face([(-60, -60, LOW), (60, -60, LOW), (60, 60, LOW), (-60, 60, LOW)], P['water'])
b.done()

land('Yard', YARD_EDGE + [(-60, 40), (-60, -40)], LOW - 2, YARD, P['grass'], P['earth'])
land('Bank', BANK_EDGE + [(60, 40)], LOW - 2, YARD, P['grass'], P['earth'])
b = MB('Lip', 'Ground')
for line in (YARD_EDGE, BANK_EDGE):
    lip(b, resample(line, .55), YARD, [P['leaf'], P['leaf_lt']], dens=7, w=.10, hang=.34)
b.done()

# Quay wall supporting the Inn & spinning waterwheel!
b = MB('Quay', 'Ground')
b.box(INN[0], INN[1] - .08, LOW - 2, INN[2] + .10, INN[3] + 1.2, YARD + .02, P['rampart'], P['stone_lt'])
b.done()

# Continuous FRONT cobblestone promenade (100% aligned to true isometric axes — ZERO backside routing!)
b = MB('Path', 'Ground')
# Spawn -> Inn front door -> straight east onto the Arched Bridge!
path_ribbon(b, [(-2.2, -9.8), (-1.9, -6.4), (-1.5, -3.2), (-1.5, -1.0)], 1.65, YARD + .03, P['pave_warm'])
path_ribbon(b, [(-4.2, -2.5), (-1.5, -3.2), (1.8, -3.4)], 1.75, YARD + .028, P['pave_warm'])
# Upper Terrace front path directly connecting Stairs -> Guild Hall front door!
path_ribbon(b, [(-7.0, -2.0), (-8.5, -1.8), (-9.4, 0.2)], 1.55, TER + .028, P['pave_warm'])
# East Bank wide sunlit plaza in front of Workshop & Market Stall leading east to Riverside Meadow!
path_ribbon(b, [(6.0, -3.4), (9.2, -3.2), (10.4, -0.4)], 1.80, YARD + .028, P['pave_warm'])
path_ribbon(b, [(9.2, -3.2), (13.8, -3.4), (16.5, -3.4)], 1.70, YARD + .025, P['pave_warm'])
# Front apron under Inn door & jetty spur
path_ribbon(b, [(-1.5, -6.8), (1.5, -7.2)], 1.4, YARD + .025, P['pave_warm'])
b.done()

# Iconic Upper White-Stone Terrace + Wooden Railing + Stone Staircase!
b = MB('Terrace', 'Ground')
b.box(-60, -40, -1, -5.5, 40, TER - .05, P['rampart'], P['stone_lt'])
b.prism([(-60, -40), (-5.95, -40), (-5.95, 40), (-60, 40)], TER - .05, TER, P['grass'])
b.done()
b = MB('Stairs', 'Ground')
stairs(b, P, -5.5, -3.0, -4.0, -1.0, YARD, TER, '-x')
b.done()
b = MB('Fence', 'Ground')
for y0, y1 in ((-16, -3.2), (-0.8, 16)):
    for i in range(int((y1 - y0) / 1.3) + 1):
        y = y0 + 1.3 * i if y0 > -10 else y1 - 1.3 * i
        b.box(-5.79, y - .07, TER, -5.65, y + .07, TER + .92, P['wood'])
    for z in (.38, .72):
        b.box(-5.75, y0, TER + z, -5.69, y1, TER + z + .10, P['wood_lt'])
b.done()

# 1. 旅人の宿 (Inn) — Heron Mill signature cottage!
x0, y0, x1, y1 = INN
b, z, _ = house('Inn', P, x0, y0, x1, y1, YARD, [2.3, 1.95], 'st_cream', wall0='ashlar',
                S=[[(.42, 'door', dict(m='teal', lit=False)), (.82, 'win', dict(w=.75, H=1.0))],
                   [(.24, 'win', dict(w=.85, H=1.1, shut='teal')), (.74, 'win', dict(w=.85, H=1.1, shut='teal'))]],
                E=[[(.82, 'win', dict(w=.75, H=1.0))],
                   [(.26, 'win', dict(w=.8, H=.62)), (.76, 'win', dict(w=.8, H=.62))]])
gable(b, P, x0, y0, x1, y1, z, 1.8, 'y', 'tile_red', 'st_cream', over=.36)
window(b, P, face_S(x0, y0, 0), (x1 - x0) / 2, z + .25, w=.62, H=.72, arch=True)
b.box((x0 + x1) / 2 - .07, y0 - .95, z + 1.18, (x0 + x1) / 2 + .07, y0 + .3, z + 1.34, P['wood_dk'])
b.tube([((x0 + x1) / 2, y0 - .82, z + 1.2), ((x0 + x1) / 2, y0 - .82, z - .15)], .022, P['cream'], n=4)
chimney(b, P, x0 + 1.1, y1 - 1.2, z + .5, z + 2.35)
b.done()

# 2. ギルド (Guild Hall) — perched on Upper Terrace facing S & E straight down onto the plaza!
gx0, gy0, gx1, gy1 = GUILD
gb, gz, _ = house('Guild', P, gx0, gy0, gx1, gy1, TER, [2.35, 1.9], 'st_ochre', wall0='rampart',
                  S=[[(.48, 'door', dict(m='navy', lit=True))],
                     [(.26, 'win', dict(w=.82, H=1.0, shut='navy')), (.74, 'win', dict(w=.82, H=1.0, shut='navy'))]],
                  E=[[(.35, 'win', dict(w=.80, H=.98)), (.75, 'win', dict(w=.80, H=.98))],
                     [(.32, 'win', dict(w=.76, H=.88, shut='navy')), (.72, 'win', dict(w=.76, H=.88, shut='navy'))]])
gable(gb, P, gx0, gy0, gx1, gy1, gz, 1.55, 'x', 'slate', 'st_ochre', over=.32)
gb.done()

# 3. 鍛冶工房 (Workshop) — warm brick forge on East Bank facing S onto the market plaza!
wx0, wy0, wx1, wy1 = WORKSHOP
wb, wz, _ = house('Workshop', P, wx0, wy0, wx1, wy1, YARD, [2.25], 'st_pink', wall0='brick_red',
                  S=[[(.44, 'door', dict(m='wood_dk', lit=True)), (.80, 'win', dict(w=.72, H=.88))]],
                  E=[[(.52, 'win', dict(w=.85, H=.95))]])
gable(wb, P, wx0, wy0, wx1, wy1, wz, 1.45, 'y', 'tile_brown', 'st_pink', over=.30)
chimney(wb, P, wx0 + 0.9, wy1 - 0.9, wz + .2, wz + 2.3)
wb.done()

# Signature 12-paddle rotating wooden Waterwheel!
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

# Wooden Pier Jetty & bobbing teal Rowboat!
b = MB('Jetty', 'Ground')
b.box(1.3, -8.0, -.30, 5.1, -6.7, -.18, P['deck'])
for x in (2.4, 3.7, 4.95):
    for y in (-8.02, -6.68):
        b.cyl(x, y, LOW - 1, .22 if x > 4 else -.12, .10, P['wood_dk'], n=8)
b.done()
rowboat('Boat', P, 4.0, -5.2, LOW - .02, rot=4, hull='teal', trim='cream', oars=True)

# Wide Arched Wooden Bridge crossing RIGHT IN FRONT of the Inn to East Artisan Bank!
b = MB('Bridge', 'Ground')
n = 9
for i in range(n):
    xa, xb, h = 1.6 + 4.6 * i / n, 1.6 + 4.6 * (i + 1) / n, .06 + .42 * math.sin(math.pi * (i + .5) / n)
    b.box(xa, -4.15, h - .16, xb, -2.55, h, P['deck'])
b.done()
b = MB('Bridge_rail', 'Ground')
for y in (-4.1, -2.6):
    p = [(1.6 + 4.6 * t, y, .06 + .42 * math.sin(math.pi * t)) for t in (0, .25, .5, .75, 1)]
    for q, r in zip(p, p[1:]):
        b.tube([(q[0], q[1], q[2] + .78), (r[0], r[1], r[2] + .78)], .05, P['wood_dk'], n=4)
    for q in p:
        b.box(q[0] - .05, y - .05, q[2] - .1, q[0] + .05, y + .05, q[2] + .84, P['wood_dk'])
b.done()

# Crisp stone kerbs for all 6 mixed flower beds!
b = MB('Kerbs', 'Ground')
for (p, q), w, z, _p in BEDS:
    (xa, xb), (ya, yb) = sorted((p[0], q[0])), sorted((p[1], q[1]))
    xa, xb, ya, yb = (xa, xb, ya - w / 2, yb + w / 2) if ya == yb else (xa - w / 2, xb + w / 2, ya, yb)
    for c in ((xa - .1, ya - .1, xb + .1, ya), (xa - .1, yb, xb + .1, yb + .1), (xa - .1, ya, xa, yb), (xb, ya, xb + .1, yb)):
        b.box(c[0], c[1], z, c[2], c[3], z + .14, P['kerb'])
    b.box(xa, ya, z, xb, yb, z + .06, P['soil'])
b.done()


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
        point('Door_glow', (-1.5, -1.3, 1.7), '#ffb861', 30, .25)


GONE, CAST = ('Nothing_gone',), ('Nothing_cast',)
if A.walk:
    from pvwalk import walkcheck
    if A.live:
        pvlive.stage(GONE, CAST)
    walkcheck(V, [(-1.9, -6.8, YARD)], {
        'inn_door': (-1.5, -1.4, YARD),
        'jetty': (4.4, -7.35, -.18),
        'guild': (-8.8, -0.8, TER),
        'bridge': (3.9, -3.35, .45),
        'stall': (9.8, -3.4, YARD),
        'workshop': (10.2, -0.8, YARD),
    }, (-16, -14, 20, 18), os.path.join(A.out, A.name + '_walk.json'), wet=('Water',), items=A.live or None)
    sys.exit(0)

setup_cycles(W, H, A.spp, transparent=True, exposure=-.05)
if A.live:
    from pvjobs import run, spin
    run(A, globals(), dict(gone=GONE, cast=CAST, afloat=('Boat',), solo=dict(boat=('Boat',), wheel=('Wheel',)), poses=dict(wheel=spin(WHEEL, 'x', -360 / PADDLES / STEPS)), houses=('Inn', 'Guild', 'Workshop'), dark=.2))
