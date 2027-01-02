"""Mist Forest v5 place.py — lush organic groves, pink landmarks, cozy woodcutter yard & zero chess-pawn rows!"""
import os, sys, math
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.environ.get('PVKIT') or os.path.join(HERE, '..', '_kit'), HERE]
import numpy as np
from PIL import Image
from pvplace import Place
import pvbeds
from plan import *

P = Place(W, H, CX, CY)
rs = np.random.RandomState(SEED)
LP_DIR = os.path.join(HERE, '..', 'litna_town_v3', 'living_props')

def add_lp(fn, x, y, z, foot=0.32):
    fp = os.path.join(LP_DIR, fn)
    if not os.path.exists(fp):
        return None
    im = Image.open(fp).convert('RGBA')
    arr = np.asarray(im)
    h, w = arr.shape[:2]
    return P.sprite(arr, x, y, z, anchor=(w / 2, h - 2), plane='V', code='round', cls='small', name=fn.replace('.png', ''), foot=foot)

def road_dist_ab(a, b):
    x, y = XY(a, b)
    best = 999.0
    for curve in (ROAD_WEST, ROAD_NORTH, ROAD_MAIN, ROAD_FERRY, ROAD_MINE):
        for i in range(len(curve) - 1):
            x0, y0 = curve[i]; x1, y1 = curve[i + 1]
            dx, dy = x1 - x0, y1 - y0
            t = clamp01(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy + 1e-9))
            d = math.hypot(x - (x0 + t * dx), y - (y0 + t * dy))
            if d < best: best = d
    return best

def terrain_z_ab(a, b):
    # Waterfall terrace (Z3)
    if -27.5 <= a <= -11.5 and -23.0 <= b <= -3.5:
        return HIGH_CEDAR
    # Mine mountain top
    if 28.0 <= a <= 41.0 and -21.0 <= b <= -10.5:
        return MINE_GATE_Z
    # Ferry dock low ground
    if -11.0 <= a <= -3.0 and 26.0 <= b <= 32.5:
        return FERRY_Z
    # East shore (Z4/Z5)
    if a > -3.5:
        return CEDAR_LEDGE
    return FOREST_FLOOR

def clear_ab(a, b, is_tree=True):
    # Keep water clear!
    d_r, hw = river_info(a, b)
    if d_r < hw + (1.05 if is_tree else 0.45):
        return False
    # Protect major story zones & paths
    if road_dist_ab(a, b) < (1.85 if is_tree else 1.25):
        return False
    # Protect cabin yard, campfire, waterfall viewing chest, hollow log, wolf shrine, mine stairs, ferry pier
    for aa, bb, r in (
        (-40, 12, 3.6), (-35, 12, 3.8), (-32, 3, 5.2), (-28, 10, 2.8),
        (-17, 7, 3.4), (-6, 6, 4.2), (-19, -15, 3.4), (-10, -17, 4.8),
        (10, -7, 4.2), (9, 6, 3.8), (26, 4, 5.2), (34, -12, 4.8),
        (34, -5, 4.2), (34, 2, 3.8), (-7, 29, 3.8),
    ):
        if math.hypot(a - aa, b - bb) < (r if is_tree else r * 0.72):
            return False
    for ex, ey, _ in ENEMIES.values():
        ea, eb = ab_of(ex, ey)
        if math.hypot(a - ea, b - eb) < (2.4 if is_tree else 1.4):
            return False
    return True

# 1. Z1 Woodcutter Yard — cozy lived-in storytelling props!
add_lp('firewood_stack.png', *P3(-28.4, 3.4, FOREST_FLOOR), foot=0.30)
P.prop('cart', *P3(-36.2, 6.2, FOREST_FLOOR))
P.prop('crates', *P3(-30.0, 5.8, FOREST_FLOOR))
P.prop('barrel', *P3(-34.6, 4.2, FOREST_FLOOR))
P.prop('bench_s', *P3(-29.2, 12.2, FOREST_FLOOR))
P.prop('pot_flowers', *P3(-30.5, 4.8, FOREST_FLOOR))
P.prop('street_lamp', *P3(-26.4, 11.4, FOREST_FLOOR))
P.prop('signpost', *FORK_SIGN)

# 2. Z6-F Ferry Pier supplies
add_lp('mooring_rope.png', *P3(-6.4, 28.4, FERRY_Z), foot=0.22)
P.prop('barrel', *P3(-9.2, 28.6, FERRY_Z))
P.prop('crates', *P3(-9.6, 29.8, FERRY_Z))

# 3. Flowerbeds — warm cottage garden, cool waterfall edge, ceremonial white/blue shrine ring!
shrine_ring = [XY(26.0 + math.cos(k * math.tau / 12) * 4.5, 4.0 + math.sin(k * math.tau / 12) * 3.8) for k in range(13) if not (math.pi * 0.25 < k * math.tau / 12 < math.pi * 0.78)]
P.stamps(pvbeds.bed(shrine_ring, 0.75, CEDAR_LEDGE + 0.03, [('white', 34), ('cool', 24)], 901, grp=4100))

for k, (ab_ln, z_, plan) in enumerate([
    ([(-35.2, 6.8), (-33.0, 7.6), (-30.6, 7.2)], FOREST_FLOOR, [('warm', 26), ('white', 20)]),
    ([(-24.0, -4.0), (-24.5, -10.0), (-22.0, -15.5)], HIGH_CEDAR, [('cool', 22), ('white', 18)]),
    ([(-14.0, 12.0), (-15.0, 18.0), (-12.5, 22.0)], FOREST_FLOOR, [('cool', 18), ('white', 14)]),
    ([(1.5, 2.0), (5.5, -1.0), (9.0, -1.5)], CEDAR_LEDGE, [('white', 20), ('cool', 16)]),
    ([(15.0, -3.0), (18.5, -6.5), (21.5, -8.5)], CEDAR_LEDGE, [('white', 16), ('cool', 16)]),
    ([(18.0, 15.0), (23.0, 13.0), (27.0, 12.0)], CEDAR_LEDGE, [('cool', 18), ('white', 16)]),
]):
    P.stamps(pvbeds.bed([XY(a, b) for a, b in ab_ln], 0.72, z_ + 0.03, plan, 920 + k, grp=4300 + 35 * k))

# 4. Curated Organic Tree Groves (44 trees: 16 tall, 15 round, 10 sapling, 3 pink landmarks!)
placed_trees = []
def add_tree(kind, a, b, z=None, force=False):
    if z is None:
        z = terrain_z_ab(a, b)
    if not force and not clear_ab(a, b, is_tree=True):
        return False
    for _, pa, pb in placed_trees:
        if math.hypot(a - pa, b - pb) < (1.55 if kind == 'sapling' else 1.85):
            return False
    placed_trees.append((kind, a, b))
    P.prop(kind, *P3(a, b, z))
    return True

# 3 Pink Blossom Landmark Trees (Woodcutter cottage + twin Wolf Shrine beacons!)
add_tree('tree_pink', -36.5, -2.5, FOREST_FLOOR, force=True)
add_tree('tree_pink',  22.0, -2.5, CEDAR_LEDGE, force=True)
add_tree('tree_pink',  30.8,  0.2, CEDAR_LEDGE, force=True)

# 9 Asymmetric Natural Grove Clusters (tall back, round mid, sapling front!)
GROVES = [
    # (center_a, center_b, list of (kind, da, db))
    (-35, -5, [('tree_tall', -2.2, -3.5), ('tree_round', 1.8, -2.0), ('sapling', 3.4, -0.2), ('tree_tall', -4.2, -1.0)]),
    (-26, -13, [('tree_tall', -2.0, -5.0), ('tree_round', -0.4, -2.2), ('sapling', -3.6, 1.5), ('tree_tall', 1.6, -6.5)]),
    (-27, 22, [('tree_round', -3.0, 1.2), ('tree_tall', -5.4, -0.6), ('sapling', 0.2, 2.5), ('tree_round', -8.0, 0.2), ('sapling', -1.8, -1.2)]),
    (-14, -21, [('tree_tall', -2.2, -3.0), ('tree_round', -0.8, -0.5), ('sapling', -4.0, -0.8)]),
    (5, -18, [('tree_tall', -2.4, -4.0), ('tree_round', 0.6, -1.5), ('tree_tall', 3.4, -3.2), ('sapling', 2.2, 1.2), ('tree_round', -1.6, 2.0)]),
    (18, -17, [('tree_tall', -2.0, -3.5), ('tree_round', 1.4, -2.2), ('tree_tall', 4.6, -2.6), ('sapling', 0.2, 1.8), ('tree_round', 5.0, 1.2)]),
    (19, 19, [('tree_round', -2.2, -1.2), ('tree_tall', 0.8, 2.0), ('tree_round', 3.6, -0.6), ('sapling', -4.6, 1.0), ('tree_tall', -8.4, 2.6)]),
    (35, 12, [('tree_round', 2.0, 0.8), ('tree_tall', 4.2, -2.0), ('sapling', -0.8, 3.2), ('tree_round', -3.2, 4.8), ('tree_tall', 1.5, 4.6)]),
    (39, -4, [('tree_tall', 1.6, -3.5), ('tree_round', 3.2, 1.2), ('sapling', 0.2, 2.4), ('tree_tall', 2.8, -8.5)]),
]
for ca, cb, members in GROVES:
    for kind, da, db in members:
        add_tree(kind, ca + da + rs.uniform(-0.35, 0.35), cb + db + rs.uniform(-0.35, 0.35))

# Crown the sculpted granite mine mountain peak with lush pines & shrubs!
for kind, aa, bb, zz in [
    ('tree_tall', 30.2, -18.2, MINE_GATE_Z + 3.4),
    ('tree_round', 34.0, -19.8, MINE_GATE_Z + 3.4),
    ('tree_tall', 38.0, -18.0, MINE_GATE_Z + 3.4),
    ('sapling', 28.8, -16.4, MINE_GATE_Z + 3.4),
    ('sapling', 39.2, -16.2, MINE_GATE_Z + 3.4),
    ('bush', 32.0, -16.5, MINE_GATE_Z + 3.4),
    ('bush_blue', 36.2, -16.4, MINE_GATE_Z + 3.4),
]:
    P.prop(kind, *P3(aa, bb, zz))

# Gentle extra outer canopy framing for lush silhouette without blocking views
for kind, aa, bb in [
    ('tree_tall', -39.5, -1.5), ('tree_round', -40.5, 5.2), ('sapling', -24.5, 16.5),
    ('tree_round', 0.5, 14.5), ('tree_tall', 4.5, 19.5), ('tree_round', 12.5, 22.0),
    ('tree_tall', -16.5, 28.5), ('sapling', 15.5, 1.2), ('sapling', 7.5, -12.5),
]:
    add_tree(kind, aa, bb)

# 5. Rich Understory — bushes, blue hydrangeas & mossy boulders framing groves & water!
UNDERSTORY = [
    (-38.0, 1.5, 'bush'), (-31.5, -1.5, 'bush_blue'), (-27.0, 6.0, 'bush'), (-23.0, 17.5, 'bush_blue'),
    (-30.5, 19.5, 'rock_a'), (-36.0, 18.0, 'bush'), (-22.0, -20.5, 'rock_b'), (-16.0, -18.5, 'bush_blue'),
    (-13.5, -11.5, 'rock_a'), (-12.5, 15.5, 'bush'), (-11.0, 21.5, 'rock_b'), (-19.5, 26.5, 'bush_blue'),
    (1.5, -11.0, 'rock_b'), (2.0, -3.5, 'bush'), (4.0, 14.5, 'rock_a'), (11.5, 15.0, 'bush_blue'),
    (15.5, -8.5, 'rock_a'), (19.0, 1.5, 'bush'), (22.5, 13.5, 'bush_blue'), (28.5, -4.5, 'rock_b'),
    (32.5, 10.5, 'bush'), (37.5, 5.0, 'rock_a'), (29.5, -12.0, 'rock_b'), (38.5, -12.0, 'rock_a'),
    (-6.5, -19.0, 'rock_b'), (-1.5, -11.0, 'rock_a'), (-1.0, 12.5, 'rock_b'),
]
for aa, bb, nm in UNDERSTORY:
    d_r, hw = river_info(aa, bb)
    if d_r < hw - 0.15:
        continue
    P.prop(nm, *P3(aa, bb, terrain_z_ab(aa, bb)))

# Soft low grass tufts & wildflower specks scattered organically across open moss!
P.stamps(pvbeds.meadow(
    lambda x, y: (
        clear_ab(*ab_of(x, y), is_tree=False)
        and -38 < x + y < 38 and -24 < x - y < 28
    ),
    (-28, -28, 28, 28), CEDAR_LEDGE, 180, 109, grp=7200
), sway='lawn')

os.makedirs(os.path.join(HERE, 'work'), exist_ok=True)
P.save(os.path.join(HERE, 'work', 'place.npz'))
print('mist_forest_v5 place.npz saved:', len(P.items), 'items,', len(placed_trees), 'trees')
