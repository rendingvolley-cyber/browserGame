import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.environ.get('PVKIT') or os.path.join(HERE, '..', '_kit'), HERE]
import numpy as np
from pvplace import Place
import pvbeds, pvdrawn
from plan import *

P = Place(W, H, CX, CY)
rs = np.random.RandomState(41)

for k, (ln, w, z, plan) in enumerate(BEDS):
    P.stamps(pvbeds.bed(ln, w - .06, z + .07, plan, 400 + k, grp=1000 + 40 * k), slab=P.slab(ln, w, z, .30))
    P.strip(ln, w - .1, z, z + .27)

# Lush meadow tufts across outer edges
P.stamps(pvbeds.meadow(lambda x, y: (x - y) / 2 < -5.5 or (x - y) / 2 > 13.0, (-30, -30, 30, 30), YARD, 85, 31, grp=4000), sway='lawn')

# Framing trees across all 3 biomes (Mill Hamlet -> Ridge Terrace -> Sluice Gate)
def tree(kind, u, v, z=YARD):
    x, y = uv(u, v)
    P.prop(kind, x, y, z)

# West Hamlet trees
tree('tree_tall', -14.8, -3.8)
tree('tree_pink', -5.4, -4.6)
tree('tree_round', -14.8, 7.6)
tree('tree_round', -11.8, -7.8)

# Central Ridge Terrace & canal bank trees (kept clear of both wooden bridges!)
tree('tree_round', -3.6, -8.8, TER)
tree('tree_pink', 1.8, -7.8, TER)
tree('sapling', -0.4, -10.0, TER)
tree('tree_round', 4.6, 13.8)
tree('sapling', -6.6, 12.8)
tree('tree_tall', 9.2, 13.8)

# East Sluice Gate backdrop trees
tree('tree_tall', 5.2, -9.2)
tree('tree_pink', 14.4, -8.6)
tree('tree_round', 15.2, -1.8)
tree('tree_tall', 15.0, 12.2)

for x, y, z in LAMPS:
    P.prop('street_lamp', x, y, z)

# Props & storytelling across the journey
def prop(kind, u, v, z=YARD):
    x, y = uv(u, v)
    P.prop(kind, x, y, z)

# West: village workshop feel
prop('bench_e', -12.6, 2.2)
prop('signpost', -10.6, 2.8)
prop('crates', -12.6, -2.2)
prop('barrel', -11.8, -2.4)
prop('sacks', -11.4, -1.8)
prop('bush_pink', -14.2, -0.4)
prop('bush_blue', -6.8, -2.8)

# Center: ridge outlook & waymarker (all props strictly clear of main cobblestone lane!)
prop('bench_s', -1.2, -7.4, TER)
prop('signpost', -0.2, 2.3)
prop('crates', -2.8, -1.6)
prop('barrel', -2.2, -1.3)
prop('pot_flowers', -5.8, 2.6)
prop('bush_blue', 2.8, -4.4)
prop('bush', 4.6, 2.0)

# East: boss arena entry (kept well clear of arch doorway!)
prop('bench_e', 4.9, 2.6)
prop('signpost', 5.8, 3.0)
prop('crates', 4.6, -4.8)
prop('barrel', 5.2, -4.6)

# Canal boulders, reeds & lilies
for u, v, k in ((-9.8, 8.6, 'rock_a'), (-1.8, 7.6, 'rock_b'), (4.4, 8.8, 'rock_a'), (10.6, 8.4, 'rock_b')):
    prop(k, u, v, LOW)

for u, v, w, h in ((-11.2, 9.8, 18, 30), (-3.8, 9.4, 18, 30), (1.8, 9.6, 16, 28), (7.8, 9.8, 18, 30), (12.4, 9.2, 18, 30)):
    x, y = uv(u, v)
    P.sprite(pvdrawn.reeds(w, h, rs), x, y, LOW, anchor=(w / 2, h - 2), code='V', sway='plant', name='reeds')

for i, (u, v, r) in enumerate(((-8.2, 6.8, 5), (-0.6, 6.4, 6), (5.8, 7.2, 5), (11.6, 6.6, 5))):
    x, y = uv(u, v)
    a = pvdrawn.lily(r, rs, bloom=i % 2 == 0)
    P.sprite(a, x, y, LOW + .01, anchor=(a.shape[1] / 2, a.shape[0] / 2), plane='G', code='G', cls='stamp', cast=False, name='lily')

# Heron standing quietly along the mill canal!
hx, hy = uv(-7.4, 6.2)
P.sprite(pvdrawn.heron()[0], hx, hy, LOW, anchor=pvdrawn.HERON, code='round', name='heron', foot=.3)['mv'] = 'heron'

os.makedirs(os.path.join(HERE, 'work'), exist_ok=True)
P.save(os.path.join(HERE, 'work', 'place.npz'))
