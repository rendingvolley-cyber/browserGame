import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.environ.get('PVKIT') or os.path.join(HERE, '..', '_kit'), HERE]
import numpy as np
from pvplace import Place
import pvbeds, pvdrawn
from plan import *

P = Place(W, H, CX, CY)
rs = np.random.RandomState(29)

for k, (ln, w, z, plan) in enumerate(BEDS):
    P.stamps(pvbeds.bed(ln, w - .06, z + .07, plan, 300 + k, grp=1000 + 40 * k), slab=P.slab(ln, w, z, .30))
    P.strip(ln, w - .1, z, z + .27)

# Outer grass tufts framing the stone plaza (never inside the fighting ring)
P.stamps(pvbeds.meadow(lambda x, y: (x < -5.8 or y < -6.6) and not (x > 4.6), (-11, -12, 4, 5), YARD, 48, 21, grp=4000), sway='lawn')

# Framing trees outside the arena behind the left flank and far back
P.prop('tree_tall', -7.2, 4.2, YARD)
P.prop('tree_round', -8.0, -1.8, YARD)
P.prop('tree_pink', -6.8, -6.2, YARD)
P.prop('tree_tall', 5.8, 7.6, YARD)
P.prop('tree_round', -5.6, 8.2, YARD)
P.prop('sapling', -3.6, -8.8, YARD)

# Four warm corner lanterns giving dramatic night lighting across the whole arena
for x, y, z in LAMPS:
    P.prop('street_lamp', x, y, z)

# Rest bench & cargo outside the arena entry (safe sightline)
P.prop('bench_e', -5.4, -5.4, YARD)
P.prop('signpost', 0.3, -6.2, YARD)
P.prop('crates', -6.2, 3.0, YARD)
P.prop('barrel', -5.6, 3.4, YARD)
P.prop('bush_blue', -7.0, 2.2, YARD)
P.prop('bush_pink', -4.2, -7.8, YARD)
P.prop('rock_a', 5.8, -3.2, LOW)
P.prop('rock_b', 6.4, 2.4, LOW)

# Reeds & water lilies in the eastern discharge basin
for x, y, w, h in ((5.8, -1.8, 18, 30), (6.6, 0.8, 16, 28), (6.2, -4.6, 18, 30)):
    P.sprite(pvdrawn.reeds(w, h, rs), x, y, LOW, anchor=(w / 2, h - 2), code='V', sway='plant', name='reeds')
for i, (x, y, r) in enumerate(((7.2, -2.4, 5), (8.0, -0.4, 6), (7.5, 3.2, 5))):
    a = pvdrawn.lily(r, rs, bloom=i == 1)
    P.sprite(a, x, y, LOW + .01, anchor=(a.shape[1] / 2, a.shape[0] / 2), plane='G', code='G', cls='stamp', cast=False, name='lily')

os.makedirs(os.path.join(HERE, 'work'), exist_ok=True)
P.save(os.path.join(HERE, 'work', 'place.npz'))
