"""Mossvale Valley — seamless 1440x810 scrolling world combining Heron Mill, Canal & Ridge, and Sluice Gate."""
NAME = 'Mossvale Valley'
W, H = 1440, 810
CX, CY = 0.0, 0.0
YARD, TER, LOW = 0.0, 1.0, -0.9

# Helper: map screen-aligned valley coords (u=right, v=down) -> world (x, y)
uv = lambda u, v: (u + v, u - v)

# Canal runs continuously along the lower valley (v > CANAL_N(u)) from Mill all the way to Sluice Gate basin
CANAL_NORTH = [
    uv(-24, 4.5), uv(-16, 4.2), uv(-11.5, 3.8), uv(-7.5, 2.2), uv(-4.0, 2.6),
    uv(-0.5, 3.4), uv(3.2, 2.4), uv(6.8, 3.2), uv(10.5, 4.0), uv(14.5, 4.8), uv(24, 5.2),
]
CANAL_SOUTH = [
    uv(-24, 13.0), uv(-14, 12.2), uv(-8.5, 11.4), uv(-3.5, 10.6), uv(1.5, 10.8),
    uv(6.0, 11.5), uv(11.0, 12.0), uv(24, 12.6),
]

# Watermill Cottage in the West Hamlet (u ~ -9.5, v ~ -2.5)
MILL_UV = (-10.8, -4.8, -6.4, 0.2)
WHEEL_POS = uv(-6.3, 3.6) + (0.28,)

# Warm streetlamps lighting the full continuous road (kept strictly clear of the main lane v=0.2..1.6!)
LAMPS = [
    uv(-12.2, 2.4) + (YARD,),
    uv(-5.8, -0.6) + (YARD,),
    uv(-3.2, -5.0) + (TER,),
    uv(2.4, -1.0) + (YARD,),
    uv(6.4, -4.1) + (YARD,),
    uv(13.2, -4.1) + (YARD,),
    uv(6.4, 3.4) + (YARD,),
    uv(13.2, 3.4) + (YARD,),
]

# Flower beds tucked strictly outside walking paths, bridges, and the boss plaza
BEDS = [
    ([uv(-11.4, -0.4), uv(-9.6, -0.4)], 0.62, YARD, [('hyd', 1.1), ('rose', 0.9)]),
    ([uv(-3.6, -5.6), uv(-1.9, -5.6)], 0.72, TER, [('lav', 1.3), ('white', 1.1), ('cool', 1.0)]),
    ([uv(0.6, -5.6), uv(2.3, -5.6)], 0.72, TER, [('lav', 1.1), ('rose', 1.0), ('white', 1.1)]),
    ([uv(-7.6, 2.5), uv(-6.2, 2.5)], 0.58, YARD, [('rose', 1.1), ('warm', 1.0)]),
    ([uv(5.6, -3.2), uv(5.6, -1.2)], 0.60, YARD, [('lav', 1.2), ('white', 1.0)]),
]
