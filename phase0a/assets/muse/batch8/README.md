# MOSSVALE batch8 採用素材（phase0a art-inbox）

検品済み採用9点。テキスト送信のみ対応のため、各素材は透過WebP（quality 91、同解像度）を
Base64テキスト化した `<name>.webp.b64.txt` として配置しています。
復号例: `base64 -d moss_slime_idle_a.webp.b64.txt > moss_slime_idle_a.webp`

画風: 手描き水彩＋細い焦げ茶インク、左上からの暖かい陽光、淡い青紫の環境影。
透過あり、投影影なし、文字なし、白縁なし。水平固定・やや俯瞰、足元原点。
anchorX / anchorY は画像左上原点のpx値と、寸法に対する比率（0〜1）です。

| ファイル | 用途 | 寸法 | anchorX | anchorY | WebP bytes | SHA-256 (WebP) | SHA-256 (元PNG) |
|---|---|---|---|---|---|---|---|
| moss_slime_idle_a.webp.b64.txt | 苔スライム待機 | 512×512 | 256 (0.5000) | 496 (0.9688) | 37704 | `1b7185a09c8bd597c680de71a79a5e1745cb3a79a7de3df60a69cf93a149db1f` | `6cdcc776062c2d10db23f2eb378835e84c98a2661b54ccedf9407e38fcc21cc7` |
| moss_slime_hop_a.webp.b64.txt | 苔スライム跳ね（滞空分、接地線より48px上） | 512×512 | 256 (0.5000) | 448 (0.8750) | 32746 | `10783e0ea1883ca6521827422a4eea0c84a83f2ab35d7be4b5a9bb370464bd9a` | `2e2ec9c5dad8fc22ec9264c652b74fbef0f69a060b997a7e849c9e18f390cbad` |
| dew_wisp_a.webp.b64.txt | 露ボタル（霧の輪） | 512×512 | 256 (0.5000) | 484 (0.9453) | 48430 | `48a8067fd3e9227461cce7238df51a2814a4054ced4f09a0c77fa5c5665a7a62` | `3c3f846b732f0d7b1f087d78d415fd19a2c62758c602ca7504a252640001aa49` |
| dew_herb_node_c.webp.b64.txt | 川辺の露草ロゼット（採取ノード） | 512×512 | 256 (0.5000) | 496 (0.9688) | 69420 | `dd0def6a3da5bb2dc144163b4a9c4368a672f6e460817f1026d7112aacc8e8ea` | `7b4870be976a42b7c2610b611f7268f71ac89b0fa458e7677da186ebca7f0e9f` |
| copper_ore_node_b.webp.b64.txt | 銅鉱脈・双子岩（採掘ノード） | 512×512 | 256 (0.5000) | 496 (0.9688) | 53866 | `9dcdd8af69000d417fa49e6088d2c62e5bd87690770607c4c6c6dcdb15b649d2` | `709727fe02810a6b339b262416825c18e75c3d6a09c3c1c3079701175680f5d7` |
| bridge_parts_b_floor.webp.b64.txt | 木橋B 床板 | 1024×256 | 512 (0.5000) | 223 (0.8711) | 96340 | `a82e616b49fe5789ba4b1508fd081723470519694b700071d2a95bdb36a628c9` | `cf1d3b11e3b5581888477fe6922e29fc7f4452d3e46cb5b187985b4e8b19ecd4` |
| bridge_parts_b_back_rail.webp.b64.txt | 木橋B 奥の欄干（床板基準オフセット y=-140） | 1024×256 | 512 (0.5000) | 203 (0.7930) | 62056 | `00868b962c3da4084733c8beb4e95104f7e22efb1341e9a77ec807f2495ab4e5` | `4978df6ef80bb92b85e638941055bf47ffa5c27db1b06b6e4e13264c0d443a99` |
| bridge_parts_b_front_rail.webp.b64.txt | 木橋B 手前の欄干（床板基準オフセット y=+160） | 1024×256 | 512 (0.5000) | 212 (0.8281) | 73774 | `6798f3d8f63144c12f576e9c814adee39c586e8e1b54ad048257c914a33e7811` | `77be73b032a5bd9d55c0e59cd370a3a5d686d5534a3c65ab191fbe4bf4af6849` |
| bridge_lantern_post_a.webp.b64.txt | 橋のランタン柱（朱リボン） | 512×512 | 256 (0.5000) | 500 (0.9766) | 21516 | `c73561d618ffc74dfa19c4b919995c63889402459239ec76365744ebb1b6dba3` | `f14cac63c76f3c9d3069188de690bdbdc0fd868971ffa692e0d236f98c443b78` |

## 橋パーツの組み立て（bridge_parts_b）

描画順: 奥の欄干 → 床板 → キャラ → 手前の欄干（手前欄干はYソート対象）。
床板の配置位置を (0,0) とした推奨オフセット: 奥の欄干 (0,-140)、手前の欄干 (0,+160)。
X方向は3パーツとも同一変換で書き出し済みのため、そのまま重ねて位置が合います。

## 備考

- moss_slime_hop_a は滞空表現のため anchorY が接地線より48px上にあります。
- dew_wisp_a の発光は控えめです。ゲーム側で光加算してください。
- bridge_parts_b 床板の両端は土盛りで土道になじむ形です。
