# MOSSVALE 進捗・残課題ボード（`feat/prototype-2d-watercolor`）

最終更新: 2027-01-01 / **`BATCH16 + LUNAMAX-2`（十字4面シームレス水彩世界：北N1・中央F・東古石門・南S1 ＋ 配達人トーマ ＋ LunaMax `6/10` 残課題解消）検証済**

## 完了・実画面検証済み（`1920×1080` / `0 404`・`favicon.ico`含む / `0 error`）
- **`0R` 基盤**: 判定・中断保存 v2（**前方互換マイグレーション対応**：旧10体セーブ→新13体/9ノードをエラーゼロでロード）
- **納品パイプライン**: Muse → Google Drive 非共有フォルダ `MOSSVALE`（`1KWkQ3RnTMZhiMJoBpHlwKrU_Zn-FNCc1`）→ `gdrive` CLI 自動回収（承認/手動DLゼロ）
- **背景ハイブリッド（十字4面シームレス接続：`X:310..2400, Y:520..2217`）**:
  - 中央 `F`: `batch11/terrace04a_bg_a.webp`
  - 東 `古石門`: `batch12/terrace04c_bg_east.webp` ＋ `east_waystone_shrine.webp`
  - 北 `N1`: `batch14/terrace05_bg_north.webp`（案A、`Y:1030..1120` 縦フェザー）
  - **南 `S1` (`Batch16`)**: `batch16/terrace05_bg_south.webp`（**案B採用**、`seam320_mean=1.96`, `Y:1550..1660` 縦フェザー、NE/SE 余白 `cameraVoidFailures: []`、`15_south_s1_clearing_1920.png` 目視確認）
- **統一キャラ群（全16枚 `512×512 RGBA`, `anchorY=0.9688`）**:
  - `A少女` / `B少年`: `idle` / `walk` / `walk2` / `dodge` / `slash`
  - `統一ミエル`: `idle` / `walk` / `cast`
  - **`配達人トーマ` (`Batch16`)**: `idle` / `walk` / `walk2`（橋〜分岐広場を荷物運搬で往来・`[F]` 会話案内、`13_plaza_courier_1920.png` で3キャラ画風一致確認）
- **独立再試遊（LunaMax / Codex `gpt-6.2-sol`）**: **`4/10` → `6/10`（+2）**、P0 再現 `0/3`、右上の緑余白/重複立て札/宝箱/泉回復/セーブ保持すべて通過。残課題（すべて解消・検証済）:
  - **P1**: 予兆外縁に深紅アンバー縁を追加・ボス強攻撃 `2.05×`・`チャンス! 1.5x` を頭上 `y-142` へ拡大＆足元黄金リング表示（`15`/`16` 確認）
  - **P2**: `favicon.ico` インラインSVG化（404/コンソールエラー完全0）・復帰時 `targetId = null` ＆画面外ターゲットバー非表示・風車透過 `0.56→0.34`
- **表記統一**: 「浄化」表記を通常の「倒す / 撃破!」系へ統一済（`5a511e9`）

## 未完了・次タスク
1. **【P1】`TERRACE-05` 西側着き場（`A`）の延長背景発注**（Muse → Google Drive 自動回収）＋ **配達ミニ依頼の追加**
2. **【P2】LunaMax 3回目検証**（`6/10` → さらなるスコア向上と実機相当チェック）
3. **【P2】将来拡張**: 描画層のみ `PixiJS v8` 化・2Dパーツ分割リグ（装備外観変更）

## 未検証ゲート（AI単独で合格判定しない）
- 人の試遊（`http://127.0.0.1:4175/prototype-2d/index.html`）
- 実機ゲームパッド / スマホ検証
- 正式な美術・面白さ合格判定
