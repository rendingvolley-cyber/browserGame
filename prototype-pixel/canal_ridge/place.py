import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.environ.get('PVKIT') or os.path.join(HERE, '..', '_kit'), HERE]
import numpy as np
from pvplace import Place
import pvbeds, pvdrawn
from plan import *

P = Place(W, H, CX, CY)
rs = np.random.RandomState(19)
for k, (ln, w, z, plan) in enumerate(BEDS):
    P.stamps(pvbeds.bed(ln, w - .06, z + .07, plan, 200 + k, grp=1000 + 40 * k), slab=P.slab(ln, w, z, .30))
    P.strip(ln, w - .1, z, z + .27)
P.stamps(pvbeds.meadow(lambda x, y: x > 7.4 or (x < -1.2 and y < -8.6), (-9, -13, 13, 9), YARD, 52, 14, grp=4000), sway='lawn')
P.stamps(pvbeds.meadow(lambda x, y: x < -7.4, (-13, -9, -6, 7), TER, 38, 15, grp=5000), sway='lawn')

P.prop('tree_pink', -2.8, 5.2, YARD)
P.prop('tree_round', 7.2, 5.8, YARD)
P.prop('tree_tall', -4.2, -10.5, YARD)
P.prop('sapling', 8.4, 1.4, YARD)
P.prop('tree_round', -8.8, 1.8, TER)
P.prop('sapling', -8.2, -5.6, TER)

for x, y, z in LAMPS:
    P.prop('street_lamp', x, y, z)
P.prop('signpost', -1.8, -1.0, YARD)
P.prop('bench_e', -3.0, -9.2, YARD)
P.prop('bench_s', -7.2, -0.5, TER)
P.prop('crates', -3.6, 2.2, YARD)
P.prop('barrel', -2.9, 2.6, YARD)
P.prop('sacks', -3.2, -4.8, YARD)
P.prop('pot_flowers', 0.4, -3.2, YARD)
P.prop('bush_pink', -4.4, 3.8, YARD)
P.prop('bush_blue', 7.6, 2.4, YARD)
P.prop('bush', 8.8, -0.5, YARD)
P.prop('rock_a', 5.2, -5.8, LOW)
P.prop('rock_b', 4.6, -7.8, LOW)

for x, y, w, h in ((7.2, -0.6, 18, 32), (5.8, 1.8, 16, 28), (3.6, -8.6, 18, 30), (2.6, -10.4, 20, 34)):
    P.sprite(pvdrawn.reeds(w, h, rs), x, y, LOW, anchor=(w / 2, h - 2), code='V', sway='plant', name='reeds')
for i, (x, y, r) in enumerate(((4.2, -4.2, 5), (4.8, -3.4, 6), (3.4, -5.1, 4), (4.0, 1.8, 5))):
    a = pvdrawn.lily(r, rs, bloom=i % 2 == 0)
    P.sprite(a, x, y, LOW + .01, anchor=(a.shape[1] / 2, a.shape[0] / 2), plane='G', code='G', cls='stamp', cast=False, name='lily')

os.makedirs(os.path.join(HERE, 'work'), exist_ok=True)
P.save(os.path.join(HERE, 'work', 'place.npz'))
