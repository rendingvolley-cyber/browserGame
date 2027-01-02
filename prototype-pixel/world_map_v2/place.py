"""World Map v2 — places genuine scaled _kit pixel-art trees, bushes, rocks & signposts!

Zero faceted low-poly soccer-ball trees: every tree/bush/rock is cleanly downsampled from
prototype-pixel/_kit/library/*.png so the overworld shares 100% DNA with the playable maps.
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.environ.get('PVKIT') or os.path.join(HERE, '..', '_kit'), HERE]
import numpy as np
from PIL import Image
from pvplace import Place
from plan import *

LIB_DIR = os.path.join(HERE, '..', '_kit', 'library')
LIB = json.load(open(os.path.join(LIB_DIR, 'library.json')))
CACHE = {}


def load_scaled(name, scale, tint=None):
    key = (name, round(scale, 3), tint)
    if key in CACHE:
        return CACHE[key]
    meta = LIB[name]
    im = Image.open(os.path.join(LIB_DIR, meta['file'])).convert('RGBA')
    nw = max(4, int(round(im.width * scale)))
    nh = max(4, int(round(im.height * scale)))
    # Crisp pixel-art downsample: nearest/box hybrid keeping razor-sharp alpha edges!
    arr = np.asarray(im, np.float32)
    # Premultiply RGB by alpha so transparent edge pixels don't bleed black
    a = arr[..., 3:4] / 255.0
    pm = np.concatenate([arr[..., :3] * a, a * 255.0], -1).astype(np.uint8)
    sm = np.asarray(Image.fromarray(pm, 'RGBA').resize((nw, nh), Image.Resampling.BOX), np.float32)
    sa = sm[..., 3]
    out = np.zeros((nh, nw, 4), np.uint8)
    keep = sa >= 104
    rgb = np.zeros((nh, nw, 3), np.float32)
    nz = sa > 1
    rgb[nz] = np.clip(sm[nz, :3] / (sa[nz, None] / 255.0), 0, 255)
    if tint is not None:
        rgb = np.clip(rgb * np.asarray(tint, np.float32)[None, None, :], 0, 255)
    out[keep, :3] = rgb[keep].astype(np.uint8)
    out[keep, 3] = 255
    ax = meta['anchor'][0] * scale
    ay = meta['anchor'][1] * scale
    CACHE[key] = (out, (ax, ay))
    return CACHE[key]


def place_scaled(P, name, x, y, z, scale, tint=None, sway=None, foot=0.35):
    arr, anc = load_scaled(name, scale, tint)
    return P.sprite(arr, x, y, z, anchor=anc, code='round', sway=sway, name=f'{name}_{int(scale*100)}', foot=foot)


P = Place(W, H, CX, CY)
rs = np.random.RandomState(SEED)

# Avoid placing trees right on top of buildings, roads, rivers, or open meadow center
def near_road(x, y, pad=0.9):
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
    if in_w or dnorm < 1.35:
        return False
    # Keep clear around town core, port core, meadow center, waterfall view, mine portal!
    if math.hypot(x - (-4.0), y - (-13.6)) < 3.4:
        return False
    if math.hypot(x - (-15.0), y - (-3.5)) < 3.1:
        return False
    if math.hypot(x - 1.9, y - (-5.8)) < 2.1:
        return False
    if math.hypot(x - (-2.0), y - 9.0) < 2.3:  # Keep waterfall completely unobstructed!
        return False
    if math.hypot(x - 10.6, y - 8.2) < 2.8:
        return False
    if near_road(x, y, 0.85):
        return False
    return True


# 1. Litna Town framing blossoms, oaks & warm bushes (keep waterwheel & pier 100% visible!)
for name, x, y, sc, tint in (
    ('tree_pink',  -1.1, -15.4, 0.42, (1.03, 0.96, 1.00)),
    ('tree_round', -8.6, -16.8, 0.42, (0.95, 1.00, 0.92)),
    ('tree_round', -0.4, -12.0, 0.36, (0.96, 1.04, 0.92)),
    ('tree_pink',  -3.2, -17.0, 0.38, (1.04, 0.95, 1.00)),
    ('bush',       -2.8, -11.4, 0.36, None),
    ('bush_pink',  -5.6, -15.4, 0.36, None),
    ('bush_blue',  -1.6, -15.0, 0.34, None),
    ('tree_tall',  -1.6, -18.2, 0.42, (0.92, 0.98, 0.94)),
    # Lush bottom-right cozy meadow grove so full 1440x810 frame reads rich edge-to-edge!
    ('tree_round',  4.6, -14.2, 0.44, (0.98, 1.03, 0.92)),
    ('tree_round',  6.4, -15.4, 0.40, (0.94, 1.02, 0.92)),
    ('tree_pink',   8.2, -13.6, 0.38, (1.02, 0.96, 0.98)),
    ('tree_round', 10.6, -11.2, 0.42, (0.96, 1.02, 0.92)),
    ('tree_tall',  12.4,  -9.6, 0.44, (0.88, 0.96, 0.92)),
    ('bush',        5.4, -13.0, 0.38, None),
    ('bush_pink',   7.2, -14.4, 0.36, None),
    ('bush_blue',   9.4, -12.0, 0.36, None),
    ('rock_a',     11.4,  -6.8, 0.46, (0.98, 0.96, 0.92)),
):
    place_scaled(P, name, x, y, terrain_z(x, y), sc, tint, foot=0.25)

# 2. Riverside Meadow — HERO OAK + sunlit small oak grove (center stays >55% open!)
for name, x, y, sc, tint in (
    ('tree_round', 3.8, -5.3, 0.56, (1.02, 1.05, 0.90)),  # Hero Oak!
    ('tree_round', 4.9, -6.9, 0.40, (0.98, 1.04, 0.92)),
    ('tree_round', 5.6, -6.1, 0.36, (1.04, 1.02, 0.88)),
    ('tree_pink',  4.6, -8.2, 0.36, (1.02, 0.96, 0.98)),
    ('tree_round', 6.4, -2.8, 0.42, (0.96, 1.03, 0.92)),
    ('tree_tall',  7.6, -4.4, 0.44, (0.90, 0.98, 0.94)),
    ('tree_round', -2.6, -3.2, 0.38, (0.96, 1.02, 0.94)),
    ('tree_round', -1.8, -9.8, 0.38, (0.98, 1.04, 0.92)),
    ('bush',       2.9, -4.4, 0.38, None),
    ('bush_pink',  2.0, -8.2, 0.36, None),
    ('bush_blue',  3.4, -8.6, 0.34, None),
    ('bush',       0.6, -3.4, 0.36, None),
    ('sapling',    1.4, -4.2, 0.42, None),
    ('bush',       5.4, -9.2, 0.38, None),
):
    place_scaled(P, name, x, y, terrain_z(x, y), sc, tint, foot=0.25)

# 3. Mist Forest — 30 lush cool-cedar tall conifers framing the waterfall & valley!
CEDAR_COOL = (0.78, 0.92, 0.96)
CEDAR_DEEP = (0.70, 0.86, 0.94)
mist_pts = [
    (-0.2, 5.2, 0.44), (1.8, 5.8, 0.44), (2.6, 4.6, 0.42), (-0.4, 3.6, 0.40),
    (3.6, 4.0, 0.46), (1.4, 8.8, 0.50), (2.8, 8.6, 0.48), (4.0, 9.2, 0.52),
    (0.6, 10.6, 0.54), (2.0, 11.4, 0.56), (3.4, 11.2, 0.50), (4.8, 10.8, 0.54),
    (2.4, 13.0, 0.58), (0.2, 12.8, 0.54), (-0.2, 11.4, 0.48),
    (-4.4, 7.8, 0.48), (-5.2, 9.2, 0.52), (-4.6, 11.0, 0.54), (-5.8, 12.6, 0.56),
    (-3.8, 12.8, 0.52), (-6.2, 6.2, 0.44), (-6.8, 8.2, 0.48), (-7.2, 10.4, 0.52),
    (4.8, 7.8, 0.44), (5.8, 9.6, 0.46), (6.4, 11.6, 0.50),
    (-4.0, 5.2, 0.40), (-6.4, 3.2, 0.42), (-7.6, 5.0, 0.44), (0.8, 14.5, 0.58),
]
for idx, (x, y, sc) in enumerate(mist_pts):
    tint = CEDAR_DEEP if idx % 3 == 0 else CEDAR_COOL
    place_scaled(P, 'tree_tall', x, y, terrain_z(x, y), sc, tint, foot=0.25)

# Mist forest signpost & mossy undergrowth
place_scaled(P, 'signpost', 0.55, 6.35, terrain_z(0.55, 6.35), 0.48, None, foot=0.2)
for x, y in ((-0.4, 6.0), (2.4, 7.6), (4.0, 6.6), (-3.8, 6.6), (1.8, 9.6)):
    place_scaled(P, 'bush_blue' if int(x + y) % 2 else 'bush', x, y, terrain_z(x, y), 0.36, CEDAR_COOL, foot=0.2)

# 4. Old Mine rugged rocks, scorched boulders & sparse highland pines
for name, x, y, sc, tint in (
    ('rock_a', 8.4, 7.2, 0.52, (1.06, 0.88, 0.78)),
    ('rock_b', 12.2, 7.4, 0.55, (1.04, 0.86, 0.76)),
    ('rock_a', 13.6, 9.2, 0.58, (1.04, 0.84, 0.76)),
    ('rock_b', 8.6, 11.0, 0.58, (1.02, 0.84, 0.78)),
    ('rock_a', 11.6, 12.4, 0.62, (1.04, 0.84, 0.78)),
    ('rock_b', 14.4, 11.8, 0.56, (1.02, 0.86, 0.80)),
    ('tree_tall', 7.4, 9.2, 0.40, (0.76, 0.84, 0.80)),
    ('tree_tall', 14.8, 7.6, 0.42, (0.78, 0.84, 0.76)),
    ('tree_tall', 15.8, 10.2, 0.44, (0.74, 0.80, 0.78)),
    ('bush', 7.8, 5.8, 0.36, (0.94, 0.88, 0.72)),
    ('bush', 12.6, 6.2, 0.36, (0.92, 0.86, 0.72)),
):
    place_scaled(P, name, x, y, terrain_z(x, y), sc, tint, foot=0.25)

# 5. Ch.2 Port cozy distant pines & coastal boulders
for name, x, y, sc, tint in (
    ('tree_round', -13.2, -1.0, 0.36, (0.86, 0.96, 0.98)),
    ('tree_tall',  -17.6, -1.6, 0.40, (0.80, 0.92, 0.98)),
    ('tree_round', -11.8, -3.2, 0.34, (0.88, 0.98, 0.96)),
    ('tree_tall',  -15.4, 1.2,  0.42, (0.82, 0.92, 0.98)),
    ('bush_blue',  -14.2, -4.8, 0.34, None),
    ('rock_a',     -18.8, -6.2, 0.44, (0.92, 0.95, 1.00)),
    ('rock_b',     -12.4, -5.6, 0.40, (0.92, 0.95, 1.00)),
):
    place_scaled(P, name, x, y, terrain_z(x, y), sc, tint, foot=0.25)

# 6. Natural background forest scatter filling distant corners so NO empty green hills appear!
for _ in range(110):
    x = float(rs.uniform(-22.0, 22.0))
    y = float(rs.uniform(-20.0, 20.0))
    if not clear_for_tree(x, y):
        continue
    # Only scatter outside foreground river & sea
    z = terrain_z(x, y)
    if z > 4.6:
        continue
    if y > 4.0 and x < 7.0:
        nm, sc, tn = 'tree_tall', float(rs.uniform(0.38, 0.50)), CEDAR_COOL
    elif x > 8.0 and y > 3.0:
        nm, sc, tn = ('rock_a' if rs.rand() < 0.4 else 'tree_tall'), float(rs.uniform(0.36, 0.46)), (0.84, 0.86, 0.80)
    elif y < -10.0:
        nm, sc, tn = ('tree_pink' if rs.rand() < 0.2 else 'tree_round'), float(rs.uniform(0.32, 0.44)), (0.96, 1.02, 0.94)
    else:
        nm, sc, tn = ('tree_round' if rs.rand() < 0.65 else 'tree_tall'), float(rs.uniform(0.32, 0.44)), (0.92, 1.00, 0.92)
    # Keep minimum spacing from existing sprites
    if any(math.hypot(x - it['x'], y - it['y']) < 1.35 for it in P.items):
        continue
    place_scaled(P, nm, x, y, z, sc, tn, foot=0.25)

os.makedirs(os.path.join(HERE, 'work'), exist_ok=True)
P.save(os.path.join(HERE, 'work', 'place.npz'))
print('world_map_v2 place.npz saved:', len(P.items), 'items')
