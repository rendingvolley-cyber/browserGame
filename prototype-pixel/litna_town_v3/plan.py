"""Litna Town v3 (リトナ宿場町) — Astra LITNA_TOWN_LIVING_ASTRA.md exact coordinate blueprint!
TRUE 45-degree isometric, 1440x810, 3 elevation tiers (TER=1.0, YARD=0.0, LOW=-0.9, WATER=-1.25),
8 buildings (3 main + 5 support), mill-race canal, 4 stone staircases, east bridge, pier, boat, 13 life clusters!
"""
NAME = 'Litna Town'
W, H = 1440, 810
CX, CY = 0.0, 0.5
TER, YARD, LOW, WATER_Z = 1.0, 0.0, -0.9, -1.25

# 8 Buildings — ALL strict X/Y axes, varying roof heights/colors/roles!
INN       = (-10.0, 0.0, -4.0, 5.0)    # 旅人の宿 (hero inn, grand red-brown roof, waterwheel on E wall!)
INN_ANNEX = (-15.0, 2.0, -11.0, 5.5)   # 宿の離れ (low gable facing laundry court)
HOUSE_A   = (-13.0, 7.0, -8.0, 10.5)   # 民家A (blue-slate roof, flower windows)
GUILD     = (0.0, 3.0, 5.5, 8.0)       # ギルド (white stone, deep-green/slate roof on TER=1.0!)
ARCHIVE   = (5.5, 5.0, 7.0, 8.0)       # 資料庫 (attached Guild annex on TER=1.0!)
WORKSHOP  = (10.0, 3.0, 15.0, 7.0)     # 鍛冶工房 (dark-brown roof, tall thick smoke chimney!)
SHED      = (11.0, 8.0, 14.0, 11.0)    # 資材小屋 (timber shed w/ firewood & spare wheels)
WAREHOUSE = (-14.0, -6.0, -10.0, -3.0) # 河岸倉庫 (low waterfront cargo warehouse)

# Exact spinning 12-paddle waterwheel on Inn's E wall dipping into the mill-race canal (X=-4..-1)!
WHEEL = (-3.28, 2.5, 0.35)
PADDLES, STEPS = 12, 6

# Street lamps marking real destinations (no evenly spaced highway poles!)
LAMPS = [
    (-7.8, -4.6, YARD),   # 宿前広場
    (-3.2, -5.8, YARD),   # 中央街路の入口
    (0.8, -3.8, YARD),    # ギルド階段下
    (5.6, 0.8, TER),      # 上町テラス
    (9.2, -4.8, YARD),    # 市場広場
    (15.6, -1.6, YARD),   # 橋詰め
    (5.2, -9.2, LOW),     # 河岸休憩
]

# Story-clustered mixed flower beds (never identical copies!)
BEDS = [
    ([(-9.4, -0.55), (-7.7, -0.55)], 0.62, YARD, [('rose', 1.2), ('white', 1.0), ('lav', 0.9)]),
    ([(-6.2, -0.55), (-4.4, -0.55)], 0.62, YARD, [('lav', 1.1), ('hyd', 1.0)]),
    ([(0.4, 2.45), (1.8, 2.45)], 0.62, TER, [('white', 1.2), ('cool', 1.0)]),
    ([(3.8, 2.45), (5.2, 2.45)], 0.62, TER, [('cool', 1.2), ('hyd', 1.1)]),
    ([(10.2, 2.45), (11.5, 2.45)], 0.56, YARD, [('warm', 1.3), ('rose', 0.9)]),
]
