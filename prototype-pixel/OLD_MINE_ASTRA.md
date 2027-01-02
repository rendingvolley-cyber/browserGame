# OLD_MINE_ASTRA.md

**MOSSVALE｜旧鉱山（荷捌き場）｜Lv.6–10**  
Art & Level Design — Astra  
Scene ID `old_mine_v2` · Blender 5.3.1 · True 45° Isometric · 1440×810

## 1. Art Direction — 鐘の眠る地下採石場

**霧杉の森を抜けた先に、文明が放棄した巨大な地下空間が現れる。**

青灰色の岩盤を赤褐色の地層が横切る。錆びた鉱車、途切れた軌道、朽ちた坑道の支保工。暗闇には今も琥珀色の保安灯が残る。最奥には、古代の鉄鐘を吊るした巨大な破損鐘架がそびえる。

第一章の終着点として、静寂と重量感を演出する。

### 1.1 エリア間の視覚的対比

| 要素 | `mist_forest_v2` の想定方向 | `old_mine_v2` |
|---|---|---|
| 主色 | 青緑・霧色 | 青灰・赤褐色 |
| 光源 | 樹冠からの拡散光 | 坑口の斜光・保安灯 |
| 垂直構造 | 杉・枝・根 | 切り立った岩盤・支保工 |
| 地面 | 苔・湿った土 | 砕石・煤・鉄板 |
| 水 | 渓流 | 静かな地下湧水 |
| 動き | 葉・霧・流水 | 粉塵・火の粉・水滴 |
| 感情 | 探索・不安 | 緊張・決戦 |

### 1.2 固定パレット

| Material | Shadow | Base | Highlight |
|---|---|---|---|
| Slate cliff | `#273447` | `#485C70` | `#8293A0` |
| Terracotta strata | `#5A3431` | `#975340` | `#CE8057` |
| Quarry floor | `#424954` | `#68717A` | `#92918A` |
| Aged timber | `#382A29` | `#76503A` | `#B48155` |
| Oxidized iron | `#28323B` | `#505C63` | `#89989C` |
| Rust | `#572F29` | `#A34F32` | `#DB8B50` |
| Seepage water | `#102936` | `#205063` | `#57969B` |
| Safety lantern | `#B85621` | `#FFAA43` | `#FFE6A0` |
| Bell rune | `#35666D` | `#65B7B4` | `#B5F1DE` |

画面面積の目安は寒色岩盤65%、土・木材・錆25%、発光部を含むアクセント10%。

### 1.3 最重要ランドマーク

1. **古代鉄鐘と破損鐘架** — 画面上部中央。第一視認対象。
2. **巨大な木造坑口** — 画面左上。採掘の歴史を示す。
3. **鉱車と積込デッキ** — 画面右側。生活の痕跡。
4. **地下湧水池** — 画面左下。冷色の余白。
5. **保安灯の列** — 入口から決戦場へ視線を誘導。

岩は層状の角柱、不規則な板岩、欠けた段差で構成する。球形の岩塊、三角面が目立つ低ポリ球、均一なランダム散布は禁止。

---

## 2. Exact Coordinate Blueprint

### 2.1 `old_mine_v2/plan.py`

既存の `combat.js:58–67` にある敵・出現・帰還座標を維持する。三体とも標高0のため、中央を広い共通戦闘床とし、高低差を外周に設ける。

```python
"""Old Mine v2 — Astra, Chapter 1 boss quarry."""

NAME = 'Old Mine'
W, H = 1440, 810
CX, CY = 0.0, 0.5

SEED = 270103
STEPS = 6

WATER_Z      = -1.65
LOWER_YARD   = -1.00
BOSS_ARENA   =  0.00
LOADING_DECK =  1.20

# Rectangles: xmin, ymin, xmax, ymax
BOUNDS = (-20.0, -15.0, 20.0, 16.0)

LOWER_FLOOR = (-15.0, -9.0, -7.0, 5.0)
POOL = (-14.5, -8.5, -9.0, -3.5)
DECK = (8.0, -3.0, 14.0, 7.0)

# Counter-clockwise, open combat floor
ARENA = [
    (-7.0, -3.0),
    (-4.0, -6.5),
    ( 4.0, -6.5),
    ( 7.0, -3.0),
    ( 7.0,  5.0),
    ( 4.0,  8.0),
    (-4.0,  8.0),
    (-7.0,  5.0),
]

ENTRY = (-3.5, -8.5, 0.7, -4.0)
ENTRY_Z = 0.03

# Stair/ramp direction = +X
LOWER_STAIRS = (-10.0, 0.0, -7.0, 3.0)
DECK_STAIRS = (5.0, 2.0, 8.0, 5.0)

# Landmarks
MINE_PORTAL = (-11.5, 7.5, LOWER_YARD)
MINE_APRON = (-14.5, 4.0, -8.5, 8.0)
BELL_CENTER = (0.0, 10.5, BOSS_ARENA)
BELL_LEFT = (-3.6, 10.5, BOSS_ARENA)
BELL_RIGHT = (3.6, 10.5, BOSS_ARENA)
BELL_BASE = (-4.5, 8.0, 4.5, 12.0)

MINECART = (11.0, 2.0, LOADING_DECK)
ORE_STACK = (12.8, 5.5, LOADING_DECK)
WINCH = (9.2, 6.1, LOADING_DECK)

# Exact combat.js coordinates
SPAWN = [-1.4, -4.5, 0.03]
PORTAL_WEST = [-1.4, -5.8, 0.03]
PORTAL_EAST = None

ENEMIES = {
    'om_iron_bud':   [-2.0,  0.8, 0.0],
    'om_soot_lamp':  [ 2.4, -1.8, 0.0],
    'om_bell_eater': [ 0.6,  1.8, 0.0],
}

LANTERNS = [
    (-3.2, -6.8, ENTRY_Z),
    ( 0.4, -6.8, ENTRY_Z),
    (-7.8, -2.0, LOWER_YARD),
    (-9.2,  4.5, LOWER_YARD),
    (-4.8,  7.0, BOSS_ARENA),
    ( 4.8,  7.0, BOSS_ARENA),
    ( 8.4, -2.5, LOADING_DECK),
    (13.2,  6.2, LOADING_DECK),
]

RIPPLES = [
    (-12.6, -6.8, WATER_Z),
    (-10.8, -4.7, WATER_Z),
    (-13.4, -4.3, WATER_Z),
]


def clamp01(t):
    return max(0.0, min(1.0, t))


def lower_ramp_z(x):
    return LOWER_YARD + clamp01((x + 10.0) / 3.0)


def deck_ramp_z(x):
    return LOADING_DECK * clamp01((x - 5.0) / 3.0)
```

階段領域は元の床面から切り抜いて置換する。入口の重複部分も `ENTRY_Z` を優先し、床の二重生成とZ-fightingを防ぐ。湧水池は `LOWER_FLOOR` から切り抜く。

### 2.2 カメラ

```python
pvkit.PIXEL[0] = True

V = View(W, H, CX, CY, 0)
sc = new_scene()
V.make(sc)
```

- Orthographic
- 方位角45°、仰角30°
- 32 px/m
- 建築・軌道・床板はワールドX/Y軸に沿わせる。
- カメラ回転、透視投影、画像の後付け傾斜は禁止。

`pvplace.py` と共通の投影式を使用する。

```python
def screen(x, y, z=0.0):
    return (
        720 + 22.627416998 * (x + y - 0.5),
        405 + 11.313708499 * (x - y + 0.5)
        - 27.712812921 * z,
    )
```

### 2.3 戦闘・遷移アンカー

| Anchor | World `[x,y,z]` | 画面足元 px |
|---|---|---|
| SPAWN | `[-1.4,-4.5,0.03]` | `(575,445)` |
| portalWest | `[-1.4,-5.8,0.03]` | `(546,460)` |
| 精鋭・鉄蕾 | `[-2.0,0.8,0.0]` | `(682,379)` |
| 煤灯 | `[2.4,-1.8,0.0]` | `(722,458)` |
| 鐘喰い | `[0.6,1.8,0.0]` | `(763,397)` |

`combat.js` の変更対象を限定する。

```javascript
old_mine: {
  id: "old_mine",
  name: "旧鉱山（荷捌き場）",
  mood: "night",
  seamless: false,
  sceneId: "old_mine_v2",
  spawn: [-1.4, -4.5, 0.03],
  portalWest: [-1.4, -5.8, 0.03],
  portalEast: null,
  // enemies は既存配列をそのまま維持
}
```

- `portalWest` の遷移先は `mist_forest`。
- 現行の「<< 地図」表示を旧鉱山では「<< 霧杉の森」に変更する。
- 遷移判定も同じ行き先に統一する。
- 出現直後の自動帰還を防ぐため、初回はポータル判定域を離れてから再進入可能にする。
- 保存ID `old_mine`、敵ID、HP、攻撃力、撃破フラグを維持する。

`sluice_gate` の既存データは他エリアのために保持する。

---

## 3. Environment Construction

### 3.1 岩盤と採石場

| 構造 | 配置 | 高さ |
|---|---|---:|
| 北側大岩壁 | `y=12～16` | 5.0～8.0m |
| 西側坑道岩壁 | `x=-19～-15` | 3.5～6.5m |
| 東側切通し | `x=14～18` | 1.5～3.0m |
| 手前の崩落縁 | `y=-13～-9` | 0.2～0.6m |
| 赤褐色鉱脈 | 岩壁の中腹 | 厚さ0.35～0.8m |

- `pvnature.land`、`lip`、`resample` を利用する。
- 岩壁は3～5段の不規則な水平地層で構成する。
- 上段ほど後退させ、採石された断面を表現する。
- 鉱脈は連続した赤褐色の帯と局所的な鉄鉱石で描く。
- 手前側の岩壁は地下断面として下方向へ伸ばす。
- 画面隅まで岩盤、崩落斜面、地下空洞の陰影で構図を完成させる。

### 3.2 木造坑口

中心 `(-11.5,7.5,-1.0)`。開口方向は `-Y`。

| 部材 | 寸法 |
|---|---|
| 開口 | 幅4.4m × 高さ3.6m |
| 主柱 | 0.42m角 |
| 上梁 | 5.4 × 0.55 × 0.48m |
| 奥行き | 4.0m |
| 支保工 | 1.4m間隔、3組 |

坑内は奥ほど暗くし、最奥にごく小さな保安灯を置く。木材の割れ、鉄帯、角釘、折れた補強材を追加する。

### 3.3 鉱車と軌道

```python
RAILS = [
    # x, y_start, y_end, z
    (-11.5,  0.0, 10.0, LOWER_YARD),
    ( 11.0, -2.0,  6.5, LOADING_DECK),
]

RAIL_GAUGE = 1.10
SLEEPER_INTERVAL = 0.55
```

- レール断面 `0.085 × 0.10m`。
- 枕木 `1.65 × 0.18 × 0.10m`。
- 鉱車 `1.75 × 2.15 × 1.35m`。
- 車輪は円柱と鉄輪の組み合わせ。片輪を欠損させる。
- 鉱車内部に暗色の板状鉱石を積む。
- 軌道の終端には曲がったレールと脱落した枕木を置く。

中央戦闘床には突出するレールを敷かない。撤去跡だけを床材に残す。

### 3.4 古代の破損鐘架

**本シーンの主役。画面内で唯一、巨大な人工物として扱う。**

| 部材 | 仕様 |
|---|---|
| 左右主柱 | `BELL_LEFT / BELL_RIGHT` |
| 柱断面 | 0.65 × 0.65m |
| 全高 | 6.8m |
| 上梁 | 幅8.2m、厚さ0.7m |
| 鐘中心 | `(0.0,10.5,3.65)` |
| 鐘底直径 | 3.4m |
| 鐘本体高さ | 3.1m |
| 吊鎖 | 2本、片側破損 |
| 亀裂 | 鐘口から胴体の約70%まで |

鐘本体は回転体メッシュで作成する。

```python
# radius, local_z
BELL_PROFILE = [
    (1.70, 0.00),
    (1.68, 0.16),
    (1.48, 0.32),
    (1.30, 0.65),
    (1.13, 1.35),
    (1.04, 2.20),
    (0.90, 2.67),
    (0.62, 2.96),
    (0.30, 3.10),
]
BELL_SEGMENTS = 32
```

- 内壁を設け、鐘口に厚みを持たせる。
- 外周は `shade_smooth`、鐘口と装飾帯はエッジを維持する。
- 亀裂は不規則な折れ線状の切り欠きで表現する。
- 下部に独自の刻印帯を配置する。
- 鐘架の背後に明度の低い岩壁を置き、輪郭を分離する。
- 鐘喰いのスプライトはBlender背景に焼き込まない。

---

## 4. Boss Arena Ergonomics

### 4.1 戦闘床

```python
ARENA_CENTER = (0.0, 0.75)
CLEAR_RADIUS = 5.0

DODGE_X = (-6.0, -1.2, 6.0, 1.2)
DODGE_Y = (-1.2, -5.2, 1.2, 6.8)
```

約14 × 14.5mの八角形戦闘床。中央直径10mを完全な無障害領域とする。

| 項目 | 必須条件 |
|---|---|
| 中央床 | `z=0.0` |
| 回避レーン | 幅2.4m以上 |
| 外周退避 | 連続する回避経路を確保 |
| 前景遮蔽物 | 0本 |
| 戦闘床の段差 | 0m |
| 中央の衝突小物 | 0個 |
| 湧水への転落 | 不可 |
| 階段 | 6段、最大段差0.20m |

### 4.2 視認性ルール

カメラ手前側は `+X / -Y`。

```python
def foreground_depth(x, y):
    return (x - y) * 0.70710678
```

- 戦闘床手前に柱、鎖、巨大鉱石、吊り荷を配置しない。
- 鐘架は全体を `y>=8.0` に収める。
- 中央床の装飾は平坦な煤、擦れ跡、細い床目地に限定する。
- 床の発光円、赤い鉱脈、同心円模様を避ける。攻撃予兆との混同を防ぐ。
- 画面投影後に主人公と敵の全身が背景から分離していることを確認する。

### 4.3 敵の役割

| Enemy | 性質 | 空間設計 |
|---|---|---|
| 精鋭・鉄蕾 | Shield、HP140 | 左側へ回り込める空間 |
| 煤灯 | Shooter、HP72 | 射線と横回避を読める床 |
| 鐘喰い | Boss、HP460 | 全周退避できる中央床 |

三体の既存配置は比較的近い。初期同時攻撃、敵同士の重なり、入口への追い込みを重点検証する。遭遇順やAIの変更は別途判断する。

---

## 5. Living Animations & Three Moods

### 5.1 照明設計

`build_scene.py` の `light(mood)` を既存キット形式で実装する。

```python
def light(mood):
    pvlive.clear_lights()

    if mood == 'morning':
        world_gradient('#718DA7', '#BBC5C8', .58)
        sun('Shaft', (-.68, -.90, 1.04),
            '#FFE0AF', 3.8, 1.5)
        sun('Bounce', (.9, -.5, .38),
            '#A8C9DB', .68, 55)
        power = 10

    elif mood == 'sunset':
        world_gradient('#685C80', '#C48364', .62)
        sun('Shaft', (.88, -.40, .42),
            '#FFAD63', 3.4, 2.0)
        sun('Bounce', (-.6, -.75, .55),
            '#A8AFDF', .60, 60)
        power = 22

    else:
        world_gradient('#24334F', '#344663', .48)
        sun('Moon', (-.55, -.80, 1.25),
            '#A6C3EF', 1.45, 2.0)
        sun('Bounce', (.8, -.6, .35),
            '#8299CE', .44, 60)
        power = 36

    for i, (x, y, z) in enumerate(LANTERNS):
        point(
            'MineLamp_%02d' % i,
            (x, y, z + 1.15),
            '#FFB454', power, .24
        )
```

| Mood | 表現 | 演出の重点 |
|---|---|---|
| `morning` | 坑口から薄い白金色の斜光 | 地層、粉塵、木材 |
| `sunset` | 赤銅色の岩壁と青紫の影 | 錆、残照、保安灯 |
| `night` | 深い藍色と琥珀色 | 鐘の亀裂、地下水、決戦 |

旧鉱山の標準ムードは `night`。

### 5.2 Liveレイヤー

`pvlivekit.Live`、`pvwater`、`pvtiny`、既存の `Bake` トラックを利用する。

| 動画 | 数量 | 周期 | 実装 |
|---|---:|---:|---|
| 保安灯の炎 | 8 | 0.8～1.4秒 | 4～6フレーム |
| 琥珀色ハロー | 8 | 1.5～2.5秒 | 輝度±8% |
| 浮遊粉塵 | 20～32 | 6～12秒 | 1～2px |
| 火の粉 | 6～10 | 2～4秒 | 上昇後に消失 |
| 水滴 | 3地点 | 2.5～6秒 | 落下と着水 |
| 湧水波紋 | 3地点 | 1.8秒 | 楕円状に拡散 |
| 鐘の刻印 | 1組 | 5.6秒 | 低輝度の明滅 |
| 鎖の微振動 | 1本 | 7秒 | 振幅1～2px |

```python
LOOKS = {
    'morning': 'day',
    'sunset': 'sunset',
    'night': 'night',
}
```

**演出制限**

- 粉塵は外周と坑口の斜光内に集中させる。
- 火の粉は灯具付近だけに発生させる。
- 湧水波紋は `K.mat('mine_seepage')` と深度でクリップする。
- 鐘の刻印は本体に固定し、床まで発光を広げない。
- 炎の動的表現はLive側で処理し、Cyclesの照明は安定させる。
- 主人公・敵・攻撃予兆の表示を最優先する。
- 夜間でも敵の輪郭と武器の動きを判別できる明度を維持する。

---

## 6. Blender Build Plan

### 6.1 ディレクトリ

```text
prototype-pixel/
├── _kit/
├── old_mine_v2/
│   ├── plan.py
│   ├── build_scene.py
│   ├── place.py
│   ├── live.py
│   ├── walk.py
│   └── work/
└── live/
    └── old_mine_v2/
        ├── depth.png
        ├── walk/
        └── ... Live出力一式
```

### 6.2 実装分担

| ファイル | 実装内容 |
|---|---|
| `plan.py` | 座標・標高・ランドマーク・固定Seed |
| `build_scene.py` | 地形、坑口、鐘架、鉱車、軌道、照明、walkcheck |
| `place.py` | 既存スプライト、灯具、瓦礫、鉱石の配置 |
| `live.py` | 水面、粉塵、炎、刻印、深度、3ムード |
| `walk.py` | 出現位置・向き・名称 |
| `combat.js` | シーン参照と帰還処理 |

`riverside_meadow_v2` の引数仕様、インポート順、`pvjobs.run`、`Live`、`B.save` を踏襲する。

新規画像が必要な場合はMuseへまとめて依頼する。既存素材と比較選定し、未納品時は仮素材で先行する。

### 6.3 マテリアル

```python
P = pal()

P['slate'] = flat(
    'mine_slate', '#485C70', vary=.065)

P['ore'] = flat(
    'mine_terracotta', '#975340', vary=.08)

P['floor'] = flat(
    'mine_floor', '#68717A', vary=.045)

P['timber'] = planks(
    'mine_timber',
    '#76503A', '#60402E', '#382A29',
    .24, 2.6)

P['iron'] = flat(
    'mine_iron', '#505C63', vary=.045)

P['rust'] = flat(
    'mine_rust', '#A34F32', vary=.09)

P['water'] = water(
    'mine_seepage',
    '#102936', '#205063', '#57969B',
    rough=.12, wave=.28, glossy=.25)
```

### 6.4 Walk metadata

```python
# walk.py
NAME = 'Old Mine'
SPAWN = (-1.4, -4.5, 0.03)
FACE = 3
NAMES = {}
```

`build_scene.py` の `--walk` 分岐に以下を登録する。

```python
from pvwalk import walkcheck

if A.live:
    pvlive.stage(GONE, CAST)

walkcheck(
    V,
    [tuple(SPAWN)],
    {
        'portal_west': tuple(PORTAL_WEST),
        'iron_bud': tuple(ENEMIES['om_iron_bud']),
        'soot_lamp': tuple(ENEMIES['om_soot_lamp']),
        'bell_eater': tuple(ENEMIES['om_bell_eater']),
        'arena_left': (-5.5, 0.0, BOSS_ARENA),
        'arena_right': (5.5, 0.0, BOSS_ARENA),
        'arena_back': (0.0, 6.5, BOSS_ARENA),
        'lower_yard': (-11.0, -1.5, LOWER_YARD),
        'loading_deck': (9.0, 0.0, LOADING_DECK),
    },
    BOUNDS,
    os.path.join(A.out, A.name + '_walk.json'),
    wet=('Water',),
    items=A.live or None,
)
sys.exit(0)
```

水面オブジェクト名は `Water` で開始する。`pvwalk` と `pvnav` の両方で歩行不可を確認する。

### 6.5 ビルドコマンド

対象の5ファイル実装後、`prototype-pixel/` を作業ディレクトリとして実行する。`blender` は5.3.1、`python` は既存キットの依存環境を使用する。

```powershell
$S = "old_mine_v2"
$D = "$S/work"
$P = "$D/place.npz"

python "$S/place.py"

blender -b --factory-startup --python "$S/build_scene.py" -- `
  --out $D --name t --live $P --walk

$env:NAV = "1"

blender -b --factory-startup --python "$S/build_scene.py" -- `
  --out $D --name t --live $P --walk

Remove-Item Env:NAV
```

3ムードを同一セッションでレンダリングする。

```powershell
$jobs = @(
  "base:morning","small:morning",
  "big:morning","shape:morning",
  "base:sunset","small:sunset",
  "big:sunset","shape:sunset",
  "base:night","small:night",
  "big:night","shape:night",
  "ref"
) -join ","

blender -b --factory-startup --python "$S/build_scene.py" -- `
  --out $D --name t --spp 18 --px `
  --live $P --jobs $jobs
```

`pixelize.py` による単体検品。

```powershell
python _kit/pixelize.py "$D/t_base_morning.npz" `
  "$D/check_morning.png" --look day --alpha --calm

python _kit/pixelize.py "$D/t_base_sunset.npz" `
  "$D/check_sunset.png" --look sunset --alpha --calm

python _kit/pixelize.py "$D/t_base_night.npz" `
  "$D/check_night.png" --look night --alpha --calm
```

Live合成と歩行マップ生成。

```powershell
python "$S/live.py" $D t

python _kit/walkmap.py $S "$D/t_nav.npz" `
  "$D/check_walk.png" "$D/t_base_morning.npz"
```

単体検品画像は中間成果物。ゲームには `live/old_mine_v2/` の合成結果を使用する。

---

## 7. Acceptance Gate

### 改善仮説

巨大な鐘架、寒暖の明度差、中央の広い無障害床を組み合わせることで、第一章ボスの存在感と攻撃予兆の読みやすさを両立できる。

### 7.1 必須技術ゲート

- [ ] Blender 5.3.1で全ジョブ完走。
- [ ] 1440×810、既存True-45°投影と一致。
- [ ] 3ムードで地形・足元・深度位置が一致。
- [ ] `SPAWN`、`portalWest`、敵3体の座標が `combat.js` と一致。
- [ ] 全walkcheck地点が到達可能。
- [ ] 上下階段を双方向に移動可能。
- [ ] 湧水、岩壁、鐘架、鉱車への侵入不可。
- [ ] 西口から `mist_forest` へ正常帰還。
- [ ] 出現直後の強制帰還なし。
- [ ] 旧セーブ読込、撃破状態、報酬処理を維持。
- [ ] 素材の利用条件、寸法、透過、足元、SHA-256を記録。
- [ ] コンソールエラー、404、欠落スプライトなし。

### 7.2 美術・戦闘ゲート

- [ ] 初見で地下鉱山と認識できる。
- [ ] 鐘架が最も強いランドマークになっている。
- [ ] 球形低ポリ岩や均一な複製感がない。
- [ ] 前景の柱による遮蔽ゼロ。
- [ ] 夜間でも主人公・敵3体・攻撃予兆が判別可能。
- [ ] 鐘喰いの予兆攻撃を左右・前後に回避可能。
- [ ] 床装飾と攻撃予兆を混同しない。
- [ ] 既存草原と並べてもピクセル密度、輪郭、素材感が連続する。

### 7.3 改善サイクル

| Pass | 検証対象 | 証跡 |
|---|---|---|
| 01 | 地形、座標、回避経路 | グレーボックス、walk画像、到達ログ |
| 02 | 地層、坑口、鐘架、3ムード | 同一構図の前後比較 |
| 03 | Live、実戦、帰還、保存互換 | 実ブラウザ動画、入力、ログ |
| 04–05 | 未達項目に限定 | 修正前後の再検証 |

重大不具合時は既知の安定版を保持する。独立レビューと人の試遊を経て正式採用を判断する。

---

**Astra最終方針**

旧鉱山の記憶に残すべき一枚は、冷たい青灰色の地下空間、琥珀色の保安灯、ひび割れた巨大な鉄鐘、その足元に立つ鐘喰い。

中央にはプレイヤーが戦える余白を残す。

**状態：設計仕様。実装・レンダリング・実ブラウザ検証・独立レビュー・人の試遊は未実施。**  
`mist_forest_v2` との対比は想定設計。リポジトリのファイル変更なし。