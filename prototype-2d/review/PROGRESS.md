# MOSSVALE 進捗・残課題ボード（`feat/prototype-2d-watercolor`）

最終更新: 2027-01-01 / 最新コード: 更新直前コミット

## 完了・実画面検証済み
- **`0R` 基盤**: 判定・中断保存 v2
- **スキル導入（`1042f74`）**: `.agents/skills/` エンジン非依存13スキル（`AGENTS.md` 優先）
- **背景ハイブリッド（`04A` / `04C`）**: `terrace04a_bg_a.webp`（F）＋ `terrace04c_bg_east.webp`（東）シームレス接続
- **新主人公＋統一ミエル（`9807684` → 本コミット）**:
  - `player_nb_a.webp`（A少女・既定）/`player_nb_b.webp`（B少年）
  - `companion_miel_nb.webp`（`512×512 RGBA`、瞳・頭身・線幅・塗りを `A少女`/`B少年` に完全統一。`terrace/`・本編両方 `h=94` で実画面確認済）
- **`0V-SLICE`（`0b4a5fd` → 本コミット）**:
  - `04C` 東広場ランドマーク **`east_waystone_shrine.webp`**（苔むした古石門＋青白い精霊ランタン）＋暖色ランタン・荷袋・薪・`東の古道` 道標・光輪・日差し・蝶・鳥
  - 実戦稼働（`E1`・敵分離 `minSep=48`・3段コンボ・ヒットストップ `44/75ms`・トラウマシェイク・多層斬撃弧・回避残像・Web Audio SFX）
  - 検証: `terrace?mode=04c`（`1920×1080`, 0 error / 想定404=1）、本編 `index.html`（`1280×720`, 0 error / 0 404）
- **本編 RPG ビルド・経済拡張（`rpg` スキル）**:
  - `CARD_DEFS` を 2種 → **4種**（`moss_slime` / `dew_wisp` / `wind_gale` / `stone_ward`、最大2枠で6通り）
  - `WEAPON_TIERS` を Tier 0〜3（計 `840G` 消費先＋霊薬 `45G` 購入）へ拡張、`SAVE_VERSION=2` 互換維持
- **北側下図（`792acd0`）**: `terrace05_north_layout.png`＋縦パン `cam.y: 880..1350` 実装済

## 未完了・次タスク（優先順）
1. **【P1 キャラ動作】`A少女`/`B少年` の一枚絵スライド解消**（待機・歩行・斬撃・回避の描き分け or `CHARACTER_RIG_SPEC.md` パーツ分割リグ）
2. **【P1 本編統合・世界変化】`1A` 配達→浄化→橋に人が戻る** ＋ 本編 `prototype-2d/index.html` の地面統合（現在は旧 `bakeTerrain()`）
3. **【P2 仕上げ】東の古石門の足元馴染ませ**（わずかな草スカート/暖色トーン調整）
4. **【P2 マップ】`Batch14`（北側 `N1`）ZIP 回収**（Muse 生成済・推奨: 案A）

## 未検証ゲート（AI単独で合格判定しない）
- 人の試遊（`0V-SLICE` 手触り・面白さ）
- 実機ゲームパッド（切断・2台接続）
- 実機スマホ（回転・マルチタッチ）
- 正式な美術合格判定
