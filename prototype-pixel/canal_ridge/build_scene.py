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
ap.add_argument('--mood', default='sunset'); ap.add_argument('--px', action='store_true'); ap.add_argument('--walk', action='store_true')
ap.add_argument('--live', default=''); ap.add_argument('--jobs', default=''); ap.add_argument('--save', action='store_true'); ap.add_argument('--solo', default=''); ap.add_argument('--wall', action='store_true')
A = ap.parse_args(sys.argv[sys.argv.index('--') + 1:])
os.makedirs(A.out, exist_ok=True)
pvkit.PIXEL[0] = True

V = View(W, H, CX, CY, 0)
sc = new_scene()
V.make(sc)
P = pal()
P['water'] = water('canal', '#0b5e72', '#178c96', '#3cc0b0', rough=.06, wave=1.1, glossy=.30)
P['grass'] = flat('grass', '#6e9649', vary=.06)
P['earth'] = bricks('bank_stone', '#a69682', '#8e7f70', '#635c5a', .62, .30, .026)
P['deck'] = planks('deck', '#b98a5a', '#a4774c', '#6d4a34', .24, 2.6)
P['kerb'] = bricks('kerb', '#e2d8c2', '#d2c6ae', '#9b8f7a', .68, .30, .012, big=.35)

# #################################################################################################### Canal & Ridge
b = MB('Water', 'Water')
b.face([(-60, -60, LOW), (60, -60, LOW), (60, 60, LOW), (-60, 60, LOW)], P['water'])
b.done()

land('Yard', YARD_EDGE + [(-60, 40), (-60, -40)], LOW - 2, YARD, P['grass'], P['earth'])
land('Bank', BANK_EDGE + [(60, 40)], LOW - 2, YARD, P['grass'], P['earth'])
b = MB('Lip', 'Ground')
for line in (YARD_EDGE, BANK_EDGE):
    lip(b, resample(line, .55), YARD, [P['leaf'], P['leaf_lt']], dens=6, w=.10, hang=.32)
b.done()

# Winding cobblestone trail forking to ridge stairs (left) and canal bridges (right)
b = MB('Path', 'Ground')
path_ribbon(b, [(-3.0, -14), (-2.2, -9), (-1.5, -5.5), (-1.2, -1.5), (-0.6, 2.0), (0.8, 4.4)], 1.6, YARD + .03, P['pave_warm'])
path_ribbon(b, [(-5.0, -2.5), (-3.2, -2.2), (-1.5, -1.8), (0.9, -1.8)], 1.35, YARD + .025, P['pave_warm'])
b.done()

# Iconic white-stone Ridge Terrace along the left side!
b = MB('Terrace', 'Ground')
b.box(-60, -40, -1, -5.0, 40, TER - .05, P['st_cream'], P['stone_lt'])
b.prism([(-60, -40), (-5.4, -40), (-5.4, 40), (-60, 40)], TER - .05, TER, P['grass'])
b.done()
b = MB('Stairs', 'Ground')
stairs(b, P, -5.0, -3.5, -3.4, -1.5, YARD, TER, '-x')
b.done()
b = MB('Fence', 'Ground')
for y0, y1 in ((-14, -3.8), (-1.2, 10)):
    for i in range(int((y1 - y0) / 1.3) + 1):
        y = y0 + 1.3 * i
        b.box(-5.25, y - .07, TER, -5.11, y + .07, TER + .92, P['wood'])
    for z in (.38, .72):
        b.box(-5.21, y0, TER + z, -5.15, y1, TER + z + .10, P['wood_lt'])
b.done()

# Stone Waymarker Ruin Arch on the north lawn framing the route to Sluice Gate!
b = MB('Arch', 'Ground')
b.box(-2.4, 6.8, YARD, -1.7, 7.5, YARD + 2.6, P['rampart'], P['stone_lt'])
b.box(0.2, 6.8, YARD, 0.9, 7.5, YARD + 2.6, P['rampart'], P['stone_lt'])
b.box(-2.6, 6.7, YARD + 2.6, 1.1, 7.6, YARD + 3.2, P['stone_lt'], P['st_cream'])
b.done()

# Two iconic wooden bridges crossing the turquoise canal!
def add_bridge(name, y0, y1, x_start, span):
    br = MB(name, 'Ground')
    n = 11
    for i in range(n):
        xa, xb = x_start + span * i / n, x_start + span * (i + 1) / n
        h = .04 + .38 * math.sin(math.pi * (i + .5) / n)
        br.box(xa, y0, h - .18, xb, y1, h, P['deck'])
    br.done()
    rl = MB(name + '_rail', 'Ground')
    for y in (y0 + .05, y1 - .05):
        pts = [(x_start + span * t, y, .04 + .38 * math.sin(math.pi * t)) for t in (0, .25, .5, .75, 1)]
        for q, r in zip(pts, pts[1:]):
            rl.tube([(q[0], q[1], q[2] + .74), (r[0], r[1], r[2] + .74)], .05, P['wood_dk'], n=4)
        for q in pts:
            rl.box(q[0] - .05, y - .05, q[2] - .1, q[0] + .05, y + .05, q[2] + .80, P['wood_dk'])
    rl.done()

add_bridge('Bridge_N', 3.7, 5.1, 0.7, 5.7)
add_bridge('Bridge_S', -2.5, -1.2, 0.6, 7.0)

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
        sun('Low_sun', (.90, -.42, .44), '#ffb565', 4.6, 1.6)
        sun('Bounce', (-.6, -.75, .55), '#b9b2f2', .62, 60)
        sun('Water_bounce', (.75, -.62, -.42), '#ffb48e', .45, 50)
    else:
        world_gradient('#4260b8', '#31458c', .42)
        sun('Moon', (-.55, -.80, 1.25), '#a9c0ff', .95, 1.5)
        sun('Bounce', (.8, -.6, .35), '#5a6cc0', .16, 60)

GONE, CAST = ('Nothing_gone',), ('Nothing_cast',)
if A.walk:
    from pvwalk import walkcheck
    if A.live: pvlive.stage(GONE, CAST)
    walkcheck(V, [(-1.8, -6.5, YARD)], {'west': (-1.8, -6.5, YARD), 'bridge_n': (3.5, 4.4, .44), 'bridge_s': (3.6, -1.8, .44), 'terrace': (-6.8, -2.5, TER)},
              (-15, -14, 14, 15), os.path.join(A.out, A.name + '_walk.json'), wet=('Water',), items=A.live or None)
    sys.exit(0)
setup_cycles(W, H, A.spp, transparent=True, exposure=-.05)
if A.live:
    from pvjobs import run
    run(A, globals(), dict(gone=GONE, cast=CAST, afloat=(), solo={}, poses={}, houses=(), dark=.2))
