"""Litna Town v2 — rich storybook flora, flowerboxes, wall lanterns, market stall, pier props, reeds, lilies & heron!"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.environ.get('PVKIT') or os.path.join(HERE, '..', '_kit'), HERE]
import numpy as np
from pvplace import Place
import pvbeds, pvdrawn
from plan import *

P = Place(W, H, CX, CY)
rs = np.random.RandomState(14)

# Dense lush mixed kerb flower beds (signature Heron Mill / Canal Ridge look!)
for k, (ln, w, z, plan) in enumerate(BEDS):
    P.stamps(pvbeds.bed(ln, w - .06, z + .07, plan, 100 + k, grp=1000 + 40 * k), slab=P.slab(ln, w, z, .30))
    P.strip(ln, w - .1, z, z + .27)

# Scatter meadow tufts on distant lawns (clear of walkways!)
P.stamps(pvbeds.meadow(lambda x, y: (x < -8.0 and y < -3.0) or (x > 13.0 and y > -2.0), (-14, -12, 18, 12), YARD, 55, 8, grp=4000), sway='lawn')
P.stamps(pvbeds.meadow(lambda x, y: x < -8.2, (-15, -8, -7, 8), TER, 40, 9, grp=5000), sway='lawn')

# Framing storybook trees & cherry blossoms (strictly clear of sightlines, roofs, canal & bridge!)
P.prop('tree_pink', -0.2, 7.6, YARD)
P.prop('tree_round', -4.2, 6.8, YARD)
P.prop('tree_tall', -4.4, -7.8, YARD)
P.prop('tree_round', -11.4, -4.6, TER)
P.prop('tree_pink', -12.6, 5.8, TER)
P.prop('tree_round', -6.8, 7.4, TER)
P.prop('tree_pink', 13.4, 5.2, YARD)
P.prop('tree_tall', 14.2, -1.8, YARD)
P.prop('tree_round', 7.2, 6.8, YARD)
P.prop('sapling', -9.2, -3.6, TER)
P.prop('sapling', 10.6, -5.8, YARD)

for x, y, z in LAMPS:
    P.prop('street_lamp', x, y, z)

# Signature Heron Mill facade craftsmanship: flowerboxes + warm wall lanterns!
P.prop('wall_lantern_s', -2.35, INN[1], 1.62)
for x in (-2.4, 0.2):
    P.prop('flowerbox_s', x, INN[1] - .14, 2.86, order=1)
P.prop('wall_lantern_s', -10.35, GUILD[1], TER + 1.62)
P.prop('flowerbox_s', -8.3, GUILD[1] - .14, TER + 2.84, order=1)
P.prop('wall_lantern_s', 9.25, WORKSHOP[1], 1.60)

# Cozy lived-in town props (clustered naturally away from start spawn!)
P.prop('bench_e', -0.9, -7.4, YARD)
P.prop('bench_s', -7.8, 0.0, TER)
P.prop('bench_w', 7.2, 2.2, YARD)
P.prop('cart', 13.0, 1.4, YARD)
P.prop('sacks', 12.2, -1.0, YARD)
P.prop('crates', -3.6, -6.4, YARD)
P.prop('barrel', -2.9, -6.6, YARD)
P.prop('stall', 9.8, -4.4, YARD)
P.prop('crate_apples', 8.4, -4.2, YARD)
P.prop('signpost', -3.8, -2.0, YARD)
P.prop('signpost', 7.4, -3.9, YARD)
P.prop('millstone', 1.0, 5.2, YARD)
P.prop('pot_flowers', 0.9, -6.1, YARD)
P.prop('pot_green', 7.6, 0.2, YARD)
P.prop('bollard', 4.6, -7.0, YARD)

# Natural edge bushes & boulders
P.prop('bush', -4.8, -1.8, YARD)
P.prop('bush_pink', -4.6, -4.2, YARD)
P.prop('bush_blue', -8.4, -6.8, TER)
P.prop('bush_pink', -11.4, -1.8, TER)
P.prop('bush', 12.2, -6.2, YARD)
P.prop('bush_blue', 13.2, -3.4, YARD)
P.prop('bush_pink', 11.2, -0.4, YARD)
P.prop('rock_a', 7.6, -5.8, LOW)
P.prop('rock_b', 6.8, -4.8, LOW)
P.prop('rock_a', -9.8, -2.8, TER)

# Water reeds, blooming lily pads & signature wading Heron!
for x, y, w, h in (
    (7.8, -5.6, 20, 36), (8.8, -6.4, 18, 30), (6.8, -3.8, 16, 30),
    (2.1, -9.8, 18, 30), (1.8, -11.4, 20, 36), (4.6, 1.8, 18, 32), (4.8, 4.6, 16, 28),
):
    P.sprite(pvdrawn.reeds(w, h, rs), x, y, LOW, anchor=(w / 2, h - 2), code='V', sway='plant', name='reeds')

for i, (x, y, r) in enumerate((
    (5.8, -6.2, 5), (6.5, -7.0, 6), (5.2, -7.6, 4), (7.6, -7.4, 5),
    (3.4, -9.6, 5), (4.2, -10.4, 4), (2.9, -10.8, 6),
    (3.8, 0.8, 5), (4.2, 3.2, 6),
)):
    a = pvdrawn.lily(r, rs, bloom=i % 3 == 0)
    P.sprite(a, x, y, LOW + .01, anchor=(a.shape[1] / 2, a.shape[0] / 2), plane='G', code='G', cls='stamp', cast=False, name='lily')

P.sprite(pvdrawn.heron()[0], 6.0, -5.8, LOW, anchor=pvdrawn.HERON, code='round', name='heron', foot=.3)['mv'] = 'heron'

os.makedirs(os.path.join(HERE, 'work'), exist_ok=True)
P.save(os.path.join(HERE, 'work', 'place.npz'))
print('litna_town v2 place.npz saved:', len(P.items), 'items')
