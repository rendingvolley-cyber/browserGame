"""Riverside Meadow v2 (川縁の草原) — Astra RIVERSIDE_MEADOW_ASTRA.md exact coordinate blueprint!
TRUE 45-degree isometric, 1440x810, 4 elevation tiers (WATER=-1.25, SHORE=-0.90, MAIN_MEADOW=0.0, UPPER_RIDGE=1.0).
"""
import math

NAME = 'Riverside Meadow'
W, H = 1440, 810
CX, CY = 0.0, 0.5

WATER_Z = -1.25
SHORE = -0.90
FORD = SHORE
MAIN_MEADOW = 0.0
UPPER_RIDGE = 1.0

STEPS = 6
SEED = 270102

BRIDGE = (-20.0, -0.5, -15.0, 2.5)
WEST_LANDING = (-15.0, -2.0, -12.0, 4.0)

# 3 distinct combat pockets
POCKET_A = (-12.5, -2.5, -6.0, 4.5)
POCKET_B = (-4.5, -5.5, 4.5, 2.0)
POCKET_C = (5.5, 3.5, 13.5, 10.5)

# Stairs & Ramp
SHORE_STAIRS = (-2.0, -7.5, 1.0, -5.5)
RIDGE_STAIRS = (5.5, 0.0, 8.5, 3.0)
RIDGE_RAMP = (-4.5, 4.0, -1.5, 7.0)
EAST_PATH = (13.5, 7.0, 19.0, 10.0)
CEDAR_GATE = (16.5, 6.8, 17.3, 10.2)

# Stepping stones crossing the shallow ford to south shore gravel bar
STEPPING_STONES = [
    (-0.50, -8.25, -0.88, 1.40, 1.00),
    (-0.25, -9.05, -0.81, 1.30, 0.95),
    ( 0.00, -9.85, -0.84, 1.35, 0.95),
    (-0.20, -10.65, -0.79, 1.25, 0.95),
    (-0.45, -11.40, -0.88, 1.40, 1.00),
]

# Broken pasture fences around Encounter B
FENCES_B = [
    (-4.4,  2.25, -1.4,  2.45),
    ( 2.0,  2.25,  4.2,  2.45),
    ( 4.75, -5.00,  4.95, -2.80),
]

# Landmarks
HERO_OAK = (0.5, 10.5, UPPER_RIDGE)
WAYSHRINE = (-3.5, 9.0, UPPER_RIDGE)
SHRINE_LANTERN = (-2.6, 8.5, UPPER_RIDGE)
SIGNPOST = (-12.8, 3.8, MAIN_MEADOW)
WILLOW = (7.5, -7.7, SHORE)
FALLEN_LOG = (-8.0, 6.0, MAIN_MEADOW)
PICNIC = (10.8, 11.5, UPPER_RIDGE)
RIDGE_FENCE = (8.5, 11.0, UPPER_RIDGE)

# Naturalistic wildflower beds (outer rims ONLY — leaving combat pockets wide open!)
BEDS = [
    ([(-11.8, 4.8), (-8.4, 5.1)], 0.65, MAIN_MEADOW, [('white', 1.2), ('warm', 0.8)]),
    ([(-5.0, -6.7), (-3.0, -7.2)], 0.55, SHORE, [('cool', 1.1), ('white', 0.7)]),
    ([(-5.0, 8.0), (-3.7, 8.2)], 0.70, UPPER_RIDGE, [('lav', 1.0), ('white', 1.3)]),
    ([(6.0, 11.3), (8.0, 12.0)], 0.85, UPPER_RIDGE, [('warm', 1.2), ('white', 0.9)]),
    ([(13.0, 5.0), (14.1, 5.8)], 0.65, UPPER_RIDGE, [('cool', 1.0), ('lav', 0.8)]),
    ([(-10.5, -4.6), (-7.2, -5.0)], 0.60, MAIN_MEADOW, [('warm', 1.1), ('white', 0.8)]),
]

SPAWN = [-14.0, 1.0, 0.0]
PORTAL_WEST = [-19.4, 1.0, 0.21]
PORTAL_EAST = [18.0, 8.5, 1.0]

FISH_JUMPS = [
    (-17.3, -2.8, WATER_Z),
    (  4.7, -10.2, WATER_Z),
]


def bridge_z(x):
    t = max(0.0, min(1.0, (x + 20.0) / 5.0))
    return 0.06 + 0.38 * math.sin(math.pi * t)


def ramp_z(y):
    return max(0.0, min(1.0, (y - 4.0) / 3.0))
