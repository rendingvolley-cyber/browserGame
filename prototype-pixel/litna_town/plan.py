"""Litna Town v2 (リトナ宿場) — TRUE 45-degree isometric multi-tiered waterfront diorama!
Combines Heron Mill / Mossvale Valley / Canal Ridge visual craft (diagonal stone walls, stairs, flower beds,
waterwheel, bobbing rowboat, heron, smoke, birds, petals, fireflies) with ZERO backside routing and spaced-out NPCs.
"""
NAME = 'Litna Town'
W, H = 1280, 720
CX, CY = 2.0, -1.6
YARD, TER, LOW = 0.0, 1.0, -0.9

# 3 true-isometric buildings — ALL S/E doors open straight onto sunlit foreground plazas!
INN = (-3.4, -0.6, 1.2, 4.2)         # 旅人の宿 (hero house w/ waterwheel on E wall facing canal!)
GUILD = (-11.6, 0.2, -7.2, 4.6)      # ギルド (perched on Upper White-Stone Terrace, z = TER!)
WORKSHOP = (8.2, 0.0, 12.6, 4.0)     # 鍛冶工房 (East Bank overlooking sunlit bridge plaza!)

# Exact spinning waterwheel flush beside Inn's E wall, dipping cleanly into the diagonal canal!
WHEEL = (1.92, 1.80, 0.42)
PADDLES, STEPS = 12, 6

# Organic diagonal canal curving smoothly between West Town and East Artisan Bank
YARD_EDGE = [
    (0.2, -40), (0.6, -15), (1.1, -11.5), (1.4, -8.5), (1.7, -5.8),
    (1.85, -2.5), (1.85, 4.6), (1.55, 8.2), (1.9, 13.0), (1.7, 40),
]
BANK_EDGE = [
    (60, -9.0), (18, -7.8), (12.5, -7.0), (9.4, -6.2), (7.6, -5.0),
    (6.2, -3.5), (6.0, 0.8), (6.4, 5.2), (6.2, 11.0), (6.0, 40),
]

# Street lamps tracing the front promenade, terrace stairs, bridge & east plaza (warm night pools!)
LAMPS = [
    (-2.8, -4.6, YARD),
    (0.8, -4.6, YARD),
    (-6.3, -2.6, TER),
    (6.8, -1.8, YARD),
    (11.8, -2.8, YARD),
]

# Rich mixed storybook flower beds with crisp ashlar stone kerbs!
BEDS = [
    ([(-3.2, -1.12), (-2.1, -1.12)], 0.62, YARD, [('hyd', 1.1)]),
    ([(-0.4, -1.12), (0.8, -1.12)], 0.62, YARD, [('rose', 1.0), ('lav', 0.9)]),
    ([(-6.6, -0.2), (-6.6, 5.0)], 0.84, TER, [('lav', 1.4), ('white', 1.0), ('warm', 1.8), ('rose', 1.6), ('cool', 1.2)]),
    ([(-10.8, -0.35), (-8.2, -0.35)], 0.66, TER, [('cool', 1.2), ('white', 1.0), ('hyd', 1.0)]),
    ([(8.4, -0.52), (10.2, -0.52)], 0.62, YARD, [('warm', 1.3), ('rose', 1.0)]),
    ([(11.4, -4.8), (13.4, -4.8)], 0.66, YARD, [('lav', 1.2), ('white', 1.0), ('rose', 1.0)]),
]
