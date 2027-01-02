// MOSSVALE Chapter 1 P2 — Jobs, Skills, Micro-Trees, Passives, Gifts, Equipment & Balance Model
// Strictly follows docs/v1/CHAPTER_01.md & docs/v1/BALANCE_MODEL.md.
// Non-recursive damage pipeline; zero double-counting of off-hand weapon stats!

export const LEVEL_CAP_CH1 = 10;

export function nextXpForLevel(lv) {
  return 80 + 20 * Math.max(1, lv);
}

export function calcDamage({ atk, mult = 1, targetDef = 0, elemMult = 1 }) {
  return Math.max(1, Math.round(atk * mult * (100 / (100 + Math.max(0, targetDef))) * elemMult));
}

export const JOBS_P2 = {
  swordsman: {
    id: "swordsman",
    name: "剣士",
    starter: true,
    skills: ["spin", "thrust", "parry"],
    trait: "近接技の初撃で短時間ひるみにくい",
    recommendedAvatar: "fox",
  },
  mage: {
    id: "mage",
    name: "術師",
    starter: true,
    skills: ["fireball", "frost_ring", "lamp_shield"],
    trait: "属性技を当てた相手に次の通常攻撃で属性を写す",
    recommendedAvatar: "cat_mage",
  },
  hunter: {
    id: "hunter",
    name: "狩人",
    starter: true,
    skills: ["snipe", "snare_trap", "scatter"],
    trait: "移動後の最初の射撃で敵を押し戻す",
    recommendedAvatar: "wolf_archer",
  },
  spellblade: {
    id: "spellblade",
    name: "魔法剣士",
    starter: false,
    skills: [], // Uses learned skills only!
    trait: "属性技の後の近接技に1度だけ同属性の追加打（再発動なし）",
    recommendedAvatar: "fox",
  },
};

export const SKILLS_P2 = {
  spin: {
    id: "spin", name: "回転斬り", job: "swordsman", kind: "melee", elem: "phys", cd: 2.4, mult: 1.6,
    desc: "周囲360°を斬り払う",
    tree: {
      node0: { id: "wide", name: "範囲拡大", desc: "回転半径+0.35m" },
      branches: [
        { id: "pull", name: "引き寄せ", desc: "命中した敵を中央へ引き寄せる" },
        { id: "push", name: "吹き飛ばし", desc: "命中した敵を大きく弾き飛ばす" },
      ],
    },
  },
  thrust: {
    id: "thrust", name: "溜め突き", job: "swordsman", kind: "melee", elem: "phys", cd: 2.8, mult: 2.4,
    desc: "長押し溜めから前方へ踏み込み突き",
  },
  parry: {
    id: "parry", name: "受け流し", job: "swordsman", kind: "melee", elem: "phys", cd: 3.5, mult: 1.3,
    desc: "1.2s構えて被弾半減＋反撃衝撃",
  },
  fireball: {
    id: "fireball", name: "火球", job: "mage", kind: "magic", elem: "fire", cd: 2.2, mult: 1.55,
    desc: "炎の弾を前方へ放つ",
    tree: {
      node0: { id: "fast", name: "弾速向上", desc: "飛翔速度+35%" },
      branches: [
        { id: "explode", name: "着弾爆発", desc: "着弾周囲1.6mへ範囲爆風" },
        { id: "pierce", name: "直線貫通弾", desc: "直線上の各敵に1度ずつ貫通命中" },
      ],
    },
  },
  frost_ring: {
    id: "frost_ring", name: "霜の輪", job: "mage", kind: "magic", elem: "ice", cd: 3.6, mult: 1.25,
    desc: "周囲に氷結の輪を展開し敵を減速",
  },
  lamp_shield: {
    id: "lamp_shield", name: "灯の盾", job: "mage", kind: "magic", elem: "light", cd: 6.0, mult: 0,
    desc: "6sの間、最大25ダメージを吸収する盾",
  },
  snipe: {
    id: "snipe", name: "狙い射ち", job: "hunter", kind: "ranged", elem: "phys", cd: 1.9, mult: 1.65,
    desc: "弓で高速の矢を一直線に放つ",
  },
  snare_trap: {
    id: "snare_trap", name: "足止め罠", job: "hunter", kind: "trap", elem: "phys", cd: 4.5, mult: 0.7,
    desc: "足元に罠を置き、踏んだ敵を3.5s足止め",
  },
  scatter: {
    id: "scatter", name: "散弾", job: "hunter", kind: "ranged", elem: "phys", cd: 2.8, mult: 1.05,
    desc: "扇状に3本の矢を同時発射",
  },
};

export const PASSIVES_P2 = [
  { id: "pack_guard", name: "包囲下の防御", infoOnly: false, cond: "集団2体以上を連続撃破", desc: "周囲に敵が2体以上いる時、被ダメ-15%" },
  { id: "move_guard", name: "移動後の防御", infoOnly: false, cond: "射手の弾を避けて撃破", desc: "回避後1.5sの被ダメ-15%" },
  { id: "ally_shield", name: "援護盾", infoOnly: false, cond: "セナと共闘勝利", desc: "同行中の被ダメ-10%" },
  { id: "dodge_strike", name: "回避後の初撃", infoOnly: false, cond: "敵予兆中に回避", desc: "回避後1.5sの次攻撃ダメージ+20%" },
  { id: "pot_parry", name: "防具の受け流し", infoOnly: false, cond: "ガロの鍋修理完了", desc: "常時防御D+2" },
  { id: "shore_step", name: "水辺の足取り", infoOnly: false, cond: "浅瀬漂着箱を発見", desc: "移動速度+10%" },
  { id: "frugal_trade", name: "消耗品の節約", infoOnly: false, cond: "ニイで初回取引", desc: "回復効果+25%" },
  { id: "weak_sight", name: "弱点表示", infoOnly: true, cond: "灯芯を初回鑑定", desc: "情報常時有効: 敵の種別・防御を表示" },
];

export const GIFTS_P2 = [
  { id: "appraisal", name: "目利き", desc: "鑑定の手掛かりを1つ選べる" },
  { id: "bond_read", name: "縁読み", desc: "品を欲しがる住人を示す（初取引で解放）" },
  { id: "spring_eye", name: "水脈視", desc: "水辺の探索地点を示す（浅瀬発見で解放）" },
];

// 5 Slots × 3 Tiers (15 base items) + 4 special variants
export const ITEMS_P2 = [
  // Swords
  { id: "sword_common", slot: "sword", tier: 0, name: "普及の鉄剣", atk: 0, def: 0, hp: 0, cost: 0 },
  { id: "sword_good", slot: "sword", tier: 1, name: "良質の鋼剣", atk: 4, def: 0, hp: 0, cost: 90 },
  { id: "sword_master", slot: "sword", tier: 2, name: "名品・星鉄剣", atk: 8, def: 0, hp: 0, cost: 0, special: null },
  { id: "sword_hearth", slot: "sword", tier: 1, name: "炉守の剣", atk: 4, def: 2, hp: 0, cost: 0, special: "charge_dr" },
  // Bows
  { id: "bow_common", slot: "bow", tier: 0, name: "普及の木弓", atk: 0, def: 0, hp: 0, cost: 0 },
  { id: "bow_good", slot: "bow", tier: 1, name: "良質の狩弓", atk: 4, def: 0, hp: 0, cost: 90 },
  { id: "bow_master", slot: "bow", tier: 2, name: "名品・風切弓", atk: 8, def: 0, hp: 0, cost: 0, special: null },
  { id: "bow_branch", slot: "bow", tier: 1, name: "枝渡りの弓", atk: 4, def: 0, hp: 0, cost: 0, special: "first_pierce" },
  // Coats
  { id: "coat_common", slot: "coat", tier: 0, name: "普及の外套", atk: 0, def: 1, hp: 0, cost: 0 },
  { id: "coat_patch", slot: "coat", tier: 0, name: "補強の旅外套", atk: 0, def: 2, hp: 8, cost: 16 },
  { id: "coat_good", slot: "coat", tier: 1, name: "良質の旅外套", atk: 0, def: 4, hp: 16, cost: 90 },
  { id: "coat_master", slot: "coat", tier: 2, name: "名品・霧織外套", atk: 0, def: 7, hp: 28, cost: 0 },
  // Boots
  { id: "boots_common", slot: "boots", tier: 0, name: "普及の靴", atk: 0, def: 1, hp: 0, cost: 0 },
  { id: "boots_good", slot: "boots", tier: 1, name: "良質の革靴", atk: 0, def: 2, hp: 8, cost: 90 },
  { id: "boots_master", slot: "boots", tier: 2, name: "名品・疾風靴", atk: 0, def: 4, hp: 14, cost: 0 },
  { id: "boots_mist", slot: "boots", tier: 1, name: "川霧の靴", atk: 0, def: 2, hp: 8, cost: 0, special: "dodge_haste" },
  // Rings
  { id: "ring_common", slot: "ring", tier: 0, name: "普及の指輪", atk: 0, def: 0, hp: 6, cost: 0 },
  { id: "ring_good", slot: "ring", tier: 1, name: "良質の銅環", atk: 2, def: 1, hp: 10, cost: 90 },
  { id: "ring_master", slot: "ring", tier: 2, name: "名品・灯環", atk: 3, def: 2, hp: 18, cost: 0 },
  { id: "ring_bell", slot: "ring", tier: 1, name: "寄せ鈴の指輪", atk: 1, def: 0, hp: 8, cost: 0, special: "bell_pull" },
];

export const ITEM_BY_ID = Object.fromEntries(ITEMS_P2.map(i => [i.id, i]));

// Brand-new player starts as unadorned 「旅人」 (job: null, empty skills/jobs).
// Players discover skills via NPC trials (Sena/Garo/Oru) OR pick a starter job at Isa's Guild registration!
export function createNewP2() {
  return {
    p2Rev: 2,
    job: null,
    unlockedJobs: [],
    triedJobs: [],
    jobAchievements: { swordsman: 0, mage: 0, hunter: 0, spellblade: 0 },
    learnedSkills: [],
    equippedSkills: [], // 4 active slots!
    skillMastery: {},
    skillBranches: { spin: null, fireball: null },
    unlockedPassives: [],
    equippedPassives: [],
    unlockedGifts: ["appraisal"],
    activeGift: "appraisal",
    ownedItems: ["sword_common", "bow_common", "coat_common", "boots_common", "ring_common"],
    loadouts: [
      { sword: "sword_common", bow: "bow_common", coat: "coat_common", boots: "boots_common", ring: "ring_common" },
      { sword: "sword_common", bow: "bow_common", coat: "coat_common", boots: "boots_common", ring: "ring_common" },
    ],
    activeLoadout: 0,
    spellbladeTrialDone: false,
    visitedForest: false,
    encounterWins: 0,
    recentKills: [],
    dodgedTelegraph: false,
    imbueElem: null,
    imbueT: 0,
    shieldHp: 0,
    shieldT: 0,
    parryT: 0,
    poiseT: 0,
    hasteT: 0,
    dodgeStrikeT: 0,
    movedSinceShot: false,
    firstShotReady: true,
    skillCooldowns: {},
  };
}

export function createDefaultP2() {
  return {
    p2Rev: 1,
    job: "swordsman",
    unlockedJobs: ["swordsman", "mage", "hunter"],
    triedJobs: ["swordsman", "mage", "hunter"],
    jobAchievements: { swordsman: 0, mage: 0, hunter: 0, spellblade: 0 },
    learnedSkills: ["spin", "thrust", "fireball", "frost_ring", "snipe", "snare_trap"],
    equippedSkills: ["spin", "thrust"], // Only current job's skills (Spellblade unlocks cross-job mixing!)
    skillMastery: {}, // skillId -> encounter wins while equipped
    skillBranches: { spin: null, fireball: null }, // "pull"|"push" / "explode"|"pierce"
    unlockedPassives: [],
    equippedPassives: [], // max 3 combat passives
    unlockedGifts: ["appraisal"],
    activeGift: "appraisal",
    ownedItems: ["sword_common", "bow_common", "coat_common", "boots_common", "ring_common"],
    loadouts: [
      { sword: "sword_common", bow: "bow_common", coat: "coat_common", boots: "boots_common", ring: "ring_common" },
      { sword: "sword_common", bow: "bow_common", coat: "coat_common", boots: "boots_common", ring: "ring_common" },
    ],
    activeLoadout: 0,
    spellbladeTrialDone: false,
    visitedForest: false,
    encounterWins: 0,
    recentKills: [], // timestamps for pack_guard passive
    dodgedTelegraph: false,
    imbueElem: null, // single non-recursive elemental charge
    imbueT: 0,
    shieldHp: 0,
    shieldT: 0,
    parryT: 0,
    poiseT: 0,
    hasteT: 0,
    dodgeStrikeT: 0,
    movedSinceShot: false,
    firstShotReady: true,
    skillCooldowns: {}, // skillId -> seconds remaining (NEVER cleared on job switch!)
  };
}

export function isSkillAllowedForJob(skillId, jobId) {
  const sk = SKILLS_P2[skillId];
  if (!sk) return false;
  if (!jobId) return true; // 旅人 (unrestricted to whatever already learned, empty on fresh start)
  if (jobId === "spellblade") return true; // 魔法剣士 perk: mix skills across all jobs!
  return sk.job === jobId;
}

export function syncEquippedSkillsForJob(p2) {
  if (!p2 || !Array.isArray(p2.equippedSkills)) return p2;
  const jobId = p2.job;
  const learned = Array.isArray(p2.learnedSkills) ? p2.learnedSkills : [];
  if (!jobId || jobId === "spellblade") {
    p2.equippedSkills = [...new Set(p2.equippedSkills.filter(sid => learned.includes(sid) && SKILLS_P2[sid]))].slice(0, 4);
    return p2;
  }
  const jobOrder = JOBS_P2[jobId]?.skills || [];
  const next = [...new Set(p2.equippedSkills.filter(sid => learned.includes(sid) && isSkillAllowedForJob(sid, jobId)))];
  for (const sid of jobOrder) {
    if (next.length >= 4) break;
    if (learned.includes(sid) && !next.includes(sid)) next.push(sid);
  }
  for (const sid of learned) {
    if (next.length >= 4) break;
    if (isSkillAllowedForJob(sid, jobId) && !next.includes(sid)) next.push(sid);
  }
  p2.equippedSkills = next.slice(0, 4);
  return p2;
}

export function normalizeP2(raw) {
  const isV2 = Boolean(raw && typeof raw === "object" && Number(raw.p2Rev) >= 2);
  const d = isV2 ? createNewP2() : createDefaultP2();
  if (!raw || typeof raw !== "object") return d;
  const loadouts = Array.isArray(raw.loadouts) && raw.loadouts.length === 2
    ? raw.loadouts.map((l, i) => ({ ...d.loadouts[i], ...(l || {}) }))
    : d.loadouts;
  const out = {
    ...d,
    ...raw,
    job: isV2 ? (raw.job && JOBS_P2[raw.job] ? raw.job : null) : (raw.job && JOBS_P2[raw.job] ? raw.job : d.job),
    unlockedJobs: isV2
      ? (Array.isArray(raw.unlockedJobs) ? [...new Set(raw.unlockedJobs)] : [])
      : (Array.isArray(raw.unlockedJobs) ? [...new Set([...d.unlockedJobs, ...raw.unlockedJobs])] : d.unlockedJobs),
    triedJobs: Array.isArray(raw.triedJobs) ? [...new Set(raw.triedJobs)] : [...d.triedJobs],
    jobAchievements: { ...d.jobAchievements, ...(raw.jobAchievements || {}) },
    learnedSkills: Array.isArray(raw.learnedSkills) ? [...new Set(raw.learnedSkills)] : d.learnedSkills,
    equippedSkills: Array.isArray(raw.equippedSkills) ? raw.equippedSkills.slice(0, 4) : d.equippedSkills,
    skillMastery: { ...(raw.skillMastery || {}) },
    skillBranches: { spin: raw.skillBranches?.spin || null, fireball: raw.skillBranches?.fireball || null },
    unlockedPassives: Array.isArray(raw.unlockedPassives) ? [...new Set(raw.unlockedPassives)] : [],
    equippedPassives: Array.isArray(raw.equippedPassives) ? raw.equippedPassives.slice(0, 3) : [],
    unlockedGifts: Array.isArray(raw.unlockedGifts) ? [...new Set(["appraisal", ...raw.unlockedGifts])] : d.unlockedGifts,
    ownedItems: Array.isArray(raw.ownedItems) ? [...new Set([...d.ownedItems, ...raw.ownedItems])] : d.ownedItems,
    loadouts,
    activeLoadout: raw.activeLoadout === 1 ? 1 : 0,
    skillCooldowns: { ...(raw.skillCooldowns || {}) },
    imbueElem: null, imbueT: 0, shieldHp: 0, shieldT: 0, parryT: 0, poiseT: 0, hasteT: 0, dodgeStrikeT: 0,
    recentKills: [],
  };
  return syncEquippedSkillsForJob(out);
}

export function getActiveLoadout(p2) {
  return p2.loadouts[p2.activeLoadout === 1 ? 1 : 0];
}

// STRICT anti-double-counting: melee uses ONLY sword; ranged uses ONLY bow; magic uses weapon tier of active slot (0/4/8, never summed!)
export function getCombatStats(lv, p2, attackKind = "melee") {
  const gear = getActiveLoadout(p2);
  const sword = ITEM_BY_ID[gear.sword] || ITEM_BY_ID.sword_common;
  const bow = ITEM_BY_ID[gear.bow] || ITEM_BY_ID.bow_common;
  const coat = ITEM_BY_ID[gear.coat] || ITEM_BY_ID.coat_common;
  const boots = ITEM_BY_ID[gear.boots] || ITEM_BY_ID.boots_common;
  const ring = ITEM_BY_ID[gear.ring] || ITEM_BY_ID.ring_common;

  // STRICT single weapon source: melee/magic use ONLY sword (primary hand), ranged uses ONLY bow. Zero off-hand stacking!
  const weaponAtk = attackKind === "ranged" ? bow.atk : sword.atk;
  const atk = 10 + 2 * (Math.max(1, lv) - 1) + weaponAtk + (ring.atk || 0);
  const hasPotParry = p2.equippedPassives.includes("pot_parry");
  const def = 2 * (Math.max(1, lv) - 1) + (coat.def || 0) + (boots.def || 0) + (ring.def || 0) + (attackKind === "melee" ? (sword.def || 0) : 0) + (hasPotParry ? 2 : 0);
  const maxHp = 100 + 12 * (Math.max(1, lv) - 1) + (coat.hp || 0) + (boots.hp || 0) + (ring.hp || 0);
  return { atk, def, maxHp, weaponAtk, activeWeapon: attackKind === "ranged" ? bow : sword, boots, ring, coat };
}

export function unlockPassive(p2, id) {
  if (!PASSIVES_P2.some(x => x.id === id)) return false;
  if (p2.unlockedPassives.includes(id)) return false;
  p2.unlockedPassives.push(id);
  const def = PASSIVES_P2.find(x => x.id === id);
  if (!def.infoOnly && p2.equippedPassives.length < 3 && !p2.equippedPassives.includes(id)) {
    p2.equippedPassives.push(id);
  }
  return true;
}

export function unlockGift(p2, id) {
  if (!GIFTS_P2.some(x => x.id === id) || p2.unlockedGifts.includes(id)) return false;
  p2.unlockedGifts.push(id);
  return true;
}

export function checkSpellbladeEligible(p2) {
  return p2.learnedSkills.includes("parry") && p2.learnedSkills.includes("lamp_shield") && !p2.unlockedJobs.includes("spellblade");
}

export function syncP2History(p2, p1) {
  if (!p2 || !p1) return;
  if (p1.innLit) unlockPassive(p2, "weak_sight");
  if (p1.settledIds?.["garo_pot"]) unlockPassive(p2, "pot_parry");
  if (p1.settledIds?.["shallow_crate"]) { unlockPassive(p2, "shore_step"); unlockGift(p2, "spring_eye"); }
  if (p1.settledIds?.["sena_battle"]) unlockPassive(p2, "ally_shield");
  if (p1.niiRegular || p1.firstCopperUse === "sell") { unlockPassive(p2, "frugal_trade"); unlockGift(p2, "bond_read"); }
  if (p1.hasBellRing && !p2.ownedItems.includes("ring_bell")) {
    p2.ownedItems.push("ring_bell");
    getActiveLoadout(p2).ring = "ring_bell";
  }
  if (p1.settledIds?.["shallow_crate"] && p1.settledIds?.["sena_battle"] && !p2.ownedItems.includes("boots_mist")) {
    p2.ownedItems.push("boots_mist");
  }
  if (p1.settledIds?.["garo_pot"] && p2.spellbladeTrialDone && !p2.ownedItems.includes("sword_hearth")) {
    p2.ownedItems.push("sword_hearth");
  }
  if (p2.visitedForest && p2.encounterWins >= 6 && !p2.ownedItems.includes("bow_branch")) {
    p2.ownedItems.push("bow_branch");
  }
}

export function grantStarterJob(p2, jobId, combat) {
  const def = JOBS_P2[jobId];
  if (!def || !def.starter) return false;
  if (!p2.unlockedJobs.includes(jobId)) p2.unlockedJobs.push(jobId);
  if (!p2.triedJobs) p2.triedJobs = [];
  if (!p2.triedJobs.includes(jobId)) p2.triedJobs.push(jobId);
  p2.job = jobId;
  for (const sid of def.skills.slice(0, 2)) {
    if (!p2.learnedSkills.includes(sid)) p2.learnedSkills.push(sid);
  }
  syncEquippedSkillsForJob(p2);
  if (combat?.p1) combat.p1.jobLabel = def.name;
  return true;
}

export function grantJobAchievement(p2, combat) {
  const jobId = p2.job;
  if (!jobId || !JOBS_P2[jobId]) return null;
  p2.jobAchievements[jobId] = (p2.jobAchievements[jobId] || 0) + 1;
  const def = JOBS_P2[jobId];
  const thirdSkill = def?.skills?.[2];
  if (thirdSkill && !p2.learnedSkills.includes(thirdSkill)) {
    p2.learnedSkills.push(thirdSkill);
    syncEquippedSkillsForJob(p2);
    if (combat) combat.notify(`新技習得！「${SKILLS_P2[thirdSkill].name}」（${def.name}の3技目）`, 3.2);
    return thirdSkill;
  }
  return null;
}

export function getSkillPoints(p2, skillId) {
  const wins = p2.skillMastery[skillId] || 0;
  return (wins >= 2 ? 1 : 0) + (wins >= 5 ? 1 : 0);
}
