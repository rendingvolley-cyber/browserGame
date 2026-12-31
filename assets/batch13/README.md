# MOSSVALE Batch13 — 主人公2Dリグ試作用・左腕＋左脚 6パーツ v04

基準原画 `player_doll_v2_b.webp`（512×512）上の同じ位置・同じ縮尺のまま出力した透過パーツです。各512×512 RGBA、透過WebP quality 91をBase64テキスト化しています。

## 関節座標（ピボット）

- 左肩 shoulder_L (262, 193) / 左肘 elbow_L (277, 251) / 左手首 wrist_L (278, 316) / grip (278, 329)
- 左股 hip_L (236, 302) / 左膝 knee_L (256, 371) / 左足首 ankle_L (264, 449) / 左靴底 (258, 495) / root (256, 496)

## 仕様メモ

- 塗り足し丸端: 肩・股 +20px、肘・膝 +16px、手首・足首 +10px。接続部内側に輪郭線なし（色グラデーションのみ）、外側輪郭のみ。
- 左脚（thigh/shin/foot）は原画の実際の左脚・茶ブーツを切り出し、コート下に隠れる分まで全幅（thigh 42→36px、shin 36→30px）に塗り足し。実機ではコートレイヤーの下に配置してください。
- foot_l は履き口中央が足首ピボット (264, 449)、靴底 (258, 495) 接地。
- コート・袖・朱鞄・帯・剣・鞘・ガイド・文字・背景・影・白縁なし。

## ファイル一覧

| file | size | mode | webp bytes | SHA-256 (WebP) | SHA-256 (PNG) | alpha bbox |
|---|---|---|---|---|---|---|
| player_front_3q_upper_l_base_v04.webp.b64.txt | 512x512 | RGBA | 3020 | 74e536aecb186403a5bb1557c89e9d9849180822b48a86aed6bf59f128e51f0d | 76d6537e5dd993220f6dbc4a9cc4f850d5d3620763fbdfd2460b9809e2488d6e | (242, 170, 294, 269) |
| player_front_3q_fore_l_base_v04.webp.b64.txt | 512x512 | RGBA | 2800 | f29effc4e3aa25f1d82f180053fd7eb2a831b7127e89e98b5eb9e9f9617f3f24 | d082c4a3583f784fa22f168ad4be9e90426478a82aa35f1ce96548c2f665fba9 | (261, 235, 292, 326) |
| player_front_3q_hand_l_open_v04.webp.b64.txt | 512x512 | RGBA | 1884 | 8ed5b4f313deafa174278e2d871eb31992ee6a59561ceba34581bc3d066690a0 | ec56b17060b2ca70e7da4cfb2cdced7d6c50f6edf1eac0b93aa37f686ff47843 | (264, 306, 292, 344) |
| player_front_3q_thigh_l_base_v04.webp.b64.txt | 512x512 | RGBA | 1658 | a679c41da1be2864e672fe8ad1ccf1b3baaa284020b108d094ff5efd7f8bcd7b | aeadcb1808a9ce12aa659d04e79f3d4c3ce87a913e5656f6aef43f8eb9b538e2 | (224, 281, 275, 389) |
| player_front_3q_shin_l_base_v04.webp.b64.txt | 512x512 | RGBA | 1390 | a855f43e6beb94d347c548246096737d9250fe6f00129b3cf916330761adc923 | 7e53c4593de9299cb67870cc92f8a0fd5505feb8ebdbf382eebfd963feaad477 | (236, 354, 279, 439) |
| player_front_3q_foot_l_base_v04.webp.b64.txt | 512x512 | RGBA | 1838 | b47b0b0798fe06db5d6390fdee375e226c09e9607ad09c75d5f10138bddd63f1 | 18bfbbdd8f733511833d3b009553fe113d0f963c8175b6b53b504b1a9a395d4f | (247, 433, 282, 496) |

復元: Base64デコードで `.webp` が得られます。
