## 重大度別指摘

- **High — 渡し場ルートの到着地点が使われない。** `mist_forest` には `ferryLanding` が定義されていますが、エリア遷移の到着位置選択は `portalEast` または `spawn` のみです。[combat.js:49](/C:/work/browserGame/prototype-pixel/combat.js:49)、[combat.js:435](/C:/work/browserGame/prototype-pixel/combat.js:435)、[combat.js:440](/C:/work/browserGame/prototype-pixel/combat.js:440)、[index.html:1046](/C:/work/browserGame/prototype-pixel/index.html:1046) 桟橋点灯後に町から森へ渡ると、指定された渡し場ではなく森の通常スポーンへ配置されます。フェリー遷移に専用の到着方向を渡し、`ferryLanding` を採用してください。

- **Medium — 新規エリア／マップ素材が資産台帳に未登録。** 対象コミットには `world_map/v2/`、`live/mist_forest_v2/`、`live/old_mine_v2/` の素材が追加されていますが、マニフェストの該当項目は旧 `world_map/*.webp` と旧シーン素材のパスまでです。[ASSETS_MANIFEST.json:7](/C:/work/browserGame/prototype-pixel/ASSETS_MANIFEST.json:7)、[ASSETS_MANIFEST.json:63](/C:/work/browserGame/prototype-pixel/ASSETS_MANIFEST.json:63) 用途・生成元・利用条件を追える形で新規パスを登録してください。

- **Medium — 公開プレビュー除外の実効性は確認できない。** `fox` は `publicPreview: false` で、マニフェストも配布・投稿不可です。[avatars.json:3](/C:/work/browserGame/prototype-pixel/avatars.json:3)、[ASSETS_MANIFEST.json:79](/C:/work/browserGame/prototype-pixel/ASSETS_MANIFEST.json:79) ただし、`avatars.json` のこのフラグがプレビュー生成・配信処理で実際に除外条件として使われるかは、静的確認だけでは未検証です。プレビュー出力側の除外を確認してください。

- **Low — 実行時マップデータ取得失敗を黙ってフォールバックする。** `map.json` の取得やJSON解析が失敗すると `null` を返し、組み込み座標で処理を続けます。[index.html:992](/C:/work/browserGame/prototype-pixel/index.html:992) 表示自体は継続できますが、失敗が利用者・ログに現れず、マップ定義の不備を見落としやすくなります。失敗を記録するか、静的フォールバック使用を明示してください。

## セーブ互換・二重付与・入力残りの検査結果

- **セーブ互換：未検証。** v1/v2の受理、旧エリアの正規化、破損時バックアップ読み込み、未知の将来スキーマへの上書き抑止は静的に確認しました。[combat.js:974](/C:/work/browserGame/prototype-pixel/combat.js:974)、[combat.js:989](/C:/work/browserGame/prototype-pixel/combat.js:989)、[combat.js:936](/C:/work/browserGame/prototype-pixel/combat.js:936)、[combat.js:1063](/C:/work/browserGame/prototype-pixel/combat.js:1063) 実データの移行・復旧・JSON import/exportは未実施です。
- **二重付与：静的には達成。** `settledIds` による一回性判定が銅報酬付与経路で実行され、鍋修理・漂着箱・セナ戦の各 settlement ID が固定です。[p1-story.js:90](/C:/work/browserGame/prototype-pixel/p1-story.js:90)、[p1-story.js:127](/C:/work/browserGame/prototype-pixel/p1-story.js:127)、[combat.js:564](/C:/work/browserGame/prototype-pixel/combat.js:564)、[combat.js:617](/C:/work/browserGame/prototype-pixel/combat.js:617)、[combat.js:1557](/C:/work/browserGame/prototype-pixel/combat.js:1557) 反復操作・再読込を使った動的確認は未検証です。
- **入力残り：静的には達成、動的には未検証。** マップを開く際に移動キーを消去し、入力を止め、閉じる際にRAFをキャンセルします。描画開始時にも既存RAFを停止するため、コード上は重複ループを抑止しています。[index.html:1060](/C:/work/browserGame/prototype-pixel/index.html:1060)、[index.html:1265](/C:/work/browserGame/prototype-pixel/index.html:1265)、[index.html:1283](/C:/work/browserGame/prototype-pixel/index.html:1283) キーボード／ゲームパッド連打、フォーカス移動・切断時の入力解放は実機未確認です。

## 資産・ライセンス・公開境界の検査結果

- `fox` の `publicPreview: false` と `distributionAllowed: false`、`submissionAllowed: false` は記載上確認できました。[avatars.json:8](/C:/work/browserGame/prototype-pixel/avatars.json:8)、[ASSETS_MANIFEST.json:79](/C:/work/browserGame/prototype-pixel/ASSETS_MANIFEST.json:79)
- `world_map/v2`、`mist_forest_v2`、`old_mine_v2` のマニフェスト登録は**未達**です。
- ライセンス表記そのものの適用範囲・新規素材の利用条件の照合は**未検証**です。`preview/muse-pixel` の追跡対象混入は、対象コミットのファイル一覧では確認されませんでした。

## 工程順・役割分担の未達事項

- 対象コミットには新規シーン・マップ素材とコード変更が含まれていますが、実ブラウザ証跡、入力・ログ、前後比較の実施記録は確認できません。品質ゲート上、動的確認は未達として扱う必要があります。
- 独立レビューと人による試遊も、このコミットの記録からは確認できません。美術・面白さの合格判定はできません。
- 変更前の既知安定版を保持した切り分け、改善仮説と成功条件、改善回数の記録も確認できず、工程ゲートの達成は確認不能です。

## 総評（判定保留／要修正）

**判定保留。** 静的確認では報酬の一回性と `fox` の公開フラグを確認しました。一方、フェリー到着処理と資産台帳には修正が必要です。セーブ互換、入力・RAF挙動、素材の実表示、品質ゲートは動的証跡がなく、合格判定できません。