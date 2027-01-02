# MIST_FOREST_ASTRA.md

**MOSSVALE｜霧杉の森 v2 — Astra Level & Art Blueprint**

| 項目 | 仕様 |
|---|---|
| Scene ID | `mist_forest_v2` |
| Area ID | `mist_forest` |
| 対象 | `prototype-pixel/mist_forest_v2/` |
| 制作環境 | Blender 5.3.1 + `_kit/pixelize.py` |
| 画面 | 1440 × 810 px |
| 投影 | True 45° Isometric |
| 推奨レベル | Lv.3–7 |
| 主題 | 群れとの戦闘・高低差・白霧狼・渡し船 |
| 状態 | 実装用設計確定案・未レンダリング・未試遊 |

---

## 1. Art Direction — 木漏れ日の霧杉峡谷

**「草原を抜けた瞬間、空気の温度が下がる。」**

深い杉林に囲まれた苔の峡谷。岩棚から小滝が落ち、青緑の渓流を木橋が渡る。霧の奥には白霧狼の縄張りがあり、岸辺にはリトナへ帰れる小さな船着場がある。

### 1.1 草原との視覚的な差

| 要素 | Riverside Meadow v2 | Mist Forest v2 |
|---|---|---|
| 主色 | 黄緑・若草 | エメラルド・青緑 |
| シルエット | 丸い樹冠・開放的 | 高い杉・峡谷の縦線 |
| 地表 | 草花・牧草 | 苔・湿った岩・落葉 |
| 水 | 明るい川面 | 暗い渓流・白い飛沫 |
| 光 | 広い日照 | 局所的な木漏れ日 |
| 人工物 | 牧柵・祠 | 木橋・石橋・渡し場 |
| 感情 | 開放感 | 静けさと緊張 |

### 1.2 基準パレット

| 用途 | Shadow | Mid | Light |
|---|---|---|---|
| 杉 | `#102F35` | `#205348` | `#438568` |
| 苔 | `#235044` | `#42785A` | `#85AC68` |
| 湿岩 | `#273E46` | `#456064` | `#789086` |
| 渓流 | `#103943` | `#176064` | `#53AAA0` |
| 木材 | `#493831` | `#79563E` | `#AD8258` |
| 白霧 | `#87B6AE` | `#B6D8CD` | `#DAEDE0` |
| 灯火 | `#A55728` | `#ED9D43` | `#FFDE91` |

色は最終ピクセル出力の目標値。Blender側のマテリアルは `pixelize.py` 通過後に合わせ込む。

### 1.3 植生ルール

- `tree_tall` を主役にし、樹木全体の約75%を占める。
- `tree_round` は林縁と水辺のアクセントに限定。
- `bush`、`bush_blue`、`rock_a`、`rock_b` で森林の裾を形成。
- `reeds`、`lily` は流れの弱い船着場周辺に配置。
- 白い小花は精鋭エリアへの誘導に限定。
- 球形ICO Sphere、面分割の見える低ポリ樹冠は禁止。
- 樹木は `_kit` の既存ピクセル素材を使用する。

---

## 2. Exact Coordinate Blueprint

### 2.1 `plan.py` — 基本定義

```python
import math

NAME = 'Mist Forest'

W, H = 1440, 810
CX, CY = 0.0, 0.5

WATER_Z = -1.25
CREEK = -0.55
FOREST_FLOOR = 0.0
CEDAR_LEDGE = 0.44
HIGH_CEDAR = 1.0

SEED = 270103
STEPS = 6
```

既存 `combat.js` の蜜羽が `z=1.0` にいるため、西側に独立した `HIGH_CEDAR` を設ける。

### 2.2 投影規則

```python
KX = 22.627416998
KY = 11.313708499
KZ = 27.712812921

def project(x, y, z):
    X, Y = x - CX, y - CY
    return (
        W / 2 + KX * (X + Y),
        H / 2 + KY * (X - Y) - KZ * z,
    )
```

```python
V = View(W, H, CX, CY, 0)
```

- `+X` は画面右下。
- `+Y` は画面右上。
- `+Z` は画面上。
- 橋、階段、桟橋、主要道路はX軸またはY軸に沿わせる。
- 地形の自然な輪郭のみ `resample()` で変形する。
- カメラ回転や画像の後処理による疑似アイソメは禁止。

### 2.3 地形と戦闘区画

矩形はすべて `(xmin, ymin, xmax, ymax)`。

```python
# Main island envelopes
SOUTH_BANK = (-16.0, -12.0, 12.0, -5.6)
MAIN_BANK = (-14.0, -4.0, 16.0, 12.0)

# Stream flowing along +X
STREAM = (-14.0, -5.6, 14.0, -4.0)
FERRY_POOL = (7.0, -10.0, 16.0, -4.0)

# Combat clearings
POCKET_A = (-10.5, -4.0, -4.5, 1.5)
POCKET_B = (-3.8, -3.4, 2.0, 5.3)
POCKET_C = (2.0, -3.5, 8.5, 1.4)
POCKET_D = (2.0, 1.4, 9.5, 8.5)

# Raised terrain
WEST_HIGH = (-11.5, -4.0, -4.5, 2.0)
EAST_LEDGE = (2.0, -3.5, 10.5, 9.5)

# Connections
WEST_RAMP = (-4.5, -1.5, -2.5, 1.5)
EAST_RAMP = (0.0, -2.8, 2.0, -0.8)
ELITE_STAIRS = (0.0, 3.5, 2.0, 5.5)

# Old mine route
EAST_PATH = (9.5, 4.0, 18.0, 7.0)
MINE_GATE = (15.5, 3.8, 16.3, 7.2)
```

`FERRY_POOL` は `SOUTH_BANK` から切り欠く。上段地形と坂道の下には重複する歩行床を残さない。

### 2.4 出入口・渡し船

```python
SPAWN = [-1.8, -6.5, 0.0]

PORTAL_WEST = [-1.8, -8.5, 0.0]
PORTAL_EAST = [17.0, 5.5, 0.44]

FERRY_LANDING = [8.5, -6.8, -0.55]

FERRY_STAIRS = (4.0, -8.0, 6.0, -6.0)
FERRY_BANK = (6.0, -8.5, 7.0, -5.8)
FERRY_DECK = (7.0, -7.8, 10.0, -5.8)
FERRY_BOAT = (10.8, -6.8, WATER_Z)
FERRY_LANTERN = (7.25, -7.60, CREEK)
```

| 地点 | 接続先 |
|---|---|
| `PORTAL_WEST` | `riverside_meadow` |
| `PORTAL_EAST` | `old_mine` |
| `FERRY_LANDING` | `litna_town_v3` の渡し場 |

`SPAWN` と `PORTAL_WEST` は既存座標を維持。`portalEast` は新設する。

渡し船は `p1.pierLit === true` で双方向に開通する。

- 未復旧時は消灯したランタンと係留船を表示。
- 復旧後は琥珀色の灯火と「リトナへ渡る」を表示。
- リトナからの到着位置は `FERRY_LANDING`。
- リトナ側の既存旅人 `[-7.8, -2.0, 0.0]` と着地点を重ねない。
- 到着直後の再転送を防ぐため、渡航は明示的な操作で実行。
- 新しい永続解放フラグは追加しない。

### 2.5 橋・滝・ランドマーク

```python
WOOD_BRIDGE = (-3.3, -5.8, -0.3, -3.8)
WEST_FOOTBRIDGE = (-10.0, -5.8, -7.5, -3.8)

STONE_BRIDGE = (3.0, -5.8, 6.0, -3.5)
STONE_LANTERN = (5.75, -5.55, FOREST_FLOOR)

FALL_LIP = (-11.5, -4.8, HIGH_CEDAR)
FALL_BASE = (-11.5, -4.8, WATER_Z)
FALL_WIDTH = 1.45

HERO_CEDAR = (-7.5, 7.8, FOREST_FLOOR)
WOLF_STONE = (7.8, 7.4, CEDAR_LEDGE)
MINE_SIGN = (13.5, 6.8, CEDAR_LEDGE)
```

| 橋 | 床高 |
|---|---|
| 中央木橋 | `0.0 → 0.0` |
| 西木橋 | `0.0 → 1.0` |
| 石橋 | `0.0 → 0.44` |

```python
def clamp01(t):
    return max(0.0, min(1.0, t))

def west_bridge_z(y):
    return HIGH_CEDAR * clamp01((y + 5.8) / 2.0)

def stone_bridge_z(y):
    return CEDAR_LEDGE * clamp01((y + 5.8) / 2.3)

def west_ramp_z(x):
    return HIGH_CEDAR * clamp01((-2.5 - x) / 2.0)

def east_ramp_z(x):
    return CEDAR_LEDGE * clamp01(x / 2.0)

def ferry_stairs_z(x):
    return CREEK * clamp01((x - 4.0) / 2.0)
```

滝は西の岩棚から落差 `2.25`。岩棚を水路上流側に張り出し、落水面と滝壺を接続する。

### 2.6 敵配置 — `combat.js` 完全一致

```python
ENEMIES = {
    'mf_wolf_1': [-0.8,  1.2, 0.00],
    'mf_wolf_2': [ 1.0,  0.6, 0.00],
    'mf_wolf_3': [ 3.6, -1.8, 0.44],
    'mf_wolf_4': [ 0.2,  3.0, 0.00],
    'mf_bee_1':  [-6.8, -2.5, 1.00],
    'mf_vine_1': [ 3.4,  4.4, 0.44],
}
```

| ID | 敵 | HP | DEF | ATK | 区画 |
|---|---|---:|---:|---:|---|
| `mf_wolf_1` | 霧狼 | 59 | 6 | 12 | B |
| `mf_wolf_2` | 霧狼 | 59 | 6 | 12 | B |
| `mf_wolf_3` | 霧狼 | 59 | 6 | 12 | C |
| `mf_wolf_4` | 霧狼 | 59 | 6 | 12 | B |
| `mf_bee_1` | 蜜羽 | 52 | 4 | 13 | A |
| `mf_vine_1` | 精鋭・白霧狼 | 112 | 10 | 15 | D |

`mf_vine_1` は既存IDを維持。`kind: "shield"`、`elite: "white_wolf"` も変更しない。

---

## 3. Clear Combat Sightlines

### 3.1 戦闘導線

```text
                 北側の杉林
                       │
 蜜羽の高台 ─── 霧狼の広場 ─── 白霧狼の縄張り ── 旧鉱山
     │                 │              │
   西木橋            中央木橋         石橋
     │                 │              │
  小滝・渓流         到着地点 ─── 渡し場
                       │
                   川縁の草原
```

概念図。実配置は `plan.py` の座標を正とする。

- 中央木橋を渡ると霧狼3体との集団戦。
- 西へ回れば蜜羽の高台。
- 石橋から東の霧狼へ迂回可能。
- 白い花と苔岩が精鋭の縄張りを示す。
- 精鋭エリアの奥に旧鉱山への出口を置く。

### 3.2 杉の配置

```python
CEDAR_CLUSTERS = [
    # x, y, z, count, scatter_radius
    (-12.5,  2.8, 0.00, 7, 1.5),
    ( -9.0,  6.5, 0.00, 8, 1.8),
    ( -5.5,  9.0, 0.00, 7, 1.6),
    ( -0.5,  9.8, 0.00, 6, 1.4),
    (  5.0,  9.0, 0.44, 5, 0.5),
    ( 11.8,  9.5, 0.00, 6, 1.2),
    (-13.5, -8.5, 0.00, 4, 1.0),
    (  0.5,-10.5, 0.00, 3, 0.8),
]
```

上記は配置候補。実際の地面高、歩行領域、投影後の遮蔽判定を通過した樹木のみ採用する。

### 3.3 遮蔽禁止条件

| 対象 | 最小保護範囲 |
|---|---|
| 通常敵の初期位置 | 半径 `1.25` |
| 精鋭の初期位置 | 半径 `2.0` |
| 出現地点・ポータル | 半径 `1.5` |
| 橋の中央通路 | 幅 `1.8` |
| 主人公の画面上保護領域 | 足元から左右24 px、上64 px |
| 精鋭の画面上保護領域 | 足元から左右40 px、上80 px |

**樹幹の距離だけで遮蔽を判定しない。**

1. 歩行可能領域を `0.25` 間隔でサンプリング。
2. `project()` で画面座標へ変換。
3. 実際の樹冠アルファマスクと主人公・敵の保護領域を比較。
4. 前景側で重なる樹木は移動または除外。
5. 戦闘予告の実形状を全方向に表示し、欠けを検査。

戦闘広場内の装飾は低い苔、落葉、小石に限定する。霧と木漏れ日も攻撃予告より下の描画レイヤーに置く。

---

## 4. Living Animations & Three Moods

### 4.1 常時アニメーション

| 演出 | 数量 | 動作 |
|---|---:|---|
| 小滝 | 1 | 8フレーム・12 fps |
| 滝壺の泡 | 14 | 拡散して消失 |
| 渓流の反射 | 18 | `+X` 方向へ移動 |
| 白霧 | 5 | 18–30秒周期 |
| 木漏れ日の粒 | 24 | 低速降下・明滅 |
| 蛍 | 22 | 夜間に非同期点滅 |
| 水草 | 12群 | 1–2 px の揺れ |
| 係留船 | 1 | 4秒周期・上下1 px |
| ランタン | 2 | 非同期の弱い明滅 |

`SEED` 固定。各演出の開始位相をずらし、同期した点滅を避ける。

### 4.2 霧の配置

```python
MIST_WISPS = [
    (-10.0, -4.8, -0.65, 110, 14, 23),
    ( -5.0, -4.7, -0.55,  88, 12, 19),
    (  4.0, -4.8, -0.55, 120, 16, 27),
    ( -5.0,  7.5,  0.35, 145, 18, 30),
    (  8.0,  8.0,  0.75, 100, 14, 24),
]
```

各要素は `(x, y, z, width_px, height_px, period_sec)`。

- 最大不透明度 `0.18`。
- 戦闘区画内は最大 `0.06`。
- 横移動は最大 `24 px`。
- 輪郭は2–3段階のピクセルディザ。
- 全画面に白い半透明膜をかけない。

### 4.3 時間帯別演出

| 項目 | morning | sunset | night |
|---|---|---|---|
| `pixelize --look` | `day` | `sunset` | `night` |
| 主光 | 淡い金緑 | 琥珀 | 青紫 |
| 木漏れ日 | 3筋 | 2筋 | なし |
| 光粒 | 24 | 14 | 0 |
| 蛍 | 0 | 6 | 22 |
| 霧の最大α | 0.12 | 0.15 | 0.18 |
| 石橋灯 | 弱 | 中 | 強 |
| 渡し場灯 | `pierLit` 連動 | 同左 | 同左 |

**Morning**  
杉の隙間から金色の光。滝の白と苔の明るい緑を視線の起点にする。

**Sunset**  
樹幹の片側に橙色の縁光。谷底の青緑を残し、暖色との深度差を作る。

**Night**  
深い青緑の森。石橋と渡し場の灯火で帰路を示す。白霧狼の白い輪郭は夜間にも判別可能にする。

### 4.4 ランタン

```python
LANTERNS = [
    ('stone', STONE_LANTERN, '#FFD08A', 26, 0.20),
    ('ferry', FERRY_LANTERN, '#FFBD63', 32, 0.22),
]
```

石橋灯は背景に焼き込み可能。渡し場灯は消灯背景と点灯オーバーレイを分離し、セーブ状態に追従させる。

---

## 5. Blender Build Plan

### 5.1 ディレクトリ構成

```text
prototype-pixel/
├── _kit/
├── mist_forest_v2/
│   ├── plan.py
│   ├── build_scene.py
│   ├── place.py
│   ├── live.py
│   ├── walk.py
│   ├── make.sh
│   └── work/
│       ├── place.npz
│       └── run/
└── live/
    └── mist_forest_v2/
        └── walk/
```

### 5.2 `build_scene.py`

`riverside_meadow_v2/build_scene.py` の引数、初期化、レンダーパス構成を踏襲する。

```python
pvkit.PIXEL[0] = True

V = View(W, H, CX, CY, 0)
sc = new_scene()
```

制作順序は以下で固定する。

1. `pvnature.land()` で南岸・中央林床・東西の岩棚を形成。
2. `lip()` と `resample()` で崖縁に自然な凹凸を追加。
3. `WATER_Z` に渓流と船溜まりを作成。
4. 上流の岩棚、落水面、滝壺を接続。
5. 木橋2本、石橋1本、階段、坂道を施工。
6. 船着場、小舟、係留杭、ランタンを設置。
7. 歩行床と衝突形状を検証。
8. `place.py` の植生と装飾を合成。
9. `pvjobs` で全時間帯を出力。

### 5.3 `place.py`

| 素材 | 初期配置目標 |
|---|---:|
| `tree_tall` | 36 |
| `tree_round` | 10 |
| `bush` | 28 |
| `bush_blue` | 14 |
| `rock_a` | 22 |
| `rock_b` | 16 |
| `reeds` | 12 |
| `lily` | 6 |

数量より遮蔽検査を優先する。既存の `pvplace`、`pvdrawn`、`pvbeds` のアンカー、影、揺れ設定を継承する。

### 5.4 `live.py`

```python
ID = os.path.basename(HERE)
OUT = os.path.join(HERE, '..', 'live', ID)

LOOKS = {
    'morning': 'day',
    'sunset': 'sunset',
    'night': 'night',
}

K = Live(
    os.path.join(HERE, 'work', 'place.npz'),
    sys.argv[1],
    sys.argv[2],
    LOOKS,
    OUT,
    bed,
)
```

`bed()` は渓流用マテリアルを `WATER_Z` で取得する。`pvwater` に水面反射を、追加のライブレイヤーに滝・白霧・光粒・蛍を割り当てる。

### 5.5 `walk.py`

```python
NAME = 'Mist Forest'
SPAWN = (-1.8, -6.5, 0.0)
FACE = 3
NAMES = {}
```

`build_scene.py` の `walkcheck()` に渡す検査地点を定義する。

```python
TARGETS = {
    'west': tuple(PORTAL_WEST),
    'east': tuple(PORTAL_EAST),
    'ferry': tuple(FERRY_LANDING),
    **{k: tuple(v) for k, v in ENEMIES.items()},
}
```

### 5.6 `make.sh` — ビルド手順

各シーンスクリプト実装後、以下の手順で生成する。

```bash
#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")"

ID=mist_forest_v2
KIT="${PVKIT:-$PWD/../_kit}"
BLENDER="${BLENDER:-blender}"
PY="${PY:-python3}"
RUN="$PWD/work/run"
SPP="${SPP:-20}"

export PYTHONDONTWRITEBYTECODE=1
mkdir -p "$RUN"

blend() {
  "$BLENDER" -b --factory-startup \
    --python-exit-code 1 \
    --python build_scene.py -- \
    --out "$RUN" --name t --spp "$SPP" "$@"
}

"$PY" place.py

blend --live work/place.npz --jobs ref

for m in morning sunset night; do
  blend --live work/place.npz \
    --jobs "base:$m,small:$m,big:$m,shape:$m"
done

for m in morning sunset night; do
  look="$m"
  if [[ "$m" == morning ]]; then
    look=day
  fi

  "$PY" "$KIT/pixelize.py" \
    "$RUN/t_base_$m.npz" \
    "$RUN/t_base_$m.png" \
    --look "$look" --calm

  "$PY" "$KIT/detail.py" \
    "$RUN/t_base_$m.npz" \
    "$RUN/t_base_$m.png"
done

"$PY" live.py "$RUN" t

NAV=1 blend --walk --live work/place.npz

"$PY" "$KIT/walkmap.py" "$ID" \
  "$RUN/t_nav.npz" \
  "$RUN/walk.png" \
  "$RUN/t_base_morning.npz"
```

### 5.7 `combat.js` 接続仕様

```javascript
mist_forest: {
  id: "mist_forest",
  name: "霧杉の森（渓流道）",
  sceneId: "mist_forest_v2",
  mood: "morning",
  seamless: false,

  spawn: [-1.8, -6.5, 0.0],
  portalWest: [-1.8, -8.5, 0.0],
  portalEast: [17.0, 5.5, 0.44],
  ferryLanding: [8.5, -6.8, -0.55],

  // Existing six enemy definitions unchanged.
}
```

既存のエリア遷移処理に旧鉱山への接続と渡し船の到着分岐を追加する。旧セーブのエリアID・撃破ID・`pierLit` を保持し、旧座標が歩行不能なら安全な `SPAWN` に復帰させる。

---

## 6. Acceptance Gate

### 改善仮説

杉を外周に集中させ、中央を低彩度の苔広場にすることで、森林の密度と集団戦の視認性を両立できる。滝、石橋灯、渡し場灯の3地点が地形理解を助ける。

### 必須検査

| 検査 | 合格条件 |
|---|---|
| 解像度 | 全3時間帯が1440×810 |
| 投影 | 草原と同一の `KX/KY/KZ` |
| 敵配置 | 全6体のID・XYZ完全一致 |
| 接地 | 指定Zと歩行床の差が0.05以内 |
| 到達性 | 出現地点から全敵・両出口・渡し場へ到達可能 |
| 遮蔽 | 主人公・敵・攻撃予告の重大な欠け0件 |
| 橋 | 両方向に通過可能、転落・引っ掛かり0件 |
| 水面 | 橋・桟橋以外から進入不可 |
| 渡し船 | `pierLit` の真偽双方と往復を確認 |
| 旧鉱山 | 往復・帰還位置・再転送防止を確認 |
| 旧セーブ | 進行・撃破状態・渡し場解放を保持 |
| 素材 | 利用条件・寸法・透過・足元・ハッシュを記録 |
| 実ブラウザ | 入力記録・スクリーンショット・コンソールログ取得 |

### 改善サイクル

1. **Pass 1 — 地形**  
   白模型で高低差、橋、戦闘区画、歩行経路を検証。

2. **Pass 2 — 美術**  
   杉の密度、苔、渓流、滝、視認性を調整。

3. **Pass 3 — 生命感**  
   全時間帯の霧、光粒、蛍、灯火、戦闘中の可読性を検証。

必要時のみPass 4–5を実施。旧 `canal_ridge` は比較用の安定版として保持する。

### 正式採用に必要な証跡

- 旧版と新版の同条件比較画像。
- 朝・夕・夜の全景。
- 霧狼集団戦と精鋭戦の実ブラウザ動画。
- 渡し船の未解放・解放・往復記録。
- `walkmap` と座標検査結果。
- 独立レビュー。
- 人による試遊評価。

**現時点の判定は設計案。実装・レンダリング・独立レビュー・人の試遊はいずれも未検証。**