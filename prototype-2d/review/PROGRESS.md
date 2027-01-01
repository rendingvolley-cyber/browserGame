# MOSSVALE 進捗・残課題ボード（`feat/prototype-2d-watercolor`）

最終更新: 2027-01-01 / **Google Drive `gdrive` 自動納品パイプライン開通**・`Batch14`/`Batch15` 全統合済

## 完了済み
- **`0R` 基盤**: 判定・中断保存 v2
- **スキル導入（`1042f74`）**: `.agents/skills/` エンジン非依存13スキル（`AGENTS.md` 優先）
- **納品パイプライン改善（本コミット）**: Muse → Google Drive 非共有フォルダ `MOSSVALE`（`1KWkQ3RnTMZhiMJoBpHlwKrU_Zn-FNCc1`）→ `gdrive` CLI で直接取得・SHA-256照合（手動DL・GitHub承認ともにゼロ）
- **背景ハイブリッド（`04A` / `04C` / `Batch14`）**:
  - `batch11/terrace04a_bg_a.webp`（中央 F）
  - `batch12/terrace04c_bg_east.webp`（東・古石門広場）
  - **`batch14/terrace05_bg_north.webp`**（北側高台 `N1`・案A採用、`1920×1080`、SHA-256一致、`seam_mean_diff=1.79`）
- **統一キャラ群（`batch13_hero_nb/`、全13枚 `512×512 RGBA WebP`, `anchorY=0.9688`）**:
  - `A少女`: `idle` / `walk` / `walk2` / `dodge` / `slash`
  - `B少年`: `idle` / `walk` / `walk2` / `dodge` / `slash`
  - `統一ミエル`: `idle` / `walk` / `cast`
  - `east_waystone_shrine.webp`（東広場の古石門）
- **本編 RPG ビルド・経済拡張（`7db1db6`）**: カード4種・武器Tier 0〜3（計840G＋霊薬45G）
- **`UNIFY-01` 本編一本化（`50fff1e` / `35365aa`）**: `prototype-2d/index.html` 統合済（旧 `風見の水路` は `?legacy=1` 退避）

## 未完了・次タスク
1. **【P0】`UNIFY-01`＋`Batch15`＋`Batch14`（北 `N1` 縦継ぎ目）の実ブラウザ最終検証**
2. **【P1】本編 `terrace-world.js` へ北側 `N1` プレート拡張＋`0V-SLICE` 演出移植**（多層斬撃弧・回避残像・敵分離・蝶/鳥/日差し）
3. **【P2】`TERRACE-05` 南（`S1`）・西（`A`）延長プレート発注**（Drive納品）

## 未検証ゲート（AI単独で合格判定しない）
- 人の試遊（`prototype-2d/index.html`・`terrace?mode=04c`）
- 実機ゲームパッド / スマホ検証
- 正式な美術合格判定
