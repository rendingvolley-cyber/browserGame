# MOSSVALE — Pixel RPG Prototype (`prototype-pixel/`)

`nb3-pixel-craft` (MIT code / CC0 art & starter scene `Heron Mill`) をベースに、MOSSVALE の戦闘ループ（斬撃・回転斬り・チャージ突き・回避・予兆攻撃・ドロップ・レベルアップ・ベンチ回復・朝夕夜ライティング）を組み込んだ **2:1 アイソメトリック・ピクセルアート RPG プロトタイプ** です。

## 起動方法
リポジトリルートで静的サーバーを起動し、以下を開きます：
- `/prototype-pixel/index.html`

## 操作
- `WASD` / `矢印キー` / `左スティック` / 地面クリック：移動（橋・階段・ベンチ着席可）
- `1` / `A` / `X` / 敵クリック：斬撃（近接オートエイムあり）
- `2` / `LB` / `B`：回転斬り（周囲360°）
- `3` / `RB` 長押し→離す：チャージ突き
- `Space` / `Y`：回避（無敵フレームあり）
- `M` または右上ボタン：朝 / 夕 / 夜 切替

## ライセンス・クレジット
- `prototype-pixel/_kit/`・`prototype-pixel/heron_mill/`・`prototype-pixel/live/heron_mill/` は [cayden970207/nb3-pixel-craft](https://github.com/cayden970207/nb3-pixel-craft)（コード MIT / `starter_scene`・`figure_*.png` CC0）を利用しています（同リポジトリ内の `docs/home/game/` や `samples/game/` の参考画像は含めていません）。
- ライセンス本文は [LICENSE_nb3_pixel_craft](LICENSE_nb3_pixel_craft) を参照してください。
- `heron_mill/work/` は `make.sh` で再生成可能な中間キャッシュのため `.gitignore` 済みです。

## 既知の制限（未検証・今後の課題）
- 自動プレイテスト（Playwright / 入力・エラー・スクショ確認）済みですが、**人の試遊・実機ゲームパッド確認・最終品質ゲート判定は未実施**です。
- 主人公の衣装（生成りチュニック＋金縁セージグリーン肩ケープレット＋革ベルト）は **Muse（Google Drive 納品）× `nb3-pixel-paperdoll-craft`** で56セル生成・切り出し済み（`hero_walk.png` / `hero_sit.png`）。
  - 元納品：`mossvale_pixel_doll_top_v1.zip`（候補1 `dc0baa4a...`）・`mossvale_pixel_doll_sheet_v1.zip`（候補1 `f6e59705...`）
  - 髪・顔・ズボン・ブーツは `nb3-pixel-paperdoll-craft` の CC0 サンプルレイヤーを合成。
- **人の試遊・実機ゲームパッド確認・最終品質ゲート判定は未実施**です。
