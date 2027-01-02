"""Litna Town v3 — Astra's 8-building, 3-tier, mill-race-canal true-45-degree isometric town (1440x810)."""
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
P['water'] = water('harbour', '#0a5668', '#128089', '#2fb0a6', rough=.06, wave=1.1, glossy=.30)
P['grass'] = flat('grass', '#6f9a4c', vary=.06)
P['earth'] = bricks('bank_stone', '#9a8a78', '#837468', '#5e5856', .62, .30, .026)
P['wet_stone'] = bricks('wet_stone', '#847e78', '#6f6965', '#4c4848', .68, .34, .024, wet=0.25)
P['deck'] = planks('deck', '#b98a5a', '#a4774c', '#6d4a34', .24, 2.6)
P['kerb'] = bricks('kerb', '#dccfb2', '#cfc0a0', '#9d8f7a', .68, .30, .012, big=.35)
P['green_roof'] = rooftile('tile_green', '#2a5a4e', '#3c7a68', '#549680')


def plank(b, c, along, across, thick, m):
    c, u, v, n = Vector(c), Vector(along), Vector(across), Vector(thick)
    p = [c + u * i + v * j + n * k for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)]
    for q in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)):
        b.face([p[i] for i in q], m)


# 1. River / Main Canal Plane (WATER_Z = -1.25) — extended far past the camera frustum so NO void cut-off triangle ever appears!
b = MB('Water', 'Water')
b.face([(-68.0, -60.0, WATER_Z), (72.0, -60.0, WATER_Z), (72.0, 58.0, WATER_Z), (-68.0, 58.0, WATER_Z)], P['water'])
b.done()

# 2. Clean Cutaway Isometric 3-Tier Town Diorama (ZERO infinite ±52m dead grass!)
#    Main West & Central land (notched cleanly for the N-S Mill Race Canal X=-4..-1, Y=0..15.2!)
MAIN_LAND = [
    (-21.2, -7), (17, -7), (17, 15.2), (-1, 15.2), (-1, 0), (-4, 0), (-4, 15.2), (-21.2, 15.2),
]
land('TownYard', MAIN_LAND, WATER_Z - 1.5, YARD, P['grass'], P['earth'])
#    East Bank (compact Riverside Meadow landing right past the east bridge!)
land('EastBank', [(22, -7.5), (30.4, -7.5), (30.4, 15.2), (22, 15.2)], WATER_Z - 1.5, YARD, P['grass'], P['earth'])
#    Low Waterfront Quay Promenade (Z = -0.9, wet stone edge!)
b = MB('QuayPromenade', 'Ground')
b.box(-21.2, -10, WATER_Z - 1.5, 17, -7, LOW, P['wet_stone'], P['earth'])
b.done()
#    South Pier Jetty projecting straight into river with true plank top & sturdy pilings!
pj = MB('Jetty', 'Ground')
pj.box(-2, -13, LOW - 0.14, 4, -10, LOW + 0.02, P['deck'])
for x in (-1.75, 0.95, 3.75):
    for y in (-12.92, -10.18):
        pj.cyl(x, y, WATER_Z - 1.2, LOW + .26, .11, P['wood_dk'], n=8)
pj.done()

# Culvert retaining arch capping the south end of the mill-race canal cleanly below the street
cv = MB('MillRaceEdge', 'Ground')
cv.box(-4.2, -0.35, WATER_Z - 0.6, -0.8, 0.05, YARD + 0.06, P['rampart'], P['stone_lt'])
cv.done()

# Lush grass lip edging the canal & main yard edges
b = MB('Lip', 'Ground')
for line in (
    [(-17, -7), (17, -7)],
    [(17, -7), (17, 16)],
    [(22, -8), (22, 16)],
    [(-4, 0), (-4, 12)],
    [(-1, 0), (-1, 12)],
):
    lip(b, resample(line, .55), YARD, [P['leaf'], P['leaf_lt']], dens=6, w=.10, hang=.32)
b.done()

# 3. Upper White-Stone Guild Terrace (TER = 1.0, X=-1..7, Y=-1..10) + Railing + 2 Staircases!
b = MB('GuildTerrace', 'Ground')
b.box(-1, -1, YARD - 0.1, 7, 10, TER - 0.04, P['rampart'], P['stone_lt'])
b.box(-0.85, -0.85, TER - 0.04, 6.85, 9.85, TER, P['grass'], P['stone_lt'])
# Stone plaza apron crowning the Guild courtyard
b.box(0.0, -0.6, TER, 5.8, 3.0, TER + 0.03, P['pave'])
b.done()

b = MB('Stairs', 'Ground')
# Guild front staircase (X=1..4, Y=-3..-1, rising +Y to TER)
stairs(b, P, 1.0, -3.0, 4.0, -1.0, YARD, TER, '+y')
# Guild east staircase (X=7..9, Y=0..2, stepping down +X to Artisan Street!)
stairs(b, P, 7.0, 0.0, 9.0, 2.0, YARD, TER, '-x')
# Inn front riverside stairs (X=-9..-5, Y=-8.8..-7.0, rising +Y to Inn Square!)
stairs(b, P, -9.0, -8.8, -5.0, -7.0, LOW, YARD, '+y')
# Market riverside stairs (X=6..9, Y=-8.8..-7.0, rising +Y to Market Plaza!)
stairs(b, P, 6.0, -8.8, 9.0, -7.0, LOW, YARD, '+y')
b.done()

# Wooden terrace railings leaving both staircases cleanly open!
b = MB('Fence', 'Ground')
for xa, xb, ya, yb in ((-0.9, 0.9, -0.9, -0.9), (4.1, 6.9, -0.9, -0.9)):
    for i in range(max(2, int((xb - xa) / 1.2) + 1)):
        x = xa + (xb - xa) * i / max(1, int((xb - xa) / 1.2))
        b.box(x - .06, ya - .06, TER, x + .06, ya + .06, TER + .86, P['wood'])
    for z in (.36, .68):
        b.box(xa, ya - .04, TER + z, xb, ya + .04, TER + z + .09, P['wood_lt'])
b.done()

# 4. Cobblestone Main Street, Market Plaza, Inn Forecourt & Artisan Street (strict X/Y!)
b = MB('Path', 'Ground')
b.box(-10.5, -5.5, YARD, -3.5, -0.4, YARD + .03, P['pave_warm'])   # 宿前広場
b.box(-4.0, -5.2, YARD, 17.0, -2.6, YARD + .03, P['pave_warm'])    # 中央街路 (front side!)
b.box(5.0, -7.0, YARD, 14.0, -2.0, YARD + .028, P['pave_warm'])    # 市場広場
b.box(8.8, -3.0, YARD, 17.0, 2.8, YARD + .03, P['pave_warm'])      # 職人通り -> 東の木橋
b.box(22.0, -0.6, YARD, 29.0, 2.6, YARD + .03, P['pave_warm'])     # 草原入口
b.done()

# 5. Moored Teal Rowboat + East Wooden Bridge (X=17..22, Y=-0.5..2.5)
rowboat('Boat', P, 1.0, -14.0, WATER_Z - .02, rot=3, hull='teal', trim='cream', oars=True)

b = MB('Bridge', 'Ground')
n = 10
for i in range(n):
    xa, xb = 17.0 + 5.0 * i / n, 17.0 + 5.0 * (i + 1) / n
    h = .06 + .38 * math.sin(math.pi * (i + .5) / n)
    b.box(xa, -0.5, h - .16, xb, 2.5, h, P['deck'])
b.done()
b = MB('Bridge_rail', 'Ground')
for y in (-0.42, 2.42):
    pts = [(17.0 + 5.0 * t, y, .06 + .38 * math.sin(math.pi * t)) for t in (0, .25, .5, .75, 1)]
    for q, r in zip(pts, pts[1:]):
        b.tube([(q[0], q[1], q[2] + .78), (r[0], r[1], r[2] + .78)], .05, P['wood_dk'], n=4)
    for q in pts:
        b.box(q[0] - .05, y - .05, q[2] - .1, q[0] + .05, y + .05, q[2] + .84, P['wood_dk'])
b.done()

# 6. === ALL 8 BUILDINGS (3 Main + 5 Support, distinct heights/roofs/trim!) ===
# (1) 旅人の宿 (Inn — grand hero inn, red-brown roof, tall chimney, waterwheel on E wall!)
x0, y0, x1, y1 = INN
ib, iz, _ = house('Inn', P, x0, y0, x1, y1, YARD, [2.35, 1.95], 'st_cream', wall0='ashlar',
                  S=[[(.44, 'door', dict(m='teal', lit=False)), (.80, 'win', dict(w=.78, H=1.0))],
                     [(.24, 'win', dict(w=.86, H=1.05, shut='teal')), (.74, 'win', dict(w=.86, H=1.05, shut='teal'))]],
                  E=[[(.78, 'win', dict(w=.76, H=.98))],
                     [(.26, 'win', dict(w=.80, H=.66)), (.74, 'win', dict(w=.80, H=.66))]])
gable(ib, P, x0, y0, x1, y1, iz, 1.85, 'y', 'tile_red', 'st_cream', over=.38)
window(ib, P, face_S(x0, y0, 0), (x1 - x0) / 2, iz + .25, w=.64, H=.74, arch=True)
chimney(ib, P, x0 + 1.2, y1 - 1.2, iz + .45, iz + 2.45)
ib.done()

# (2) 宿の離れ (Inn Annex — low cozy gable beside laundry yard)
ax0, ay0, ax1, ay1 = INN_ANNEX
ab, az, _ = house('InnAnnex', P, ax0, ay0, ax1, ay1, YARD, [2.05], 'st_ochre', wall0='ashlar',
                  S=[[(.46, 'door', dict(m='wood_dk', lit=True)), (.80, 'win', dict(w=.68, H=.85))]],
                  E=[[(.50, 'win', dict(w=.70, H=.82))]])
gable(ab, P, ax0, ay0, ax1, ay1, az, 1.25, 'y', 'tile_brown', 'st_ochre', over=.30)
ab.done()

# (3) 民家A (House A — blue-slate roof peeking cleanly in upper-left midground!)
hx0, hy0, hx1, hy1 = HOUSE_A
hb, hz, _ = house('HouseA', P, hx0, hy0, hx1, hy1, YARD, [2.15, 1.75], 'st_blue', wall0='rampart',
                  S=[[(.36, 'win', dict(w=.74, H=.92)), (.72, 'win', dict(w=.74, H=.92))],
                     [(.48, 'win', dict(w=.78, H=.88, shut='navy'))]],
                  E=[[(.52, 'win', dict(w=.76, H=.90))]])
gable(hb, P, hx0, hy0, hx1, hy1, hz, 1.45, 'x', 'slate', 'st_blue', over=.32)
chimney(hb, P, hx0 + 0.9, hy1 - 0.9, hz + .3, hz + 1.9)
hb.done()

# (4) ギルド (Guild Hall — white stone + deep-green roof on TER=1.0 upper terrace!)
gx0, gy0, gx1, gy1 = GUILD
gb, gz, _ = house('Guild', P, gx0, gy0, gx1, gy1, TER, [2.40, 1.95], 'stone_lt', wall0='rampart',
                  S=[[(.48, 'door', dict(m='navy', lit=True))],
                     [(.26, 'win', dict(w=.82, H=1.0, shut='navy')), (.74, 'win', dict(w=.82, H=1.0, shut='navy'))]],
                  E=[[(.42, 'win', dict(w=.78, H=.96)), (.78, 'win', dict(w=.78, H=.96))],
                     [(.34, 'win', dict(w=.74, H=.88, shut='navy'))]])
gable(gb, P, gx0, gy0, gx1, gy1, gz, 1.65, 'x', 'green_roof', 'stone_lt', over=.34)
gb.done()

# (5) 資料庫 (Guild Archive annex)
rx0, ry0, rx1, ry1 = ARCHIVE
rb, rz, _ = house('Archive', P, rx0, ry0, rx1, ry1, TER, [2.05], 'st_cream', wall0='rampart',
                  S=[[(.50, 'win', dict(w=.58, H=.82))]],
                  E=[[(.50, 'win', dict(w=.66, H=.84))]])
gable(rb, P, rx0, ry0, rx1, ry1, rz, 1.05, 'y', 'green_roof', 'st_cream', over=.24)
rb.done()

# (6) 鍛冶工房 (Workshop — dark-brown roof + tall brick chimney!)
wx0, wy0, wx1, wy1 = WORKSHOP
wb, wz, _ = house('Workshop', P, wx0, wy0, wx1, wy1, YARD, [2.30], 'st_pink', wall0='brick_red',
                  S=[[(.42, 'door', dict(m='wood_dk', lit=True)), (.78, 'win', dict(w=.76, H=.92))]],
                  E=[[(.52, 'win', dict(w=.82, H=.92))]])
gable(wb, P, wx0, wy0, wx1, wy1, wz, 1.55, 'y', 'tile_brown', 'st_pink', over=.32)
chimney(wb, P, wx0 + 0.9, wy1 - 0.8, wz + .2, wz + 2.7)
wb.done()

# (7) 資材小屋 (Timber Shed)
sx0, sy0, sx1, sy1 = SHED
sb, sz, _ = house('Shed', P, sx0, sy0, sx1, sy1, YARD, [1.95], 'wood_lt', wall0='wood_dk',
                  S=[[(.50, 'door', dict(m='wood_dk', lit=False))]],
                  E=[[(.50, 'win', dict(w=.62, H=.64))]])
gable(sb, P, sx0, sy0, sx1, sy1, sz, 0.95, 'x', 'tile_brown', 'wood_lt', over=.24)
sb.done()

# (8) 河岸倉庫 (Low waterfront cargo warehouse — kept low so Inn sightline stays wide open!)
cx0, cy0, cx1, cy1 = WAREHOUSE
cb, cz, _ = house('Warehouse', P, cx0, cy0, cx1, cy1, YARD, [1.90], 'st_ochre', wall0='ashlar',
                  S=[[(.48, 'door', dict(m='teal_dk', lit=False))]],
                  E=[[(.50, 'win', dict(w=.68, H=.64))]])
gable(cb, P, cx0, cy0, cx1, cy1, cz, 0.95, 'y', 'slate', 'st_ochre', over=.26)
cb.done()

# 7. Signature 12-paddle rotating wooden Waterwheel (attached to Inn's E wall into mill-race canal!)
cx, cy, cz = WHEEL
b, R = MB('Wheel', 'Wheel'), 1.65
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
b.tube([(INN[2], cy, cz), (cx + .62, cy, cz)], .10, P['iron'], n=8)
b.box(cx + .52, cy - .11, WATER_Z - .6, cx + .72, cy + .11, cz + .16, P['wood_dk'])
b.done()

# 8. Crisp stone kerbs for flower beds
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
        point('Door_glow', (-7.2, -0.8, 1.7), '#ffb861', 30, .25)


GONE, CAST = ('Nothing_gone',), ('Nothing_cast',)
if A.walk:
    from pvwalk import walkcheck
    if A.live:
        pvlive.stage(GONE, CAST)
    walkcheck(V, [(-7.0, -9.2, LOW)], {
        'inn_front': (-7.0, -1.4, YARD),
        'guild_court': (2.5, 1.6, TER),
        'east_stairs': (9.5, 1.0, YARD),
        'workshop': (12.5, 1.0, YARD),
        'market': (8.8, -3.8, YARD),
        'pier': (0.5, -11.5, LOW),
        'bridge': (19.5, 1.0, .42),
    }, (-20, -16, 28, 16), os.path.join(A.out, A.name + '_walk.json'), wet=('Water',), items=A.live or None)
    sys.exit(0)

setup_cycles(W, H, A.spp, transparent=True, exposure=-.05)
if A.live:
    from pvjobs import run, spin
    run(A, globals(), dict(
        gone=GONE, cast=CAST, afloat=('Boat',),
        solo=dict(boat=('Boat',), wheel=('Wheel',)),
        poses=dict(wheel=spin(WHEEL, 'x', -360 / PADDLES / STEPS)),
        houses=('Inn', 'InnAnnex', 'HouseA', 'Guild', 'Archive', 'Workshop', 'Shed', 'Warehouse'),
        dark=.2,
    ))
