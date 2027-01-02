"""Riverside Meadow v3 — M1 Shepherd's Hut, M2 Well & Cart, M3 Tea Table, M4 Stone Arch, M5 Flower Drifts!"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.environ.get('PVKIT') or os.path.join(HERE, '..', '_kit'), HERE]
import numpy as np
from PIL import Image
from pvplace import Place
import pvbeds, pvdrawn
from plan import *

P = Place(W, H, CX, CY)
rs = np.random.RandomState(SEED)

# Reuse Litna Town v3 hand-painted living props (stone well!)
LP_DIR = os.path.join(HERE, '..', 'litna_town_v3', 'living_props')
def add_lp(fn, x, y, z, foot=0.45):
    im = Image.open(os.path.join(LP_DIR, fn)).convert('RGBA')
    arr = np.asarray(im)
    h, w = arr.shape[:2]
    return P.sprite(arr, x, y, z, anchor=(w / 2, h - 2), plane='V', code='round', cls='small', name=fn.replace('.png', ''), foot=foot)

# 1. Mixed wildflower beds framing edges (never straight geometric borders!)
for k, (ln, w, z, plan) in enumerate(BEDS):
    P.stamps(pvbeds.bed(ln, w, z + 0.04, plan, 500 + k, grp=1000 + 40 * k))

# 2. Gentle lawn tuft scatter outside combat centers
def in_box(x, y, b, pad=0.4):
    return (b[0] - pad) <= x <= (b[2] + pad) and (b[1] - pad) <= y <= (b[3] + pad)

P.stamps(pvbeds.meadow(
    lambda x, y: (
        not in_box(x, y, POCKET_A, 0.2)
        and not in_box(x, y, POCKET_B, 0.2)
        and not in_box(x, y, POCKET_C, 0.2)
        and not (-13.6 < x < -9.4 and 6.2 < y < 9.5)
        and y > -6.0 and y < 14.0 and x > -14.5 and x < 18.5
    ),
    (-15, -6, 19, 14), MAIN_MEADOW, 95, 21, grp=4000
), sway='lawn')

P.stamps(pvbeds.meadow(
    lambda x, y: (y > 6.6 and y < 13.8 and x > -5.5 and x < 16.5 and not in_box(x, y, POCKET_C, 0.1)),
    (-6, 6, 17, 14), UPPER_RIDGE, 60, 42, grp=5000
), sway='lawn')

# 3. M1 — Shepherd's Rest Hut yard props
P.prop('bench_e', -12.6, 5.95, MAIN_MEADOW)
P.prop('sacks', -9.35, 7.05, MAIN_MEADOW)
P.prop('pot_flowers', -10.0, 6.1, MAIN_MEADOW)
P.prop('barrel', -13.6, 4.4, MAIN_MEADOW)

# 4. M2 — Old Stone Well & Cart vignette (-6.6, 5.1, 0.0)
add_lp('stone_well.png', -6.65, 5.15, MAIN_MEADOW, foot=0.65)
P.prop('cart', -8.15, 4.95, MAIN_MEADOW)
P.prop('millstone', -5.65, 5.65, MAIN_MEADOW)
P.prop('barrel', -6.10, 4.25, MAIN_MEADOW)
P.prop('crate_apples', -8.75, 4.65, MAIN_MEADOW)
P.prop('pot_flowers', -7.15, 5.85, MAIN_MEADOW)

# 5. M3 — Hilltop Tea Table accents (bistro + parasol rendered in 3D!)
P.prop('crate_apples', 12.15, 11.7, UPPER_RIDGE)
P.prop('pot_flowers', 9.45, 11.75, UPPER_RIDGE)
P.prop('bench_s', 8.1, 12.35, UPPER_RIDGE)
P.prop('barrel', 12.65, 12.15, UPPER_RIDGE)
P.prop('bush_pink', 11.8, 13.1, UPPER_RIDGE)

# 6. Wayshrine & Signpost & M4 East Gate trailhead
P.prop('signpost', SIGNPOST[0], SIGNPOST[1], SIGNPOST[2])
P.prop('wall_lantern_s', SHRINE_LANTERN[0], SHRINE_LANTERN[1], SHRINE_LANTERN[2] + 0.92)
P.prop('pot_flowers', -4.2, 8.6, UPPER_RIDGE)
P.prop('pot_flowers', -2.9, 9.6, UPPER_RIDGE)
P.prop('crates', 14.8, 6.4, UPPER_RIDGE)
P.prop('bush_blue', 15.7, 10.75, UPPER_RIDGE)
P.prop('bush', 15.2, 7.0, UPPER_RIDGE)

# 7. Varied framing trees (zero overlap with Shepherd Hut roof, Well, Tea Table, or East Arch!)
for name, x, y, z in (
    ('tree_pink', -22.2, 3.6, MAIN_MEADOW),
    ('tree_round', -22.4, -1.2, MAIN_MEADOW),
    ('tree_tall', -10.8, 11.8, MAIN_MEADOW),
    ('tree_pink', -7.2, 10.8, MAIN_MEADOW),
    ('bush_pink', -13.8, 6.2, MAIN_MEADOW),
    ('bush', -9.2, 8.8, MAIN_MEADOW),
    ('tree_tall', -4.8, 13.2, UPPER_RIDGE),
    ('tree_round', 5.2, 13.6, UPPER_RIDGE),
    ('tree_tall', 9.2, 13.8, UPPER_RIDGE),
    ('tree_pink', 13.2, 13.0, UPPER_RIDGE),
    ('tree_tall', 16.0, 12.0, UPPER_RIDGE),
    ('tree_tall', 18.4, 11.8, UPPER_RIDGE),
    ('tree_tall', 18.0, 5.4, UPPER_RIDGE),
    ('bush_blue', -4.8, 10.8, UPPER_RIDGE),
    ('bush', 3.6, 12.4, UPPER_RIDGE),
    ('bush', -13.6, -2.6, MAIN_MEADOW),
    ('bush_pink', -8.8, -4.6, MAIN_MEADOW),
    ('bush', 13.2, -3.5, MAIN_MEADOW),
    ('sapling', 11.5, -1.8, MAIN_MEADOW),
    ('tree_round', 15.8, -2.2, MAIN_MEADOW),
    ('tree_tall', 18.2, 1.4, MAIN_MEADOW),
    ('tree_round', 0.6, 10.6, UPPER_RIDGE),
    ('tree_tall', 2.6, 11.4, UPPER_RIDGE),
    ('tree_pink', -1.4, 11.6, UPPER_RIDGE),
    ('bush', 0.2, 9.4, UPPER_RIDGE),
    ('bush_pink', 1.8, 9.8, UPPER_RIDGE),
    ('tree_round', 7.4, -7.8, SHORE),
    ('bush_blue', 8.8, -7.2, SHORE),
    ('bush', 7.2, 13.6, UPPER_RIDGE),
    ('bush_pink', 11.2, 13.6, UPPER_RIDGE),
    ('bush_blue', 14.8, 13.4, UPPER_RIDGE),
    # South islet cozy mini-camp flora
    ('bush_pink', -1.8, -13.0, SHORE),
    ('bush_blue', 1.2, -13.8, SHORE),
    ('pot_flowers', -0.4, -13.2, SHORE),
    ('rock_a', 1.8, -12.4, SHORE),
    ('sapling', -2.0, -12.0, SHORE),
):
    P.prop(name, x, y, z)

# 8. River rocks, cattails/reeds, blooming lily pads & wading Heron!
for name, x, y, z in (
    ('rock_a', -18.5, -5.2, WATER_Z),
    ('rock_b', -12.6, -7.2, WATER_Z),
    ('rock_a', -6.8, -9.2, WATER_Z),
    ('rock_b', 3.8, -9.6, WATER_Z),
    ('rock_a', 8.8, -10.4, WATER_Z),
    ('rock_b', 12.5, -12.2, WATER_Z),
    ('rock_a', -16.8, 6.4, WATER_Z),
):
    P.prop(name, x, y, z)

for x, y, w, h in (
    (-14.2, -6.2, 20, 34), (-9.6, -7.8, 18, 30), (-4.4, -8.6, 20, 32),
    (2.8, -8.4, 22, 36), (6.8, -8.6, 18, 30), (11.2, -10.0, 22, 34),
    (-15.6, -1.6, 18, 28), (-15.8, 5.2, 20, 34),
):
    P.sprite(pvdrawn.reeds(w, h, rs), x, y, WATER_Z, anchor=(w / 2, h - 2), code='V', sway='plant', name='reeds')

for i, (x, y, r) in enumerate((
    (-17.8, -4.0, 6), (-13.6, -8.2, 5), (-7.8, -10.2, 6),
    (4.6, -11.0, 5), (9.6, -11.6, 6), (-17.8, 4.6, 5), (1.8, -12.6, 5),
)):
    a = pvdrawn.lily(r, rs, bloom=i % 2 == 0)
    P.sprite(a, x, y, WATER_Z + 0.01, anchor=(a.shape[1] / 2, a.shape[0] / 2), plane='G', code='G', cls='stamp', cast=False, name='lily')

P.sprite(pvdrawn.heron()[0], 5.6, -9.8, WATER_Z, anchor=pvdrawn.HERON, code='round', name='heron', foot=0.3)['mv'] = 'heron'

os.makedirs(os.path.join(HERE, 'work'), exist_ok=True)
P.save(os.path.join(HERE, 'work', 'place.npz'))
print('riverside_meadow_v3 place.npz saved:', len(P.items), 'items')
