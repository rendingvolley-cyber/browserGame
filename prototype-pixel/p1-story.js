// MOSSVALE Chapter 1 P1 — First 30 Minutes Story, Records & Visual State Module
// Scope: docs/v1/CHAPTER_01.md & prototype-pixel/P1_SPEC.md
// Non-destructive state stored under snapshot.p1; existing saves stay fully intact.

export const PRE_P1_BACKUP_KEY = "mossvale.pixel.slice.save.pre_p1_backup";

export const P1_PROPS = [
  { id: "wick", name: "濡れた灯芯", pos: [-0.55, -5.25, 0.03] },
  { id: "spare_wick", name: "軒下の予備", pos: [-2.45, -5.45, 0.0] },
  { id: "drift_crate", name: "浅瀬の漂着箱", pos: [-0.40, -11.80, 0.0] },
  { id: "guild_board", name: "ギルド掲示板", pos: [-0.15, -8.85, 0.0] },
];

export const P1_PIER_BELL_POS = [4.60, -6.70, -0.18];
export const P1_PIER_GUEST_POS = [3.95, -6.70, -0.18];

export const P1_SLIME_TARGET_KILLS = 2;

export function createDefaultP1() {
  return {
    p1Rev: 1,
    named: false,
    playerName: "旅人",
    introSkipped: false,
    wickClueSeen: false,
    wickUsed: null, // "split" | "spare" | "loan"
    innLit: false,
    skills: [], // ["灯し火"]
    rank: "UNREG", // "UNREG" | "F" | "E"
    jobLabel: "剣士",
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

export function checkERankPromotion(p1) {
  if (p1.rank === "F" && p1.postFJobs.length >= 2) {
    p1.rank = "E";
    addLog(p1, {
      id: "rank_e",
      kind: "rank",
      actorIds: ["isa"],
      place: "litona",
      method: "two_jobs",
      provenance: p1.postFJobs.slice(0, 2).join("+"),
      witnesses: ["isa"],
      result: "E",
      text: `イサが活動記録を確認し、Eランクへ昇格（根拠: ${p1.postFJobs.slice(0, 2).join(" / ")}）`,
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
    if (!p1.innLit) {
      return {
        speaker: "トワ（宿主）",
        line: "厨房が真っ暗で困ってるんだ。入口のそばに濡れた灯芯がある。軒下に予備もあるかも。……名前、まだ聞いてなかったね。",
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
        line: `${name}、聞いたよ。渡し場まで灯ったって。宿の窓と桟橋、これでやっと朝が来たね。`,
        choices: [
          { id: "heal_rest", label: "宿で休む（HP全回復）" },
          { id: "close", label: "ただいま" },
        ],
      };
    }
    return {
      speaker: "トワ（宿主）",
      line: `${name}、宿の灯りは消さないよ。川岸のオルや鍛冶のガロ、商人のニイにも顔を出しておいで。`,
      choices: [
        { id: "heal_rest", label: "宿で休む（HP全回復）" },
        { id: "close", label: "了解" },
      ],
    };
  }

  if (npcId === "isa") {
    if (p1.rank === "UNREG") {
      const preNote = p1.postFJobs.length > 0 ? `（登録前の実績${p1.postFJobs.length}件も算入されます）` : "";
      const loanNote = !p1.innLit
        ? "（未鑑定のため貸与灯芯で鑑定体験を行います）"
        : "（剣士・目利きで仮固定。転職・変更はP2以降で拡張）";
      return {
        speaker: "イサ（ギルド書記）",
        line: `身元照会、完了。${name}様。トワの保証を確認しました。基本職は剣士、固有能力は目利きとしてギルド登録（Fランク）を行います。${loanNote}${preNote}`,
        choices: [
          { id: "register_f", label: "Fランク登録を確定（貸与武具・作業台解放）" },
          { id: "close", label: "後で登録する" },
        ],
      };
    }
    if (p1.rank === "F") {
      const count = p1.postFJobs.length;
      const doneText = count > 0 ? `現在の記録: ${count}/2件（${p1.postFJobs.join(", ")}）` : "現在の記録: 0/2件";
      return {
        speaker: "イサ（ギルド書記）",
        line: `記録は事実だけ記載します。異なる仕事を2件済ませればEランクです。${doneText}。なお、渡し場の船鐘復旧はランクと別判定です。`,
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
        line: "鍋底に三ミリの穴だ。あと一打で割れる。支給材で直してくれるなら、謝礼に鳴り銅を一片やるぞ。受注？ 要らん、今ここで直せばいい。",
        choices: [
          { id: "garo_pot_repair", label: "支給材で鍋を直す（鳴り銅+1・生活印）", preview: "結果: 鳴り銅1片＋署名見本＋生活印 / 費用: 0G（支給材） / 戦わずに取得可能" },
          ...(canReflector ? [{ id: "craft_reflector", label: "避難路用の反射板を共同製作（非戦闘で坑道解決）", preview: "結果: イサ「止まった坑道」達成（討伐放送なし）・加工証+1・称号「坑道の案内人」" }] : []),
          { id: "close", label: "今はやめとく" },
        ],
      };
    }
    if (canRescue) {
      return {
        speaker: "ガロ（鍛冶師）",
        line: "手持ちの鳴り銅が尽きたか。金がなくても詰むな。支給材の反復修理をやれば「再生銅」を一片出せる。船鐘か鈴用で、店には売れんぞ。",
        choices: [
          { id: "garo_reclaimed", label: "反復修理をする（再生銅+1・転売不可）", preview: "結果: 再生銅1片（最大1所持・売却/換金不可） / 用途: オルの船鐘・寄せ鈴" },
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
        label: "再生銅で「寄せ鈴」を作る（[B]集敵・非換金）",
        preview: "消費: 再生銅1片 / 効果: [B]で周囲の敵を引き寄せ / 換金不可",
      });
    }
    if (canReflector) {
      choices.push({
        id: "craft_reflector",
        label: "避難路用の反射板を共同製作（非戦闘で坑道解決）",
        preview: "結果: イサ「止まった坑道」達成（討伐放送なし）・加工証+1・称号「坑道の案内人」",
      });
    }
    choices.push({ id: "close", label: "道具を見直す" });
    const line = p1.hasBellRing
      ? "その寄せ鈴、いい鳴りだ。三歩の距離で止めれば群れが寄る。あと一打で割れる、そこで止めたのがいい。"
      : (p1.firstCopperWitnesses.includes("garo")
        ? "さっきの鍋、いい溶接だった。鳴り銅を売るか、鈴にするか、オルの船鐘にするかはお前が決めろ。"
        : "噂は聞いたぞ。鳴り銅が要るなら鍋仕事はまだある。無理に戦う必要はない。");
    return { speaker: "ガロ（鍛冶師）", line, choices };
  }

  if (npcId === "nii") {
    const choices = [];
    if (p1.ringCopper >= 1) {
      choices.push({
        id: "sell_copper",
        label: "鳴り銅を売る（+40G・常連注文解放）",
        preview: "結果: +40G & ニイの常連仕入れ解放 / 買戻し: 50G / 0Gでもガロ修理の再生銅で船鐘可",
      });
    }
    if (p1.reclaimedCopper >= 1 && p1.ringCopper === 0) {
      choices.push({
        id: "sell_reclaimed_denied",
        label: "再生銅を売ろうとする（転売不可）",
        disabled: true,
        preview: "再生銅は船鐘・鈴専用の支給材です。売却・換金はできません。",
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
    if (combat?.p3 && !combat.p3.niiShelfDone) {
      choices.push({
        id: "nii_shelf_apothecary",
        label: "「空いた棚」湿った薬草束を薬棚へ置く",
        preview: "鑑定手掛かり: 根の香りは生きている / 報酬: +30G・加工証+1・常連注文",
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
    if (combat?.p3 && !combat.p3.niiShelfDone) {
      choices.push({
        id: "nii_shelf_apothecary",
        label: "「空いた棚」湿った薬草束を薬棚へ置く",
        preview: "鑑定手掛かり: 根の香りは生きている / 報酬: +30G・加工証+1・常連注文",
      });
      choices.push({
        id: "nii_shelf_smith",
        label: "「空いた棚」湿った薬草束を工具棚へ置く",
        preview: "誤選択の場合は再選択できます",
      });
    }
    if (p1.firstCopperUse === "sell") {
      line = `その銅、売ったおかげで買い付けが進んだよ。次、川の向こうの仕入れ、手伝ってみる？ 買い戻したいなら50Gで取っとくよ。`;
    } else if (p1.reclaimedCopper >= 1 && p1.ringCopper === 0) {
      line = "おっ、それはガロの再生銅だね。渡し場と鈴専用だから、うちじゃ買い取れないよ。何に使う？";
    } else {
      line = "その銅、売る？ それとも次の客を連れてくる？ 決めるのはあんただよ。勝手に渡す真似はしない。";
    }
    return { speaker: "ニイ（商人）", line, choices };
  }

  if (npcId === "oru") {
    const choices = [];
    if (!p1.pierLit && p1.ringCopper >= 1) {
      choices.push({
        id: "give_pier_ring",
        label: "鳴り銅を船鐘に渡す（桟橋点灯・章末）",
        preview: "消費: 鳴り銅1片 / 変化: 桟橋に灯と客足が戻り第1章完了（Eランク・戦闘とは別判定）",
      });
    }
    if (!p1.pierLit && p1.reclaimedCopper >= 1) {
      choices.push({
        id: "give_pier_reclaimed",
        label: "再生銅を船鐘に渡す（桟橋点灯・章末）",
        preview: "消費: 再生銅1片 / 変化: 桟橋に灯と客足が戻り第1章完了（0G売却後でも復旧可！）",
      });
    }
    if (!p1.pierLit && !hasAnyCopper) {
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
      ? "鳴った。……対岸でも聞こえたか？ 最初の客が着いたぞ。次は霧の薄い朝に、向こう岸を案内してやる。"
      : (hasAnyCopper
        ? "その音、いい銅だ。……だが先に売るのも鈴にするのもお前の自由だ。船鐘に使うと決めたら渡してくれ。"
        : "風が鳴らん。船鐘に鳴り銅か、ガロの再生銅が一片あれば試し鳴らしできる。……急がんでいい。");
    return { speaker: "オル（渡し守）", line, choices };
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
    return { speaker: "セナ（前衛・AI同行）", line, choices };
  }

  return null;
}

// Crisp diegetic pixel props (wet wick, spare wick, drifted crate, guild board)
export function getP1PropEntries(w, t, p1, mood) {
  const out = [];
  const nearProp = (pos, maxD = 1.65) =>
    Math.hypot(w.p[0] - pos[0], w.p[1] - pos[1]) < maxD && Math.abs(w.p[2] - pos[2]) < 0.75;

  const drawTag = (g, u, v, txt, col = "#ffe89a") => {
    g.font = "bold 8px sans-serif";
    const tw = Math.ceil(g.measureText(txt).width) + 10;
    const bx = Math.round(u), by = Math.round(v - 20 + Math.sin(t * 4.5) * 1.2);
    g.fillStyle = "rgba(24,16,28,0.92)";
    g.fillRect(bx - Math.floor(tw / 2), by - 9, tw, 12);
    g.fillStyle = col;
    g.fillRect(bx - Math.floor(tw / 2), by - 9, tw, 1);
    g.fillRect(bx - Math.floor(tw / 2), by + 2, tw, 1);
    g.textAlign = "center";
    g.fillStyle = "#fff8dc";
    g.fillText(txt, bx, by);
  };

  for (const pr of P1_PROPS) {
    if ((pr.id === "wick" || pr.id === "spare_wick") && p1.innLit) continue;
    if (pr.id === "drift_crate" && p1.settledIds["shallow_crate"]) continue;
    const nearZ = (pr.pos[0] - pr.pos[1]) * Math.SQRT1_2 + 0.04;
    out.push([nearZ, (g) => {
      const [u, v] = w.px(pr.pos);
      const x = Math.round(u), y = Math.round(v);
      const pulse = Math.sin(t * 4 + pr.pos[0]) > 0.2;
      if (pr.id === "wick") {
        g.fillStyle = "rgba(20,16,26,0.35)"; g.fillRect(x - 5, y - 1, 10, 3);
        g.fillStyle = "#2d241c"; g.fillRect(x - 4, y - 5, 8, 5);
        g.fillStyle = "#c8e0f0"; g.fillRect(x - 3, y - 4, 6, 3);
        g.fillStyle = pulse ? "#fff6c2" : "#78d8ff"; g.fillRect(x - 1, y - 6, 2, 2);
      } else if (pr.id === "spare_wick") {
        g.fillStyle = "rgba(20,16,26,0.35)"; g.fillRect(x - 5, y - 1, 10, 3);
        g.fillStyle = "#3a2818"; g.fillRect(x - 4, y - 6, 8, 6);
        g.fillStyle = "#e6b868"; g.fillRect(x - 3, y - 5, 6, 4);
        g.fillStyle = pulse ? "#fffbe0" : "#ffd25a"; g.fillRect(x - 1, y - 4, 2, 2);
      } else if (pr.id === "drift_crate") {
        const bob = Math.round(Math.sin(t * 2.8) * 1);
        g.fillStyle = "rgba(20,40,60,0.38)"; g.fillRect(x - 8, y - 1, 16, 4);
        g.fillStyle = "#2c1d12"; g.fillRect(x - 7, y - 10 + bob, 14, 10);
        g.fillStyle = "#9c6c3c"; g.fillRect(x - 6, y - 9 + bob, 12, 8);
        g.fillStyle = "#5c3d22"; g.fillRect(x - 6, y - 5 + bob, 12, 1);
        g.fillStyle = pulse ? "#b8f6ff" : "#58dcff"; g.fillRect(x - 1, y - 12 + bob, 3, 2);
      } else if (pr.id === "guild_board") {
        g.fillStyle = "rgba(20,16,26,0.32)"; g.fillRect(x - 8, y - 1, 16, 3);
        g.fillStyle = "#3b2618"; g.fillRect(x - 7, y - 16, 2, 16); g.fillRect(x + 5, y - 16, 2, 16);
        g.fillStyle = "#5a3c24"; g.fillRect(x - 8, y - 20, 16, 12);
        g.fillStyle = "#f2e8cc"; g.fillRect(x - 6, y - 18, 5, 6); g.fillRect(x + 1, y - 17, 5, 5);
        g.fillStyle = "#e06444"; g.fillRect(x - 4, y - 18, 2, 1);
      }
      if (nearProp(pr.pos, 1.8)) {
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

  // Exact mill facade + side-wall window polygons measured from mill_grid.png & side_win_grid.png (1280x720)
  const windows = [
    [[371, 250], [387, 258], [387, 286], [371, 278]], // front upper-left
    [[421, 275], [437, 283], [437, 311], [421, 303]], // front upper-right
    [[431, 344], [446, 352], [446, 376], [431, 368]], // front lower-right kitchen
    [[480, 293], [496, 285], [496, 303], [480, 311]], // side upper-left
    [[538, 260], [555, 260], [555, 274], [538, 281]], // side upper-right
    [[549, 312], [566, 304], [566, 330], [549, 338]], // side lower-right
  ];
  const attic = [404, 244, 5, 10];
  const wallLamp = [371, 331];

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
    g.fillStyle = paneCol;
    g.beginPath(); g.ellipse(attic[0], attic[1], attic[2], attic[3], 0, 0, Math.PI * 2); g.fill();
    // Unlit door lantern + subtle doorway cue so door stays readable even in the dark
    g.fillStyle = "rgba(28, 32, 42, 0.9)";
    g.fillRect(wallLamp[0] - 3, wallLamp[1] - 4, 6, 7);
    g.fillStyle = "rgba(180, 210, 230, 0.25)";
    g.fillRect(390, 324, 2, 42);
  } else {
    // Lit warm golden inn windows + daytime glint + water reflection!
    const glowAlpha = isDark ? 0.92 * pulse : (isSunset ? 0.78 * pulse : 0.56 * pulse);
    for (const q of windows) {
      fillQuad(q, `rgba(255, 214, 104, ${glowAlpha})`);
      g.fillStyle = `rgba(255, 246, 200, ${glowAlpha * 0.65})`;
      g.fillRect(q[0][0] + 4, q[0][1] + 7, 5, 8);
    }
    g.fillStyle = `rgba(255, 214, 104, ${glowAlpha})`;
    g.beginPath(); g.ellipse(attic[0], attic[1], attic[2], attic[3], 0, 0, Math.PI * 2); g.fill();

    // Glowing wall lantern + soft radial halo
    const rad = g.createRadialGradient(wallLamp[0], wallLamp[1], 1, wallLamp[0], wallLamp[1], isDark ? 44 : 26);
    rad.addColorStop(0, `rgba(255, 238, 155, ${isDark ? 0.55 : 0.30})`);
    rad.addColorStop(1, "rgba(255, 200, 90, 0)");
    g.fillStyle = rad;
    g.beginPath(); g.arc(wallLamp[0], wallLamp[1], isDark ? 44 : 26, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#fff8d6";
    g.fillRect(wallLamp[0] - 2, wallLamp[1] - 3, 4, 6);

    // Warm shimmer reflection on the canal directly below the inn!
    for (let i = 0; i < 6; i++) {
      const rx = 435 + i * 7 + Math.round(Math.sin(t * 2.5 + i) * 3);
      const ry = 482 + i * 4;
      g.fillStyle = `rgba(255, 224, 128, ${isDark ? 0.42 : 0.24})`;
      g.fillRect(rx, ry, 10 - (i % 3) * 2, 2);
    }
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
