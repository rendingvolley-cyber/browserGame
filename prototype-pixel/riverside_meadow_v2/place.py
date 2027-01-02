"""Riverside Meadow v2 — naturalistic wildflower clusters, grasses, reeds, wayshrine & picnic props!"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.environ.get('PVKIT') or os.path.join(HERE, '..', '_kit'), HERE]
import numpy as np
from pvplace import Place
import pvbeds, pvdrawn
from plan import *

P = Place(W, H, CX, CY)
rs = np.random.RandomState(SEED)

# 1. Mixed wildflower beds framing combat arenas (never cluttering fight sightlines!)
for k, (ln, w, z, plan) in enumerate(BEDS):
    P.stamps(pvbeds.bed(ln, w, z + 0.04, plan, 500 + k, grp=1000 + 40 * k))

# 2. Gentle lawn tuft scatter ONLY outside combat centers!
def in_box(x, y, b, pad=0.4):
    return (b[0] - pad) <= x <= (b[2] + pad) and (b[1] - pad) <= y <= (b[3] + pad)

P.stamps(pvbeds.meadow(
    lambda x, y: (
        not in_box(x, y, POCKET_A, 0.2)
        and not in_box(x, y, POCKET_B, 0.2)
        and not in_box(x, y, POCKET_C, 0.2)
        and y > -6.5 and y < 14.5 and x > -14.5 and x < 18.5
    ),
    (-15, -7, 19, 15), MAIN_MEADOW, 85, 21, grp=4000
), sway='lawn')

# High-ridge meadow tufts around Hero Oak & Wayshrine
P.stamps(pvbeds.meadow(
    lambda x, y: (y > 6.5 and y < 14.0 and x > -5.5 and x < 17.0 and not in_box(x, y, POCKET_C, 0.1)),
    (-6, 6, 17, 14), UPPER_RIDGE, 55, 42, grp=5000
), sway='lawn')

# 3. Storytelling props (all kept off combat sightlines & walkways!)
P.prop('signpost', SIGNPOST[0], SIGNPOST[1], SIGNPOST[2])
P.prop('wall_lantern_s', SHRINE_LANTERN[0], SHRINE_LANTERN[1], SHRINE_LANTERN[2] + 0.92)
P.prop('pot_flowers', -4.2, 8.6, UPPER_RIDGE)
P.prop('pot_flowers', -2.9, 9.6, UPPER_RIDGE)

# Picnic nook under the Hero Oak / Upper Ridge clearing
P.prop('sacks', PICNIC[0] + 0.7, PICNIC[1] - 0.1, UPPER_RIDGE)
P.prop('crate_apples', PICNIC[0] + 1.4, PICNIC[1] - 0.3, UPPER_RIDGE)
P.prop('pot_flowers', PICNIC[0] - 0.9, PICNIC[1] + 0.4, UPPER_RIDGE)
P.prop('bench_s', 9.2, 11.4, UPPER_RIDGE)

# Trailhead hints toward Mist Forest (East Cedar Gate)
P.prop('crates', 14.6, 6.2, UPPER_RIDGE)
P.prop('bush_blue', 15.2, 10.6, UPPER_RIDGE)
P.prop('bush', 14.8, 6.8, UPPER_RIDGE)
P.prop('barrel', -13.6, 4.4, MAIN_MEADOW)

# 4. Rich framing tree clusters (west Litna edge, north ridge forest wall, east cedar trailhead!)
for name, x, y, z in (
    # Far west bank peek back toward Litna town
    ('tree_pink', -22.5, 4.5, MAIN_MEADOW),
    ('tree_round', -23.8, -1.5, MAIN_MEADOW),
    ('tree_tall', -22.0, 9.5, MAIN_MEADOW),
    # North meadow & ridge backdrop (varied heights, ZERO uniform row!)
    ('tree_round', -13.0, 9.5, MAIN_MEADOW),
    ('tree_tall', -10.2, 11.8, MAIN_MEADOW),
    ('tree_pink', -7.2, 10.4, MAIN_MEADOW),
    ('bush_pink', -11.4, 7.6, MAIN_MEADOW),
    ('bush', -9.4, 7.2, MAIN_MEADOW),
    ('sapling', -6.8, 4.4, MAIN_MEADOW),
    ('tree_tall', -4.8, 13.5, UPPER_RIDGE),
    ('tree_round', 5.2, 14.2, UPPER_RIDGE),
    ('tree_tall', 9.5, 14.4, UPPER_RIDGE),
    ('tree_pink', 12.8, 13.2, UPPER_RIDGE),
    # East Mist-Cedar Gate framing conifers!
    ('tree_tall', 16.0, 11.8, UPPER_RIDGE),
    ('tree_tall', 18.2, 12.4, UPPER_RIDGE),
    ('tree_tall', 17.6, 5.2, UPPER_RIDGE),
    ('tree_round', 19.6, 6.4, UPPER_RIDGE),
    ('tree_tall', 20.5, 10.6, UPPER_RIDGE),
    ('bush_blue', -4.8, 10.8, UPPER_RIDGE),
    ('bush', 3.6, 12.4, UPPER_RIDGE),
    ('bush', -13.6, -2.6, MAIN_MEADOW),
    ('bush_pink', -8.8, -4.6, MAIN_MEADOW),
    ('bush', 13.2, -3.5, MAIN_MEADOW),
    ('sapling', 11.5, -1.8, MAIN_MEADOW),
    ('tree_round', 15.8, -2.2, MAIN_MEADOW),
    ('tree_tall', 18.2, 1.4, MAIN_MEADOW),
    # Replace low-poly HeroOak & Willow with rich lush _kit pixel-art clusters + fill upper-right meadow ridge!
    ('tree_round', 0.5, 10.6, UPPER_RIDGE),
    ('tree_tall', 2.4, 11.4, UPPER_RIDGE),
    ('tree_pink', -1.4, 11.6, UPPER_RIDGE),
    ('bush', 0.2, 9.4, UPPER_RIDGE),
    ('bush_pink', 1.8, 9.8, UPPER_RIDGE),
    ('tree_round', 7.4, -7.8, SHORE),
    ('bush_blue', 8.8, -7.2, SHORE),
    # Upper-right scenic forest backdrop (eliminates bare flat corner!)
    ('tree_round', 5.5, 18.5, UPPER_RIDGE),
    ('tree_tall', 9.2, 19.8, UPPER_RIDGE),
    ('tree_pink', 13.5, 18.2, UPPER_RIDGE),
    ('tree_round', 16.8, 17.5, UPPER_RIDGE),
    ('tree_tall', 20.4, 15.6, UPPER_RIDGE),
    ('tree_round', 2.2, 17.2, UPPER_RIDGE),
    ('tree_tall', 12.2, 22.0, UPPER_RIDGE),
    ('bush', 7.2, 16.4, UPPER_RIDGE),
    ('bush_pink', 11.2, 16.0, UPPER_RIDGE),
    ('bush_blue', 14.8, 15.8, UPPER_RIDGE),
    # South islet cozy mini-camp flora (turns concrete raft into storybook river islet!)
    ('bush_pink', -1.8, -13.0, SHORE),
    ('bush_blue', 1.2, -13.8, SHORE),
    ('pot_flowers', -0.4, -13.2, SHORE),
    ('rock_a', 1.8, -12.4, SHORE),
    ('sapling', -2.0, -12.0, SHORE),
):
    P.prop(name, x, y, z)

# 5. River rocks, cattails/reeds, blooming lily pads & wading Heron!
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
print('riverside_meadow_v2 place.npz saved:', len(P.items), 'items')
