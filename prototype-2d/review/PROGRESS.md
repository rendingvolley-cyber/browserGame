# MOSSVALE 進捗・残課題ボード（`feat/prototype-2d-watercolor`）

最終更新: 2027-01-01 / **`TERRACE-05 + 1A` フェーズ完了（5面十字シームレス水彩世界 ＋ 配達ミニ依頼 ＋ LunaMax R3 `7/10` 指摘全修正済）**

## 完了・実画面検証済み（`1920×1080` / `844×390` / `0 404`・`0 error`）
- **`0R` 基盤**: 判定・中断保存 v2（前方互換マイグレーション対応：旧セーブ→5依頼/13体/11ノードをエラーゼロでロード）
- **納品パイプライン**: Muse → Google Drive 非共有フォルダ `MOSSVALE`（`1KWkQ3RnTMZhiMJoBpHlwKrU_Zn-FNCc1`）→ `gdrive` CLI 自動回収（承認/手動DLゼロ）
- **背景ハイブリッド（5面十字シームレス接続：`X:-757..2400, Y:520..2217`）**:
  - 中央 `F`: `batch11/terrace04a_bg_a.webp`
  - 東 `古石門`: `batch12/terrace04c_bg_east.webp` ＋ `east_waystone_shrine.webp`（ボス撃破後「癒やしの泉」化）
  - 北 `N1` (`Batch14`): `batch14/terrace05_bg_north.webp`（案A、`Y:1030..1120` 縦フェザー）
  - 南 `S1` (`Batch16`): `batch16/terrace05_bg_south.webp`（案B、`y=320px` 水景段差を `jump 23.67→11.73` 緩和、`20_south_soft_seam_1920.png` 確認）
  - 西 `A` (`Batch17`): `batch17/terrace05_bg_west.webp`（案B、`seam320_mean=1.26`, `X:350..480` 横フェザー、4象限余白ゼロ）
- **統一キャラ群（全16枚 `512×512 RGBA`, `anchorY=0.9688`）**:
  - `A少女` / `B少年`: `idle` / `walk` / `walk2` / `dodge` / `slash`
  - `統一ミエル`: `idle` / `walk` / `cast`
  - `配達人トーマ` (`Batch16`): `idle` / `walk` / `walk2`（橋〜分岐広場往来・`!` マーカー・**ミニ依頼「トーマの届け物」** E2E確認済）
- **独立試遊履歴（LunaMax / Codex `gpt-6.2-sol`）**: **`4/10` → `6/10` → `7/10`（+3、P0 `0` 件、`console error`/`pageerror`/`HTTP≥400` 完全 `0` 件）**
  - R3 残課題もすべて修正・再撮影確認済: 南水景 `y=320` 段差緩和 / 黄土土道上の予兆外縁に深紅セピア縁（`21_n1_dark_rim_1920.png`） / 古石門の `[F] 荷物を届ける` 表示 / トースト重複抑止（`dupToasts: false`）

## 次フェーズ候補
1. **描画層 `PixiJS v8` 化 / 2Dパーツ分割リグ（装備外観変更）**
2. **新規エリア（標準狩場）量産・バトルバリエーション拡張**

## 未検証ゲート（AI単独で合格判定しない）
- 人の試遊（`http://127.0.0.1:4175/prototype-2d/index.html`）
- 実機ゲームパッド / スマホ検証
- 正式な美術・面白さ合格判定
