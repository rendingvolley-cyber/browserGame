"""Mist Forest v2 — Astra MIST_FOREST_ASTRA.md cool emerald-teal cedar gorge diorama (1440x810)."""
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
ap.add_argument('--out', required=True)
ap.add_argument('--name', default='r')
ap.add_argument('--spp', type=int, default=14)
ap.add_argument('--mood', default='morning')
ap.add_argument('--px', action='store_true')
ap.add_argument('--walk', action='store_true')
ap.add_argument('--live', default='')
ap.add_argument('--jobs', default='')
A = ap.parse_args(sys.argv[sys.argv.index('--') + 1:])
os.makedirs(A.out, exist_ok=True)
pvkit.PIXEL[0] = True

V = View(W, H, CX, CY, 0)
sc = new_scene()
V.make(sc)
P = pal()

# Astra cool emerald-teal palette!
P['water'] = water('mist_stream', '#103943', '#176064', '#53aaa0', rough=.065, wave=.95, glossy=.34)
P['foam'] = flat('mf_foam', '#daede0', rough=.45, vary=.04)
P['moss'] = flat('mf_moss', '#42785a', vary=.09)
P['moss_lt'] = flat('mf_moss_lt', '#6c9c64', vary=.08)
P['moss_dk'] = flat('mf_moss_dk', '#2f604e', vary=.09)
P['trail_soil'] = flat('mf_trail', '#6c6a56', vary=.08)
P['wet_rock'] = bricks('mf_wet_rock', '#4a6266', '#3a5056', '#27383e', .66, .34, .024, wet=0.22)
P['deck'] = planks('mf_deck', '#79563e', '#654734', '#423026', .22, 2.4)
P['stone_br'] = bricks('mf_stone_br', '#6f827c', '#586c68', '#334444', .58, .28, .020)
P['cedar_bark'] = flat('mf_cedar_bark', '#493831', vary=.08)
P['cedar_roof'] = flat('mf_cedar_roof', '#205348', vary=.07)
P['boat_teal'] = flat('mf_boat_teal', '#2c686e', vary=.05)
P['lantern_glow'] = litglass('mf_lantern_glow', '#a55728', '#ed9d43', '#ffde91', s=2.2, scale=1.6, cam=1.0)

# 1. Winding cool emerald-teal stream plane (WATER_Z = -1.25) — bounded cleanly to the diorama!
wb = MB('Water', 'Water')
wb.face([(-14.6, -11.6, WATER_Z), (16.4, -11.6, WATER_Z), (16.4, -2.8, WATER_Z), (-14.6, -2.8, WATER_Z)], P['water'])
wb.done()

# 2. Clean Cutaway Isometric Cedar Gorge Diorama (ZERO infinite ±52m dead grass!)
#    South Bank notched cleanly for Ferry Pool (7.0..16.0, -10.0..-4.0) AND Ferry Stairs (4.0..6.0, -8.0..-6.0)!
SOUTH_POLY = [
    (-14.2, -11.6), (7.0, -11.6), (7.0, -8.0),
    (4.0, -8.0), (4.0, -6.0), (7.0, -6.0), (7.0, -5.6), (-14.2, -5.6),
]
land('SouthBank', SOUTH_POLY, WATER_Z - 1.5, FOREST_FLOOR, P['moss'], P['wet_rock'])

#    Ferry low bank shelf (X=6..7, Y=-8.5..-5.8, Z=CREEK=-0.55) + timber Ferry Deck (7..10, -7.8..-5.8)!
fb = MB('FerryBank', 'Ground')
fb.box(6.0, -8.6, WATER_Z - 1.2, 7.05, -5.6, CREEK + 0.02, P['wet_rock'], P['stone_br'])
fb.box(7.0, -7.8, CREEK - 0.14, 10.0, -5.8, CREEK + 0.02, P['deck'])
for fx_ in (7.2, 8.5, 9.8):
    for fy_ in (-7.72, -5.88):
        fb.cyl(fx_, fy_, WATER_Z - 1.0, CREEK + 0.28, 0.10, P['cedar_bark'], n=8)
# Ferry lantern post (glows warmly at dusk/night)
fb.box(FERRY_LANTERN[0] - 0.08, FERRY_LANTERN[1] - 0.08, CREEK, FERRY_LANTERN[0] + 0.08, FERRY_LANTERN[1] + 0.08, CREEK + 0.98, P['cedar_bark'])
fb.box(FERRY_LANTERN[0] - 0.12, FERRY_LANTERN[1] - 0.12, CREEK + 0.96, FERRY_LANTERN[0] + 0.12, FERRY_LANTERN[1] + 0.12, CREEK + 1.22, P['lantern_glow'])
fb.done()

# Moored ferry rowboat gently floating east of dock!
rowboat('FerryBoat', P, FERRY_BOAT[0], FERRY_BOAT[1], WATER_Z - 0.02, rot=2, hull='teal', trim='cream', oars=True)

#    Main Mossy Forest Bank (trimmed strictly to playable cedar gorge!)
MAIN_POLY = [
    (-14.2, -4.0), (10.5, -4.0), (10.5, 11.4), (-14.2, 11.4),
]
land('MainForest', MAIN_POLY, WATER_Z - 1.5, FOREST_FLOOR, P['moss'], P['wet_rock'])

#    West High Cedar Ledge (bee combat plateau & waterfall source! Z = HIGH_CEDAR = 1.0)
WEST_POLY = [
    (-14.2, -4.0), (-4.5, -4.0), (-4.5, 2.0), (-11.5, 2.0), (-11.5, 4.0), (-14.2, 4.0),
]
land('WestHigh', WEST_POLY, FOREST_FLOOR - 0.15, HIGH_CEDAR, P['moss_lt'], P['wet_rock'])

#    East Cedar Ledge + Mine Path sticking cleanly out to portalEast edge (Z = CEDAR_LEDGE = 0.44)
EAST_POLY = [
    (2.0, -4.0), (10.5, -4.0), (10.5, 3.0), (18.4, 3.0), (18.4, 8.2), (10.5, 8.2), (10.5, 11.4), (2.0, 11.4),
]
land('EastLedge', EAST_POLY, FOREST_FLOOR - 0.15, CEDAR_LEDGE, P['moss_dk'], P['wet_rock'])

# Overhanging lush mossy cliff lips along the stream & ledges!
lb = MB('MossLip', 'Ground')
for line, z in (
    ([(-12.0, -5.6), (-3.4, -5.6)], FOREST_FLOOR),
    ([(-0.2, -5.6), (2.9, -5.6)], FOREST_FLOOR),
    ([(-12.0, -4.0), (-10.2, -4.0)], HIGH_CEDAR),
    ([(-7.4, -4.0), (-4.5, -4.0)], HIGH_CEDAR),
    ([(-4.5, -4.0), (-3.4, -4.0)], FOREST_FLOOR),
    ([(-0.2, -4.0), (2.0, -4.0)], FOREST_FLOOR),
    ([(6.1, -4.0), (10.5, -4.0)], CEDAR_LEDGE),
):
    lip(lb, resample(line, .55), z, [P['leaf'], P['moss_lt']], dens=6, w=.11, hang=.30)
lb.done()

# 3. Waterfall ledge, cascading vertical sheet & foamy plunge pool at (-11.5, -4.8)!
wf = MB('Waterfall', 'Water')
wf.box(-13.8, -5.55, FOREST_FLOOR - 0.3, -11.4, -4.05, HIGH_CEDAR + 0.04, P['wet_rock'])
wf.face([(-11.42, -5.50, HIGH_CEDAR + 0.02), (-11.42, -4.10, HIGH_CEDAR + 0.02), (-10.95, -4.10, WATER_Z + 0.02), (-10.95, -5.50, WATER_Z + 0.02)], P['foam'])
wf.box(-11.4, -5.62, WATER_Z - 0.05, -10.2, -3.98, WATER_Z + 0.14, P['foam'])
wf.done()

# 4. Organic mossy worn-earth clearings & natural foot trails (NO ugly square beige carpets!)
P['moss_worn'] = flat('mf_moss_worn', '#527e58', vary=.09)
def pad(name, pts, z, mat):
    pb = MB(name, 'Ground')
    pb.face([(x, y, z) for x, y in pts], mat)
    pb.done()

pad('TrailSouth', [(-3.1, -11.3), (-0.6, -11.3), (-0.3, -8.2), (-0.6, -5.7), (-3.2, -5.7), (-3.3, -8.4)], FOREST_FLOOR + 0.024, P['moss_worn'])
pad('TrailCenter', [(-3.2, -3.7), (-0.5, -3.9), (1.5, -2.8), (1.8, 1.8), (1.2, 4.8), (-1.8, 5.0), (-3.4, 3.2), (-3.5, -1.2)], FOREST_FLOOR + 0.022, P['moss_worn'])
pad('TrailEast', [(3.2, -3.1), (6.8, -3.3), (9.6, -1.4), (10.0, 4.6), (8.6, 7.1), (4.2, 7.2), (2.4, 5.2), (2.4, -1.2)], CEDAR_LEDGE + 0.022, P['moss_worn'])
pad('TrailMine', [(9.6, 4.4), (18.2, 4.4), (18.2, 6.7), (9.6, 6.7)], CEDAR_LEDGE + 0.026, P['trail_soil'])

# 5. Three Bridges + Two Ramps + Two Staircases matching plan.py formulas EXACTLY!
#    a) Central Wooden Bridge (-3.3..-0.3, -5.8..-3.8, Z=0.0)
bb = MB('WoodBridge', 'Ground')
bb.box(WOOD_BRIDGE[0], WOOD_BRIDGE[1], -0.18, WOOD_BRIDGE[2], WOOD_BRIDGE[3], FOREST_FLOOR, P['deck'])
for bx in (WOOD_BRIDGE[0] + 0.12, WOOD_BRIDGE[2] - 0.12):
    bb.box(bx - 0.06, WOOD_BRIDGE[1] + 0.05, 0.0, bx + 0.06, WOOD_BRIDGE[3] - 0.05, 0.56, P['cedar_bark'])
    for by in (WOOD_BRIDGE[1] + 0.15, WOOD_BRIDGE[3] - 0.15):
        bb.box(bx - 0.08, by - 0.08, WATER_Z - 0.8, bx + 0.08, by + 0.08, 0.72, P['cedar_bark'])
bb.done()

#    b) West Sloped Footbridge (-10.0..-7.5, -5.8..-3.8, Z=0.0 -> 1.0)
wb_ = MB('WestFootbridge', 'Ground')
for i in range(8):
    ya = WEST_FOOTBRIDGE[1] + (WEST_FOOTBRIDGE[3] - WEST_FOOTBRIDGE[1]) * i / 8.0
    yb = WEST_FOOTBRIDGE[1] + (WEST_FOOTBRIDGE[3] - WEST_FOOTBRIDGE[1]) * (i + 1) / 8.0
    za, zb = west_bridge_z(ya), west_bridge_z(yb)
    zm = 0.5 * (za + zb)
    wb_.box(WEST_FOOTBRIDGE[0], ya, zm - 0.16, WEST_FOOTBRIDGE[2], yb, zm, P['deck'])
for bx in (WEST_FOOTBRIDGE[0] + 0.12, WEST_FOOTBRIDGE[2] - 0.12):
    for by in (WEST_FOOTBRIDGE[1] + 0.15, WEST_FOOTBRIDGE[3] - 0.15):
        wb_.box(bx - 0.08, by - 0.08, WATER_Z - 0.8, bx + 0.08, by + 0.08, west_bridge_z(by) + 0.72, P['cedar_bark'])
wb_.done()

#    c) East Arched Stone Bridge (3.0..6.0, -5.8..-3.5, Z=0.0 -> 0.44)
sb = MB('StoneBridge', 'Ground')
for i in range(8):
    ya = STONE_BRIDGE[1] + (STONE_BRIDGE[3] - STONE_BRIDGE[1]) * i / 8.0
    yb = STONE_BRIDGE[1] + (STONE_BRIDGE[3] - STONE_BRIDGE[1]) * (i + 1) / 8.0
    zm = 0.5 * (stone_bridge_z(ya) + stone_bridge_z(yb))
    sb.box(STONE_BRIDGE[0], ya, WATER_Z - 0.8, STONE_BRIDGE[2], yb, zm, P['stone_br'])
for bx in (STONE_BRIDGE[0] + 0.15, STONE_BRIDGE[2] - 0.15):
    sb.box(bx - 0.12, STONE_BRIDGE[1], 0.0, bx + 0.12, STONE_BRIDGE[3], 0.72, P['stone_br'])
# Stone bridge lantern post
sb.box(STONE_LANTERN[0] - 0.08, STONE_LANTERN[1] - 0.08, FOREST_FLOOR, STONE_LANTERN[0] + 0.08, STONE_LANTERN[1] + 0.08, FOREST_FLOOR + 0.96, P['cedar_bark'])
sb.box(STONE_LANTERN[0] - 0.12, STONE_LANTERN[1] - 0.12, FOREST_FLOOR + 0.95, STONE_LANTERN[0] + 0.12, STONE_LANTERN[1] + 0.12, FOREST_FLOOR + 1.20, P['lantern_glow'])
sb.done()

#    d) Smooth West Ramp (-4.5..-2.5, -1.5..1.5, Z=1.0 -> 0.0) & East Ramp (0..2, -2.8..-0.8, Z=0.0 -> 0.44)
rb = MB('Ramps', 'Ground')
for i in range(8):
    xa = WEST_RAMP[0] + (WEST_RAMP[2] - WEST_RAMP[0]) * i / 8.0
    xb = WEST_RAMP[0] + (WEST_RAMP[2] - WEST_RAMP[0]) * (i + 1) / 8.0
    za, zb = west_ramp_z(xa), west_ramp_z(xb)
    rb.face([(xa, WEST_RAMP[1], za), (xb, WEST_RAMP[1], zb), (xb, WEST_RAMP[3], zb), (xa, WEST_RAMP[3], za)], P['trail_soil'])
    rb.face([(xa, WEST_RAMP[1], -0.1), (xb, WEST_RAMP[1], -0.1), (xb, WEST_RAMP[1], zb), (xa, WEST_RAMP[1], za)], P['wet_rock'])
for i in range(6):
    xa = EAST_RAMP[0] + (EAST_RAMP[2] - EAST_RAMP[0]) * i / 6.0
    xb = EAST_RAMP[0] + (EAST_RAMP[2] - EAST_RAMP[0]) * (i + 1) / 6.0
    za, zb = east_ramp_z(xa), east_ramp_z(xb)
    rb.face([(xa, EAST_RAMP[1], za), (xb, EAST_RAMP[1], zb), (xb, EAST_RAMP[3], zb), (xa, EAST_RAMP[3], za)], P['trail_soil'])
    rb.face([(xa, EAST_RAMP[1], -0.1), (xb, EAST_RAMP[1], -0.1), (xb, EAST_RAMP[1], zb), (xa, EAST_RAMP[1], za)], P['wet_rock'])
rb.done()

#    e) Stone Stairs: Ferry Stairs (4..6, -8..-6, Z=0 -> -0.55) & Elite Stairs (0..2, 3.5..5.5, Z=0 -> 0.44)
stb = MB('Stairs', 'Ground')
stairs(stb, P, FERRY_STAIRS[0], FERRY_STAIRS[1], FERRY_STAIRS[2], FERRY_STAIRS[3], CREEK, FOREST_FLOOR, '-x')
stairs(stb, P, ELITE_STAIRS[0], ELITE_STAIRS[1], ELITE_STAIRS[2], ELITE_STAIRS[3], FOREST_FLOOR, CEDAR_LEDGE, '+x')
stb.done()

# 6. East Timber Gate leading to Old Mine (`MINE_GATE`)
gb = MB('MineGate', 'Ground')
gx0, gy0, gx1, gy1 = MINE_GATE
for gy in (gy0 + 0.15, gy1 - 0.15):
    gb.box(gx0, gy - 0.18, CEDAR_LEDGE, gx0 + 0.38, gy + 0.18, CEDAR_LEDGE + 2.85, P['cedar_bark'])
gb.box(gx0 - 0.14, gy0 - 0.40, CEDAR_LEDGE + 2.65, gx0 + 0.52, gy1 + 0.40, CEDAR_LEDGE + 3.05, P['cedar_roof'])
gb.box(gx0 + 0.04, gy0 - 0.12, CEDAR_LEDGE + 2.20, gx0 + 0.34, gy1 + 0.12, CEDAR_LEDGE + 2.45, P['wood'])
gb.done()


def light(mood):
    pvlive.clear_lights()
    if mood == 'morning':
        world_gradient('#72aac8', '#c8e6dc', .62)
        sun('Canopy_sun', (-.62, -.85, 1.12), '#e8f4cc', 4.8, 1.2)
        sun('Mist_bounce', (.9, -.5, .42), '#9ad8cc', .56, 60)
        sun('Water_bounce', (.75, -.62, -.42), '#7ccbc4', .78, 50)
    elif mood == 'sunset':
        world_gradient('#787cb4', '#f2bd94', .74)
        sun('Low_sun', (.88, -.42, .45), '#ffb462', 4.4, 1.6)
        sun('Cool_fill', (-.65, -.7, .55), '#78a0be', .58, 60)
        point('Stone_glow', (STONE_LANTERN[0], STONE_LANTERN[1], FOREST_FLOOR + 1.10), '#ffd08a', 26, .22)
        point('Ferry_glow', (FERRY_LANTERN[0], FERRY_LANTERN[1], CREEK + 1.10), '#ffbd63', 30, .22)
    else:
        world_gradient('#2c4d80', '#1e355e', .50)
        sun('Moon', (-.55, -.80, 1.25), '#9cc6f5', 1.28, 1.5)
        sun('Mist_fill', (.8, -.6, .35), '#46748a', .38, 60)
        point('Stone_glow', (STONE_LANTERN[0], STONE_LANTERN[1], FOREST_FLOOR + 1.10), '#ffd08a', 40, .22)
        point('Ferry_glow', (FERRY_LANTERN[0], FERRY_LANTERN[1], CREEK + 1.10), '#ffbd63', 46, .22)


GONE, CAST = ('Nothing_gone',), ('Nothing_cast',)
if A.walk:
    from pvwalk import walkcheck
    if A.live:
        pvlive.stage(GONE, CAST)
    walkcheck(V, [tuple(SPAWN)], {
        'west': tuple(PORTAL_WEST),
        'east': tuple(PORTAL_EAST),
        'ferry': tuple(FERRY_LANDING),
        **{k: tuple(v) for k, v in ENEMIES.items()},
    }, (-16, -12, 19, 11), os.path.join(A.out, A.name + '_walk.json'), wet=('Water',), items=A.live or None)
    sys.exit(0)

setup_cycles(W, H, A.spp, transparent=True, exposure=-.04)
if A.live:
    from pvjobs import run
    run(A, globals(), dict(
        gone=GONE, cast=CAST, afloat=(),
        solo={}, poses={}, houses=(),
        dark=.2,
    ))
