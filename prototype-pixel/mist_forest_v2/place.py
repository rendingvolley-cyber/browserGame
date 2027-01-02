"""Mist Forest v2 — tall emerald cedar groves, mossy rocks, reeds, lilies, lanterns & clear sightlines!"""
import os, sys, math
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.environ.get('PVKIT') or os.path.join(HERE, '..', '_kit'), HERE]
import numpy as np
from pvplace import Place
import pvbeds, pvdrawn
from plan import *

P = Place(W, H, CX, CY)
rs = np.random.RandomState(SEED)

# Protected zones: keep ALL combat clearings, bridges, spawn & portals 100% readable!
def near_pt(x, y, pt, r):
    return math.hypot(x - pt[0], y - pt[1]) < r

def protected(x, y):
    if near_pt(x, y, SPAWN, 1.9) or near_pt(x, y, PORTAL_WEST, 1.9) or near_pt(x, y, PORTAL_EAST, 2.1):
        return True
    if near_pt(x, y, FERRY_LANDING, 1.8):
        return True
    for k, pt in ENEMIES.items():
        if near_pt(x, y, pt, 2.2 if k == 'mf_vine_1' else 1.45):
            return True
    # Protect all 3 bridges & ramps!
    for x0, y0, x1, y1 in (WOOD_BRIDGE, WEST_FOOTBRIDGE, STONE_BRIDGE, WEST_RAMP, EAST_RAMP, ELITE_STAIRS, FERRY_STAIRS):
        if (x0 - 0.5) <= x <= (x1 + 0.5) and (y0 - 0.5) <= y <= (y1 + 0.5):
            return True
    return False

# 1. Subtle fern & white-blossom trail framing the elite clearing
for k, (ln, w, z, plan) in enumerate(BEDS):
    P.stamps(pvbeds.bed(ln, w, z + 0.04, plan, 700 + k, grp=2000 + 40 * k))

# Low mossy forest tufts scattered gently outside combat cores
P.stamps(pvbeds.meadow(
    lambda x, y: (not protected(x, y) and -12.0 < x < 14.0 and -3.5 < y < 9.5),
    (-12, -4, 14, 10), FOREST_FLOOR, 55, 73, grp=6000
), sway='lawn')

# 2. Storytelling props (lanterns, signpost, trailhead crates, wolf stone rock)
P.prop('wall_lantern_s', STONE_LANTERN[0], STONE_LANTERN[1], STONE_LANTERN[2] + 0.92)
P.prop('wall_lantern_s', FERRY_LANTERN[0], FERRY_LANTERN[1], FERRY_LANTERN[2] + 0.92)
P.prop('signpost', MINE_SIGN[0], MINE_SIGN[1], MINE_SIGN[2])
P.prop('crates', 6.4, -7.8, CREEK)
P.prop('barrel', 6.8, -8.3, CREEK)
P.prop('rock_b', WOLF_STONE[0], WOLF_STONE[1], WOLF_STONE[2])
P.prop('rock_a', WOLF_STONE[0] + 0.85, WOLF_STONE[1] - 0.45, CEDAR_LEDGE)
P.prop('pot_flowers', -3.6, -7.4, FOREST_FLOOR)
P.prop('pot_flowers', 0.2, -7.6, FOREST_FLOOR)

# 3. Framing tall emerald-teal cedar groves (outer gorge perimeter — ZERO trees hiding bridges or spawn!)
CEDARS = [
    # Far west waterfall cliff backdrop
    (-14.2, -2.0, HIGH_CEDAR), (-14.8, 0.8, HIGH_CEDAR), (-12.8, 1.8, HIGH_CEDAR),
    (-13.6, 3.6, FOREST_FLOOR), (-12.0, 4.8, FOREST_FLOOR), (-10.8, 6.2, FOREST_FLOOR),
    (-18.0, 2.2, HIGH_CEDAR), (-19.2, -1.6, HIGH_CEDAR), (-16.8, 5.4, FOREST_FLOOR),
    # North canyon wall framing Hero Cedar & Wolf Plaza!
    (-9.2, 7.6, FOREST_FLOOR), (-7.5, 8.2, FOREST_FLOOR), (-5.8, 8.8, FOREST_FLOOR),
    (-4.0, 9.6, FOREST_FLOOR), (-2.2, 10.2, FOREST_FLOOR), (-0.4, 10.0, FOREST_FLOOR),
    (1.4, 10.4, FOREST_FLOOR), (3.4, 10.8, CEDAR_LEDGE), (5.6, 10.6, CEDAR_LEDGE),
    (7.8, 10.4, CEDAR_LEDGE), (9.8, 10.2, CEDAR_LEDGE), (12.0, 9.8, CEDAR_LEDGE),
    # Deep far-north ridge closing upper-right sky horizon!
    (-6.4, 12.2, FOREST_FLOOR), (-2.6, 13.0, FOREST_FLOOR), (1.8, 13.6, FOREST_FLOOR),
    (5.8, 13.8, CEDAR_LEDGE), (9.6, 13.4, CEDAR_LEDGE), (13.4, 12.2, CEDAR_LEDGE),
    (16.6, 10.6, CEDAR_LEDGE), (19.2, 9.0, CEDAR_LEDGE),
    # East Old Mine gate framing conifers + rich far-right gorge bank!
    (14.0, 8.4, CEDAR_LEDGE), (16.2, 8.0, CEDAR_LEDGE), (18.4, 7.6, CEDAR_LEDGE),
    (14.6, 3.2, CEDAR_LEDGE), (16.8, 2.8, CEDAR_LEDGE), (18.8, 3.2, CEDAR_LEDGE),
    (13.2, -0.4, FOREST_FLOOR), (15.8, -1.8, FOREST_FLOOR), (18.4, -0.6, FOREST_FLOOR),
    (20.6, 2.4, FOREST_FLOOR), (19.6, -2.6, FOREST_FLOOR), (22.0, 1.0, FOREST_FLOOR),
    # Lush bottom-left & south-edge cedar framing (keeps SPAWN + ALL 3 BRIDGES 100% clear!)
    (-13.8, -8.4, FOREST_FLOOR), (-11.6, -9.8, FOREST_FLOOR), (-9.6, -12.8, FOREST_FLOOR),
    (-14.6, -11.2, FOREST_FLOOR), (-17.6, -9.6, FOREST_FLOOR), (-16.2, -13.4, FOREST_FLOOR),
    (-12.2, -14.8, FOREST_FLOOR), (-7.8, -14.2, FOREST_FLOOR), (-4.2, -15.6, FOREST_FLOOR),
    (-0.6, -15.2, FOREST_FLOOR), (2.8, -14.6, FOREST_FLOOR), (5.8, -13.2, FOREST_FLOOR),
    (8.6, -12.2, FOREST_FLOOR),
]
for idx, (x, y, z) in enumerate(CEDARS):
    nm = 'tree_round' if idx % 6 == 2 else 'tree_tall'
    P.prop(nm, x, y, z)

# 4. Cool mossy undergrowth bushes & boulders edging walls and waterfalls
for name, x, y, z in (
    ('bush_blue', -11.8, -1.6, HIGH_CEDAR), ('bush', -11.2, 0.8, HIGH_CEDAR),
    ('bush_blue', -9.4, 2.8, FOREST_FLOOR), ('bush', -6.8, 4.6, FOREST_FLOOR),
    ('bush_blue', -4.2, 6.8, FOREST_FLOOR), ('bush', -1.8, 7.6, FOREST_FLOOR),
    ('bush_blue', 0.8, 7.8, FOREST_FLOOR), ('bush', 4.6, 9.0, CEDAR_LEDGE),
    ('bush_blue', 6.4, 9.2, CEDAR_LEDGE), ('bush', 11.4, 7.6, CEDAR_LEDGE),
    ('bush_blue', 12.2, 3.6, CEDAR_LEDGE), ('bush', 10.6, -2.4, CEDAR_LEDGE),
    ('bush', -10.8, -7.8, FOREST_FLOOR), ('bush_blue', -7.2, -9.0, FOREST_FLOOR),
    ('bush', 2.6, -8.6, FOREST_FLOOR), ('bush_blue', 5.2, -9.6, FOREST_FLOOR),
    ('bush', -6.8, -12.6, FOREST_FLOOR), ('bush_blue', -2.4, -12.4, FOREST_FLOOR),
    ('bush', 1.4, -12.0, FOREST_FLOOR), ('rock_a', -4.2, -13.2, FOREST_FLOOR),
    ('rock_b', -0.2, -13.0, FOREST_FLOOR), ('rock_a', 15.2, 0.2, FOREST_FLOOR),
    ('bush_blue', 16.4, 1.4, FOREST_FLOOR), ('bush', 17.6, -2.0, FOREST_FLOOR),
    ('rock_a', -12.6, -3.6, HIGH_CEDAR), ('rock_b', -12.2, -5.8, WATER_Z),
    ('rock_a', -10.4, -5.9, WATER_Z), ('rock_b', -5.8, -4.6, WATER_Z),
    ('rock_a', -4.6, -5.2, WATER_Z), ('rock_b', 1.2, -4.6, WATER_Z),
    ('rock_a', 7.4, -4.4, WATER_Z), ('rock_b', 11.8, -4.8, WATER_Z),
    ('rock_a', 13.6, -6.4, WATER_Z), ('rock_b', 9.2, -9.4, WATER_Z),
    ('rock_a', -5.4, 3.6, FOREST_FLOOR), ('rock_b', 8.8, 0.2, CEDAR_LEDGE),
    ('rock_a', 9.8, 1.8, CEDAR_LEDGE), ('rock_b', 13.2, 4.4, CEDAR_LEDGE),
):
    P.prop(name, x, y, z)

# 5. Reeds & lily pads hugging the quiet ferry pool & stream banks
for x, y, w, h in (
    (-11.2, -6.0, 20, 34), (-6.2, -5.8, 18, 30), (-4.0, -5.8, 18, 28),
    (1.4, -5.8, 20, 32), (6.4, -5.4, 22, 34), (10.6, -4.4, 20, 32),
    (12.2, -8.0, 22, 36), (8.2, -9.2, 20, 30), (13.8, -5.8, 18, 28),
):
    P.sprite(pvdrawn.reeds(w, h, rs), x, y, WATER_Z, anchor=(w / 2, h - 2), code='V', sway='plant', name='reeds')

for i, (x, y, r) in enumerate((
    (8.6, -8.4, 6), (11.4, -8.8, 5), (12.8, -5.4, 6),
    (1.8, -4.8, 5), (-5.2, -5.0, 5), (10.2, -5.6, 5),
)):
    a = pvdrawn.lily(r, rs, bloom=i % 2 == 0)
    P.sprite(a, x, y, WATER_Z + 0.01, anchor=(a.shape[1] / 2, a.shape[0] / 2), plane='G', code='G', cls='stamp', cast=False, name='lily')

os.makedirs(os.path.join(HERE, 'work'), exist_ok=True)
P.save(os.path.join(HERE, 'work', 'place.npz'))
print('mist_forest_v2 place.npz saved:', len(P.items), 'items')
