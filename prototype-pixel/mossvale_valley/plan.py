"""Mossvale Valley v2 (1280x720 true 45-deg isometric seamless world):
Real Heron Mill (SW) -> Arched Wooden Bridge & East Gardens (Center) -> Towering Twin-Arch Sluice Gate Arena (NE)."""
NAME = 'Mossvale Valley'
W, H = 1280, 720
CX, CY = 3.8, 2.2
YARD, TER, LOW = 0.0, 1.0, -.9

# Exact Heron Mill coordinates preserved 1:1!
MILL = (-2.7, -3.9, 1.9, 1.1)
WHEEL = (2.62, -1.35, .42)
PADDLES, STEPS = 12, 6
LAMPS = [
    (.75, -7.9, YARD),
    (1.25, 3.75, YARD),
    (6.9, 7.2, YARD),
    (14.9, 7.2, YARD),
    (6.9, 14.9, YARD),
    (14.9, 14.9, YARD),
]

# West bank (Heron Mill yard) & extended East bank (Canal Gardens + Sluice Gate Boss Arena)
YARD_EDGE = [
    (.3, -40), (.6, -15), (1.3, -12.4), (.7, -10.4), (1.7, -8.6),
    (1.5, -6.4), (1.9, -4.4), (1.9, 3.0), (1.6, 5.2), (2.2, 8.0),
    (1.7, 14.0), (2.0, 20.0), (2.1, 40),
]
BANK_EDGE = [
    (60, -4.0), (18, -3.0), (13.0, -2.0), (11.4, -1.5), (9.6, .1),
    (8.2, 1.8), (6.6, 3.2), (5.5, 5.4), (5.9, 8.2), (5.8, 15.0),
    (5.6, 22.0), (5.8, 40),
]

# Unobstructed cobblestone Boss Arena on the East bank facing the twin-arch Sluice Gate dam
ARENA = (6.8, 7.0, 15.2, 15.4)

# Flower beds: exact Heron Mill beds + East bank arena rim beds
BEDS = [
    ([(-2.55, -4.42), (-1.75, -4.42)], .62, YARD, [('hyd', 1.0)]),
    ([(.35, -4.42), (1.45, -4.42)], .62, YARD, [('rose', 1.0), ('lav', .8)]),
    ([(-6.5, -4.7), (-6.5, 1.5)], .85, TER, [('lav', 1.4), ('white', 1.0), ('warm', 1.8), ('rose', 1.6), ('cool', 1.2)]),
    ([(7.6, 5.9), (10.4, 5.9)], .68, YARD, [('lav', 1.2), ('white', 1.0), ('cool', 1.0)]),
    ([(11.6, 5.9), (14.4, 5.9)], .68, YARD, [('rose', 1.1), ('warm', 1.0)]),
]
