# R1 Hydrogen 実装記録

**実装担当**：Gemini Hydrogen（メインプログラマー）  
**対象ブランチ**：`feat/prototype-2d-watercolor`  
**基準コミット**：`36d2619`

---

## 1. コミット一覧（1タスク＝1コミット）

| タスク | コミットSHA | コミットメッセージ | 変更ファイル |
| :--- | :--- | :--- | :--- |
| **R1-01** | `6644fac` | `R1-01: Add defeat/respawn, Miel heal cooldown, and rebalance XP/enemy stats` | `prototype-2d/src/game.js` |
| **R1-02** | `18d5512` | `R1-02: Add cottage workshop modal with 3 safe crafting recipes` | `prototype-2d/index.html`, `prototype-2d/styles.css`, `prototype-2d/src/game.js` |
| **R1-03** | `80da09d` | `R1-03: Add giant moss slime mini-boss and 3rd quest Windmill Anomaly` | `prototype-2d/src/game.js` |

---

## 2. 構文チェック（`node --check`）結果

全3コミット完了後に実行：
- `node --check prototype-2d/src/scene.js` → exit `0`
- `node --check prototype-2d/src/game.js` → exit `0`
- `node --check prototype-2d/src/audio.js` → exit `0`

---

## 3. 実装内容・受入基準の確認状況

### R1-01：緊張感の回復
- **実装内容**：
  - `p.hp <= 0` 時に `downTimer = 1.2s` の戦闘不能状態を挟んで橋の西詰 `(696, 668)` へ復帰。所持金 `Math.floor(gold * 0.1)` をロストし（素材・カード・依頼は保持）、HP/MP全快＋無敵 `1.5s` を付与。
  - ミエル `[F]` 回復に `manualHealCd = 30s` と `HP <= 60%` 条件を追加。同行自動回復も `healCd = 18s`・`HP <= 50%` 以下へ調整、同行弾ダメージを `12 → 7` へ低下。
  - `nextXp` 倍率を `×1.38 → ×1.60`、`moss_slime` (`hp: 74, atk: 13, xp: 18`)、`dew_wisp` (`hp: 92, atk: 17, xp: 26`)、プレイヤーDEF軽減を `Math.round(getDef() * 0.3)` に調整。
- **確認状況**：
  - コード実装・構文チェック完了。
  - **実ブラウザ未確認（Helium / R2 Claude 確認待ち）**：15秒戦闘時のLv推移、被弾戦闘不能→復帰＆10%減額挙動、ミエル `[F]` 連続入力抑止の実動作。

### R1-02：小屋の工房モーダル
- **実装内容**：
  - 小屋戸口 `(520, 520)` 付近（半径 `90 U`）で `[F] 小屋の工房を使う` を表示。モーダル表示中は一時停止（`setPaused(true, "workshop", false)`）、`Esc` / `✕` で再開。
  - 3レシピを実装：露草の霊薬（`herbs 2 + jelly 1`、持ち物またはキー `5` で HP 55% 回復）、銅の刃（`copper 5 + 100G` → `weaponTier = 1`・`ATK +6`）、カード枠拡張（`copper 3 + jelly 4 + 80G` → `cardSlots = 2`）。
  - 持ち物（`B`）に霊薬所持数・使用ボタン・装着枠数表示、ホットバーに `[5] 霊薬` スロットを追加。`serializeSave()` / `loadGame()` で `potions`, `weaponTier`, `cardSlots`, `equippedCards` 保存と旧 `equippedCard` からの後方互換読込を実装。
- **確認状況**：
  - コード実装・構文チェック完了。
  - **実ブラウザ未確認（Helium / R2 Claude 確認待ち）**：`1280×720` / `844×390` でのモーダルおよびホットバー表示収まり、リロード後のクラフト状態永続化。

### R1-03：小ボス「大苔スライム」＋第3依頼「風車の異変」
- **実装内容**：
  - `(1240, 505)` に `giant_slime`（`lv: 3, hp: 420, atk: 20, xp: 120, gold: 110, radius: 40`）を配置。`PROPS` 衝突楕円（崖・岩・風車）と非重複であることを静的座標計算で確認済み。
  - 仮ビジュアルとして `moss_slime_idle_a / hop_a` を `h = 156 U`（約1.9倍）＋深緑ティントフィルタ＋足元金色オーラ＋王冠を描画。
  - 通常跳ね撃ち（半径 `72 U` / 予兆 `0.50s`）と HP 70%以下の大震跳ね（半径 `124 U` / 予兆 `0.85s`）の2種予兆攻撃を実装。
  - 第3依頼「風車の異変」（報酬 `160 G / 140 XP / 銅鉱石 +3`）を追加（既存セーブの `quests` 配列にも未登録時は自動補完）。撃破時は確定で `銅鉱石 +3`＋未所持カードドロップ（再出現 `45s`）。
- **確認状況**：
  - 座標非重複の静的計算および `node --check` 完了。
  - **実ブラウザ未確認（Helium / R2 Claude 確認待ち）**：視認性・2種予兆攻撃の回避感触・撃破ドロップ・右上3件クエスト欄の `1280×720` レイアウト。

---

## 4. 次の引き継ぎ
- Helium による実ブラウザ目視確認・承認後、push および Claude の R2 再プレイ確認へ引き渡し。
