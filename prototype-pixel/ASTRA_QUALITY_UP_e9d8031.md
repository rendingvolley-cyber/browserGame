# MOSSVALE · Astra quality audit and Helium blueprint

**76 / 100 · +9 from 67 at `b8447f0`** | Build `36fb938` | Preview `e9d8031`

**Verdict — I’d send a friend the night pier screenshot. I’d wait to recommend the game.**
The amber windows give me a reason to cross the quay. Seconds later the game tells me to talk to two different people, shows four unusable skills and gives my fox swordsman somebody else’s face.
The best reason to recommend this chapter would be a story I can tell afterward. “I sold the metal for medicine. I still found a way to mend the bell, and I was there when the boat came in.”

## Scorecard

Seven supplied 2560×1440 stills at DPR 2, numbered in attachment order. Weighted editorial estimate. Only the prior total is available for comparison.

| Area | Points | Evidence and deduction |
|---|---:|---|
| Opening & first 5 minutes | 13/15 | #1 Pier, boat and warm diagonal of lamps make a strong invitation. The costume toast, floating book and foot ring spoil the quiet. #2 rewards compete with directions. |
| Visual cohesion & art direction | 11/15 | #2–7 Silver ears and long white hair in the world, short brown hair and a pale hood in the HUD. #7 Faceted grey rocks and a jagged white cascade look unfinished beside richly shaded leaves. |
| Overhead markers & readability | 8/10 | #4 Bottle, crest and crossed tools read at a glance. The coral question mark nearly touches Oru’s hair. A quest replaces his ferry identity. #5 Labels cover other enemies. |
| Town layout & life | 8/10 | #4 Four lamps give the steps breathing room. The central sign has two blank arms. A lamp still lines up with Towa. The long west boardwalk has no obvious purpose. |
| Field maps · Meadow / Forest | 10/15 | #5 The water ends in a giant blue triangle. #6 The bridge exit disappears under foliage. The log reads as mossy timber, its hollow barely registers. #7 The sea ends on a ruler line. |
| UI/UX & gamepad parity | 13/20 | #3 Focus is obvious but the cards resemble a web form. #2 Empty slots show real attacks. #7 Pad glyphs and an open chest are encouraging. 地図[出口] gives no usable button. |
| Narrative & job design | 13/15 | The reported broken bell, ledger and ability to defer a job give the player a stake. #3 Explaining a hybrid unlock takes more space than explaining how a beginner fights. |

**Evidence limits.** #2–3 use earlier book, scroll and purse icons. Judge v2 from #4. The dialogue busts, 最初の客 tag, shop interiors, combat timing and mine are absent. The chest still shows an outcome, not the input sequence.
Reported changes inform the score. Independent review, physical controller parity, human enjoyment and formal art acceptance remain unverified.
All figures below are proposed targets. Layout uses CSS px at 1280×720, 12 px safe inset, integer sprite scaling and native-resolution text. Preserve existing saves and credits.

## Eight changes ranked by player impact per effort

### 1 · Give the opening one voice at a time — very high impact / small

**Pain.** #1 announces 姿: 白狐剣士（斬） before the character has a job. #2 promises E will speak to Isa while E above the pier says Oru. #3 still shows breakfast behind registration.

**Spec.** During title, suppress gameplay toasts at source, interaction rings, overhead markers and prompts. Discard cosmetic startup events. Keep the moving boat, windows and current lower-third title.
Keep the primary button 116×44, enlarge the secondary hit area to 96×44. Label it 「演出を飛ばす」 if it skips only staging. Enter/A starts once. Wait for release before advancing dialogue.
After start, give the broken bell two knocks 420 ms apart with two visible ripples and 「……コン、コン。」. Let the player move within 12 s. Skip retains naming and the lamp objective.
At ignition, warm Towa’s window first for 600 ms, then lift the town through peach to daylight over 2.4 s. Keep control. Show 「灯し火を覚えた　＋20G」 once for 2 s.
Use 「青い紋章の下にいるイサへ」 for the remote objective when the crest is visible. If a quest replaces it, use 「水車の右、ギルド前のイサへ」. Only the nearby target gets E/A. Hide ambient HUD during registration.

**Check.** Capture cold start, cosmetic restore, skip and held A. Zero leaked overlays or skipped choices. Both paths reach the same lamp state and grant 20G once. Ask five newcomers who E will address at the pier. Target 5/5 correct.

### 2 · Make the HUD tell the truth about the hero — high / small

**Pain.** #2–4 The portrait in the gold frame reads as a second protagonist. Four translucent tiles with dashes make Traveler look broken. Water shines through the art.

**Spec.** Resolve field sprite, HUD portrait and dialogue bust from the equipped appearance, independently of job. Keep `portrait_hero.png` for its matching look. For 白狐 use silver fringe, both ear tips, navy collar and the same eye line in a 44 px medallion.
Until a matching portrait exists, use a frontal crop of the active sprite on #25364B. Swap all views together after decode. Never flash the previous face.
Center only bound actions in 64×64 tiles with 6 px gaps. Keep key assignments stable. Reserve one 88×32 「技を試す」 hint near a teacher. Give borrowed skills a teal 「体験」 ribbon.
Derive prompts from active bindings. If map has no pad binding, show 「地図」 alone and expose it through the menu. Hide 「JSONセーブ復元完了」 on automatic load. Keep explicit import feedback in settings.

**Check.** Compare new Traveler, trial, job change, appearance change and legacy load frame by frame. No false skills, wrong face or stale glyph. Verify every visible shortcut with keyboard and physical pad.

### 3 · Turn registration into a choice players can picture — very high / medium

**Pain.** #3 Four equally beige rectangles ask a beginner to compare paragraphs. The black focus border looks like browser chrome. The disabled card has the most copy.

**Spec.** Center an 824 px parchment panel with 20 px padding, four 187×228 cards and 12 px gutters. Below 860 px use a 2×2 grid with scroll-to-focus. Header 「ギルド登録　Fランク」 and 「あとで無料で変更できます」.
Give each card a 160×88 action vignette with the same hero silhouette, ground line and target dummy. Use 18 px names, 14 px copy and two labeled three-pip ratings for reach and control. Ratings describe play style, never imply numerical stat bonuses.

| Card | Vignette and accent | 射程 / 足止め | One-line promise |
|---|---|---|---|
| 剣士 | Copper #A84D2C circular slash | 1 / 1 | 囲まれたら、回転斬り |
| 術師 | Teal #176C70 frost spreading underfoot | 2 / 3 | 霜で止めて、火球で追う |
| 狩人 | Olive #506932 drawn bow over a trap | 3 / 2 | 罠で距離を保ち、狙い撃ち |
| 魔法剣士 | Indigo #534B86 sealed rune blade | — / — | 試練「鋼に宿る灯」で解放 |

Use a 3 px teal focus ring and gold pointer. Show the selected job’s two skills or full unlock conditions in a fixed 52 px detail strip. Locked card accepts inspection only.
Left/right browses, down reaches 「旅人のまま登録」, up restores the last card. A opens confirmation, B returns one level. Offer 「町で試す」 before commitment with the teacher’s name and location.

**Check.** Five first-time players get ten seconds. At least four identify the ranged class and how to defer. Pad-only inspection, cancel, trial and registration must preserve focus and grant no locked skills.

### 4 · Carry the water beyond the map — high / medium

**Pain.** Removing black revealed the cutout. #2 A lavender wedge occupies much of the foreground. #5 Shows the far corner of a rectangular water plane. #7 A hard horizontal band sits behind the trees.

**Spec.** Extend the existing water pattern past the maximum camera footprint by 96 px at minimum zoom. Anchor ripples to world coordinates. Keep shoreline foam tied to land. Never fade foreground water into sky.
Blend the last 64–96 px of distant water into a haze sampled from the current time palette. Start with morning #8FC4C7, dawn #D9ABAB, night #263957. Preserve some ripple contrast through the blend.
Where open sky is visible, break the horizon with two low islet silhouettes, 80–150 px wide, 12–24 px tall, 15–22% opacity. Keep the title’s text area clear. Limit corner darkening to 8%.
At the waterfall, carry white streaks down to a 72×14 broken foam ellipse. Add two dark rock ledges behind the fall. Remove the pale polygon between the cascade and river.

**Check.** Match #1, #2, #4, #5 and #7 at 16:9 and 21:9. Pan to each limit in three light states. No visible plane corner, straight color cutoff, sliding foam or new walkable water. Keep old_mine dark.

### 5 · Clear the route through people, signs and foliage — high / medium

**Pain.** #4 The icons do most of the town’s wayfinding. #5 One slime’s name sits across another slime. #6 A tree hides where the bridge lands. More markers would make all three worse.

**Spec.** Anchor 24 px facility emblems and 28 px quest marks 6 px above the tallest idle frame. Prioritize turn-in, available, active, service. Retain the service in the nearby prompt, e.g. 「オル　渡し船・納品」.
Move Towa sideways 20 screen px along the storefront after checking navigation. Paint a bed and crest on the town sign arms, 12×10 each. Match actual directions. Give the forest fork a chest trail symbol and bridge symbol.
Use the west boardwalk for the returning guest’s walk to the inn. Put 「最初の客」 6 px above that NPC’s head in a 14 px native-text label. Hide it during dialogue and after greeting. Current position unseen.
Show enemy names only on target, threat or damage for 1.5 s. Move 守 values to inspection. Suppress lower-priority labels on overlap. Fade occluding crowns to 35% over 120 ms on approach, retaining the trunk.
Expose 32 px of bridge landing. Deepen the fallen log’s near opening with a 12×8 dark core and a 2 px lit rim. Check at play size before commissioning another log.

**Check.** Repeat #4–6 with moving actors. No label covers a face, enemy body or attack cue. Walk both ways across the bridge. Follow the guest to the inn with markers off and check the tag against the HUD at both screen edges.

### 6 · Let the first 20G buy a meaningful decision — high / medium

**Pain.** #4 Locates services well. A potion and crossed tools alone cannot explain who sells protection, what will change after purchase or why to come back. Shop screens were unseen.

**Spec.** Reuse one 760×416 counter with a 176 px merchant column, 304 px stock list, 232 px comparison pane and 48 px total padding/gaps. Use 44 px rows. Always show held count, price, gold after purchase and equipped delta.

| Counter | Identity and opener | First useful decision |
|---|---|---|
| ニイ · 道具 | Green bottle, herb bundles, 「川へ行くなら、一本ね。」 | 回復薬 8G, quantity 1 by default, show actual HP restored and stock held |
| ガロ · 鍛冶 | Copper tongs, glowing coals, 「刃を見るか、鈴を打つか？」 | Compare weapon damage and preview 鳴り銅 cost before crafting |
| 防具屋 | Separate shield sign and padded coat rack beside forge, blue cloth #385578 | Own interaction point and 「防具を試着」 heading. Preview an existing starter piece at 16G and incoming damage before/after |
| トワ · 宿 | Brass lantern, open ledger, 「今夜も窓を灯しておくよ。」 | Show sleep benefit, time change and actual fee. Honor earned lodging. Offer 手帳 separately |

Use existing stock and cast. No new building. Left/right adjusts quantity. A reviews then confirms, B cancels. Offer 「今すぐ装備」 after purchase. Show shortfall 「あと4G」 and a route back to paid repair work.
At the first copper decision, show 「売る／寄せ鈴を作る／船鐘に使う」 consequences and a replenishment route before spending. On return, have the affected NPC acknowledge that exact choice.

**Check.** At 20G, buying a potion leaves 12G and rules out immediate armor. Cancel changes nothing. At 0G prove a recovery route. Test held A, full inventory, reload, buyback and three copper outcomes without duplicate grants.

### 7 · Teach one combat decision per encounter — very high / large

**Pain.** #5 Leads with a remaining count and 守0. #7 The bee has a good silhouette but the reward text fades into foliage. Stills cannot establish impact, difficulty or trial balance.

**Spec.** Aim for lamp by minute 7, registration by 10, first copper by 18, spend by 25 and a personal response by 30. Keep salvage and repair equally viable. No timers or required kill quota for the peaceful routes.
Offer one borrowed move at a time against a town practice target, free for three casts with immediate retry. Restore the previous binding on exit, job change or reload. Preserve permanent learning. Return focus to the teacher.
On confirmed hit, use 45 ms hit-stop, a 70 ms local tint, six directional chips and one dry impact. Guard break gets 85 ms and a lower crack. Cap at one stop per swing, buffer dodge for 120 ms, keep UI live. Misses get air sound only.
Use 14 px cream reward text with 2 px dark outline, 800 ms solid then 200 ms fade. Reduced effects retain hit pose, damage and telegraph shape with no shake or flash.
**Meadow.** Split the five into 1 / 2 / 2. First slime winds up 700 ms and falls in 2–3 basic hits. Pair a shooter with cover next, then let the player group the last pair. Guarantee combat-route copper once.
**Mist Forest.** Stage six as 2 / 2 / 2. Teach a 650 ms wolf lane, then a bee’s marked landing. Finish with 白霧狼 calling its partner over 1.4 s. Interrupt delays that partner, never creates an extra required kill.

**Check.** Log hit, dodge, damage, clear time and healing by job including Traveler. Target median 20–35 s Meadow and 35–60 s Forest from aggro to final hit excluding travel. Compare 30/60 fps, muted play and effects off. No dropped buffered dodge or frozen scene after pause.

### 8 · Pay off the two knocks at the mine and the pier — high / large

**Pain.** The opening makes a promise about a boat and a missing light. A boss victory banner alone would leave that promise unpaid. Mine and ending are prospective designs.

**Spec.** Keep the mine optional. Place two pillars with two hero widths of clearance around each. Give 鐘喰い the pier’s two knocks 420 ms apart and matching floor pulses. At 1.2 s lock and launch a two-body-wide charge along the marked lane.
Allow sidestep, guard, pillar collision or 溜め突き during the second beat. A collision or interrupt exposes the bell for 2 s. Follow with a 100° fan, 900 ms tell and 1.1 s recovery. Below 50% alternate the order. Keep timing stable.
Start at 22% max HP per unguarded charge and 15% per fan on baseline gear. Tune HP for 60–90 s and 3–5 openings. Defeat returns to town and resets boss HP only. Keep loot and quest progress.
For 「止まった坑道」 accept victory or joint reflector crafting. Award the agreed map and title once. Only victory earns a kill record and announcement. Neither route gates the guest.
When inn window and ferry light are restored, stage the first arrival once. Reprise #1’s camera in daylight. Two knocks, a reply from the pier, then 「一人、泊まれますか？」. Towa opens the ledger to the player’s name.
Persist arrival and greeting separately. Skip resolves the scene once. Return control on the same save with 「町に残る」 available. Leave repeat hunts behind explicit re-expedition.

**Check.** Clear with all three base jobs and Traveler. Also finish without a kill, level threshold or full quest log. Reload before arrival, mid-greeting and after credits. No duplicate guest, reward, false victory or locked exit.

## Helium · next three commits in order

1. **A — `fix(opening): isolate title HUD and align avatar, prompts and markers`**  
   Ship #1–2 and #5’s overlay rules. Use the sprite crop immediately. Capture matched #1–5 and #7 before/after, including restored cosmetics, keyboard and pad switching.
2. **B — `feat(chapter1): connect guild trials, counters and field combat`**  
   Ship #3–4, #5’s environment work and #6–7. Batch missing art variants through Muse, compare against reuse at play size. Gate C on the first 30 minutes, three copper paths and reproducible input logs.
3. **C — `feat(chapter1): resolve the mine and welcome the first guest`**  
   Ship #8 and the guest walk/tag. Verify old saves, both mine resolutions, a mine bypass, boss defeat, repeat hunt and uninterrupted post-chapter play.

For each commit retain a stable baseline, matched browser captures, input traces, console errors and frame times. Run three improvement passes, five maximum. Record independent review and human play separately.
**Recommendation gate.** Ask five fresh players what their copper changed and why the boat returned. Target four clear answers without prompting. Record where each wanted to keep playing or quit. Automated passes alone cannot settle that judgment.
