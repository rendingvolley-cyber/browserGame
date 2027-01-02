"""Mist Forest v4 place.py — dense lush cedar canyon, white blossom shrine ring & clear Z1 entrance sightline!"""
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
LP_DIR = os.path.join(HERE, '..', 'litna_town_v3', 'living_props')

def add_lp(fn, x, y, z, foot=0.35):
    im = Image.open(os.path.join(LP_DIR, fn)).convert('RGBA')
    arr = np.asarray(im)
    h, w = arr.shape[:2]
    return P.sprite(arr, x, y, z, anchor=(w / 2, h - 2), plane='V', code='round', cls='small', name=fn.replace('.png', ''), foot=foot)

def near_ab(a, b, aa, bb, r):
    return math.hypot(a - aa, b - bb) < r

def protected_ab(a, b):
    # Strictly protect Z1 entrance corridor so NO foreground cedar hides the player at arrival!
    if -52 <= a <= -14 and 13 <= b <= 31:
        return True
    # Protect Fork, Bridge, Waterfall chest, Hollow Log, Wolf Shrine center, Ferry Dock, Mine Gate
    for aa, bb, r in (
        (-49, 20, 4.0), (-44, 20, 4.0), (-40, 14.5, 4.8), (-38, 19.2, 3.2),
        (-12, 8, 5.5), (-6, 8, 4.5), (-11, -26, 4.2), (12, -4, 4.8),
        (30, 2, 7.2), (-11, 40, 4.6), (48, -12, 4.5), (42, -5, 5.5),
    ):
        if near_ab(a, b, aa, bb, r):
            return True
    # Protect enemy clearings
    for ex, ey, _ in ENEMIES.values():
        ea, eb = ab_of(ex, ey)
        if near_ab(a, b, ea, eb, 3.2):
            return True
    # Protect stream channel
    if -11 <= a <= -1 and -35 <= b <= 45:
        return True
    return False

# 1. Z1 Woodcutter Camp living props
add_lp('firewood_stack.png', *P3(-36.5, 16.5, FOREST_FLOOR), foot=0.35)
P.prop('cart', *P3(-43.0, 16.0, FOREST_FLOOR))
P.prop('crates', *P3(-35.5, 14.2, FOREST_FLOOR))
P.prop('signpost', *FORK_SIGN)

# 2. Z6-F Ferry mooring rope & supplies
add_lp('mooring_rope.png', *P3(-10.5, 39.0, FERRY_Z), foot=0.25)
P.prop('barrel', *P3(-13.8, 38.8, FERRY_Z))
P.prop('crates', *P3(-14.6, 39.4, FERRY_Z))

# 3. White blossom & cool hydrangea ceremonial ring around Z5 Wolf Shrine!
ring_pts = [XY(30.0 + math.cos(k * math.tau / 10) * 6.0, 2.0 + math.sin(k * math.tau / 10) * 5.0) for k in range(11)]
P.stamps(pvbeds.bed(ring_pts, 0.85, CEDAR_LEDGE + 0.03, [('white', 34), ('cool', 22)], 901, grp=4100))

# Lush forest wildflowers along Z3 waterfall path & Z4 clearing!
for k, (ab_ln, z_, plan) in enumerate([
    ([(-16, -6), (-18, -15), (-14, -22)], HIGH_CEDAR, [('white', 22), ('cool', 16)]),
    ([(4, 6), (8, 2), (10, -2)], CEDAR_LEDGE, [('cool', 18), ('white', 16)]),
    ([(18, -12), (24, -8)], CEDAR_LEDGE, [('white', 18), ('cool', 14)]),
    ([(-15, 16), (-17, 25)], FOREST_FLOOR, [('cool', 16), ('white', 12)]),
]):
    P.stamps(pvbeds.bed([XY(a, b) for a, b in ab_ln], 0.72, z_ + 0.03, plan, 920 + k, grp=4300 + 30 * k))

# 4. Rich framing emerald-teal cedar groves framing ALL 6 zones (back wall + canyon rim + dividers!)
CEDAR_POS = [
    # Back-edge Z1 north rim (behind Woodcutter Camp)
    (-48, 8, 0), (-44, 6, 0), (-36, 5, 0), (-29, 3, 0), (-22, 0, 0),
    # Divider cedars hiding Z3 Waterfall & Z5 Shrine from initial Z1 Spawn (no spoilers!)
    (-26, 12, 0), (-25, 17, 0), (-24, 21, 0), (-28, 16, 0),
    # Z3 Waterfall framing conifers
    (-26, -24, 1), (-24, -18, 1), (-22, -10, 1), (-14, -18, 1), (-12, -12, 1), (-10, -20, 1),
    # Z4 Deep Cedar Forest pillars framing the hollow log & G1/G2 bends
    (0, -1, 0.44), (4, -6, 0.44), (8, -12, 0.44), (12, -16, 0.44), (18, -16, 0.44),
    (2, 12, 0.44), (8, 13, 0.44), (14, 13, 0.44), (19, 12, 0.44),
    (20, -6, 0.44), (21, -1, 0.44), (17, 4, 0.44),
    # Z5 Wolf Shrine majestic outer backdrop
    (26, -8, 0.44), (34, -8, 0.44), (37, -3, 0.44), (38, 10, 0.44), (32, 14, 0.44), (25, 13, 0.44),
    # Z6-E Mine switchback pines
    (49, -15, 2.60), (49, -8, 2.60), (48, 4, 1.16),
    # South ferry bank flank (kept back from boardwalk & boat!)
    (-20, 32, 0), (-21, 36, 0), (-18, 42, -0.55),
]
for idx, (aa, bb, zz) in enumerate(CEDAR_POS):
    if protected_ab(aa, bb):
        continue
    P.prop('tree_tall' if idx % 4 != 0 else 'tree_round', *P3(aa, bb, zz))

# Scattered mossy forest bushes & boulders
for aa, bb, zz, nm in (
    (-32, 27, 0, 'bush_blue'), (-27, 26, 0, 'rock_a'), (-19, 11, 0, 'bush'),
    (-16, -24, 1, 'rock_b'), (-14, -27, 1, 'bush_blue'), (7, 6, 0.44, 'rock_a'),
    (16, -10, 0.44, 'bush_blue'), (22, -10, 0.44, 'rock_b'), (28, 7, 0.44, 'bush'),
    (33, 6, 0.44, 'rock_a'), (-12, 29, 0, 'bush_blue'), (-17, 34, 0, 'rock_a'),
):
    P.prop(nm, *P3(aa, bb, zz))

# Gentle low mossy grass tufts scattered outside paths
P.stamps(pvbeds.meadow(
    lambda x, y: (not protected_ab(*ab_of(x, y)) and -42 < x + y < 36 and -24 < x - y < 32),
    (-26, -26, 26, 26), CEDAR_LEDGE, 90, 107, grp=7200
), sway='lawn')

os.makedirs(os.path.join(HERE, 'work'), exist_ok=True)
P.save(os.path.join(HERE, 'work', 'place.npz'))
print('mist_forest_v4 place.npz saved:', len(P.items), 'items')
