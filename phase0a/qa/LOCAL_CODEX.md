# Phase 0A — ローカル実機でWebGL検証（Codex担当）

正式設計・品質ゲートを変更しない。簡易描画は正式な美術・性能評価に使用しない。
Windows PCの既存ChromeまたはEdgeを新規テスト用プロファイルで起動し、実際のゲームcanvasからWebGL2・レンダラー情報を取得する。GPU設定や個人用ブラウザの設定は変更しない。

## ローカルCodexへの依頼
このリポジトリをチェックアウトしているローカルCodexに次の内容を一度依頼する。

> AGENTS.mdとdocs/v1/QUALITY_GATE.mdを読み、phase0a/qa/LOCAL_CODEX.mdの手順でPhase 0Aの実機検証を実行。ゲーム実装や設計には着手しない。実WebGL2とGPUを確認し、両解像度の画面・report.jsonを取得して、失敗した場合もその原因を報告。画像は自動で公開リポジトリに登録せず、結果と保存先を教えてください。美術の合格は宣言しない。

## 実行手順
PowerShellでリポジトリのphase0aディレクトリへ移動。Node.js 22.12以上を前提とする。既存のブラウザを使用するため、Chromium本体の追加ダウンロードは不要。

1. npm ci
2. npm install --no-save --package-lock=false playwright
3. 別ターミナルで npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
4. node qa/webgl-check.cjs
5. 一時ディレクトリ mossvale-webgl-* に生成されたreport.jsonとPNGを確認。撮影した場所とファイルを報告。
6. Viteを停止し、git statusで意図しない変更がないことを確認。

動画が必要な場合は、Playwrightのffmpegをインストール（npx playwright install ffmpeg）し、実行前に $env:MOSSVALE_QA_VIDEO='1' を設定。動画は操作検証用証跡。本スクリプトのフレーム時間は10秒の静止場面の参考値であり、最大交戦時30秒の本番測定の代替ではない。

Chrome/Edgeを選択する場合は $env:MOSSVALE_QA_CHANNEL='msedge' （または chrome）。任意で MOSSVALE_QA_URL を設定できるが、既定はローカル起動。サイトの認証を迂回しない。

## 判定
- WebGL2実描画、GPU識別、2解像度・3地点・2カメラ・2人物方式の証跡取得が目標。
- ソフトウェアGPUやGPUを確認できない場合は未検証として扱う。
- W入力前後とEsc状態を保存するが、人の試遊、実パッド、戦闘、独立美術レビューは未検証。
- 結果を既存設計・調査資料と照合し、問題を特定してから修正。次工程は品質ゲート通過まで開始しない。
- 一時ディレクトリの画像・ログはプライバシーと公開範囲を確認するまで公開リポジトリへ追加しない。
