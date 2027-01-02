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

export const SENPAI_NOTES = {
  litna_town: {
    id: "memo_1",
    title: "宿帳の余白｜三十年前",
    body: "にほんから きた ひとへ。\n私も転生した。剣と魔法だぞ。やった！\n追伸。無職だった。\n草原の飛石で、のりかえ。",
  },
  riverside_meadow: {
    id: "memo_2",
    title: "川の飛石｜乗換案内",
    body: "38番、霧杉の森ゆき。\n終電はありません。歩くからね。\n白い滝が二度聞こえたら、空っぽの倒木へ。\n追伸。スライム、意外と重いぞ。",
  },
  mist_forest: {
    id: "memo_3",
    title: "空洞の倒木｜忘れ物の照合",
    body: "あの夜、駅に黒い傘を預けた。\n窓口の人なら、開くと何が見えるか知ってるね。\nヒントは滝の上の箱。答えは東の坑道、青い縁。\n追伸。箱の中身は、君の冒険資金だ。",
  },
  old_mine: {
    id: "memo_4",
    title: "退避鐘の青い縁｜通話の続き",
    body: "鐘喰いは、最後の響きまで食べる。\n放送が切れたあの夜みたいだ。次は光で帰り道を作ろう。\n……さて、38番。開くとね、内側が青空で、白い雲がひとつ。\n「少々お待ちください」って、君、言ったよね。\n追伸。待つのは得意だ。続きは対岸の河港で。",
  },
};

export function getRumorSummary(p1) {
  if (!p1.firstCopperUse) return null;
  if (p1.firstCopperUse === "sell") {
    return "噂: ニイが次の仕入れ先を探している。";
  }
  if (p1.firstCopperUse === "bell") {
    return "噂: セナが逃げ道を下見している。";
  }
  return "噂: 水面に灯りが二つ。最初の客が着いた！";
}

// MOSSVALE Chapter 1 Story — Astra V3 Isekai Homage (CH1_STORY_ASTRA_V3_ISEKAI.md)
// Core premise:
// - 「異世界に転生したら、前世で預かった傘の持ち主が、三十年も先に来ていた。」
// - Litna is a starter adventurer town built for the Old Mine dungeon!
// - Every beat relies on the protagonist's reincarnated modern memory + 「転生者の手帳（鑑定）」!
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
            ? "灯りは助かったよ！ そういえば、まだ名前を宿帳に書いてなかったね。"
            : "一泊かい？ 先に名前をおくれ。オルに拾われた新入りだろ。……昔は旧鉱山ダンジョンに潜る冒険者で満室だったんだけどねえ。",
          "（俺：現金が……スマホ決済って……）トワ「払えないって言葉、ずいぶん長いね。保証人はあたしだよ」",
        ],
        line: "一泊かい？ 先に名前をおくれ。保証人はあたしだよ。",
        choices: [
          { id: "open_ledger", label: "宿帳に名前を書く（保証人: トワ）", preview: "三十年前の欄に、ひらがなのメモ「のりかえ」が残っている……！" },
          { id: "close", label: "少し息を整える" },
        ],
      };
    }
    if (!p1.innLit) {
      return {
        speaker: "トワ（宿主）",
        lines: [
          "そういえば、今夜の嵐で厨房のオイルランプに水が入っちまってね。芯（しん）がびしょ濡れで火がつかないんだ。",
          "こっちじゃ台所の火は、指先の生活魔法『灯し火』で点けるんだけど……濡れたままじゃ種火がすぐ消えちまう。",
          "軒下に最後の予備もあるけど、あんた目利きだろ？ その濡れた芯、まだ使えないか見てくれないかい？",
        ],
        line: "厨房のオイルランプの芯がびしょ濡れで火がつかないんだ。まだ使えないか見てくれないかい？",
        choices: [
          { id: "open_wick", label: "濡れた灯芯を手帳で鑑定する", preview: "外が濡れていても、火がつく場所はないか調べる" },
          { id: "use_spare", label: "軒下の予備芯でランプを点ける", preview: "取っておきの乾いた予備芯を使う（0G）" },
          { id: "close", label: "あとで試す" },
        ],
      };
    }
    if (p1.rank === "UNREG") {
      return {
        speaker: "トワ（宿主）",
        lines: [
          `お見事、${name}！ 濡れた芯を裂いて点けちまうなんてね。はい、初任給の20Gだよ。`,
          "今夜は冷えたろ。朝までひと眠りしていきな。明るくなったら、ギルドでイサを訪ねな。",
        ],
        line: `お見事、${name}！ 今夜はひと眠りして、朝になったらギルドのイサを訪ねな。`,
        choices: [
          { id: "sleep_to_morning", label: "一晩休んで翌朝にする（HP全回復）", preview: "夜が明けて、朝のリトナ宿場町から出発します" },
          { id: "heal_rest", label: "少しだけ息を整える（HP全回復）" },
          { id: "close", label: "まだ夜のまま歩く" },
        ],
      };
    }
    if (p1.pierLit) {
      return {
        speaker: "トワ（宿主）",
        lines: [
          `おかえり、${name}。今夜はもう一人分、朝飯を仕込もうか。`,
          potDone
            ? "あんたが直してくれた大鍋、さっそく出番だよ！"
            : "小鍋じゃ足りないかねえ。今日は二つ火にかけようか。",
        ],
        line: `おかえり、${name}。今夜はもう一人分、朝飯を仕込もうか。`,
        choices: [
          { id: "heal_rest", label: "靴を脱いで休む（HP全回復）" },
          { id: "close", label: "ただいま" },
        ],
      };
    }
    return {
      speaker: "トワ（宿主）",
      lines: [
        `${name}、靴を脱ぎな。ここじゃ寝てる間も、ちゃんとあんたの部屋だ。`,
        "朝飯の大鍋と、夜道の灯り。どっちから助けてくれてもいいよ。……あ、宿帳の30年前の余白、読めたかい？",
      ],
      line: `${name}、朝飯の大鍋と夜道の灯り、どっちから助けてくれてもいいよ。`,
      choices: [
        { id: "heal_rest", label: "靴を脱いで休む（HP全回復）" },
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
            "登録ですね。お名前と保証人を。（俺：異世界に来ても、まず書類だ）",
            "トワさんの宿帳、ここでも書けますよ。",
          ],
          line: "登録ですね。お名前と保証人を。トワさんの宿帳、ここでも書けますよ。",
          choices: [
            { id: "open_ledger", label: "宿帳に名前を書く（保証人: トワ）", preview: "記名するとFランク登録へ進めます" },
            { id: "close", label: "宿へ戻る" },
          ],
        };
      }
      if (!p1.innLit) {
        return {
          speaker: "イサ（ギルド書記）",
          lines: [
            "登録試験として、生活魔法『灯し火』の適性を見ます。こちらの貸し出し用ランプ芯でどうぞ。",
            "……あいにく湿気っていますが、表面の下に乾いた糸があれば点くはずです。先に宿へ戻っても構いません。",
          ],
          line: "生活魔法『灯し火』の適性を見ます。貸与の芯で今すぐ試しても、宿へ戻ってからでも構いません。",
          choices: [
            { id: "open_job_select", label: "貸与芯で登録を進める（職業を選ぶ）", preview: "灯し火を覚え、宿を点灯してFランク登録します" },
            { id: "close", label: "宿へ戻って灯りをつける" },
          ],
        };
      }
      const preNote = p1.postFJobs.length > 0 ? `（先に済ませた${p1.postFJobs.length}件も算入されます）` : "";
      return {
        speaker: "イサ（ギルド書記）",
        lines: [
          "レベル、正常。職業、無職。出身……『異邦』に、はてな？（俺：来た。受付の人が二度見するやつだ！）",
          "火の適性は普通。鑑定は……待って。『どこなら点く？』ってあなたが書いたんですか？ ……その手帳、うちで働く気は？（俺：俺の面接ですよね？）",
          `固有の目利きはどの職でも使えます。まずはFから。職業、何にしますか？${preNote}`,
        ],
        line: "レベル正常、職業無職、出身……『異邦？』。その手帳、すごいですね！",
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
          "リトナは元々、東の旧鉱山ダンジョンに潜る冒険者のための町です。違う仕事を2件こなせばEに昇格します。",
          `ニイの荷回収・大鍋修理・棚整理・桟橋の留め具・旧鉱山の退避路確保（討伐／反射板）。どれからでもOKです（${doneText}）。`,
        ],
        line: `違う仕事を2件こなせばEランク昇格です（${doneText}）。`,
        choices: [
          { id: "show_log", label: "手帳の記録・先代メモを見る" },
          { id: "close", label: "閉じる" },
        ],
      };
    }
    const factLine = (bossDefeated && reflectorDone)
      ? "耳で分かる。目でも分かる。二通りあれば、片方が消えても帰れますね。"
      : (bossDefeated
        ? "退避鐘の余韻が戻ったそうです。討伐、確かに記録しました。"
        : (reflectorDone
          ? "退避路確保。鐘喰いは健在。そこ、きっちり書き分けておきますね。"
          : "Eに上げます。もちろん、手帳の方にだけじゃありませんよ。"));
    return {
      speaker: "イサ（ギルド書記）",
      lines: [
        `${name}さん、${factLine}`,
        `今日の記録、読みます？ あなた、初日からずいぶん面白いですよ。（渡し場: ${p1.pierLit ? "再開" : "未復旧"}）`,
      ],
      line: `${name}さん、${factLine}`,
      choices: [
        { id: "show_log", label: "手帳の記録・先代メモを見る" },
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
          "宿の大鍋だ。穴は小せえが、底がたわむ。塞いでもまた割れるぞ。（俺：壊れた傘の骨と同じだ。直した所のすぐ横が、また折れる）",
          "（俺：手帳、どこまで歪んでる？ → 穴の外、指二本ぶん！ 広く丸く当てよう！） ガロ「……お前、どこの国のギルドで習ったんだ？」 俺「駅の忘れ物係で」 ガロ「エキか。名工の多い国だな」",
        ],
        line: "お前、どこの国のギルドで習ったんだ？ エキか。名工の多い国だな。",
        choices: [
          { id: "open_gear_shop", label: "武器・防具を見る（専用ショップ）", preview: `所持金: ${combat.gold}G / 能力値差分を見ながら購入` },
          { id: "garo_pot_repair", label: "大鍋を一緒に直す（細工用の銅板+1）", preview: "無料・戦わずに銅板を1枚受け取れます" },
          ...(p1.innLit && combat?.p2 && !combat.p2.unlockedJobs?.includes("mage") ? [{ id: "try_job_mage", label: "「火球」を試してみる（術師体験）", preview: "指先で出たなら、次は飛ばしてみろ。炉の方にだぞ！" }] : []),
          ...(canReflector ? [{ id: "craft_reflector", label: "退避路用の反射板を作る（旧鉱山の別解）", preview: "松明の光をレール沿いに返し、鐘が聞こえない時でも帰れる！" }] : []),
          { id: "close", label: "また来る" },
        ],
      };
    }
    if (canRescue) {
      return {
        speaker: "ガロ（鍛冶師）",
        lines: [
          "もう使ったか！ 端材はこっち持ちだ。ひと仕事、付き合え。",
          "「打ち直した銅板」だ。渡し場か指輪に使え。転売はなしだぞ！",
        ],
        line: "もう使ったか！ 端材を打ち直して銅板を出してやる。ひと仕事付き合え。",
        choices: [
          { id: "garo_reclaimed", label: "修理を手伝う（打ち直した銅板+1）", preview: "渡し場や指輪に使える銅板を1枚受け取れます（転売不可）" },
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
        preview: "駅の呼び出し音みたいに全部振り向かせる！ 銅板1枚",
      });
    } else if (bellRescueReady) {
      choices.push({
        id: "craft_bell_reclaimed",
        label: "打ち直した銅板で「誘い鈴の指輪」を作る（[B]集敵）",
        preview: "鳴らす指は一本だ。逃げる足は二本とも空けとけよ！",
      });
    }
    if (canReflector) {
      choices.push({
        id: "craft_reflector",
        label: "退避路用の反射板を作る（旧鉱山の別解）",
        preview: "松明の光をレール沿いに返し、鐘が聞こえない時でも帰れる！",
      });
    }
    if (p1.innLit && combat?.p2 && !combat.p2.unlockedJobs?.includes("mage")) {
      choices.push({
        id: "try_job_mage",
        label: "「火球」を試してみる（術師体験）",
        preview: "指先で出たなら、次は飛ばしてみろ。炉の方にだぞ！",
      });
    }
    choices.push({ id: "open_gear_shop", label: "武器・防具を見る（専用ショップ）", preview: `所持金: ${combat.gold}G / 能力値差分を見ながら購入` });
    choices.push({ id: "close", label: "また来る" });
    return {
      speaker: "ガロ（鍛冶師）",
      lines: p1.hasBellRing
        ? ["鳴らす指は一本だ。逃げる足は二本とも空けとけよ。", "旧鉱山のダンジョンに行くなら、防具も整えていけよ！"]
        : ["エキの職人。今日はどんな無茶を持ってきた？"],
      line: "エキの職人。今日はどんな無茶を持ってきた？",
      choices,
    };
  }

  if (npcId === "nii") {
    const choices = [];
    if (p1.ringCopper >= 1) {
      choices.push({
        id: "sell_copper",
        label: "細工用の銅板を売る（+40G）",
        preview: "買戻し50G。別の仕事かガロの端材修理でも補充可",
      });
    }
    if (p1.reclaimedCopper >= 1 && p1.ringCopper === 0) {
      choices.push({
        id: "sell_reclaimed_denied",
        label: "打ち直した銅板を見せてみる",
        disabled: true,
        preview: "それは修理用の支給品。売り物にしちゃ駄目だよ。",
      });
    }
    if (p1.niiRegular && combat.gold >= 50) {
      choices.push({
        id: "buyback_copper",
        label: "細工用の銅板を買い戻す（-50G）",
        preview: "差の10G？ いいとこに目をつけた授業料！",
      });
    }
    choices.push({ id: "open_item_shop", label: "道具・装飾を見る（専用ショップ）", preview: `所持金: ${combat.gold}G / 回復薬: ${combat.potions || 0}本` });
    if (combat?.p3 && !combat.p3.niiShelfDone) {
      choices.push({
        id: "nii_shelf_apothecary",
        label: "根の香りを生かす。薬棚へ",
        preview: "（駅の売店と同じ小分け売り！）商談成立で+30G・加工証+1",
      });
      choices.push({
        id: "nii_shelf_smith",
        label: "濡れてるし、工具棚で乾かす",
        preview: "そこ、油のにおいが移るよ。やり直し可",
      });
    }
    if (p1.firstCopperUse === "sell") {
      choices.push({
        id: "stock_invite",
        label: "仕入れ依頼を聞く",
        preview: "向こうの河港の宿でも一杯売りが通じるか知りたいんだ",
      });
    }
    choices.push({ id: "close", label: "今日は見るだけ" });
    return {
      speaker: "ニイ（商人）",
      lines: !combat?.p3?.niiShelfDone
        ? [
            "濡れた薬草、ひと束いくらなら買う？ 葉っぱはもう駄目だよ。（俺：駅の売店じゃ小袋がよく売れたな……手帳、香りはどこに残ってる？）",
            "（手帳：根。ひとつまみで湯一杯ぶん！） 俺「根だけ一杯ずつにして売ったら？」 ニイ「……ひと束で何杯取れると思う？ ねえ、うちで働かない？」",
          ]
        : (p1.firstCopperUse === "sell"
          ? ["常連さんだ！ 河港の仕入れ、次は一緒に考えない？ 差の10Gの買戻しは授業料ね！"]
          : (p1.reclaimedCopper >= 1 && p1.ringCopper === 0
            ? ["それは修理用の支給品。売り物にしちゃ駄目だよ。……道具や飾りは見てって！"]
            : ["今日は何を一杯ぶんにする？ ……冗談。道具も飾りも見てって！"])),
      line: "今日は何を一杯ぶんにする？ ……冗談。道具も飾りも見てって！",
      choices,
    };
  }

  if (npcId === "oru") {
    const choices = [];
    if (!p1.pierBellHeard && !p1.pierLit) {
      choices.push({
        id: "oru_bell_clue",
        label: "助かった。宿はどっち？",
        preview: "水車の隣、赤い屋根の宿（トワ）へ向かいます",
      });
    }
    if (!p1.pierLit && p1.ringCopper >= 1) {
      choices.push({
        id: "give_pier_ring",
        label: "細工用の銅板でランタンを留める",
        preview: "水面に灯りが縦に二つ。渡し舟が再開し、最初の客が着きます！",
      });
    }
    if (!p1.pierLit && p1.reclaimedCopper >= 1) {
      choices.push({
        id: "give_pier_reclaimed",
        label: "打ち直した銅板でランタンを留める",
        preview: "水面に灯りが縦に二つ。渡し舟が再開し、最初の客が着きます！",
      });
    }
    if (p1.innLit && combat?.p2 && !combat.p2.unlockedJobs?.includes("hunter")) {
      choices.push({
        id: "try_job_hunter",
        label: "狩人の間合いを試してみる（体験貸与）",
        preview: "舟から岸まで届かせたいか？ 貸与弓で「狙い射ち」を試射",
      });
    }
    if (!p1.pierLit && !hasAnyCopper && p1.pierBellHeard) {
      choices.push({
        id: "oru_hint",
        label: "銅板の入手先を聞く",
      });
    }
    if (p1.pierLit) {
      choices.push({ id: "oru_next", label: "対岸の様子を聞く" });
      choices.push({ id: "oru_replay_mina", label: "最初の客（ミナ）の伝言を思い出す" });
    }
    choices.push({ id: "close", label: "ちょっと指を数え直す" });

    let lines;
    if (p1.pierLit) {
      lines = [
        "今朝の拾いもんが、もう客を迎えてらあ。",
        "河港で三十年も人を待つやつがいる。お前さん、ずいぶん待たせたな。",
      ];
    } else if (!p1.pierBellHeard) {
      lines = [
        "おい、生きてるか。指、何本だ？（俺：……スマホは？ 駅はどっちですか？）",
        "指の数でそんなに悩むな。ここはリトナ。東の旧鉱山ダンジョンに潜る冒険者のための宿場町だ。",
        "水車の隣、赤い屋根が宿だ。トワによろしくな！",
      ];
    } else if (!p1.innLit) {
      lines = [
        "エキってのは宿か？ なら水車の隣、赤い屋根だ。",
      ];
    } else if (hasAnyCopper) {
      lines = [
        "（俺：水面に映れば、灯りが縦に二つ。遠くからでも分かる！）",
        "そりゃいい。舟からも見間違えねえな。ランタンの留め具、銅板一枚で留めるか？",
      ];
    } else {
      lines = [
        "舟は出せる。けど霧の晩、帰る目印がねえ。（俺：停電した駅で、最後まで探したのは出口の灯りだ）",
        "ランタンの留め具に、銅板が一枚ありゃな。セナと荷を探すか、浅瀬の箱か。ガロも大鍋で困ってるぞ。",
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
        label: p1.senaFollowing ? "セナの同行を解く" : "セナと組む（パーティ結成・2人）",
        preview: p1.senaFollowing ? "了解。続きからね！" : "川岸の荷を苔スライム2匹から取り返す！",
      });
    } else {
      choices.push({
        id: p1.senaFollowing ? "sena_dismiss" : "sena_follow",
        label: p1.senaFollowing ? "セナの同行を解く" : "セナを呼ぶ（今日も二人で満員！）",
      });
    }
    if (p1.innLit && combat?.p2 && !combat.p2.unlockedJobs?.includes("swordsman")) {
      choices.push({
        id: "try_job_swordsman",
        label: "「回転斬り」を試してみる（剣士体験）",
        preview: "私の隣で一回振ってみて。そこが前衛の景色！",
      });
    }
    choices.push({ id: "close", label: "もう少し一人で歩く" });

    let lines;
    if (p1.settledIds["sena_battle"]) {
      lines = p1.hasBellRing
        ? ["まとめて呼べるの！？ ……まず、逃げる方向決めよっか。今日も二人で満員にしとく？"]
        : ["見た！ 俺の初パーティ、最高！ ……じゃ、次もその枠、空けといてね。"];
    } else if (p1.firstCopperOrigin && !p1.firstCopperWitnesses.includes("sena")) {
      lines = p1.firstCopperOrigin === "salvage"
        ? ["えっ、浅瀬から拾えたの？ じゃあ川岸の群れ、片づけに行く？"]
        : ["鍋の次はスライム、どう？ 今度は向こうから跳んでくるよ！"];
    } else if (p1.senaFollowing) {
      lines = [
        "花畑を抜けたら足元ね。ぷるっとしたら、もう跳んでくるよ！",
        "近くで一緒に2匹倒そう。……俺の初パーティ、行くぞ！",
      ];
    } else {
      lines = [
        "川岸の荷、苔スライムに囲まれちゃった。二匹、手伝って！",
        "（俺：パーティ募集！ 初心者です！ 初見歓迎！） セナ「声でっか。……参加希望です！ あと何人？」 俺「これで満員！」",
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
