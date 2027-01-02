"""Mist Forest v3 — F1 Woodcutter Shelter, F2 Waterfall, F3 Hollow Cedar, F4 Wolf Shrine, F5 Boardwalk!"""
import os, sys, math
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.environ.get('PVKIT') or os.path.join(HERE, '..', '_kit'), HERE]
import numpy as np
from PIL import Image
from pvplace import Place
import pvbeds, pvdrawn
from plan import *

P = Place(W, H, CX, CY)
rs = np.random.RandomState(SEED)

# Reuse Litna Town v3 living props (firewood stack & mooring rope!)
LP_DIR = os.path.join(HERE, '..', 'litna_town_v3', 'living_props')
def add_lp(fn, x, y, z, foot=0.35):
    im = Image.open(os.path.join(LP_DIR, fn)).convert('RGBA')
    arr = np.asarray(im)
    h, w = arr.shape[:2]
    return P.sprite(arr, x, y, z, anchor=(w / 2, h - 2), plane='V', code='round', cls='small', name=fn.replace('.png', ''), foot=foot)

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
    for x0, y0, x1, y1 in (WOOD_BRIDGE, WEST_FOOTBRIDGE, STONE_BRIDGE, WEST_RAMP, EAST_RAMP, ELITE_STAIRS, FERRY_STAIRS):
        if (x0 - 0.5) <= x <= (x1 + 0.5) and (y0 - 0.5) <= y <= (y1 + 0.5):
            return True
    return False

# 1. White-blossom & cool hydrangea drifts leading to Wolf Shrine (F4)
for k, (ln, w, z, plan) in enumerate(BEDS):
    P.stamps(pvbeds.bed(ln, w, z + 0.04, plan, 700 + k, grp=2000 + 40 * k))

P.stamps(pvbeds.meadow(
    lambda x, y: (not protected(x, y) and -12.5 < x < 10.0 and -3.5 < y < 9.5),
    (-13, -4, 10, 10), FOREST_FLOOR, 65, 73, grp=6000
), sway='lawn')
P.stamps(pvbeds.meadow(
    lambda x, y: (not protected(x, y) and 2.5 < x < 10.0 and -2.5 < y < 9.5),
    (2, -3, 10, 10), CEDAR_LEDGE, 35, 91, grp=7000
), sway='lawn')

# 2. F1 — Woodcutter's Timber Shelter props (-6.25, -8.2, 0.0)
add_lp('firewood_stack.png', -5.35, -6.6, FOREST_FLOOR, foot=0.35)
P.prop('cart', -8.65, -7.3, FOREST_FLOOR)
P.prop('crates', -4.55, -8.7, FOREST_FLOOR)
P.prop('wall_lantern_s', STONE_LANTERN[0], STONE_LANTERN[1], STONE_LANTERN[2] + 0.92)
P.prop('wall_lantern_s', FERRY_LANTERN[0], FERRY_LANTERN[1], FERRY_LANTERN[2] + 0.92)

# 3. F4 — Ancient Wolf Stone & Shrine accents (7.8, 7.4, 0.44)
P.prop('rock_b', WOLF_STONE[0], WOLF_STONE[1], WOLF_STONE[2])
P.prop('rock_a', WOLF_STONE[0] + 0.85, WOLF_STONE[1] - 0.45, CEDAR_LEDGE)
P.prop('bush_blue', 9.35, 8.85, CEDAR_LEDGE)
P.prop('signpost', MINE_SIGN[0], MINE_SIGN[1], MINE_SIGN[2])

# 4. F5 — Ferry Landing props & mooring rope
add_lp('mooring_rope.png', 9.75, -7.45, CREEK, foot=0.25)
P.prop('crates', 6.4, -7.8, CREEK)
P.prop('barrel', 6.8, -8.3, CREEK)
P.prop('pot_flowers', -3.6, -7.4, FOREST_FLOOR)

# 5. Framing tall emerald-teal cedar groves (cleared away from Woodcutter Hut, Hollow Cedar & Wolf Shrine!)
CEDARS = [
    (-13.4, -2.0, HIGH_CEDAR), (-13.6, 0.8, HIGH_CEDAR), (-12.8, 1.8, HIGH_CEDAR),
    (-13.4, 3.6, FOREST_FLOOR), (-12.0, 4.8, FOREST_FLOOR), (-10.8, 6.2, FOREST_FLOOR),
    (-9.2, 7.6, FOREST_FLOOR), (-7.5, 8.2, FOREST_FLOOR), (-5.8, 8.8, FOREST_FLOOR),
    (-4.0, 9.6, FOREST_FLOOR), (-2.2, 10.2, FOREST_FLOOR), (-0.4, 10.0, FOREST_FLOOR),
    (1.4, 10.2, FOREST_FLOOR), (3.4, 10.4, CEDAR_LEDGE), (5.6, 10.4, CEDAR_LEDGE),
    (9.6, 10.0, CEDAR_LEDGE),
    (13.8, 7.5, CEDAR_LEDGE), (16.0, 7.5, CEDAR_LEDGE), (17.6, 7.5, CEDAR_LEDGE),
    (14.4, 3.4, CEDAR_LEDGE), (16.4, 3.4, CEDAR_LEDGE),
    (-13.2, -8.4, FOREST_FLOOR), (-11.6, -9.8, FOREST_FLOOR), (-13.0, -10.8, FOREST_FLOOR),
    (2.4, -10.6, FOREST_FLOOR), (5.2, -10.4, FOREST_FLOOR),
]
for idx, (x, y, z) in enumerate(CEDARS):
    P.prop('tree_round' if idx % 6 == 2 else 'tree_tall', x, y, z)

# 6. Mossy undergrowth, hydrangea bushes & boulders (F3 Hollow Cedar framing)
for name, x, y, z in (
    ('bush_blue', -11.8, -1.6, HIGH_CEDAR), ('bush', -11.2, 0.8, HIGH_CEDAR),
    ('bush_blue', -7.8, 3.0, FOREST_FLOOR), ('sapling', -8.75, 5.05, FOREST_FLOOR),
    ('rock_a', -5.25, 3.75, FOREST_FLOOR),
    ('bush_blue', -4.2, 6.8, FOREST_FLOOR), ('bush', -1.8, 7.6, FOREST_FLOOR),
    ('bush_blue', 0.8, 7.8, FOREST_FLOOR), ('bush', 4.6, 9.0, CEDAR_LEDGE),
    ('bush', 11.4, 7.6, CEDAR_LEDGE), ('bush_blue', 12.2, 3.6, CEDAR_LEDGE),
    ('bush', 10.6, -2.4, CEDAR_LEDGE), ('bush', -10.8, -7.8, FOREST_FLOOR),
    ('bush', 2.6, -8.6, FOREST_FLOOR), ('bush_blue', 5.2, -9.6, FOREST_FLOOR),
    ('rock_a', -12.6, -3.6, HIGH_CEDAR), ('rock_b', -12.2, -5.8, WATER_Z),
    ('rock_a', -10.4, -5.9, WATER_Z), ('rock_b', -5.8, -4.6, WATER_Z),
    ('rock_a', -4.6, -5.2, WATER_Z), ('rock_b', 1.2, -4.6, WATER_Z),
    ('rock_a', 7.4, -4.4, WATER_Z), ('rock_b', 11.8, -4.8, WATER_Z),
    ('rock_a', 13.6, -6.4, WATER_Z), ('rock_b', 9.2, -9.4, WATER_Z),
    ('rock_b', 8.8, 0.2, CEDAR_LEDGE), ('rock_a', 9.8, 1.8, CEDAR_LEDGE),
):
    P.prop(name, x, y, z)

# 7. Reeds & lily pads hugging quiet ferry pool & stream banks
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
print('mist_forest_v3 place.npz saved:', len(P.items), 'items')
