# MOSSVALE ｜ Cozy Atlas 会話設計案 · Astra
対象は prototype-pixel の会話。UI_DESIGN_ASTRA.md の会話部分を更新する提案。ゲーム本体と保存形式は変更しない。
旧Astra案は歩行絵の顔切り出し、真鍮枠、9スライス、基本操作まで指定した。現行112pxの指定や会話全体の設計完了は確認できない。

## 01　ガロの画面で何が悪いか
1. 上辺のリボンが横に伸び、木目まで歪む。誰の台詞よりも先に太い枠が目に入る。
2. 透過胸像を112px角に押し込み、肩と髪の輪郭を殺している。額縁が二重になり、表情が小さい。
3. 返事の下に報酬・内部処理・達成条件を毎回並べている。鍛冶師と話す場面が操作説明で埋まる。

**仮説**　顔、名前、台詞、返事の順に視線を導けば、初見でも話者と行動の意味を追える。
**成功条件**　旧顔の混入と二重決定は各0件。初見の人が補足説明なしで話者、修理費、断る方法を答えられる。

## 02　川辺の手帳に、話し手が身を乗り出す
画面下中央に一枚の紙。胸像の肩を紙に重ね、髪を左上に抜く。名札の左端と台詞の一文字目を揃える。
会話から ui_dialog_9.png、ui_portrait_npc.png、旧枠の疑似要素・背景・固定寸法を外す。HUDの素材は維持。
既存の会話DOMを下記に置換。旧 .p1-dialog のスタイルを継承しない。文字列は textContent で設定。

```html
<section id="p1-dialog" role="dialog" aria-modal="true" aria-labelledby="p1-dialog-speaker" tabindex="-1" hidden>
  <article class="paper" data-role="smith">
    <span class="corners" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
    <div class="bust left" aria-hidden="true"></div><div class="bust right" aria-hidden="true"></div>
    <h2 id="p1-dialog-speaker">ガロ <small>鍛冶師</small></h2>
    <p id="p1-dialog-line">その鍋、ここに置いて。材料はこっちにあるよ。</p>
    <button class="back">戻る</button><button id="p1-dialog-next">次へ <kbd>Enter</kbd></button>
    <div id="p1-choices" role="group" aria-label="返事" hidden></div>
  </article>
</section>
```

```css
#p1-dialog{--ink:#2C221B;--brass:#C99D56;--teal:#23766B;--seal:#E88465;--rail:212px;--size:208px;
  position:fixed;inset:0;z-index:50;background:#2c221b26;color:#382F29;
  padding:calc(28px + env(safe-area-inset-top)) calc(16px + env(safe-area-inset-right))
    calc(24px + env(safe-area-inset-bottom)) calc(16px + env(safe-area-inset-left))}
#p1-dialog:not([hidden]){display:grid;align-items:end;justify-items:center}
#p1-dialog [hidden]{display:none!important}
.paper{position:relative;box-sizing:border-box;width:min(960px,100%);min-height:164px;overflow:visible;
  padding:30px 28px 20px var(--rail);border:1px solid var(--ink);border-radius:16px;
  background:linear-gradient(#FBF3DF,#EDE0BF);box-shadow:inset 0 2px #fff9,0 10px 26px #39221442}
.paper:before{content:"";position:absolute;inset:5px;border:1px solid var(--brass);border-radius:11px;pointer-events:none}
.corners{position:absolute;inset:8px;pointer-events:none}.corners i{position:absolute;width:7px;height:7px;background:var(--brass);transform:translate(-50%,-50%) rotate(45deg)}
.corners i:nth-child(even){left:100%}.corners i:nth-child(n+3){top:100%}.back{position:absolute;right:14px;top:-22px;min-height:44px}
.bust{position:absolute;top:calc(120px - var(--size));width:var(--size);height:var(--size);pointer-events:none}
.left{left:0}.right{right:0}.paper.duo{padding-right:var(--rail)}.paper.narration{--rail:28px}
.bust img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 5px 5px #38251b38)}
#p1-dialog-speaker{position:absolute;left:var(--rail);top:0;transform:translateY(-50%);margin:0;
  background:var(--role,var(--teal));color:#FBF3DF;border:1px solid var(--ink);border-radius:20px;
  padding:4px 16px;font:inherit;font-weight:700;font-size:19px;line-height:1.4}
#p1-dialog-line{margin:0 0 10px;font-size:20px;line-height:1.65;white-space:pre-line;line-break:strict}
#p1-dialog-next{display:block;margin-left:auto;min-height:44px;color:var(--teal);background:none;border:0}
#p1-choices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
#p1-choices button{min-height:48px;padding:6px 12px;text-align:left;font-size:17px;color:var(--ink);
  background:#fbf3df;border:1px solid #866c47;border-radius:10px}
#p1-choices button:before{content:"▸";visibility:hidden;margin-right:6px}
#p1-choices button.is-current{outline:2px solid var(--teal);background:#dceee4}
#p1-choices button.is-current:before{visibility:visible;color:var(--teal)}
#p1-dialog kbd{float:right;border:1px solid currentColor;border-radius:5px;padding:0 5px}
@media(max-width:900px),(max-height:500px){
  #p1-dialog{--rail:134px;--size:132px;padding-bottom:calc(8px + env(safe-area-inset-bottom))}
  .paper{min-height:120px;padding-block:20px 10px;padding-right:16px}
  .bust{top:-34px}#p1-dialog-speaker{font-size:16px}
  #p1-dialog-line{font-size:16px;line-height:1.5;margin-bottom:4px}
  #p1-choices{gap:4px}#p1-choices button{min-height:44px;font-size:15px;padding:4px 6px}
}
```
名札は data-role ごとに --role を設定。宿 inn #874629、道具屋 shop #684574、ギルド guild #375679、
鍛冶師 smith #943F2E、渡し守 ferry #23766B、仲間 companion #823C53。主人公は墨色。職名を小さく併記。
珊瑚色の小さな丸印を「次へ」の手前に一点だけ置く。語り・調査は胸像を外し、名札に場所や調査対象を記す。
返事は「品物を見る」「鍋を直す」「反射板を作る」「また今度」。修理だけに「支給材で無料 · 鳴り銅を1片もらう」。
行動を変える費用・不可逆な結果だけ small で常時併記。「討伐放送なし」「結果」「+1」は出さない。
決定キーは選択中の一枚だけに表示。タッチでは消す。選択中は「次へ」を隠し、無効項目は理由を示す。
横持ちは一人表示。本文は実測2行まで、収まらない返事は独立ページに移し、最後の問いを一行残す。
幅540px以下は1列、胸像を96px、左余白を100pxにする。名札と戻るが重なる幅では職名を省く。高さ不足時は返事だけ縦スクロールし、選択位置を追従。
回転・文字拡大時は安全域と胸像の突出分を引いて再計測。読み終えた文字位置と選択IDを維持する。

## 03　会話の進行と音
Node = {id, beats, choices?, next?, end?}。出口は一種類。Beat = {speakerId, textId, expression?, motion?}。
Choice = {id, labelId, hintId?, enabled, to?}。表示文は辞書から取得。開始前に参照先・空の出口・話者を検査。
openDialog(ownerId, dlg) は依頼主を保持。旧 dlg.lines / dlg.line は ownerId の連続Beatへ変換し、choices は末尾のみ。
例　ガロ「まだ使えるよ、この鍋。」→ 主人公「材料、足りる？」→ ガロ「うん。工房のを使おうか？」→ 返事。
「鍋を直す」→ 成功時だけガロ「ほら、底を叩いてみて。いい音でしょ？」。「また今度」→ 消費なしで終了。
typing → ready → 次頁／次Beat。末尾の全文表示で choosing または終了待ちへ。決定1回で通る遷移は一つ。
choosing → locked で入力を止め、既存の combat.handleP1Choice(ch.id) を一度だけ呼ぶ。描画や送りで報酬を付けない。
res.openDialog は依頼主を保って差替え、res.close は終了。失敗時は理由を出して選び直し、syncMenuLabels() で同期。
Intl.Segmenter の書記素単位で32msずつ。「、」に100ms、「。」に180ms、「……」は一組で300ms追加。全文即時設定も用意。
Web Audio は初回操作で再開。発音文字2つごとに三角波を28ms、Gain 0→0.025→0。空白・約物・全文送りは無音。
基音Hzは hero 330、towa 392、garo 294、nii 440、isa 370、oru 262、sena 415。既存SE音量と消音に従う。
表情差分がなければ通常絵。強調Beatだけ肩を2px上げ、1度傾けて160msで戻す。動きを減らす設定では即時表示。

## 04　前の顔を一瞬も残さない
起動時に上記7人の ./portraits/portrait_<id>.png?v=p1 を各1回だけ先読み。512角RGBAを等比表示し、切り抜かない。
reduceMotion は設定と prefers-reduced-motion の論理和。既存 PORTRAIT_CACHE を復号済みImageのPromiseにする。失敗は即座に null へ変換。起動も台詞も通信を待たない。
```js
function preload(id) {
  const img = new Image(); img.alt = ""; img.dataset.owner = id;
  img.src = "./portraits/portrait_" + id + ".png?v=p1";
  PORTRAIT_CACHE.set(id, img.decode().then(() => img).catch(() => null));
}
async function swap(slot, id) {
  const token = slot.token = Symbol();
  slot.replaceChildren(); // キャッシュ命中時も、名前を書き換える前に同期消去
  const img = await PORTRAIT_CACHE.get(id);
  if (slot.token !== token || !img || !activeDialogOpen) return;
  slot.append(img);
  if (!reduceMotion) img.animate([{opacity:0,transform:"translateY(6px)"},{opacity:1,transform:"none"}],120);
}
```
開始・終了時は両slotのtokenを更新して空にし、タイマーと旧アニメーションも停止。未登録・失敗時は名前と台詞で続行。
二人場面だけ主人公を左、相手を右に固定。同じ人物が同じ位置に残る間は再挿入せず、slotの不透明度を話者1／聞き手0.55へ120msで交差。
別の会話へ旧顔をフェードアウトしない。単独時は常に左。話者名と明暗は同じ描画フレームで更新。

## 05　入力と町への復帰
Enter／Space／E／A は印字中なら全文、待機中なら送り、選択中なら決定。開始ボタンは離すまで無視し、長押し反復を止める。
↑↓／十字キー上下／スティック上下は表示順、左右は同じ行の隣へ。無効を飛ばし、倒し0.6で一歩、0.3未満で再受付。
初期位置は最初の有効な返事。実フォーカスと .is-current を同期。パッド操作後は実際のマウス移動まで hover を無効化。
クリック／タップは背景を含め全面で送り。返事表示中は押したボタンだけ決定。親への伝播とキー由来の重複clickを遮断。
Esc／B／画面の「戻る」は選択階層を一段戻す。通常会話の根では終了。物語中は「読み飛ばす？」を開き初期値は「続ける」。
承認時のみ次の選択・必須イベント・終端の直前まで送る。自動選択や報酬処理はしない。確認中の取消は元の頁に戻す。
会話中は移動・戦闘を停止。会話以外の兄弟要素を inert にし、物語中は #skill-dock、#obj-chip、#compass、左右上部HUDを隠す。
会話内にフォーカスを限定し、全文完成時だけ読み上げる。終了時は元のHUD状態・フォーカスを復元し、残留入力を破棄。

## 06　受入条件（未検証）
- [ ] Playwrightで旧版と新版を同条件で撮影。1280×720、844×390、667×375、文字拡大で顔・名札・全文・返事の欠けを確認。
- [ ] 冷／温キャッシュ、遅延、404、連続開閉、逆順応答を再現。毎描画直前に話者IDと表示画像を記録し、誤表示0件。
- [ ] 全入力で全文送り、交代、取消、スキップ、再訪を検査。消費・報酬は一度、背面操作0件、HUD復帰、例外0件。
- [ ] 実機パッドと横持ち端末で初見試遊。ガロの問いに答え、修理を断って再訪。読みやすさ、音疲れ、誤操作を聞く。
- [ ] 前後画像・入力ログ・録画を残し、独立レビューと人の試遊を別記録。自動検査だけで美術や面白さを合格にしない。
