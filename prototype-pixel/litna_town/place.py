"""Litna Town (リトナ宿場) — sparse, readable, lived-in prop placement (zero NPC-spot clutter!)."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.environ.get('PVKIT') or os.path.join(HERE, '..', '_kit'), HERE]
import numpy as np
from pvplace import Place
import pvbeds, pvdrawn
from plan import *

P = Place(W, H, CX, CY)
rs = np.random.RandomState(11)

# Cozy flower beds between buildings!
for k, (ln, w, z, plan) in enumerate(BEDS):
    P.stamps(pvbeds.bed(ln, w - .06, z + .09, plan, 200 + k, grp=2000 + 40 * k), slab=P.slab(ln, w, z, .28))
    P.strip(ln, w - .1, z, z + .25)

# Street lamps along the straight front promenade & wooden bridge ends
for x, y, z in LAMPS:
    P.prop('street_lamp', x, y, z)

# Framing trees along the NORTH edge (behind/between buildings) & far east/west flanks — NEVER blocking main road!
trees = [
    ('tree_round', -20.8, -4.5, YARD),
    ('tree_tall', -22.2, -1.2, YARD),
    ('tree_round', -8.8, -6.2, YARD),
    ('tree_pink', -2.8, -6.4, YARD),
    ('tree_round', 0.2, -6.8, YARD),
    ('tree_tall', 9.6, -6.8, YARD),
    ('tree_round', -19.5, -10.8, YARD),
    ('tree_round', -12.0, -11.4, YARD),
    ('tree_tall', -5.5, -11.2, YARD),
    ('tree_pink', 2.2, -11.6, YARD),
    ('tree_round', 15.8, -10.6, YARD),
    ('tree_round', 26.2, -4.2, YARD),
    ('tree_tall', 28.0, 6.2, YARD),
]
for name, mx, my, z in trees:
    P.prop(name, *ms(mx, my), z)

# Scatter subtle meadow grass tufts far from road
P.stamps(pvbeds.meadow(lambda x, y: (x - y) * R2 < -8.0, (-28, -22, 24, 18), YARD, 48, 12, grp=4000), sway='lawn')

# Subtle low shoreline bushes (clear of road & pier)
bushes = [
    ('bush', -19.2, 6.8), ('bush_blue', -11.5, 7.2),
    ('bush', -2.2, 6.8), ('bush_pink', 1.6, 6.8),
    ('bush_blue', 12.6, 6.8), ('bush', 25.0, 6.6),
    ('bush', -6.8, -5.8), ('bush_pink', -5.0, -7.8),
]
for name, mx, my in bushes:
    P.prop(name, *ms(mx, my), YARD)

# Nii's market stall on the south plaza (low, well south of main road!)
P.prop('stall', *ms(5.6, 5.2), YARD)
P.prop('crate_apples', *ms(4.1, 5.8), YARD)
P.prop('sacks', *ms(7.2, 5.6), YARD)
P.prop('parasol_table', *ms(-4.8, 5.8), YARD)

# Workshop yard props (near Garo's forge, north of main road!)
P.prop('barrel', *ms(16.0, -2.6), YARD)
P.prop('crates', *ms(11.4, -2.8), YARD)
P.prop('cart', *ms(-7.0, -3.6), YARD)

# Pier bollards & crates
P.prop('bollard', *ms(8.0, 11.4), YARD)
P.prop('bollard', *ms(11.0, 11.4), YARD)
P.prop('crates', *ms(10.8, 8.2), YARD)

# Inn yard bench & signpost pointing straight east to the bridge!
P.prop('bench_s', *ms(-10.2, -2.2), YARD)
P.prop('bench_s', *ms(-0.6, -2.2), YARD)
P.prop('signpost', *ms(-6.2, -0.5), YARD)
P.prop('signpost', *ms(17.2, -0.9), YARD)

# Shoreline rocks & reeds (water edge visual separation)
P.prop('rock_a', *ms(-16.5, 8.8), LOW)
P.prop('rock_b', *ms(-4.8, 9.5), LOW)
P.prop('rock_a', *ms(14.5, 7.4), LOW)
for mx, my, w, h in (
    (-19.5, 9.8, 18, 32), (-8.5, 10.2, 20, 34), (1.0, 9.8, 18, 30),
    (15.2, 8.4, 18, 30), (20.4, 7.6, 16, 28), (21.6, -5.5, 18, 30),
):
    x, y = ms(mx, my)
    P.sprite(pvdrawn.reeds(w, h, rs), x, y, LOW, anchor=(w / 2, h - 2), code='V', sway='plant', name='reeds')

# River lily pads
for i, (mx, my, r) in enumerate((
    (-12.5, 11.2, 5), (-3.0, 11.5, 6), (4.5, 11.6, 5), (19.6, 9.2, 5), (20.8, -2.5, 5),
)):
    a = pvdrawn.lily(r, rs, bloom=i % 2 == 0)
    x, y = ms(mx, my)
    P.sprite(a, x, y, LOW + .01, anchor=(a.shape[1] / 2, a.shape[0] / 2), plane='G', code='G', cls='stamp', cast=False, name='lily')

os.makedirs(os.path.join(HERE, 'work'), exist_ok=True)
P.save(os.path.join(HERE, 'work', 'place.npz'))
print('litna_town place.npz saved:', len(P.items), 'items')
