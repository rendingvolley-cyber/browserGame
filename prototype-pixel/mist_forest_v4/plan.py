"""Mist Forest v4 — Astra MIST_FOREST_V4_EXPANSION_ASTRA.md (2560x1440 multi-screen adventure!)."""
import math

NAME = 'Mist Forest'
W, H = 2560, 1440
CX, CY = 0.0, 0.0
PXM = 32.0
KX, KY, KZ = 22.627416998, 11.313708499, 27.712812921
SEED = 270104
STEPS = 6

# Helper: screen-intuitive (a, b) = (x+y, x-y) <-> world (x, y)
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
FALL_POOL_1  =  3.85
FALL_POOL_2  =  1.35
FALL_TOP     =  6.40
MINE_LEDGE_1 =  1.16
MINE_LEDGE_2 =  1.88
MINE_GATE_Z  =  2.60

# Exact gameplay anchors (world x, y, z)
PORTAL_WEST   = [-14.5, -34.5,  0.00]   # (a=-49, b=20)
SPAWN         = [-12.0, -32.0,  0.00]   # (a=-44, b=20)
PORTAL_EAST   = [ 18.0,  30.0,  2.60]   # (a=48, b=-12)
FERRY_LANDING = [ 14.5, -25.5, -0.55]   # (a=-11, b=40)
CHEST_POS     = [-18.5,   7.5,  1.00]   # (a=-11, b=-26) hidden Z3 waterfall treasure!

# Landmark world positions
CAMP_HUT    = P3(-40.0, 14.5, FOREST_FLOOR)
CAMP_FIRE   = P3(-38.0, 19.2, FOREST_FLOOR)
FORK_SIGN   = P3(-13.5,  5.0, FOREST_FLOOR)
HOLLOW_LOG  = P3( 12.0, -4.0, CEDAR_LEDGE)
WOLF_SHRINE = P3( 30.0,  2.0, CEDAR_LEDGE)
MINE_ARCH   = P3( 46.5, -12.0, MINE_GATE_Z)
FERRY_BOAT  = P3( -7.8, 41.0, WATER_Z)

# Exact enemy world coords (preserving all 6 IDs, spaced into 4 tactical groups!)
ENEMIES = {
    'mf_wolf_1': [  5.5, -1.5, 0.44],   # G1 (Z4-A)
    'mf_wolf_2': [  7.5, -0.5, 0.44],   # G1 (Z4-A)
    'mf_wolf_3': [  1.5, 15.5, 0.44],   # G2 (Z4-B)
    'mf_wolf_4': [ 17.0, 11.0, 0.44],   # G4 (Z5)
    'mf_bee_1':  [-16.0, -2.0, 1.00],   # G3 (Z3 waterfall alcove)
    'mf_vine_1': [ 16.0, 14.0, 0.44],   # G4 (Z5 elite white-mist wolf)
}

# Winding road centerlines (in world XY via CTRL)
ROAD_WEST = CTRL([
    (-49, 20), (-44, 20), (-38, 20), (-32, 24),
    (-25, 22), (-21, 14), (-17,  8), (-12,  8),
])
ROAD_NORTH = CTRL([
    (-12,  8), (-15,  1), (-15, -7), (-17, -15), (-15, -23), (-11, -26),
])
ROAD_MAIN = CTRL([
    (-12,  8), (-9,  8), (-3,  8), ( 4,  8), ( 8,  4), ( 9, -1),
    ( 12, -4), (15, -7), (17, -13), (22, -13), (24, -6), (25, 0),
    ( 30,  2), (38,  2),
])
ROAD_FERRY = CTRL([
    (-12,  8), (-13, 15), (-17, 23), (-16, 30), (-14, 35), (-13, 39), (-11, 40),
])
ROAD_MINE = CTRL([
    (38,  2), (43,  2), (44, -5), (40, -5), (40, -12), (48, -12),
])

# Curved meandering stream centerline (a, b, full_width)
RIVER_AB = [
    (-6, -27, 5.2), (-5, -21, 3.8), (-6, -15, 2.9), (-6, -8, 2.6),
    (-5,  -1, 2.6), (-6,   8, 2.9), (-5,  16, 2.9), (-6, 24, 3.4),
    (-7,  31, 4.6), (-6,  38, 7.6), (-5,  45, 9.0), (-3, 52, 9.4),
]

# Height ramps (in (a,b) space!)
def bridge_z(a):
    t = clamp01((a + 9.0) / 6.0)
    return CEDAR_LEDGE * t + 0.12 * math.sin(math.pi * t)

def north_stair_z(b):
    # Stairs between b=-1 and b=-5 climb FOREST_FLOOR -> HIGH_CEDAR
    return HIGH_CEDAR * clamp01((-1.0 - b) / 4.0)

def ferry_stair_z(b):
    # Stairs between b=34 and b=38 drop FOREST_FLOOR -> FERRY_Z
    return FOREST_FLOOR + (FERRY_Z - FOREST_FLOOR) * clamp01((b - 34.0) / 4.0)
