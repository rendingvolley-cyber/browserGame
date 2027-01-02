"""Litna Town v3 — Astra's 13 functional life-story clusters (zero filler trees spaced evenly!)."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.environ.get('PVKIT') or os.path.join(HERE, '..', '_kit'), HERE]
import numpy as np
from pvplace import Place
import pvbeds, pvdrawn
from PIL import Image
from plan import *

P = Place(W, H, CX, CY)
rs = np.random.RandomState(31)

LP_DIR = os.path.join(HERE, 'living_props')
def add_lp(fn, x, y, z, plane='V', code='round', sway='', foot=0.3, anchor_y=None):
    im = Image.open(os.path.join(LP_DIR, fn)).convert('RGBA')
    arr = np.asarray(im)
    h, w = arr.shape[:2]
    ay = (h - 2) if anchor_y is None else anchor_y
    return P.sprite(arr, x, y, z, anchor=(w / 2, ay), plane=plane, code=code, cls='small', sway=sway, name=fn.replace('.png', ''), foot=foot)

# 1. Mixed storybook kerb flower beds (front of Inn, Guild terrace, Workshop accents)
for k, (ln, w, z, plan) in enumerate(BEDS):
    P.stamps(pvbeds.bed(ln, w - .06, z + .07, plan, 300 + k, grp=1000 + 40 * k), slab=P.slab(ln, w, z, .30))
    P.strip(ln, w - .1, z, z + .27)

# Scatter subtle grass tufts only in outer/back lawns (clear of stone plazas & paths!)
P.stamps(pvbeds.meadow(lambda x, y: (x < -11.0 and y > 5.0) or (x > 15.0 and y > 6.0) or x > 23.0,
                       (-18, -10, 30, 14), YARD, 60, 11, grp=4000), sway='lawn')

# Street lamps
for x, y, z in LAMPS:
    P.prop('street_lamp', x, y, z)

# Architectural wall lanterns & flowerboxes across BOTH main & support buildings!
P.prop('wall_lantern_s', -8.0, INN[1], 1.65)
for x in (-8.5, -5.3):
    P.prop('flowerbox_s', x, INN[1] - .14, 2.86, order=1)
P.prop('flowerbox_e', INN[2] + .14, 1.3, 2.86, order=1)
P.prop('wall_lantern_s', 1.4, GUILD[1], TER + 1.65)
P.prop('flowerbox_s', 4.1, GUILD[1] - .14, TER + 2.84, order=1)
P.prop('wall_lantern_s', 11.2, WORKSHOP[1], 1.60)
P.prop('flowerbox_s', -10.5, HOUSE_A[1] - .14, 2.15, order=1)
P.prop('wall_lantern_s', -11.6, WAREHOUSE[1], 1.45)

# === 13 FUNCTIONAL LIFE CLUSTERS (grouped tightly 0.6-1.5m radius — ZERO empty props!) ===
# C1: 宿の朝支度 (-9, -1) — Inn hanging sign, striped awning, firewood + chopping axe!
add_lp('inn_sign_s.png', -6.8, INN[1] - 0.16, 2.25, plane='S', code='S', foot=0.0, anchor_y=14)
add_lp('awning_s.png', -8.8, INN[1] - 0.25, 2.05, plane='S', code='S', foot=0.0, anchor_y=20)
add_lp('firewood_stack.png', -9.4, -0.75, YARD, foot=0.45)
P.prop('barrel', -10.1, -1.3, YARD)
P.prop('pot_flowers', -6.3, -1.1, YARD)

# C2: 洗濯場 (-12, 0.8) — fluttering laundry line + soapy washtub, washboard & folded linens!
add_lp('laundry_line.png', -12.6, 0.6, YARD, sway='plant', foot=0.35)
add_lp('wash_set.png', -12.2, 1.5, YARD, foot=0.40)
P.prop('pot_green', -11.2, 1.6, YARD)

# C3: 水車脇 (-4.8, 5.8) — grain grinding!
P.prop('millstone', -4.8, 6.2, YARD)
P.prop('sacks', -5.5, 5.6, YARD)
P.prop('barrel', -4.5, 7.0, YARD)

# C4: 朝食テラス (-11, -1.8)
P.prop('parasol_table', -10.8, -1.6, YARD)
P.prop('bench_s', -11.2, -2.5, YARD)
P.prop('pot_flowers', -9.8, -2.4, YARD)

# C5: ギルド受付 (0.4, 1.5, TER) — roofed timber guild noticeboard + red wax seal!
add_lp('guild_noticeboard.png', 0.4, 1.8, TER, foot=0.40)
P.prop('bench_e', 0.4, 0.6, TER)
P.prop('crates', 0.3, 2.4, TER)
P.prop('pot_green', 5.2, 2.4, TER)

# C6: 上町の花壇 (5.7, 2.5, TER)
P.prop('pot_flowers', 6.1, 3.2, TER)
P.prop('bush_blue', 6.0, 2.1, TER)

# C7: 市場 L字露店クラスター (8.0, -4.0) — striped market stall + bread/bottle extension table!
P.prop('stall', 7.8, -3.6, YARD)
add_lp('market_extension.png', 9.2, -3.5, YARD, foot=0.45)
P.prop('crate_apples', 6.6, -4.2, YARD)
P.prop('sacks', 8.9, -4.6, YARD)

# C8: 市場の共同井戸 (11.2, -5.0) — iconic mossy cobblestone town well!
add_lp('stone_well.png', 11.4, -4.8, YARD, foot=0.65)
P.prop('pot_flowers', 12.6, -4.7, YARD)
P.prop('crates', 10.2, -5.8, YARD)

# C9: 工房炉端 (10.5, 2.3) — glowing stone open forge + bellows + anvil w/ hot iron!
add_lp('smith_forge.png', 10.8, 2.4, YARD, foot=0.55)
add_lp('smith_anvil.png', 12.0, 1.9, YARD, foot=0.35)
P.prop('barrel', 9.8, 2.5, YARD)
P.prop('sacks', 10.6, 1.6, YARD)

# C10: 工房の荷置き (15.7, 3.5)
P.prop('cart', 15.8, 3.8, YARD)
P.prop('crates', 15.4, 5.2, YARD)
P.prop('barrel', 15.4, 6.2, YARD)

# C11: 荷揚げ場 (3.0, -11.0, LOW) — coiled rope, fishing net, buoys & fresh cargo!
P.prop('bollard', 3.4, -12.4, LOW)
P.prop('bollard', -1.4, -12.4, LOW)
add_lp('mooring_rope.png', 1.4, -12.1, LOW, foot=0.30)
P.prop('crates', 2.8, -10.8, LOW)
P.prop('sacks', 2.0, -10.9, LOW)
P.prop('barrel', 3.4, -11.2, LOW)

# C12: 河岸の休憩 (5.0, -9.3, LOW)
P.prop('bench_s', 4.6, -8.8, LOW)
P.prop('pot_flowers', 3.6, -8.8, LOW)

# C13: 橋詰め (16.0, -1.5) — twin glowing timber bridge lanterns!
P.prop('signpost', 16.0, -1.6, YARD)
bl1 = add_lp('bridge_lantern.png', 16.8, -0.8, YARD, foot=0.25)
bl2 = add_lp('bridge_lantern.png', 16.8, 2.8, YARD, foot=0.25)
P.prop('bush', 15.6, -3.6, YARD)
P.prop('signpost', -5.4, -4.8, YARD)

# Outer framing tree clusters (rich forest backdrop along north & west edges — ZERO floating void!)
for name, x, y, z in (
    ('tree_pink', -15.6, 4.4, YARD),     # signature sakura framing Inn annex!
    ('tree_round', -16.8, 7.6, YARD),
    ('tree_tall', -14.2, 10.8, YARD),
    ('tree_round', -7.2, 11.2, YARD),
    ('tree_tall', -19.2, 2.2, YARD),
    ('tree_round', -20.5, -2.5, YARD),
    ('tree_tall', -17.5, -5.8, YARD),
    ('tree_round', -10.5, 13.8, YARD),
    ('tree_tall', -5.8, 14.5, YARD),
    ('tree_round', 1.8, 12.2, YARD),
    ('tree_tall', 5.2, 13.4, YARD),
    ('tree_round', 9.2, 13.8, YARD),
    ('tree_pink', 13.8, 14.6, YARD),
    ('bush_pink', -16.0, 2.2, YARD),
    ('bush', -15.2, -2.0, YARD),
    ('bush', -17.8, 0.2, YARD),
    ('tree_round', 15.8, 8.8, YARD),
    ('tree_tall', 16.2, 11.4, YARD),
    ('tree_round', 8.4, 10.2, YARD),
    ('bush_blue', 9.2, 8.4, YARD),
    ('tree_pink', 24.4, 5.2, YARD),
    ('tree_round', 25.8, -2.6, YARD),
    ('tree_tall', 27.6, 3.8, YARD),
    ('tree_round', 24.8, 9.2, YARD),
    ('sapling', -3.6, 10.8, YARD),
    ('bush', 23.4, -4.0, YARD),
):
    P.prop(name, x, y, z)

# Waterfront reeds, rocks, blooming lily pads & wading Heron!
for name, x, y, z in (('rock_a', -11.4, -10.8, WATER_Z), ('rock_b', 6.8, -10.6, WATER_Z), ('rock_a', 17.8, -8.6, WATER_Z)):
    P.prop(name, x, y, z)

for x, y, w, h in (
    (-14.0, -11.0, 18, 30), (-5.2, -11.2, 20, 34), (5.8, -10.8, 18, 30),
    (13.2, -11.0, 20, 34), (18.2, -6.2, 16, 28), (18.6, 4.8, 18, 32),
):
    P.sprite(pvdrawn.reeds(w, h, rs), x, y, WATER_Z, anchor=(w / 2, h - 2), code='V', sway='plant', name='reeds')

for i, (x, y, r) in enumerate((
    (-9.0, -12.4, 5), (-4.0, -13.2, 6), (6.5, -12.8, 5), (12.0, -13.6, 6), (19.6, -4.2, 5), (19.4, 6.2, 5),
)):
    a = pvdrawn.lily(r, rs, bloom=i % 2 == 0)
    P.sprite(a, x, y, WATER_Z + .01, anchor=(a.shape[1] / 2, a.shape[0] / 2), plane='G', code='G', cls='stamp', cast=False, name='lily')

P.sprite(pvdrawn.heron()[0], 8.2, -11.4, WATER_Z, anchor=pvdrawn.HERON, code='round', name='heron', foot=.3)['mv'] = 'heron'

os.makedirs(os.path.join(HERE, 'work'), exist_ok=True)
P.save(os.path.join(HERE, 'work', 'place.npz'))
print('litna_town_v3 place.npz saved:', len(P.items), 'items')
