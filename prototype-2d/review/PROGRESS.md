# MOSSVALE 進捗・残課題ボード（`feat/prototype-2d-watercolor`）

最終更新: 2027-01-01 / `Batch15` 全6ポーズ検証・組込完了（本編 `prototype-2d/index.html` に一本化済）

## 完了済み
- **`0R` 基盤**: 判定・中断保存 v2
- **スキル導入（`1042f74`）**: `.agents/skills/` エンジン非依存13スキル（`AGENTS.md` 優先）
- **背景ハイブリッド（`04A` / `04C`）**: `terrace04a_bg_a.webp`（F）＋ `terrace04c_bg_east.webp`（東）シームレス接続
- **統一キャラ群（`batch13_hero_nb/`、全13枚 `512×512 RGBA WebP`, `anchorY=0.9688`）**:
  - `A少女`: `idle` / `walk` / `walk2` / `dodge` / `slash`
  - `B少年`: `idle` / `walk` / `walk2` / `dodge` / `slash`
  - `統一ミエル`: `idle` / `walk` / `cast`
  - `east_waystone_shrine.webp`（東広場の古石門・青白い精霊ランタン）
- **本編 RPG ビルド・経済拡張（`7db1db6`）**: カード4種・武器Tier 0〜3（計840G＋霊薬45G）
- **`UNIFY-01` 本編一本化（`50fff1e` ＋ 本コミット）**:
  - `prototype-2d/index.html` を「風継ぎの段丘（水彩背景＋古石門＋全RPG機能＋全キャラ動作ポーズ）」へ統合（旧 `風見の水路` は `?legacy=1` 退避）

## 未完了・次タスク
1. **【P0】`UNIFY-01` ＋ `Batch15` 実ブラウザ最終検証**（`http://127.0.0.1:4175/prototype-2d/index.html`）
2. **【P1】本編 `game.js` へ `0V-SLICE` 演出移植**（多層斬撃弧・回避残像・蝶/鳥/日差し・敵分離）
3. **【P2】Muse `Batch14`（北側 `N1`）ZIP 回収**（推奨: 案A）

## 未検証ゲート（AI単独で合格判定しない）
- 人の試遊（`prototype-2d/index.html` で A/B 切替・歩行/回避/斬撃・ミエル回復詠唱・東古石門）
- 実機ゲームパッド / スマホ検証
- 正式な美術合格判定
