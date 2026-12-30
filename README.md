# MOSSVALE — 風を運ぶ道

PCブラウザ専用のオリジナル・ソロMMORPG風RPG。

## 現行の基本設計
[統合設計 v1.0](docs/v1/PRODUCT_VISION.md) / [開発ロードマップ](docs/v1/DEVELOPMENT_ROADMAP.md) / [品質ゲート](docs/v1/QUALITY_GATE.md)

統合Phase 0A（立体フィールド・描画方式比較）から開始。以下は旧版の説明であり、現在の新設計の完成を意味しません。

---

# MOSSVALE — 風の野原

PCブラウザ向けソロ・クォータービューRPG。Phase 1の戦闘基盤は動作確認済み。現在はPhase 2の画面品質と戦闘演出を改善する段階です。

## プレイ
リポジトリ一式を取得し、`play/index.html` をPCブラウザで開きます。ビルド・ランタイム依存関係はありません。ホスティングは未設定です。
- WASD・矢印で移動、クリックで敵を優先指定
- Space長押しで通常攻撃、Qで風刻、Eで風放、Shiftで回避
- 3打目または風刻で付く印を風放で追撃
- 画面内の自動解放チェックで低操作モード

## 設計
[基本設計](docs/GAME_BLUEPRINT.md) / [数値モデル](docs/BALANCE_MODEL.md) / [レビュー](docs/DESIGN_REVIEW.md) / [Phase 1実装記録](docs/PHASE1.md) / [品質評価・自己改善ループ](docs/QUALITY_LOOP.md)

## テスト
`npm install`、`npx playwright install chromium`、`npm test`。モデル単体テストのみは `node play/model.test.cjs`。
GitHub Actionsはmainへのpush時に実行。元の `index.html` と `test.cjs` はPhase 0（Muse PNGロード・クリック・Space攻撃・討伐・再出現）の回帰用に保持する。
素材 `assets/moss_golem_idle.png` はMuse生成の1024×1024 RGB PNG（背景非透過、仮の乗算合成）。SHA-256: bcf95df6d782fabb7df5ca285485f775d8404b2dbe859207bf2268aa67c407aa。
