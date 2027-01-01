# MOSSVALE 進捗・残課題ボード（`feat/prototype-2d-watercolor`）

最終更新: 2027-01-01 / `UNIFY-01` 統合・動作ポーズ追加済（実画面再確認待ち）

## 完了済み
- **`0R` 基盤**: 判定・中断保存 v2
- **スキル導入（`1042f74`）**: `.agents/skills/` エンジン非依存13スキル（`AGENTS.md` 優先）
- **背景ハイブリッド（`04A` / `04C`）**: `terrace04a_bg_a.webp`（F）＋ `terrace04c_bg_east.webp`（東）シームレス接続
- **統一キャラ群（`batch13_hero_nb/`、すべて `512×512 RGBA WebP`, `anchorY=0.9688`）**:
  - `player_nb_a.webp` / `player_nb_a_walk.webp` / `player_nb_a_slash.webp`（A少女）
  - `player_nb_b.webp` / `player_nb_b_walk.webp` / `player_nb_b_slash.webp`（B少年）
  - `companion_miel_nb.webp`（統一ミエル・実画面検証済）
  - `east_waystone_shrine.webp`（東広場の古石門・実画面検証済）
- **本編 RPG ビルド・経済拡張（`7db1db6`）**: カード4種・武器Tier 0〜3（計840G＋霊薬45G）
- **`UNIFY-01` 本編一本化（本コミット・構文OK / 実ブラウザ未確認）**:
  - [terrace-world.js](file:///c:/work/browserGame/prototype-2d/src/terrace-world.js) を新設し、`prototype-2d/index.html` の既定ワールドを「風継ぎの段丘（水彩背景＋古石門＋全RPG機能＋歩行/斬撃ポーズ）」へ統合（旧 `風見の水路` は `?legacy=1` 退避）
  - 旧セーブ読込時は `分岐広場 F (950, 1350)` へ安全移送

## 未完了・次タスク
1. **【P0】`UNIFY-01` の実ブラウザ最終検証**（`http://127.0.0.1:4175/prototype-2d/index.html` / `0 error・0 404`、歩行・斬撃ポーズ・古石門・ミエル同行）
2. **【P1】Muse `Batch15` 追加ポーズ制作**（反対足 `walk2`・回避 `dodge`・ミエル歩行/回復詠唱。Nano Banana `429` 到達中のため Muse へ移行）
3. **【P2】Muse `Batch14`（北側 `N1`）ZIP 回収**（推奨: 案A）
4. **【P2】本編 `game.js` へ `0V-SLICE` 演出移植**（多層斬撃弧・回避残像・蝶/鳥/日差し）

## 未検証ゲート（AI単独で合格判定しない）
- `UNIFY-01` 実ブラウザ表示・操作検証（途中キャンセル）
- 人の試遊・面白さ判定
- 実機ゲームパッド / スマホ検証
- 正式な美術合格判定
