# MOSSVALE 進捗・残課題ボード（`feat/prototype-2d-watercolor`）

最終更新: 2027-01-01 / **`1A-SHRINE`（ボス撃破後の古石門・癒やしの泉・`JUST!`回避引き締め・武器Tier別斬撃色・重複立て札撤去）検証済**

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
- **本編 `prototype-2d/index.html`（`UNIFY-01` ＋ `UNIFY-02` ＋ `COMBAT-REWORK` ＋ `LUNAMAX-FIX` ＋ `1A-SHRINE`）**:
  - 全 RPG 機能（依頼・宝箱・採取・4種カード/T3武器工房・ミエル同行回復・大苔スライムボス・パッド/スマホ操作）を新水彩L字ワールド上で稼働
  - 演出移植: 多層斬撃弧（武器Tier別色 `T0〜T3`）・回避残像・敵分離ステアリング（`minSep=48`）・蝶・鳥・黄金胞子・ランタン暖色/精霊ライト・地表発光オーラ予兆（`L2`）
  - 独立試遊（LunaMax / Codex `gpt-6.2-sol`, `4/10`）の P0/P1 解消（`796aebb`）＋ `loadGame()` の旧座標フォールバック `(696,668)` も修正
  - **ボス撃破後の世界変化 (`1A-SHRINE`)**: 大苔スライム撃破で古石門が黄金シアンに輝き癒やしの泉化（近づくと `+16 HP/s`・`+10 MP/s` 自然回復、`[F]` 全回復、実機で `HP 77.4→127.2 / MP 31.3→60`・`12_purified_shrine_1920.png` 確認）、東立て札の重複ベクター描画を撤去、`JUST!` 回避判定を直前窓に引き締め、「浄化」表記を通常の「倒す / 撃破!」表記へ統一

## 未完了・次タスク
1. **【P1】`1A` 配達NPC（橋を渡る住人・荷物運搬）& `TERRACE-05` 南側下段（`S1`）・西側着き場（`A`）の延長背景発注**（Muse → Google Drive 自動回収）
2. **【P2】独立試遊の再評価（LunaMax 再テスト）& 回避ポーズ接地・手描きVFX素材化検討**
3. **【P2】将来拡張**: 描画層のみ `PixiJS v8` 化・2Dパーツ分割リグ（装備外観変更）

## 未検証ゲート（AI単独で合格判定しない）
- 人の試遊（`http://127.0.0.1:4175/prototype-2d/index.html`）
- 実機ゲームパッド / スマホ検証
- 正式な美術・面白さ合格判定
