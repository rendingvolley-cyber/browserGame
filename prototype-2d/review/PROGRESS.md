# MOSSVALE 進捗・残課題ボード（`feat/prototype-2d-watercolor`）

最終更新: 2027-01-01 / **`LUNAMAX-FIX`（P0復帰ソフトロック・右上余白・宝箱引っ掛かり・ボス/集団テンポ修正）検証済**

## 完了・実画面検証済み（`1920×1080` / `0 404 / 0 error`）
- **`0R` 基盤**: 判定・中断保存 v2
- **納品パイプライン**: Muse → Google Drive 非共有フォルダ `MOSSVALE`（`1KWkQ3RnTMZhiMJoBpHlwKrU_Zn-FNCc1`）→ `gdrive` CLI 自動回収（承認/手動DLゼロ）
- **背景ハイブリッド（3面シームレス接続）**:
  - 中央 `F`: `batch11/terrace04a_bg_a.webp`
  - 東 `古石門`: `batch12/terrace04c_bg_east.webp` ＋ `east_waystone_shrine.webp`
  - 北 `N1`: `batch14/terrace05_bg_north.webp`（案A、`Y:1030..1120` 縦フェザー継ぎ目目視不可）
- **統一キャラ群（`batch13_hero_nb/`、全13枚 `512×512 RGBA`, `anchorY=0.9688`）**:
  - `A少女` / `B少年`: `idle` / `walk` / `walk2` / `dodge` / `slash`
  - `統一ミエル`: `idle` / `walk` / `cast`
- **本編 `prototype-2d/index.html`（`UNIFY-01` ＋ `UNIFY-02` ＋ `COMBAT-REWORK` ＋ `LUNAMAX-FIX`）**:
  - 全 RPG 機能（依頼・宝箱・採取・4種カード/T3武器工房・ミエル同行回復・大苔スライムボス・パッド/スマホ操作）を新水彩L字ワールド上で稼働
  - 演出移植: 多層斬撃弧・回避残像・敵分離ステアリング（`minSep=48`）・蝶・鳥・黄金胞子・ランタン暖色/精霊ライト・地表発光オーラ予兆（`L2`）
  - 独立試遊（LunaMax / Codex `gpt-6.2-sol`, `4/10`）の P0/P1 解消:
    - **P0**: 復帰座標を旧 `(696,668)` → `TW.SPAWN (950,1350)` へ修正（復帰後 `dx=+103.9` 移動確認、ミエル同行再配置）
    - **P1**: `computeCam()` の東端判定順序を修正し右上未描画の緑余白を数学的に解消（`neCamVoidFailures: []`、`10_ne_corner_fixed_1920.png` 目視確認）
    - **P1**: 宝箱 `(1476,1388)` 移動・通常敵同時予兆上限 `<= 2`（`maxRegularTelegraphs: 2`）・ボス強攻撃後の `チャンス!`（2.4秒 1.5倍）・予兆序盤視認性微増（`11_lunamax_fixes_1920.png` 確認）

## 未完了・次タスク
1. **【P1】`1A` ボス浄化後の世界変化 & 配達NPC**（大苔スライム撃破で古石門が黄金シアンに輝き回復の泉化＋橋を渡る村の配達人・報奨演出）
2. **【P1】戦闘手触りの追加調整**（`JUST!` 回避判定の引き締め・武器Tier別斬撃色・回避ポーズ接地）
3. **【P1】`TERRACE-05` 南側下段（`S1`）・西側着き場（`A`）の延長背景発注**（Muse → Google Drive 自動回収）
4. **【P2】将来拡張**: 描画層のみ `PixiJS v8` 化・2Dパーツ分割リグ（装備外観変更）

## 未検証ゲート（AI単独で合格判定しない）
- 人の試遊（`http://127.0.0.1:4175/prototype-2d/index.html`）
- 実機ゲームパッド / スマホ検証
- 正式な美術・面白さ合格判定
