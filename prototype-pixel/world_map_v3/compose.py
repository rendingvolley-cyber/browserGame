"""World Map v3 composer — outputs crisp 1440x810 lossless WebP plates (morning/sunset/night) + map.json!"""
import json, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.environ.get('PVKIT') or os.path.join(HERE, '..', '_kit')
sys.path[:0] = [KIT, HERE]
from pvlivekit import Live
from plan import *

OUT_DIR = os.path.join(HERE, '..', 'world_map', 'v3')
os.makedirs(OUT_DIR, exist_ok=True)
R_DIR = sys.argv[1]
NAME = sys.argv[2]


def bed(K):
    K.low = K.land(K.mat('wm_sea') | K.mat('wm_river'), WATER_SEA_Z)


def add_gorge_mist(rgb, mood):
    """Soft translucent horizontal mist band across the Mist Forest ravine (never blocks nodes!)."""
    out = rgb.astype(np.float32)
    yy, xx = np.mgrid[0:H, 0:W]
    # Focused gently over the upper-center cedar ravine around (820, 250)
    cx, cy = 830.0, 250.0
    rx, ry = 210.0, 72.0
    d2 = ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2
    band = np.exp(-d2 * 1.4)
    wisp = 0.72 + 0.28 * np.sin(xx * 0.028 + yy * 0.04) * np.cos(xx * 0.015 - yy * 0.06)
    strength = {'morning': 0.26, 'sunset': 0.22, 'night': 0.16}[mood]
    col = np.array({'morning': [232, 246, 248], 'sunset': [255, 224, 210], 'night': [140, 174, 220]}[mood], np.float32)
    a = (band * wisp * strength)[..., None]
    out = out * (1.0 - a) + col[None, None, :] * a
    return np.clip(out, 0, 255).astype(np.uint8)


K = Live(os.path.join(HERE, 'work', 'place.npz'), R_DIR, NAME, dict(morning='day', sunset='sunset', night='night'), os.path.join(HERE, 'work', 'live_tmp'), bed)

for mood in ('morning', 'sunset', 'night'):
    rgb = add_gorge_mist(K.still[mood], mood)
    webp_p = os.path.join(OUT_DIR, f'{mood}.webp')
    Image.fromarray(rgb).save(webp_p, format='WEBP', lossless=True, method=4)
    print(f'Saved {webp_p}: {os.path.getsize(webp_p) // 1024} KB')

# 100% compatible with v2 map.json keys & coordinates!
meta = dict(
    width=W,
    height=H,
    areas={
        aid: dict(
            x=info['x'], y=info['y'], z=info['z'],
            anchor=[round(v, 1) for v in screen_px(info['x'], info['y'], info['z'])],
            label=list(info['label']),
        )
        for aid, info in AREAS.items()
    },
    roads={
        rn: [[round(v, 1) for v in screen_px(p[0], p[1], max(terrain_z(p[0], p[1]), 0.25) + 0.08)] for p in catmull(pts, step=0.65)]
        for rn, pts in ROADS.items()
    },
    ferry=[[round(v, 1) for v in screen_px(p[0], p[1], p[2] + 0.05)] for p in FERRY_ROUTE],
    fx=dict(
        wheel=[round(v, 1) for v in screen_px(-6.05, -12.65, 0.72)],
        chimney=[round(v, 1) for v in screen_px(-4.35, -13.65, 3.30)],
        waterfall=[round(v, 1) for v in screen_px(-2.0, 9.75, 1.75)],
        lighthouse=[round(v, 1) for v in screen_px(-17.1, -5.0, 2.75)],
        mine_lantern=[round(v, 1) for v in screen_px(10.09, 8.25, 4.92)],
        pier_lantern=[round(v, 1) for v in screen_px(-7.63, -14.13, 1.07)],
    ),
)
with open(os.path.join(OUT_DIR, 'map.json'), 'w', encoding='utf-8') as f:
    json.dump(meta, f, ensure_ascii=False, indent=2)
print('Saved world_map/v3/map.json!')
