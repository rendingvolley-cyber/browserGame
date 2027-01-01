"""Mossvale Valley v2 sprite placement: exact Heron Mill props + East Sluice Gate framing."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.environ.get('PVKIT') or os.path.join(HERE, '..', '_kit'), HERE]
import numpy as np
from pvplace import Place
import pvbeds, pvdrawn
from plan import *

P = Place(W, H, CX, CY)
rs = np.random.RandomState(6)

for k, (ln, w, z, plan) in enumerate(BEDS):
    P.stamps(pvbeds.bed(ln, w - .06, z + .07, plan, 100 + k, grp=1000 + 40 * k), slab=P.slab(ln, w, z, .30))
    P.strip(ln, w - .1, z, z + .27)

P.stamps(pvbeds.meadow(lambda x, y: x > 16.0 or (x < 0 and y < -8.2 and abs(x + 1.8) > 1.6), (-10, -14, 22, 18), YARD, 90, 8, grp=4000), sway='lawn')
P.stamps(pvbeds.meadow(lambda x, y: x < -7.2, (-14, -9, -6, 8), TER, 44, 9, grp=5000), sway='lawn')

# West: exact Heron Mill trees (bridge exit & river strictly clear — zero wet trunks!)
P.prop('tree_round', -1.8, 12.6, YARD)
P.prop('sapling', 9.6, 1.8, YARD)
P.prop('tree_pink', -.2, 6.7, YARD)
P.prop('tree_tall', -3.6, -10.7, YARD)
P.prop('sapling', -8.5, -3.1, TER)

# East: Sluice Gate framing trees (100% outside arena & approach sightlines!)
P.prop('tree_pink', 18.8, 13.8, YARD)
P.prop('tree_tall', 19.6, 1.8, YARD)
P.prop('tree_round', 16.4, 19.6, YARD)
P.prop('tree_tall', 5.8, 19.8, YARD)
P.prop('tree_round', 16.4, -1.4, YARD)
P.prop('sapling', 16.8, -0.4, YARD)

# Enrich previously blank NW terrace & SW lawn edges with natural storybook flora
P.prop('tree_round', -10.2, 1.8, TER)
P.prop('tree_pink', -9.4, 8.6, TER)
P.prop('bush_blue', -8.2, -8.2, TER)
P.prop('bush_pink', -10.6, -5.2, TER)
P.prop('bush', -7.2, 7.6, TER)
P.prop('rock_a', -9.6, -1.4, TER)
P.prop('rock_b', -4.2, -13.0, YARD)
P.prop('bush_pink', -1.0, -13.2, YARD)
P.prop('bush_blue', 1.4, -13.8, YARD)

for x, y, z in LAMPS:
    P.prop('street_lamp', x, y, z)

# Exact Heron Mill cottage details!
P.prop('wall_lantern_s', -1.62, MILL[1], 1.62)
for x in (-1.6, .7):
    P.prop('flowerbox_s', x, MILL[1] - .14, 2.86, order=1)

P.prop('bench_e', .1, -9.9, YARD)
P.prop('bench_s', -7.7, .4, TER)
P.prop('bench_w', 7.0, 4.3, YARD)
P.prop('cart', -4.2, -9.2, YARD)
P.prop('sacks', -3.4, -9.8, YARD)
P.prop('signpost', -3.2, -4.4, YARD)
P.prop('crates', -2.8, -11.4, YARD)
P.prop('barrel', -2.0, -11.5, YARD)
P.prop('millstone', 1.05, 2.0, YARD)
P.prop('pot_flowers', 1.1, -9.2, YARD)
P.prop('bush', -4.55, -3.6, YARD)
P.prop('bush_pink', -4.4, -2.3, YARD)
P.prop('bush_blue', 9.0, 2.6, YARD)
P.prop('bush', 11.6, .2, YARD)
P.prop('bush_pink', 12.4, .4, YARD)
P.prop('rock_a', 8.0, .3, LOW)
P.prop('rock_b', 7.2, 1.1, LOW)

# East arena flank props (kept clear of boss plaza & bridge exit)
P.prop('signpost', 8.4, 4.2, YARD)
P.prop('crates', 16.0, 9.2, YARD)
P.prop('barrel', 16.0, 10.1, YARD)
P.prop('bush_blue', 16.2, 13.4, YARD)
P.prop('bush_pink', 10.8, 3.6, YARD)

# Exact Heron Mill water reeds, lilies & heron!
for x, y, w, h in (
    (8.6, -.9, 20, 36), (9.4, -1.5, 18, 30), (7.55, 1.9, 16, 30),
    (6.3, 2.9, 14, 26), (2.0, -11.0, 18, 30), (1.7, -12.6, 20, 36),
    (4.6, 10.5, 18, 32), (4.8, 13.5, 16, 28),
):
    P.sprite(pvdrawn.reeds(w, h, rs), x, y, LOW, anchor=(w / 2, h - 2), code='V', sway='plant', name='reeds')

for i, (x, y, r) in enumerate((
    (6.6, -2.2, 5), (7.3, -2.9, 6), (6.2, -3.2, 4), (8.1, -3.4, 5),
    (3.6, -9.4, 5), (4.4, -9.9, 4), (3.2, -10.4, 6),
    (3.6, 9.2, 5), (4.2, 11.8, 6),
)):
    a = pvdrawn.lily(r, rs, bloom=i % 3 == 0)
    P.sprite(a, x, y, LOW + .01, anchor=(a.shape[1] / 2, a.shape[0] / 2), plane='G', code='G', cls='stamp', cast=False, name='lily')

P.sprite(pvdrawn.heron()[0], 6.9, -.6, LOW, anchor=pvdrawn.HERON, code='round', name='heron', foot=.3)['mv'] = 'heron'

os.makedirs(os.path.join(HERE, 'work'), exist_ok=True)
P.save(os.path.join(HERE, 'work', 'place.npz'))
