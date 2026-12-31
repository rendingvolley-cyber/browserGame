## 優先納品ファイル（正式採用・案A）

- `terrace04a_bg_a.webp.b64.txt` — 1920×1080px 不透明WebP（quality 92）をBase64化した単一ファイル
- WebP bytes: 996014
- SHA-256 (WebP): `65f089b4514f614ffb8fd39dcea99a68372baa067373aec3a887b865f601c6c3`
- SHA-256 (元PNG 1920×1080): `ed1987c992510841755799b1ff3bb98549fc5607958edbbb6d50a97031c54f7a`
- 復号例: `base64 -d terrace04a_bg_a.webp.b64.txt > terrace04a_bg_a.webp`

以下は分割版・ネイティブ版の控えです。

# MOSSVALE batch11 風継ぎの段丘・一体型水彩背景（F固定画面）

採用: 案A（コンセプト案A忠実・暖かく明るい草原）。レイアウト基準 terrace04a_layout.png、画風基準 batch10コンセプト案A。
地面・道路・川・崖・石垣・階段・固定植生を一枚に描いた不透明背景。塔・帆・小屋・旗・舟・水樋・キャラ・文字・破線マーカーなし（それらは別素材を重ねる前提）。

テキスト送信のみ対応のため、各素材はWebP（quality 92）をBase64化し、約200,000文字ごとに分割した `<name>.webp.b64.partNN.txt` として配置しています。
復号例（1920版）: `cat terrace04a_bg_A_1920x1080.webp.b64.part*.txt | base64 -d > terrace04a_bg_A_1920x1080.webp`

| ファイル | 用途 | 寸法 | WebP bytes | 分割数 | SHA-256 (WebP) | SHA-256 (元PNG) |
|---|---|---|---|---|---|---|
| terrace04a_bg_A_1920x1080.webp.b64.part01..07.txt | ゲーム内背景（目標解像度） | 1920×1080 RGB | 996014 | 7 | `65f089b4514f614ffb8fd39dcea99a68372baa067373aec3a887b865f601c6c3` | `ed1987c992510841755799b1ff3bb98549fc5607958edbbb6d50a97031c54f7a` |
| terrace04a_bg_A_2048x1152.webp.b64.part01..08.txt | ネイティブ原画 | 2048×1152 RGB | 1118366 | 8 | `2600f87a22cc83f8e9730ac95f605e0f379641e509e2a157412d5a6ba0a7397a` | `bf9a5a8f9e4ac18df3bd0e0c2d914eb6fbf07cd56826d783ff580c04ce9f4c92` |

## 備考

- 実ネイティブ寸法は2048×1152px。1920×1080版はそこからの縮小です。
- 座標は terrace04a_layout.png（1920×1080）準拠。1920版はそのまま重ねられます。
