**判定: CONDITIONAL**

### P1

- [index.html](/C:/work/browserGame/prototype-pixel/index.html:1217): マップを開いた時点で隣接先にフォーカスが当たっています。そのノードをクリックすると `wasFocused` が真になり、**最初のクリックで移動**します。変更説明の「1クリック目＝選択・プレビュー」と一致しません。初期フォーカス先でも、明示的な「出発」操作までは移動しない動作が必要です。

- [p1-story.js](/C:/work/browserGame/prototype-pixel/p1-story.js:113): `checkERankPromotion` の記録文は `postFJobs` の内部IDをそのまま連結しています。漂着箱を含めて昇格すると `shallow_crate` が手帳ログに表示されます。今回追加した `JOB_LABELS` はイサの会話表示だけなので、内部ID露出が残ります。

### P2

- [index.html](/C:/work/browserGame/prototype-pixel/index.html:2049): 遠距離クリック時は `walker.go(pr.pos)` の戻り値を確認せず、そのまま終了します。到達不能なプロップ座標で歩行経路が作れない場合、クリックが無反応になります。特に `drift_crate` の実際の経路到達性は差分だけでは確認できません。
- [combat.js](/C:/work/browserGame/prototype-pixel/combat.js:2560): X線マーカーは全フレームで主人公の頭・胴・足元に重ねて描かれます。遮蔽時だけ出す判定がなく、遮蔽のない場面でもキャラクターに常時重なります。可読性と視覚ノイズはブラウザ表示で要確認です。
- [character-composer.js](/C:/work/browserGame/prototype-pixel/character-composer.js:109): 高低差許容を `1.15` に広げたため、別の高さにいるNPCが近接対象として選ばれる可能性があります。各エリアのNPC配置で床越し選択が起きないかは未確認です。

### 未検証

実ブラウザでの試遊、P1プロップ4種の到達確認、マップのクリック／Enter操作、キー操作（K/M/E/B/Esc）、遮蔽時の描画確認は行っていません。セーブ形式のコード変更は差分内に見当たりませんが、既存セーブでの動作互換は未検証です。