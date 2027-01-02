"""Riverside Meadow (川縁の草原) prop placement — open combat sightlines & clear landmark framing."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.environ.get('PVKIT') or os.path.join(HERE, '..', '_kit'), HERE]
import numpy as np
from pvplace import Place
import pvbeds, pvdrawn
from plan import *

P = Place(W, H, CX, CY)
rs = np.random.RandomState(23)

for x, y, z in LAMPS:
    P.prop('street_lamp', x, y, z)

# North cliff/forest border trees (zero trees blocking the combat clearing or road!)
trees = [
    ('tree_round', -15.5, -6.5, YARD),
    ('tree_tall', -10.8, -7.8, YARD),
    ('tree_round', -5.2, -7.2, YARD),
    ('tree_tall', 7.8, -6.8, YARD),
    ('tree_round', 13.5, -6.4, YARD),
    ('tree_tall', 18.8, -5.8, YARD),
    ('tree_tall', 22.8, -4.6, YARD),
    ('tree_round', 23.6, 6.2, YARD),
    ('tree_tall', -26.5, -3.5, YARD),
]
for name, mx, my, z in trees:
    P.prop(name, *ms(mx, my), z)

# Subtle grass tufts across open lawn (kept clear of center road sightline)
P.stamps(pvbeds.meadow(lambda x, y: abs((x - y) * R2 - 2.0) > 2.4, (-22, -22, 24, 18), YARD, 70, 21, grp=4000), sway='lawn')

# West cliff rocks & scattered meadow bushes framing edges only
for name, mx, my, z in (
    ('rock_a', -12.6, -4.2, YARD), ('rock_b', -8.0, -5.0, YARD),
    ('rock_a', 11.8, -3.8, YARD), ('rock_b', 16.0, -3.4, YARD),
    ('bush', -14.8, 6.2, YARD), ('bush_blue', -4.2, 5.8, YARD),
    ('bush', 13.8, 6.4, YARD), ('bush_pink', 16.6, 5.8, YARD),
    ('bush', 6.4, -3.4, YARD), ('signpost', -15.4, -0.8, YARD),
    ('signpost', 17.8, -0.8, YARD),
):
    P.prop(name, *ms(mx, my), z)

# Shoreline reeds & lilies along the shallow bypass
for mx, my, w, h in (
    (-15.5, 9.8, 18, 30), (-9.2, 9.4, 20, 34), (-3.8, 8.8, 16, 28),
    (3.8, 8.6, 18, 30), (11.5, 9.4, 20, 34), (-20.8, 7.6, 16, 28),
):
    x, y = ms(mx, my)
    P.sprite(pvdrawn.reeds(w, h, rs), x, y, LOW, anchor=(w / 2, h - 2), code='V', sway='plant', name='reeds')

for i, (mx, my, r) in enumerate((
    (-12.0, 10.6, 5), (-4.0, 10.2, 6), (6.0, 10.0, 5), (14.0, 11.2, 5),
)):
    a = pvdrawn.lily(r, rs, bloom=i % 2 == 0)
    x, y = ms(mx, my)
    P.sprite(a, x, y, LOW + .01, anchor=(a.shape[1] / 2, a.shape[0] / 2), plane='G', code='G', cls='stamp', cast=False, name='lily')

os.makedirs(os.path.join(HERE, 'work'), exist_ok=True)
P.save(os.path.join(HERE, 'work', 'place.npz'))
print('riverside_meadow place.npz saved:', len(P.items), 'items')
