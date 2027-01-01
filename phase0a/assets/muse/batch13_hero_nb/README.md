# MOSSVALE Hero Candidates A / B (Nano Banana / `image-generator`)

ユーザー指示（2027-01-01「やり方なんてどうでもいいからクオリティ高いのを出してよ」→「右は頭がでかいからABかな」）に基づき、内蔵 `image-generator`（Nano Banana）で高解像度リファレンス（1次職行 `1010×249`）を参照して生成し、白背景を透過・エッジフェザー処理したゲーム用 `512×512 RGBA WebP` スプライトです。

- `player_nb_a.webp` — 案A（見習い配達人・少女：臙脂ベレー・濃紺ベスト・配達鞄）
  - 寸法: `512×512 RGBA`, bbox: `(170, 34, 343, 496)`, `anchorY = 0.9688`（足元 `y=496`）, `32,390 bytes`
- `player_nb_b.webp` — 案B（旅の少年剣士：灰金ショート・藍色ケープ・短剣）
  - 寸法: `512×512 RGBA`, bbox: `(170, 34, 343, 496)`, `anchorY = 0.9688`（足元 `y=496`）, `32,306 bytes`
- `companion_miel_nb.webp` — 統一画風版ミエル（金髪三つ編み・水色ケープ・ランタン杖・`A少女`/`B少年` 完全同一絵柄）
  - 寸法: `512×512 RGBA`, bbox: `(131, 34, 380, 496)`, `anchorY = 0.9688`（足元 `y=496`）, `39,070 bytes`, SHA-256 `620293722fef72185923df31a846502ea81e65006ad1df980bafd857880b977f`
- `east_waystone_shrine.webp` — 東広場ランドマーク（苔むした古石門・青白い精霊ランタン）
  - 寸法: `512×512 RGBA`, bbox: `(54, 24, 457, 496)`, `anchorY = 0.9688`（基部 `y=496`）, `64,946 bytes`, SHA-256 `1b0a463f8e09f7dd3eb3eb02077a2d404d38024d3fd9b4ebf437df011dbf740e`
- `player_nb_a_walk.webp` — A少女 歩行ポーズ（`512×512 RGBA`, `32,184 B`, SHA-256 `fc5d0ff4e24554e3b61078df1c46e53c733f26723f061e29d50799881948256b`）
- `player_nb_a_slash.webp` — A少女 斬撃ポーズ（`512×512 RGBA`, `39,558 B`, SHA-256 `9e3a2a09c163ec2f39aa0923a0cb11a21135b3d0e10130c59a70d562ad091941`）
- `player_nb_b_walk.webp` — B少年 歩行ポーズ（`512×512 RGBA`, `31,304 B`, SHA-256 `4ede11619f170de79543a4179ed022301160a1125e6cb6a98f8e54ca71c85604`）
- `player_nb_b_slash.webp` — B少年 斬撃ポーズ（`512×512 RGBA`, `37,162 B`, SHA-256 `8abe59ea1fe33c820eb054bc3d2c1bbc17f10e696ca11365bdbbdc84af74c934`）

※ 既存作品の固有素材・衣装・キャラは複製せず、画風・頭身・線幅の原則のみ参照したオリジナル制作です。
※ 正式な美術合格判定・人の試遊・パーツ分割リグ化（`RIG-02` 以降）は未実施。
