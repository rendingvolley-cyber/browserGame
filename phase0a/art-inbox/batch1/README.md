# MOSSVALE Phase 0A 美術素材 batch1

Muse生成のオリジナル画像素材。既存作品の素材は複製していない。
画像本体はこのリポジトリには登録せず、ZIPで別途受け渡し済み。本READMEは一覧・選定理由・欠点・寸法・透過・SHA256の記録のみ。
風車・石垣は暫定使用で品質合格ではない。本バッチも採用候補であり品質合格の宣言ではない。
C素材の支点は下端中央（絵の下端は512px中の500px位置）。B素材は上下左右シームレス加工済み（端の色差0）で、想定は4m四方。

| ファイル名 | 用途 | 選定理由 | 既知の欠点 | 寸法 | 透過 | SHA256 |
|---|---|---|---|---|---|---|
| A_courier_front_1024.png | 配達人 正面設定画 | 左案採用: 79pxでも外套・鞄・弓が読める | 約5頭身で3.5頭身未達。3D原型で圧縮前提 | 1024x1024 | 不透明 | 85a47ee23ff35ab89dfad44adba43f57136e8fce57ac0981fda84807505dd434 |
| A_courier_right_side_1024.png | 配達人 右側面設定画 | 同上、左右の装備位置が正面と一致 | 同上 | 1024x1024 | 不透明 | f64887179f3c93d65173debc2b754cfed4b122a0e5593656214f7ade7677af1c |
| A_courier_back_1024.png | 配達人 背面設定画 | 同上、外套・弓・鞄紐が見える | 同上 | 1024x1024 | 不透明 | 3fa0040b5c9be371fdb3ee26547e8c4a03e5d1a53862316762bae8f4a55935da |
| A_courier_diag_front_back_1024.png | 斜め前・斜め後ろ参考姿勢 | ゲーム内姿勢の参考 | 俯角40°の厳密な再現ではない | 1024x1024 | 不透明 | 8047e776aed560e9372275ac9e0b7801c3e34fbe04295749e66edc827a0618da |
| A_courier_turnaround_sheet.png | 三面図＋斜め2姿勢シート | 同一キャラ・同一足線の確認用 | 頭身未達は同上 | 2560x1024 | 不透明 | 2137691fcefe1309d91a4aab0bad14cefd268cbfc592196422b57cdce1ddb8df |
| B_grass_soil_1024.png | 草土テクスチャ | 上段の絵本調が風車と統一感あり | 元372pxを1024へ拡大 | 1024x1024 | 不透明 | 6cf65e0efab6c09f6c9713d62714a54769c535d9af2df27cefa44ce5f1834fba |
| B_dirt_path_1024.png | 踏まれた土道テクスチャ | 同上 | 元444px拡大。草の縦筋の繰り返しが少し見える | 1024x1024 | 不透明 | d9b95a53e2801686ce73a37721ea9abdcdffe7e6055f884c269bff38d3ed4505 |
| B_stone_wall_1024.png | 積み石テクスチャ | 明るめ・目地が暗すぎない | 元352px拡大。継ぎ目に小さな石の対が見える | 1024x1024 | 不透明 | f42ed8ba8f035c4c1bf46280dd93a5643ede45b44c1f6559fac46f78f9f476a0 |
| B_wood_1024.png | 木材テクスチャ | 同上 | 元400px拡大 | 1024x1024 | 不透明 | 36fe66e7aee2481e8e70c86cb8a694412226b29c8a61edc97eb02c3d7a806c8d |
| B_plaster_1024.png | 漆喰テクスチャ | 同上 | 元338px拡大。反復用のため苔帯を除去済み | 1024x1024 | 不透明 | 5e25970d501ff93f419067f06035b35670bca205b0dbdf1426f43d28ec126091 |
| B_roof_tiles_1024.png | 瓦テクスチャ | 同上 | 元300px拡大で実解像度は低め | 1024x1024 | 不透明 | 8ecb70cb782bf5e0532aafdf66c3ab00e1be1b633d9e5668c76a2d7028a43b11 |
| B_water_1024.png | 水面テクスチャ | 同上 | 元328px拡大 | 1024x1024 | 不透明 | e84dc93c42472818693555950ab9bc80dfe2f6a06e4d74145e4739e46e7e9dda |
| B_B_selected_3x3_check.png | B採用セット3x3反復検品 | 継ぎ目検品用 | 検品画像であり素材ではない | 2688x384 | 不透明 | dac02140eab7dbe291d33427a7b75a16e32c7716a281bcc7233309c48fa86f41 |
| C_leaf_cluster_large_512.png | 大きな葉群 | 中段が葉の層が多く縮小でも読める | 右端の淡い葉が切れて見える | 512x512 | RGBA・透過あり（完全透明 51.2%） | ffc4ad87eda76ca5c84e8410cc627d010f5de8e0f875c440e07c2fa421b23744 |
| C_leaf_cluster_small_512.png | 小さな葉群 | 同上 | - | 512x512 | RGBA・透過あり（完全透明 79.1%） | fb3dc8ba4af93cd9e281acc1108404cc094975012efab583019d7544a2a4b69e |
| C_reeds_512.png | 岸の葦 | 同上 | 横長さは控えめ | 512x512 | RGBA・透過あり（完全透明 65.1%） | 59a3625a52658e275f03febbb2d59ed88a5295083d611dd5761295e72db03928 |
| C_wildflowers_512.png | 草花 | 同上 | - | 512x512 | RGBA・透過あり（完全透明 71.6%） | bbd10d3be987691ff1cc2a107113e799effde52cb67ef0bc30b88855ecf9525d |
| C_bush_512.png | 低い茂み | 同上 | - | 512x512 | RGBA・透過あり（完全透明 66.6%） | 4c25e8c264d16a256e7e3746ae150047ce9e698efc0be6c6cb4a0663e85c06f2 |
| C_C_selected_check.png | C採用セット縮小検品 | 輪郭・透過検品用 | 検品画像であり素材ではない | 800x160 | 不透明 | 3890549d36d3a53b649e76b31d9eb71ea661065ab035b95fa12fba04af5ae060 |
| candidates_A_character_3designs.png | A候補3案比較 | 選定根拠の保存 | 3案とも約5頭身 | 1536x1024 | 不透明 | 1be2ad5e67e86c2cf8631be928370729dbb4e3da071ff6faa08f1bc77e4ee772 |
| candidates_B_materials_3systems_7types.png | B候補3系統×7素材比較 | 選定根拠の保存 | 下段は平坦、中段は劣化が強い | 3136x1344 | 不透明 | cc50a759fd691487e907072f05976a7014fca870ae0fbacda7a2812d070edd97 |
| candidates_C_vegetation_3sets_5types.png | C候補3案×5素材比較 | 選定根拠の保存 | 白背景の原画 | 2560x1536 | 不透明 | 5549d7c37fb401c8a9c5cffc9fda5f7a0cf07de6a5f80c0326451f1b80908bb1 |
