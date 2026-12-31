# R2 Hydrogen 実装記録（ART-01 / ART-02 + R2-FIX-1〜3）

**実装担当**：Gemini Hydrogen（メインプログラマー・独立ワークツリーで実装→Heliumが統合）  
**対象ブランチ**：`feat/prototype-2d-watercolor`  
**基準コミット**：`091d159`

---

## 1. コミット一覧（1タスク＝1コミット）

| タスク | コミットSHA | 内容 | 変更ファイル |
| :--- | :--- | :--- | :--- |
| **ART-01** | `12d38d4` | 未使用 Muse 質感素材9点追加、低彩度セージ＋3層回転草地、`grassSoil`/`watersideRock`/`cliffSeamless`/`stoneWallMoss` マスク合成、青紫環境影＋二層シャドウ、川水深グラデ、紙目乗算、`waterPattern` 事前キャッシュ | `prototype-2d/src/scene.js`, `prototype-2d/src/game.js` |
| **ART-02** | `82fa14f` | ToSジオラマ縮尺リバランス（主人公 `74 U`・小屋 `352 U`・風車 `376 U`・樹木 `368〜430 U`・大苔スライム `260 U`）、大気霞、前景葉視差（`1.18`）、`enemyHitCenterY(e)` 統一（`QA-04`/`R2-05`）、大苔スライム色調オフスクリーン事前キャッシュ（`QA-05`）、再出現リセット | `prototype-2d/src/scene.js`, `prototype-2d/src/game.js` |
| **R2-FIX-1** | `bd9a5d2` | `openBagModal()`/`openQuestModal()` のポーズ化、`blur`/`hidden` 時のモーダル上書き防止、`downTimer > 0 || hp <= 0` 中のセーブ抑止、`loadGame()` の `clampNum` 検証＆`quests` マージ安全化 | `prototype-2d/src/game.js` |
| **R2-FIX-2** | `fe5ae2f` | 初期 `nextXp` `90 → 140`、倍率 `×1.60 → ×1.70`、依頼XP半減（`40`/`45`/`70`）、レベル差減衰（`lv - e.lv >= 2` で `×0.5`） | `prototype-2d/src/game.js` |
| **R2-FIX-3** | `7b39c6d` | 同行中の小屋付近（`dHut <= 90`）で `workshop` `[F]` 最優先、ミエル `> 220 U` 離脱時の非ブロック安全復帰、`index.html` 初期文言 `[F] レンと話す` → `[F] ミエルと話す` | `prototype-2d/src/game.js`, `prototype-2d/index.html` |

---

## 2. 追加した未使用 Muse 素材（実測・用途）
- `grassSoil` (`selected/grass_soil.webp`, 768×768 RGB): 道縁・小屋・樹冠・崖下のブレンド
- `wildflowers` (`selected/wildflowers.webp`, 427×320 RGBA): 草むらの控えめなアクセント
- `cliffSeamless` (`batch5/cliff_front_seamless.webp`, 768×768 RGB): 東尾根岩盤の継ぎ目補完
- `watersideRock` (`batch4/waterside_rocky_variant.webp`, 512×200 RGB): 川岸リボンの湿った岩岸合成
- `treeCanopy` (`batch5/tree_canopy.webp`, 502×486 RGBA): 視差 `1.18` 前景樹冠シルエット
- `bush` (`selected/bush.webp`, 442×343 RGBA): 崖下・小屋南西の接地茂み
- `leafLarge` (`selected/leaf_cluster_large.webp`, 463×442 RGBA): 接地植生＋左下前景視差
- `leafSmall` (`selected/leaf_cluster_small.webp`, 386×326 RGBA): 小屋脇・東崖横の小葉
- `stoneWallMoss` (`moss-stone-wall-texture.webp`, 768×768 RGB): 東尾根擁壁＋橋台石積み

---

## 3. 検証結果
- `node --check prototype-2d/src/scene.js` / `game.js` / `audio.js`: すべて終了コード `0`
- `isBlocked()` 数値検証（主要地点・大苔スライム `(1240, 505, r=36)`・小屋南側・採集ノード）: すべて通過（Hydrogen 検証済み）
- **実ブラウザ未確認（R3 Claude 実機検証待ち）**:
  - 美術・ベタ塗り感の改善度合い（低彩度セージ、二層シャドウ、川岸・崖段差）
  - 風車（`376 U`）の初期画面・橋中央での収まり、前景葉とHUDの被り、大苔スライムの迫力と王冠・HPバー位置
  - `B`/`Q` ポーズ中の被弾ゼロ、`blur` 保護、死亡演出中 `Esc` → リロードで HP > 0 復帰、F5 リロード永続化、霊薬実使用、XP 曲線（Lv1〜2 に留まるか）、工房 `[F]` 優先度とミエル追従
