"""Riverside Meadow live compositor (morning/sunset/night + spinning waterwheel + ripples)."""
import os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.environ.get('PVKIT') or os.path.join(HERE, '..', '_kit')
sys.path[:0] = [KIT, HERE]
import pvtiny as T
import pvwater as water
from pvlivekit import Live, R2
from plan import *

ID = os.path.basename(HERE)
OUT = os.path.join(HERE, '..', 'live', ID)


def bed(K):
    K.low = K.land(K.mat('harbour'), LOW)
    K.bed(K.mat('harbour'), K.low)


K = Live(os.path.join(HERE, 'work', 'place.npz'), sys.argv[1], sys.argv[2], dict(morning='day', sunset='sunset', night='night'), OUT, bed)
B, M = K.B, K.moods
K.way = np.zeros((H, W), bool)
wet = K.mat('harbour') & (K.own < 0)

# Spinning 12-paddle waterwheel landmark!
wheel = []
for k in range(STEPS):
    im, d, x0, y0 = K.solo('wheel', ('Wheel',), '_%d_%d' % (k, STEPS), above=LOW + .04)
    q = np.s_[y0:y0 + d.shape[0], x0:x0 + d.shape[1]]
    for m in M:
        im[m][K.dep[q] > d + .2] = 0
    K.way[q] |= im[M[0]][..., 3] > 0
    wheel.append(B.frame(im, x0, y0))
B.track('loop', float(np.median(d)), f=wheel, fps=7)

S = K.surface()
S.loop(water.reflect(wet, K.low, K.still[M[0]].astype(np.float32) @ [.30, .59, .11] / 255, K.c.hit & ~wet), every=2)
print('ripples', K.ripples(wet), 'crests', K.crests(wet))
K.wash(wet, K.low)
print('glints', K.glints(wet & ~np.logical_or.reduce([K.shade[m] for m in M]) & (K.shore > 14), n=70))
K.close()

dep = np.clip((K.dep + 60) * 50, 0, 65535).astype(np.uint16)
Image.fromarray(np.dstack([dep >> 8, dep & 255, np.where(K.c.hit, 0, 255)]).astype(np.uint8)).save(os.path.join(OUT, 'depth.png'), optimize=True)
B.save(dict(id=ID, name=NAME, focus=[W // 2, H // 2], depth=dict(file='depth.png', unit='(x - y) / sqrt(2) in metres = (R * 256 + G) / 50 - 60; larger is nearer to the viewer')))
