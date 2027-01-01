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
ap.add_argument('--mood', default='night'); ap.add_argument('--px', action='store_true'); ap.add_argument('--walk', action='store_true')
ap.add_argument('--live', default=''); ap.add_argument('--jobs', default=''); ap.add_argument('--save', action='store_true'); ap.add_argument('--solo', default=''); ap.add_argument('--wall', action='store_true')
A = ap.parse_args(sys.argv[sys.argv.index('--') + 1:])
os.makedirs(A.out, exist_ok=True)
pvkit.PIXEL[0] = True

V = View(W, H, CX, CY, 0)
sc = new_scene()
V.make(sc)
P = pal()
P['water'] = water('basin', '#0c5268', '#157c8c', '#38b6b0', rough=.06, wave=1.2, glossy=.32)
P['grass'] = flat('grass', '#5e8844', vary=.06)
P['earth'] = bricks('dam_stone', '#8f867a', '#7c7469', '#524b45', .72, .34, .022)
P['pave_arena'] = bricks('arena_stone', '#b9ae98', '#a69a84', '#6d6355', .78, .78, .020, big=.32)
P['iron'] = flat('iron', '#3f454c', vary=.04)
P['gate_wood'] = planks('gate_wood', '#6e4e34', '#5c402a', '#3b281a', .26, 2.2)
P['gate_pool'] = flat('gate_pool', '#205f70', vary=.05)
P['kerb'] = bricks('kerb', '#dbd0bc', '#c8bba4', '#8d8170', .68, .30, .012, big=.35)

# #################################################################################################### Sluice Gate Arena
b = MB('Water', 'Water')
b.face([(-60, -60, LOW), (60, -60, LOW), (60, 60, LOW), (-60, 60, LOW)], P['water'])
b.done()

# Main flat bank stopping at x = 4.9 to reveal the foaming discharge basin on the east side
BANK = [(4.8, -40), (4.8, -10), (4.9, -4.5), (4.9, 4.5), (5.2, 10), (5.4, 40)]
land('Yard', BANK + [(-60, 40), (-60, -40)], LOW - 2, YARD, P['grass'], P['earth'])
b = MB('Lip', 'Ground')
lip(b, resample(BANK, .55), YARD, [P['leaf'], P['leaf_lt']], dens=5, w=.10, hang=.30)
b.done()

# Wide unobstructed cobblestone boss plaza (9.4m x 9.3m) + west approach trail
b = MB('Arena', 'Ground')
b.box(ARENA[0], ARENA[1], YARD - .04, ARENA[2], ARENA[3], YARD + .03, P['pave_arena'], P['earth'])
b.done()
b = MB('Path', 'Ground')
path_ribbon(b, [(-3.0, -14), (-2.2, -9.5), (-1.4, -5.0)], 2.2, YARD + .025, P['pave_warm'])
b.done()

# Low chamfered stone arena rim kerbs (leaving wide south entrance open for player)
b = MB('Rim', 'Ground')
for xa, ya, xb, yb in (
    (-4.95, -5.15, -2.8, -4.90),   # south-west kerb
    (0.2, -5.15, 4.75, -4.90),     # south-east kerb
    (-4.95, -5.15, -4.70, 4.45),   # west kerb
    (4.55, -5.15, 4.80, 4.45),     # east kerb overlooking discharge basin
):
    b.box(xa, ya, YARD, xb, yb, YARD + .22, P['kerb'])
b.done()

# Monumental Twin-Arch Stone Sluice Gate Dam along north edge (y = 4.5 .. 6.8)
b = MB('Dam', 'Ground')
# Three massive piers supporting the dam wall
for px0, px1 in ((-5.4, -3.5), (-0.9, 0.9), (3.5, 5.4)):
    b.box(px0, 4.5, LOW - 1, px1, 6.8, 3.6, P['earth'], P['rampart'])
    # Chamfered cap plinth on each pier
    b.box(px0 - .12, 4.38, 3.55, px1 + .12, 6.92, 3.85, P['stone_lt'], P['st_cream'])
# Continuous upper masonry spandrel & parapet walkway bridging both floodgate arches
b.box(-5.5, 4.5, 2.55, 5.5, 6.8, 3.6, P['earth'], P['rampart'])
b.box(-5.55, 4.45, 3.60, 5.55, 4.80, 4.15, P['stone_lt'], P['st_cream'])
b.box(-5.55, 6.50, 3.60, 5.55, 6.85, 4.15, P['stone_lt'], P['st_cream'])
# Stepped stone arch lintels framing the twin floodgate openings
for ax0, ax1 in ((-3.5, -0.9), (0.9, 3.5)):
    b.box(ax0, 4.42, 2.38, ax1, 4.62, 2.66, P['stone_lt'], P['st_cream'])
    # Corner stone haunches hinting at a masonry arch
    b.box(ax0, 4.45, 1.95, ax0 + .42, 4.68, 2.40, P['stone_lt'])
    b.box(ax1 - .42, 4.45, 1.95, ax1, 4.68, 2.40, P['stone_lt'])
# Dark masonry wings extending off-screen
b.box(-20, 4.9, LOW - 1, -5.4, 6.8, 2.8, P['rampart'], P['earth'])
b.done()

# Recessed heavy timber floodgate slats & iron hoist mechanism
b = MB('Gates', 'Ground')
for ax0, ax1 in ((-3.48, -0.92), (0.92, 3.48)):
    # Recessed wooden sluice gate leaf sitting slightly cracked open over water apron
    b.box(ax0, 5.05, 0.05, ax1, 5.38, 2.55, P['gate_wood'])
    # Horizontal iron reinforcing straps
    for z in (.45, 1.05, 1.65, 2.25):
        b.box(ax0 - .02, 4.98, z, ax1 + .02, 5.08, z + .11, P['iron'])
    # Twin vertical screw rods rising above the dam crest
    cx_g = (ax0 + ax1) * 0.5
    b.box(cx_g - .10, 4.88, 2.4, cx_g + .10, 5.04, 4.65, P['iron'])
    # Hoist crossbar & spoked wheel atop crest
    b.box(cx_g - .65, 4.84, 4.48, cx_g + .65, 5.08, 4.68, P['iron'])
    b.tube([(cx_g + .55 * math.cos(t), 4.96, 4.62 + .55 * math.sin(t)) for t in [i * math.pi / 5 for i in range(11)]], .06, P['iron'], n=4)
# Shallow wet slate apron groove right in front of each gate
b.box(-3.55, 4.25, YARD - .02, -0.85, 5.08, YARD + .06, P['earth'])
b.box(-3.42, 4.34, YARD + .02, -0.98, 5.08, YARD + .07, P['gate_pool'])
b.box(0.85, 4.25, YARD - .02, 3.55, 5.08, YARD + .06, P['earth'])
b.box(0.98, 4.34, YARD + .02, 3.42, 5.08, YARD + .07, P['gate_pool'])
b.done()

# Flower bed kerbs outside arena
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
        world_gradient('#7fb2f4', '#d6dcff', .64)
        sun('Morning_sun', (-.68, -.92, 1.05), '#ffe6b4', 5.0, 1.0)
        sun('Bounce', (.9, -.5, .35), '#bfe3f2', .42, 60)
        sun('Water_bounce', (.75, -.62, -.42), '#a9dcf0', .72, 50)
    elif mood == 'sunset':
        world_gradient('#a3a0e6', '#ffd0b0', .80)
        sun('Low_sun', (.90, -.42, .44), '#ffb565', 4.6, 1.6)
        sun('Bounce', (-.6, -.75, .55), '#b9b2f2', .62, 60)
    else:
        # Lifted atmospheric night floor so boss & enemy silhouettes read clearly!
        world_gradient('#4b6bc6', '#3952a3', .56)
        sun('Moon', (-.55, -.82, 1.25), '#b8ccff', 1.35, 1.6)
        sun('Bounce', (.8, -.6, .40), '#6d84d4', .34, 60)

GONE, CAST = ('Nothing_gone',), ('Nothing_cast',)
if A.walk:
    from pvwalk import walkcheck
    if A.live: pvlive.stage(GONE, CAST)
    walkcheck(V, [(0.0, -3.5, YARD)], {'south': (-1.4, -4.6, YARD), 'center': (0.0, 0.0, YARD), 'north': (0.0, 3.2, YARD)},
              (-12, -12, 12, 10), os.path.join(A.out, A.name + '_walk.json'), wet=('Water',), items=A.live or None)
    sys.exit(0)
setup_cycles(W, H, A.spp, transparent=True, exposure=-.05)
if A.live:
    from pvjobs import run
    run(A, globals(), dict(gone=GONE, cast=CAST, afloat=(), solo={}, poses={}, houses=(), dark=.2))
