"""Sluice Gate (水門前) - towering twin-arch stone sluice dam and wide boss arena plaza."""
NAME = 'Sluice Gate'
W, H = 640, 360
CX, CY = -0.2, 0.2
YARD, LOW = 0.0, -0.9

# Arena plaza bounds: unobstructed cobblestone fighting floor
ARENA = (-4.8, -5.0, 4.6, 4.3)

# Corner streetlamps framing the boss arena (south-east lamp tucked to outer rim for clean sightline)
LAMPS = [
    (-4.5, -4.5, YARD),
    (4.4, -4.85, YARD),
    (-4.5, 3.8, YARD),
    (4.3, 3.8, YARD),
]

# Decorative flower beds tucked strictly OUTSIDE the arena parapet and entrance path
BEDS = [
    ([(-6.2, -3.4), (-6.2, 1.4)], 0.72, YARD, [('lav', 1.2), ('white', 1.1), ('cool', 1.0)]),
    ([(-4.6, -7.2), (-2.6, -7.2)], 0.68, YARD, [('rose', 1.2), ('warm', 1.0)]),
]
