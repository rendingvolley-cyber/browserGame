# MOSSVALE 0R 実装・検収記録

**対象ブランチ**：`feat/prototype-2d-watercolor`（基準 `fa2224f`）  
**最新コミット**：`8487004`（`ecb92c6` / `a5d5a6b` / `c747df5` / `9e6a083` / `8487004`）  
**仕様根拠**：`prototype-2d/review/NEXT_PHASE_BRIEF.md`

---

## 1. A / B / C 1行判定（変更前 → 変更後 → 証跡 → 残件）

| 項目 | 変更前 | 変更後 | 証跡 | 残件（誠実に記録） |
| :--- | :--- | :--- | :--- | :--- |
| **0R-A 予兆と判定** | 外周描画が縦46%楕円・被弾判定は円（大技縦100Uで線外被弾） | 外周2層を足元U真円（`rx=ry=telegraphRadius`）へ統一し、開始時固定座標 `getTelegraphCenter(e)` を描画・解決で共有 | Node自動テスト **48点（`66/92/144 × 8方向 × ±2U`）＋境界＋真上 `100 U` 全PASS**、Codex静的レビュー **合格相当**、実ブラウザ `1280×720` 真円確認（`step_146_shot_4.png`） | 徒歩回避の体感（`0.85s` 余裕 `38.75 U` ≒ `0.18s`）と通常攻撃の斬線（`r=84, arc=1.55`）vs 有効角（`98+radius, 1.15`）の実プレイ比較 |
| **0R-B 中断保存・復元** | 敵/弾/予兆/CD/床ドロップ/乱数が保存外、欠損v2や縦画面ボタンのP0/P1懸念あり | `SAVE_VERSION=2` で `suspend`/`progress` 完全スナップショット復元・Mulberry32乱数・討伐世代/ドロップID重複排除・`validateV2Save` 厳密検証・全経路ブロック（`B-01`）・ダウン保持（`B-03`）・弾先行消費（`B-04`）・メニュー失敗保護（`B-05`） | Node自動テスト（v1移行・破損保持・未対応版保持・欠損v2拒否・縦画面保存拒否・`setItem`失敗保持＆再試行UI・`downTimer`復元・重複カード除外・弾先行消費）**全PASS** | `9e6a083` 後の Codex 再確認、および実ブラウザでの「床カード→閉→再開→回収→再読込」通し動画確認 |
| **0R-C 操作・停止管理** | 単押しのみ、旧方向回避、パッドメニュー操作不足、`closeModal()` が他停止理由を無視 | 保持攻撃（キー1/パッドX/タッチ斬、`skipSlot0CdTick`＋CD後評価 `C-01`）、左軸同時8方向回避＋右軸照準＋LT霊薬/Select袋/RT依頼＋モーダル内操作＋`activePadIndex/Id` 切断検知（`C-02`）、独立マルチタッチ、`pauseReasons` Set 管理 | Node自動テスト（`pauseReasons` 維持・`C-01`/`C-02` 構造確認）**全PASS**、実ブラウザ（`Digit1` 1.0s保持で3回連続発動、`1280×720`/`1920×1080`/`844×390`/`640×360`、コンソールエラー `0`・404 `0`） | `8487004` 後の Codex 再確認、**実パッド切断/2台接続**、**実スマホ回転/マルチタッチ**、無編集動画（10s/30s）とフレーム時間中央値/p95 |

---

## 2. コミット一覧
- `870c14f`: `Docs: Add Astra v2 review, improvement design, roadmap v2, and 0R brief`
- `ecb92c6`: `0R-A: Align danger telegraph outer rings with circular foot-U hitboxes`
- `a5d5a6b`: `0R-B: Implement full snapshot suspend/resume save with idempotent rewards and error safety`
- `c747df5`: `0R-C: Add hold-to-attack, full gamepad flow, independent multitouch, and pause-reason set`
- `9e6a083`: `0R-B2: Block overwrite on load error, validate v2 schema, fix down/projectile/menu save`
- `8487004`: `0R-C2: Enforce exact 0.34s hold-attack CD and track active gamepad identity`

## 3. 総合判定
**`0R` 条件付き実装完了（正式合格には実機必須証跡が残るため保留）**
- 自動テスト（19項目）: **TOTAL FAILURES: 0**
- 構文チェック（4ファイル）: **すべて exit 0**
- 実ブラウザ（`c747df5`・4解像度）: **エラー 0 / 404 0**
- 独立静的レビュー（Codex `c747df5`）の指摘 **P0×1 + P1×6** は `9e6a083` / `8487004` で全件修正済み。
