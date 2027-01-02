// MOSSVALE Chapter 1 P1 — First 30 Minutes Story, Records & Visual State Module
// Scope: docs/v1/CHAPTER_01.md & prototype-pixel/P1_SPEC.md
// Non-destructive state stored under snapshot.p1; existing saves stay fully intact.

export const PRE_P1_BACKUP_KEY = "mossvale.pixel.slice.save.pre_p1_backup";

export const P1_PROPS = [
  { id: "wick", name: "濡れた灯芯", pos: [-6.4, -4.2, 0.0] },
  { id: "spare_wick", name: "軒下の予備", pos: [-9.2, -1.6, 0.0] },
  { id: "drift_crate", name: "浅瀬の漂着箱", pos: [14.8, -9.2, -0.9] },
  { id: "guild_board", name: "ギルド掲示板", pos: [0.6, 1.4, 1.0] },
];

export const P1_PIER_BELL_POS = [3.6, -12.2, -0.9];
export const P1_PIER_GUEST_POS = [2.4, -11.4, -0.9];

export const P1_SLIME_TARGET_KILLS = 2;

export function createDefaultP1() {
  return {
    p1Rev: 2,
    named: false,
    playerName: "旅人",
    introSkipped: false,
    arrivalStep: "pier", // "pier" | "inn_door" | "named" | "lit"
    pierBellHeard: false,
    wickClueSeen: false,
    wickUsed: null, // "split" | "spare" | "loan"
    innLit: false,
    skills: [], // ["灯し火"]
    rank: "UNREG", // "UNREG" | "F" | "E"
    jobLabel: "旅人",
    giftLabel: "目利き",
    ringCopper: 0,
    reclaimedCopper: 0, // Non-resellable rescue copper (max 1)
    hasBellRing: false, // 寄せ鈴
    niiRegular: false,
    pierLit: false,
    chapter1Complete: false,
    firstCopperOrigin: null, // "battle" | "salvage" | "craft"
    firstCopperWitnesses: [],
    firstCopperUse: null, // "sell" | "bell" | "pier"
    markerCleared: false, // Cleared after first copper choice per CODEX_HANDOFF
    senaFollowing: false,
    senaKills: 0,
    settledIds: {}, // one-shot settlement map: id -> true
    postFJobs: [], // distinct job ids after F registration (2 -> E rank!)
    seals: { strength: 0, trust: 0, life: 0 },
    commonLog: [], // [{ id, kind, actorIds, place, method, provenance, witnesses, result, text }]
    rumorsSeen: {},
    bellCooldown: 0,
  };
}

export function normalizeP1(raw) {
  const d = createDefaultP1();
  if (!raw || typeof raw !== "object") return d;
  const settledIds = raw.settledIds && typeof raw.settledIds === "object" ? { ...raw.settledIds } : {};
  const postFJobs = Array.isArray(raw.postFJobs) ? [...raw.postFJobs] : [];
  // Backfill any qualifying job settled before F registration or in earlier dev P1 saves
  for (const jobId of ["sena_battle", "shallow_crate", "garo_pot"]) {
    if (settledIds[jobId] && !postFJobs.includes(jobId)) postFJobs.push(jobId);
  }
  return {
    ...d,
    ...raw,
    arrivalStep: raw.arrivalStep || (raw.innLit ? "lit" : (raw.named ? "named" : "pier")),
    pierBellHeard: Boolean(raw.pierBellHeard || raw.innLit),
    jobLabel: raw.jobLabel || (raw.p1Rev >= 2 ? "旅人" : "剣士"),
    skills: Array.isArray(raw.skills) ? [...raw.skills] : [],
    firstCopperWitnesses: Array.isArray(raw.firstCopperWitnesses) ? [...raw.firstCopperWitnesses] : [],
    settledIds,
    postFJobs,
    seals: {
      strength: Number(raw.seals?.strength) || 0,
      trust: Number(raw.seals?.trust) || 0,
      life: Number(raw.seals?.life) || 0,
    },
    commonLog: Array.isArray(raw.commonLog) ? raw.commonLog.slice(-40) : [],
    rumorsSeen: raw.rumorsSeen && typeof raw.rumorsSeen === "object" ? { ...raw.rumorsSeen } : {},
    ringCopper: Math.max(0, Number(raw.ringCopper) || 0),
    reclaimedCopper: Math.min(1, Math.max(0, Number(raw.reclaimedCopper) || 0)),
    senaKills: Math.max(0, Number(raw.senaKills) || 0),
    bellCooldown: 0,
  };
}

export function addLog(p1, entry) {
  if (p1.commonLog.some(x => x.id === entry.id)) return false;
  p1.commonLog.push(entry);
  if (p1.commonLog.length > 40) p1.commonLog.shift();
  return true;
}

export function recordSettlement(p1, id, sealKind, countsForE = true) {
  if (p1.settledIds[id]) return false;
  p1.settledIds[id] = true;
  if (sealKind && p1.seals[sealKind] !== undefined) p1.seals[sealKind]++;
  // Record all distinct qualifying jobs even before F registration so historical work is never lost!
  if (countsForE && !p1.postFJobs.includes(id)) {
    p1.postFJobs.push(id);
  }
  return true;
}

const JOB_LABELS = { sena_battle: "川岸の討伐", shallow_crate: "浅瀬の漂着箱", garo_pot: "ガロの鍋修理" };

export function checkERankPromotion(p1) {
  if (p1.rank === "F" && p1.postFJobs.length >= 2) {
    p1.rank = "E";
    const labels = p1.postFJobs.slice(0, 2).map(id => JOB_LABELS[id] || id);
    addLog(p1, {
      id: "rank_e",
      kind: "rank",
      actorIds: ["isa"],
      place: "litona",
      method: "two_jobs",
      provenance: labels.join("+"),
      witnesses: ["isa"],
      result: "E",
      text: `イサが活動記録を確認し、Eランクへ昇格（根拠: ${labels.join(" / ")}）`,
    });
    return true;
  }
  return false;
}

export function originLabel(origin) {
  if (origin === "battle") return "セナとの戦果";
  if (origin === "salvage") return "浅瀬の拾得";
  if (origin === "craft") return "ガロの修理謝礼";
  return "未取得";
}

export function grantCopper(p1, origin, witnesses, settlementId, sealKind, rewardGold = 0, combat = null) {
  if (!recordSettlement(p1, settlementId, sealKind, true)) return { granted: false, promoted: false };
  p1.ringCopper += 1;
  if (!p1.firstCopperOrigin) {
    p1.firstCopperOrigin = origin;
    p1.firstCopperWitnesses = [...witnesses];
  }
  if (rewardGold > 0 && combat) combat.gold += rewardGold;
  const provText = originLabel(origin);
  const wText = witnesses.length ? witnesses.join("・") : "目撃者なし（本人の申告）";
  addLog(p1, {
    id: settlementId,
    kind: "copper_acquired",
    actorIds: ["player", ...witnesses],
    place: origin === "craft" ? "litona_workshop" : "litona_shore",
    method: origin,
    provenance: provText,
    witnesses: [...witnesses],
    result: "鳴り銅+1",
    text: `${provText}で鳴り銅を入手（目撃: ${wText}）`,
  });
  const promoted = checkERankPromotion(p1);
  return { granted: true, promoted };
}

export function getRumorSummary(p1) {
  if (!p1.firstCopperUse) return null;
  if (p1.firstCopperUse === "sell") {
    return "噂: 町に鳴り銅が回った。ニイの店にも新しい荷が届きそうだ。";
  }
  if (p1.firstCopperUse === "bell") {
    return "噂: 寄せ鈴の澄んだ音が川辺に響いた。セナも一緒に狩りたがっている。";
  }
  return "噂: リトナの船鐘が再び鳴り響いた！ 対岸からも返事の灯が見えた。";
}

// Crystal-clear Chapter 1 story voices (zero cryptic poetry, one unified plot):
// 1. Storm swept you into Litna town; monster 「鐘喰い」 in the Old Mine stole the harbor bell.
// 2. Relight Towa's inn lamp -> warm dawn -> Isa registers you (F rank) & assigns bell recovery.
// 3. Three clear sources of bell bronze (鳴り銅): Sena river slimes / drift crate / Garo's spare bronze pot repair.
// 4. Optional climax: defeat 「鐘喰い」 in the Old Mine (or craft Garo's reflector) -> ring the harbor bell!
export function buildNpcDialog(npcId, p1, combat) {
  const name = p1.playerName || "旅人";
  const hasAnyCopper = p1.ringCopper > 0 || p1.reclaimedCopper > 0;
  const bossDefeated = Boolean(combat?.p3?.bossFirstDefeat || combat?.p3?.bossKillCount > 0);
  const reflectorDone = Boolean(combat?.p3?.reflectorCrafted);

  if (npcId === "towa") {
    if (!p1.named) {
      return {
        speaker: "トワ（宿主）",
        lines: [
          p1.innLit
            ? "灯りは本当に助かったよ！ そういえば、まだ名前を聞いてなかったね。"
            : "まあ、ずぶ濡れじゃないか！ ほら、タオルをお使い。昨夜の嵐で川から流れ着いたんだってね。",
          "行くあてがないなら、しばらくうちにいな。身元引受人は私が書いておくよ。宿帳に名前を書いておくれ。",
        ],
        line: "宿帳に名前を書いておくれ。行くあてがないなら、私が引き受けるよ。",
        choices: [
          { id: "open_ledger", label: "宿帳に名前を書く（身元保証: トワ）", preview: "記名すると次の案内へ進めます（空欄なら「旅人」）" },
          { id: "close", label: "少し息を整える" },
        ],
      };
    }
    if (!p1.innLit) {
      return {
        speaker: "トワ（宿主）",
        lines: [
          "……ごめんね、嵐の吹き込みで宿のランプが消えちまったんだ。暗いと料理も出せないよ。",
          "入口の「濡れた灯芯」は中身が乾いてるかもしれないし、軒下にも予備を置いてるよ。どっちか点けてくれるかい？",
        ],
        line: "嵐で宿のランプが消えちまってね。入口の灯芯か、軒下の予備を点けてくれるかい？",
        choices: [
          { id: "open_wick", label: "濡れた灯芯を調べる（手帳で鑑定）" },
          { id: "use_spare", label: "軒下の予備を使う" },
          { id: "close", label: "少し見て回る" },
        ],
      };
    }
    if (p1.rank === "UNREG") {
      const legacyNote = combat?.questStage === "carry" ? "（引き継いだ用件も東の橋から続けられるよ）"
        : (combat?.questStage === "boss_down" ? "（魔物を退けた記録はちゃんと残ってるよ）" : "");
      return {
        speaker: "トワ（宿主）",
        lines: [
          `${name}、ありがとう！ 宿に温かい灯りが戻ったよ。ほら、もう夜も明けてきたね。`,
          `お礼に 20G を持っておいき。広場のイサに話せば、ギルドで仕事を始められるよ。町の船鐘を取り戻す手伝い、頼まれておくれ。${legacyNote}`,
        ],
        line: `${name}、宿に灯りが戻ったよ！ お礼に20G持っておいき。広場のイサに話せばギルド登録できるよ。${legacyNote}`,
        choices: [
          { id: "heal_rest", label: "宿で一息つく（HP全回復）" },
          { id: "close", label: "ありがとう、行ってくる" },
        ],
      };
    }
    if (p1.pierLit) {
      return {
        speaker: "トワ（宿主）",
        lines: [
          `${name}、さっき船鐘の音がここまで響いたよ……！`,
          bossDefeated
            ? "旧鉱山の『鐘喰い』まで倒したんだってね。本当にこの町の恩人だよ。いつでも帰っておいで。"
            : "渡し場に船もお客さんも戻ってきた。やっとリトナに朝が来たね。いつでも休んでいきな。",
        ],
        line: `${name}、船鐘の音がここまで響いたよ！ やっとリトナに朝が来たね。`,
        choices: [
          { id: "heal_rest", label: "宿で休む（HP全回復）" },
          { id: "close", label: "ただいま" },
        ],
      };
    }
    return {
      speaker: "トワ（宿主）",
      lines: [
        `${name}、疲れたらいつでも宿で休んでいきな。ご飯はいつも温かくしとくよ。`,
        "船鐘を鳴らすための『鳴り銅』は、川岸のセナか鍛冶屋のガロ、それに浅瀬の漂着箱から見つかるはずだよ。",
      ],
      line: `${name}、疲れたらいつでも休んでいきな。鳴り銅のことはセナかガロに聞いておいで。`,
      choices: [
        { id: "heal_rest", label: "宿で休む（HP全回復）" },
        { id: "close", label: "了解" },
      ],
    };
  }

  if (npcId === "isa") {
    if (p1.rank === "UNREG") {
      if (!p1.named) {
        return {
          speaker: "イサ（ギルド書記）",
          lines: [
            "ようこそ冒険者ギルドへ。まず宿帳の記名が必要ですね。",
            "宿でトワさんに書いてもらうか、この場で控えに記名することもできますよ。",
          ],
          line: "まず宿帳の記名が必要です。トワさんに、またはこの場で記名できます。",
          choices: [
            { id: "open_ledger", label: "この場で宿帳に記名する（トワ保証）", preview: "記名後にFランク登録へ進めます" },
            { id: "close", label: "宿へ戻る" },
          ],
        };
      }
      if (!p1.innLit) {
        return {
          speaker: "イサ（ギルド書記）",
          lines: [
            "トワさんからのお話は聞いています。先に宿のランプを点けてあげてから、また来てください。",
            "急ぎなら、こちらの貸与灯芯ですぐに登録を進めることもできます。",
          ],
          line: "先に宿のランプを点けてあげてください。急ぎなら貸与灯芯でも登録できます。",
          choices: [
            { id: "open_job_select", label: "貸与灯芯で登録を進める（職業を選ぶ）", preview: "宿を点灯し、Fランク登録と職業選択を行います" },
            { id: "close", label: "宿へ戻って灯りをつける" },
          ],
        };
      }
      const preNote = p1.postFJobs.length > 0 ? `（先に済ませた${p1.postFJobs.length}件も実績に入ります）` : "";
      return {
        speaker: "イサ（ギルド書記）",
        lines: [
          `${name}さんですね。今日からFランクの冒険者です！`,
          `町の依頼はひとつ——昨夜の嵐で奪われた「船鐘」を鳴らすため、『鳴り銅』を渡し場へ届けることです。${preNote}`,
          "まずは職業を選びましょう。今決めずに「旅人」のまま技を試してから選んでも大丈夫ですよ。",
        ],
        line: `${name}さん、今日からFランクです！ 船鐘を直す「鳴り銅」を探して、渡し場へ届けてください。`,
        choices: [
          { id: "open_job_select", label: "Fランク登録・職業を選ぶ（保留も可）", preview: "剣士・術師・狩人から選択、または旅人のまま保留できます" },
          { id: "close", label: "あとで登録する" },
        ],
      };
    }
    if (p1.rank === "F") {
      const count = p1.postFJobs.length;
      const doneText = count > 0 ? `現在の実績: ${count}/2件（${p1.postFJobs.map(id => JOB_LABELS[id] || id).join("・")}）` : "現在の実績: 0/2件";
      return {
        speaker: "イサ（ギルド書記）",
        lines: [
          "『鳴り銅』の入手先は3つあります。セナと川岸のスライムを倒す、浅瀬の漂着箱を調べる、鍛冶のガロの鍋を直す——どれでも大丈夫です。",
          `それと、本物の鐘を抱え込んだ魔物『鐘喰い』が東の奥、旧鉱山に潜んでいます。2件の仕事を済ませればEランク昇格です（${doneText}）。`,
        ],
        line: `鳴り銅は3つの道から手に入ります。本物の鐘を奪った『鐘喰い』は旧鉱山にいます（${doneText}）。`,
        choices: [
          { id: "show_log", label: "手帳の記録を見る" },
          { id: "close", label: "閉じる" },
        ],
      };
    }
    // E rank — crisp, warm, accurate!
    const factLine = bossDefeated
      ? "旧鉱山の『鐘喰い』討伐も確認済みです。素晴らしい働きでした。"
      : (reflectorDone
        ? "ガロさんと反射板で避難路を整えてくれました。町のみんなが感謝しています。"
        : (p1.firstCopperOrigin === "battle"
          ? "セナとの川岸討伐をはじめ、2件の仕事をしっかり確認済みです。"
          : "拾得・修理など確かな実績をもとにEランクへ認定しています。"));
    return {
      speaker: "イサ（ギルド書記）",
      lines: [
        `${name}さん、Eランク昇格おめでとうございます！`,
        `${factLine} 渡し場の船鐘: ${p1.pierLit ? "復旧済み" : "未復旧"}。`,
      ],
      line: `${name}さん、Eランク認定済みです！ ${factLine}`,
      choices: [
        { id: "show_log", label: "手帳の記録を見る" },
        { id: "close", label: "閉じる" },
      ],
    };
  }

  if (npcId === "garo") {
    const canFirstPot = !p1.settledIds["garo_pot"];
    const canRescue = !canFirstPot && !p1.pierLit && p1.ringCopper === 0 && p1.reclaimedCopper === 0 && (p1.firstCopperUse === "sell" || p1.firstCopperUse === "bell");
    const p3 = combat?.p3;
    const canReflector = p3 && !p3.reflectorCrafted && !p3.isaMineDone;
    if (canFirstPot) {
      return {
        speaker: "ガロ（鍛冶師）",
        lines: [
          "よう、嵐の生き残りだな！ ちょうどいいところに来た。昨夜、避難民に飯を炊いたら大鍋の底に穴が開いちまってな。",
          "修理を手伝ってくれるなら、昔「船鐘」を鋳造したときの余り銅——『鳴り銅』を一片やるぞ！ 武器や防具も安く置いといたから見ていけ。",
        ],
        line: "嵐で割れた鍋を直してくれるなら、船鐘を作った時の余り銅「鳴り銅」を一片やるぞ！",
        choices: [
          { id: "open_gear_shop", label: "武器・防具を買う（剣／弓／外套／靴）", preview: `所持金: ${combat.gold}G / 購入して即装備` },
          { id: "garo_pot_repair", label: "鍋の修理を手伝う（鳴り銅をもらう）", preview: "費用なし・戦わずに鳴り銅を1片受け取れます" },
          ...(p1.innLit && combat?.p2 && !combat.p2.unlockedJobs?.includes("mage") ? [{ id: "try_job_mage", label: "「火球」を試してみる（術師体験）", preview: "1技だけ仮貸与して試射できます（後で就任／保留を選択）" }] : []),
          ...(canReflector ? [{ id: "craft_reflector", label: "避難路用の反射板を作る（旧鉱山の別解）", preview: "戦わずに船の航路を誘導し、称号「坑道の案内人」を得ます" }] : []),
          { id: "close", label: "今はやめとく" },
        ],
      };
    }
    if (canRescue) {
      return {
        speaker: "ガロ（鍛冶師）",
        lines: [
          "おお、鳴り銅を売ったか鈴にしたか？ 安心しろ、鐘の分なら余り銅を溶かして「再生銅」を作ってやれる。",
          "もう一回修理を手伝ってくれ。店じゃ売れないが、船鐘を鳴らすには十分な音が出るぞ！",
        ],
        line: "鳴り銅が切れたか？ 修理を手伝ってくれれば、船鐘や鈴に使える「再生銅」を出してやるぞ。",
        choices: [
          { id: "garo_reclaimed", label: "修理をもう一件手伝う（再生銅をもらう）", preview: "船鐘や寄せ鈴に使える再生銅が1片もらえます（転売不可）" },
          { id: "close", label: "あとで来る" },
        ],
      };
    }
    const bellReady = p1.ringCopper >= 1 && !p1.hasBellRing;
    const bellRescueReady = p1.reclaimedCopper >= 1 && !p1.hasBellRing;
    const choices = [];
    if (bellReady) {
      choices.push({
        id: "craft_bell",
        label: "鳴り銅で「寄せ鈴」を作る（[B]集敵）",
        preview: "消費: 鳴り銅1片 / 効果: [B]で周囲の敵を引き寄せ / 船鐘用は再生銅で補えます",
      });
    } else if (bellRescueReady) {
      choices.push({
        id: "craft_bell_reclaimed",
        label: "再生銅で「寄せ鈴」を作る（[B]集敵）",
        preview: "再生銅を1片使い、周囲の敵を引き寄せる鈴を作ります",
      });
    }
    if (canReflector) {
      choices.push({
        id: "craft_reflector",
        label: "避難路用の反射板を作る（旧鉱山の別解）",
        preview: "戦わずに船の航路を誘導し、称号「坑道の案内人」を得ます",
      });
    }
    if (p1.innLit && combat?.p2 && !combat.p2.unlockedJobs?.includes("mage")) {
      choices.push({
        id: "try_job_mage",
        label: "「火球」を試してみる（術師体験）",
        preview: "1技だけ仮貸与して試射できます（後で就任／保留を選択）",
      });
    }
    choices.push({ id: "open_gear_shop", label: "武器・防具を買う（剣／弓／外套／靴）", preview: `所持金: ${combat.gold}G / 購入して即装備` });
    choices.push({ id: "close", label: "道具を見直す" });
    return {
      speaker: "ガロ（鍛冶師）",
      lines: p1.hasBellRing
        ? ["その寄せ鈴、澄んだ音だろ！ 敵の群れに鳴らせば一気に寄ってくるぞ。", "旧鉱山の『鐘喰い』に行くなら、防具も整えていけよ。"]
        : (p1.firstCopperWitnesses.includes("garo")
          ? ["助かったぜ、鍋はバッチリ直った！", "『鳴り銅』はオルの船鐘に渡すのが本命だが、鈴に加工してもいいしニイに売ってもいい。お前が決めな。"]
          : ["聞いたぞ、いい腕してるな！ 船鐘の銅が必要なら、いつでも鍋直しを手伝いに来いよ。"]),
      line: p1.hasBellRing
        ? "その寄せ鈴、いい音だろ！ 防具もいつでも見ていけよ。"
        : "船鐘の銅が必要なら、いつでも鍋直しを手伝いに来いよ。",
      choices,
    };
  }

  if (npcId === "nii") {
    const choices = [];
    if (p1.ringCopper >= 1) {
      choices.push({
        id: "sell_copper",
        label: "鳴り銅を買い取ってもらう（+40G）",
        preview: "旅費40Gを手に入れ、装備を揃えやすくなります",
      });
    }
    if (p1.reclaimedCopper >= 1 && p1.ringCopper === 0) {
      choices.push({
        id: "sell_reclaimed_denied",
        label: "再生銅を見せてみる",
        disabled: true,
        preview: "これは船鐘や鈴のための銅。お店では買い取ってもらえません。",
      });
    }
    if (p1.niiRegular && combat.gold >= 50) {
      choices.push({
        id: "buyback_copper",
        label: "鳴り銅を買い戻す（-50G）",
        preview: "消費: 50G / 取得: 鳴り銅1片（船鐘・寄せ鈴に使用可）",
      });
    }
    choices.push({ id: "open_item_shop", label: "道具・装飾を買う（回復薬 8G／銅環）", preview: `所持金: ${combat.gold}G / 回復薬: ${combat.potions || 0}本` });
    if (combat?.p3 && !combat.p3.niiShelfDone) {
      choices.push({
        id: "nii_shelf_apothecary",
        label: "「空いた棚」湿った薬草束を薬棚へ置く",
        preview: "根の香りがまだ生きている。謝礼に30Gもらえるはず",
      });
      choices.push({
        id: "nii_shelf_smith",
        label: "「空いた棚」湿った薬草束を工具棚へ置く",
        preview: "誤選択の場合は再選択できます",
      });
    }
    if (p1.firstCopperUse === "sell") {
      choices.push({
        id: "stock_invite",
        label: "仕入れ依頼を聞く（再訪の誘い）",
        preview: "売却を選んだ常連向けの次回案内",
      });
    }
    choices.push({ id: "close", label: "見るだけにする" });
    return {
      speaker: "ニイ（商人）",
      lines: p1.firstCopperUse === "sell"
        ? ["おかげで仕入れの目処が立ったよ！ 回復薬は8Gでいつでも売ってるからね。", "もし船鐘用に鳴り銅が欲しくなったら、50Gで買い戻せるように取っとくよ。"]
        : (p1.reclaimedCopper >= 1 && p1.ringCopper === 0
          ? ["おっ、それはガロの再生銅だね。船鐘専用だからうちじゃ買い取れないよ。", "旅は準備が九割だよ。回復薬とか銅環、見ていくかい？"]
          : ["いらっしゃい！ 鐘が鳴らないせいで船が止まって困ってたんだ。", "回復薬も揃えてあるよ。もし余りの『鳴り銅』があるなら高値（40G）で買い取るけど……船鐘に使うのもありだね。"]),
      line: "いらっしゃい！ 回復薬も揃えてあるよ。船鐘が戻って船が来る日を待ってるんだ。",
      choices,
    };
  }

  if (npcId === "oru") {
    const choices = [];
    if (!p1.pierBellHeard && !p1.pierLit) {
      choices.push({
        id: "oru_bell_clue",
        label: "船鐘の話を聞く（うなずく）",
        preview: "『鐘喰い』に奪われた船鐘の手掛かりを記録します",
      });
    }
    if (!p1.pierLit && p1.ringCopper >= 1) {
      choices.push({
        id: "give_pier_ring",
        label: "鳴り銅を渡し、船鐘を鳴らす！（第1章クライマックス）",
        preview: "渡し場に灯りと船便が戻り、最初のお客さんが到着します",
      });
    }
    if (!p1.pierLit && p1.reclaimedCopper >= 1) {
      choices.push({
        id: "give_pier_reclaimed",
        label: "再生銅を渡し、船鐘を鳴らす！（第1章クライマックス）",
        preview: "渡し場に灯りと船便が戻り、最初のお客さんが到着します",
      });
    }
    if (p1.innLit && combat?.p2 && !combat.p2.unlockedJobs?.includes("hunter")) {
      choices.push({
        id: "try_job_hunter",
        label: "貸与弓で「狙い射ち」を試す（狩人体験）",
        preview: "1技だけ仮貸与して試射できます（後で就任／保留を選択）",
      });
    }
    if (!p1.pierLit && !hasAnyCopper && p1.pierBellHeard) {
      choices.push({
        id: "oru_hint",
        label: "「鳴り銅」の探し方を聞く",
      });
    }
    if (p1.pierLit) {
      choices.push({ id: "oru_next", label: "対岸の様子を聞く（第2章予告）" });
    }
    choices.push({ id: "close", label: "波音だけ聞く" });

    let lines;
    if (p1.pierLit) {
      lines = bossDefeated
        ? ["……聞こえたか、あの鐘の音！ 旧鉱山の『鐘喰い』も片付けて、船まで戻ってきたぞ。", "ほら、宿の前に最初のお客さんが着いた。あんたがリトナに朝を連れてきたんだ。"]
        : ["……聞こえたぞ。今度は対岸からも返事の灯が見えた！", "ほら、宿の前に最初のお客さんが着いた。本当にありがとうな。"];
    } else if (!p1.pierBellHeard) {
      lines = [
        "息、してるな！ ……嵐の川から引き上げた時は肝が冷えたぞ。",
        "昨夜の嵐に乗じて、旧鉱山の魔物『鐘喰い』が町の船鐘を奪っていっちまった。鐘が鳴らねえと、船が一艘も近づけねえ。",
        "細かい話はあとだ。赤いひさしの宿でトワが待ってる。まず体を温めてきな。",
      ];
    } else if (!p1.innLit) {
      lines = [
        "まずは宿のトワのところへ行きな。嵐で灯りが消えて困ってるはずだ。",
        "宿の窓が灯れば、町にも元気が出る。……頼んだぞ。",
      ];
    } else if (hasAnyCopper && bossDefeated) {
      lines = [
        "おい……聞いたぞ！ 旧鉱山の『鐘喰い』を叩き伏せてきたんだってな！",
        "……そいつの鳴り銅をここに。さあ、リトナの船鐘を鳴らしてやろう！",
      ];
    } else if (hasAnyCopper && reflectorDone) {
      lines = [
        "ガロの反射板で航路まで整えてくれたか……大したもんだ！",
        "その銅をくれ。これで安全に船を呼べる。さあ、鐘を鳴らそう！",
      ];
    } else if (hasAnyCopper) {
      lines = [
        "おおっ、いい音が出る銅だな！ こいつがあれば仮の船鐘が鳴らせるぞ。",
        "旧鉱山の『鐘喰い』を倒してからでも、今すぐ鳴らしてもいい。どうする？",
      ];
    } else {
      lines = [
        "船鐘が戻らねえと、港はずっと静かなままだ……。",
        "『鳴り銅』が一片あれば仮の鐘を鳴らせるぞ。セナと川岸へ出るか、浅瀬の漂着箱、鍛冶屋のガロを当たってみな。",
      ];
    }
    return {
      speaker: "オル（渡し守）",
      lines,
      line: lines[0],
      choices,
    };
  }

  if (npcId === "sena") {
    const choices = [];
    if (!p1.settledIds["sena_battle"]) {
      choices.push({
        id: p1.senaFollowing ? "sena_dismiss" : "sena_follow",
        label: p1.senaFollowing ? "セナの同行を解く" : "セナと川岸へ行く（同行ON・共闘）",
        preview: p1.senaFollowing ? "いつでも呼び戻せます（損失なし）" : "草原のスライム2体を倒して「鳴り銅」を取り返す",
      });
    } else {
      choices.push({
        id: p1.senaFollowing ? "sena_dismiss" : "sena_follow",
        label: p1.senaFollowing ? "セナの同行を解く" : "セナを呼ぶ（共闘）",
      });
    }
    if (p1.innLit && combat?.p2 && !combat.p2.unlockedJobs?.includes("swordsman")) {
      choices.push({
        id: "try_job_swordsman",
        label: "「回転斬り」を試してみる（剣士体験）",
        preview: "1技だけ仮貸与して試せます（後で就任／保留を選択）",
      });
    }
    choices.push({ id: "close", label: "今は一人でいい" });

    let lines;
    if (p1.settledIds["sena_battle"]) {
      lines = p1.hasBellRing
        ? ["さっきの寄せ鈴、最高だったよ！ 私が前で止めるから、旧鉱山にも行こうよ。"]
        : ["ナイス連携！ これで『鳴り銅』が取り返せたね。", "オルの船鐘に渡すもよし、鍛冶のガロに預けてもよし。次は旧鉱山の『鐘喰い』だね！"];
    } else if (p1.firstCopperOrigin && !p1.firstCopperWitnesses.includes("sena")) {
      const how = p1.firstCopperOrigin === "salvage" ? "浅瀬で見つけたんだって？" : "ガロの鍋を直したんだって？";
      lines = [
        `へえ、${how} すごいね！`,
        p1.hasBellRing ? "しかもその寄せ鈴、いい音！ 今度は一緒に戦ってみようよ。" : "私はまだ見てないけど頼りになりそう。川岸へ行くときは声かけてね！",
      ];
    } else if (p1.senaFollowing) {
      lines = [
        "よし、東の橋から「川縁の草原」へ出よう！",
        "スライムを2体倒せば、呑み込まれた『鳴り銅』を取り返せるはずだよ。",
      ];
    } else {
      lines = [
        "嵐で流れた船鐘の欠片、『鳴り銅』を草原のスライムが呑み込んじゃってるの！",
        "私と一緒に行って2体退治すれば取り返せるよ。背中は任せて！",
      ];
    }
    return {
      speaker: "セナ（前衛・仲間）",
      lines,
      line: lines[0],
      choices,
    };
  }

  return null;
}

const P1_PROP_SPRITES = {};
const P1_PROP_FILES = {
  wick: "./props/prop_wick_wet.png",
  spare_wick: "./props/prop_wick_spare.png",
  drift_crate: "./props/prop_drift_crate.png",
  guild_board: "./props/prop_guild_board.png",
};
if (typeof Image !== "undefined") {
  for (const [id, url] of Object.entries(P1_PROP_FILES)) {
    const img = new Image();
    img.src = url;
    P1_PROP_SPRITES[id] = img;
  }
}

// Real Muse pixel-art props (wet wick dish, spare wick tray, mossy drift crate, guild bulletin board)
export function getP1PropEntries(w, t, p1, mood) {
  const out = [];
  const nearProp = (pos, maxD = 1.65) =>
    Math.hypot(w.p[0] - pos[0], w.p[1] - pos[1]) < maxD && Math.abs(w.p[2] - pos[2]) < 0.75;

  const drawTag = (g, u, v, txt, col = "#ffe89a") => {
    const by = v - 28 + Math.sin(t * 4.5) * 1.2;
    if (typeof window !== "undefined") {
      window.__OVERLAY_LABELS__ = window.__OVERLAY_LABELS__ || [];
      window.__OVERLAY_LABELS__.push({ kind: "tag", u, v: by, text: txt, col });
    }
  };

  const propDrawSize = {
    wick: 22,
    spare_wick: 26,
    drift_crate: 30,
    guild_board: 38,
  };

  for (const pr of P1_PROPS) {
    if ((pr.id === "wick" || pr.id === "spare_wick") && p1.innLit) continue;
    if (pr.id === "drift_crate" && p1.settledIds["shallow_crate"]) continue;
    const nearZ = (pr.pos[0] - pr.pos[1]) * Math.SQRT1_2 + 0.04;
    out.push([nearZ, (g) => {
      const [u, v] = w.px(pr.pos);
      const x = Math.round(u), y = Math.round(v);
      const pulse = Math.sin(t * 4 + pr.pos[0]) > 0.2;
      const spr = P1_PROP_SPRITES[pr.id];
      const sz = propDrawSize[pr.id] || 28;
      const bob = pr.id === "drift_crate" ? Math.round(Math.sin(t * 2.6) * 1) : 0;

      // Soft contact shadow ellipse matching prop footprint
      g.fillStyle = pr.id === "drift_crate" ? "rgba(18,38,56,0.34)" : "rgba(20,16,26,0.30)";
      g.beginPath();
      g.ellipse(x, y, Math.round(sz * 0.42), Math.max(3, Math.round(sz * 0.14)), 0, 0, Math.PI * 2);
      g.fill();

      if (spr && spr.complete && spr.naturalWidth > 0) {
        g.save();
        g.imageSmoothingEnabled = false;
        // Anchor bottom of 64px cell (y≈60) straight onto world ground point
        g.drawImage(spr, Math.round(x - sz / 2), Math.round(y - sz * 0.92 + bob), sz, sz);
        // Subtle gentle glint on interactive story pickups (never a blocky square!)
        if (pr.id !== "guild_board") {
          const ga = pulse ? 0.85 : 0.40;
          g.fillStyle = pr.id === "drift_crate"
            ? `rgba(145, 250, 232, ${ga})`
            : `rgba(255, 236, 152, ${ga})`;
          const gx = x + (pr.id === "wick" ? 0 : 2);
          const gy = y - Math.round(sz * 0.56) + bob;
          g.fillRect(gx, gy - 2, 1, 5);
          g.fillRect(gx - 2, gy, 5, 1);
        }
        g.restore();
      }
      if (nearProp(pr.pos, 1.85)) {
        const im = (typeof window !== "undefined" && window.__PIXEL_RPG_INPUT_MODE__) || "keyboard";
        const kTag = im === "gamepad" ? "[A]" : (im === "touch" ? "タップ" : "[E]");
        drawTag(g, u, v, `${kTag} ${pr.name}`, pr.id === "drift_crate" ? "#9efae6" : "#ffe89a");
      }
    }]);
  }
  return out;
}

// Dramatic state-driven Inn Windows & Pier Ship Bell overlays (readable in morning, sunset, AND night!)
export function paintInnAndPierOverlay(g, w, t, p1, mood) {
  const isDark = mood === "night";
  const isSunset = mood === "sunset";
  const pulse = 0.90 + 0.10 * Math.sin(t * 3.1);

  const fillQuad = (pts, col) => {
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.closePath();
    g.fill();
  };

  // Exact litna_town_v3 Inn facade + side-wall window polygons measured from v3_inn_grid.png (1440x810)
  const windows = [
    [[502, 192], [521, 201], [521, 226], [502, 217]], // front upper-left
    [[544, 183], [557, 190], [557, 209], [544, 202]], // attic arched window
    [[572, 227], [592, 237], [592, 261], [572, 251]], // front upper-right
    [[580, 293], [599, 303], [599, 330], [580, 320]], // front lower-right kitchen
    [[644, 247], [663, 239], [663, 257], [644, 265]], // side upper-left
  ];
  const doorGlass = [[532, 264], [552, 274], [552, 315], [532, 305]];
  const wallLamp = [526, 273];

  g.save();
  if (!p1.innLit) {
    // Extinguished dark slate windows even at night so "消えた窓" is unmistakably clear!
    const paneCol = isDark ? "rgba(18, 24, 40, 0.94)" : (isSunset ? "rgba(38, 48, 66, 0.80)" : "rgba(42, 58, 76, 0.62)");
    for (const q of windows) {
      fillQuad(q, paneCol);
      g.strokeStyle = "rgba(90, 110, 130, 0.35)";
      g.lineWidth = 1;
      g.stroke();
    }
    fillQuad(doorGlass, paneCol);
    // Unlit door lantern + subtle doorway edge cue
    g.fillStyle = "rgba(28, 32, 42, 0.9)";
    g.fillRect(wallLamp[0] - 3, wallLamp[1] - 4, 6, 7);
    g.fillStyle = "rgba(180, 210, 230, 0.25)";
    g.fillRect(284, 228, 2, 40);
  } else {
    // Lit warm golden inn windows + daytime glint!
    const glowAlpha = isDark ? 0.92 * pulse : (isSunset ? 0.78 * pulse : 0.56 * pulse);
    for (const q of windows) {
      fillQuad(q, `rgba(255, 214, 104, ${glowAlpha})`);
      g.fillStyle = `rgba(255, 246, 200, ${glowAlpha * 0.65})`;
      g.fillRect(q[0][0] + 4, q[0][1] + 7, 5, 8);
    }
    fillQuad(doorGlass, `rgba(255, 208, 96, ${glowAlpha * 0.9})`);

    // Glowing wall lantern + soft radial halo
    const rad = g.createRadialGradient(wallLamp[0], wallLamp[1], 1, wallLamp[0], wallLamp[1], isDark ? 44 : 26);
    rad.addColorStop(0, `rgba(255, 238, 155, ${isDark ? 0.55 : 0.30})`);
    rad.addColorStop(1, "rgba(255, 200, 90, 0)");
    g.fillStyle = rad;
    g.beginPath(); g.arc(wallLamp[0], wallLamp[1], isDark ? 44 : 26, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#fff8d6";
    g.fillRect(wallLamp[0] - 2, wallLamp[1] - 3, 4, 6);
  }

  // Pier ship bell post & lantern (at outer wooden jetty!)
  const [pu, pv] = w.px(P1_PIER_BELL_POS);
  const bx = Math.round(pu), by = Math.round(pv);
  // Wooden bell post
  g.fillStyle = "#3a2618";
  g.fillRect(bx - 1, by - 26, 3, 26);
  g.fillRect(bx - 1, by - 26, 9, 2);
  if (!p1.pierLit) {
    // Unlit brass-tarnished bell & cold lantern glass
    g.fillStyle = "#5c5852";
    g.fillRect(bx + 4, by - 24, 5, 5);
    g.fillStyle = "#2b303a";
    g.fillRect(bx - 3, by - 29, 5, 4);
  } else {
    // Shining brass ship bell + glowing harbor lantern + water shimmer!
    const sway = Math.round(Math.sin(t * 3.2) * 1);
    const lrad = g.createRadialGradient(bx, by - 27, 1, bx, by - 27, isDark ? 56 : 30);
    lrad.addColorStop(0, `rgba(255, 232, 130, ${isDark ? 0.72 : 0.42})`);
    lrad.addColorStop(1, "rgba(255, 195, 70, 0)");
    g.fillStyle = lrad;
    g.beginPath(); g.arc(bx, by - 27, isDark ? 56 : 30, 0, Math.PI * 2); g.fill();

    g.fillStyle = "#ffd65c";
    g.fillRect(bx + 4 + sway, by - 24, 5, 5);
    g.fillStyle = "#fff8d6";
    g.fillRect(bx + 5 + sway, by - 23, 2, 2);
    g.fillStyle = "#fff6b8";
    g.fillRect(bx - 3, by - 29, 5, 4);

    // Harbor lantern water reflection streaks
    for (let i = 0; i < 7; i++) {
      const rx = bx - 8 + Math.round(Math.sin(t * 3.0 + i * 1.1) * 4);
      const ry = by + 10 + i * 5;
      g.fillStyle = `rgba(255, 224, 128, ${isDark ? 0.58 : 0.34})`;
      g.fillRect(rx, ry, 14 - i, 2);
    }
  }
  g.restore();
}
