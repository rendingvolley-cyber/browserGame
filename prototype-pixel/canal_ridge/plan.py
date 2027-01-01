"""Canal & Ridge (水路と尾根) - golden valley fork between the white-stone ridge and turquoise canal."""
NAME = 'Canal and Ridge'
W, H = 640, 360
CX, CY = -0.5, 0.5
YARD, TER, LOW = 0.0, 1.0, -0.9

# Wide winding canal sweeping right-to-lower-right
YARD_EDGE = [(0.6, -40), (0.8, -12), (1.2, -8.5), (0.9, -5.0), (1.3, -1.5), (1.1, 2.5), (1.4, 6.0), (1.2, 12), (1.5, 40)]
BANK_EDGE = [(60, -4.5), (11, -3.2), (7.6, -2.5), (6.8, -1.0), (6.2, 1.2), (5.8, 3.8), (5.8, 7.0), (5.4, 12), (5.6, 40)]
LAMPS = [(-0.2, -6.2, YARD), (-0.4, 5.5, YARD), (-5.5, -4.1, TER)]
BEDS = [
    ([(-3.2, -7.2), (-1.4, -7.2)], 0.65, YARD, [('rose', 1.2), ('warm', 1.0)]),
    ([(-6.8, -4.2), (-6.8, 2.2)], 0.85, TER, [('lav', 1.3), ('white', 1.1), ('cool', 1.0), ('hyd', 1.0)]),
]
