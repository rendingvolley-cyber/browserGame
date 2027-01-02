"""Mist Forest v5 — Astra MIST_FOREST_V5_ASTRA.md (2240x1260 cohesive cutaway diorama, 6 lush zones!)."""
import math

NAME = 'Mist Forest'
W, H = 2240, 1260
CX, CY = 0.0, 0.0
PXM = 32.0
KX, KY, KZ = 22.627416998, 11.313708499, 27.712812921
SEED = 270105
STEPS = 6
BOUNDS = (-44, -44, 44, 44)

def XY(a, b):
    return ((a + b) * 0.5, (a - b) * 0.5)

def P3(a, b, z=0.0):
    x, y = XY(a, b)
    return (x, y, z)

def CTRL(pts):
    return [XY(a, b) for a, b in pts]

def ab_of(x, y):
    return (x + y, x - y)

def clamp01(t):
    return max(0.0, min(1.0, t))

# Elevations
WATER_Z      = -1.25
FERRY_Z      = -0.55
FOREST_FLOOR =  0.00
CEDAR_LEDGE  =  0.44
HIGH_CEDAR   =  1.00
FALL_POOL_1  =  1.35
FALL_TOP     =  4.25
MINE_GATE_Z  =  2.24

# Cohesive single-block island silhouette (a, b)
ISLAND_AB = [
    (-44, 5), (-41, -10), (-32, -21), (-19, -29), (-6, -31),
    (9, -30), (23, -26), (36, -20), (43, -10), (45, 3),
    (41, 15), (32, 24), (20, 30), (7, 34), (-8, 35),
    (-22, 31), (-35, 24), (-43, 15),
]

# Exact gameplay anchors (world x, y, z) — MUST match combat.js!
PORTAL_WEST   = list(P3(-40.0,  12.0, FOREST_FLOOR))
SPAWN         = list(P3(-19.0,  12.0, FOREST_FLOOR))
FORK          = list(P3(-17.0,   7.0, FOREST_FLOOR))
PORTAL_EAST   = list(P3( 34.0, -11.4, MINE_GATE_Z))
FERRY_LANDING = list(P3( -7.0,  29.0, FERRY_Z))
CHEST_POS     = list(P3(-19.0, -15.0, HIGH_CEDAR))

# Landmarks
CAMP_HUT    = P3(-32.0,  3.0, FOREST_FLOOR)
CAMP_FIRE   = P3(-28.0, 10.0, FOREST_FLOOR)
FORK_SIGN   = P3(-16.0,  4.8, FOREST_FLOOR)
HOLLOW_LOG  = P3( 10.0, -7.0, CEDAR_LEDGE)
WOLF_SHRINE = P3( 26.0,  4.0, CEDAR_LEDGE)
MINE_GATE   = P3( 34.0, -13.0, MINE_GATE_Z)
FERRY_BOAT  = P3( -2.2, 31.4, WATER_Z)

# Exact 6 enemy anchors (preserving existing IDs mf_wolf_1..4, mf_vine_1, mf_bee_1!)
ENEMIES = {
    'mf_wolf_1': list(P3(  5.0,   8.0, CEDAR_LEDGE)),
    'mf_wolf_2': list(P3( 10.0,  10.0, CEDAR_LEDGE)),
    'mf_wolf_3': list(P3( 14.0, -12.0, CEDAR_LEDGE)),
    'mf_wolf_4': list(P3( 23.0,   8.0, CEDAR_LEDGE)),
    'mf_vine_1': list(P3( 29.0,   5.0, CEDAR_LEDGE)),
    'mf_bee_1':  list(P3(-22.0, -10.0, HIGH_CEDAR)),
}

# Winding road centerlines (world XY)
ROAD_WEST = CTRL([
    (-40, 12), (-35, 13), (-28, 14), (-22, 11), (-17, 7),
])
ROAD_NORTH = CTRL([
    (-17, 7), (-20, 0), (-21, -7), (-20, -12), (-19, -15),
])
ROAD_MAIN = CTRL([
    (-17, 7), (-11, 6.5), (-6, 6), (0, 6.5), (7, 7),
    (12, 9), (17, 11), (22, 8), (26, 4), (31, 3), (34, 2),
])
ROAD_FERRY = CTRL([
    (-17, 7), (-19, 13), (-20, 19), (-16, 23), (-12, 26), (-7, 29),
])
ROAD_MINE = CTRL([
    (34, 2), (34, -4), (34, -9), (34, -12),
])

# Stream centerline (a, b, half_width)
RIVER_AB = [
    (-10.0, -18.0, 3.0),
    ( -7.5, -13.0, 2.3),
    ( -5.2,  -8.0, 1.9),
    ( -5.8,  -1.0, 1.8),
    ( -6.0,   6.0, 1.8),
    ( -4.4,  13.0, 2.1),
    ( -3.2,  19.0, 2.5),
    ( -3.5,  25.0, 3.4),
    ( -4.0,  31.5, 4.6),
]

def river_info(a, b):
    """Return (dist_from_center, half_width) of stream at (a, b)."""
    best_d, best_hw = 999.0, 2.0
    for i in range(len(RIVER_AB) - 1):
        a0, b0, w0 = RIVER_AB[i]
        a1, b1, w1 = RIVER_AB[i + 1]
        dx, dy = a1 - a0, b1 - b0
        L2 = dx * dx + dy * dy + 1e-9
        t = clamp01(((a - a0) * dx + (b - b0) * dy) / L2)
        px, py = a0 + t * dx, b0 + t * dy
        d = math.hypot(a - px, b - py)
        if d < best_d:
            best_d = d
            best_hw = w0 + (w1 - w0) * t
    return best_d, best_hw

def bridge_z(a):
    t = clamp01((a + 9.0) / 6.0)
    return CEDAR_LEDGE * t + 0.14 * math.sin(math.pi * t)
