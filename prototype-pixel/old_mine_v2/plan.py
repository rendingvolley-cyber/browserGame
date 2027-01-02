"""Old Mine v2 — Astra OLD_MINE_ASTRA.md Chapter 1 boss quarry blueprint (1440x810)."""
import math

NAME = 'Old Mine'
W, H = 1440, 810
CX, CY = 0.0, 0.5

SEED = 270104
STEPS = 6

WATER_Z = -1.65
LOWER_YARD = -1.00
BOSS_ARENA = 0.00
LOADING_DECK = 1.20
ENTRY_Z = 0.03

BOUNDS = (-20.0, -15.0, 20.0, 16.0)

LOWER_FLOOR = (-15.0, -9.0, -7.0, 5.0)
POOL = (-14.5, -8.5, -9.0, -3.5)
DECK = (8.0, -3.0, 14.0, 7.0)

# Counter-clockwise open octagonal boss arena (diameter ~14m)
ARENA = [
    (-7.0, -3.0),
    (-4.0, -6.5),
    ( 4.0, -6.5),
    ( 7.0, -3.0),
    ( 7.0,  5.0),
    ( 4.0,  8.0),
    (-4.0,  8.0),
    (-7.0,  5.0),
]

ENTRY = (-3.5, -8.5, 0.7, -4.0)
LOWER_STAIRS = (-10.0, 0.0, -7.0, 3.0)
DECK_STAIRS = (5.0, 2.0, 8.0, 5.0)

# Landmarks
MINE_PORTAL = (-11.5, 7.5, LOWER_YARD)
BELL_CENTER = (0.0, 10.5, BOSS_ARENA)
BELL_LEFT = (-3.6, 10.5, BOSS_ARENA)
BELL_RIGHT = (3.6, 10.5, BOSS_ARENA)
MINECART = (11.0, 2.0, LOADING_DECK)
WINCH = (9.2, 6.1, LOADING_DECK)

# Exact combat.js coordinates (portalWest right on the outer edge of the entry slab!)
SPAWN = [-1.4, -6.6, 0.03]
PORTAL_WEST = [-1.4, -8.2, 0.03]
PORTAL_EAST = None

ENEMIES = {
    'om_iron_bud':   [-2.0,  0.8, 0.0],
    'om_soot_lamp':  [ 2.4, -1.8, 0.0],
    'om_bell_eater': [ 0.6,  1.8, 0.0],
}

LANTERNS = [
    (-3.2, -6.8, ENTRY_Z),
    ( 0.4, -6.8, ENTRY_Z),
    (-7.8, -2.0, LOWER_YARD),
    (-9.2,  4.5, LOWER_YARD),
    (-4.8,  7.0, BOSS_ARENA),
    ( 4.8,  7.0, BOSS_ARENA),
    ( 8.4, -2.5, LOADING_DECK),
    (13.2,  6.2, LOADING_DECK),
]

RAILS = [
    (-11.5,  0.0, 10.0, LOWER_YARD),
    ( 11.0, -2.0,  6.5, LOADING_DECK),
]
RAIL_GAUGE = 1.10
SLEEPER_INTERVAL = 0.55

# Rotated ancient bell profile (radius, local_z)
BELL_PROFILE = [
    (1.70, 0.00),
    (1.68, 0.16),
    (1.48, 0.32),
    (1.30, 0.65),
    (1.13, 1.35),
    (1.04, 2.20),
    (0.90, 2.67),
    (0.62, 2.96),
    (0.30, 3.10),
]


def clamp01(t):
    return max(0.0, min(1.0, t))


def lower_ramp_z(x):
    return LOWER_YARD + clamp01((x + 10.0) / 3.0)


def deck_ramp_z(x):
    return LOADING_DECK * clamp01((x - 5.0) / 3.0)
