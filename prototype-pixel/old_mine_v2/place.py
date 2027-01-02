"""Old Mine v2 — quarry boulders, safety lanterns, timber crates, barrels & seepage rocks!"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.environ.get('PVKIT') or os.path.join(HERE, '..', '_kit'), HERE]
import numpy as np
from pvplace import Place
from plan import *

P = Place(W, H, CX, CY)

# 1. Warm amber safety lanterns guiding the player from entry toward bell & loading deck!
for lx, ly, lz in LANTERNS:
    P.prop('wall_lantern_s', lx, ly, lz + 0.96)

# 2. Storytelling mine props strictly outside the wide unobstructed octagonal boss arena!
for name, x, y, z in (
    ('crates', -13.6, 5.2, LOWER_YARD),
    ('barrel', -13.2, 3.6, LOWER_YARD),
    ('sacks',  -8.4, 5.8, LOWER_YARD),
    ('crates',  9.4, -1.8, LOADING_DECK),
    ('barrel', 12.6, -1.4, LOADING_DECK),
    ('sacks',  12.8,  5.6, LOADING_DECK),
    ('crates', 13.0,  3.8, LOADING_DECK),
    ('signpost', -3.1, -7.4, ENTRY_Z),
    ('barrel',  2.2, -5.8, BOSS_ARENA),
    # Outer slate/terracotta quarry boulders framing walls & seepage pool (ZERO foreground pillar clutter!)
    ('rock_a', -14.2, -2.6, LOWER_YARD),
    ('rock_b', -12.8, -8.8, WATER_Z),
    ('rock_a', -9.2,  -7.8, WATER_Z),
    ('rock_b', -14.6,  0.8, LOWER_YARD),
    ('rock_a', -7.8,   7.4, LOWER_YARD),
    ('rock_b', -5.8,   9.6, BOSS_ARENA),
    ('rock_a',  5.8,   9.4, BOSS_ARENA),
    ('rock_b',  7.6,   7.8, BOSS_ARENA),
    ('rock_a', 14.4,   0.8, LOADING_DECK),
    ('rock_b', 14.8,   4.2, LOADING_DECK),
    ('rock_a', 14.2,  -2.2, LOADING_DECK),
    ('rock_b',  8.4,   8.8, BOSS_ARENA),
    ('rock_a', -14.2,  9.2, LOWER_YARD),
    ('rock_b',  12.4,  8.6, LOADING_DECK),
    # Subtle dried cliffside shrubs framing far upper rim
    ('bush', -14.6, 10.2, LOWER_YARD),
    ('bush', 13.8, 8.2, LOADING_DECK),
    ('bush_blue', -8.2, 10.4, BOSS_ARENA),
):
    P.prop(name, x, y, z)

os.makedirs(os.path.join(HERE, 'work'), exist_ok=True)
P.save(os.path.join(HERE, 'work', 'place.npz'))
print('old_mine_v2 place.npz saved:', len(P.items), 'items')
