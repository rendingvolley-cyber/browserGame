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
    return "噂: 町に鳴り銅が流通した。ニイが次の仕入れ先を広げている。";
  }
  if (p1.firstCopperUse === "bell") {
    return "噂: 寄せ鈴の澄んだ音が川辺に響いた。セナが腕試しに誘っている。";
  }
  return "噂: 桟橋で船鐘が鳴った！対岸からも返事の灯が見えたという。";
}

// Strict character voices & constraints (CHAPTER_01.md §7):
// トワ: short warm caretaker
// オル: cautious ferryman listening to sound
// ガロ: blacksmith speaking in measurements
// ニイ: merchant asking questions
// イサ: concise guild clerk, NEVER asserts unconfirmed kills
// セナ: vanguard companion; uses HEARSAY if she wasn't a witness!
export function buildNpcDialog(npcId, p1, combat) {
  const name = p1.playerName || "旅人";
  const hasAnyCopper = p1.ringCopper > 0 || p1.reclaimedCopper > 0;

  if (npcId === "towa") {
    if (!p1.named) {
      return {
        speaker: "トワ（宿主）",
        lines: [
          p1.innLit
            ? "あっ、灯りはありがとう！ そういえば名前をまだ宿帳に書いてなかったね。"
            : "ずぶ濡れだね。ほら、これ巻いときな。……あんたを捜しに出て、火を濡らしちまった。",
          "宿帳、ここに名前を書きな。保証人の欄は私が書いとくよ。所持金 0G、仕事なし……まずはここからだね。",
        ],
        line: "宿帳、ここに名前。保証人の欄は私が書くよ。",
        choices: [
          { id: "open_ledger", label: "宿帳に名前を書く（身元保証: トワ）", preview: "記名するとギルド登録へ進めます（空欄なら「旅人」）" },
          { id: "close", label: "少し息を整える" },
        ],
      };
    }
    if (!p1.innLit) {
      return {
        speaker: "トワ（宿主）",
        lines: [
          "あんたを捜しに出て、厨房の灯芯まで濡らしちまった。",
          "鍋は煮えてるんだけどね、暗くて椀がどこだか。入口の灯芯か、軒下の予備、見てきてくれるかい？",
        ],
        line: "鍋は煮えてるんだけどね、椀がどこだか。入口の灯芯か、軒下の予備を見てきてくれるかい？",
        choices: [
          { id: "open_wick", label: "濡れた灯芯を調べる（手帳鑑定）" },
          { id: "use_spare", label: "軒下の予備を使う" },
          { id: "close", label: "少し見て回る" },
        ],
      };
    }
    if (p1.rank === "UNREG") {
      const legacyNote = combat?.questStage === "carry" ? "（引き継いだ水門の用件も、東の橋からそのまま続けられるよ）"
        : (combat?.questStage === "boss_down" ? "（大苔を退けた記録、ちゃんと残ってるよ）" : "");
      return {
        speaker: "トワ（宿主）",
        lines: [
          `${name}、おかげで厨房に灯りが戻ったよ！ ほっとして膝が抜けそう。名前、もう宿帳に書いておいたからね。`,
          `冷める前に食べな。広場のイサに話せばギルド登録（Fランク）できるよ。紹介状は私から出しとくね。${legacyNote}`,
        ],
        line: `${name}、もう名前は宿帳に書いといたよ。冷める前に食べな。広場のイサに [E] で話せばギルド登録（Fランク）できるよ。紹介状は出しとくね。${legacyNote}`,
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
          "宿の窓と桟橋、これでやっと朝が来たね。帰ってくる場所は、ちゃんと温めておくよ。",
        ],
        line: `${name}、聞いたよ。渡し場まで灯ったって。宿の窓と桟橋、これでやっと朝が来たね。`,
        choices: [
          { id: "heal_rest", label: "宿で休む（HP全回復）" },
          { id: "close", label: "ただいま" },
        ],
      };
    }
    return {
      speaker: "トワ（宿主）",
      lines: [
        `${name}、宿の灯りは消さないからね。疲れたらいつでも休んでいきな。`,
        "川岸のオルや鍛冶のガロ、商人のニイもみんな話したがってたよ。顔を出しておいで。",
      ],
      line: `${name}、宿の灯りは消さないよ。川岸のオルや鍛冶のガロ、商人のニイにも顔を出しておいで。`,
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
            "保証人の欄が空いています。",
            "宿でトワさんに宿帳を書いてもらうか、この場で控えに記名することもできます。",
          ],
          line: "保証人の欄が空いています。宿でトワさんに、またはこの場で記名できます。",
          choices: [
            { id: "open_ledger", label: "この場で宿帳に記名する（トワ保証）", preview: "記名後にそのままFランク登録へ進めます" },
            { id: "close", label: "宿へ戻る" },
          ],
        };
      }
      if (!p1.innLit) {
        return {
          speaker: "イサ（ギルド書記）",
          lines: [
            "保証は確認しました。ただ、トワさんからの紹介状がまだ届いていません。",
            "宿の窓が灯ってから、もう一度どうぞ。……急ぎであれば貸与灯芯でも構いません。",
          ],
          line: "保証は確認しました。紹介状はまだ届いていません。宿の窓が灯ってからどうぞ。",
          choices: [
            { id: "open_job_select", label: "貸与灯芯で登録を進める（職業を選ぶ）", preview: "宿を点灯し、Fランク登録と職業選択を行います" },
            { id: "close", label: "宿へ戻って灯りをつける" },
          ],
        };
      }
      const preNote = p1.postFJobs.length > 0 ? `（登録前の実績${p1.postFJobs.length}件も算入されます）` : "";
      return {
        speaker: "イサ（ギルド書記）",
        lines: [
          `保証人、トワさん。${name}様、登録はＦ。`,
          `職業欄ですか。今すぐ書いてもいいし、町で技を試してからでも、空けておけます。${preNote}`,
        ],
        line: `保証人、トワさん。${name}様、登録はＦ。職業欄ですか。今決めても、試してからでも空けておけます。${preNote}`,
        choices: [
          { id: "open_job_select", label: "Fランク登録・職業欄を書く（選ぶ／空けておく）", preview: "剣士・術師・狩人から選択、または旅人のまま保留できます" },
          { id: "close", label: "あとで登録する" },
        ],
      };
    }
    if (p1.rank === "F") {
      const count = p1.postFJobs.length;
      const doneText = count > 0 ? `現在の記録: ${count}/2件（${p1.postFJobs.map(id => JOB_LABELS[id] || id).join("・")}）` : "現在の記録: 0/2件";
      return {
        speaker: "イサ（ギルド書記）",
        lines: [
          "ギルドの記録は、目撃された事実だけを記載します。異なる仕事を2件済ませればEランクへ昇格です。",
          `${doneText}。なお、渡し場の船鐘が戻るかどうかは、ランク昇格とは別の記録です。`,
        ],
        line: `記録は事実だけ記載します。異なる仕事を2件済ませればEランクです。${doneText}。なお、渡し場の船鐘が戻るかどうかは別の記録です。`,
        choices: [
          { id: "show_log", label: "手帳の記録を見る" },
          { id: "close", label: "閉じる" },
        ],
      };
    }
    // E rank — strictly factual! Never asserts unconfirmed kills
    const factLine = p1.firstCopperOrigin === "battle"
      ? "訂正は不要。セナとの川岸討伐と別件の2件を確認済みです。"
      : "訂正。討伐ではなく、拾得・修理等の活動実績としてEランクを認定しています。";
    return {
      speaker: "イサ（ギルド書記）",
      lines: [
        `${name}様、Eランク待遇（指名・宿の机）が有効です。`,
        `${factLine} 渡し場: ${p1.pierLit ? "点灯済み" : "未復旧"}。`,
      ],
      line: `${name}様、Eランク待遇（指名・宿の机）が有効です。${factLine} 渡し場: ${p1.pierLit ? "点灯済み" : "未復旧"}。`,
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
          "あっ、ちょうどいいところに来たね！ ほら、この鍋底、三ミリの穴があるんだ。あと一打で割れちゃうよ。",
          "支給材で直してくれるなら、お礼に鳴り銅を一片あげるね！ 剣や防具も置いてるから、ついでに見ていく？",
        ],
        line: "鍋底に三ミリの穴があるね。あと一打で割れちゃうよ。支給材で直してくれるなら、お礼に鳴り銅を一片あげるね！ 受注？ いらないよ、今ここで直しちゃおう。",
        choices: [
          { id: "open_gear_shop", label: "武器・防具を買う（剣／弓／外套／靴）", preview: `所持金: ${combat.gold}G / 購入して即装備` },
          { id: "garo_pot_repair", label: "鍋の修理を手伝う（鳴り銅をもらう）", preview: "費用なし・戦わずに鳴り銅を1片受け取れます" },
          ...(p1.innLit && combat?.p2 && !combat.p2.unlockedJobs?.includes("mage") ? [{ id: "try_job_mage", label: "「火球」を試してみる（術師体験）", preview: "1技だけ仮貸与して試射できます（後で就任／保留を選択）" }] : []),
          ...(canReflector ? [{ id: "craft_reflector", label: "避難路用の反射板を作る（坑道の案内）", preview: "戦わずに坑道のお仕事を解決し、称号「坑道の案内人」を得ます" }] : []),
          { id: "close", label: "今はやめとく" },
        ],
      };
    }
    if (canRescue) {
      return {
        speaker: "ガロ（鍛冶師）",
        lines: [
          "手持ちの鳴り銅が切れちゃった？ 大丈夫、お金がなくても詰まないようにしてるからね。",
          "支給材の反復修理をやれば「再生銅」を一片出せるよ。船鐘か鈴用で、店には売れないけどしっかり鳴るよ。",
        ],
        line: "手持ちの鳴り銅が切れちゃった？ 大丈夫、お金がなくても詰まないよ。支給材の反復修理をやれば「再生銅」を一片出せるよ。船鐘か鈴用で、店には売れないからね。",
        choices: [
          { id: "garo_reclaimed", label: "修理をもう一件手伝う（再生銅をもらう）", preview: "船鐘や寄せ鈴に使える再生銅が1片もらえます（お店では売れません）" },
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
        preview: "消費: 鳴り銅1片 / 効果: [B]で周囲の敵を引き寄せ / 再取得: 別経路またはガロの再生銅",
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
        label: "避難路用の反射板を作る（坑道の案内）",
        preview: "戦わずに坑道のお仕事を解決し、称号「坑道の案内人」を得ます",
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
    const line = p1.hasBellRing
      ? "その寄せ鈴、いい鳴りだね！ 三歩の距離で止めれば群れが寄るよ。あと一打で割れるところで止めたのがいいんだ。"
      : (p1.firstCopperWitnesses.includes("garo")
        ? "さっきの鍋、いい仕上がりだったよ！ 鳴り銅を売るか、鈴にするか、オルの船鐘にするかは、きみが決めてね。"
        : "噂は聞いたよ！ 鳴り銅がいるなら鍋仕事はまだあるから、無理に戦う必要はないよ。");
    return {
      speaker: "ガロ（鍛冶師）",
      lines: p1.hasBellRing
        ? ["その寄せ鈴、いい鳴りだね！ 三歩の距離で止めれば群れが寄るよ。", "あと一打で割れるところで止めたのがいいんだ。武器や防具もいつでも見せてね。"]
        : (p1.firstCopperWitnesses.includes("garo")
          ? ["さっきの鍋、いい仕上がりだったよ！", "鳴り銅を売るか、鈴にするか、オルの船鐘にするかは、きみが決めてね。"]
          : ["噂は聞いたよ！ いい調子みたいだね。", "鳴り銅がいるなら鍋仕事はまだあるから、無理に戦う必要はないよ。"]),
      line,
      choices,
    };
  }

  if (npcId === "nii") {
    const choices = [];
    if (p1.ringCopper >= 1) {
      choices.push({
        id: "sell_copper",
        label: "鳴り銅を買い取ってもらう（+40G）",
        preview: "旅費40Gと、ニイの特別な仕入れ話が聞けるようになります",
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
    if (p1.hasBellRing || p1.firstCopperUse === "bell") {
      // Optional workshop note
    }
    choices.push({ id: "open_item_shop", label: "道具・装飾を買う（回復薬 8G／銅環）", preview: `所持金: ${combat.gold}G / 回復薬: ${combat.potions || 0}本` });
    if (combat?.p3 && !combat.p3.niiShelfDone) {
      choices.push({
        id: "nii_shelf_apothecary",
        label: "「空いた棚」湿った薬草束を薬棚へ置く",
        preview: "根の香りがまだ生きている。謝礼に30Gと信頼が得られるはず",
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
    let line;
    if (p1.firstCopperUse === "sell") {
      line = `その銅、売ったおかげで買い付けが進んだよ。次、川の向こうの仕入れ、手伝ってみる？ 買い戻したいなら50Gで取っとくよ。`;
    } else if (p1.reclaimedCopper >= 1 && p1.ringCopper === 0) {
      line = "おっ、それはガロの再生銅だね。渡し場と鈴専用だから、うちじゃ買い取れないよ。何に使う？";
    } else {
      line = "その銅、売る？ それとも次の客を連れてくる？ 決めるのはあんただよ。勝手に渡す真似はしない。";
    }
    return {
      speaker: "ニイ（商人）",
      lines: p1.firstCopperUse === "sell"
        ? ["その銅、売ったおかげで買い付けが進んだよ。", "次、川の向こうの仕入れ、手伝ってみる？ 買い戻したいなら50Gで取っとくよ。"]
        : (p1.reclaimedCopper >= 1 && p1.ringCopper === 0
          ? ["おっ、それはガロの再生銅だね。渡し場と鈴専用だから、うちじゃ買い取れないよ。", "……で、回復薬とか銅環、いるかい？ 旅は準備が九割だよ。"]
          : ["よう、いい目をしてるね！ 回復薬も装飾も揃えてあるよ。", "その銅、売る？ それとも次の客を連れてくる？ 決めるのはあんただよ。"]),
      line,
      choices,
    };
  }

  if (npcId === "oru") {
    const choices = [];
    if (!p1.pierBellHeard && !p1.pierLit) {
      choices.push({
        id: "oru_bell_clue",
        label: "折れた船鐘を調べる（山からの音に耳を澄ます）",
        preview: "洪水の夜から鳴らなくなった鐘と、遠くの合図を確かめます",
      });
    }
    if (!p1.pierLit && p1.ringCopper >= 1) {
      choices.push({
        id: "give_pier_ring",
        label: "鳴り銅を船鐘に渡す（桟橋に灯りを戻す）",
        preview: "渡し場に灯りと船便が戻り、第1章の節目を迎えます",
      });
    }
    if (!p1.pierLit && p1.reclaimedCopper >= 1) {
      choices.push({
        id: "give_pier_reclaimed",
        label: "再生銅を船鐘に渡す（桟橋に灯りを戻す）",
        preview: "渡し場に灯りと船便が戻り、第1章の節目を迎えます",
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
        label: "銅の入手先を聞く",
      });
    }
    if (p1.pierLit) {
      choices.push({ id: "oru_next", label: "対岸の様子を聞く（再訪の誘い）" });
    }
    choices.push({ id: "close", label: "波音だけ聞く" });
    const line = p1.pierLit
      ? "……聞こえた。今度は、向こうも。最初のお客さんが着いたね。次は霧の薄い朝に、向こう岸へ案内するよ。"
      : (!p1.pierBellHeard
        ? "息、してるな。……おい、こっちだ。舌が折れた鐘だぞ。……今の二つ、どこで鳴った？"
        : (!p1.innLit
          ? "まずは宿へ行きな。トワが暗い厨房で待ってる。窓が一つ灯れば、帰る岸が分かる。"
          : (hasAnyCopper
            ? "その音、きれいな銅だね。……でも先に売るのも鈴にするのも、きみの自由だよ。船鐘に使うと決めたら渡してね。"
            : "風の鳴らない夜が続くな。鳴り銅か、ガロの再生銅が一片あれば舌が打てる。……急がなくていい。")));
    return {
      speaker: "オル（渡し守）",
      lines: p1.pierLit
        ? ["……聞こえた。今度は、向こうも。最初のお客さんが着いたね。", "次は霧の薄い朝に、向こう岸へ案内するよ。……本当に、ありがとう。"]
        : (!p1.pierBellHeard
          ? ["息、してるな。……おい、こっちだ。流木に舟をぶつけて、鐘の舌が折れた。", "……待て。山の方から、二つ鳴ったか？ 宿の窓も消えたままだ。"]
          : (!p1.innLit
            ? ["まずは宿のトワのところへ行きな。あんたを捜しに出て、火を濡らしちまった。", "窓が一つ灯れば……これなら、帰る岸は分かる。"]
            : (hasAnyCopper
              ? ["あっ……その音、きれいな銅だね。風よりずっと澄んでる。", "先に売るのも鈴にするのも、きみの自由だ。船鐘に使うと決めたら渡してな。"]
              : ["今日も風が鳴らないね。川面ばっかり静かだ……。", "鳴り銅か、ガロの再生銅が一片あれば舌が打てるよ。急がなくていいからね。"]))),
      line,
      choices,
    };
  }

  if (npcId === "sena") {
    const choices = [];
    if (!p1.settledIds["sena_battle"]) {
      choices.push({
        id: p1.senaFollowing ? "sena_dismiss" : "sena_follow",
        label: p1.senaFollowing ? "セナの同行を解く" : "セナと川岸へ行く（同行ON・共闘）",
        preview: p1.senaFollowing ? "いつでも呼び戻せます（損失なし）" : "川岸のスライム2体を共闘で倒すと鳴り銅1片（目撃者: セナ）",
      });
    } else {
      choices.push({
        id: p1.senaFollowing ? "sena_dismiss" : "sena_follow",
        label: p1.senaFollowing ? "セナの同行を解く" : "セナを呼ぶ（集団狩りの誘い）",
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

    let line;
    if (p1.settledIds["sena_battle"]) {
      line = p1.hasBellRing
        ? "さっきの寄せ鈴、最高だったよ！ 私が前で受け止めるから、次は集団狩りに行こう。"
        : "川岸、ちゃんと守れたね。鳴り銅の件は私が見てたから、イサにもそのまま話せるよ。";
    } else if (p1.firstCopperOrigin && !p1.firstCopperWitnesses.includes("sena")) {
      // STRICT HEARSAY when Sena did NOT witness it, plus bell reaction if crafted!
      const how = p1.firstCopperOrigin === "salvage" ? "浅瀬で見つけたんだって？" : "ガロの鍋を直したんだって？";
      const bellExtra = p1.hasBellRing ? " ……しかもその寄せ鈴、いい音だね！ 今度は一緒に集団狩りに行こうよ。" : " 次は一緒に川岸を回ってみない？";
      line = `へえ、${how} 町で噂になってたよ。私は見てないけど、すごいね。${bellExtra}`;
    } else if (p1.senaFollowing) {
      line = "前に出るよ。川岸のスライムを2体片付ければ、鳴り銅の目撃証言もバッチリ残せる。";
    } else {
      line = "川岸のスライム、放っておくと危ないよ。同行が要るなら声をかけて。断っても損はないからね。";
    }
    return {
      speaker: "セナ（前衛・AI同行）",
      lines: p1.settledIds["sena_battle"]
        ? [p1.hasBellRing ? "さっきの寄せ鈴、最高だったよ！" : "川岸、ちゃんと守れたね。", p1.hasBellRing ? "私が前で受け止めるから、次は集団狩りに行こう。" : "鳴り銅の件は私が見てたから、イサにもそのまま話せるよ。"]
        : (p1.firstCopperOrigin && !p1.firstCopperWitnesses.includes("sena")
          ? [`へえ、${p1.firstCopperOrigin === "salvage" ? "浅瀬で見つけたんだって？" : "ガロの鍋を直したんだって？"} 町で噂になってたよ。`, p1.hasBellRing ? "しかもその寄せ鈴、いい音だね！ 今度は一緒に集団狩りに行こうよ。" : "私は見てないけど、すごいね。次は一緒に川岸を回ってみない？"]
          : (p1.senaFollowing
            ? ["前に出るよ。背中は任せて！", "川岸のスライムを2体片付ければ、鳴り銅の目撃証言もバッチリ残せる。"]
            : ["川岸のスライム、放っておくと危ないよ。", "同行が要るなら声をかけて。断っても損はないからね。"])),
      line,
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
