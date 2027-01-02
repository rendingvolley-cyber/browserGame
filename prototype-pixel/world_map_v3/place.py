"""World Map v3 — Rich layered _kit sprites, living_props, flower drifts, reeds & mist cedar groves!"""
import json, os, sys, math
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.environ.get('PVKIT') or os.path.join(HERE, '..', '_kit'), HERE]
import numpy as np
from PIL import Image
from pvplace import Place
import pvbeds
from plan import *

LIB_DIR = os.path.join(HERE, '..', '_kit', 'library')
LP_DIR = os.path.join(HERE, '..', 'litna_town_v3', 'living_props')
LIB = json.load(open(os.path.join(LIB_DIR, 'library.json')))
CACHE = {}


def _scale_rgba(im, scale, tint=None):
    nw = max(4, int(round(im.width * scale)))
    nh = max(4, int(round(im.height * scale)))
    arr = np.asarray(im, np.float32)
    a = arr[..., 3:4] / 255.0
    pm = np.concatenate([arr[..., :3] * a, a * 255.0], -1).astype(np.uint8)
    sm = np.asarray(Image.fromarray(pm, 'RGBA').resize((nw, nh), Image.Resampling.BOX), np.float32)
    sa = sm[..., 3]
    out = np.zeros((nh, nw, 4), np.uint8)
    keep = sa >= 100
    rgb = np.zeros((nh, nw, 3), np.float32)
    nz = sa > 1
    rgb[nz] = np.clip(sm[nz, :3] / (sa[nz, None] / 255.0), 0, 255)
    if tint is not None:
        rgb = np.clip(rgb * np.asarray(tint, np.float32)[None, None, :], 0, 255)
    out[keep, :3] = rgb[keep].astype(np.uint8)
    out[keep, 3] = 255
    return out


def load_scaled(name, scale, tint=None):
    key = ('lib', name, round(scale, 3), tint)
    if key in CACHE:
        return CACHE[key]
    meta = LIB[name]
    im = Image.open(os.path.join(LIB_DIR, meta['file'])).convert('RGBA')
    out = _scale_rgba(im, scale, tint)
    CACHE[key] = (out, (meta['anchor'][0] * scale, meta['anchor'][1] * scale))
    return CACHE[key]


def place_scaled(P, name, x, y, z, scale, tint=None, sway=None, foot=0.25):
    arr, anc = load_scaled(name, scale, tint)
    return P.sprite(arr, x, y, z, anchor=anc, code='round', sway=sway, name=f'{name}_{int(scale*100)}', foot=foot)


def place_lp(P, fn, x, y, z, scale=0.45, foot=0.25):
    key = ('lp', fn, round(scale, 3))
    if key not in CACHE:
        im = Image.open(os.path.join(LP_DIR, fn)).convert('RGBA')
        out = _scale_rgba(im, scale)
        CACHE[key] = (out, (out.shape[1] / 2, out.shape[0] - 2))
    arr, anc = CACHE[key]
    return P.sprite(arr, x, y, z, anchor=anc, code='round', name=fn.replace('.png', ''), foot=foot)


P = Place(W, H, CX, CY)
rs = np.random.RandomState(SEED)


def near_road(x, y, pad=0.78):
    for pts in ROADS.values():
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            vx, vy = bx - ax, by - ay
            l2 = vx * vx + vy * vy + 1e-6
            t = max(0.0, min(1.0, ((x - ax) * vx + (y - ay) * vy) / l2))
            if (x - (ax + vx * t)) ** 2 + (y - (ay + vy * t)) ** 2 < pad * pad:
                return True
    return False


def clear_for_tree(x, y):
    z = terrain_z(x, y)
    if z < 0.30:
        return False
    in_w, dnorm, _ = stream_info(x, y)
    if in_w or dnorm < 1.25:
        return False
    # Protect every hero landmark silhouette so buildings, waterfall, mine portal & bell tower stay clear!
    for lx, ly, r in (
        (-3.6, -14.0, 3.8), (-15.0, -3.5, 3.3), (1.2, -5.8, 1.9), (4.8, -5.2, 1.8),
        (8.4, -9.8, 1.6), (6.4, -3.5, 1.3), (-2.0, 9.5, 2.7), (1.2, 6.0, 1.6),
        (3.2, 7.8, 1.4), (11.0, 8.2, 3.5), (12.6, 8.0, 1.8), (1.25, 2.2, 1.3),
    ):
        if math.hypot(x - lx, y - ly) < r:
            return False
    if near_road(x, y, 0.78):
        return False
    return True


# 1. Litna Town framing blossoms, well, cart, crates & lush edge groves
for name, x, y, sc, tint in (
    ('tree_pink',  -0.2, -16.0, 0.40, (1.04, 0.96, 1.00)),
    ('tree_round', -8.6, -16.8, 0.42, (0.95, 1.00, 0.92)),
    ('tree_round',  0.6, -12.0, 0.34, (0.96, 1.04, 0.92)),
    ('tree_pink',  -3.2, -17.4, 0.38, (1.04, 0.95, 1.00)),
    ('bush',       -2.8, -11.2, 0.34, None),
    ('bush_pink',  -5.6, -16.6, 0.36, None),
    ('bush_blue',  -0.4, -13.2, 0.34, None),
    ('crates',     -5.2, -13.3, 0.36, None),
    ('barrel',     -2.5, -13.2, 0.34, None),
    ('pot_flowers', -4.2, -12.7, 0.36, None),
    # Foreground right lush meadow hills
    ('tree_round',  4.6, -14.8, 0.44, (0.98, 1.03, 0.92)),
    ('tree_round',  6.4, -15.8, 0.40, (0.94, 1.02, 0.92)),
    ('tree_pink',   8.2, -13.8, 0.38, (1.02, 0.96, 0.98)),
    ('tree_round', 11.2, -11.4, 0.42, (0.96, 1.02, 0.92)),
    ('tree_tall',  13.2,  -9.6, 0.44, (0.88, 0.96, 0.92)),
    ('bush',        5.4, -13.0, 0.38, None),
    ('bush_pink',   7.2, -14.4, 0.36, None),
    ('bush_blue',   9.4, -12.2, 0.36, None),
):
    place_scaled(P, name, x, y, terrain_z(x, y), sc, tint, foot=0.22)
place_lp(P, 'stone_well.png', -3.3, -12.6, 0.54, scale=0.38)
place_lp(P, 'mooring_rope.png', -7.0, -13.9, 0.34, scale=0.36)

# 2. Riverside Meadow living props (Shepherd Well, Cart, Millstone, Apple Crates, Hero Oak & Flower Drifts!)
place_lp(P, 'stone_well.png', 5.8, -5.0, terrain_z(5.8, -5.0), scale=0.42)
for name, x, y, sc, tint in (
    ('cart',         3.8, -6.5, 0.40, None),
    ('millstone',    6.2, -5.6, 0.38, None),
    ('crate_apples', 4.4, -6.2, 0.36, None),
    ('barrel',       7.6, -9.2, 0.36, None),
    ('crates',       8.9, -9.2, 0.36, None),
    ('bench_s',      5.6, -3.7, 0.36, None),
    ('tree_round',   3.5, -3.4, 0.50, (1.02, 1.05, 0.90)),  # Hero Oak framing hut!
    ('tree_pink',    7.8, -6.6, 0.40, (1.04, 0.96, 0.98)),
    ('tree_round',   9.8, -7.8, 0.42, (0.96, 1.03, 0.92)),
    ('tree_tall',   10.8, -4.4, 0.44, (0.90, 0.98, 0.94)),
    ('tree_round',  -2.6, -3.0, 0.38, (0.96, 1.02, 0.94)),
    ('tree_round',  -1.6, -9.8, 0.38, (0.98, 1.04, 0.92)),
    ('bush',         2.8, -4.6, 0.38, None),
    ('bush_pink',    2.0, -8.4, 0.36, None),
    ('bush_blue',    3.4, -8.8, 0.34, None),
    ('bush_pink',    5.8, -8.8, 0.38, None),
    ('bush',         7.2, -4.2, 0.36, None),
    ('bush_blue',    9.2, -10.8, 0.36, None),
    ('rock_a',      11.4, -6.4, 0.46, (0.98, 0.96, 0.92)),
):
    place_scaled(P, name, x, y, terrain_z(x, y), sc, tint, foot=0.22)

# Vibrant pastoral flower beds across the formerly empty meadow lawn!
for k, (x0, y0, x1, y1, plan) in enumerate([
    (2.4, -7.6, 4.6, -7.4, [('warm', 14), ('white', 12)]),
    (5.2, -7.8, 7.2, -7.2, [('lav', 14), ('hyd', 12)]),
    (7.6, -5.2, 9.6, -4.6, [('warm', 14), ('cool', 12)]),
    (3.8, -2.6, 5.8, -2.4, [('white', 14), ('warm', 10)]),
    (6.2, -11.0, 8.2, -10.8, [('hyd', 14), ('white', 12)]),
    (0.6, -9.2, 2.2, -9.6, [('warm', 12), ('white', 10)]),
]):
    zm = 0.5 * (terrain_z(x0, y0) + terrain_z(x1, y1)) + 0.03
    P.stamps(pvbeds.bed([(x0, y0), (x1, y1)], 0.65, zm, plan, 810 + k, tall=0.72, grp=3100 + 30 * k))

# 3. Mist Forest — 38 layered cool-teal conifers + firewood + mossy boulders + blossoms!
CEDAR_COOL = (0.78, 0.92, 0.96)
CEDAR_DEEP = (0.68, 0.84, 0.92)
mist_pts = [
    (-0.2, 5.0, 0.44), (1.8, 4.8, 0.42), (2.8, 4.2, 0.44), (-0.4, 3.4, 0.40),
    (3.8, 3.6, 0.46), (1.2, 8.8, 0.50), (2.6, 8.8, 0.48), (4.2, 9.2, 0.52),
    (0.4, 10.6, 0.54), (2.0, 11.4, 0.56), (3.4, 11.2, 0.50), (4.8, 10.8, 0.54),
    (2.4, 13.0, 0.58), (0.2, 12.8, 0.54), (-0.2, 11.4, 0.48),
    (-4.4, 7.8, 0.48), (-5.2, 9.2, 0.52), (-4.6, 11.0, 0.54), (-5.8, 12.6, 0.56),
    (-3.8, 12.8, 0.52), (-6.2, 6.2, 0.44), (-6.8, 8.2, 0.48), (-7.2, 10.4, 0.52),
    (4.8, 7.8, 0.44), (5.8, 9.6, 0.46), (6.4, 11.6, 0.50),
    (-4.0, 5.2, 0.40), (-6.4, 3.2, 0.42), (-7.6, 5.0, 0.44), (0.8, 14.5, 0.58),
    (-8.4, 7.0, 0.46), (-8.8, 9.4, 0.50), (5.4, 5.4, 0.44), (6.2, 3.8, 0.42),
    (-3.2, 3.8, 0.42), (-5.2, 4.0, 0.44), (4.6, 6.2, 0.44), (6.8, 6.8, 0.46),
]
for idx, (x, y, sc) in enumerate(mist_pts):
    tint = CEDAR_DEEP if idx % 3 == 0 else CEDAR_COOL
    place_scaled(P, 'tree_tall', x, y, terrain_z(x, y), sc, tint, foot=0.22)
place_lp(P, 'firewood_stack.png', 0.45, 5.5, terrain_z(0.45, 5.5), scale=0.38)
place_scaled(P, 'signpost', 0.55, 6.35, terrain_z(0.55, 6.35), 0.46, None, foot=0.2)
for x, y in ((-0.4, 6.2), (2.4, 7.4), (4.0, 6.6), (-3.8, 6.6), (1.8, 9.6)):
    place_scaled(P, 'bush_blue' if int(x + y) % 2 else 'bush', x, y, terrain_z(x, y), 0.36, CEDAR_COOL, foot=0.2)

# 4. Old Mine industrial props, crates, boulders & highland pines
for name, x, y, sc, tint in (
    ('crates',    9.6, 5.8, 0.38, None),
    ('barrel',   10.1, 5.6, 0.36, None),
    ('rock_a',    8.2, 6.6, 0.50, (1.06, 0.88, 0.78)),
    ('rock_b',   12.8, 6.2, 0.52, (1.04, 0.86, 0.76)),
    ('rock_a',   13.8, 9.4, 0.58, (1.04, 0.84, 0.76)),
    ('rock_b',    8.6, 11.4, 0.58, (1.02, 0.84, 0.78)),
    ('rock_a',   11.6, 12.6, 0.62, (1.04, 0.84, 0.78)),
    ('rock_b',   14.4, 11.8, 0.56, (1.02, 0.86, 0.80)),
    ('tree_tall', 7.2, 9.2, 0.40, (0.76, 0.84, 0.80)),
    ('tree_tall', 15.0, 7.4, 0.42, (0.78, 0.84, 0.76)),
    ('tree_tall', 15.8, 10.2, 0.44, (0.74, 0.80, 0.78)),
    ('bush',      7.6, 5.6, 0.36, (0.94, 0.88, 0.72)),
    ('bush',     13.2, 5.8, 0.36, (0.92, 0.86, 0.72)),
):
    place_scaled(P, name, x, y, terrain_z(x, y), sc, tint, foot=0.22)

# 5. Ch.2 Port harbor props & coastal pines
for name, x, y, sc, tint in (
    ('crates',     -14.2, -4.6, 0.34, None),
    ('barrel',     -15.4, -4.6, 0.34, None),
    ('tree_round', -12.6, -1.0, 0.36, (0.86, 0.96, 0.98)),
    ('tree_tall',  -17.8, -1.6, 0.40, (0.80, 0.92, 0.98)),
    ('tree_round', -11.6, -3.2, 0.34, (0.88, 0.98, 0.96)),
    ('tree_tall',  -15.4,  1.2, 0.42, (0.82, 0.92, 0.98)),
    ('bush_blue',  -14.4, -4.9, 0.34, None),
    ('rock_a',     -18.8, -6.2, 0.44, (0.92, 0.95, 1.00)),
    ('rock_b',     -12.4, -5.6, 0.40, (0.92, 0.95, 1.00)),
):
    place_scaled(P, name, x, y, terrain_z(x, y), sc, tint, foot=0.22)

# 6. River & estuary boulders framing the winding water
for name, x, y, sc in (
    ('rock_a', -4.2, 1.8, 0.36), ('rock_b', -6.2, -2.4, 0.38),
    ('rock_a', -4.6, -6.4, 0.34), ('rock_b', -8.8, -10.8, 0.40),
    ('rock_a', -11.8, -12.4, 0.42), ('rock_b', -14.8, -9.8, 0.46),
):
    place_scaled(P, name, x, y, max(terrain_z(x, y), 0.05), sc, (0.92, 0.94, 0.96), foot=0.18)

# 7. Dense natural background woods filling every distant corner!
for _ in range(135):
    x = float(rs.uniform(-22.0, 22.0))
    y = float(rs.uniform(-20.0, 20.0))
    if not clear_for_tree(x, y):
        continue
    z = terrain_z(x, y)
    if z > 4.6:
        continue
    if y > 3.8 and x < 7.0:
        nm, sc, tn = 'tree_tall', float(rs.uniform(0.38, 0.50)), CEDAR_COOL
    elif x > 8.0 and y > 3.0:
        nm, sc, tn = ('rock_a' if rs.rand() < 0.4 else 'tree_tall'), float(rs.uniform(0.36, 0.46)), (0.84, 0.86, 0.80)
    elif y < -10.0:
        nm, sc, tn = ('tree_pink' if rs.rand() < 0.22 else 'tree_round'), float(rs.uniform(0.32, 0.44)), (0.96, 1.02, 0.94)
    else:
        nm, sc, tn = ('tree_round' if rs.rand() < 0.65 else 'tree_tall'), float(rs.uniform(0.32, 0.44)), (0.92, 1.00, 0.92)
    if any(math.hypot(x - it['x'], y - it['y']) < 1.25 for it in P.items):
        continue
    place_scaled(P, nm, x, y, z, sc, tn, foot=0.22)

os.makedirs(os.path.join(HERE, 'work'), exist_ok=True)
P.save(os.path.join(HERE, 'work', 'place.npz'))
print('world_map_v3 place.npz saved:', len(P.items), 'items')
