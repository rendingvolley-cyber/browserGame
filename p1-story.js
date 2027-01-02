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
    result: "細工用の銅板+1",
    text: `${provText}で「細工用の銅板」を入手（目撃: ${wText}）`,
  });
  const promoted = checkERankPromotion(p1);
  return { granted: true, promoted };
}

export function getRumorSummary(p1) {
  if (!p1.firstCopperUse) return null;
  if (p1.firstCopperUse === "sell") {
    return "噂: 細工用の銅板が市場に回った。ニイが次の仕入れ先を広げている。";
  }
  if (p1.firstCopperUse === "bell") {
    return "噂: 誘い鈴の指輪の音が評判だ。セナが一緒に試したそうにしている。";
  }
  return "噂: 桟橋のランタンが灯り、渡し舟が再開した！ 最初のお客さんが着いた。";
}

// MOSSVALE Chapter 1 Story — Astra V2 (CH1_STORY_ASTRA_V2.md)
// Grounded strictly in docs/v1/* & what actually exists on all 4 Blender maps:
// - Protagonist: former train station lost-and-found clerk -> flood blackout -> matching flames -> isekai Litna
// - Litna problem: mine closed -> trade bridge washed out -> pier lantern broke -> inn kitchen wick got wet
// - Copper sheet (internal key ringCopper kept 100% save-compatible): 細工用の銅板 / 打ち直した銅板
// - Old Mine giant iron bell: 坑道の退避鐘 (evacuation bell), inhabited by 鐘喰い. NOT a town bell!
export function buildNpcDialog(npcId, p1, combat) {
  const name = p1.playerName || "旅人";
  const hasAnyCopper = p1.ringCopper > 0 || p1.reclaimedCopper > 0;
  const bossDefeated = Boolean(combat?.p3?.bossFirstDefeat || combat?.p3?.bossKillCount > 0);
  const reflectorDone = Boolean(combat?.p3?.reflectorCrafted);
  const potDone = Boolean(p1.settledIds?.["garo_pot"]);

  if (npcId === "towa") {
    if (!p1.named) {
      return {
        speaker: "トワ（宿主）",
        lines: [
          p1.innLit
            ? "灯りは本当に助かったよ！ そういえば、まだ名前を宿帳に書いてなかったね。"
            : "まあ！ 頭からずぶ濡れじゃないか。オルさんに連れられてきたんだね。とにかく、座りな。",
          "泊まっていくなら、宿帳に名前を頼めるかい。身元保証の欄は、ひとまず私が書いておくよ。",
        ],
        line: "泊まっていくなら、宿帳に名前を頼めるかい。保証人の欄は私が書いとくよ。",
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
          "……ごめんね、雨の吹き込みで厨房のランプまで濡れちまったんだ。暗くて鍋の中も見えないよ。",
          "入口の「濡れた灯芯」を調べてみるか、軒下の予備を探してきてくれるかい？",
        ],
        line: "雨で厨房のランプが消えちまったんだ。入口の灯芯か、軒下の予備を見てきてくれるかい？",
        choices: [
          { id: "open_wick", label: "濡れた灯芯を調べる（手帳で鑑定）" },
          { id: "use_spare", label: "軒下の予備を使う" },
          { id: "close", label: "少し見て回る" },
        ],
      };
    }
    if (p1.rank === "UNREG") {
      return {
        speaker: "トワ（宿主）",
        lines: [
          `やっと鍋の中が見えるよ。……そうだ、${name}。あんたも食べるだろ？ 少し多めに作るよ。`,
          "それと、はい。今日のお手伝い賃（20G）。広場のギルドのイサに話せば、Fランクに登録してもらえるよ。",
        ],
        line: `やっと鍋の中が見えるよ、${name}。お手伝い賃の20Gを持っておいき。広場のイサが登録してくれるよ。`,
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
          `おや、${name}。おかえり。……久しぶりだねえ、渡し舟でお客さんが来るなんて。`,
          potDone
            ? "あんたが直してくれた大鍋、さっそく出番だよ！ あんたの分もあるから、冷めないうちに戻っといで。"
            : "小鍋じゃ足りないかねえ。今日は二つ火にかけようか。あんたの分もあるからね。",
        ],
        line: `おかえり、${name}。渡し舟でお客さんが来るなんて久しぶりだねえ。`,
        choices: [
          { id: "heal_rest", label: "宿で休む（HP全回復）" },
          { id: "close", label: "ただいま" },
        ],
      };
    }
    return {
      speaker: "トワ（宿主）",
      lines: [
        `${name}、疲れたらいつでも相部屋で休んでいきな。ご飯はいつも温かくしとくよ。`,
        "そうだ、うちの大鍋に穴が開いててね。鍛冶屋のガロのとこで直す手伝いをしてくれたら助かるよ。……あ、昔ここにも出身地を書けない旅人が泊まったことがあるんだよ。",
      ],
      line: `${name}、疲れたらいつでも休んでいきな。大鍋の修理も、気が向いたらガロに聞いておくれ。`,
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
            "宿でトワさんに書いてもらうか、この場で控えに記名することもできます。",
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
            "トワさんの紹介を確認しました。先に宿のランプを点けてから、またお越しください。",
            "急ぎなら、貸与灯芯ですぐに登録を進めることもできます。",
          ],
          line: "先に宿のランプを点けてからどうぞ。急ぎなら貸与灯芯でも登録できます。",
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
          `保証人はトワさんですね。${name}さん、Fランクとして登録します。`,
          `出身地の欄は、書ける範囲で構いません。過去にも同じように遠方から流れ着いた方の記録がありますから。${preNote}`,
          "職業欄は今選んでも、保留して「旅人」のまま技を試しても大丈夫です（後から無料で変更可）。",
        ],
        line: `${name}さん、Fランクとして登録します。職業欄は保留することもできますよ。`,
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
          "いま町に出ている仕事は、川岸の荷探し、宿の大鍋修理、ニイの棚整理、桟橋ランタンの修理材集めです。戦わずにできる仕事もあります。",
          `また、閉山した旧鉱山の退避路に魔物『鐘喰い』が居座っています。討伐でも、ガロさんと反射板を作る形でも構いません（E昇格まで ${doneText}）。`,
        ],
        line: `町の仕事は戦わなくても達成できます。旧鉱山の『鐘喰い』も討伐・反射板どちらでも可です（${doneText}）。`,
        choices: [
          { id: "show_log", label: "手帳の記録を見る" },
          { id: "close", label: "閉じる" },
        ],
      };
    }
    // E rank — strictly factual!
    const factLine = (bossDefeated && reflectorDone)
      ? "退避路の目印づくりと、『鐘喰い』討伐の両方を確認済みです。素晴らしい働きでした。"
      : (bossDefeated
        ? "旧鉱山での『鐘喰い』討伐を確認済みです。荷捌き場の危険を取り除いていただきました。"
        : (reflectorDone
          ? "訂正。討伐ではなく、ガロさんとの反射板による避難路確保として記録しています。"
          : (p1.firstCopperOrigin === "battle"
            ? "セナとの川岸の荷回収など、確かな実績を確認済みです。"
            : "拾得・修理など、目撃された事実をもとにEランクへ認定しています。")));
    return {
      speaker: "イサ（ギルド書記）",
      lines: [
        `${name}さん、Eランク待遇（指名・宿の机）が有効です。`,
        `${factLine} 渡し場: ${p1.pierLit ? "ランタン復旧・運航中" : "未復旧"}。`,
      ],
      line: `${name}さん、Eランク認定済みです。${factLine}`,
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
          "よう、流れ着いた新入りだな。鉱山が閉じて大工房は止まったが、俺の炉はまだ動いてるぜ。",
          "トワのとこの大鍋に3ミリの穴が開いててな。客を迎えるには大鍋がいる。修理を手伝ってくれたら、手間賃に「細工用の銅板」を一枚やるぞ。",
        ],
        line: "宿の大鍋を直す手伝いをしてくれたら、手間賃に「細工用の銅板」を一枚やるぞ。",
        choices: [
          { id: "open_gear_shop", label: "武器・防具を買う（専用ショップ）", preview: `所持金: ${combat.gold}G / 能力値差分を見ながら購入` },
          { id: "garo_pot_repair", label: "大鍋の修理を手伝う（細工用の銅板をもらう）", preview: "費用なし・戦わずに銅板を1枚受け取れます" },
          ...(p1.innLit && combat?.p2 && !combat.p2.unlockedJobs?.includes("mage") ? [{ id: "try_job_mage", label: "「火球」を試してみる（術師体験）", preview: "1技だけ仮貸与して試射できます（後で就任／保留を選択）" }] : []),
          ...(canReflector ? [{ id: "craft_reflector", label: "退避路用の反射板を作る（旧鉱山の別解）", preview: "松明の光で出口を示し、称号「坑道の案内人」を得ます" }] : []),
          { id: "close", label: "今はやめとく" },
        ],
      };
    }
    if (canRescue) {
      return {
        speaker: "ガロ（鍛冶師）",
        lines: [
          "おお、銅板を売ったか指輪にしたか。大丈夫だ、修理で出た端材を打ち直せば「打ち直した銅板」が出る。",
          "店じゃ売れないが、桟橋のランタンの留め具には十分だ。もう一回手伝っていきな。",
        ],
        line: "銅板が足りなきゃ、端材を打ち直した銅板を作ってやれるぞ。銭がなくても大丈夫だ。",
        choices: [
          { id: "garo_reclaimed", label: "修理を手伝う（打ち直した銅板をもらう）", preview: "渡し場や指輪に使える銅板を1枚受け取れます（転売不可）" },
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
        label: "銅板で「誘い鈴の指輪」を作る（[B]集敵）",
        preview: "消費: 細工用の銅板1枚 / 効果: [B]で周囲の敵を引き寄せ",
      });
    } else if (bellRescueReady) {
      choices.push({
        id: "craft_bell_reclaimed",
        label: "打ち直した銅板で「誘い鈴の指輪」を作る（[B]集敵）",
        preview: "消費: 打ち直した銅板1枚 / 効果: [B]で周囲の敵を引き寄せ",
      });
    }
    if (canReflector) {
      choices.push({
        id: "craft_reflector",
        label: "退避路用の反射板を作る（旧鉱山の別解）",
        preview: "松明の光で出口を示し、称号「坑道の案内人」を得ます",
      });
    }
    if (p1.innLit && combat?.p2 && !combat.p2.unlockedJobs?.includes("mage")) {
      choices.push({
        id: "try_job_mage",
        label: "「火球」を試してみる（術師体験）",
        preview: "1技だけ仮貸与して試射できます（後で就任／保留を選択）",
      });
    }
    choices.push({ id: "open_gear_shop", label: "武器・防具を買う（専用ショップ）", preview: `所持金: ${combat.gold}G / 能力値差分を見ながら購入` });
    choices.push({ id: "close", label: "道具を見直す" });
    return {
      speaker: "ガロ（鍛冶師）",
      lines: p1.hasBellRing
        ? ["その誘い鈴の指輪、いい出来だろ。あと一打で割れるところで止めたから音がよく通る。", "森や旧鉱山へ行くなら、靴の底と防具も見せていけよ。"]
        : (p1.firstCopperWitnesses.includes("garo")
          ? ["助かったぜ、宿の大鍋はバッチリ直った！", "渡した銅板は売ってもいいし、指輪にしてもいい、オルのランタンに使ってもいい。自分で決めな。"]
          : ["噂は聞いたぜ。銅板が必要なら、端材の修理仕事はいつでもあるからな。"]),
      line: p1.hasBellRing
        ? "その誘い鈴の指輪、音がよく通るだろ。防具もいつでも見せていけ。"
        : "銅板が必要なら、いつでも修理を手伝いに来いよ。",
      choices,
    };
  }

  if (npcId === "nii") {
    const choices = [];
    if (p1.ringCopper >= 1) {
      choices.push({
        id: "sell_copper",
        label: "細工用の銅板を買い取ってもらう（+40G）",
        preview: "仕入れ代金40Gを手に入れ、装備を揃えやすくなります",
      });
    }
    if (p1.reclaimedCopper >= 1 && p1.ringCopper === 0) {
      choices.push({
        id: "sell_reclaimed_denied",
        label: "打ち直した銅板を見せてみる",
        disabled: true,
        preview: "修理用の端材のため、お店では買い取ってもらえません。",
      });
    }
    if (p1.niiRegular && combat.gold >= 50) {
      choices.push({
        id: "buyback_copper",
        label: "細工用の銅板を買い戻す（-50G）",
        preview: "消費: 50G / 取得: 細工用の銅板1枚",
      });
    }
    choices.push({ id: "open_item_shop", label: "道具・装飾を買う（専用ショップ）", preview: `所持金: ${combat.gold}G / 回復薬: ${combat.potions || 0}本` });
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
        ? ["おかげで仕入れの目処が立ったよ！ 回復薬はいつでも8Gで売ってるからね。", "もし渡し場用に銅板が欲しくなったら、50Gで買い戻せるように取っとくよ。"]
        : (p1.reclaimedCopper >= 1 && p1.ringCopper === 0
          ? ["おっ、それはガロの端材だね。ランタンとか指輪専用だから、うちじゃ買い取れないよ。", "……で、回復薬とか銅環、見ていくかい？ 旅は準備が九割だよ。"]
          : ["いらっしゃい！ 橋が流されてから仕入れが細っちゃってね。", "草原の先に杉の森があるでしょ。あの道が使えた頃はもっと賑やかだったんだけどね。回復薬も銅環も見てってよ！"]),
      line: "いらっしゃい！ 橋が流されてから仕入れが細っちゃって。道具でも見てってよ！",
      choices,
    };
  }

  if (npcId === "oru") {
    const choices = [];
    if (!p1.pierBellHeard && !p1.pierLit) {
      choices.push({
        id: "oru_bell_clue",
        label: "ここはどこですか？ と聞く",
        preview: "リトナの宿と、壊れた桟橋のランタンについて聞きます",
      });
    }
    if (!p1.pierLit && p1.ringCopper >= 1) {
      choices.push({
        id: "give_pier_ring",
        label: "細工用の銅板を渡し、桟橋のランタンを直す",
        preview: "渡し舟が再開し、最初のお客さんが着きます（第1章の節目）",
      });
    }
    if (!p1.pierLit && p1.reclaimedCopper >= 1) {
      choices.push({
        id: "give_pier_reclaimed",
        label: "打ち直した銅板を渡し、桟橋のランタンを直す",
        preview: "渡し舟が再開し、最初のお客さんが着きます（第1章の節目）",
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
        label: "銅板の探し方を聞く",
      });
    }
    if (p1.pierLit) {
      choices.push({ id: "oru_next", label: "対岸の様子を聞く（第2章予告）" });
    }
    choices.push({ id: "close", label: "波音だけ聞く" });

    let lines;
    if (p1.pierLit) {
      if (bossDefeated && reflectorDone) {
        lines = [
          "山の連中が話してたぞ。道の目印も、大物退治も、ずいぶん世話になったってな。",
          "じゃあ、川の方は俺が働く番だ。ほら、最初のお客さんが着いたぞ。",
        ];
      } else if (bossDefeated) {
        lines = [
          "イサから聞いたぞ。山の大物も仕留めたんだってな。",
          "こっちは舟を出せるようになった。山へ行く連中にも、また乗ってもらえるかもしれんな。",
        ];
      } else if (reflectorDone) {
        lines = [
          "坑道に、出口の目印をつけたそうだな。あっちじゃ松明、こっちじゃランタンか。",
          "……帰る道が見えるってのは、ありがたいもんだ。",
        ];
      } else {
        lines = [
          "山の方は、まだ危ないところもある。だが、宿に泊まりたい人もいるんだ。",
          "まずは、その人たちを運ぼう。……灯が見えてよかったな。",
        ];
      }
    } else if (!p1.pierBellHeard) {
      lines = [
        "おい。……聞こえるか。舟の脇で、板にしがみついてたんだぞ。",
        "ここはリトナ。川沿いの宿場町だ。親父の昔話じゃ、互いの岸が灯を見失う夜に、迷い人が流れ着くってな。",
        "その格好じゃ風邪をひく。上に赤いひさしが見えるだろ。宿のトワに、俺が連れてきたと言いな。",
      ];
    } else if (!p1.innLit) {
      lines = [
        "そいつ（ランタン）は増水で留め具が折れてな、風が吹くと消えちまう。",
        "お前さんはまず赤いひさしの宿で体を温めてこい。",
      ];
    } else if (hasAnyCopper) {
      lines = [
        "おっ、その厚みなら使えそうだ。ガロに頼んで、桟橋のランタンの留め具にしたい。",
        "自分で稼いだ品だ。売っても指輪にしてもいいが、渡し場を直すなら一枚使わせてもらえるか？",
      ];
    } else {
      lines = [
        "昔は朝から晩まで舟を出してた。橋が流されてからは、こいつが頼りだったんだが……。",
        "薄い銅板が一枚ありゃ、ガロが金具にしてくれる。セナと荷を探すか、ガロの修理を手伝って手に入るぞ。",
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
        preview: p1.senaFollowing ? "いつでも呼び戻せます（損失なし）" : "草原のニイの荷を群れから取り戻す",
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
        ? ["その誘い鈴の指輪、いいね！ 私が前で受け止めるから、森の狼も一緒に見に行こうよ。"]
        : ["ナイス連携！ これでニイの荷も戻るし、取り分の銅板ももらえたね。", "次は霧杉の森や、旧鉱山の方も行ってみない？"];
    } else if (p1.firstCopperOrigin && !p1.firstCopperWitnesses.includes("sena")) {
      const how = p1.firstCopperOrigin === "salvage" ? "浅瀬から荷箱を回収したんだって？" : "ガロの大鍋修理を手伝ったんだって？";
      lines = [
        `へえ、${how} すごいね！`,
        p1.hasBellRing ? "しかもその指輪、いい音！ 今度は一緒に戦ってみようよ。" : "私は見てないけど頼りになりそう。川岸へ行くときは声かけてね。",
      ];
    } else if (p1.senaFollowing) {
      lines = [
        "よし、東の橋から「川縁の草原」へ出よう！",
        "スライムの群れを2体片付ければ、ニイの仕入れ荷に近づけるはずだよ。",
      ];
    } else {
      lines = [
        "増水で流されたニイの仕入れ荷が、草原の川岸に引っかかってるんだ。",
        "苔スライムが周りに集まってて一人じゃきついんだよね。一緒に行ってくれない？",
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

  // Pier wooden lantern post (at outer wooden jetty — NO fake bell in Litna!)
  const [pu, pv] = w.px(P1_PIER_BELL_POS);
  const bx = Math.round(pu), by = Math.round(pv);
  // Sturdy timber lantern post & cross-arm
  g.fillStyle = "#3a2618";
  g.fillRect(bx - 1, by - 26, 3, 26);
  g.fillRect(bx - 1, by - 26, 8, 2);
  if (!p1.pierLit) {
    // Broken unlit pier lantern glass
    g.fillStyle = "#2b303a";
    g.fillRect(bx + 3, by - 24, 5, 6);
    g.fillStyle = "#5c5852";
    g.fillRect(bx + 2, by - 25, 7, 1);
  } else {
    // Restored warm harbor lantern + shimmering water reflections!
    const sway = Math.round(Math.sin(t * 2.8) * 1);
    const lrad = g.createRadialGradient(bx + 5, by - 21, 1, bx + 5, by - 21, isDark ? 60 : 34);
    lrad.addColorStop(0, `rgba(255, 232, 130, ${isDark ? 0.78 : 0.46})`);
    lrad.addColorStop(1, "rgba(255, 195, 70, 0)");
    g.fillStyle = lrad;
    g.beginPath(); g.arc(bx + 5, by - 21, isDark ? 60 : 34, 0, Math.PI * 2); g.fill();

    g.fillStyle = "#ffd65c";
    g.fillRect(bx + 3 + sway, by - 24, 5, 6);
    g.fillStyle = "#fffbe0";
    g.fillRect(bx + 4 + sway, by - 23, 3, 4);
    g.fillStyle = "#3a2618";
    g.fillRect(bx + 2 + sway, by - 25, 7, 1);

    // Harbor lantern water reflection streaks
    for (let i = 0; i < 7; i++) {
      const rx = bx - 6 + Math.round(Math.sin(t * 3.0 + i * 1.1) * 4);
      const ry = by + 10 + i * 5;
      g.fillStyle = `rgba(255, 224, 128, ${isDark ? 0.58 : 0.34})`;
      g.fillRect(rx, ry, 14 - i, 2);
    }
  }
  g.restore();
}
