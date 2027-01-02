# WORLD_MAP_DESIGN_ASTRA.md

**MOSSVALE｜ワールドマップ正式デザイン仕様 v1.0**  
Art & Game Design：Astra  
対象：Chapter 1「渡し場に灯る朝」／Lv.1〜10  
実装先：`prototype-pixel/index.html` → `#world-map`  
ステータス：設計確定案・素材制作前・品質未検証

---

## 0. デザインコンセプト

### 「旅人が手帳に描き足していく、小さな世界」

リトナ宿場町を出た瞬間、視界が広がり、これまで歩いていた町が一枚の美しい絵地図の中に現れる。

水車の回る町、陽光を浴びた草原、霧に沈む杉林、山肌に開いた鉱山。そして、まだ渡れない対岸の河港。

プレイヤーが地図を開くたびに、次に訪れたい場所を見つけられる画面を目指す。

| 項目 | 採用方針 |
|---|---|
| 移動体験 | エリア境界から全体地図へ自動遷移 |
| 美術 | 水彩絵本 × ピクセルアート × 羊皮紙 |
| 地形表現 | 斜め俯瞰の立体的なミニチュア世界 |
| キャラクター | 現在地に既存のちび主人公を表示 |
| 進行表現 | 探索・復興によって地図の景色が変化 |
| 操作 | 隣接エリア選択・決定・移動 |
| 将来拡張 | 第2章以降も同じ地理構造を維持 |

**最重要方針：地図そのものを、プレイヤーへの探索報酬にする。**

### 改善仮説と成功条件

- 地形とランドマークの描き分けによって、文字を読まずに目的地を識別できる。
- 隣接経路の強調によって、初見でも移動可能な場所が分かる。
- 渡し船の復旧が地図上にも反映され、町を復興させた実感が生まれる。
- 初見試遊者5名中4名以上が、説明なしで10秒以内に最初の移動を完了できる。

---

# 1. Art Direction & Rendering Architecture

## 1.1 ビジュアル方針

画面全体を一枚の冒険絵図として仕上げる。

- 温かい生成りの羊皮紙。
- 草原の柔らかな黄緑。
- 光を含んだ青緑の河川。
- 奥行きのある青杉色の森。
- 鉱山の赤褐色の岩肌。
- 手描きの細い輪郭線。
- ドット単位で整理された建物と樹木。
- 紙の端に植物模様と小さな方位磁針。

地形には水彩の柔らかさを残し、建物とランドマークにはゲーム本編と共通するピクセルの輪郭を与える。

リトナ宿場町の三段構造、水車、桟橋、階段、花壇は縮小後も識別できるようにする。

### 美術比率

| 要素 | 比率 |
|---|---:|
| 地形・自然の描き込み | 55% |
| ミニチュア建築・ランドマーク | 25% |
| 羊皮紙・装飾 | 10% |
| 操作UI・状態表示 | 10% |

地形を主役に据え、UIの面積を抑える。

## 1.2 カラーパレット

以下を制作基準色とする。`litna_town_v3` の実画像との色合わせは素材検品時に実施する。

| Token | HEX | 用途 |
|---|---|---|
| `--wm-paper` | `#F1E3BD` | 羊皮紙 |
| `--wm-paper-light` | `#FFF3D5` | 情報欄・ラベル |
| `--wm-paper-shadow` | `#B99B69` | 紙の縁・陰影 |
| `--wm-ink` | `#382F29` | 本文・地名 |
| `--wm-ink-soft` | `#68533D` | 補足・輪郭 |
| `--wm-grass` | `#A9C875` | 草原 |
| `--wm-grass-light` | `#D9DF89` | 陽光・花畑 |
| `--wm-moss` | `#71965D` | 苔・低木 |
| `--wm-cedar` | `#356557` | 杉林 |
| `--wm-mist` | `#B7D4CA` | 森の霧 |
| `--wm-water` | `#65ADB0` | 河川 |
| `--wm-water-deep` | `#397B87` | 深い水域 |
| `--wm-water-light` | `#BCE6D5` | 水面反射 |
| `--wm-roof` | `#BC6849` | 町の屋根 |
| `--wm-rock` | `#947866` | 岩山 |
| `--wm-road` | `#A87B48` | 街道 |
| `--wm-route-active` | `#FFE296` | 移動可能経路 |
| `--wm-focus` | `#FFF4AC` | 選択中の発光 |
| `--wm-current` | `#23766B` | 現在地 |
| `--wm-objective` | `#D95740` | 追跡目的 |
| `--wm-quest` | `#E9A936` | 依頼 |
| `--wm-locked` | `#777A78` | 未開放 |

彩度の高い赤と金は、プレイヤーの判断に必要な箇所へ優先的に使用する。

## 1.3 ハイブリッド描画構成

Museが世界の絵を制作し、ゲーム側が情報と動きを担当する。

| Layer | 描画方式 | 内容 |
|---:|---|---|
| 00 | CSS | 背景色・暗転 |
| 10 | Muse画像 | 羊皮紙・川・丘陵・森林・岩山 |
| 20 | SVG | 街道・航路・発見済み経路 |
| 30 | Muse透過画像 | 町・草原・森・鉱山・河港 |
| 40 | Canvas | 霧・雲・水面・煙 |
| 50 | SVG | 隣接経路の強調・選択枠 |
| 60 | Canvas / Sprite | 主人公・渡し船 |
| 70 | HTML | 地名・Lv・目的ピン・依頼バッジ |
| 80 | HTML / CSS | 詳細パネル・操作ガイド |
| 90 | CSS / Canvas | 遷移演出 |

### Museへの制作範囲

- 世界全体の地形。
- 水彩調の羊皮紙。
- ミニチュア建築。
- 森林・岩山・水辺の風景。
- 渡し船、雲などの透過素材。

### Codexの実装範囲

- 日本語テキスト。
- 移動可能判定。
- 経路の描画と発光。
- 現在地、目的地、依頼状態。
- 主人公の表示。
- 船・雲・霧のアニメーション。
- 入力、フォーカス、画面遷移。

**地名・数字・道路・航路・選択状態を背景画像に焼き込まない。**

## 1.4 動きの演出

| 対象 | 演出 | 周期・速度 |
|---|---|---|
| 現在地主人公 | 既存の待機モーション | 既存仕様 |
| 現在地の足元 | 青緑のリングが呼吸 | 2.4秒 |
| 選択中の経路 | 金色の光が目的地へ流れる | 1.8秒 |
| 渡し船 | 航路上をゆっくり往復 | 片道18秒 |
| 船の上下動 | ±1.5px | 2.2秒 |
| 霧杉の森 | 薄い霧が横へ流れる | 14秒 |
| 雲 | 山間をゆっくり通過 | 40〜60秒 |
| 宿場町 | 点灯後に窓が温かく輝く | 3.5秒 |
| 目的ピン | 小さく上下する | 1.6秒 |

同時に強く動く要素は最大3つ。地名と操作UIには揺れを適用しない。

### 時間帯

地図の基本色は昼の羊皮紙を維持する。

- 朝：淡い金色の光。
- 夕方：薄い橙色の環境色。
- 夜：青紫の陰影と町の窓明かり。

時間帯補正は地形とランドマークに限定し、テキストの可読性を一定に保つ。

---

# 2. Chapter 1 Spatial Topology

## 2.1 基準レイアウト

**基準解像度：1280 × 720／16:9**

- 原点：左上。
- 地図原画：2560 × 1440。
- 論理座標：1280 × 720。
- 操作領域：`x=48〜1232 / y=72〜570`。
- 下部情報欄：`x=32 / y=580 / w=1216 / h=112`。
- 地図は画面全体に敷き、情報欄を下端に重ねる。

```text
┌────────────────────────────────────────────────────────────┐
│ 旅人の地図    第1章・リトナ流域                  方位磁針 │
│                                                            │
│   ⋯ 第2章拡張地域 ⋯              雲        北の山脈       │
│                                                            │
│        ⚓ 対岸の河港             霧杉の森                  │
│          未開放                 🌲🌲🌲        ⛰ 旧鉱山    │
│            ╲                 ╭───────╯            ⛏      │
│         河口 ╲    〜〜渡し船〜〜╯       ╰──────────╯      │
│               ╲               ╱                           │
│          🏘 リトナ宿場町 ─── 川縁の草原                  │
│           水車・桟橋          花畑・浅瀬                   │
│                                                            │
│      海辺の余白                      南の丘陵              │
│ ┌────────────────────────────────────────────────────────┐ │
│ │ 川縁の草原  Lv.1〜4    街道で移動可能     ［移動する］│ │
│ │ 水車橋の東に広がる、花と風の草原。       ［戻る］    │ │
│ └────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────┘
```

※記号は構成説明用。製品版には専用の描画素材を使用する。

## 2.2 ランドマーク配置

座標はランドマークの接地中心。画像は下中央を基準に配置する。

| ID | 地名 | X | Y | 表示寸法 | 推奨Lv |
|---|---|---:|---:|---:|---|
| `litna_town` | リトナ宿場町 | 232 | 429 | 208×152 | 1〜・拠点 |
| `riverside_meadow` | 川縁の草原 | 520 | 390 | 184×126 | 1〜4 |
| `mist_forest` | 霧杉の森 | 792 | 263 | 200×156 | 3〜7 |
| `old_mine` | 旧鉱山 | 1072 | 330 | 192×152 | 6〜10 |
| `ch2_port` | 対岸の河港 | 344 | 182 | 156×112 | 第2章・未開放 |

地名ラベルは原則として接地中心の下14pxから配置する。

### 地形の流れ

北東の山脈から渓流が生まれ、霧杉の森を通り、草原の北側を流れ、リトナ宿場町の水車と桟橋を経て南西の河口へ抜ける。

対岸の河港は川の北西岸に配置する。リトナから遠くに屋根と帆柱が見える構図とする。

## 2.3 各エリアの美術設計

### A. リトナ宿場町

**テーマ：帰りたくなる場所**

- 三段の石積みと階段。
- 赤茶色の屋根を持つ宿。
- 大きな木製水車。
- 川に突き出した桟橋。
- ピンクと黄色の花壇。
- 水路を渡る小さな石橋。

地図で最も温かく、最も建築密度の高い場所とする。

復興後は宿の窓と桟橋に灯りを追加する。

### B. 川縁の草原

**テーマ：最初の一歩**

- 明るい黄緑の草地。
- 白と黄色の野花。
- 浅瀬と飛び石。
- 木柵と道標。
- 一本の丸い大樹。
- 小さな苔スライムを発見後に追加可能。

開放感を優先し、近隣の町と森の視覚的な休憩地点にする。

### C. 霧杉の森

**テーマ：その奥を覗きたくなる静けさ**

- 背の高い杉の密集。
- 青緑の峡谷。
- 小さな滝と渓流。
- 苔むした倒木。
- 森の対岸口に小さな船着き場。
- 木々の隙間に暖色の灯り。

暗さの中に道を見つけられる構図とする。

### D. 旧鉱山

**テーマ：少し怖い、けれど挑戦したい**

- 赤褐色の岩山。
- 木枠で補強された坑道。
- 錆びた運搬レール。
- 小さなトロッコ。
- 荷捌き場。
- 山肌に残る古い鐘の支柱。

ボス発見後のみ専用の危険印を表示する。

### E. 対岸の河港

**テーマ：次の旅への憧れ**

- 白壁と青緑の屋根。
- 帆船のマスト。
- 小さな灯台。
- 荷揚げ用の木製クレーン。
- 遠景の薄い霞。

未開放でも景色を見せる。選択時に「第2章で訪れることができます」と表示する。

## 2.4 移動グラフ

```text
             対岸の河港
                  ┆ 第2章
                  ┆
リトナ宿場町 ── 川縁の草原 ── 霧杉の森 ── 旧鉱山
      ╰・・・・・・・・・・・・・・╯
             復興後の渡し船
```

| 出発地 | 到着地 | 経路 | 条件 |
|---|---|---|---|
| 町 | 草原 | 街道 | 初期開放 |
| 草原 | 森 | 街道 | 初期開放 |
| 森 | 鉱山 | 山道 | 初期開放 |
| 町 | 森 | 渡し船 | `pierLit === true` |
| 町 | 河港 | 将来の航路 | 第1章では未開放 |

全開放経路は双方向。推奨Lvによる移動制限は設けない。

### SVG経路の基準座標

```svg
<!-- リトナ宿場町 → 川縁の草原 -->
<path d="M 302 415 C 360 440 411 379 463 387"/>

<!-- 川縁の草原 → 霧杉の森 -->
<path d="M 574 371 C 642 357 664 271 730 259"/>

<!-- 霧杉の森 → 旧鉱山 -->
<path d="M 856 254 C 932 220 949 326 1010 323"/>

<!-- 町の桟橋 → 森の船着き場 -->
<path d="M 267 363 C 352 248 541 217 738 229"/>

<!-- 第2章への航路 -->
<path d="M 202 359 C 166 278 259 221 319 184"/>
```

河川原画は渡し船の曲線を基準に制作する。船が陸地を横切る構図は不採用。

## 2.5 第2章以降の拡張

| 予約領域 | 中心座標 | 想定用途 |
|---|---|---|
| `northwest_01` | 126,147 | 河港から続く西側地域 |
| `north_01` | 542,125 | 北岸の交易路 |
| `south_01` | 678,510 | 南側の丘陵 |
| `east_01` | 1190,165 | 山脈の先への接続 |

第1章では自然地形として描く。予約領域には操作ノードや架空のクエストを追加しない。

将来は背景の隣接原画を追加し、カメラのパンと縮尺変更で拡張できる構成にする。

---

# 3. UX Flow & State Machine

## 3.1 基本操作

### エリア退出による移動

1. プレイヤーが街道の出口へ歩く。
2. 境界付近に淡い光粒と「エリアの外へ」を表示。
3. 外向きに境界を越える。
4. 自動的にワールドマップが開く。
5. 出口方向に対応する隣接エリアが選択される。
6. プレイヤーが目的地を選び、移動を決定する。
7. 到着エリアの対応する入口から冒険を再開する。

**出口でEキーを押す操作は不要。**

### `[M]` による地図確認

フィールド上からいつでも地図を確認できる。

| 項目 | 出口から開く | Mから開く |
|---|---|---|
| 初期選択 | 出口に対応する目的地 | 現在地 |
| 地形確認 | 可 | 可 |
| 依頼確認 | 可 | 可 |
| 隣接移動 | 可 | 閲覧専用 |
| キャンセル | 出口の内側へ戻る | 元の位置へ戻る |

Mから開いた場合は「移動するには街道の出口へ」と案内する。

これは今回の設計判断。出口へ歩く意味を維持し、既存のMからの直接移動は変更対象とする。

## 3.2 状態遷移

```text
FIELD
  ├─ 境界通過 → EXIT_CAPTURE
  │                ↓
  │            MAP_OPENING
  │                ↓
  │            MAP_TRAVEL
  │                ├─ 選択変更 → MAP_TRAVEL
  │                ├─ 戻る → RETURN_FIELD
  │                └─ 移動決定 → TRAVEL_OUT
  │                                  ↓
  │                              AREA_LOAD
  │                                  ↓
  │                              ARRIVAL
  │                                  ↓
  │                                FIELD
  │
  └─ M → MAP_OPENING → MAP_PREVIEW → RETURN_FIELD
```

### 状態別制御

| State | 処理 |
|---|---|
| `FIELD` | 通常の移動・戦闘 |
| `EXIT_CAPTURE` | 出口IDと安全な復帰座標を保存 |
| `MAP_OPENING` | フィールド停止・入力引き継ぎ防止 |
| `MAP_TRAVEL` | 目的地選択・隣接移動 |
| `MAP_PREVIEW` | 閲覧・依頼確認 |
| `TRAVEL_OUT` | 決定を一度だけ受理・暗転 |
| `AREA_LOAD` | 到着先とスポーン地点を検証 |
| `ARRIVAL` | フェードイン・出口再判定防止 |
| `RETURN_FIELD` | 復帰座標と操作権を復元 |

会話中、交戦中、死亡処理中、別モーダル表示中は新規オープンを禁止する。交戦中の出口には理由を表示する。

地図表示中は敵AI、戦闘、ゲーム内時間を停止する。

## 3.3 選択状態

| 状態 | 視覚表現 | 決定操作 |
|---|---|---|
| 現在地 | 主人公＋青緑リング | 現在地情報 |
| 隣接・移動可能 | 金色の経路＋明るい縁 | 移動 |
| 選択中 | 四隅の金具＋白金の輪郭 | 状態に応じて決定 |
| 非隣接 | 通常色・経路は控えめ | 経由地を表示 |
| 未踏 | 遠景シルエット・薄い霞 | 情報制限 |
| 未開放 | 鍵＋灰色のリボン | 解放条件を表示 |
| 達成済み | 小さな緑の確認印 | 記録を表示 |

非隣接エリアも自由に選択できる。

例として、町から旧鉱山を選択した場合は以下を表示する。

> **旧鉱山　Lv.6〜10**  
> 川縁の草原、霧杉の森を経由して向かえます。  
> ［直接移動できません］

渡し船の復旧後は経由案内を更新する。

## 3.4 目的地ピンと依頼表示

| 表示 | 意味 | 優先度 |
|---|---|---:|
| 赤い旗 | 現在追跡中の目的 | 1 |
| 金色の `!` | 受注可能な依頼 | 2 |
| 緑色の `?` | 報告可能な依頼 | 3 |
| 小さな鐘 | 発見済みのボス | 4 |
| 緑の確認印 | 対応する主要課題を達成 | 5 |
| 鍵 | 未開放 | 固定 |

- ランドマーク上のバッジは最大2個。
- 超過分は詳細欄へまとめる。
- 推奨Lvは攻略目安として表示。
- 発見済みの道、調査済みの産物を段階的に開示。
- 未踏地の敵名やボス名は伏せる。
- 章の完了とボス討伐、全依頼達成はそれぞれ独立して管理。
- 手動追跡を解除した場合は目的ピンを消す。

## 3.5 到着地点

移動元と経路を使って到着地点を決定する。

| 移動 | 到着スポーン |
|---|---|
| 町 → 草原 | 草原西口 |
| 草原 → 町 | 町東口・水車橋側 |
| 草原 → 森 | 森西口 |
| 森 → 草原 | 草原東口 |
| 森 → 鉱山 | 鉱山西口 |
| 鉱山 → 森 | 森東口 |
| 町 → 森・船 | 森の対岸船着き場 |
| 森 → 町・船 | 町の桟橋 |

現在の `getTravelDir()` は到着先だけで判定する分岐を改修し、以下の形式へ移行する。

```js
resolveArrivalSpawn(fromAreaId, toAreaId, edgeKind)
```

到着時はプレイヤーをエリア内側へ向ける。未踏の森にも復旧済みの渡し船で直接上陸できる。

## 3.6 再オープン防止

既存の `portalMustLeave` と `portalCooldown` を活用する。

```js
portalMustLeave = true;
portalCooldown = 0.8;
```

再判定には以下の全条件を必要とする。

- クールダウンが終了している。
- 出口判定領域から完全に離れている。
- 出口の外側へ向かう新しい移動入力がある。
- 地図を開いた時点の移動入力が一度解除されている。

キャンセル時は出口の内側へ最低1.5タイル戻す。到着時は出口から最低2タイル離れた歩行可能地点へ配置する。

地図を閉じた直後の再オープンは重大不具合として扱う。

## 3.7 画面遷移

| 演出 | 時間 |
|---|---:|
| 出口通過後のフィールド暗転 | 160ms |
| 地図のフェードイン | 220ms |
| 選択枠の移動 | 120ms |
| 移動決定時の経路発光 | 180ms |
| 目的地中心のアイリス閉じ | 260ms |
| 到着後のフェードイン | 300ms |

通常移動では決定から操作再開まで、読み込みを除き740ms以内を目標とする。

渡し船では船が対岸へ滑る短い演出を追加し、合計1.2秒以内とする。

`prefers-reduced-motion` 有効時は短いフェードに統一する。

読み込み失敗時は出発地の状態を保持して地図へ戻し、再試行を可能にする。

## 3.8 入力仕様

| 操作 | キーボード | マウス | タッチ | ゲームパッド |
|---|---|---|---|---|
| 地図確認 | M | 地図ボタン | 地図ボタン | View / Select |
| 地点選択 | 方向キー・WASD | クリック | タップ | D-pad・左スティック |
| 移動決定 | Enter・Space | 移動ボタン | 移動ボタン | A / × |
| 戻る | Esc・M | 戻るボタン | 戻るボタン | B / ○ |
| 地点巡回 | Tab・Shift+Tab | — | — | LB・RB |

- 最初のタップは選択のみ。移動ボタンで確定する。
- ゲームパッドの方向入力は画面上の位置関係に沿わせる。
- LB・RBですべての地点を巡回可能にする。
- 開いた直後から必ずフォーカスを持たせる。
- 背景フィールドへの入力貫通を禁止する。
- スティックのデッドゾーンは0.35、初回リピート350ms、以降160ms。
- 決定ボタンの押しっぱなしによる連続移動を禁止する。

---

# 4. Muse Asset Batch Brief

## 4.1 納品バッチ

```text
Batch ID: wm_ch01_atlas_v1
Delivery: Google Drive / MOSSVALE / wm_ch01_atlas_v1.zip
```

Museへの参照画像として、以下の既存素材を添付する。

- `litna_town_v3` 朝の全景。
- `litna_town_v3` 桟橋と水車の拡大。
- 主人公の待機スプライト。
- 現行の草原・森・鉱山の代表画面。
- 本仕様の座標ガイド。

### 第1段階：候補制作

| 素材 | 候補数 |
|---|---:|
| 世界地図原画 | 6 |
| リトナ宿場町 | 6 |
| 川縁の草原 | 4 |
| 霧杉の森 | 4 |
| 旧鉱山 | 4 |
| 対岸の河港 | 4 |
| 渡し船 | 3 |
| 雲・霧セット | 3 |
| 合計 | 34候補 |

全候補を比較し、共通の光源・輪郭・視点を持つ組み合わせを選定する。

第2段階で選定案の位置調整と透過修正、第3段階でゲーム内表示に基づく改善を行う。

## 4.2 採用素材のファイル仕様

| ファイル名 | 原画寸法 | 形式 | 透過 |
|---|---:|---|---|
| `wm_ch01_base.png` | 2560×1440 | PNG | なし |
| `wm_litna_town.png` | 416×304 | PNG | あり |
| `wm_litna_lights.png` | 416×304 | PNG | あり |
| `wm_riverside_meadow.png` | 368×252 | PNG | あり |
| `wm_mist_forest.png` | 400×312 | PNG | あり |
| `wm_old_mine.png` | 384×304 | PNG | あり |
| `wm_ch2_port.png` | 312×224 | PNG | あり |
| `wm_ferry.png` | 96×64 | PNG | あり |
| `wm_cloud_a.png` | 384×144 | PNG | あり |
| `wm_cloud_b.png` | 320×128 | PNG | あり |
| `wm_forest_mist.png` | 512×192 | PNG | あり |
| `wm_compass.png` | 144×144 | PNG | あり |

原画は可逆形式で保管。配信用には画質を比較したうえでWebPまたは最適化PNGを採用する。

## 4.3 Muse送信用プロンプト

```text
Project: MOSSVALE
Batch: wm_ch01_atlas_v1

Create an ORIGINAL illustrated world map asset collection for
a cozy-fantasy 2.5D pixel-art RPG.

Use the supplied MOSSVALE town and character references to
match the existing visual identity.

ART DIRECTION

A handcrafted travel atlas painted on warm aged parchment.
Combine delicate watercolor terrain with carefully clustered
pixel-art details and miniature fantasy dioramas.

Use a consistent elevated 45-degree three-quarter viewpoint.
Warm sunlight from the upper left.
Soft contact shadows toward the lower right.
Charming proportions suitable for cute 2.0–2.4-head-tall
chibi adventurers.

The atmosphere should feel welcoming, adventurous, nostalgic,
peaceful and full of discoveries.

Palette:
Parchment #F1E3BD
Warm ink #382F29
Meadow #A9C875
Sunlit grass #D9DF89
Moss #71965D
Cedar #356557
Mist #B7D4CA
River #65ADB0
Deep water #397B87
Terracotta roof #BC6849
Mountain rock #947866

PART A — WORLD MAP BASE PLATE

Filename: wm_ch01_base.png
Resolution: 2560 x 1440, landscape 16:9.
Opaque background.
Produce six distinct composition candidates.

Create a beautiful continuous landscape containing:
- A broad river estuary in the southwest.
- A northern riverbank overlooking the estuary.
- A sunlit central meadow.
- A winding blue-green river flowing from a northeastern
  cedar gorge through the northern edge of the meadow.
- A rocky eastern mountain ridge.
- A gentle southern hillside.
- Subtle botanical parchment border decoration.

Use the supplied 1280 x 720 logical coordinate guide.
Multiply logical positions by two for the final image.

Reserve unobstructed terrain for separately composited landmarks:

Town at (232,429), footprint 208x152.
Meadow at (520,390), footprint 184x126.
Forest at (792,263), footprint 200x156.
Mine at (1072,330), footprint 192x152.
Future river port at (344,182), footprint 156x112.

Coordinates refer to the bottom-center anchor of each landmark.

The river must follow a navigable water corridor approximately
along this logical cubic Bezier curve:

M267 363 C352 248 541 217 738 229

Keep a calm, low-detail area below logical Y=580 for an
independent game information panel.

Do not paint any landmark buildings into the base plate.
Do not paint roads, route lines, nodes, pins or UI.

ABSOLUTELY NO TEXT.
No Japanese, no English, no letters, no numbers,
no invented writing, no labels and no watermark.

PART B — TRANSPARENT LANDMARK VIGNETTES

Create each landmark as an independent RGBA PNG.
Use genuine transparent backgrounds.
No white matte, no checkerboard, no rectangular background.
Bottom-center ground anchor.
Keep edges clean and preserve subtle contact shadows.
Match the lighting, perspective, palette and pixel density
of the supplied MOSSVALE reference images.

1. wm_litna_town.png — 416x304 — six candidates.

A charming three-tier waterfront settlement with terracotta
roofs, stone retaining walls, prominent wooden waterwheel,
small inn, timber pier, stone steps, flowers and bridge.
Preserve recognizable details of the supplied Litna town.

2. wm_litna_lights.png — 416x304.

A perfectly registered transparent overlay containing only
warm restored inn-window lights and pier lanterns.
Create after the town candidate is selected.

3. wm_riverside_meadow.png — 368x252 — four candidates.

A sunny miniature riverside meadow with wildflowers,
a rounded tree, wooden fences, shallow water and stepping stones.

4. wm_mist_forest.png — 400x312 — four candidates.

A deep teal cedar gorge with tall trees, moss-covered logs,
small waterfall, rocky creek and a tiny ferry landing.
Keep moving mist separate.

5. wm_old_mine.png — 384x304 — four candidates.

A warm rocky hillside with a timber-supported mine entrance,
rusty rails, minecart, loading platform and old bell support.

6. wm_ch2_port.png — 312x224 — four candidates.

A distant inviting river port with white walls, teal roofs,
sailing masts, small lighthouse and wooden cargo crane.
Do not draw a lock or UI.

PART C — SEPARATE ANIMATION ASSETS

wm_ferry.png — 96x64 — three candidates.
Small charming wooden passenger ferry, side-three-quarter view.
No baked water wake.

Produce three coordinated atmospheric sets:

wm_cloud_a.png — 384x144.
wm_cloud_b.png — 320x128.
wm_forest_mist.png — 512x192.

Soft watercolor clouds and translucent low forest mist.
Preserve alpha gradients and avoid opaque rectangular edges.

wm_compass.png — 144x144.
Small decorative brass and botanical compass rose.
No letters or numerals.

DELIVERY

Provide individual original PNG files and a contact sheet.
Group candidates using _v01, _v02, etc.

Include a manifest listing:
filename, dimensions, transparency, candidate version,
reference usage and generation notes.

Deliver as wm_ch01_atlas_v1.zip to the designated private
MOSSVALE Google Drive folder.

Do not modify the game repository, deployment or game code.
```

## 4.4 素材の検品

- 基準寸法・縦横比・透過チャンネルを確認。
- 接地位置の誤差は論理座標±3px以内。
- 白縁・不透明な背景・透過欠損がない。
- 本編と屋根、水車、階段、石積みの造形が一致する。
- 背景に文字や経路が混入していない。
- 船の全航路が水面上に収まる。
- 利用条件・生成履歴・SHA-256を記録。
- 既存素材のクレジットを維持。
- 採用素材だけをゲーム配信用ディレクトリへ登録する。

---

# 5. UI Component Specification

## 5.1 地名ラベル

| 項目 | PC基準 |
|---|---|
| フォント | 既存の日本語UIフォント優先 |
| 地名 | 20px・太字 |
| 推奨Lv | 15px |
| ラベル背景 | `#FFF3D5`、不透明度96% |
| 枠線 | `#68533D`、2px |
| 角丸 | 6px |
| 内側余白 | 上下5px、左右12px |
| 選択枠 | 金色3px＋暗色外枠 |
| 最小操作領域 | 48×48 CSS px |

ラベルはHTMLの実テキストとして描画する。背景画像と一緒に文字を縮小しない。

## 5.2 下部情報パネル

```text
┌──────────────────────────────────────────────────────────┐
│ 川縁の草原      Lv.1〜4          ◎ 街道で移動可能       │
│                                                          │
│ 水車橋の東に広がる、野花と浅瀬の草原。   ［移動する］  │
│ 発見済み：苔スライム・薬草                  ［戻る］    │
└──────────────────────────────────────────────────────────┘
```

- 左側70%に地名・推奨Lv・説明・発見情報。
- 右側30%に移動可否と操作ボタン。
- 未踏地では発見情報を非表示。
- 移動不可の場合は理由を必ず表示。
- 渡し船の場合は移動ボタンを「渡し船に乗る」に変更。

## 5.3 スマートフォン横画面

- 画面幅900px未満、または高さ500px未満でコンパクト表示。
- 地図の地理座標は維持。
- 上部タイトルと装飾を縮小。
- 地名は14px以上、補足は12px以上。
- 推奨Lvは選択中の情報欄へ集約可能。
- 下部パネルは高さ72〜92 CSS px。
- タッチ領域は最低44×44 CSS px。
- ラベル衝突時は位置補正と細い引き出し線を使用。
- 画面端のノッチとホームインジケーターを避ける。
- 低い画面では操作領域を基準に地図をフィットさせ、外周の装飾のみクロップ可能。

---

# 6. Technical Integration

## 6.1 既存実装の維持項目

```js
WORLD_NODES
WORLD_NODE_MAP
WORLD_EDGES
normalizeMapAreaId()
isFerryUnlocked()
getAdjacentAreaIds()
combat.p1.pierLit
portalMustLeave
portalCooldown
```

既存のエリアIDとセーブデータを維持する。

## 6.2 追加する状態

```js
const worldMapState = {
  phase: 'FIELD',
  mode: 'preview',

  currentAreaId: null,
  focusedAreaId: null,

  sourcePortalId: null,
  returnPosition: null,

  selectedEdge: null,
  travelPending: false,
  inputReleased: false,

  animationTime: 0,
  reducedMotion: false
};
```

地図のフォーカスや遷移中の状態は一時データとして扱い、既存セーブへ保存しない。

探索記録には既存の進行フラグを優先利用する。新規項目が必要な場合は旧セーブに安全な既定値を与える。

## 6.3 推奨ファイル構成

```text
prototype-pixel/
├─ index.html
├─ assets/
│  └─ world-map/
│     └─ ch01/
│        ├─ wm_ch01_base.webp
│        ├─ wm_litna_town.webp
│        ├─ wm_litna_lights.webp
│        ├─ wm_riverside_meadow.webp
│        ├─ wm_mist_forest.webp
│        ├─ wm_old_mine.webp
│        ├─ wm_ch2_port.webp
│        ├─ wm_ferry.webp
│        ├─ wm_cloud_a.webp
│        ├─ wm_cloud_b.webp
│        ├─ wm_forest_mist.webp
│        └─ wm_compass.webp
```

既存のSVG地図は新規原画の検品完了まで代替表示として保持する。

---

# 7. Acceptance Gate Checklist

## Gate A｜美術品質

- [ ] 5地点を地名非表示でも識別できる。
- [ ] リトナ宿場町が本編と同じ町に見える。
- [ ] 三段構造、水車、桟橋、花壇が認識できる。
- [ ] 草原・森・鉱山に明度と形状の差がある。
- [ ] 河川の流れと渡し船の航路が一致する。
- [ ] 風景の密度に強弱があり、視線が目的地へ自然に向かう。
- [ ] 背景とランドマークの光源、縮尺、接地が揃う。
- [ ] 原画に文字、疑似文字、透かしがない。
- [ ] 朝・夕・夜の全時間帯で視認性を維持する。
- [ ] 既存SVG版との同条件比較を実施する。

## Gate B｜操作・進行

- [ ] 出口へ歩くだけで地図が開く。
- [ ] Mから閲覧できる。
- [ ] すべての街道を双方向に移動できる。
- [ ] 非隣接地点へ直接移動できない。
- [ ] 渡し船の復旧前後で経路が変化する。
- [ ] 未踏の森へ渡し船で上陸できる。
- [ ] 到着地点が移動元と交通手段に一致する。
- [ ] 第2章の河港を選択しても進行やセーブが変化しない。
- [ ] 30回連続の往復で意図しない再オープンが0件。
- [ ] キャンセル・連打・長押しで二重移動が発生しない。
- [ ] 往復によって宝箱・依頼・ボスが不正復活しない。
- [ ] 旧セーブの読込と再保存が正常に完了する。

## Gate C｜可読性・デバイス

| テスト環境 | 合格条件 |
|---|---|
| 1280×720 | 全地点と情報欄が同時に読める |
| 1920×1080 | 原画の粗さ・文字のぼけが目立たない |
| 2560×1080 | 地形が横方向に変形しない |
| 844×390 | 地名とタッチ領域が重ならない |
| 667×375 | 移動・戻る・地点選択が可能 |
| ゲームパッドのみ | 開く、選択、決定、戻るを完結できる |
| キーボードのみ | 全地点に到達でき、フォーカスを失わない |

- [ ] 通常文字のコントラスト比4.5:1以上。
- [ ] 操作境界とフォーカス表示のコントラスト比3:1以上。
- [ ] 色を識別しなくても状態が分かる。
- [ ] モーション軽減設定で情報が欠落しない。

## Gate D｜パフォーマンス予算

| 指標 | 目標 |
|---|---:|
| 背景原画の配信容量 | 2.0MB以下 |
| ランドマーク合計 | 1.0MB以下 |
| 演出素材合計 | 0.5MB以下 |
| 地図追加アセット総量 | **3.5MB以下** |
| 追加JS・CSS | gzip後50KB以下 |
| 追加画像デコードメモリ | 32MiB以下 |
| 表示済み地図の再オープン | 100ms以内に描画開始 |
| PC描画 | 60fps目標 |
| スマートフォン描画 | 30fps以上 |
| 地図を閉じている間 | 専用アニメーション停止 |

初回表示に備えて、フィールドの初期描画完了後に地図素材を先読みする。静的地形を毎フレーム再描画しない。

## Gate E｜試遊・品質判定

- [ ] 実ブラウザの変更前後スクリーンショット。
- [ ] 出口から到着までの録画。
- [ ] 操作入力ログと状態遷移ログ。
- [ ] 渡し船復旧前後の比較。
- [ ] PC・スマートフォン実機の確認。
- [ ] 実ゲームパッドによる確認。
- [ ] 独立レビュー。
- [ ] 人による初見試遊。
- [ ] 初見5名中4名以上が10秒以内に最初の移動を完了。
- [ ] 初見5名中4名以上が町・森・鉱山を地名なしで識別。

### 改善工程

| 回次 | 重点 |
|---|---|
| 第1回 | 世界の構図・地形・ランドマークの統一 |
| 第2回 | 視線誘導・地名・経路・操作性 |
| 第3回 | 演出・移動テンポ・復興による変化 |
| 第4〜5回 | 未達項目と重大な問題の修正 |

原則3回、最大5回。重大不具合の発生時には安定版を維持して切り分ける。

---

# 8. Astra 最終デザイン判断

今回のワールドマップでは、次の5項目を最優先とする。

1. **町を出ると自然に世界地図が開く。**
2. **実際に歩いた町が、そのまま小さな絵地図になっている。**
3. **地形を見るだけで次の冒険を想像できる。**
4. **渡し場を復興すると、世界地図にも新しい道が生まれる。**
5. **まだ行けない対岸の河港が、第2章への期待を生む。**

プレイヤーが最初にリトナ宿場町を出たときの感想を、こうしたい。

> 「こんなところに町があったんだ。  
> あの森の向こうにも、何かありそう。」

この期待感を、MOSSVALEのワールドマップの美術・ゲームデザイン両面における最終目標とする。

---

**制作状況：設計仕様のみ。Muse生成・実装・実ブラウザ検証・独立レビュー・人の試遊は未実施。正式な品質合格は保留。**