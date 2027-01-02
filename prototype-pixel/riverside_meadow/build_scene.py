"""Riverside Meadow (川縁の草原) — Astra v2 canonical map #2 (Blender Cycles build)."""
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
P['water'] = water('harbour', '#0d6072', '#17909c', '#38c0b4', rough=.06, wave=1.1, glossy=.30)
P['grass'] = flat('grass', '#74a14c', vary=.07)
P['earth'] = bricks('bank_stone', '#a4947a', '#8c7b66', '#625a52', .62, .30, .026)
P['deck'] = planks('deck', '#ba8c5c', '#a4774c', '#6d4a34', .24, 2.6)
P['sand'] = flat('sand', '#d6c39c', vary=.06)
P['trail'] = bricks('trail_stone', '#c4b496', '#b0a084', '#8b7c68', .85, .52, .022, big=.35)

# Water plane
b = MB('Water', 'Water')
b.face([(-60, -60, LOW), (60, -60, LOW), (60, 60, LOW), (-60, 60, LOW)], P['water'])
b.done()

# West Bank landing & wide East Meadow
land('WestApproach', WEST_APPROACH_POLY, LOW - 2, YARD, P['grass'], P['earth'])
land('Meadow', MEADOW_POLY, LOW - 2, YARD, P['grass'], P['earth'])

b = MB('Lip', 'Ground')
shore_m = [ms(mx, my) for mx, my in MEADOW_POLY_M[2:]]
lip(b, resample(shore_m, .65), YARD, [P['leaf'], P['leaf_lt']], dens=6, w=.10, hang=.30)
b.done()

# Sunlit meadow trail (West Bridge -> Practice Lawn -> East Forest Arch)
b = MB('Path', 'Ground')
path_ribbon(b, [ms(*p) for p in MAIN_TRAIL_M], 3.8, YARD + .026, P['trail'])
path_ribbon(b, [ms(*p) for p in WEST_TRAIL_M], 4.2, YARD + .026, P['trail'])
# Sandy shallow bypass lane right along south shore so players immediately spot the non-combat drift-crate path!
path_ribbon(b, [ms(*p) for p in SHALLOWS_M], 2.2, YARD + .018, P['sand'])
b.done()

# West Wooden Bridge (4.4m wide — matches Litna Town's east bridge!)
bx0, bx1, by0, by1 = BRIDGE_W_M
br = MB('Bridge_West', 'Ground')
n = 12
for i in range(n):
    ma = bx0 + (bx1 - bx0) * i / n
    mb = bx0 + (bx1 - bx0) * (i + 1) / n
    h = .02 + .26 * math.sin(math.pi * (i + .5) / n)
    br.prism([ms(ma, by0), ms(mb, by0), ms(mb, by1), ms(ma, by1)], h - .20, h, P['deck'])
br.done()
rl = MB('Bridge_West_rail', 'Ground')
for my_r in (by0 + .12, by1 - .12):
    pts = [(*ms(bx0 + (bx1 - bx0) * t, my_r), .02 + .26 * math.sin(math.pi * t)) for t in (0, .25, .5, .75, 1)]
    for q, r in zip(pts, pts[1:]):
        rl.tube([(q[0], q[1], q[2] + .72), (r[0], r[1], r[2] + .72)], .05, P['wood_dk'], n=4)
    for q in pts:
        rl.box(q[0] - .06, q[1] - .06, q[2] - .12, q[0] + .06, q[1] + .06, q[2] + .82, P['wood_dk'])
rl.done()

# Stone Waterwheel Mill Landmark north of the meadow!
x0, y0, x1, y1 = WHEEL_HOUSE
hb, hz, _ = house('WheelMill', P, x0, y0, x1, y1, YARD, [2.15, 1.75], 'st_cream', wall0='ashlar',
                  S=[[(.48, 'door', dict(m='wood_dk', lit=False))],
                     [(.35, 'win', dict(w=.72, H=.9, shut='teal')), (.74, 'win', dict(w=.72, H=.9, shut='teal'))]],
                  E=[[(.50, 'win', dict(w=.80, H=.95))]])
gable(hb, P, x0, y0, x1, y1, hz, 1.55, 'y', 'tile_red', 'st_cream', over=.32)
hb.done()

# Spinning 12-paddle Wooden Waterwheel landmark!
def plank(b, c, along, across, thick, m):
    c, u, v, n = Vector(c), Vector(along), Vector(across), Vector(thick)
    p = [c + u * i + v * j + n * k for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)]
    for q in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)):
        b.face([p[i] for i in q], m)

cx, cy, cz = WHEEL_POS
wb, R = MB('Wheel', 'Wheel'), 1.55
for x in (cx - .34, cx + .34):
    ring_ = [(x, cy + R * .86 * math.cos(math.pi * i / 18), cz + R * .86 * math.sin(math.pi * i / 18)) for i in range(37)]
    wb.tube(ring_, .075, P['wood'], n=4)
    for i in range(PADDLES // 2):
        a = 2 * math.pi * i / (PADDLES // 2)
        wb.tube([(x, cy, cz), (x, cy + R * .84 * math.cos(a), cz + R * .84 * math.sin(a))], .055, P['wood_dk'], n=4)
for i in range(PADDLES):
    a = 2 * math.pi * i / PADDLES
    c, s = math.cos(a), math.sin(a)
    plank(wb, (cx, cy + R * .86 * c, cz + R * .86 * s), (.38, 0, 0), (0, .24 * c, .24 * s), (0, -.035 * s, .035 * c), P['wood_lt'])
wb.done()

# East Forest Entry Stone Arch framing the route into ③ 霧杉の森!
p_n = ms(FOREST_GATE_M[0], FOREST_GATE_M[1] - 2.3)
p_s = ms(FOREST_GATE_M[0], FOREST_GATE_M[1] + 2.3)
arch = MB('ForestArch', 'Ground')
arch.box(p_n[0] - .42, p_n[1] - .42, YARD, p_n[0] + .42, p_n[1] + .42, YARD + 2.95, P['rampart'], P['stone_lt'])
arch.box(p_s[0] - .42, p_s[1] - .42, YARD, p_s[0] + .42, p_s[1] + .42, YARD + 2.95, P['rampart'], P['stone_lt'])
# Lintel beam spanning straight across the trail between the north and south stone pillars
arch.prism([
    ms(FOREST_GATE_M[0] - .50, FOREST_GATE_M[1] - 2.85),
    ms(FOREST_GATE_M[0] + .50, FOREST_GATE_M[1] - 2.85),
    ms(FOREST_GATE_M[0] + .50, FOREST_GATE_M[1] + 2.85),
    ms(FOREST_GATE_M[0] - .50, FOREST_GATE_M[1] + 2.85),
], YARD + 2.95, YARD + 3.50, P['stone_lt'])
arch.done()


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
    if A.live:
        pvlive.stage(GONE, CAST)
    walkcheck(V, [(*ms(*SPAWN_M), YARD)], {
        'solo': (*ms(*SOLO_SLIME_M), YARD),
        'shallows': (*ms(*DRIFT_CRATE_M), YARD),
        'pack': (*ms(*PACK_SLIMES_M[0]), YARD),
        'forest_entry': (*ms(*FOREST_GATE_M), YARD),
    }, (-28, -24, 34, 24), os.path.join(A.out, A.name + '_walk.json'), wet=('Water',), items=A.live or None)
    sys.exit(0)

setup_cycles(W, H, A.spp, transparent=True, exposure=-.05)
if A.live:
    from pvjobs import run, spin
    run(A, globals(), dict(gone=GONE, cast=CAST, afloat=(), solo=dict(wheel=('Wheel',)), poses=dict(wheel=spin(WHEEL_POS, 'x', -360 / PADDLES / STEPS)), houses=('WheelMill',), dark=.2))
