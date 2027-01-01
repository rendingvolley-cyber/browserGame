# MOSSVALE Batch16 — 南側下段（S1）延長背景・村の配達人NPC（採用分）

- 納品元: Muse → Google Drive 非共有フォルダ `MOSSVALE`（`1KWkQ3RnTMZhiMJoBpHlwKrU_Zn-FNCc1`）`mossvale_batch16_south_courier.zip`
- 検証日: 2027-01-01（`gdrive readonly download` 取得・SHA-256 照合・寸法/透過確認・`terrace04a_bg_a.webp` 下端320px 継ぎ目実測済）
- 採用背景: **案B**（`terrace05_bg_south_b.webp` → `terrace05_bg_south.webp`：河岸の石・苔・木漏れ日陰影が豊かで `seam320_mean=1.96`）

| ファイル名 | 寸法 | 形式 | bytes | SHA-256 | 備考 |
|---|---|---|---|---|---|
| `terrace05_bg_south.webp` | 1920×1080 | RGB 不透明 WebP | 959,818 | `2001b8165adcaa5f687b138e92a46a8d198c8079a77bad3cc764147eea70cd11` | 案B採用。上端320px = `terrace04a_bg_a.webp` 下端320px（`mean_diff=1.96`, `max=18`） |
| `courier_npc_idle.webp` | 512×512 | RGBA 透過 WebP | 35,896 | `e72e36c2425fca373ea77737e1dacb2eff94218c95802aa5ec85939bfa829152` | 配達人立ち姿、`anchorY=0.9688` |
| `courier_npc_walk.webp` | 512×512 | RGBA 透過 WebP | 38,150 | `de3de3cb1e96bf4e75b4c0c6dd1433aa896c239b21c467986cee4de0bb9e78b0` | 配達人歩行、`anchorY=0.9688` |
| `courier_npc_walk2.webp` | 512×512 | RGBA 透過 WebP | 37,946 | `b3d4327cfa99284c6859beeae9f0cdc90aea9ba11aca7ee15d5cfb186e988869` | `courier_npc_walk2_fix.zip` 採用（腕振り・ブーツ返り・鞄押さえ修正済、`anchorY=0.9688`） |
