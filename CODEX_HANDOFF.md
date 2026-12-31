# 再評価と方式変更 R12（最新）
ユーザーの指摘によりR10/R11も美術不合格。実WebGL2 720pで両案27枚・14地点・エラー0を取得し実画像を確認。R10は均質な草地と単純な小屋、疎な装飾、人物の魅力不足が残る。R11では岩壁が黒帯化し、幹と葉群が分離して不自然になったため退行。配信・main統合しない。自動試験の成功を美術品質と混同しない。従来の仮3D＋テクスチャの連続微調整は停止。
- Muse batch6に新規の人物案・独立した崖モジュール・小屋・橋パーツを直接発注済（同一スレッド）。追加課金なし。納品待ち。原作の固有コンテンツは複製しない。
- R12 qa/phase0a-r12-relief-method 36788b698ed5cdbe28f4306b2fd7341f00ff7548 は既存自作Muse小屋原画を変形可能な分割深度メッシュへ投影する方式の試作。同一地点・画角で箱形3Dと比較できる切替。背景一枚絵・単純な平面貼り付けではないが、近似的なレリーフであり実機評価必須。位置、遮蔽、影、絵の歪みを確認。ビルド成功、CI 52904240901。R11を比較対照として保持した枝なのでR12全体品質は未承認。基準画面に届かないなら4〜5回の上限・再設計ルールに従い停止し根因を再検討。
- 公式サイトR7は旧比較版。現在の品質で完成宣言・公開更新を行わない。ユーザーに毎素材の承認を要求しない。正式な0Aの独立評価・実GPU・人のプレイ未実施。 

# 構図の再試作 R10/R11（最新、2026-12-31）
- ユーザーからR7の画面がToSの魅力を満たしていないとの不合格指摘。素材の個別入替を目的にせず、ART_BLUEPRINTと03_TOS_EVIDENCEを基準に画面全体を再構成。元のR7 Siteを保全、R8/R9も比較証跡のみで正式合格ではない。R8 CI両解像度成功（52901429242）、美術未合格。
- Muse batch4 17点、batch5 30点の原画/比較/READMEを取得しLibraryに保全。batch5構図Bを制作目標として選定、完成絵を背景に使わない。人物設定3案は生成枠で未納品、分離樹は1種のみ。木橋、植生、岩崖、屋根、樹冠を選別・縮小加工済み。Codex内蔵画像生成なし。
- R10 qa/phase0a-r10-composition 3974fafe4db99d12794c403af754f94258d1817f / 実WebGL CI 52902836809：曲がる水路、非対称起伏、群落配置、実3Dの作業小屋、暖光と青紫環境光、弱透視を初期表示。ローカルビルドと経路サンプル成功。
- R11 qa/phase0a-r11-relief 6cf9bd9795c15289e5c8124c07fda49429f03a72 / CI 52903302735：B案に向けて水路を深くし、実地形の露出岩肌・橋の支持構造・幹＋分離樹冠を追加。ビルド成功。制作目標画像はブランチ phase0a/qa/scene-target-b.webp、比較資料は ART_R10_COMPOSITION.md と ART_R11_TARGET.md。両案の実画面合否未判定。次は固定地点の実WebGL証跡を比較し採否、その後人物原型を改良。既存ゲーム固有素材・UI・地形は複製しない。ユーザー逐次確認不要。

# R8/R9 継続メモ（2026-12-31）
- R7は公開済み（Site version 7）。R8 main b6d9e57a8043312919463bcbbf2379d48487b431 は人物3方式比較試作、ビルド成功、Asset integration test 52901429280成功。実画面CI 52901429242 は実行中。完了後に実画像を確認し重大な退行がない場合のみ配信する。R7の公開版を保持。
- R9影比較候補は qa/phase0a-r9-shadows ブランチ bc3787962ce41110d54833aa07148b38b1d40adc、CI 52901669228 実行中。R8と同じ画面/地点で影だけ比較し、見栄えと接地の改善を確認してから採否決定。mainに未マージ。ローカルビルド成功。
- Muse batch4 を同一制作スレッド https://muse.ai/thread/9ba0ccc4-5a97-4362-9f55-0df0ec7ebfdf に直接発注：橋板材、水際湿土、植生3分類×3案以上。納品待ち。候補をまとめて検品して組み込み、素材単位の承認は求めない。人物batch3原画ZIP保全済み。
- 人物素材の斜め姿勢は左右で同方向に見え、前後歩行アニメは弱い。同じキャラの装備変更・攻撃は手描き版未対応。骨格方式は拡張性の比較対象。美術評価は未合格。次回は証跡から方式選定、橋・水際・光影・配置密度の改善へ。

# R8 — Muse人物方式の比較試作

R7のCI 52870117320は1280×720・1920×1080とも成功、各16画面、14地点、記録上エラーなし。WebGL2/SwiftShaderであり実GPU性能は未検証。Site version 7 配信成功。
R7の実画面レビュー：地面の明瞭な帯、樹冠の箱形、暗い骨格スプライトは改善。樹木・風車の円形の硬い代理影、橋の単調な木材、水際の直線形、風景の均質な密度が未達。風車を承認扱いしない。
Muse batch3の3案比較と8方向×待機、3方向×4歩行原画を受領（26点、完全原画ZIPはLibraryに保全）。透過と足線を実測、採用候補20点を256px WebPに変換し使用。原画・比較用は別保管。俯角と縮尺、方向名を維持し、足線をワールド接地原点へ合わせた。骨格3D、骨格由来2D、手描き2Dの3方式比較を追加。手描き2Dの装備変形・攻撃は未対応、斜めの見分け・前後歩行差は弱い。斜め・左歩行未制作なので待機絵で代用し、正式採用しない。
ビルド成功。CIでは3方式の静止画、8方向の実キー入力、従来の往復を採取する。人間評価・GPU・美術品質は未合格。次はR8の画面と方向別動画を確認し、人物方式決定と環境の影・構図改善を優先。追加の職業・戦闘コンテンツ量産はしない。

# R7 — 素材第2バッチ・視認性改善候補

- R6: Site version 6 配信成功。実WebGL2 CI 52868475696 の2解像度が成功。720p 16枚・14地点往復・エラー0、GLB READY。R6美術は未承認。入口で樹幹が人物を隠す、2D人物の色が極端に暗い、灰色の丸い岩・地面の均質性が課題。
- Muse batch2: 4分類×3案、11点の原画＋候補・検品4+2枚（17ファイル）を取得。草地・石材の境界平均色差は0.15/255以下。立石は今回は不採用。10点の比較候補をWebP加工、ハッシュ台帳を保存。画像生成はMuseのみ。
- R7: 草地・石垣材を更新、固定角用樹木の全体絵と立体衝突・影代理を合わせ、岩群・水際の草花を統合。2D人物は線形色空間のレンダーターゲットをそのままDataTextureとして使用し二重変換を回避。遮蔽時に樹木全体を透過。簡易描画時の従来方式は保持。風車は維持し品質認定はしない。
- ローカルViteビルド成功。R7のブラウザ結果・美術・ゲームパッド実機・GPU・戦闘の体感は未検証。R6の公開版を保持し、R7をCIで確認してから候補を配信する。原画比較・実画面・人のプレイ評価は別の工程。素材ごとのユーザー承認は不要。

# 最新継続記録 R6（2026-12-31、旧記録より優先）
- R5 325c5811: Museの比較候補から12点を加工、統合。両解像度の実WebGL2 CI成功（52867465114）。720pと1080p画像レビューで地表の反復と樹冠欠けが残り、美術未合格。実GPUは未測定。サイト配信はR3版のまま。
- R6: R4地表とR5素材を混合、樹冠方式・遮蔽を見直す。Muse人物案から共通骨格17関節・6クリップの試作GLBを制作（480姿勢の数値試験成功）。3Dと同一骨格の8方向スプライトを統合、剣/弓と衣装色の切替を追加。ローカルビルド成功。R6 CI 52868475696 / 52868475734 の結果・画面の外観は未確認、正式採用しない。
- R6 CIは既存の14地点・移動テストを維持し、人物のGLBロード、弓・衣装色の比較証跡を追加。結果を確認し、欠点があれば次の方式を検討。正式ゲート前に量産しない。
- MuseとGitHubで素材を受け渡す。専用ブランチ muse/phase0a-art-batch1 を作成済み、Muse連携はテキストの登録のみ対応。READMEを登録依頼済み、原画22点はZIPで受領し、MOSSVALE_Muse_Art_Batch01.zip として保全済み。採用候補12点はmainに登録済み。追加の書き込みデプロイキーは付与しない。Codex内蔵画像生成は使わず、Museに複数案を作らせて比較。風車も美術合格扱い禁止。ユーザー確認は重要な人間評価にまとめる。

# Codex 引き継ぎ｜MOSSVALE

## 最新の継続記録（2026-12-31、R3）
- 正式美術補遺は docs/v1/art/ の4文書。0A-1 の通路・構図を実装し、ゲーム版 98decb3cff277a2335200c7c66779fce18ee5b76 を [同じサイト](https://mossvale-phase0a.thelciws.chatgpt.site/) のバージョン5に配信済み。アセット読み込み・ビルド成功。新規画像生成なし。
- 壁を2区間に分割し幅3mの開口を通路に一致。水路・尾根を分岐。東詰・水路の比較点を追加。風車の画像・光・カメラ・人物は維持。敵AIは未実装。
- [描画と往復検証（実行中）](https://github.com/rendingvolley-cyber/browserGame/actions/runs/52864192528) の結果を取得してから0A-1を判定。詳しくは phase0a/qa/ART_LAYOUT_R3.md。未実施の独立評・人の試遊・実GPU性能を合格扱いしない。0A-2以降へ進む前に通路の結果・実画面を確認。

## 最新状況（2026-12-31、以下の旧記録より優先）
- 正式設計と品質ゲートを変更せず、統合Phase 0Aを継続。現在のゲーム本体: 555fb885455ad2f367d2cf0afafbfac676bd9807。既存プレビュー https://mossvale-phase0a.thelciws.chatgpt.site/ に石垣R2を配信済み。
- 新規画像生成はAGENTS.mdのMuse直接依頼に従う。今回の風車と石材はMuseにブラウザで直接依頼して保存した独自素材。Codex内蔵画像生成は使わない。
- R1のWebGL2描画で風車は問題が目立たないとのユーザー所感のみ（品質未承認）、石垣は不合格。R2で分離した板絵を地形追従の連続3Dメッシュ＋Muse石材UVに置換。風車・道標・衝突判定・カメラは変更なし。両解像度・24枚の比較をChromium/SwiftShaderで取得し、隙間・向き・接地の改善を確認。影は実形状から生成。色が暗い、反復が目立つ点は残り、美術採用は保留。
- CI [R2](https://github.com/rendingvolley-cyber/browserGame/actions/runs/52861125451)、詳細は phase0a/qa/MUSE_PROPS_R2.md と phase0a/qa/muse-r2-webgl-report.json。WebGL2描画・素材読み込み・操作の自動検証は成功。実GPU性能・人の試遊・独立評価は未検証。Phase 0A合格ではない。次は石垣をユーザー確認し、未達の主要仮図形・木・地形・人物の統一を問題単位で改善する。

## 最初に読む文書
AGENTS.md、docs/v1/ の正式7文書（特に ART_AND_TECH_DIRECTION.md、QUALITY_GATE.md、DEVELOPMENT_ROADMAP.md）、phase0a/QA-2026-12-30.md、phase0a/qa/LOCAL_CODEX.md。今回、提供されたDeepSearch原資料も docs/research/01〜06 に保存したので、実装対象の要求に対応する記述を先に確認する。技術調査が参照する src/data/evidence.ts / researchContent.ts は記載のパスでは見つからなかったため、直接確認したと主張しない。重複資料（同一内容の第2次・第3次）を二重カウントしない。原資料の仮説・推定と設計書の正式決定を区別し、矛盾時は docs/v1 を優先する。

## 目的と固定方針
PCブラウザの一人用クォータービューRPG。MMOの冒険・狩場選択・集団戦闘・複合職・装備収集・街の情緒を、日課・FOMO・人間関係の義務なしに楽しめる独自作品。既存ゲームの固有素材、UI、世界・マップ・名称・音楽を複製しない。Astraは高度な基本設計・バランス、実装担当は素材・コード・テスト・改善。ユーザーに他AIへの指示を繰り返させない。新規調査・設計のやり直し・機能量産・無駄な画像生成を開始しない。

## 現状と重大な失敗
統合 Phase 0A、GitHub上のゲーム本体基準版は 514e433fe29d7bdf36461123288f0bad6c05369c。これ以降はQAスクリプトと資料の登録。既存ChatGPT Sitesに試作を配信済み。クラウド検証ブラウザではWebGL2不可、CPU簡易描画での位置関係確認しかできていない。GPU画面、正式性能、人間の試遊、独立評価は未検証。美術品質は未達。仮図形に素材を貼っただけでは、地形・造形・密度・接地・影・画面構成が要求に届かない。別作業環境内に素材を貼った未登録の候補版があるが、採用・品質合格の扱いはしない。正式画面の比較は保留。
ローカル実機を試すためのスクリプトは phase0a/qa/webgl-check.cjs。別のCodex環境では github.com の名前解決に失敗し、実機検証を実行できなかった。GitHubコネクターのファイル閲覧だけではGPU検証の証拠にならない。ユーザーは既存のサイトをCodex内ブラウザで開けたと報告したが、描画方式は未確認。まず開いているゲーム画面でWebGL2と実際のGPUを確認する。用意できない場合は別の検証経路を切り分け、簡易描画を正式評価しない。閲覧だけならclone不要。ローカル実行が必要なら利用可能な手段（コネクター経由のファイル取得など）を先に試す。

## 今すぐ実行すること
1. 上記正本と関連する既存調査資料を読み、Phase 0A の美術・操作・性能の合格条件を固定する。数値は正式設計の暫定値を優先し、原資料の値で勝手に上書きしない。
2. 開いているサイトまたは実行可能なチェックアウトを使って本物のWebGL2の画面を取得する。画面の描画方式・GPU名・解像度・版を記録。ソフトウェア代替なら未検証。利用できる実ブラウザ操作・スクリーンショット機能を優先する。
3. 1280×720、1920×1080の同地点で画面比較。正式設計の一景、通路↔広場、橋と段差、人物の8〜14%の画面高候補、足元・影・樹冠遮蔽、原資料の色・空間・輪郭・画面密度の根拠に対する乖離を重大度順に最大3件記録。主要仮図形・足の浮き・遮蔽などが残る場合は未達。動画と通常入力による検証は別に扱う。
4. 重大原因に対し一度に一要因を変更し、同条件で再撮影。前後の証拠を保全、独立評価と人間の試遊は自動テストと区別。改善原則3回、最大5回。改善しない場合は方式を見直し、数合わせや根拠のない採点は禁止。
5. 0Aの根拠が確認できるまでは戦闘や職業量産を進めない。Phase 0 全体の合格は0B/0Cも含む既存ゲートに従う。未測定は未検証、未達は未達と明記。

## 原資料の対応
- docs/research/01_TOS_INITIAL.md：第1次
- docs/research/02_TOS_VISUAL_ANALYSIS.md：第2次（同一資料の重複を除外）
- docs/research/03_TOS_EVIDENCE.md：第2次観察台帳
- docs/research/04_TOS_TECHNICAL.md：第2次技術調査
- docs/research/05_PLAYER_MODERN_DESIGN.md：プレイヤー心理、現代化、ビジョン、検証計画（最新再添付と同一）
- docs/research/06_PLAYER_NEEDS_SUPPLEMENT.md：プレイヤーニーズ補足

原資料は提供内容を保存したもので、外部出典・市場規模・原作品の内部方式は今回新規に検証していない。正式設計の決定事項を変更しない。追加費用や公開設定変更は無断で行わない。


## 2026-12-31 — R13 integrated alternate method (not approved)
- User reaffirmed ToS-level quality as the goal. Current public R7 is a failed technology prototype, not a game-quality deliverable. Stop presenting it as success.
- R10/R11 screenshots confirmed failures. R12 method comparison CI is 52904240901; no approval yet.
- Muse Batch06 generated, saved to Library as MOSSVALE_Muse_Art_Batch06.zip. New painted character has 8 idle directions only and 4.5–5 heads (target 3.5–4), original independent rock units and painted hut. Do not claim animation is complete.
- New branch qa/phase0a-r13-modular-set, commit e048bc10159e640f3abcf445286fc6ee2a53a740. Build passed; WebGL and art validation are pending. It restores R10 bank/tree approach, adds relief-based independent modular rock units with footprints, updated hut and new comparison character. No deployment or merge. Verify actual viewport at both sizes and motion/occlusion; if scene still fails, halt this approach rather than individual asset tweaking. Astra recalibration should concentrate on a cohesive real-time reference scene and a production-ready character/animation method. No new asset generation inside Codex.

### R12 1280×720 visual verdict — rejected (actual screenshot comparison)
CI 52904240901 / artifact phase0a-webgl-visual-1280: actual Chromium WebGL2 via SwiftShader, 29 screenshots, no reported errors; physical GPU not tested. Same ridge point (9,-6) in orthodox projection: the relief hut is visibly more convincing than the crude 3D box (roof/door/trim detail and silhouette); the candidate technique deserves comparison, but the image has a pale edge halo and the proxy shadow is disconnected. Trees exhibit visibly mismatched flat canopy squares and bare polygonal trunks; cliff texture is a straight dark stripe; ground and assets fail cohesive art direction. Whole scene fails. Do not deploy. R13 CI 52904902725 is in progress and restores full tree treatment/previous bank geometry while testing new independent assets. Evidence: 1280x720-ridge-ortho-painted.png, 1280x720-ridge-relief.png, 1280x720-ridge-persp-relief.png. No inference about combat or GPU performance from stills.

### R13 final verdict / R14 terrain restructure
- R13 CI 52904902725 succeeded both sizes technically. Actual 1280 screenshots reviewed: full tree artwork restored and new hut and new hero show localized improvement, but entrance rock is visibly floating above a disconnected polygonal shadow and the landscape still fails the original Muse target composition. REJECTED. R13 will not be merged or published. Neither still character nor movement is approved.
- R14 branch qa/phase0a-r14-authored-valley, commit c7d84df765ee8a56964e9cf3bdd96d4a939d7b20, run 52906498997. Build passed. Replaced planar terrain/cliff props with connected 3D terrain and vertical UV mapped cliff faces, variable-width curved river, raised shelves, route-preserving bridge grade and height-based steep-slope blocking. Removed floating independent rock reliefs. The image source is existing Muse textures; no image generation in Codex. The three-point two-resolution smoke is a visual test only; full walkthrough, input and animation gates still required after an aesthetically promising scene. Not deployed. If landform fails, do not add more props to the same baseline; reevaluate landform and texture technique against original target.

### R14 actual evidence and materials work
Run 52906498997 (original R14 commit c7d84df) completed both 1280 and 1920 technical visual smoke jobs. Reviewed 1280: 3 actual WebGL2 screenshots, no error, status SMOKE_VISUAL_ONLY_NOT_QUALITY_APPROVED. A genuine connected riverbank elevation and no suspended relief rocks are improvements. Remaining visual blockers: dark repetitive cliff material, crude bridge and broken-looking wall, large uniform grassy space, poor character scale/animation consistency, minimal depth composition compared with original Muse scene-target-b. R14 not approved. Retain connected terrain as experimental technical base only. Separate corrected commit f1fcda2512e724ffb066464bc5ca8f2253a719db narrows southward bend to clear the canal: numerical path slope/bank checks at 0.05m intervals on representative route segments found 0 blocked samples after correction (not actual movement proof); corrected revision not visually verified. Muse batch7 requested directly in existing thread, with two coordinated world-space grass/path/shore/cliff/wood texture sets, repeat/scale/palette verification, optional same-character motion, no full background, no new spending. Do not confuse request with delivered assets. Keep existing original target/design and no deployment until actual quality gate.
