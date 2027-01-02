// MOSSVALE Chapter 1 P3 — 6 Jobs, 4 Allies, 20 General Adventurers, Masterwork Certs, Non-Combat Finale
// Strictly follows docs/v1/CHAPTER_01.md & docs/v1/BALANCE_MODEL.md.
// Zero real-time absence ticking; deterministic tie-aware rankings; zero fake kill credit.

export const ALLIES_P3 = {
  sena: { id: "sena", name: "セナ", role: "前衛", trait: "先に前へ出て敵を受け止める", color: "#ffb0a4" },
  riku: { id: "riku", name: "リク", role: "弓使い", trait: "後列の射手を優先して狙う", color: "#a8f0b0" },
  nono: { id: "nono", name: "ノノ", role: "支援", trait: "HP低下時に小さな回復・盾で援護", color: "#ffe6b0" },
  bal: { id: "bal", name: "バル", role: "術師", trait: "敵が集まるタイミングで魔弾を放つ", color: "#b8d8ff" },
};

export const NII_SHELF_ITEMS = [
  { id: "herb_bundle", name: "湿った薬草束", clue: "根の香りは生きている", correctShelf: "apothecary", label: "薬棚" },
  { id: "iron_rivet", name: "錆びた鋲袋", clue: "芯の鉄は光っている", correctShelf: "smith", label: "工具棚" },
];

export const MASTERWORK_IDS = ["sword_master", "bow_master", "coat_master", "boots_master", "ring_master"];

const GUILD_NAMES = [
  "ハル", "コト", "ミナ", "ユウ", "レン", "アオイ", "タク", "スズ", "ケイ", "マオ",
  "ソラ", "ナギ", "リツ", "ヒナ", "ヨウ", "カイ", "ツムギ", "セツ", "ミオ", "シン",
];

export function createGuildRoster20() {
  return GUILD_NAMES.map((name, i) => ({
    id: `adv_${i + 1}`,
    name,
    // Deterministic seeded stats (1pt each for resolve / discovery / craft)
    score: 1 + ((i * 7 + 3) % 5),
    activity: ((i * 3) % 3) + 1, // 1=cautious, 3=active
    prefer: ["戦闘", "製作", "探索"][i % 3],
  }));
}

export function createDefaultP3() {
  return {
    p3Rev: 1,
    activeAlly: "sena", // "sena" | "riku" | "nono" | "bal" | null
    niiShelfDone: false,
    niiShelfWrongCount: 0,
    reflectorCrafted: false, // non-combat mine resolution!
    isaMineDone: false,
    isaMineMethod: null, // "battle" | "reflector"
    bossFirstDefeat: false,
    bossKillCount: 0,
    bossCerts: 0,
    craftCerts: 0,
    craftLv: 0,
    craftedTypes: [],
    guild20: createGuildRoster20(),
    feedLog: [], // deduplicated concise broadcasts
    reExpeditionCount: 0,
    title: null, // e.g., "坑道の案内人" / "鐘を鎮めた者"
  };
}

export function normalizeP3(raw) {
  const d = createDefaultP3();
  if (!raw || typeof raw !== "object") return d;
  return {
    ...d,
    ...raw,
    craftedTypes: Array.isArray(raw.craftedTypes) ? [...new Set(raw.craftedTypes)] : [],
    guild20: Array.isArray(raw.guild20) && raw.guild20.length === 20 ? raw.guild20.map(g => ({ ...g })) : d.guild20,
    feedLog: Array.isArray(raw.feedLog) ? raw.feedLog.slice(-16) : [],
    bossCerts: Math.max(0, Number(raw.bossCerts) || 0),
    craftCerts: Math.max(0, Number(raw.craftCerts) || 0),
    bossKillCount: Math.max(0, Number(raw.bossKillCount) || 0),
    craftLv: Math.min(2, Math.max(0, Number(raw.craftLv) || 0)),
  };
}

export function pushFeed(p3, text) {
  if (!text) return false;
  // Suppress consecutive duplicate messages per CHAPTER_01.md §7
  if (p3.feedLog.length && p3.feedLog[p3.feedLog.length - 1] === text) return false;
  p3.feedLog.push(text);
  if (p3.feedLog.length > 16) p3.feedLog.shift();
  return true;
}

export function computePlayerGuildScore(p1, p3) {
  let s = 0;
  if (p1?.settledIds?.["towa_lamp"]) s += 1;
  if (p1?.settledIds?.["sena_battle"] || p1?.settledIds?.["shallow_crate"] || p1?.settledIds?.["garo_pot"]) s += 1;
  if (p3?.niiShelfDone) s += 1;
  if (p1?.pierLit) s += 1;
  if (p3?.isaMineDone) s += 1;
  if ((p3?.craftedTypes?.length || 0) >= 1) s += 1;
  if (p3?.bossFirstDefeat) s += 1;
  return s;
}

export function getGuildRanking(p1, p3) {
  const playerScore = computePlayerGuildScore(p1, p3);
  const playerEntry = { id: "player", name: p1?.playerName || "旅人", score: playerScore, isPlayer: true, prefer: "自由" };
  const all = [playerEntry, ...p3.guild20.map(g => ({ ...g, isPlayer: false }))];
  all.sort((a, b) => b.score - a.score || (a.isPlayer ? -1 : b.isPlayer ? 1 : a.name.localeCompare(b.name)));
  // Competition ranking (ties share same rank!)
  let rank = 1;
  return all.map((entry, idx) => {
    if (idx > 0 && entry.score < all[idx - 1].score) rank = idx + 1;
    return { ...entry, rank };
  });
}

export function recordCraftProgress(p3, craftId) {
  if (!p3.craftedTypes.includes(craftId)) p3.craftedTypes.push(craftId);
  const nextLv = p3.craftedTypes.length >= 2 ? 2 : (p3.craftedTypes.length >= 1 ? 1 : 0);
  const leveled = nextLv > p3.craftLv;
  p3.craftLv = nextLv;
  return leveled;
}

export function getTotalCerts(p3) {
  return (p3?.bossCerts || 0) + (p3?.craftCerts || 0);
}

export function getSixJobsSummary(p1, p3) {
  return [
    { id: "towa_lamp", name: "トワ「消えた窓」", done: Boolean(p1?.innLit) },
    { id: "sena_shore", name: "セナ「川岸の荷」", done: Boolean(p1?.settledIds?.["sena_battle"] || p1?.settledIds?.["shallow_crate"]) },
    { id: "garo_pot", name: "ガロ「鍋底の穴」", done: Boolean(p1?.settledIds?.["garo_pot"]) },
    { id: "nii_shelf", name: "ニイ「空いた棚」", done: Boolean(p3?.niiShelfDone) },
    { id: "oru_bell", name: "オル「霧中の船鐘」", done: Boolean(p1?.pierLit) },
    { id: "isa_mine", name: "イサ「止まった坑道」", done: Boolean(p3?.isaMineDone) },
  ];
}
