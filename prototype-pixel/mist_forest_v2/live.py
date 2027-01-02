"""Mist Forest v2 live compositor: ripples, stream glints, mist wisps, dappled pollen, fireflies & lanterns!"""
import os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.environ.get('PVKIT') or os.path.join(HERE, '..', '_kit')
sys.path[:0] = [KIT, HERE]
import pvdrawn
import pvtiny as T
import pvwater as water
from pvlivekit import Live, R2
from pvplace import KX, KY, KZ
from plan import *

ID = os.path.basename(HERE)
OUT = os.path.join(HERE, '..', 'live', ID)


def bed(K):
    K.low = K.land(K.mat('mist_stream'), WATER_Z)
    K.bed(K.mat('mist_stream'), K.low)


K = Live(os.path.join(HERE, 'work', 'place.npz'), sys.argv[1], sys.argv[2], dict(morning='day', sunset='sunset', night='night'), OUT, bed)
B, M = K.B, K.moods
K.way = np.zeros((H, W), bool)
scr = lambda x, y, z=0.0: (W / 2 + KX * ((x - CX) + (y - CY)), H / 2 + KY * ((x - CX) - (y - CY)) - KZ * z)
same = lambda a: K.each(lambda m: a)
near = lambda i: (K.items[i]['x'] - K.items[i]['y']) * R2
wet = K.mat('mist_stream') & (K.own < 0)

S = K.surface()
S.loop(water.reflect(wet, K.low, K.still[M[0]].astype(np.float32) @ [.30, .59, .11] / 255, K.c.hit & ~wet), every=2)
print('ripples', K.ripples(wet), 'crests', K.crests(wet))
K.wash(wet, K.low)
print('glints', K.glints(wet & ~np.logical_or.reduce([K.shade[m] for m in M]) & (K.shore > 8), n=85))
K.close()

# Drifting dappled forest light motes (morning/sunset)
pt = [B.frame(K.lit(T.art(r, {'a': '#e8ffe0', 'b': '#c8f0d8'}), 680, 180), whole=True) for r in (['ab'], ['a', 'b'], ['a'], ['ab', '.a'])]
for px, py, pw, ph in ((440, 180, 260, 130), (760, 160, 280, 120)):
    B.track('petals', 945, m=['morning', 'sunset'], f=pt, x=px, y=py, w=pw, h=ph, n=8, b=[px - 90, py - 30, px + pw + 80, py + ph + 220])

# Night fireflies glowing around the waterfall, cedar bridges, ferry & white-wolf stone!
glow = [B.frame(same(T.art(r, {'a': ('#b8f8c0', 155), 'b': ('#f0ffd8', 255)})), whole=True) for r in (['a'], ['.a.', 'aba', '.a.'])]
B.track('firefly', 941, m=['night', 'sunset'], f=glow, at=[[int(q) for q in scr(*p)] for p in (
    (-10.2, -4.6, 0.2), (-6.8, -2.0, 1.5), (-1.2, 0.8, 0.8), (1.4, 2.8, 0.8),
    (3.8, 4.6, 1.2), (6.4, 6.8, 1.2), (8.2, -6.2, 0.2), (5.2, -4.6, 0.5),
)])

# Lantern warm halos (stone bridge & ferry landing)
rng = np.random.RandomState(7)
o = rng.permutation(max(1, len(K.c.lights)))
big, small = T.halo(24, '#ffd080'), T.halo(16, '#ffbd63')
for k, l in enumerate(K.c.lights):
    it = K.items[l['item']]
    x, y, w, h = it['rect']
    a = K.c.lit[y:y + h, x:x + w]
    seen = np.zeros((h, w), bool)
    ys, xs = np.mgrid[it['Y0']:it['Y0'] + h, it['X0']:it['X0'] + w]
    ok = (ys >= 0) & (ys < H) & (xs >= 0) & (xs < W)
    seen[ok] = K.own[ys[ok], xs[ok]] == l['item']
    a = np.where((seen & (a[..., 3] > 0))[..., None], a, 0).astype(np.uint8)
    if a.any():
        hl = big if it['plane'] == 'V' else small
        r = hl.shape[0] // 2
        B.track('lamp', 1000, f=[B.frame(same(a), it['X0'], it['Y0'], whole=True)], halo=B.frame(same(hl), l['px'][0] - r, l['px'][1] - r, whole=True), o=round(float(o[k] / len(o)), 3), s=round(near(l['item']), 2))

K.leaves(keep=K.way)

dep = np.clip((K.dep + 60) * 50, 0, 65535).astype(np.uint16)
Image.fromarray(np.dstack([dep >> 8, dep & 255, np.where(K.c.hit, 0, 255)]).astype(np.uint8)).save(os.path.join(OUT, 'depth.png'), optimize=True)
B.save(dict(id=ID, name=NAME, focus=[W // 2, H // 2], depth=dict(file='depth.png', unit='(x - y) / sqrt(2) in metres = (R * 256 + G) / 50 - 60; larger is nearer to the viewer')))
