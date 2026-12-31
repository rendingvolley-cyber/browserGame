# MOSSVALE batch10「風継ぎの段丘」F分岐広場 分解透過パーツ

第1段階コンセプト案A（自然の丘寄り）採用に基づく第2段階パーツ9点。
テキスト送信のみ対応のため、各素材は透過WebP（quality 91、同解像度）をBase64テキスト化した `<name>.webp.b64.txt` として配置しています。
復号例: `base64 -d terrace_cliff_96.webp.b64.txt > terrace_cliff_96.webp`

画風: 案A準拠の手描き水彩・ガッシュ、石寸・苔と草の柔らかさ統一、俯角約38°、左上暖光／右下青紫影。
実アルファ透過、背景枠なし、焼付け投影影なし、白縁なし、文字なし、粒ノイズなし。
anchor は画像左上原点のpx値と寸法に対する比率です。

| ファイル | 用途 | 寸法 | anchor (x, y) | WebP bytes | SHA-256 (WebP) | SHA-256 (元PNG) |
|---|---|---|---|---|---|---|
| terrace_cliff_96.webp.b64.txt | 北上段（+96U）苔露岩・崖ウォール、左右タイリング可 | 1024×512 RGBA | 512, 504 (0.5000, 0.9844) | 116554 | `d80f28497ff7aa7e640b2190b6bae584834f60bc589b68475626f225b5eb9207` | `aeb2b3475a0ca1c1b78a41c51f0d8ffd2de112fcec418b0539446d30957a4ebb` |
| terrace_stone_wall_72.webp.b64.txt | 南下段（-72U）苔石垣擁壁、左右タイリング可 | 1024×512 RGBA | 512, 504 (0.5000, 0.9844) | 116238 | `11fde910a6b67a1534c94d8f6657b0b584eea3c68a23e02a2b0148763e7f971e` | `b9e47dbac6ca0bafd5f18f5b3ce3f2ebef8814be196c9ff34730a9dc6fdfc606` |
| terrace_stone_stair.webp.b64.txt | 北・南共用 石段（幅160〜180U相当） | 512×512 RGBA | 256, 496 (0.5000, 0.9688) | 59120 | `e93ab4bc75e57fe2c61f5b6a42c4c4d828c5f987298e5796d2c1487690865898` | `09bfe0b0285d72e012826696cddfeb61f0feaa58fb6ac0f19c07bfe6ae239fd6` |
| terrace_windmill_sail_white.webp.b64.txt | 白い二股帆4枚組、回転中心 | 512×512 RGBA | 256, 256 (0.5000, 0.5000) | 69736 | `2662552ec9421bdda9fedf9be2cdec6e46bd646a59f350c5cb1079c45a051155` | `443af7b4b8fe890913d8eaf55fefa149e0891c36b375bcfe32ca96fa7652f08d` |
| terrace_split_flag.webp.b64.txt | 白〜生成りの割れ旗（木ポール付き）、柱脚 | 512×512 RGBA | 256, 496 (0.5000, 0.9688) | 15272 | `6bb1b2c3060e7785e90b4467a35058c18096452fc2c4ec85918c9833366c2c61` | `d8fbb21cdbac90b676128cf27284c800f9dd554751239cf5d19338fc23e944a4` |
| terrace_boat_hull.webp.b64.txt | 赤茶の木舟（斜め向き）、底中央 | 512×512 RGBA | 256, 496 (0.5000, 0.9688) | 40562 | `ba621701525bef1a1d9bd6f0bf9b4438a7c6e18ffed263451e3de4027930d065` | `7f064dd5765395f962d30b22ce6103dc1f4ecf60584b36ab511e05ffd929b23c` |
| terrace_water_flume.webp.b64.txt | 木製樋と落下水・飛沫、底中央 | 512×512 RGBA | 256, 496 (0.5000, 0.9688) | 42820 | `e9c0026fa537955324321cc8b35ac08da27e21f5dc18b80ed4e206b94e6a9880` | `851796a1627a435f227503c9d46086f11b2ab02805bb8f47270d8959d2a21a3a` |
| terrace_cargo_sacks.webp.b64.txt | 麻袋・荷揚げ籠・縄、底中央 | 512×512 RGBA | 256, 496 (0.5000, 0.9688) | 65402 | `ea863f5059038326cc942e5e25fae69d865e5c8e0c729cf595917517b49a0401` | `ffe34c7ee1b3edd89596d4d72494df2462f891512a6a99ad67ec661aface0d94` |
| terrace_fg_foliage.webp.b64.txt | 暗い前景枝葉（左上隅基準、反転/回転で四隅対応） | 512×512 RGBA | 0, 0 (0.0000, 0.0000) | 70860 | `250dbd977be8896f77b7daa14fca6eabbe18f5082482ad051e9260fa610f4638` | `0cba6ed410612bbc1fc33cd1879f15bd85ff2ef23e9af6fd7beab1576d18d868` |

## 備考

- terrace_cliff_96 / terrace_stone_wall_72 は1024×512キャンバスの下部に実体があり（有効高さ約240px）、左右端を並べてタイリングできます。anchorは底中央です。
- terrace_windmill_sail_white の回転中心（ハブ）は厳密に (256, 256) です。
- terrace_split_flag の anchor は柱脚下端中央 (256, 496) です。旗は右へなびきます。
- terrace_fg_foliage は左上隅基準です。水平・垂直反転で他の三隅に使えます。中央側は大きく透過しています。
