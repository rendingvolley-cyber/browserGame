"""Litna Town (リトナ宿場) — Astra v2 canonical town scene (whitebox-first Blender build)."""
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
ap.add_argument('--out', required=True); ap.add_argument('--name', default='t'); ap.add_argument('--spp', type=int, default=12)
ap.add_argument('--mood', default='morning'); ap.add_argument('--px', action='store_true'); ap.add_argument('--walk', action='store_true')
ap.add_argument('--live', default=''); ap.add_argument('--jobs', default=''); ap.add_argument('--save', action='store_true'); ap.add_argument('--solo', default=''); ap.add_argument('--wall', action='store_true')
A = ap.parse_args(sys.argv[sys.argv.index('--') + 1:])
os.makedirs(A.out, exist_ok=True)
pvkit.PIXEL[0] = True

V = View(W, H, CX, CY, 0)
sc = new_scene()
V.make(sc)
P = pal()
P['water'] = water('harbour', '#0b5c6e', '#148894', '#34b8ae', rough=.06, wave=1.1, glossy=.30)
P['grass'] = flat('grass', '#749f50', vary=.06)
P['earth'] = bricks('bank_stone', '#a49480', '#8d7d70', '#655f5d', .62, .30, .026)
P['deck'] = planks('deck', '#ba8c5c', '#a4774c', '#6d4a34', .24, 2.6)
P['forge_roof'] = rooftile('tile_slate', '#525e74', '#3f4a5e', '#2d3646')

# Water plane
b = MB('Water', 'Water')
b.face([(-60, -60, LOW), (60, -60, LOW), (60, 60, LOW), (-60, 60, LOW)], P['water'])
b.done()

# West Bank (Litna Town) & East Bank (entry to Riverside Meadow!)
land('TownLand', WEST_POLY, LOW - 2, YARD, P['grass'], P['earth'])
land('EastBank', EAST_POLY, LOW - 2, YARD, P['grass'], P['earth'])

# Crisp leaf lip along the south/east shoreline
b = MB('Lip', 'Ground')
shore_west = [ms(mx, my) for mx, my in WEST_POLY_M[1:]]
shore_east = [ms(mx, my) for mx, my in EAST_POLY_M]
for line in (shore_west[1:-1], shore_east[1:]):
    lip(b, resample(line, .65), YARD, [P['leaf'], P['leaf_lt']], dens=6, w=.10, hang=.30)
b.done()

# Wide straight front cobblestone street (4.5m!) + side paths to doors & south pier
b = MB('Path', 'Ground')
path_ribbon(b, [ms(*p) for p in MAIN_ROAD_M], 4.4, YARD + .028, P['pave_warm'])
path_ribbon(b, [ms(*p) for p in BRIDGE_ROAD_M], 4.4, YARD + .028, P['pave_warm'])
path_ribbon(b, [ms(*p) for p in SIDE_INN_M], 2.3, YARD + .025, P['pave_warm'])
path_ribbon(b, [ms(*p) for p in SIDE_GUILD_M], 2.3, YARD + .025, P['pave_warm'])
path_ribbon(b, [ms(*p) for p in SIDE_WORKSHOP_M], 2.3, YARD + .025, P['pave_warm'])
path_ribbon(b, [ms(*p) for p in SIDE_PIER_M], 2.8, YARD + .025, P['pave_warm'])
# Central sunlit plaza apron around Nii's market & clean stone quay header flush with Pier!
plaza = [ms(3.0, 4.1), ms(11.4, 4.1), ms(11.4, 8.15), ms(3.0, 8.15)]
b.prism(plaza, YARD, YARD + .022, P['pave_warm'])
# Crisp stone kerb borders along the north and south edge of the main road (leads the eye east!)
P['kerb'] = bricks('kerb', '#e0d4bc', '#cfc2a8', '#988c78', .68, .30, .012, big=.35)
b.prism([ms(-24.0, -0.35), ms(18.0, -0.35), ms(18.0, -0.10), ms(-24.0, -0.10)], YARD, YARD + .08, P['kerb'])
b.prism([ms(-24.0, 4.12), ms(3.0, 4.12), ms(3.0, 4.35), ms(-24.0, 4.35)], YARD, YARD + .08, P['kerb'])
b.prism([ms(11.4, 4.12), ms(18.0, 4.12), ms(18.0, 4.35), ms(11.4, 4.35)], YARD, YARD + .08, P['kerb'])
b.done()

# Flower bed kerbs between the three north buildings
kb = MB('BedKerbs', 'Ground')
for (p, q), w, z, _p in BEDS:
    dx, dy = q[0] - p[0], q[1] - p[1]
    ln = max(0.01, math.hypot(dx, dy))
    tx, ty = dx / ln, dy / ln
    nx, ny = -ty * (w / 2), tx * (w / 2)
    outer = [(p[0] - nx, p[1] - ny), (q[0] - nx, q[1] - ny), (q[0] + nx, q[1] + ny), (p[0] + nx, p[1] + ny)]
    in_n = max(0.05, w / 2 - 0.11)
    ix, iy = -ty * in_n, tx * in_n
    inner = [(p[0] + tx * 0.11 - ix, p[1] + ty * 0.11 - iy), (q[0] - tx * 0.11 - ix, q[1] - ty * 0.11 - iy),
             (q[0] - tx * 0.11 + ix, q[1] - ty * 0.11 + iy), (p[0] + tx * 0.11 + ix, p[1] + ty * 0.11 + iy)]
    kb.prism(outer, z, z + .12, P['kerb'])
    kb.prism(inner, z + .10, z + .14, P['soil'])
kb.done()

# Low rustic wooden fence framing the north town border (gives cozy town depth, zero void!)
fn = MB('NorthFence', 'Ground')
for seg in ((-24.5, -18.5), (-10.8, 1.5), (8.6, 11.2), (16.2, 17.6)):
    mx0, mx1 = seg
    steps = max(2, int((mx1 - mx0) / 1.5))
    for i in range(steps + 1):
        wx, wy = ms(mx0 + (mx1 - mx0) * i / steps, -9.8)
        fn.box(wx - .08, wy - .08, YARD, wx + .08, wy + .08, YARD + .92, P['wood'])
    for z in (.36, .70):
        ax, ay = ms(mx0, -9.8)
        bx, by = ms(mx1, -9.8)
        fn.tube([(ax, ay, YARD + z), (bx, by, YARD + z)], .055, P['wood_lt'], n=4)
fn.done()

# Wooden Pier Jetty on South Shoreline (オル's ship dock!)
px0, px1, py0, py1 = PIER_M
pier_quad = [ms(px0, py0), ms(px1, py0), ms(px1, py1), ms(px0, py1)]
pr = MB('Pier', 'Ground')
pr.prism(pier_quad, YARD - .22, YARD + .02, P['deck'])
for mx, my in ((px0 + .3, py1 - .3), (px1 - .3, py1 - .3), (px0 + .3, py0 + .5), (px1 - .3, py0 + .5)):
    wx, wy = ms(mx, my)
    pr.box(wx - .14, wy - .14, LOW - .8, wx + .14, wy + .14, YARD + .1, P['wood_dk'])
pr.done()

# Wide straight Wooden Bridge (4.6m!) across the East Tributary -> straight to Riverside Meadow!
bx0, bx1, by0, by1 = BRIDGE_M
br = MB('Bridge_East', 'Ground')
n = 12
for i in range(n):
    ma = bx0 + (bx1 - bx0) * i / n
    mb = bx0 + (bx1 - bx0) * (i + 1) / n
    h = .02 + .26 * math.sin(math.pi * (i + .5) / n)
    q = [ms(ma, by0), ms(mb, by0), ms(mb, by1), ms(ma, by1)]
    br.prism(q, h - .20, h, P['deck'])
br.done()
rl = MB('Bridge_East_rail', 'Ground')
for my_r in (by0 + .12, by1 - .12):
    pts = [(*ms(bx0 + (bx1 - bx0) * t, my_r), .02 + .26 * math.sin(math.pi * t)) for t in (0, .25, .5, .75, 1)]
    for q, r in zip(pts, pts[1:]):
        rl.tube([(q[0], q[1], q[2] + .72), (r[0], r[1], r[2] + .72)], .05, P['wood_dk'], n=4)
    for q in pts:
        rl.box(q[0] - .06, q[1] - .06, q[2] - .12, q[0] + .06, q[1] + .06, q[2] + .82, P['wood_dk'])
rl.done()

# 1. 旅人の宿 (Inn) — West start-screen landmark! Front S door & E kitchen window face street!
ix0, iy0, ix1, iy1 = INN
ib, iz, _ = house('Inn', P, ix0, iy0, ix1, iy1, YARD, [2.25, 1.85], 'st_cream', wall0='ashlar',
                  S=[[(.48, 'door', dict(m='teal', lit=False)), (.82, 'win', dict(w=.72, H=.95))],
                     [(.26, 'win', dict(w=.82, H=1.0, shut='teal')), (.74, 'win', dict(w=.82, H=1.0, shut='teal'))]],
                  E=[[(.32, 'win', dict(w=.78, H=.95)), (.72, 'win', dict(w=.78, H=.95))],
                     [(.28, 'win', dict(w=.76, H=.85, shut='teal')), (.72, 'win', dict(w=.76, H=.85, shut='teal'))]])
gable(ib, P, ix0, iy0, ix1, iy1, iz, 1.65, 'y', 'tile_red', 'st_cream', over=.34)
chimney(ib, P, ix0 + 1.0, iy1 - 1.0, iz + .4, iz + 2.1)
ib.done()

# 2. ギルド (Guild Hall) — Central north! Crisp blue/slate roof & arched stone door!
gx0, gy0, gx1, gy1 = GUILD
gb, gz, _ = house('Guild', P, gx0, gy0, gx1, gy1, YARD, [2.35, 1.9], 'st_ochre', wall0='rampart',
                  S=[[(.50, 'door', dict(m='navy', lit=True))],
                     [(.28, 'win', dict(w=.82, H=1.0, shut='navy')), (.72, 'win', dict(w=.82, H=1.0, shut='navy'))]],
                  E=[[(.35, 'win', dict(w=.80, H=.98)), (.75, 'win', dict(w=.80, H=.98))],
                     [(.32, 'win', dict(w=.76, H=.88, shut='navy')), (.72, 'win', dict(w=.76, H=.88, shut='navy'))]])
gable(gb, P, gx0, gy0, gx1, gy1, gz, 1.55, 'x', 'slate', 'st_ochre', over=.32)
gb.done()

# 3. 鍛冶工房 (Workshop / Forge) — East north! Warm brick chimney & brown roof!
wx0, wy0, wx1, wy1 = WORKSHOP
wb, wz, _ = house('Workshop', P, wx0, wy0, wx1, wy1, YARD, [2.25], 'st_pink', wall0='brick_red',
                  S=[[(.44, 'door', dict(m='wood_dk', lit=True)), (.80, 'win', dict(w=.72, H=.88))]],
                  E=[[(.52, 'win', dict(w=.85, H=.95))]])
gable(wb, P, wx0, wy0, wx1, wy1, wz, 1.45, 'y', 'tile_brown', 'st_pink', over=.30)
chimney(wb, P, wx0 + 0.9, wy1 - 0.9, wz + .2, wz + 2.3)
wb.done()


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
        'towa': (*ms(*TOWA_M), YARD),
        'guild': (*ms(*ISA_M), YARD),
        'stall': (*ms(*NII_M), YARD),
        'pier': (*ms(*ORU_M), YARD),
        'workshop': (*ms(*GARO_M), YARD),
        'bridge': (*ms(20.3, 2.0), .24),
        'east_exit': (*ms(25.5, 2.0), YARD),
    }, (-28, -24, 34, 24), os.path.join(A.out, A.name + '_walk.json'), wet=('Water',), items=A.live or None)
    sys.exit(0)

setup_cycles(W, H, A.spp, transparent=True, exposure=-.05)
if A.live:
    from pvjobs import run
    run(A, globals(), dict(gone=GONE, cast=CAST, afloat=(), solo={}, poses={}, houses=('Inn', 'Guild', 'Workshop'), dark=.2))
