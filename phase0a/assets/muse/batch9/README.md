# MOSSVALE batch9 採用素材

検品済み採用10点。テキスト送信のみ対応のため、各素材はWebP（タイル quality 94 / 透過素材 quality 91、同解像度）を
Base64テキスト化した `<name>.webp.b64.txt` として配置しています。
復号例: `base64 -d grass_painterly_sun_a.webp.b64.txt > grass_painterly_sun_a.webp`

画風: 手描き水彩・ガッシュ、左上からの暖かい陽光、生成りの日なた、淡い青紫〜スレートブルーの環境影。完全オリジナル。
地面タイルは768×768シームレス不透明RGB（太筆の大きな色面のみ、粒ノイズ・輪郭線・方向性影なし）。
透過素材は512×512 RGBA、投影影・文字・白縁なし、俯角約38〜40°、足元原点。
anchor は画像左上原点のpx値と寸法に対する比率です。タイルは全面敷き詰め用のため anchor なし。

| ファイル | 用途 | 寸法 | anchor (x, y) | WebP bytes | SHA-256 (WebP) | SHA-256 (元PNG) |
|---|---|---|---|---|---|---|
| grass_painterly_sun_a.webp.b64.txt | 日なた草地タイル（シームレス） | 768×768 RGB | - | 39532 | `cc299e982ebeac7782275895f1a313a82d7a38462427951d6a4e8d17adc3758d` | `625de0423b23365922f08fbddb8a3914e87dea3aa8ba841a5257e60f29d45595` |
| grass_painterly_shade_a.webp.b64.txt | 日陰・森際草地タイル（シームレス） | 768×768 RGB | - | 36144 | `2cb7972e342709dbe7ce2d7ea4502c1516d8d9fec44c7a8351da1451897c3cf3` | `e2e7c04905adee8ca42fc3ee3073a9c689c2286736b9159acd14fee8a824ab36` |
| slate_pebble_clusters_a.webp.b64.txt | スレート小石クラスタ（大1+小2） | 512×512 RGBA | 256, 496 (0.5000, 0.9688) | 36364 | `0e580496a687567d3c1177acc13636d0dd8162a599734f1e70b1b134bf879f1c` | `45149a6b831c444fd922b19f3ae984748b88864721f569692c9e994d487fe855` |
| slate_pebble_clusters_c.webp.b64.txt | スレート小石クラスタ（平たい大1+小2） | 512×512 RGBA | 256, 496 (0.5000, 0.9688) | 35256 | `4d100fe21a85b19983dcc18b47528819c19d3ef7f751ba5bb6932a63df4d031c` | `bf5aba95bba01733537d5f606bbd268e4cbb1b785026df50a65e7f0c30fd0186` |
| wooden_fence_broken_b.webp.b64.txt | 折れた丸太柵（苔付き） | 512×512 RGBA | 256, 496 (0.5000, 0.9688) | 71098 | `cfa7849aa25fb53d36c891182ae80993c8a98959274f16e20a6fdf10f335c221` | `69619e21432c981ccbca3dea7f7314a04da440eeb73d48513496bc42b66687cb` |
| stump_a.webp.b64.txt | 苔とキノコの切り株 | 512×512 RGBA | 256, 496 (0.5000, 0.9688) | 55756 | `60599a74631b0df5b279edcc497f37f6efe999b1d015644d7b5cd95fd58a9921` | `8b9f78ab874e8f3c266c3a5dec1c087473fcf47fc2e0df05245f961d6c4f4fff` |
| logs_a.webp.b64.txt | 縄で束ねた丸太 | 512×512 RGBA | 256, 496 (0.5000, 0.9688) | 49524 | `77db4bb30a66dfa39a2072c2ae5163af22c8fd85fdf8027b0e91fd3398c9f248` | `d85dcb3b0f7e18e083678e05caac29a7c5bccf8caa648f92499759c4889b5c56` |
| logs_b.webp.b64.txt | 薪・樽・木箱セット | 512×512 RGBA | 256, 496 (0.5000, 0.9688) | 52284 | `3339ee4b82ac7f8d83edf224f3bcffd204609b4869ca6f2da41fe56d78e97fba` | `3d3760d977434f131f69f78e2f718c5d64ef82877b3c562c815beb678706cc43` |
| player_doll_v2_b.webp.b64.txt | 配達人（長コート・ボブ髪・朱斜め鞄）正面〜斜め前 | 512×512 RGBA | 255, 496 (0.4980, 0.9688) | 38022 | `7420d74641366f686976a6d167876dd87b8ddf9fd25d44be80b3e74b264edc16` | `e2e4efe3f60f49986668c7eecac695375573df93851d74e36dcd3d98de36d3a3` |
| companion_miel_v2_a.webp.b64.txt | ミエル（亜麻色三つ編み・ランタン杖）正面〜斜め前 | 512×512 RGBA | 254, 496 (0.4961, 0.9688) | 49126 | `c3e0eb0332f3e7ef670554e8c89524a96addc0e5e5500270862bc8f8cb913907` | `2f61c622ae7608e27535d1ed4c57c4233a5f089bb5671153114d395285144e3f` |

## 備考

- giant_moss_slime は既存素材維持のため今回の納品に含まれません。
- player_doll_v2_b / companion_miel_v2_a は正面〜斜め前のデザイン確定原画です。背面・横・歩行フレームは次工程で展開します。
- キャラ基準: 3.0〜3.3頭身・細身ドール寄り、俯角38〜40°、淡い色白の肌、鼻口ほぼ省略、暗色の小さな瞳＋前髪の落ち影、暗色ボトムスと細身の靴。
