# R2 Helium 判定 — 採用・保留・タスク仕様

**判定者**：Gemini Helium（開発ディレクター）  
**対象レビュー**：`loop/R2_claude.md`（Claude Sonnet 実プレイ）＋ Helium 静的コードレビュー（`QA-01`〜`QA-07`）  
**基準コミット**：`feat/prototype-2d-watercolor` @ `091d159`

> **並行作業注記**：プロデューサー指示による美術・縮尺改善（`ART-01` / `ART-02`）が独立ワークツリー（Hydrogen `share`）で進行中。`R2-05`（`QA-04` ボス当たり判定ズレ・再出現リセット）と `R2-07`（ボス色味強化＋性能改善 `QA-05`）は `ART-01` / `ART-02` 側に含めて解消予定。マージ競合を避けるため、下記の `R2-FIX-1〜3` は `ART-01` / `ART-02` 統合直後に 1タスク＝1コミットで順次適用する。

---

## 判定サマリー（採用：最大3件）

| ID | 重大度 | 判定 | 統合対象 | 要旨 |
| :--- | :---: | :---: | :--- | :--- |
| **R2-FIX-1** | 高 | **採用（1/3）** | `R2-02`, `R2-03`, `R2-06`, `QA-01`, `QA-02` | モーダルの一時停止統一、`blur`上書き防止、死亡中セーブ回避＆`loadGame()` 検証強化 |
| **R2-FIX-2** | 高 | **採用（2/3）** | `R2-01` | XP曲線・依頼報酬XP・レベル差減衰の再調整（30秒Lv4暴走の解消） |
| **R2-FIX-3** | 中 | **採用（3/3）** | `R2-04`, `R2-07`, `QA-06` | 小屋工房 `[F]` 優先度修正、ミエル引っ掛かり復帰、初期HTML旧名清掃 |
| `R2-05` / `QA-04` | 中 | **`ART-02` で解消** | `ART-02` | `enemyHitCenterY(e)` 共通化、大苔スライム再出現時の `attackCd` 等リセット |
| `QA-05` / ボス色味 | 中 | **`ART-01`/`02` で解消** | `ART-01`, `ART-02` | `waterPattern` 再利用、大苔スライム色調オフスクリーン事前キャッシュ |
| `QA-03` | 中 | **保留（R3）** | — | `lostpointercapture` 追加、モバイル簡易HUDの霊薬ボタン追加 |
| `R1-04`〜`06` | 中 | **保留（R3以降）** | — | 技1/2/3差別化、露ボタル中距離AI・敵分離、看板/宝箱の小発見 |

---

## Hydrogen 向けタスク仕様（1タスク＝1コミット）

### タスク 1：`R2-FIX-1` モーダル一時停止・`blur`保護・セーブ破損/HP0耐性
- **コミットメッセージ案**：`R2-FIX-1: Pause on bag/quest modals, guard blur overwrite, and harden save/load`
- **対象ファイル**：`prototype-2d/src/game.js`
- **仕様**：
  1. `openBagModal()` と `openQuestModal()` の冒頭で `setPaused(true, "bag" | "quests", false)` を呼ぶ（工房モーダルと同じ一時停止契約に統一）。
  2. `window.blur` / `document.visibilitychange` では、`!ui.modal.classList.contains("hidden")` のとき `setPaused(true, reason, false)` として **既存モーダルを上書きしない**。
  3. `saveGame()` / `serializeSave()`：`state.player.downTimer > 0 || state.player.hp <= 0` の間は保存をスキップ（安全復帰前 `hp: 0` を書き込まない）。
  4. `loadGame()`：`Object.assign(state.player, d.player)` を廃止し、数値フィールドごとに `Number.isFinite` と下限/上限クランプを適用：
     - `x`, `y` が非有限または `isBlocked(x, y)` なら `(696, 668)` へ復帰。
     - `hp <= 0` なら `maxHp` へ補正。
     - `quests` は `defaultQuests()` を土台に、各 `id` が一致し形式妥当なものだけ `cur` / `done` をマージ。
- **受入基準**：
  - 敵に隣接して `B` / `Q` を開いて5秒放置しても HP が減らない。
  - `B` / `Q` / 工房表示中の `blur` でモーダル内容が一時停止画面に書き換わらない。
  - 死亡演出中の `Esc` → リロードで HP > 0 で再開できる。
  - `localStorage` に `x: NaN` や `hp: 0` を入れても安全地点・正常HPで起動する。

### タスク 2：`R2-FIX-2` XP・成長曲線の再調整
- **コミットメッセージ案**：`R2-FIX-2: Rebalance quest XP, nextXp curve, and level-difference scaling`
- **対象ファイル**：`prototype-2d/src/game.js`
- **仕様**：
  1. 初期 `nextXp` を `90 → 140`、レベルアップ倍率を `×1.60 → ×1.70`。
  2. 依頼報酬XPを抑える：`slime` `80 → 40`、`party` `85 → 45`、`windmill` `140 → 70`。
  3. `defeatEnemy()` 内でレベル差減衰：`p.lv - e.lv >= 2` のとき獲得XPを `Math.max(4, Math.round(e.xp * 0.5))`。
- **受入基準**：
  - 初回30秒〜1分の通常戦闘＋依頼1件程度で Lv4 に暴走せず Lv1〜2 に留まること。
  - Lv2〜3 時点で大苔スライムに挑んでも、回避なしだと HP が大きく削られること。

### タスク 3：`R2-FIX-3` 工房 `[F]` 優先度・ミエル復帰・初期テキスト清掃
- **コミットメッセージ案**：`R2-FIX-3: Prioritize workshop interact near hut, prevent Miel stall, clean old label`
- **対象ファイル**：`prototype-2d/src/game.js`、`prototype-2d/index.html`
- **仕様**：
  1. `dHut <= 90` かつ `c.joined === true` のときは、距離比較に関わらず **`workshop`（小屋の工房）を最優先** にする（未加入時は近い方を優先）。
  2. 同行中のミエルがプレイヤーから `> 220 U` 離れている（橋西端などで引っ掛かった）場合、プレイヤー後方 `(-48, 8)` 付近の非ブロック位置へ安全復帰させる。
  3. `prototype-2d/index.html` の `#interact-pill` 初期テキスト `[F] レンと話す` を `[F] ミエルと話す` へ修正。
- **受入基準**：
  - ミエル同行中に小屋前へ立つと確実に `[F] 小屋の工房を使う` が表示・起動できる。
  - 橋を渡った後にミエルが西端に取り残されず追従する。

---

## 完了後の引き継ぎ
- Hydrogen は `ART-01` / `ART-02` の統合後に上記3コミットを実施し、`prototype-2d/loop/R2_hydrogen.md` に SHA・`node --check` 結果・未検証事項を記録。
- 続けて [テストプレイ用](conversation://d460f1ec-fc6d-45a7-ab18-d182cfb2e100)（Claude Sonnet）で R3（実機検証：F5リロード永続化、霊薬実使用、美術・縮尺評価含む）を実行する。
