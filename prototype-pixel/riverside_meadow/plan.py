"""Riverside Meadow (川縁の草原) — Astra v2 canonical map #2 (Lv.1-4).
West Bridge (from Litna Town) -> Solo Practice Meadow -> Spinning Waterwheel Landmark -> 3-Pack Trail -> Cedar Forest Entry.
South Shallows lets cautious players bypass combat to recover the drifted crate (漂着箱).
"""
import math

NAME = 'Riverside Meadow'
W, H = 1600, 720
CX, CY = 0.0, 0.0
YARD, LOW = 0.0, -0.85

R2 = math.sqrt(0.5)
def ms(mx, my):
    return ((mx + my) * R2, (mx - my) * R2)

def mrect(mx_c, my_c, w_x, d_y):
    cx, cy = ms(mx_c, my_c)
    return (cx - w_x / 2, cy - d_y / 2, cx + w_x / 2, cy + d_y / 2)

# Small mossy waterwheel pump-house landmark north of the meadow (wheel flush beside east wall!)
WHEEL_HOUSE = mrect(1.0, -6.2, 4.4, 3.6)
WHEEL_POS = (WHEEL_HOUSE[2] + 0.72, (WHEEL_HOUSE[1] + WHEEL_HOUSE[3]) / 2, 0.45)
PADDLES, STEPS = 12, 6

# West wooden bridge connecting from Litna Town
BRIDGE_W_M = (-23.2, -18.2, -0.2, 4.2)

# South riverbank + west tributary stream
MEADOW_POLY_M = [
    (-18.4, -24), (30, -24), (30, 10.6),
    (16.0, 9.8), (8.0, 9.0), (1.0, 8.2), (-6.0, 8.8), (-13.0, 9.4), (-18.4, 8.8),
]
WEST_APPROACH_POLY_M = [
    (-32, -24), (-23.0, -24), (-23.0, 8.6), (-32, 9.2),
]

MEADOW_POLY = [ms(mx, my) for mx, my in MEADOW_POLY_M]
WEST_APPROACH_POLY = [ms(mx, my) for mx, my in WEST_APPROACH_POLY_M]

# Sandy shallow bypass strip along the south shore (safe non-combat route to drift crate!)
SHALLOWS_M = [(-13.5, 8.2), (-6.0, 7.6), (2.5, 7.1), (10.5, 7.8)]

# Wide sunlit dirt/stone meadow trail: West Bridge -> Practice Lawn -> East Forest Arch
MAIN_TRAIL_M = [(-18.6, 2.0), (-11.0, 2.0), (-3.0, 1.8), (4.5, 2.0), (13.0, 2.1), (22.5, 2.0)]
WEST_TRAIL_M = [(-28.0, 2.0), (-22.8, 2.0)]

# Iconic spots
SPAWN_M = (-16.2, 2.2)
SOLO_SLIME_M = (-8.5, 2.2)
PACK_SLIMES_M = [(6.5, 1.6), (9.0, 3.2), (10.2, 0.8)]
DRIFT_CRATE_M = (-1.5, 7.5)
FOREST_GATE_M = (20.8, 2.0)

LAMPS_M = [
    (-17.4, -0.4),
    (-17.4, 4.4),
    (2.4, -0.8),
    (17.2, -0.3),
]
LAMPS = [(*ms(mx, my), YARD) for mx, my in LAMPS_M]
BEDS = []
