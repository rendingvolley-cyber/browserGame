# Tree of Savior 調査 — ブラウザ・ソロMMO風ゲーム実装仕様材料

調査日: 2026-12-30 / 対象: PC版 Tree of Savior（現行 Re:Build 以降を主、旧仕様は明記）
凡例: **事実**=出典で確認 / **数値**=表 / **実装示唆**=ソロ・ブラウザ向け翻訳（出典の事実ではない推奨値）/ **未確認**=測れなかった・出典なし。
検証区分: `verified live`=実ブラウザで直接閲覧・計測、`index`=検索/ページ取得経由。

## Summary（結論）
TOSの核は「固定クォータービュー＋小さいちびキャラ＋高密度の敵群れを、多段ヒットする範囲スキルで一度に15〜20体薙ぐ」こと。公式開発者自身が「基本近接2〜3体、AoEは15〜20体、5〜20ヒット×10〜20体、25〜30秒周期の大技の間に約10スキル」と戦闘の基本形を数値で述べている。育成の核は「基本職1＋上位クラス3個を選んで積む」ビルド構築。弱点はグラインドの反復・ビルド失敗の不可逆性・最適化/ラグで、ソロ版ではここを削るのが最重要。

---

## 1. コア体験の分解

### 事実（出典付き）
- 敵を「ガラスのように砕け散る」破片エフェクトで倒し、12体以上をまとめて倒すのが爽快、レベルアップ時にも画面内敵へダメージAoEが出て敵を引き寄せる、とレビューが描写（index, 2026-12-30閲覧） https://mmos.com/review/tree-of-savior
- 公式: AoEは15〜20体対象、5〜20ヒット、単発で50〜400回の命中計算、25〜30秒周期スキルの間に約10スキルを挟むのが基本戦闘（index） https://treeofsavior.com/page/news/view.php?n=2280
- 進行はクエスト（EXPカード報酬）＋マップ探索100%＋モンスター討伐数でEXPカードを貰う三重の「集める」報酬（index） https://treeofsavior.com/page/guide/view.php?n=101 / https://treeofsavior.com/page/guide/view.php?n=18
- 日課構造: インスタンスダンジョン/ミッションは各1日3回、Challenge Modeは1日1回・7ステージ（index） https://treeofsavior.com/page/guide/view.php?n=101

### 数値
| 項目 | TOS実測/公式値 |
|---|---|
| 1回のAoE対象 | 15〜20体（基本近接は2〜3体） |
| 多段ヒット | 1スキル5〜20ヒット |
| 大技周期 | 25〜30秒、その間に約10スキル |
| 日課 | ダンジョン3回/日、ミッション3回/日、Challenge 1回/日×7ステージ |
| レベル速度（旧） | Lv1→100 約6〜14時間（2016年頃のプレイヤー報告、現在は高速化） |

出典: 上記公式 https://treeofsavior.com/page/news/view.php?n=2280 、レベル速度 https://forum.treeofsavior.com/t/tos-detailed-leveling-guide-for-all-players-with-videos-updated-to-rank-5-lv154/338050

### 実装示唆（30秒ループ設計）
1. 0〜8秒: 敵群れ（8〜15体）へ走り込み/引き寄せて一塊にする
2. 8〜15秒: 範囲スキル2〜3発（多段ヒット＋ノックバック＋破片）で半壊させる
3. 15〜22秒: 残りを通常攻撃/短CDスキルで掃討、ドロップとEXP数字が跳ねる
4. 22〜30秒: 次の群れへ移動（移動中もダッシュで間延びさせない）
- ドーパミン瞬間: ①群れ一掃の破片＋数字の洪水 ②レベルアップAoE ③EXPカードを「使う」瞬間の連続レベルアップ ④新クラス選択（ビルドが変わる）⑤レアドロップ/ボスカード
- 1セッション推奨: 15〜30分（クエスト1区画 or ダンジョン1回で区切れる）。目標は常時3層表示: 直近（クエスト目標・右側トラッカー最大5件）/ 中期（次クラス選択まで）/ 長期（図鑑・ランキング月次）

### 未確認
- 公式の平均セッション長・DAU等の数値は未確認。

## 2. 画面とカメラの測量

### 事実
- カメラは回転なし固定クォータービュー。理由は「タイミングが重要なゲームで視認性を上げるため回転を削除した」とアートディレクターMaggi（index） https://treeofsavior.com/page/news/view.php?n=337
- HUD構成は公式ガイドが番号付きで定義: ①左上キャラ情報(HP/SP/スタミナ) ②上中央モンスター情報 ⑤右上チャンネル/ミニマップ ⑥下部メニュー ⑦キャラ/クラスレベル ⑧クイックスロット ⑨チャット ⑩バフ（index） https://treeofsavior.com/page/guide/view.php?n=6
- クイックスロットは最大4行・40枠（index） https://treeofsavior.com/page/guide/view.php?n=6
- スタミナは左上の黄色バー、ダッシュで移動速度+10・スタミナ-0.5（index） https://treeofsavior.com/page/guide/view.php?n=6

### 数値（公式UIスクリーンショット 1603×900 を実ブラウザで計測, verified live, 2026-12-30）
画像: https://treeofsavior.com/uploads/ckeditor/96ef503a8f62d91b9954c9e2feea1a3a.png
| 要素 | 計測値（画面比、目視計測±1%） |
|---|---|
| 自キャラ高さ | 画面高の約12%（1080pで約130px、720pで約86px） |
| 自キャラ幅 | 画面幅の約3% |
| 小型敵（植物型）高さ | 画面高の約6〜8%（キャラの0.5〜0.7倍） |
| 左上HP/SPパネル | 幅約22% × 高さ約11% |
| 右上ミニマップ | 幅約17% × 高さ約29%（チャンネル表示含む） |
| 左下チャット | 幅約26% × 高さ約20% |
| 下中央ホットバー | 幅約28%、2行表示（Q〜P / A〜L系キー） |
| 右側クエストトラッカー | 幅約17%、画面中央右 |
| 名前・HPバー位置 | **キャラの足元の下**（HPバー→ギルド名→キャラ名の順に下へ）。頭上ではない |
| ターゲット敵情報 | 画面上中央に横長バー（Lv・名前・HP数値） |

### 実装示唆
- カメラ: 固定ヨー、ピッチ約50°前後（未公表のため推奨値）、弱い透視 or 直交寄り。回転・ズームなしで画面内の敵密度を保証する
- キャラ高さ12%を基準に、敵は小型0.6倍/通常1.0倍/大型1.8倍/ボス3〜4倍の4段階
- HUD占有率は合計で画面の約25〜30%。ソロ版はチャットを縮小（幅18%）し、ホットバーは1行10枠＋2行目切替でも可
- ダメージ数字は敵の上〜右上へ跳ね上げ、多段ヒットは小さめ数字を高速連打＋合計を大きく、がTOS式の気持ちよさ

### 未確認
- カメラの正確な角度/FOVは未公表（未測）。ダメージ数字の正確なフォントサイズは未測。Steam公式SSは地域制限で実ブラウザ閲覧不可（indexのみ）。

## 3. マップ構造

### 事実
- 街はクラペダ/オルシャ/フェディミアンが中核。クラペダはNPC59人、ワープ先7マップ（index） https://tos-atlas.roguard.net/en/map/c_Klaipe
- クラペダ地域は街1＋フィールド8＋ダンジョン2。West Siauliai Woods(Lv1-5)→East(Lv6-9)→Miners' Village(Lv12-13)→Crystal Mine 1-3F(Lv16-23)→Srautas Gorge(Lv26-30) とレベル帯で一本道に接続（verified live） https://tos-atlas.roguard.net/en/episode/city_klapeda
- フィールドは開けた平原ではなく、森に囲まれた分岐する通路型。West Siauliai Woodsの全体図で確認（verified live） https://tos-atlas.roguard.net/en/map/f_siauliai_west
- 女神像（Vakarine）でマップ間ワープ（有料）、Zemyna像でステータスポイント+1（index） https://treeofsavior.com/page/guide/view.php?n=6
- 探索率100%でEXPカード報酬。マップは「全部歩く」ことが報酬化されている（index） https://treeofsavior.com/page/guide/view.php?n=101

### 数値
| 項目 | 値 |
|---|---|
| 初期フィールド敵配置（West Siauliai） | Kepa50 + Leaf Bug35 + Hanaming45 + Chinency20 + Infrorocktor20 = 通常敵170体/マップ |
| 街NPC数（クラペダ） | 59人 |
| 接続 | 街→フィールドはワープ/出口で区画接続、フィールド同士もレベル順に数珠つなぎ |
| 装飾密度（公式SS目視） | 地面の6〜8割が草花・茂み・岩で覆われ、道は2〜3割。大きな木は1画面に3〜5本 |

出典: https://tos-atlas.roguard.net/en/map/f_siauliai_west （verified live）

### 実装示唆
- 1マップ=分岐通路3〜5本＋小広場2〜3箇所。道幅はキャラ5〜8体分（群れが塊になる幅）
- 中景物は「歩ける道」と「歩けない茂み/柵/岩/遺跡」の2値で密度を作る。花畑・草は揺れるアニメで絵本感を出す（Maggi: 草は風に揺れるべき、と明言 https://treeofsavior.com/page/news/view.php?n=337 ）
- 街は中央に女神像＋噴水広場、周囲に商店・倉庫・掲示板・クラスNPCを円環配置。ソロ版はNPC10〜15人で十分

### 未確認
- マップの正確なタイル数/メートル換算は未測。

## 4. 戦闘仕様

### 事実
- AoE対象数は「AoE攻撃率 vs 敵のAoE防御率」で決まる。攻撃率15なら防御率3の敵を5体まで（index） https://treeofsavior.com/page/news/view.php?n=1177
- ノックバック/ノックダウンは多数のスキルに付随し、Pain Barrier等で無効化できる。敵もプレイヤーを吹き飛ばす（index） https://treeofsavior.com/page/class/view.php?c=Swordsman
- スキルにはOverheat（CD前に2〜3回連続使用可）がある（index） https://8ternal.com/tree-of-savior/guide/skill-guide
- 敵は中立/好戦的が混在し、自然に群れを作る。ボスは攻撃パターンを避ける設計（index） https://toswiki.treeofsaviorgame.com/monster/introduction
- 敵AIの不満点として「低HPで2倍速で逃げる」「最小射程を保とうとして群れが崩れる」「アグロ上限が敵種ごとに隠しパラメータ（4体まで等）」が報告されている（index） https://forum.treeofsavior.com/t/endgame-swordsman/243008/3 / https://steamcommunity.com/app/372000/discussions/0/1326718197222199969/?l=italian
- フィールドボスは2時間間隔出現、キューブ（報酬箱）を落とす（index） https://treeofsavior.com/page/guide/view.php?n=46
- レアドロップはDPK（討伐数で確率が上がり最終的に保証されるtop-down方式、マップ単位で共有）（index） https://treeofsavior.com/page/news/view.php?n=985

### 数値
| 項目 | TOS値 / ソロ版推奨 |
|---|---|
| 群れサイズ | TOS: 画面内に常時10〜20体狙える密度 / 推奨: 1群れ8〜15体、画面内20〜30体 |
| スキルCD | 大技25〜30秒、通常スキルは短CD＋Overheat2〜3回 |
| 何発で倒せるか | TOS公式値なし（未確認）。推奨: 通常敵=通常攻撃3〜4発 or スキル1〜2発、エリート=スキル4〜6発、ボス=60〜120秒 |
| リスポーン | 一部NPC的敵60秒（Atlas表示）。通常敵は未確認、推奨15〜30秒で群れ単位復活 |
| ボス出現 | フィールドボス2時間間隔（ソロ版はクエスト/召喚式に変更推奨） |

### 実装示唆（敵AI状態遷移）
`待機/徘徊 → 索敵(半径) → 追跡 → 攻撃(射程内・CD) → 被弾リアクション(のけぞり/ノックバック/ダウン) → 帰還(リーシュ超過) → 死亡(破片+ドロップ)`
- TOSの失敗（逃走・射程維持で群れ崩壊）を避け、敵はプレイヤーへ寄って塊になるAIにする。遠距離敵だけ射程維持
- アグロ上限はソロ版では撤廃し、最大20体まで引けるようにする

### 未確認
- 敵HP/プレイヤーダメージの正確な比率、SP消費の標準値は未測（クラス毎に大きく異なる）。

## 5. クラスと育成

### 事実
- 旧仕様は基本4職（ソードマン/ウィザード/アーチャー/クレリック）。2019年Re:Buildでスカウトが加わり基本5系統（index） https://treeofsavior.com/page/news/view.php?n=1534
- 現行: 基本職1＋上位クラス3個、合計4クラス。基本職はクラスLv15、上位は各クラスLv45で次を選択（index） https://treeofsavior.com/page/guide/view.php?n=11
- クラス変更は1,000クラスポイント（週上限1,000、保有上限3,000）で上位1個を差し替え可。基本職は変更不可（index） https://treeofsavior.com/page/guide/view.php?n=11
- クラス総数はデータベース上80種（系統別: ソードマン17/ウィザード17/アーチャー15/クレリック17/スカウト14）（index、現在はさらに増加の可能性） https://8ternal.com/tree-of-savior/guide/class-guide
- ステータスはSTR/CON/INT/SPR/DEXの5種。Re:Build以降は手動振りではなく、選んだクラスの比率平均で自動配分（レベル毎に約2点）（index） https://treeofsavior.com/page/news/view.php?n=1535
- 装備レアリティはNormal/Magic/Rare/Unique/Legend/Goddess。強化は+5まで100%成功、失敗でポテンシャル-1、0で失敗すると破壊。超越は1段階+10%・最大10段階（index） https://treeofsavior.com/page/guide/view.php?n=9 / https://treeofsavior.com/page/news/index.php?n=114&o=v
- EXPカードはクエスト/探索/討伐数報酬で、好きなタイミングで使ってレベルを跳ばせる（index） https://treeofsavior.com/page/guide/view.php?n=101
- モンスターカードはボス討伐で入手、12枠＋レジェンド1＋女神1、赤青緑紫4色×各3枚まで（index） https://treeofsavior.com/page/guide/view.php?n=81

### 数値
| 項目 | 値 |
|---|---|
| クラス構成 | 基本1（Lv15）＋上位3（各Lv45）＝スキルポイント合計最大150 |
| 各クラスのスキル数 | 最低5種程度（基本ソードマンは6種: Bash/Thrust/Gung Ho/Bear/Liberate/Pain Barrier） |
| ステ配分 | 自動（クラス比率平均）。例ソードマン STR0.75/DEX0.5/CON0.75、ペルタスタ CON1.5 |
| レベル上限 | 現在Lv560級（2026年時点の公式コンテンツ） |
| EXPペナルティ | 敵とのレベル差30超で1レベル毎-2%、81以上で0 |

### 実装示唆
- ソロ版は基本4職（盾/魔法/弓/回復）＋上位選択3回、各回3択程度に圧縮すると「ビルド構築の楽しさ」を保って実装可能
- ステ振りは自動配分＋装備/カードで個性を出すTOS現行方式が、失敗不可逆問題を避けられる
- EXPカードは「貯めて一気に使う」快感装置として必ず入れる

### 未確認
- 現行の正確なクラス総数（80超の可能性）、各スキルの正確なSP/CD一覧は未収集。

## 6. パーティと他者

### 事実
- パーティは最大5人。定番構成は回復1・盾1・魔法DPS1・弓DPS1・支援/妨害1（index、2016年当時） https://forum.treeofsavior.com/t/5-man-party-size-limited-class-variaties/294343
- ダンジョン自動マッチは5人基本、2〜4人でも開始可（index） https://8ternal.com/tree-of-savior/guide/dungeon-guide
- AI冒険者パーティは存在しない。代わりにコンパニオン（ペット）1体が追従・自動攻撃し、ファルコナーは鷹＋地上ペットの2体可（index） https://treeofsavior.com/page/guide/view.php?n=23
- 他プレイヤーは名前・ギルド名が足元に表示され、ペット/翼等の装飾で個性が出る。街では市場・露店周辺に集まる（index） https://www.facebook.com/Gdragoonplays/posts/pfbid02NAk7yK73KdDzSErH4WvaLUYmhs8WCVwRTdSFbPKscRCzVYetC4WssJEs1RAjciJql
- ランキングはAdventure Journal（冒険日誌）: モンスター/アイテム/製作/生活/ダンジョン等のスコアをチーム単位で競い、毎月1日にリセット＆報酬（1〜10位: コンパニオン券12枚＋50万シルバー等）（index） https://treeofsavior.com/page/guide/view.php?n=96
- チャットは一般/シャウト/パーティ/ギルド/ウィスパー等、最大3窓同時表示（index） https://treeofsavior.com/page/guide/view.php?n=6

### 実装示唆（ソロMMO風の「他者感」）
- AI冒険者を3〜4人、街とフィールドに徘徊させ、名前（足元）・ギルド名・ペット・チャット吹き出し（定型文）で他者感を作る
- パーティはAI仲間2〜3人（盾/回復/DPS）で役割連携を再現。プレイヤーのクラスで不足役割を補完
- ランキングは月次リセットの図鑑スコア方式をそのまま流用可能（討伐数・探索率・コレクション）

### 未確認
- 他プレイヤー表示の同時描画上限は未確認。

## 7. 素材仕様

### 事実
- アート方針は「動く絵本/飛び出す絵本」「巨大なジオラマ」。テクスチャの大半が手描き（index） https://treeofsavior.com/page/news/view.php?n=337
- キャラは2Dスケッチ→3Dモデル→2Dフレーム化の5段階工程とされる（index） https://treeofsaviorgame.com/uncategorized/feed/
- 移動は8方向（キーボード操作前提）（index） https://treeofsaviorgame.com/uncategorized/feed/
- キャラ表現は簡略化され、目が強調される。衣装・髪で個性付け（index） https://treeofsavior.com/page/news/view.php?n=337
- 背景モチーフはリトアニア神話・中世欧州・ネパール等を取材（フェディミアンはバクタプル）（index） https://treeofsavior.com/page/news/view.php?n=337

### 数値 / 推奨仕様
| 項目 | TOS | ブラウザ版推奨 |
|---|---|---|
| 頭身 | ちび、目視約2.5〜3頭身（推定） | 2.5〜3頭身、頭:胴:脚=1:1:0.8 |
| 方向数 | 8方向 | 8方向（左右反転で5方向分作成） |
| コマ数 | 未公表（未測） | 歩行6〜8コマ、攻撃4〜6、被弾2、死亡6、10〜12fpsでスプライト感 |
| 敵シルエット | 植物・昆虫・獣・人型・悪魔。小型は丸く可愛く、大型は角/翼で威圧 | 小型=丸/植物、中型=獣/人型、大型=角・甲殻・翼 |
| 背景 | 手描きテクスチャの3Dジオラマ | 2Dタイル＋装飾スプライト重ね、または低ポリ3D＋手描き風テクスチャ |
| エフェクト | 破片飛散、多段数字、魔法陣 | 破片パーティクル＋数字＋ノックバックが必須3点 |

### 再現できない部分と代替案
- 手描きテクスチャの物量（数百マップ分）は再現不可 → マップは10〜15区画に絞り、装飾の組み合わせで変化を出す
- 80クラス分の衣装/スキル演出は不可 → 基本4職×上位3択×3回＝実質12クラス＋衣装色替え
- 大規模同時接続の賑わい → AI冒険者＋チャットログ演出で代替

### 未確認
- 正確なアニメーションコマ数、モデルのポリゴン数は未公表。

## 8. 失敗例と批判

### 事実（出典付き）
- グラインドが心臓部だが、レベル/装備/金策すべてが作業化する。ボス戦は数秒で終わり興奮がない（index） https://www.pcgamer.com/tree-of-savior-review/
- クラス選択とステ振りが（旧仕様では）永久で、ビルドを壊す恐怖から自由に実験できない（index） https://www.pcgamer.com/tree-of-savior-review/
- クラスバランスが悪く、選んだクラスが実用にならないことがある（index） https://www.pcgamer.com/tree-of-savior-review/
- 最適化不足・ラグ・バグ、UIの煩雑さ、課金圧（P2W批判）がレビュー集計で頻出（index） https://gamebrain.co/game/tree-of-savior
- エンドゲームの日課反復と課金格差が離脱理由として挙げられる（index） https://steamcommunity.com/profiles/76561198116754087/recommended/372000/
- 敵AI（逃走・射程維持・アグロ上限）とヒットボックス不整合が近接職のストレス（index） https://forum.treeofsavior.com/t/endgame-swordsman/243008/3

### 実装示唆（避けるべき点）
1. ビルド選択は無料でやり直せるようにする（TOS現行もクラス変更を緩和した）
2. ボスは最低60秒、回避すべき予兆攻撃を持たせる
3. 日課の回数制限で縛らない。ソロ版は「いつでも遊べて、区切りが良い」
4. 敵は逃げない・塊になる。近接が不利にならない範囲判定
5. HUDは要素を絞る（TOSの40枠ホットバー＋3チャット窓は煩雑）

---

## 実装前に確定すべき仕様リスト
1. カメラ: ピッチ角（推奨50°）・キャラ画面高比12%・固定/追従
2. 30秒ループ: 群れサイズ8〜15体、AoE対象上限15〜20体、多段ヒット数
3. 敵AI: 状態遷移、索敵半径、アグロ上限なし、リーシュ距離、リスポーン秒数
4. 何発で倒せるか: 通常/エリート/ボスのTTK表
5. クラス: 基本4職、上位選択3回×各3択、スキル各5種、Overheat有無
6. 育成: レベル上限（推奨50〜100に圧縮）、EXPカード、ステ自動配分比率
7. マップ: 街1＋フィールド10〜15区画、通路型、探索率報酬
8. 報酬: ドロップ保証（DPK式カウンタ）、ボスカード12枠、図鑑ランキング月次
9. 他者感: AI冒険者の人数・徘徊範囲・チャット定型文、AIパーティ役割
10. セッション設計: 15〜30分で区切れるクエスト/ダンジョン単位

## 素材リスト
- キャラ: 基本4職×男女×8方向（歩行/攻撃/被弾/死亡/詠唱）、髪・衣装バリエーション
- 敵: 小型6種（植物/昆虫/獣）、中型6種（獣/人型/悪魔）、大型3種、ボス3種、各8方向
- NPC: 街用12〜15人（商店/倉庫/掲示板/クラス師匠/女神像）
- 背景: 草原/森/花畑/遺跡/鉱山/教会/街石畳のタイル＋木・岩・柵・茂み・花・ランプ等の装飾スプライト各10種以上
- UI: HP/SPバー、ミニマップ枠、ホットバー、チャット窓、クエストトラッカー、名前/HPバー（足元用）、ダメージ数字フォント
- エフェクト: 破片飛散、斬撃、魔法陣、炎/氷/雷、回復、レベルアップAoE、ドロップ光柱
- アイコン: スキル40種、アイテム/装備レアリティ6段階、EXPカード、モンスターカード

## Could not verify（未確認まとめ）
- カメラ角度/FOVの公称値、アニメーション正確なコマ数、敵HP比率、SP標準値
- 現行クラス総数の正確な数（80種はデータベース値）
- 平均セッション長、同時表示プレイヤー上限
- Steam公式スクリーンショットは地域制限のため実ブラウザで閲覧できず、公式サイトのUI画像で代替計測した

## Sources
- 公式UIガイド https://treeofsavior.com/page/guide/view.php?n=6 （index, 2026-12-30）
- 公式UI画像 https://treeofsavior.com/uploads/ckeditor/96ef503a8f62d91b9954c9e2feea1a3a.png （verified live計測, 2026-12-30）
- 公式アートインタビュー https://treeofsavior.com/page/news/view.php?n=337 （index）
- 公式クラス転職 https://treeofsavior.com/page/guide/view.php?n=11 （index）
- 公式Re:Build https://treeofsavior.com/page/news/view.php?n=1534 （index）
- 公式ステータス https://treeofsavior.com/page/news/view.php?n=1535 （index）
- 公式AoE戦闘 https://treeofsavior.com/page/news/view.php?n=2280 （index）
- 公式AoE比率 https://treeofsavior.com/page/news/view.php?n=1177 （index）
- 公式育成 https://treeofsavior.com/page/guide/view.php?n=101 （index）
- 公式クエスト https://treeofsavior.com/page/guide/view.php?n=18 （index）
- 公式モンスターカード https://treeofsavior.com/page/guide/view.php?n=81 （index）
- 公式冒険日誌 https://treeofsavior.com/page/guide/view.php?n=96 （index）
- 公式コンパニオン https://treeofsavior.com/page/guide/view.php?n=23 （index）
- 公式装備強化 https://treeofsavior.com/page/guide/view.php?n=9 （index）
- 公式DPK https://treeofsavior.com/page/news/view.php?n=985 （index）
- 公式フィールドボス https://treeofsavior.com/page/guide/view.php?n=46 （index）
- Atlas クラペダ地域 https://tos-atlas.roguard.net/en/episode/city_klapeda （verified live）
- Atlas West Siauliai Woods https://tos-atlas.roguard.net/en/map/f_siauliai_west （verified live）
- Atlas クラペダ街 https://tos-atlas.roguard.net/en/map/c_Klaipe （index）
- MMOs.comレビュー https://mmos.com/review/tree-of-savior （index）
- PC Gamerレビュー https://www.pcgamer.com/tree-of-savior-review/ （index）
- クラス一覧 https://8ternal.com/tree-of-savior/guide/class-guide （index）
- パーティ構成議論 https://forum.treeofsavior.com/t/5-man-party-size-limited-class-variaties/294343 （index）
- 敵AI批判 https://forum.treeofsavior.com/t/endgame-swordsman/243008/3 （index）
