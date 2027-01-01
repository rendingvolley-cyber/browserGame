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
ap.add_argument('--out', required=True); ap.add_argument('--name', default='t'); ap.add_argument('--spp', type=int, default=16)
ap.add_argument('--mood', default='morning'); ap.add_argument('--px', action='store_true'); ap.add_argument('--walk', action='store_true')
ap.add_argument('--live', default=''); ap.add_argument('--jobs', default=''); ap.add_argument('--save', action='store_true'); ap.add_argument('--solo', default=''); ap.add_argument('--wall', action='store_true')
A = ap.parse_args(sys.argv[sys.argv.index('--') + 1:])
os.makedirs(A.out, exist_ok=True)
pvkit.PIXEL[0] = True

V = View(W, H, CX, CY, 0)
sc = new_scene()
V.make(sc)
P = pal()
P['water'] = water('valley_water', '#0b5d72', '#178e98', '#3ec3b4', rough=.06, wave=1.1, glossy=.30)
P['grass'] = flat('grass', '#6c9648', vary=.06)
P['earth'] = bricks('bank_stone', '#9d8f7e', '#86786a', '#59504a', .68, .32, .024)
P['deck'] = planks('deck', '#b98a5a', '#a4774c', '#6d4a34', .24, 2.6)
P['pave_arena'] = bricks('arena_stone', '#b9ae98', '#a69a84', '#6d6355', .78, .78, .020, big=.32)
P['iron'] = flat('iron', '#3f454c', vary=.04)
P['gate_wood'] = planks('gate_wood', '#6e4e34', '#5c402a', '#3b281a', .26, 2.2)
P['gate_pool'] = flat('gate_pool', '#205f70', vary=.05)
P['kerb'] = bricks('kerb', '#e0d6c2', '#cdc0a8', '#968975', .68, .30, .012, big=.35)
P['mill_wall'] = flat('mill_wall', '#efe3c6', vary=.05)
P['mill_wall_sh'] = flat('mill_wall_sh', '#d8cbb0', vary=.05)
P['mill_roof'] = bricks('mill_roof', '#c4643f', '#ad5231', '#7d3622', .52, .30, .016)
P['mill_brick'] = bricks('mill_brick', '#a85a44', '#924b38', '#68362a', .40, .20, .015)
P['mill_door'] = planks('mill_door', '#2d7a64', '#236352', '#174036', .22, 1.8)
P['mill_glass'] = flat('mill_glass', '#3e627e', vary=.04)

# Helper to emit a box in screen-aligned (u, v, z) coords
def uv_box(b, u0, v0, z0, u1, v1, z1, mat_top, mat_side=None):
    pts = [uv(u0, v0), uv(u1, v0), uv(u1, v1), uv(u0, v1)]
    b.prism(pts, z0, z1, mat_top, mat_side or mat_top)

# #################################################################################################### Continuous Water & Banks
b = MB('Water', 'Water')
b.face([uv(-40, -40) + (LOW,), uv(40, -40) + (LOW,), uv(40, 40) + (LOW,), uv(-40, 40) + (LOW,)], P['water'])
b.done()

north_poly = CANAL_NORTH + [uv(28, -32), uv(-28, -32)]
south_poly = CANAL_SOUTH + [uv(28, 32), uv(-28, 32)]
land('Yard', north_poly, LOW - 2, YARD, P['grass'], P['earth'])
land('SouthBank', south_poly, LOW - 2, YARD, P['grass'], P['earth'])

b = MB('Lip', 'Ground')
for line in (CANAL_NORTH, CANAL_SOUTH):
    lip(b, resample(line, .65), YARD, [P['leaf'], P['leaf_lt']], dens=5, w=.10, hang=.30)
b.done()

# Continuous winding cobblestone valley road from West Hamlet -> Center Bridges -> East Boss Arena!
b = MB('Path', 'Ground')
road_pts = [
    uv(-14.5, 0.8), uv(-11.5, 1.0), uv(-8.0, 1.2), uv(-4.5, 0.6),
    uv(-1.2, 0.4), uv(2.0, 0.6), uv(4.6, 0.4), uv(7.0, 0.2),
]
path_ribbon(b, road_pts, 1.85, YARD + .03, P['pave_warm'])
# Branch up to Ridge Terrace stairs
path_ribbon(b, [uv(-2.0, 0.2), uv(-1.6, -2.4), uv(-1.2, -4.4)], 1.45, YARD + .025, P['pave_warm'])
b.done()

# #################################################################################################### Zone 1: Watermill Cottage (West)
b = MB('Mill', 'Ground')
uv_box(b, -10.8, -4.6, YARD, -6.6, -0.4, YARD + 2.6, P['mill_wall'], P['mill_wall_sh'])
# Terracotta gabled roof slab steps
for step in range(4):
    uv_box(b, -11.0 + step * 0.25, -4.8 + step * 0.40, YARD + 2.55 + step * 0.45,
           -6.4 - step * 0.25, -0.2 - step * 0.40, YARD + 3.05 + step * 0.45, P['mill_roof'])
# Chimney
uv_box(b, -10.2, -4.2, YARD + 3.8, -9.4, -3.4, YARD + 5.2, P['mill_brick'])
# Door & shuttered windows facing down-screen (+v)
uv_box(b, -9.2, -0.42, YARD, -8.1, -0.32, YARD + 1.55, P['mill_door'])
for wu in (-10.3, -7.5):
    uv_box(b, wu - 0.38, -0.42, YARD + 1.0, wu + 0.38, -0.32, YARD + 1.9, P['mill_glass'])
b.done()

# Turning Waterwheel dipping cleanly into the canal south of the mill (clear of the main road!)
b = MB('Wheel', 'Ground')
wx, wy = WHEEL_POS[0], WHEEL_POS[1]
for i in range(8):
    a = i * math.pi / 4
    dy, dz = math.cos(a) * 0.85, math.sin(a) * 0.85
    b.box(wx - 0.24, wy + dy - 0.10, WHEEL_POS[2] + dz - 0.10, wx + 0.24, wy + dy + 0.10, WHEEL_POS[2] + dz + 0.10, P['wood_dk'])
b.box(wx - 0.16, wy - 0.78, WHEEL_POS[2] - 0.10, wx + 0.16, wy + 0.78, WHEEL_POS[2] + 0.10, P['wood_lt'])
b.box(wx - 0.16, wy - 0.10, WHEEL_POS[2] - 0.78, wx + 0.16, wy + 0.10, WHEEL_POS[2] + 0.78, P['wood_lt'])
b.done()

# Wooden jetty anchored solidly to north bank + timber support piles in the canal
b = MB('Jetty', 'Ground')
uv_box(b, -9.6, 1.8, LOW + .58, -8.0, 6.2, LOW + .82, P['deck'])
for pu in (-9.45, -8.15):
    for pv in (3.6, 5.0, 6.0):
        px, py = uv(pu, pv)
        b.cyl(px, py, LOW - 1.0, LOW + 1.05, 0.11, P['wood_dk'], n=8)
b.done()

# #################################################################################################### Zone 2: White-Stone Ridge Terrace & Waymarker Arch (Center)
b = MB('Terrace', 'Ground')
uv_box(b, -4.6, -12.0, YARD, 3.2, -4.6, TER - .05, P['st_cream'], P['stone_lt'])
uv_box(b, -4.4, -11.8, TER - .05, 3.0, -4.8, TER, P['grass'])
b.done()
b = MB('Stairs', 'Ground')
# 7 smooth walkable stone steps rising cleanly from yard (v=-2.5, z=0) up to terrace (v=-4.6, z=TER)
for i in range(7):
    t0 = i / 7.0
    t1 = (i + 1) / 7.0
    va = -2.5 - t1 * 2.15
    vb = -2.5 - t0 * 2.15
    uv_box(b, -1.6, va, YARD - .05, 0.2, vb, TER * t1, P['stone_lt'], P['st_cream'])
b.done()
b = MB('Fence', 'Ground')
for u0, u1 in ((-4.3, -1.9), (0.5, 2.8)):
    n = max(2, int((u1 - u0) / 1.1))
    for i in range(n + 1):
        u = u0 + (u1 - u0) * i / n
        uv_box(b, u - .07, -4.78, TER, u + .07, -4.64, TER + .86, P['wood'])
    for z in (.36, .68):
        uv_box(b, u0, -4.74, TER + z, u1, -4.68, TER + z + .09, P['wood_lt'])
b.done()

# Ruined Stone Waymarker Arch framing entry from Ridge -> Sluice Gate Arena!
b = MB('Arch', 'Ground')
uv_box(b, 3.2, -2.0, YARD, 3.9, -1.3, YARD + 2.6, P['rampart'], P['stone_lt'])
uv_box(b, 3.2, 1.4, YARD, 3.9, 2.1, YARD + 2.6, P['rampart'], P['stone_lt'])
uv_box(b, 3.1, -2.1, YARD + 2.6, 4.0, 2.2, YARD + 3.15, P['stone_lt'], P['st_cream'])
b.done()

# Two scenic wooden bridges with handrails crossing down to the south bank (walkable loop!)
def add_bridge(name, u0, u1, v_start, span):
    br = MB(name, 'Ground')
    n = 11
    for i in range(n):
        va, vb = v_start + span * i / n, v_start + span * (i + 1) / n
        h = .04 + .38 * math.sin(math.pi * (i + .5) / n)
        uv_box(br, u0, va, h - .18, u1, vb, h, P['deck'])
    br.done()
    rl = MB(name + '_rail', 'Ground')
    for u in (u0 + .06, u1 - .06):
        pts = [uv(u, v_start + span * t) + (.04 + .38 * math.sin(math.pi * t),) for t in (0, .25, .5, .75, 1)]
        for q, r in zip(pts, pts[1:]):
            rl.tube([(q[0], q[1], q[2] + .72), (r[0], r[1], r[2] + .72)], .05, P['wood_dk'], n=4)
        for q in pts:
            rl.box(q[0] - .05, q[1] - .05, q[2] - .1, q[0] + .05, q[1] + .05, q[2] + .78, P['wood_dk'])
    rl.done()

add_bridge('Bridge_W', -5.2, -3.7, 2.0, 9.2)
add_bridge('Bridge_E', 1.2, 2.7, 2.2, 9.4)

# #################################################################################################### Zone 3: Towering Twin-Arch Sluice Gate Dam & Boss Arena (East)
b = MB('Arena', 'Ground')
uv_box(b, 6.2, -4.4, YARD - .04, 13.4, 3.6, YARD + .03, P['pave_arena'], P['earth'])
b.done()

# Low chamfered perimeter kerbs (wide west entrance & clean south edge overlooking basin)
b = MB('Rim', 'Ground')
uv_box(b, 6.1, -4.6, YARD, 13.5, -4.35, YARD + .22, P['kerb'])
uv_box(b, 6.1, 3.55, YARD, 13.5, 3.80, YARD + .22, P['kerb'])
uv_box(b, 13.35, -4.6, YARD, 13.6, 3.80, YARD + .22, P['kerb'])
b.done()

# Monumental Twin-Arch Stone Sluice Gate Dam crowning the northern edge of the arena!
b = MB('Dam', 'Ground')
for pu0, pu1 in ((6.2, 7.6), (9.4, 10.6), (12.4, 13.8)):
    uv_box(b, pu0, -6.8, LOW - 1, pu1, -4.5, 3.6, P['earth'], P['rampart'])
    uv_box(b, pu0 - .1, -6.9, 3.55, pu1 + .1, -4.4, 3.85, P['stone_lt'], P['st_cream'])
uv_box(b, 6.1, -6.8, 2.55, 13.9, -4.5, 3.6, P['earth'], P['rampart'])
uv_box(b, 6.05, -4.78, 3.60, 13.95, -4.45, 4.15, P['stone_lt'], P['st_cream'])
uv_box(b, 6.05, -6.85, 3.60, 13.95, -6.50, 4.15, P['stone_lt'], P['st_cream'])
for au0, au1 in ((7.6, 9.4), (10.6, 12.4)):
    uv_box(b, au0, -4.62, 2.38, au1, -4.42, 2.66, P['stone_lt'], P['st_cream'])
b.done()

b = MB('Gates', 'Ground')
for au0, au1 in ((7.62, 9.38), (10.62, 12.38)):
    uv_box(b, au0, -5.35, 0.05, au1, -5.02, 2.55, P['gate_wood'])
    for z in (.48, 1.08, 1.68, 2.24):
        uv_box(b, au0, -5.02, z, au1, -4.92, z + .11, P['iron'])
    cu = (au0 + au1) * 0.5
    uv_box(b, cu - .09, -5.05, 2.4, cu + .09, -4.88, 4.55, P['iron'])
    uv_box(b, cu - .55, -5.06, 4.42, cu + .55, -4.86, 4.62, P['iron'])
    uv_box(b, au0 - .04, -4.52, YARD - .02, au1 + .04, -4.22, YARD + .06, P['earth'])
    uv_box(b, au0 + .06, -4.52, YARD + .02, au1 - .06, -4.30, YARD + .07, P['gate_pool'])
b.done()

# Flower bed kerbs aligned to valley (u, v) axes
b = MB('Kerbs', 'Ground')
for (p, q), w, z, _p in BEDS:
    dx, dy = q[0] - p[0], q[1] - p[1]
    L = math.hypot(dx, dy) or 1.0
    nx, ny = -dy / L * (w * 0.52), dx / L * (w * 0.52)
    ex, ey = dx / L * 0.08, dy / L * 0.08
    pts = [
        (p[0] - ex - nx, p[1] - ey - ny),
        (q[0] + ex - nx, q[1] + ey - ny),
        (q[0] + ex + nx, q[1] + ey + ny),
        (p[0] - ex + nx, p[1] - ey + ny),
    ]
    b.prism(pts, z, z + 0.14, P['kerb'])
    in_pts = [
        (p[0] - nx * 0.72, p[1] - ny * 0.72),
        (q[0] - nx * 0.72, q[1] - ny * 0.72),
        (q[0] + nx * 0.72, q[1] + ny * 0.72),
        (p[0] + nx * 0.72, p[1] + ny * 0.72),
    ]
    b.prism(in_pts, z, z + 0.16, P['soil'])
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
        sun('Water_bounce', (.75, -.62, -.42), '#ffb48e', .45, 50)
    else:
        world_gradient('#4b6bc6', '#3952a3', .56)
        sun('Moon', (-.55, -.82, 1.25), '#b8ccff', 1.35, 1.6)
        sun('Bounce', (.8, -.6, .40), '#6d84d4', .34, 60)

GONE, CAST = ('Nothing_gone',), ('Nothing_cast',)
if A.walk:
    from pvwalk import walkcheck
    if A.live: pvlive.stage(GONE, CAST)
    walkcheck(V, [uv(-11.0, 1.0) + (YARD,)],
              {'mill': uv(-10.0, 1.0) + (YARD,), 'ridge': uv(-1.0, -7.0) + (TER,), 'arch': uv(3.6, 0.0) + (YARD,), 'boss_arena': uv(9.8, -0.4) + (YARD,)},
              (-30, -30, 30, 30), os.path.join(A.out, A.name + '_walk.json'), wet=('Water',), items=A.live or None)
    sys.exit(0)
setup_cycles(W, H, A.spp, transparent=True, exposure=-.05)
if A.live:
    from pvjobs import run
    run(A, globals(), dict(gone=GONE, cast=CAST, afloat=(), solo={}, poses={}, houses=(), dark=.2))
