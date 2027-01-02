### 各修正項目の判定

- `ferryLanding` 到着先・渡し船通知（`combat.js:enterArea`、`index.html:getTravelDir`）：**解消**。解錠済みのリトナ→霧杉ルートは `ferry` を渡し、到着座標に `ferryLanding` を使います。
- 旧トースト消去（`travelWorldMap`）：**解消**。移動処理に入る前に既存トーストをクリアしています。
- 被ダメージ時のHP保存（`damagePlayer`）：**要修正**。非致死ダメージの保存を0.45秒間隔に制限するため、その間に再読み込みすると直近のHP減少が未保存です。致死時は町への帰還処理後に保存されます。
- 高奥行きX線マーカー（`betweenEntries`）：**未検証**。描画深度の末尾にプレイヤーと敵のマーカーを追加していますが、実ブラウザで遮蔽物越しの視認性を確認した証跡はありません。
- `ASSETS_MANIFEST.json` の2アセット登録：**解消**。対象アセットIDとパスが追加されています。
- `map.json` フォールバック警告：**解消**。読み込み失敗時に `console.warn` を出して `null` にフォールバックします。
- 4エリアのカットアウェイ境界・入口座標：**要修正**。森と鉱山の `plan.py` / `combat.js` のスポーン・西ポータル座標は揃っています。一方、鉱山の `walk.py` は旧スポーン座標のままです。川辺の西ポータル `x=-19.4` は追加された西岸地形 `x=-23.2..-20.0` の外にあり、地形との接続を差分から確認できません。

### 残る指摘

- **Medium** — [combat.js](/C:/work/browserGame/prototype-pixel/combat.js:2013)：HP保存の間引き中は直近の減少が保存されず、再読み込みでHPが戻ります。保存時刻を進める条件も `saveNow()` 成功と連動していません。
- **Medium** — [walk.py](/C:/work/browserGame/prototype-pixel/old_mine_v2/walk.py:3)：鉱山の生成計画・`combat.js` はスポーンを `[-1.4, -6.6, 0.03]` に変更していますが、walkmap metadata は `(-1.4, -4.5, 0.03)` のままです。
- **Medium** — [build_scene.py](/C:/work/browserGame/prototype-pixel/riverside_meadow_v2/build_scene.py:50)：西岸は `x=-23.2..-20.0` までで、`portalWest` の `x=-19.4` を含みません。入口の足場・橋との連続性を確認してください。

### 総評

**反映前に要修正**。少なくともHP保存の間引きと、鉱山のwalkmapスポーン座標を解消してください。境界変更とX線表示は、生成・実ブラウザでの移動確認がないため未検証です。