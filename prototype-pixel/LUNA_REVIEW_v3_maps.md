**判定: CONDITIONAL**

- **P1 — 座標の整合性を実ブラウザで確認できていない**  
  `combat.js:23,48-49` と `plan.py` の spawn・portal・ferry・enemy 座標は、`build_scene.py` / `place.py` の配置意図と概ね一致しています。walk metadata の spawn は同じ XY で、Z は地形上の値に更新されています。ただし、今回 nav/depth も再生成されており、道標・敵・渡船場まで実際に到達できることは未確認です。実ブラウザでの移動・戦闘・ポータル遷移が必要です。

- **P2 — Astra 指示の橋まわりが一部未反映**  
  森の新しいボードウォークは個別板ですが、中央木橋は一枚の箱状デッキのままです（[mist_forest_v2/build_scene.py](/C:/work/browserGame/prototype-pixel/mist_forest_v2/build_scene.py:210)）。石橋も箱状の連続面が残っています（同:233）。平板道路パッドや三角形斜面、箱型の滝は主要経路から撤去されていますが、橋の造形まで全面的に有機化した状態ではありません。

- **P2 — 草原の石門とポータル座標がずれている**  
  石門の中心 X は `16.7`、portalEast は `18.0` です。門の厚みは X 方向に約 `0.64` なので、道標／遷移地点が門の開口中央に重なる配置ではありません（[riverside_meadow_v2/build_scene.py](/C:/work/browserGame/prototype-pixel/riverside_meadow_v2/build_scene.py:275), [combat.js](/C:/work/browserGame/prototype-pixel/combat.js:23)）。通行を塞ぐとは断定できませんが、現画面で門をくぐる導線になっているか要確認です。

- **素材・API**  
  `stone_well.png`、`firewood_stack.png`、`mooring_rope.png` は参照先に存在し、`P.sprite` の呼び出し形式も `_kit/pvplace.py:121` と整合しています。今回の再利用素材は既存 `litna_living_pack_v1` のマニフェスト範囲に含まれ、記載漏れは見当たりません。静的確認の範囲では明確な欠落アセットや `_kit` API 不整合は見つかりませんでした。

- **ポータル道標**  
  サブ文字のある札は高さを 21→24px とし、文字位置も下げています。コード上、文字や枠が札の内側からはみ出す計算には見えません。実ブラウザでのフォント描画・視認性は未確認です。

**未検証事項:** Blender／生成工程の再実行、実ブラウザでの表示・到達性・ポータル遷移、独立レビューおよび人の試遊。なお、対象として列挙されたファイル以外に live の画像・walk バイナリ等も変更されており、未追跡の生成物も作業ツリーにあります。