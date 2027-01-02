"""Litna Town (リトナ宿場) — Astra v2 canonical layout (40m+ x 30m straight front-street town).
Coordinate helper: ms(mx, my) converts screen-aligned metres (+mx right, +my down) to world (x, y).
World: 1600x720 px @ 32 px/m -> 50m wide! Start viewport (960x540 = 30m) frames ONLY Inn + Towa + Wick + Hero!
"""
import math

NAME = 'Litna Town'
W, H = 1600, 720
CX, CY = 0.0, 0.0
YARD, LOW = 0.0, -0.85

R2 = math.sqrt(0.5)
def ms(mx, my):
    """Screen-aligned metres (+mx right, +my down) -> isometric world (x, y)."""
    return ((mx + my) * R2, (mx - my) * R2)

def mrect(mx_c, my_c, w_x, d_y):
    """Axis-aligned house box centered at screen metres (mx_c, my_c)."""
    cx, cy = ms(mx_c, my_c)
    return (cx - w_x / 2, cy - d_y / 2, cx + w_x / 2, cy + d_y / 2)

# Three north-edge buildings — ALL doors face S/E (towards the player & street!), ZERO backside routing!
INN = mrect(-14.5, -5.8, 5.2, 4.0)      # 旅人の宿 (west — start screen landmark)
GUILD = mrect(5.2, -6.0, 4.6, 3.8)      # ギルド (central plaza north)
WORKSHOP = mrect(13.8, -5.6, 4.8, 3.6)  # 鍛冶工房 (artisan street north)

# Landmarks & NPC/Prop canonical anchors (screen-metres -> world)
SPAWN_M = (-14.2, 2.4)
TOWA_M = (-14.0, -1.3)
WICK_M = (-12.7, 0.8)
SPARE_WICK_M = (-18.4, -0.9)
BOARD_M = (3.8, -0.8)
ISA_M = (6.3, -1.2)
NII_M = (6.2, 6.2)
ORU_M = (9.5, 8.8)
GARO_M = (13.8, -1.0)
SENA_M = (15.0, 6.0)

# East wooden bridge crossing the north-south tributary canal to Riverside Meadow (川縁の草原)
BRIDGE_M = (17.8, 22.8, -0.4, 4.2)  # (mx0, mx1, my0, my1) -> 4.6m WIDE!

# River shore boundary in screen-metres (organic south shoreline + slightly curving east tributary channel)
WEST_POLY_M = [
    (-28, -24), (17.2, -24), (17.6, -15.0), (18.2, -9.0), (17.7, -3.5), (17.9, 1.5), (18.0, 5.2), (17.4, 7.1),
    (13.0, 7.9), (11.2, 8.2), (7.6, 8.3), (2.4, 8.8),
    (-3.0, 9.2), (-9.0, 8.9), (-15.0, 9.3), (-21.0, 8.9), (-28, 9.3),
]
EAST_POLY_M = [
    (22.4, -24), (34, -24), (34, 9.0), (26.5, 8.8), (23.6, 8.0), (22.6, 6.2),
    (22.9, 1.5), (22.6, -3.5), (23.2, -9.5), (22.8, -16.0),
]

WEST_POLY = [ms(mx, my) for mx, my in WEST_POLY_M]
EAST_POLY = [ms(mx, my) for mx, my in EAST_POLY_M]

# South pier wooden jetty projecting out toward the river (flush with quay stone apron!)
PIER_M = (7.4, 11.6, 8.1, 11.9)

# Straight 4.5m-wide cobblestone street from Inn -> Guild -> Workshop -> Bridge (ZERO detours!)
MAIN_ROAD_M = [(-24.0, 2.0), (-14.0, 2.0), (-4.0, 2.0), (5.5, 2.0), (14.5, 2.0), (18.2, 2.0)]
BRIDGE_ROAD_M = [(22.4, 2.0), (26.5, 2.0), (31.0, 2.0)]
# Side paths leading cleanly all the way to each building's south-facing doorstep!
SIDE_INN_M = [(-14.6, 2.0), (-14.6, -2.5), (-15.6, -3.4)]
SIDE_GUILD_M = [(4.9, 2.0), (4.9, -2.6), (4.2, -3.5)]
SIDE_WORKSHOP_M = [(13.5, 2.0), (13.5, -2.5), (12.8, -3.4)]
# Straight flush market apron + pier walk (zero awkward diagonal overlap!)
SIDE_PIER_M = [(9.5, 2.0), (9.5, 8.2)]

# Cozy town garden beds flanking the north plaza & inn approach (well clear of main road!)
BEDS = [
    ([ms(-11.2, -1.3), ms(-8.6, -1.3)], 0.65, YARD, [('warm', 1.2), ('rose', 1.0)]),
    ([ms(-2.2, -1.3), ms(1.2, -1.3)], 0.70, YARD, [('lav', 1.2), ('white', 1.0), ('cool', 1.0)]),
    ([ms(8.2, -1.3), ms(10.8, -1.3)], 0.65, YARD, [('rose', 1.1), ('warm', 1.0)]),
]

LAMPS_M = [
    (-17.8, 0.2),
    (-9.5, 0.2),
    (2.6, 0.2),
    (9.4, 0.2),
    (16.9, -0.3),
    (16.9, 4.4),
    (23.6, -0.3),
    (23.6, 4.4),
    (9.6, 11.2),
]
LAMPS = [(*ms(mx, my), YARD) for mx, my in LAMPS_M]

# Flower beds flanking the plaza (well clear of the 4.5m main road!)
BEDS = []
