"""Mist Forest v2 — Astra MIST_FOREST_ASTRA.md exact true-45° isometric blueprint (1440x810)."""
import math

NAME = 'Mist Forest'
W, H = 1440, 810
CX, CY = 0.0, 0.5

WATER_Z = -1.25
CREEK = -0.55
FOREST_FLOOR = 0.0
CEDAR_LEDGE = 0.44
HIGH_CEDAR = 1.0

SEED = 270103
STEPS = 6

SPAWN = [-1.8, -9.0, 0.0]
PORTAL_WEST = [-1.8, -11.0, 0.0]
PORTAL_EAST = [17.0, 5.5, 0.44]
FERRY_LANDING = [8.5, -6.8, -0.55]

# Exact combat.js enemy world coords!
ENEMIES = {
    'mf_wolf_1': [-0.8,  1.2, 0.00],
    'mf_wolf_2': [ 1.0,  0.6, 0.00],
    'mf_wolf_3': [ 3.6, -1.8, 0.44],
    'mf_wolf_4': [ 0.2,  3.0, 0.00],
    'mf_bee_1':  [-6.8, -2.5, 1.00],
    'mf_vine_1': [ 3.4,  4.4, 0.44],
}

# Rectangles (xmin, ymin, xmax, ymax)
SOUTH_BANK = (-16.0, -12.0, 12.0, -5.6)
MAIN_BANK = (-14.0, -4.0, 16.0, 12.0)
STREAM = (-14.0, -5.6, 14.0, -4.0)
FERRY_POOL = (7.0, -10.0, 16.0, -4.0)

POCKET_A = (-10.5, -4.0, -4.5, 1.5)
POCKET_B = (-3.8, -3.4, 2.0, 5.3)
POCKET_C = (2.0, -3.5, 8.5, 1.4)
POCKET_D = (2.0, 1.4, 9.5, 8.5)

WEST_HIGH = (-11.5, -4.0, -4.5, 2.0)
EAST_LEDGE = (2.0, -3.5, 10.5, 9.5)

WEST_RAMP = (-4.5, -1.5, -2.5, 1.5)
EAST_RAMP = (0.0, -2.8, 2.0, -0.8)
ELITE_STAIRS = (0.0, 3.5, 2.0, 5.5)

EAST_PATH = (9.5, 4.0, 18.0, 7.0)
MINE_GATE = (15.5, 3.8, 16.3, 7.2)

FERRY_STAIRS = (4.0, -8.0, 6.0, -6.0)
FERRY_BANK = (6.0, -8.5, 7.0, -5.8)
FERRY_DECK = (7.0, -7.8, 10.0, -5.8)
FERRY_BOAT = (10.8, -6.8, WATER_Z)
FERRY_LANTERN = (7.25, -7.60, CREEK)

WOOD_BRIDGE = (-3.3, -5.8, -0.3, -3.8)
WEST_FOOTBRIDGE = (-10.0, -5.8, -7.5, -3.8)
STONE_BRIDGE = (3.0, -5.8, 6.0, -3.5)
STONE_LANTERN = (5.75, -5.55, FOREST_FLOOR)

FALL_LIP = (-11.5, -4.8, HIGH_CEDAR)
FALL_BASE = (-11.5, -4.8, WATER_Z)
FALL_WIDTH = 1.45

WOLF_STONE = (7.8, 7.4, CEDAR_LEDGE)
MINE_SIGN = (13.5, 6.8, CEDAR_LEDGE)


def clamp01(t):
    return max(0.0, min(1.0, t))


def west_bridge_z(y):
    return HIGH_CEDAR * clamp01((y + 5.8) / 2.0)


def stone_bridge_z(y):
    return CEDAR_LEDGE * clamp01((y + 5.8) / 2.3)


def west_ramp_z(x):
    return HIGH_CEDAR * clamp01((-2.5 - x) / 2.0)


def east_ramp_z(x):
    return CEDAR_LEDGE * clamp01(x / 2.0)


def elite_stairs_z(x):
    return CEDAR_LEDGE * clamp01(x / 2.0)


def ferry_stairs_z(x):
    return CREEK * clamp01((x - 4.0) / 2.0)


# Subtle white-blossom & cool hydrangea/lavender trail framing the elite white-mist wolf clearing
BEDS = [
    ([(-3.5, 6.2), (1.0, 6.2)], 0.72, FOREST_FLOOR, [('white', 18), ('hyd', 14)]),
    ([(2.6, 2.0), (2.6, 7.2)], 0.65, CEDAR_LEDGE, [('white', 22), ('cool', 14)]),
    ([(7.6, 2.2), (9.2, 6.4)], 0.72, CEDAR_LEDGE, [('hyd', 16), ('white', 14)]),
    ([(-5.2, 1.8), (-4.0, 4.8)], 0.68, FOREST_FLOOR, [('cool', 14), ('lav', 12)]),
]
