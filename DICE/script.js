"use strict";

const CLASSES = {
  mage: {
    name: "法師",
    hp: 60,
    passive: "遠程躲避：每回合敵方攻擊有 10% 機率免傷",
    damage: [3, 6, 10, 13, 16, 20],
    skills: ["無", "冰盾：20% 減傷", "冰盾：30% 減傷", "冰盾：40% 減傷", "冰盾：50% 減傷", "冰火五重天＋冰盾：50% 減傷"]
  },
  tank: {
    name: "坦克",
    hp: 110,
    passive: "銅牆鐵壁：輪到自己回合時，獲得 2 點 SD（護盾）",
    damage: [2, 3, 5, 7, 9, 12],
    skills: ["無", "保護：獲得 1 點 SD", "保護：獲得 2 點 SD", "保護：獲得 3 點 SD", "保護：獲得 4 點 SD", "反甲：反彈 50% 實際傷害"]
  },
  assassin: {
    name: "刺客",
    hp: 16,
    passive: "天生麗質：只受到點數傷害與毒圈傷害，其餘傷害全部免疫（火槍、灼燒、毒箭、反甲、出老千、毒霧與閃電擂台；毒圈照常扣血）",
    damage: [5, 10, 15, 20, 25, 30],
    skills: ["無", "隱形：60% 機率免傷", "隱形：70% 機率免傷", "隱形：80% 機率免傷", "隱形：90% 機率免傷", "無敵：下次敵方攻擊不受任何傷害"]
  },
  zombie: {
    name: "殭屍",
    hp: 35,
    passive: "終極狂怒：HP 歸零時復活一次，HP 變為 10，骰子傷害變為 2 倍，棺材重擊失效",
    damage: [5, 8, 10, 15, 18, 20],
    skills: ["無", "無", "無", "無", "棺材重擊：敵方眩暈 1 回合", "棺材重擊：敵方眩暈 2 回合"]
  },
  archer: {
    name: "弓箭手",
    hp: 70,
    passive: "命中要害：每次攻擊 20% 機率傷害 200%、10% 機率傷害 300%",
    damage: [3, 5, 7, 9, 11, 13],
    skills: ["無", "無", "毒箭：每回合造成 2 滴毒傷害，持續 2 回合", "煙霧箭：下回合敵方命中率 -10%", "煙霧箭：下回合敵方命中率 -30%", "弓箭護體：每回合加 5 SD、回復 10 HP 且減傷 20%，持續兩回合"],
    skillNames: ["無", "無", "毒箭", "煙霧箭", "煙霧箭", "弓箭護體"]
  },
  gambler: {
    name: "賭徒",
    hp: 90,
    passive: "賭性堅強：每回合開始必定（100%）拿到一次重骰機會（可累積）",
    damage: [2, 3, 4, 5, 7, 20],
    skills: ["無", "出老千：敵方額外 -5 HP（無視 SD），但 50% 機率被發現，自身 -5 HP", "出老千：敵方額外 -5 HP（無視 SD），但 20% 機率被發現，自身 -5 HP", "出老千：敵方額外 -5 HP（無視 SD），但 5% 機率被發現，自身 -5 HP", "出老千：敵方額外 -5 HP（無視 SD），但 1% 機率被發現，自身 -5 HP", "歐皇上身：之後自己 3 個回合，每次擲骰（含重骰）額外 +10% 機率變成 6 點，可疊加"],
    skillNames: ["無", "出老千", "出老千", "出老千", "出老千", "歐皇上身"]
  },
  magician: {
    name: "魔術師",
    hp: 50,
    passive: "替身：替身 HP 100，敵方每次攻擊 50% 機率整次打到替身上（技能不作用於本體），替身歸零後消失",
    damage: [3, 5, 7, 9, 11, 13],
    skills: ["無", "無", "無", "帽子戲法：敵方下一次攻擊 30% 機率點數傷害打到自己", "黃金骰子：下回合骰子變黃金造型，依點數回復 HP 1／1／3／5／7／10", "彩虹骰子：下回合骰子變彩虹造型，依點數 +SD 2／4／6／8／10／15 且減傷 10%／20%／30%／40%／50%／60%"],
    skillNames: ["無", "無", "無", "帽子戲法", "黃金骰子", "彩虹骰子"]
  },
  zombieKing: {
    name: "殭屍王",
    hp: 120,
    boss: true,
    passive: "重蹈覆轍：每回合有 50% 機率拿到一次重骰機會（可累積）",
    damage: [2, 3, 5, 10, 15, 20],
    skills: ["無", "屍變：回復 2 HP", "屍變：回復 3 HP", "屍變：回復 4 HP", "屍變：回復 5 HP", "破土迷霧：造成我方命中率 -60%，持續二回合"],
    skillNames: ["無", "屍變", "屍變", "屍變", "屍變", "破土迷霧"]
  }
};

// 玩家可使用的七職業；殭屍王是遊戲 Boss，不進選角、抽獎機與隨機池。
const PLAYABLE_CLASSES = ["mage", "tank", "assassin", "zombie", "archer", "gambler", "magician"];

// 擂台：每場對戰開打前隨機決定（PVP、PVE、闖關每一關、重賽都重抽），
// 先公布擂台再丟硬幣。經典 50%、毒霧／閃電／煙霧各 15%、鑽石 5%。
const ARENAS = {
  classic: {
    key: "classic", name: "經典擂台", icon: "🏟️", chance: 0.50,
    desc: "無事件，照常對戰"
  },
  poison: {
    key: "poison", name: "毒霧擂台", icon: "☠", chance: 0.15,
    desc: "每回合結束雙方各受 2 點毒傷害（無視 SD），毒圈照常執行"
  },
  lightning: {
    key: "lightning", name: "閃電擂台", icon: "⚡", chance: 0.15,
    desc: "輪到自己擲骰時，20% 機率被閃電擊中 -3 HP（無視 SD）"
  },
  smoke: {
    key: "smoke", name: "煙霧擂台", icon: "🌫️", chance: 0.15,
    desc: "雙方命中率 -20%，落空整次攻擊不生效"
  },
  diamond: {
    key: "diamond", name: "鑽石擂台", icon: "💎", chance: 0.05,
    desc: "雙方 HP +200%、傷害 +100%、獲得 SD +50%"
  }
};
const ARENA_KEYS = ["classic", "poison", "lightning", "smoke", "diamond"];

function rollArena(rng) {
  const random = typeof rng === "function" ? rng : Math.random;
  const roll = random();
  // 累計門檻直接比較，避免逐段相減的浮點誤差（0.95 應落在鑽石）。
  if (roll < 0.50) return "classic";
  if (roll < 0.65) return "poison";
  if (roll < 0.80) return "lightning";
  if (roll < 0.95) return "smoke";
  return "diamond";
}

function arenaInfo(state) {
  return ARENAS[state && state.arena] || ARENAS.classic;
}


function createPlayer(label, classKey, index) {
  const info = CLASSES[classKey];
  return {
    index: index || 0,
    label: label,
    classKey: classKey,
    className: info.name,
    maxHp: info.hp,
    hp: info.hp,
    shield: 0,
    rerolls: 2,
    reduction: 0,
    invisible: 0,
    invincible: false,
    reflect: false,
    burn: 0,
    stun: 0,
    venom: 0,
    venomBy: null,
    smoke: 0,
    mist: 0,
    burnBy: null,
    guardTurns: 0,
    luckyStacks: [],
    decoyHp: classKey === "magician" ? 100 : 0,
    decoyMaxHp: classKey === "magician" ? 100 : 0,
    // 無盡模式玩家魔術師專用：整輪替身剩餘次數（null＝其他模式，不限次數、
    // 每場／每關替身 HP 100 重置）。decoySummoned 標記本關是否新召喚替身。
    decoyUsesLeft: null,
    decoySummoned: false,
    hatTrick: false,
    pendingDice: null,
    revived: false,
    dead: false,
    isBoss: Boolean(info.boss),
    dmgMult: 1,
    sdMult: 1,
    arenaDmgMult: 1,
    arenaSdMult: 1,
    buffDmgPct: 0,
    endlessDmgPct: 0,
    buffReduction: 0,
    maxHpBonus: 0,
    strengthPct: null
  };
}

function playerName(player) {
  return player.label + " " + player.className;
}

function addLog(state, message) {
  state.log.push(message);
}

function addEvent(state, event) {
  if (!state.events) state.events = [];
  state.events.push(event);
}

// 獲得 SD 統一入口：困難關敵方 sdMult 1.5、鑽石擂台 arenaSdMult 1.5，
// 所有來源都乘上並四捨五入（兩者可疊加）。
function gainShield(player, amount) {
  const actual = Math.round(amount * (player.sdMult || 1) * (player.arenaSdMult || 1));
  player.shield += actual;
  return actual;
}

// SD 強化來源註記（紀錄用）：實際獲得與原數值不同時說明原因。
function sdBoostNote(player, base, actual) {
  if (actual === base) return "";
  const parts = [];
  if (player.arenaSdMult > 1) parts.push("鑽石擂台 SD +50%");
  if (player.sdMult > 1) parts.push("困難強化 SD +50%");
  return "（原 " + base + " SD" + (parts.length ? "，" + parts.join("＋") : "") + "）";
}

// 造成傷害統一入口：困難關敵方 dmgMult 1.1、闖關傷害BUFF、
// 鑽石擂台 arenaDmgMult 2，所有傷害來源都乘上並四捨五入（可疊加）。
function boostedDamage(player, amount) {
  if (!player) return Math.round(amount);
  // 無盡模式敵方前期傷害 -50% 等倍率下，傷害四捨五入、最低 1 點。
  return Math.max(amount > 0 ? 1 : 0,
    Math.round(amount * (player.dmgMult || 1) * (player.arenaDmgMult || 1)));
}

// 無盡傷害卡專用加成：自己造成的任何傷害都乘上累積加成%（四捨五入、最低 1）。
// 點數傷害、火槍、灼燒、毒箭、反甲已透過 dmgMult 走 boostedDamage；
// 出老千原本是固定值、不吃鑽石擂台／困難強化／闖關BUFF，只額外乘這個無盡加成
// （被發現的自身 -5 是懲罰，不加成）。endlessDmgPct 只有無盡選卡會增加，
// 闖關 BUFF 不會，所以闖關判定維持不變。
function endlessCardDamage(player, amount) {
  const pct = player ? (player.endlessDmgPct || 0) : 0;
  return Math.max(amount > 0 ? 1 : 0, Math.round(amount * (1 + pct / 100)));
}

// 闖關 BUFF：每回合二選一，兩張卡各自獨立抽。種類 HP／SD／減傷／傷害各 25%，
// 再依種類抽等級（灰／藍／紫／金，傷害的最高級是鑽石）。
const ADVENTURE_BUFF_TYPES = [
  { type: "hp", tiers: [
    { tier: "gray", tierName: "灰", value: 2, chance: 0.5 },
    { tier: "blue", tierName: "藍", value: 4, chance: 0.3 },
    { tier: "purple", tierName: "紫", value: 6, chance: 0.19 },
    { tier: "gold", tierName: "金", value: 20, chance: 0.01 }
  ] },
  { type: "sd", tiers: [
    { tier: "gray", tierName: "灰", value: 2, chance: 0.5 },
    { tier: "blue", tierName: "藍", value: 4, chance: 0.3 },
    { tier: "purple", tierName: "紫", value: 6, chance: 0.19 },
    { tier: "gold", tierName: "金", value: 20, chance: 0.01 }
  ] },
  { type: "reduction", tiers: [
    { tier: "gray", tierName: "灰", value: 2, chance: 0.6 },
    { tier: "blue", tierName: "藍", value: 4, chance: 0.3 },
    { tier: "purple", tierName: "紫", value: 6, chance: 0.09 },
    { tier: "gold", tierName: "金", value: 30, chance: 0.01 }
  ] },
  { type: "damage", tiers: [
    { tier: "gray", tierName: "灰", value: 0.5, chance: 0.5 },
    { tier: "blue", tierName: "藍", value: 2, chance: 0.3 },
    { tier: "purple", tierName: "紫", value: 5, chance: 0.199 },
    { tier: "diamond", tierName: "鑽石", value: 50, chance: 0.001 }
  ] }
];

function fmtBuffNumber(value) {
  return String(Math.round(value * 1000) / 1000);
}

function rollAdventureBuff(rng) {
  const random = typeof rng === "function" ? rng : Math.random;
  const spec = ADVENTURE_BUFF_TYPES[Math.min(3, Math.floor(random() * 4))];
  let roll = random();
  let picked = spec.tiers[spec.tiers.length - 1];
  for (let i = 0; i < spec.tiers.length; i++) {
    if (roll < spec.tiers[i].chance) { picked = spec.tiers[i]; break; }
    roll -= spec.tiers[i].chance;
  }
  return {
    type: spec.type, tier: picked.tier, tierName: picked.tierName,
    value: picked.value, chance: picked.chance
  };
}

// 套用玩家選的 BUFF（闖關專用，作用在 players[0]）：
// HP＝立即回復（不超過上限）；SD＝直接加；減傷＝可疊加、持續到下一次敵方攻擊判定；
// 傷害＝永久疊加（整輪闖關），透過 dmgMult 影響所有傷害來源、四捨五入。
function applyAdventureBuff(state, buff) {
  const player = state.players[0];
  const label = "【" + buff.tierName + "】";
  if (buff.type === "hp") {
    const healed = Math.min(buff.value, player.maxHp - player.hp);
    player.hp += healed;
    addLog(state, "🎁 BUFF 二選一：選擇 " + label + " +" + buff.value + " HP，回復 " +
      healed + " HP（目前 HP " + player.hp + " / " + player.maxHp + "）。");
    return { floatText: "+" + healed + " HP" };
  }
  if (buff.type === "sd") {
    const gained = gainShield(player, buff.value);
    addLog(state, "🎁 BUFF 二選一：選擇 " + label + " +" + gained + " SD" +
      sdBoostNote(player, buff.value, gained) + "（目前 SD " + player.shield + "）。");
    return { floatText: "+" + gained + " SD" };
  }
  if (buff.type === "reduction") {
    player.buffReduction = (player.buffReduction || 0) + buff.value / 100;
    addLog(state, "🎁 BUFF 二選一：選擇 " + label + " 減傷 " + buff.value +
      "%（一回合，可疊加；目前減傷BUFF " + fmtBuffNumber(player.buffReduction * 100) +
      "%，持續到下一次敵方攻擊判定）。");
    return { floatText: "減傷 +" + buff.value + "%" };
  }
  player.buffDmgPct = (player.buffDmgPct || 0) + buff.value;
  player.dmgMult = 1 + player.buffDmgPct / 100;
  addLog(state, "🎁 BUFF 二選一：選擇 " + label + " 傷害 +" + fmtBuffNumber(buff.value) +
    "%（永久疊加，整輪闖關有效；目前傷害BUFF +" + fmtBuffNumber(player.buffDmgPct) + "%）。");
  return { floatText: "傷害 +" + fmtBuffNumber(buff.value) + "%" };
}

// 無盡模式三選一：每回合亮出 3 張（各自獨立抽）、選 1 張套用，永久性可疊加。四種各 25%：
// HP上限／傷害／+HP／+SD，再依種類抽等級（灰／藍／紫／金／鑽石／彩虹）。
// 2026-12-24 ADJT：四種卡數值與等級機率全部換成新表（每種機率總和 100%）。
const ENDLESS_CARD_TYPES = [
  { type: "maxhp", tiers: [
    { tier: "gray", tierName: "灰", value: 20, chance: 0.3 },
    { tier: "blue", tierName: "藍", value: 40, chance: 0.3 },
    { tier: "purple", tierName: "紫", value: 60, chance: 0.2 },
    { tier: "diamond", tierName: "鑽石", value: 80, chance: 0.1 },
    { tier: "rainbow", tierName: "彩虹", value: 100, chance: 0.1 }
  ] },
  { type: "damage", tiers: [
    { tier: "gray", tierName: "灰", value: 20, chance: 0.3 },
    { tier: "blue", tierName: "藍", value: 40, chance: 0.3 },
    { tier: "purple", tierName: "紫", value: 60, chance: 0.2 },
    { tier: "diamond", tierName: "鑽石", value: 80, chance: 0.1 },
    { tier: "rainbow", tierName: "彩虹", value: 100, chance: 0.1 }
  ] },
  { type: "hp", tiers: [
    { tier: "gray", tierName: "灰", value: 10, chance: 0.4 },
    { tier: "blue", tierName: "藍", value: 20, chance: 0.3 },
    { tier: "purple", tierName: "紫", value: 40, chance: 0.2 },
    { tier: "gold", tierName: "金", value: 80, chance: 0.1 }
  ] },
  { type: "sd", tiers: [
    { tier: "gray", tierName: "灰", value: 20, chance: 0.4 },
    { tier: "blue", tierName: "藍", value: 40, chance: 0.3 },
    { tier: "purple", tierName: "紫", value: 60, chance: 0.2 },
    { tier: "gold", tierName: "金", value: 80, chance: 0.1 }
  ] }
];

// 等級高低（結算「選到最高等級卡」用）：灰＜藍＜紫＜金＜鑽石＜彩虹。
const ENDLESS_TIER_RANK = { gray: 1, blue: 2, purple: 3, gold: 4, diamond: 5, rainbow: 6 };

function rollEndlessCard(rng) {
  const random = typeof rng === "function" ? rng : Math.random;
  const spec = ENDLESS_CARD_TYPES[Math.min(3, Math.floor(random() * 4))];
  let roll = random();
  let picked = spec.tiers[spec.tiers.length - 1];
  for (let i = 0; i < spec.tiers.length; i++) {
    if (roll < spec.tiers[i].chance) { picked = spec.tiers[i]; break; }
    roll -= spec.tiers[i].chance;
  }
  return {
    type: spec.type, tier: picked.tier, tierName: picked.tierName,
    value: picked.value, chance: picked.chance
  };
}

// 套用無盡三選一選到的卡（作用在 players[0]，永久疊加、整輪有效）：
// HP上限＝上限與目前 HP 同步增加同等值；傷害＝整輪累積，自己造成的任何傷害都增加
// （點數／火槍／灼燒／毒箭／反甲走 dmgMult、出老千走 endlessDmgPct，四捨五入）；
// +HP＝立即回復不超過上限；+SD＝立即獲得（鑽石擂台 SD +50% 照常乘上）。
function applyEndlessCard(state, card) {
  const player = state.players[0];
  const label = "【" + card.tierName + "】";
  if (card.type === "maxhp") {
    player.maxHp += card.value;
    player.hp += card.value;
    player.maxHpBonus = (player.maxHpBonus || 0) + card.value;
    addLog(state, "∞ 無盡三選一：選到 " + label + " HP上限 +" + card.value +
      "，上限與目前 HP 同步增加（目前 HP " + player.hp + " / " + player.maxHp +
      "，整輪 HP上限加成 +" + player.maxHpBonus + "）。");
    return { floatText: "HP上限 +" + card.value };
  }
  if (card.type === "damage") {
    player.buffDmgPct = (player.buffDmgPct || 0) + card.value;
    player.endlessDmgPct = (player.endlessDmgPct || 0) + card.value;
    player.dmgMult = 1 + player.buffDmgPct / 100;
    addLog(state, "∞ 無盡三選一：選到 " + label + " 傷害 +" + card.value +
      "%（永久疊加，整輪有效；目前傷害加成 +" + fmtBuffNumber(player.buffDmgPct) + "%）。");
    return { floatText: "傷害 +" + card.value + "%" };
  }
  if (card.type === "hp") {
    const healed = Math.min(card.value, player.maxHp - player.hp);
    player.hp += healed;
    addLog(state, "∞ 無盡三選一：選到 " + label + " +" + card.value + " HP，回復 " +
      healed + " HP（目前 HP " + player.hp + " / " + player.maxHp + "）。");
    return { floatText: "+" + healed + " HP" };
  }
  const gained = gainShield(player, card.value);
  addLog(state, "∞ 無盡三選一：選到 " + label + " +" + gained + " SD" +
    sdBoostNote(player, card.value, gained) + "（目前 SD " + player.shield + "）。");
  return { floatText: "+" + gained + " SD" };
}

// 無盡敵方強度：第 1 關 HP／傷害 -50%，下一關起每關 +20%
// （第 2 關 -30%、第 3 關 -10%、第 4 關 +10%，之後無上限）。
function endlessEnemyMult(stage) {
  return 0.5 + 0.2 * (Math.max(1, stage) - 1);
}

function endlessStrengthPct(stage) {
  return Math.round((endlessEnemyMult(stage) - 1) * 100);
}

// 過關跨關保留快照：HP／SD 原樣帶走；鑽石擂台 HP 三倍只限本關，
// 依剩餘 HP 比例換算回基礎上限（職業 HP＋抽卡上限加成），至少保留 1 HP。
// 魔術師替身也跨關保留：沒被打爆就帶著剩餘 HP 進下一關（不回滿），
// 整輪剩餘替身次數一併帶走（非無盡魔術師為 null）。
function endlessCarrySnapshot(player, arenaKey) {
  const baseMaxHp = CLASSES[player.classKey].hp + (player.maxHpBonus || 0);
  let carryHp = player.hp;
  if (arenaKey === "diamond" && player.maxHp > 0) {
    carryHp = Math.round(player.hp / player.maxHp * baseMaxHp);
  }
  carryHp = Math.max(1, Math.min(baseMaxHp, carryHp));
  return {
    carryHp: carryHp, carryShield: player.shield, baseMaxHp: baseMaxHp,
    carryDecoyHp: player.decoyHp || 0,
    decoyUsesLeft: player.decoyUsesLeft != null ? player.decoyUsesLeft : null
  };
}

function applyDamage(state, target, amount, source, options) {
  const quiet = Boolean(options && options.quiet);
  if (amount <= 0 || target.dead) {
    return { shieldAbsorbed: 0, hpDamage: 0, revived: false, dead: target.dead };
  }

  const wasRevived = target.revived;
  const shieldAbsorbed = Math.min(target.shield, amount);
  target.shield -= shieldAbsorbed;
  const hpDamage = amount - shieldAbsorbed;
  target.hp -= hpDamage;

  if (!quiet) {
    addLog(
      state,
      playerName(target) + " 受到 " + amount + " 點" + source +
      "（SD 吸收 " + shieldAbsorbed + "，HP -" + hpDamage + "，剩餘 HP " +
      Math.max(0, target.hp) + "）。"
    );
  }

  if (target.hp <= 0) {
    if (target.classKey === "zombie" && !target.revived) {
      target.revived = true;
      target.hp = 10;
      if (!quiet) addLog(state, playerName(target) + " 發動終極狂怒，復活並回復至 10 HP；之後骰子傷害變為 2 倍，棺材重擊失效。");
    } else {
      target.hp = 0;
      target.dead = true;
      if (!quiet) addLog(state, playerName(target) + " 倒下了。");
    }
  }

  if (!quiet) {
    addEvent(state, {
      type: "damage",
      target: target.index,
      amount: amount,
      source: source,
      shieldAbsorbed: shieldAbsorbed,
      hpDamage: hpDamage,
      revived: !wasRevived && target.revived,
      dead: target.dead
    });
  }

  return {
    shieldAbsorbed: shieldAbsorbed,
    hpDamage: hpDamage,
    revived: !wasRevived && target.revived,
    dead: target.dead
  };
}


// 毒箭中毒傷害：直接扣 HP、無視 SD；殭屍第一次歸零照常復活。
function applyVenomDamage(state, target, amount) {
  const damage = amount || 2;
  const wasRevived = target.revived;
  target.hp -= damage;
  addLog(state, playerName(target) + " 受到 " + damage + " 點毒箭傷害（無視 SD，HP -" + damage + "，剩餘 HP " +
    Math.max(0, target.hp) + "）。");
  if (target.hp <= 0) {
    if (target.classKey === "zombie" && !target.revived) {
      target.revived = true;
      target.hp = 10;
      addLog(state, playerName(target) + " 發動終極狂怒，復活並回復至 10 HP；之後骰子傷害變為 2 倍，棺材重擊失效。");
    } else {
      target.hp = 0;
      target.dead = true;
      addLog(state, playerName(target) + " 倒下了。");
    }
  }
  addEvent(state, {
    type: "damage", target: target.index, amount: damage, source: "毒箭傷害",
    shieldAbsorbed: 0, hpDamage: damage,
    revived: !wasRevived && target.revived, dead: target.dead
  });
}

// 賭徒「歐皇上身」：每層讓每次擲骰（含重骰）額外 +10% 機率直接變成
// 6 點，可疊加；luckyStacks 存每一層剩下的自己回合數（新的一層為 3）。
function luckyChance(player) {
  if (!player || !player.luckyStacks) return 0;
  return Math.min(1, player.luckyStacks.length * 0.10);
}

function applyLuckyRoll(player, roll, rng) {
  const chance = luckyChance(player);
  if (chance <= 0 || roll === 6) return { roll: roll, triggered: false };
  const random = typeof rng === "function" ? rng : Math.random;
  if (random() < chance) return { roll: 6, triggered: true };
  return { roll: roll, triggered: false };
}

// 自己回合結束時倒數歐皇層數：只倒數回合開始前就存在的層
// （count 以內），本回合新疊的一層從下回合才開始倒數，
// 所以一層剛好涵蓋之後自己 3 個回合的擲骰。
function tickLuckyStacks(state, player, count) {
  if (!player.luckyStacks || !player.luckyStacks.length) return;
  const tickCount = count === undefined ? player.luckyStacks.length : count;
  let expired = 0;
  player.luckyStacks = player.luckyStacks.filter(function (turns, index) {
    if (index >= tickCount) return true;
    if (turns - 1 <= 0) { expired += 1; return false; }
    return true;
  }).map(function (turns, index) {
    return index < tickCount - expired ? turns - 1 : turns;
  });
  if (expired > 0) {
    addLog(state, playerName(player) + " 的歐皇上身有 " + expired + " 層到期" +
      (player.luckyStacks.length
        ? "（剩 " + player.luckyStacks.length + " 層，6 點機率 +" +
          player.luckyStacks.length * 10 + "%）。"
        : "，歐皇上身結束。"));
    addEvent(state, {
      type: "luckyExpired", target: player.index,
      expired: expired, layers: player.luckyStacks.length
    });
  }
}

// 直接扣 HP（無視 SD）：賭徒出老千與被發現專用，基礎 -5 HP，
// 不受鑽石擂台／困難強化／闖關傷害BUFF加成；只有無盡傷害卡會放大出老千
// （呼叫端先算好金額，被發現的自身 -5 不放大）；刺客天生麗質免疫出老千，
// 出老千打刺客時不會走到這裡（被發現的自身 -5 照常結算）；
// 殭屍第一次歸零照常復活。logText 是完整的紀錄行。
function applyDirectHpDamage(state, target, amount, source, logText) {
  const wasRevived = target.revived;
  target.hp -= amount;
  addLog(state, logText + "（剩餘 HP " + Math.max(0, target.hp) + "）。");
  if (target.hp <= 0) {
    if (target.classKey === "zombie" && !target.revived) {
      target.revived = true;
      target.hp = 10;
      addLog(state, playerName(target) + " 發動終極狂怒，復活並回復至 10 HP；之後骰子傷害變為 2 倍，棺材重擊失效。");
    } else {
      target.hp = 0;
      target.dead = true;
      addLog(state, playerName(target) + " 倒下了。");
    }
  }
  addEvent(state, {
    type: "damage", target: target.index, amount: amount, source: source,
    shieldAbsorbed: 0, hpDamage: amount,
    revived: !wasRevived && target.revived, dead: target.dead
  });
}

function poisonDamageForRound(round) {
  return round >= 5 ? Math.pow(2, round - 5) : 0;
}

// 毒圈逐滴結算：雙方同時一滴一滴扣，先歸零的一方倒下、毒圈立即停止；
// 殭屍復活也立即停止該回合毒圈。無視 SD、免傷、減傷；
// 刺客天生麗質不免疫毒圈，與其他職業一樣照常逐滴扣血。
function resolvePoison(state) {
  const amount = poisonDamageForRound(state.round);
  if (amount <= 0 || state.winner) return null;
  const startHp = state.players.map(function (player) { return player.hp; });
  addLog(state, "☠ 第 " + state.round + " 回合結束，毒圈收縮！逐滴扣除 " + amount +
    " HP（無視 SD、免傷、減傷，刺客也照常扣）。");
  let ticks = 0;
  const revived = [];
  for (let tick = 1; tick <= amount; tick++) {
    ticks = tick;
    state.players.forEach(function (player) {
      player.hp -= 1;
    });
    state.players.forEach(function (player) {
      if (player.hp <= 0 && player.classKey === "zombie" && !player.revived) {
        player.revived = true;
        player.hp = 10;
        revived.push(player.index);
        addLog(state, playerName(player) + " 在毒圈中發動終極狂怒，復活並回復至 10 HP；毒圈立即停止，剩餘毒傷不扣。");
      }
    });
    let anyDead = false;
    state.players.forEach(function (player) {
      if (player.hp <= 0) {
        player.hp = 0;
        player.dead = true;
        anyDead = true;
        addLog(state, playerName(player) + " 在毒圈中倒下了（逐滴扣到第 " + tick + " 滴）。");
      }
    });
    if (revived.length || anyDead) break;
  }
  const endHp = state.players.map(function (player) { return player.hp; });
  addLog(state, "☠ 毒圈結算完畢：實際逐滴扣了 " + ticks + " / " + amount + " HP，" +
    playerName(state.players[0]) + " 剩 " + endHp[0] + " HP、" +
    playerName(state.players[1]) + " 剩 " + endHp[1] + " HP。");
  const event = {
    type: "poison",
    round: state.round,
    amount: amount,
    ticks: ticks,
    startHp: startHp,
    endHp: endHp,
    revived: revived.slice(),
    immune: []
  };
  addEvent(state, event);
  if (state.players[0].dead && state.players[1].dead) {
    state.winner = "draw";
    addLog(state, "雙方 HP 相同、同時被毒圈扣到歸零，本局平手！");
  } else if (state.players[0].dead || state.players[1].dead) {
    const survivor = state.players[0].dead ? state.players[1] : state.players[0];
    state.winner = survivor.label;
    addLog(state, survivor.label + " 在毒圈中撐到最後，獲勝！");
  }
  event.winner = state.winner;
  return event;
}

// 毒霧擂台：每回合結束雙方各受 2 點毒傷害，直接扣 HP，無視 SD、免傷、
// 減傷；刺客天生麗質免疫毒霧。和毒圈一樣逐滴同時結算：一方先歸零或殭屍復活時
// 立即停止，剩餘毒傷不扣。第 5 回合起毒圈照常執行（毒霧先、毒圈後）。
function resolveArenaPoison(state) {
  if (!state || state.arena !== "poison" || state.winner) return null;
  const amount = 2;
  const startHp = state.players.map(function (player) { return player.hp; });
  const immune = state.players.filter(function (player) {
    return player.classKey === "assassin";
  }).map(function (player) { return player.index; });
  addLog(state, "☠ 毒霧擂台：第 " + state.round + " 回合結束，各受 " + amount +
    " 點毒傷害（無視 SD、免傷、減傷" +
    (immune.length ? "；刺客發動天生麗質，免疫毒霧傷害" : "") + "）。");
  let ticks = 0;
  const revived = [];
  for (let tick = 1; tick <= amount; tick++) {
    ticks = tick;
    state.players.forEach(function (player) {
      if (player.classKey !== "assassin") player.hp -= 1;
    });
    state.players.forEach(function (player) {
      if (player.hp <= 0 && player.classKey === "zombie" && !player.revived) {
        player.revived = true;
        player.hp = 10;
        revived.push(player.index);
        addLog(state, playerName(player) + " 在毒霧中發動終極狂怒，復活並回復至 10 HP；毒霧立即停止，剩餘毒傷不扣。");
      }
    });
    let anyDead = false;
    state.players.forEach(function (player) {
      if (player.hp <= 0) {
        player.hp = 0;
        player.dead = true;
        anyDead = true;
        addLog(state, playerName(player) + " 在毒霧中倒下了（逐滴扣到第 " + tick + " 滴）。");
      }
    });
    if (revived.length || anyDead) break;
  }
  const endHp = state.players.map(function (player) { return player.hp; });
  addLog(state, "☠ 毒霧結算完畢：實際逐滴扣了 " + ticks + " / " + amount + " HP，" +
    playerName(state.players[0]) + " 剩 " + endHp[0] + " HP、" +
    playerName(state.players[1]) + " 剩 " + endHp[1] + " HP。");
  const event = {
    type: "arenaPoison",
    round: state.round,
    amount: amount,
    ticks: ticks,
    startHp: startHp,
    endHp: endHp,
    revived: revived.slice(),
    immune: immune.slice()
  };
  addEvent(state, event);
  if (state.players[0].dead && state.players[1].dead) {
    state.winner = "draw";
    addLog(state, "雙方 HP 相同、同時被毒霧扣到歸零，本局平手！");
  } else if (state.players[0].dead || state.players[1].dead) {
    const survivor = state.players[0].dead ? state.players[1] : state.players[0];
    state.winner = survivor.label;
    addLog(state, survivor.label + " 在毒霧中撐到最後，獲勝！");
  }
  event.winner = state.winner;
  return event;
}

// 閃電擂台：輪到自己擲骰時判定（介面在按下擲骰／電腦回合開始、擲骰動畫前
// 呼叫；重骰不重複判定，被眩暈跳過回合不會走到這裡）。20% 機率被閃電
// 擊中 -3 HP，直接扣 HP，無視 SD、免傷、減傷；刺客天生麗質免疫閃電。
// 殭屍歸零照常復活並繼續擲骰；直接倒下則對方獲勝。回傳事件或 null（未擊中）。
function resolveArenaLightning(state, rng) {
  if (!state || state.arena !== "lightning" || state.winner) return null;
  const random = typeof rng === "function" ? rng : Math.random;
  if (random() >= 0.20) return null;
  const player = state.players[state.current];
  const opponent = state.players[1 - state.current];
  const wasRevived = player.revived;
  if (player.classKey === "assassin") {
    addLog(state, "⚡ 閃電擂台：輪到 " + playerName(player) + " 擲骰，20% 判定命中，" +
      "但刺客發動天生麗質，免疫閃電傷害，不扣血。");
    return {
      type: "arenaLightning",
      target: player.index,
      amount: 0,
      immune: true,
      revived: false,
      dead: false,
      hpAfter: player.hp
    };
  }
  player.hp -= 3;
  addLog(state, "⚡ 閃電擂台：輪到 " + playerName(player) + " 擲骰，20% 判定命中，" +
    "被閃電擊中 -3 HP（無視 SD、免傷、減傷，剩餘 HP " +
    Math.max(0, player.hp) + "）。");
  if (player.hp <= 0) {
    if (player.classKey === "zombie" && !player.revived) {
      player.revived = true;
      player.hp = 10;
      addLog(state, playerName(player) + " 被閃電劈到歸零，發動終極狂怒，復活並回復至 10 HP；之後骰子傷害變為 2 倍，棺材重擊失效。");
    } else {
      player.hp = 0;
      player.dead = true;
      state.winner = opponent.label;
      addLog(state, playerName(player) + " 被閃電擊倒，連骰子都來不及擲。");
      addLog(state, opponent.label + " 獲勝！");
    }
  }
  return {
    type: "arenaLightning",
    target: player.index,
    amount: 3,
    revived: !wasRevived && player.revived,
    dead: player.dead,
    hpAfter: player.hp
  };
}

// 一位玩家行動完畢後推進回合：先攻者行動完換後攻者；後攻者行動完回合結束，
// 先結算毒霧擂台（若是），再結算毒圈（第 5 回合起，照常執行），
// 再進入下一回合由先攻者行動。回傳 false 表示已分勝負。
function endOfAction(state) {
  const first = state.firstPlayer === 1 ? 1 : 0;
  if (state.current === first) {
    state.current = 1 - first;
    return true;
  }
  resolveArenaPoison(state);
  if (state.winner) return false;
  if (state.round >= 5) {
    resolvePoison(state);
    if (state.winner) return false;
  }
  state.round += 1;
  state.current = first;
  addLog(state, "— 第 " + state.round + " 回合 —");
  if (state.round === 4) {
    addLog(state, "⚠ 毒圈即將來襲！第 5 回合結束開始扣 1 HP，之後每回合倍增。");
    addEvent(state, { type: "poisonWarning", round: state.round });
  }
  if (state.round === 5) {
    addLog(state, "☠ 毒圈降臨！本回合結束各扣 1 HP（刺客也照常扣），之後 2 → 4 → 8 倍增。");
    addEvent(state, { type: "poisonActive", round: state.round, amount: 1 });
  }
  return true;
}

function beginTurn(state, rng) {
  const random = typeof rng === "function" ? rng : Math.random;
  for (let guard = 0; guard < 80; guard++) {
    const player = state.players[state.current];
    const opponent = state.players[1 - state.current];

    if (player.dead) {
      state.winner = opponent.label;
      return;
    }

    addLog(state, "— " + playerName(player) + " 的回合 —");

    if (player.classKey === "gambler") {
      player.rerolls += 1;
      addLog(state, playerName(player) + " 發動賭性堅強（必定），拿到一次重骰機會（目前重骰 ×" +
        player.rerolls + "，可累積）。");
      addEvent(state, { type: "gamblerReroll", target: player.index, rerolls: player.rerolls });
    }

    if (player.classKey === "zombieKing" && random() < 0.5) {
      player.rerolls += 1;
      addLog(state, playerName(player) + " 發動重蹈覆轍（50%），拿到一次重骰機會（目前重骰 ×" +
        player.rerolls + "，可累積）。");
      addEvent(state, { type: "bossReroll", target: player.index, rerolls: player.rerolls });
    }

    if (player.guardTurns > 0) {
      player.guardTurns -= 1;
      const shieldGain = gainShield(player, 5);
      const healed = Math.min(10, player.maxHp - player.hp);
      player.hp += healed;
      player.reduction = Math.max(player.reduction, 0.2);
      addLog(state, playerName(player) + " 的弓箭護體發動：+" + shieldGain + " SD" +
        sdBoostNote(player, 5, shieldGain) +
        "（目前 SD " + player.shield +
        "）、回復 " + healed + " HP（目前 HP " + player.hp + " / " + player.maxHp +
        "），並獲得 20% 減傷（護體剩餘 " + player.guardTurns + " 回合）。");
      addEvent(state, {
        type: "guardTick", target: player.index, healed: healed, shieldGain: shieldGain,
        remaining: player.guardTurns, hpAfter: player.hp, shieldAfter: player.shield
      });
    }

    if (player.classKey === "tank") {
      const shieldGain = gainShield(player, 2);
      addLog(state, playerName(player) + " 發動銅牆鐵壁，獲得 " + shieldGain + " 點 SD" +
        sdBoostNote(player, 2, shieldGain) +
        "（目前 SD " + player.shield + "）。");
      addEvent(state, { type: "tankShield", target: player.index });
    }

    if (player.burn > 0) {
      player.burn -= 1;
      addLog(state, playerName(player) + " 身上的灼燒發作（剩餘 " + player.burn + " 回合）。");
      addEvent(state, { type: "burnTick", target: player.index, remaining: player.burn });
      applyDamage(state, player,
        boostedDamage(player.burnBy === null ? null : state.players[player.burnBy], 1), "灼燒傷害");
      if (player.dead) {
        state.winner = opponent.label;
        addLog(state, opponent.label + " 獲勝！");
        return;
      }
    }

    if (player.venom > 0) {
      player.venom -= 1;
      addLog(state, playerName(player) + " 身上的毒箭毒性發作（剩餘 " + player.venom + " 回合）。");
      applyVenomDamage(state, player,
        boostedDamage(player.venomBy === null ? null : state.players[player.venomBy], 2));
      if (player.dead) {
        state.winner = opponent.label;
        addLog(state, opponent.label + " 獲勝！");
        return;
      }
    }

    if (player.stun > 0) {
      player.stun -= 1;
      addLog(state, playerName(player) + " 處於眩暈，禁止擲骰，跳過本回合（剩餘眩暈 " + player.stun + " 回合）。");
      addEvent(state, { type: "stunSkip", target: player.index, remaining: player.stun });
      tickLuckyStacks(state, player);
      if (!endOfAction(state)) return;
      continue;
    }

    return;
  }
}

// 開局先隨機決定擂台，再丟硬幣決定先攻（50%）；firstPlayer 可傳 0／1 指定
// （測試用），未傳則隨機。options.arena 可指定擂台（測試用），未傳依機率抽。
// options.modifiers：闖關強化 [{hpMult, dmgMult, sdMult}, ...]，HP 四捨五入。
function startGame(classKey1, classKey2, labels, firstPlayer, options) {
  const opts = options || {};
  const random = typeof opts.rng === "function" ? opts.rng : Math.random;
  const playerLabels = labels || ["P1", "P2"];
  const arenaKey = ARENAS[opts.arena] ? opts.arena : rollArena(random);
  const first = firstPlayer === 0 || firstPlayer === 1
    ? firstPlayer
    : (random() < 0.5 ? 0 : 1);
  const state = {
    players: [
      createPlayer(playerLabels[0], classKey1, 0),
      createPlayer(playerLabels[1], classKey2, 1)
    ],
    arena: arenaKey,
    firstPlayer: first,
    current: first,
    round: 1,
    winner: null,
    lastRoll: null,
    log: [],
    events: []
  };
  if (Array.isArray(opts.modifiers)) {
    opts.modifiers.forEach(function (mod, index) {
      if (!mod) return;
      const player = state.players[index];
      if (mod.hpMult) {
        // 無盡敵方強度等倍率：HP 四捨五入、最低 1。
        player.maxHp = Math.max(1, Math.round(CLASSES[player.classKey].hp * mod.hpMult));
        player.hp = player.maxHp;
      }
      if (mod.dmgMult) player.dmgMult = mod.dmgMult;
      if (mod.sdMult) player.sdMult = mod.sdMult;
      if (mod.buffDmgPct) {
        player.buffDmgPct = mod.buffDmgPct;
        player.dmgMult = 1 + mod.buffDmgPct / 100;
      }
      // 無盡跨關帶入的傷害卡加成（出老千等固定傷害靠這個判定，闖關不傳）。
      if (mod.endlessDmgPct) player.endlessDmgPct = mod.endlessDmgPct;
      // 無盡模式跨關保留：選卡 HP上限加成、上一關剩餘 HP／SD 原樣帶進來。
      if (mod.maxHpBonus) {
        player.maxHpBonus = mod.maxHpBonus;
        player.maxHp = CLASSES[player.classKey].hp + mod.maxHpBonus;
        player.hp = player.maxHp;
      }
      if (mod.carryHp != null) {
        player.hp = Math.max(1, Math.min(player.maxHp, mod.carryHp));
      }
      if (mod.carryShield) player.shield = mod.carryShield;
      if (mod.strengthPct != null) player.strengthPct = mod.strengthPct;
      // 無盡魔術師 NERF：整輪只能用兩次替身（開局 2 次）。每關開始時若
      // 目前沒有替身且還有次數，召喚替身 HP 100 並扣 1 次；替身沒被打爆
      // 就帶著剩餘 HP 進下一關（不扣新次數、不回滿）；被打爆後本關不再
      // 召喚，下一關才召喚下一個；次數用完且替身消失後，之後不再有替身。
      // 只有無盡玩家魔術師傳 endlessDecoyUses，PVP／PVE／闖關與無盡敵方
      // 魔術師不傳，替身照常每場／每關 HP 100。
      if (mod.endlessDecoyUses != null && player.classKey === "magician") {
        player.decoyUsesLeft = Math.max(0, mod.endlessDecoyUses);
        player.decoyMaxHp = 100;
        if (mod.carryDecoyHp > 0) {
          player.decoyHp = Math.min(100, mod.carryDecoyHp);
        } else if (player.decoyUsesLeft > 0) {
          player.decoyHp = 100;
          player.decoyUsesLeft -= 1;
          player.decoySummoned = true;
        } else {
          player.decoyHp = 0;
        }
      }
    });
  }
  // 鑽石擂台：雙方 HP +200%（3 倍，疊在困難強化 HP 之上）、
  // 傷害 +100%（arenaDmgMult 2）、獲得 SD +50%（arenaSdMult 1.5）。
  if (arenaKey === "diamond") {
    state.players.forEach(function (player) {
      player.maxHp = Math.round(player.maxHp * 3);
      // 目前 HP 同步變 3 倍（無盡跨關保留的殘血不會被補滿）。
      player.hp = Math.min(player.maxHp, Math.round(player.hp * 3));
      player.arenaDmgMult = 2;
      player.arenaSdMult = 1.5;
    });
  }
  if (opts.logLine) addLog(state, opts.logLine);
  const arena = ARENAS[arenaKey];
  addLog(state, arena.icon + " 本場擂台：" + arena.name + "（出現率 " +
    Math.round(arena.chance * 100) + "%）——" + arena.desc + "。");
  addLog(state, "對戰開始：" + playerName(state.players[0]) + " 對上 " + playerName(state.players[1]) + "。");
  state.players.forEach(function (player) {
    if (player.sdMult !== 1) {
      addLog(state, "⚠ " + playerName(player) + " 受到困難強化：所有傷害 +10%、HP +10%（HP " +
        player.maxHp + "）、獲得 SD +50%，全部四捨五入。");
    }
    if (player.buffDmgPct > 0) {
      addLog(state, "🎁 " + playerName(player) + " 帶著傷害加成 +" +
        fmtBuffNumber(player.buffDmgPct) + "% 進入本關（永久疊加，整輪有效）。");
    }
    if (player.maxHpBonus > 0) {
      addLog(state, "∞ " + playerName(player) + " 帶著 HP上限加成 +" +
        player.maxHpBonus + " 進入本關（HP " + player.hp + " / " + player.maxHp +
        (player.shield > 0 ? "，SD " + player.shield + " 跨關保留" : "") + "）。");
    }
    if (player.strengthPct != null) {
      addLog(state, "∞ " + playerName(player) + " 本關強度：HP " +
        (player.strengthPct > 0 ? "+" : "") + player.strengthPct + "%、傷害 " +
        (player.strengthPct > 0 ? "+" : "") + player.strengthPct +
        "%（四捨五入、最低 1 點；HP " + player.maxHp + "）。");
    }
    if (player.decoyUsesLeft != null) {
      addLog(state, "🪄 ∞ 無盡替身（整輪只能用兩次）：" + (player.decoySummoned
        ? "本關開始召喚替身 HP 100，整輪剩餘替身次數 " + player.decoyUsesLeft + " 次。"
        : player.decoyHp > 0
          ? "替身帶著剩餘 HP " + player.decoyHp + " 跨關保留（不回滿、不扣次數），整輪剩餘替身次數 " +
            player.decoyUsesLeft + " 次。"
          : "替身已用盡，本關起沒有替身。"));
    }
  });
  addLog(state, "🪙 丟硬幣決定先攻：硬幣落定，由 " + playerName(state.players[first]) +
    " 先攻，" + playerName(state.players[1 - first]) + " 後攻！");
  addLog(state, "— 第 1 回合 —");
  beginTurn(state, opts.rng);
  return state;
}

function applySelfBuff(state, attacker, roll) {
  if (attacker.classKey === "mage" && roll >= 2) {
    const reduction = [0, 0.2, 0.3, 0.4, 0.5, 0.5][roll - 1];
    attacker.reduction = Math.max(attacker.reduction, reduction);
    addLog(state, playerName(attacker) + " 獲得冰盾，下次敵方攻擊減傷 " + Math.round(attacker.reduction * 100) + "%。");
  }

  if (attacker.classKey === "tank" && roll >= 2 && roll <= 5) {
    const baseShield = [0, 1, 2, 3, 4, 0][roll - 1];
    const shield = gainShield(attacker, baseShield);
    addLog(state, playerName(attacker) + " 發動保護，獲得 " + shield + " 點 SD" +
      sdBoostNote(attacker, baseShield, shield) +
      "（目前 SD " + attacker.shield + "）。");
  }

  if (attacker.classKey === "zombieKing" && roll >= 2 && roll <= 5) {
    const healed = Math.min(roll, attacker.maxHp - attacker.hp);
    attacker.hp += healed;
    addLog(state, playerName(attacker) + " 發動屍變，" +
      (healed > 0 ? "回復 " + healed + " HP" : "但 HP 已滿，未回復") +
      "（目前 HP " + attacker.hp + " / " + attacker.maxHp + "）。");
  }

  if (attacker.classKey === "tank" && roll === 6) {
    attacker.reflect = true;
    addLog(state, playerName(attacker) + " 獲得反甲，下次敵方攻擊將反彈 50% 實際傷害。");
  }

  if (attacker.classKey === "assassin" && roll >= 2 && roll <= 5) {
    const chance = [0, 0.6, 0.7, 0.8, 0.9, 0][roll - 1];
    attacker.invisible = Math.max(attacker.invisible, chance);
    addLog(state, playerName(attacker) + " 進入隱形，下次敵方攻擊有 " + Math.round(attacker.invisible * 100) + "% 機率免傷。");
  }

  if (attacker.classKey === "assassin" && roll === 6) {
    attacker.invincible = true;
    addLog(state, playerName(attacker) + " 獲得無敵，下次敵方攻擊不受任何傷害。");
  }

  if (attacker.classKey === "gambler" && roll === 6) {
    if (!attacker.luckyStacks) attacker.luckyStacks = [];
    attacker.luckyStacks.push(3);
    addEvent(state, {
      type: "luckyApplied", target: attacker.index, layers: attacker.luckyStacks.length
    });
    addLog(state, playerName(attacker) + " 發動歐皇上身：之後自己 3 個回合，每次擲骰（含重骰）" +
      "額外 +10% 機率變成 6 點（目前 " + attacker.luckyStacks.length + " 層，合計 +" +
      attacker.luckyStacks.length * 10 + "%，可疊加）。");
  }

  if (attacker.classKey === "magician" && roll === 4) {
    attacker.hatTrick = true;
    addEvent(state, { type: "hatTrickApplied", target: attacker.index });
    addLog(state, playerName(attacker) + " 發動帽子戲法：敵方下一次攻擊有 30% 機率點數傷害打到自己。");
  }

  if (attacker.classKey === "magician" && roll === 5) {
    attacker.pendingDice = "gold";
    addEvent(state, { type: "pendingDiceApplied", target: attacker.index, kind: "gold" });
    addLog(state, playerName(attacker) + " 發動黃金骰子：下回合擲骰時骰子變黃金造型，依最終點數回復 HP 1／1／3／5／7／10。");
  }

  if (attacker.classKey === "magician" && roll === 6) {
    attacker.pendingDice = "rainbow";
    addEvent(state, { type: "pendingDiceApplied", target: attacker.index, kind: "rainbow" });
    addLog(state, playerName(attacker) + " 發動彩虹骰子：下回合擲骰時骰子變彩虹造型，依最終點數 +SD 2／4／6／8／10／15 且減傷 10%／20%／30%／40%／50%／60%。");
  }

  if (attacker.classKey === "archer" && roll === 6) {
    attacker.guardTurns = 2;
    addEvent(state, { type: "guardApplied", target: attacker.index });
    addLog(state, playerName(attacker) + " 發動弓箭護體：從自己下一回合開始連續 2 回合，每回合 +5 SD、回復 10 HP 且減傷 20%。");
  }
}

// 單次攻擊的免傷判定（無敵必免傷；隱形、遠程躲避各擲一次機率）。
function immuneReasonFor(defender, rng) {
  if (defender.invincible) return "無敵";
  if (defender.invisible > 0 && rng() < defender.invisible) {
    return "隱形（" + Math.round(defender.invisible * 100) + "%）";
  }
  if (defender.classKey === "mage" && rng() < 0.10) return "遠程躲避（10%）";
  return null;
}

function useReroll(state) {
  if (!state || state.winner) return false;
  const player = state.players[state.current];
  if (!player || player.rerolls <= 0) return false;
  player.rerolls -= 1;
  return true;
}

function rollDice(state, forcedRoll, random) {
  if (!state || state.winner) return state;
  const rng = typeof random === "function" ? random : Math.random;
  const attacker = state.players[state.current];
  // 介面已先判定歐皇並傳入最終點數；未指定點數時（直接呼叫）才在這裡判定，
  // 避免同一擲判定兩次。
  const luckyBefore = attacker.luckyStacks ? attacker.luckyStacks.length : 0;
  const roll = forcedRoll ||
    applyLuckyRoll(attacker, Math.floor(rng() * 6) + 1, rng).roll;
  const defender = state.players[1 - state.current];
  const info = CLASSES[attacker.classKey];
  const multiplier = attacker.classKey === "zombie" && attacker.revived ? 2 : 1;
  const rawDamage = boostedDamage(attacker, info.damage[roll - 1] * multiplier);

  state.lastRoll = roll;
  const attackEvent = {
    type: "attack",
    attacker: attacker.index,
    defender: defender.index,
    classKey: attacker.classKey,
    roll: roll,
    skill: info.skillNames ? info.skillNames[roll - 1] : info.skills[roll - 1],
    baseDamage: rawDamage,
    critMultiplier: 1,
    missed: false,
    smokePenalty: 0,
    mistPenalty: 0,
    arenaSmokePenalty: state.arena === "smoke" ? 0.2 : 0,
    arenaMissed: false
  };
  state.events = [attackEvent];
  const damageNotes = [];
  if (attacker.arenaDmgMult > 1) damageNotes.push("鑽石擂台傷害 +100%");
  if (attacker.buffDmgPct > 0) {
    damageNotes.push((attacker.endlessDmgPct > 0 ? "無盡傷害卡" : "闖關傷害BUFF") +
      " +" + fmtBuffNumber(attacker.buffDmgPct) + "%");
  } else if (attacker.dmgMult !== 1) {
    damageNotes.push("困難強化傷害 +10%");
  }
  addLog(
    state,
    playerName(attacker) + " 擲出 " + roll + " 點，技能「" + info.skills[roll - 1] +
    "」，骰子傷害 " + rawDamage + (multiplier === 2 ? "（復活後 2 倍）" : "") +
    (damageNotes.length ? "（含" + damageNotes.join("＋") + "）" : "") + "。"
  );

  // 魔術師黃金／彩虹骰子：下回合擲骰當下依最終點數觸發（重骰已在介面
  // 決定最終點數），攻擊落空或被免傷也照常給 BUFF；被眩暈跳過回合時
  // pendingDice 保留到下一次真正擲骰。黃金回復不超過 HP 上限。
  if (attacker.classKey === "magician" && attacker.pendingDice) {
    const diceKind = attacker.pendingDice;
    attacker.pendingDice = null;
    attackEvent.diceKind = diceKind;
    if (diceKind === "gold") {
      const goldHeal = [1, 1, 3, 5, 7, 10][roll - 1];
      const goldActual = Math.min(goldHeal, attacker.maxHp - attacker.hp);
      attacker.hp += goldActual;
      addEvent(state, {
        type: "goldDice", target: attacker.index, roll: roll,
        amount: goldHeal, actual: goldActual, hpAfter: attacker.hp
      });
      addLog(state, playerName(attacker) + " 的黃金骰子發動：擲出 " + roll + " 點，" +
        (goldActual > 0
          ? "回復 " + goldActual + " HP（目前 HP " + attacker.hp + " / " + attacker.maxHp + "）。"
          : "但 HP 已滿，未回復（目前 HP " + attacker.hp + " / " + attacker.maxHp + "）。"));
    } else {
      const rainbowSd = [2, 4, 6, 8, 10, 15][roll - 1];
      const rainbowReduction = [0.10, 0.20, 0.30, 0.40, 0.50, 0.60][roll - 1];
      const sdGain = gainShield(attacker, rainbowSd);
      attacker.reduction = Math.max(attacker.reduction, rainbowReduction);
      addEvent(state, {
        type: "rainbowDice", target: attacker.index, roll: roll,
        sdGain: sdGain, reduction: rainbowReduction, shieldAfter: attacker.shield
      });
      addLog(state, playerName(attacker) + " 的彩虹骰子發動：擲出 " + roll + " 點，+" +
        sdGain + " SD" + sdBoostNote(attacker, rainbowSd, sdGain) +
        "（目前 SD " + attacker.shield + "），並獲得 " +
        Math.round(rainbowReduction * 100) + "% 減傷（持續到下一次真正打到本體的敵方攻擊判定）。");
    }
  }

  // 破土迷霧：命中率 -60% 持續二回合，每次攻擊嘗試消耗一回合，落空整次不生效。
  if (attacker.mist > 0) {
    attacker.mist -= 1;
    attackEvent.mistPenalty = 0.6;
    if (rng() < 0.6) {
      attackEvent.missed = true;
      addEvent(state, { type: "mistMiss", target: attacker.index, remaining: attacker.mist });
      addLog(state, playerName(attacker) + " 被破土迷霧籠罩（命中率 -60%），整次攻擊落空" +
        "（迷霧剩餘 " + attacker.mist + " 回合）。");
      tickLuckyStacks(state, attacker, luckyBefore);
      if (endOfAction(state)) beginTurn(state, rng);
      return state;
    }
    addLog(state, playerName(attacker) + " 穿過破土迷霧（命中率 -60%），攻擊照常判定" +
      "（迷霧剩餘 " + attacker.mist + " 回合）。");
  }

  // 煙霧：本次攻擊先判定是否落空；落空整次不生效，也不消耗對方防禦狀態。
  if (attacker.smoke > 0) {
    const penalty = attacker.smoke;
    attacker.smoke = 0;
    attackEvent.smokePenalty = penalty;
    if (rng() < penalty) {
      attackEvent.missed = true;
      addEvent(state, { type: "smokeMiss", target: attacker.index, penalty: penalty });
      addLog(state, playerName(attacker) + " 受煙霧干擾（命中率 -" + Math.round(penalty * 100) +
        "%），整次攻擊落空，技能與傷害都不生效。");
      tickLuckyStacks(state, attacker, luckyBefore);
      if (endOfAction(state)) beginTurn(state, rng);
      return state;
    }
    addLog(state, playerName(attacker) + " 穿過煙霧（命中率 -" + Math.round(penalty * 100) + "%），攻擊照常判定。");
  }

  // 煙霧擂台：雙方命中率 -20%，與煙霧箭、破土迷霧分別判定；
  // 落空整次攻擊不生效（技能、傷害、自身增益都不算），也不消耗對方防禦狀態。
  if (state.arena === "smoke" && rng() < 0.2) {
    attackEvent.missed = true;
    attackEvent.arenaMissed = true;
    addEvent(state, { type: "arenaSmokeMiss", target: attacker.index, penalty: 0.2 });
    addLog(state, "🌫️ 煙霧擂台：" + playerName(attacker) +
      " 受煙霧籠罩（命中率 -20%），整次攻擊落空，技能與傷害都不生效。");
    tickLuckyStacks(state, attacker, luckyBefore);
    if (endOfAction(state)) beginTurn(state, rng);
    return state;
  }

  // 弓箭手唯一被動「命中要害」：10% 傷害 300%、20% 傷害 200%、70% 正常。
  let baseDamage = rawDamage;
  if (attacker.classKey === "archer") {
    const critRoll = rng();
    const critMultiplier = critRoll < 0.10 ? 3 : critRoll < 0.30 ? 2 : 1;
    attackEvent.critMultiplier = critMultiplier;
    if (critMultiplier > 1) {
      baseDamage = rawDamage * critMultiplier;
      attackEvent.baseDamage = baseDamage;
      addEvent(state, { type: "crit", target: defender.index, multiplier: critMultiplier });
      addLog(state, playerName(attacker) + " 命中要害！傷害 " + (critMultiplier * 100) +
        "%（" + rawDamage + " → " + baseDamage + "）。");
    }
  }

  const hadReflect = defender.reflect;
  const reduction = defender.reduction;
  const buffReduction = defender.buffReduction || 0;
  const totalReduction = Math.min(1, reduction + buffReduction);
  let actualDamage = 0;

  // 魔術師帽子戲法與替身（攻擊未落空才走到這裡；落空時狀態保留）：
  // 先判定帽子戲法 30% 點數傷害打到攻擊者自己，沒觸發才判定替身
  // 50% 整次打到替身。兩者觸發時本體防禦狀態（減傷／減傷BUFF）不消耗，
  // 保留到真正打到本體的那次攻擊。
  let hatReflected = false;
  let decoyHit = false;
  if (defender.classKey === "magician" && defender.hatTrick) {
    defender.hatTrick = false;
    if (rng() < 0.30) {
      hatReflected = true;
      attackEvent.hatReflected = true;
      addEvent(state, {
        type: "hatTrick", attacker: attacker.index, defender: defender.index,
        amount: baseDamage
      });
      addLog(state, "🎩 " + playerName(defender) + " 的帽子戲法發動（30% 判定成功）！" +
        playerName(attacker) + " 的點數傷害 " + baseDamage + " 打到自己" +
        "（先扣自身 SD，不吃魔術師的減傷；技能效果照常作用於魔術師）。");
    } else {
      addLog(state, playerName(defender) + " 的帽子戲法未觸發（30% 判定失敗），帽子戲法結束。");
    }
  }
  if (!hatReflected && defender.classKey === "magician" && defender.decoyHp > 0 &&
      rng() < 0.50) {
    decoyHit = true;
    attackEvent.decoyHit = true;
  }

  const immuneReason = hatReflected || decoyHit ? null : immuneReasonFor(defender, rng);

  // 防禦狀態只持續到下一次真正打到本體的敵方攻擊判定。
  if (!hatReflected && !decoyHit) {
    defender.invincible = false;
    defender.invisible = 0;
    defender.reduction = 0;
    defender.buffReduction = 0;
    defender.reflect = false;
  }

  if (immuneReason) {
    addEvent(state, { type: "immune", target: defender.index, reason: immuneReason });
    addLog(state, playerName(defender) + " 發動" + immuneReason + "，免傷成功，整次攻擊不生效。");
    if (attacker.classKey === "archer" && roll === 3) {
      addLog(state, "毒箭被免傷擋下，中毒不生效。");
    }
    if (attacker.classKey === "archer" && (roll === 4 || roll === 5)) {
      addLog(state, "煙霧箭被免傷擋下，煙霧不生效。");
    }
    if (attacker.classKey === "zombieKing" && roll === 6) {
      addLog(state, "破土迷霧被免傷擋下，迷霧不生效。");
    }
    if (attacker.classKey === "gambler" && roll >= 2 && roll <= 5) {
      addLog(state, "出老千被免傷擋下，不生效，也不會被發現。");
    }
    if (attacker.classKey === "magician" && roll >= 4) {
      addLog(state, "帽子戲法／黃金骰子／彩虹骰子是自身技能，照常啟動。");
    }
  } else if (decoyHit) {
    // 整次攻擊打到替身：骰子傷害扣替身 HP，技能效果不作用於本體，
    // 替身歸零後消失，多出來的傷害不會打到本體。
    const decoyBefore = defender.decoyHp;
    defender.decoyHp = Math.max(0, defender.decoyHp - baseDamage);
    addEvent(state, {
      type: "decoyHit", target: defender.index, amount: baseDamage,
      decoyHpAfter: defender.decoyHp, decoyDown: defender.decoyHp <= 0
    });
    addLog(state, "🪄 " + playerName(attacker) + " 打到 " + playerName(defender) +
      " 的替身了（50% 判定）！骰子傷害 " + baseDamage + " 扣替身 HP（替身 " +
      decoyBefore + " → " + defender.decoyHp + "），本體不受傷、技能效果不作用於本體。");
    if (defender.decoyHp <= 0) {
      addLog(state, playerName(defender) + " 的替身 HP 歸零，替身消失" +
        (defender.decoyUsesLeft != null
          ? defender.decoyUsesLeft > 0
            ? "；本關不再召喚，下一關開始才召喚下一個替身（整輪剩餘替身次數 " +
              defender.decoyUsesLeft + " 次），本關之後敵方攻擊全部打本體。"
            : "；替身已用盡，之後關卡不再有替身，敵方攻擊全部打本體。"
          : "；之後敵方攻擊全部打本體。"));
    }
  } else {
    if (hatReflected) {
      actualDamage = baseDamage;
      applyDamage(state, attacker, actualDamage, "帽子戲法傷害");
    } else {
      actualDamage = totalReduction > 0
        ? Math.max(1, Math.round(baseDamage * (1 - totalReduction)))
        : baseDamage;

      if (totalReduction > 0) {
        const parts = [];
        if (reduction > 0) {
          parts.push((defender.classKey === "archer" ? "弓箭護體"
            : defender.classKey === "magician" ? "彩虹減傷" : "冰盾") +
            " " + Math.round(reduction * 100) + "%");
        }
        if (buffReduction > 0) parts.push("減傷BUFF " + fmtBuffNumber(buffReduction * 100) + "%");
        addLog(state, playerName(defender) + " 的" + parts.join("＋") + "，合計減傷 " +
          fmtBuffNumber(totalReduction * 100) + "%，傷害由 " + baseDamage + " 降為 " + actualDamage + "。");
      }

      applyDamage(state, defender, actualDamage, "骰子傷害");
    }

    // 攻擊者已被帽子戲法反傷擊倒時，後續技能不再結算。
    if (!attacker.dead) {

    if (attacker.classKey === "mage" && roll === 6 && !defender.dead) {
      if (defender.classKey === "assassin") {
        addLog(state, playerName(defender) + " 發動天生麗質，免疫火槍與灼燒。");
      } else {
        addLog(state, playerName(attacker) + " 的火槍命中 " + playerName(defender) + "。");
        applyDamage(state, defender, boostedDamage(attacker, 5), "火槍傷害");
        if (!defender.dead) {
          defender.burn = 5;
          defender.burnBy = attacker.index;
          addEvent(state, { type: "burnApplied", target: defender.index });
          addLog(state, playerName(defender) + " 被灼燒，之後每回合受到 1 點傷害，持續 5 回合。");
        }
      }
    }

    if (attacker.classKey === "zombie" && !attacker.revived && roll >= 5 && !defender.dead) {
      const stunTurns = roll === 5 ? 1 : 2;
      defender.stun += stunTurns;
      addEvent(state, { type: "stunApplied", target: defender.index, turns: stunTurns });
      addLog(state, playerName(defender) + " 被棺材重擊眩暈 " + stunTurns + " 回合（目前眩暈 " + defender.stun + " 回合）。");
    }

    if (attacker.classKey === "archer" && roll === 3 && !defender.dead) {
      if (defender.classKey === "assassin") {
        addEvent(state, { type: "venomImmune", target: defender.index });
        addLog(state, playerName(defender) + " 發動天生麗質，免疫毒箭。");
      } else {
        defender.venom = 2;
        defender.venomBy = attacker.index;
        addEvent(state, { type: "venomApplied", target: defender.index });
        addLog(state, playerName(defender) + " 中了毒箭：之後每回合開始受到 2 點毒傷害（無視 SD），持續 2 回合。");
      }
    }

    if (attacker.classKey === "archer" && (roll === 4 || roll === 5) && !defender.dead) {
      const penalty = roll === 4 ? 0.10 : 0.30;
      defender.smoke = Math.max(defender.smoke, penalty);
      addEvent(state, { type: "smokeApplied", target: defender.index, penalty: defender.smoke });
      addLog(state, playerName(defender) + " 被煙霧箭籠罩：下回合攻擊命中率 -" +
        Math.round(defender.smoke * 100) + "%（取較高值，不疊加）。");
    }

    if (attacker.classKey === "zombieKing" && roll === 6 && !defender.dead) {
      defender.mist = 2;
      addEvent(state, { type: "mistApplied", target: defender.index, turns: 2 });
      addLog(state, playerName(defender) + " 被破土迷霧籠罩：接下來二回合攻擊命中率 -60%（每次攻擊 60% 機率整次落空）。");
    }

    // 賭徒出老千：命中後敵方額外直接 -5 HP（無視 SD；刺客天生麗質免疫，
    // 再依點數判定被發現（50%／20%／5%／1%），被發現自身直接 -5 HP。
    // 敵方已被骰子傷害擊倒時不再結算。基礎固定值不吃鑽石擂台／困難強化／
    // 闖關BUFF；無盡傷害卡是自己造成的傷害，照樣乘上累積加成（四捨五入），
    // 被發現的自身 -5 是懲罰、不加成。
    if (attacker.classKey === "gambler" && roll >= 2 && roll <= 5 && !defender.dead) {
      const caughtChance = [0, 0.5, 0.2, 0.05, 0.01, 0][roll - 1];
      const caught = rng() < caughtChance;
      const cheatDamage = endlessCardDamage(attacker, 5);
      addEvent(state, {
        type: "cheat", attacker: attacker.index, defender: defender.index,
        roll: roll, caught: caught, caughtChance: caughtChance,
        amount: cheatDamage,
        defenderImmune: defender.classKey === "assassin"
      });
      if (defender.classKey === "assassin") {
        addLog(state, playerName(attacker) + " 出老千！但 " + playerName(defender) +
          " 發動天生麗質，免疫出老千的 -" + cheatDamage + " HP。");
      } else {
        applyDirectHpDamage(state, defender, cheatDamage, "出老千傷害",
          playerName(attacker) + " 出老千！" + playerName(defender) +
          " 額外 -" + cheatDamage + " HP（無視 SD" +
          (cheatDamage !== 5
            ? "，含無盡傷害卡 +" + fmtBuffNumber(attacker.endlessDmgPct) + "%"
            : "") + "）");
      }
      if (caught) {
        applyDirectHpDamage(state, attacker, 5, "被發現傷害",
          playerName(attacker) + " 出老千被發現了（被發現機率 " +
          Math.round(caughtChance * 100) + "%）！自身 -5 HP");
      } else {
        addLog(state, playerName(attacker) + " 出老千成功，未被發現（被發現機率 " +
          Math.round(caughtChance * 100) + "%）。");
      }
    }

    }

    if (hadReflect && actualDamage > 0) {
      if (attacker.classKey === "assassin") {
        addLog(state, playerName(attacker) + " 發動天生麗質，免疫反甲傷害。");
      } else {
        const reflectDamage = boostedDamage(defender, Math.round(actualDamage * 0.5));
        addLog(state, playerName(defender) + " 的反甲反彈 " + reflectDamage + " 點傷害。");
        applyDamage(state, attacker, reflectDamage, "反甲傷害");
      }
    }
  }

  if (!attacker.dead) {
    applySelfBuff(state, attacker, roll);
  }
  tickLuckyStacks(state, attacker, luckyBefore);

  if (attacker.dead && defender.dead) {
    state.winner = "draw";
    addLog(state, "雙方同時倒下，本局平手！");
    return state;
  }
  if (defender.dead) {
    state.winner = attacker.label;
    addLog(state, attacker.label + " 獲勝！");
    return state;
  }
  if (attacker.dead) {
    state.winner = defender.label;
    addLog(state, defender.label + " 獲勝！");
    return state;
  }

  if (endOfAction(state)) beginTurn(state, rng);
  return state;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { CLASSES, PLAYABLE_CLASSES, luckyChance, applyLuckyRoll, ARENAS, ARENA_KEYS, rollArena, arenaInfo, resolveArenaPoison, resolveArenaLightning, createPlayer, startGame, rollDice, applyDamage, useReroll, poisonDamageForRound, resolvePoison, endOfAction, gainShield, boostedDamage, endlessCardDamage, beginTurn, ADVENTURE_BUFF_TYPES, rollAdventureBuff, applyAdventureBuff, fmtBuffNumber, ENDLESS_CARD_TYPES, ENDLESS_TIER_RANK, rollEndlessCard, applyEndlessCard, endlessEnemyMult, endlessStrengthPct, endlessCarrySnapshot };
}


/* ---------- 網頁介面 ---------- */
if (typeof document !== "undefined") {
  const selected = ["mage", "tank"];
  let mode = "pvp";
  let pvpStyle = "choose";
  const lotterySelections = [null, null];
  const lotteryDrawing = [false, false];
  let computerChoice = "random";
  // PVE 玩家選擇：職業 key 或 "random"（按開始後自動抽）；與 PVP 的 selected 分開，
  // 避免隨機選項污染 PVP 選角。
  let pveChoice = "mage";
  let pveDrawing = false;
  let battleClasses = ["mage", "tank"];
  let adventure = null;
  let adventureDrawing = false;
  // 闖關角色決定方式：choose 自己選角／random 抽獎機；重新闖關時保留，
  // 回到闖關設定可直接重選或切換。
  let adventureStyle = "random";
  let adventureChoice = "mage";
  // 無盡模式：自選／隨機角色整輪固定，HP／SD 與選卡加成跨關保留。
  let endless = null;
  let endlessDrawing = false;
  let endlessStyle = "choose";
  let endlessChoice = "mage";
  let autoDrawToken = 0;
  let autoDrawRunning = false;
  const ADVENTURE_STAGES = [
    { name: "簡單", title: "第一關・簡單" },
    { name: "困難", title: "第二關・困難" },
    { name: "夢魘", title: "第三關・夢魘" }
  ];
  let selectedGuide = "mage";
  let state = null;
  let rolling = false;
  let coinTossing = false;
  let coinRevealed = false;
  let arenaRevealing = false;
  let paused = false;
  let rerollResolve = null;
  let buffChoosing = false;
  let buffResolve = null;
  let battleToken = 0;
  let diceSpin = 0;

  const menuEl = document.querySelector("#menu");
  const adventureEl = document.querySelector("#adventure");
  const endlessEl = document.querySelector("#endless");
  const endlessHudEl = document.querySelector("#endless-hud");
  const endlessCardChoiceEl = document.querySelector("#endless-card-choice");
  const pvpSetupEl = document.querySelector("#pvp-setup");
  const lotteryEl = document.querySelector("#lottery");
  const selectionEl = document.querySelector("#selection");
  const guideEl = document.querySelector("#class-guide");
  const battleEl = document.querySelector("#battle");
  const startBtn = document.querySelector("#start-btn");
  const rollBtn = document.querySelector("#roll-btn");
  const restartBtn = document.querySelector("#restart-btn");
  const reselectBtn = document.querySelector("#reselect-btn");
  const battleMenuBtn = document.querySelector("#battle-menu-btn");
  const diceEl = document.querySelector("#dice");
  const logEl = document.querySelector("#log");
  const winnerEl = document.querySelector("#winner");
  const arenaEl = document.querySelector("#arena");
  const fxLayer = document.querySelector("#fx-layer");
  const skillBanner = document.querySelector("#skill-banner");
  const fxCanvas = document.querySelector("#fx-canvas");
  const cutinEl = document.querySelector("#cutin");
  const impactFlash = document.querySelector("#impact-flash");
  const speedLines = document.querySelector("#speed-lines");
  const gearBtn = document.querySelector("#gear-btn");
  const menuGearBtn = document.querySelector("#menu-gear-btn");
  const settingsOverlay = document.querySelector("#settings-overlay");
  const settingsCloseBtn = document.querySelector("#settings-close-btn");
  const pauseOverlay = document.querySelector("#pause-overlay");
  const resumeBtn = document.querySelector("#resume-btn");
  const logToggleBtn = document.querySelector("#log-toggle-btn");
  const logBox = document.querySelector("#log-box");
  const battleControls = document.querySelector("#battle-controls");
  const rerollPanel = document.querySelector("#reroll-panel");
  const rerollText = document.querySelector("#reroll-text");
  const keepRollBtn = document.querySelector("#keep-roll-btn");
  const rerollBtn = document.querySelector("#reroll-btn");
  const diceCube = document.querySelector("#dice-cube");
  const roundBadge = document.querySelector("#round-badge");
  const roundText = document.querySelector("#round-text");
  const roundPoison = document.querySelector("#round-poison");
  const arenaTag = document.querySelector("#arena-tag");
  const pvpNextBtn = document.querySelector("#pvp-next-btn");
  const lotteryStartBtn = document.querySelector("#lottery-start-btn");
  const pauseTitle = document.querySelector("#pause-title");
  const coinTossEl = document.querySelector("#coin-toss");
  const coinEl = document.querySelector("#coin");
  const coinResultEl = document.querySelector("#coin-result");
  const stageIntroEl = document.querySelector("#stage-intro");
  const stageResultEl = document.querySelector("#stage-result");
  const buffChoiceEl = document.querySelector("#buff-choice");
  let soundOn = true;
  let musicOn = true;
  // 音量滑桿 0～100，預設 80；整體聲音等比例放大 100%（2 倍），
  // 所以預設 80 就是原本音量的 2 倍，拉到 100 是原本的 2.5 倍。
  const SOUND_BOOST = 2;
  let musicVolume = .8;
  let sfxVolume = .8;
  // 戰鬥速度 1／1.5／2／3 倍：sleep 的等待、提示字、投射物等動畫
  // 都除以倍率；CSS 戰鬥動畫用 --battle-time-scale（= 1／倍率）縮放。
  let battleSpeed = 1;
  function scaledMs(ms) { return ms / battleSpeed; }
  let sfxMaster = null;
  let audioCtx = null;
  let musicStarted = false;
  let musicTrackName = "menu";
  let musicTimer = null;
  let musicStep = 0;
  let musicNextTime = 0;
  let musicMaster = null;
  let musicBus = null;
  let musicDelay = null;
  let musicNoiseBuffer = null;
  let canvasParticles = [];
  let canvasRunning = false;
  let ambientTimer = null;

  function rawSleep(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  // sleep 以「遊戲時間」計：每段實際等待乘上戰鬥速度扣抵，
  // 所以暫停選單改了速度、繼續遊戲後，進行中的等待也會跟著變快慢。
  async function sleep(ms) {
    let remaining = ms;
    while (remaining > 0) {
      if (paused) {
        await rawSleep(60);
        continue;
      }
      const step = Math.min(remaining / battleSpeed, 50);
      await rawSleep(step);
      remaining -= step * battleSpeed;
    }
  }

  /* ---------- 華麗特效引擎：Canvas 粒子與音效 ---------- */
  const FX_PALETTES = {
    mage: ["#67e8f9", "#38bdf8", "#8b5cf6", "#fde68a", "#ffffff"],
    fire: ["#fef3c7", "#facc15", "#fb923c", "#ef4444", "#ffffff"],
    tank: ["#fef3c7", "#fbbf24", "#d6d3d1", "#a8a29e", "#ffffff"],
    assassin: ["#fecdd3", "#fb7185", "#e11d48", "#a5b4fc", "#ffffff"],
    zombie: ["#ecfccb", "#a3e635", "#65a30d", "#a16207", "#ffffff"],
    archer: ["#ccfbf1", "#5eead4", "#14b8a6", "#f6cf6b", "#ffffff"],
    gambler: ["#fff7ae", "#f6cf6b", "#ef4444", "#ffffff", "#991b1b"],
    magician: ["#fae8ff", "#f0abfc", "#d946ef", "#f6cf6b", "#ffffff"],
    zombieKing: ["#fef3c7", "#e8b34b", "#a3e635", "#dc2626", "#ffffff"],
    buff: ["#fef9c3", "#fde68a", "#f59e0b", "#bbf7d0", "#ffffff"],
    immune: ["#e0f2fe", "#7dd3fc", "#38bdf8", "#ffffff"],
    lightning: ["#ffffff", "#fef08a", "#fde047", "#f59e0b", "#bae6fd"],
    diamond: ["#ffffff", "#ecfeff", "#a5f3fc", "#fbcfe8", "#67e8f9"]
  };

  // 音效與音樂共用同一個 AudioContext，但開關分開：
  // ensureAudioContext 不看音效開關（音樂用），ensureAudio 只給音效用。
  function ensureAudioContext() {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (!sfxMaster) {
        // 音效全部先進這條主增益，音效音量滑桿調的就是它。
        // 放大 2 倍後最響的音效峰值可能破音，後面加一道只擋極端峰值的限制器。
        const sfxLimiter = audioCtx.createDynamicsCompressor();
        sfxLimiter.threshold.value = -3;
        sfxLimiter.knee.value = 3;
        sfxLimiter.ratio.value = 20;
        sfxLimiter.attack.value = .002;
        sfxLimiter.release.value = .18;
        sfxLimiter.connect(audioCtx.destination);
        sfxMaster = audioCtx.createGain();
        sfxMaster.gain.value = sfxVolume / .8 * SOUND_BOOST;
        sfxMaster.connect(sfxLimiter);
      }
      if (audioCtx.state === "suspended") {
        const resumed = audioCtx.resume();
        if (resumed && resumed.catch) resumed.catch(function () {});
      }
      return audioCtx;
    } catch (error) {
      return null;
    }
  }

  function ensureAudio() {
    if (!soundOn) return null;
    return ensureAudioContext();
  }

  function playTone(freq, duration, type, volume, slideTo, delay) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const start = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), start + duration);
    gain.gain.setValueAtTime(volume || .08, start);
    gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
    osc.connect(gain).connect(sfxMaster || ctx.destination);
    osc.start(start);
    osc.stop(start + duration + .02);
  }

  function playNoise(duration, filterFreq, volume, delay) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const start = ctx.currentTime + (delay || 0);
    const buffer = ctx.createBuffer(1, Math.max(1, ctx.sampleRate * duration), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = filterFreq || 900;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume || .12, start);
    gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
    source.connect(filter).connect(gain).connect(sfxMaster || ctx.destination);
    source.start(start);
  }

  function playSound(name) {
    if (!soundOn) return;
    if (name === "dice") playTone(520 + Math.random() * 380, .055, "square", .025);
    if (name === "whoosh") playNoise(.28, 1800, .07);
    if (name === "hit") { playNoise(.18, 650, .16); playTone(120, .22, "sine", .14, 45); }
    if (name === "bigHit") { playNoise(.42, 520, .22); playTone(92, .5, "sine", .2, 34); }
    if (name === "fire") { playNoise(.5, 1100, .13); playTone(220, .42, "sawtooth", .045, 70); }
    if (name === "slash") { playNoise(.16, 3400, .1); playTone(1250, .14, "sawtooth", .035, 260); }
    if (name === "coffin") { playTone(76, .55, "sine", .24, 30); playNoise(.45, 420, .2); }
    if (name === "shield") { playTone(880, .22, "sine", .07, 1320); playTone(1320, .28, "sine", .05, 1760, .07); }
    if (name === "immune") { playTone(1046, .16, "sine", .06); playTone(1568, .22, "sine", .05, null, .08); }
    if (name === "ultimate") {
      playTone(196, .55, "sawtooth", .055, 784);
      playTone(392, .55, "triangle", .07, 1175, .08);
      playNoise(.55, 2400, .055);
    }
    if (name === "bow") { playTone(740, .16, "triangle", .07, 180); playNoise(.1, 4200, .045); }
    if (name === "arrowHit") { playNoise(.09, 2600, .09); playTone(320, .1, "triangle", .06, 140); }
    if (name === "crit") { playTone(880, .18, "triangle", .1, 1760); playTone(1318, .3, "triangle", .1, 2637, .07); playNoise(.22, 4200, .1); }
    if (name === "card") { playNoise(.14, 3600, .08); playTone(980, .12, "triangle", .05, 420); }
    if (name === "chip") { playTone(2093, .14, "triangle", .07, 2637); playTone(2637, .18, "triangle", .06, 3136, .08); playNoise(.08, 5200, .04); }
    if (name === "magic") { playTone(1046, .16, "triangle", .07, 1568); playTone(1568, .18, "triangle", .06, 2093, .09); playTone(2093, .22, "triangle", .05, 2637, .18); }
    if (name === "caught") { playTone(880, .16, "square", .06); playTone(880, .16, "square", .06, null, .2); playNoise(.3, 900, .1, .05); }
    if (name === "smoke") { playNoise(.55, 700, .09); playTone(320, .4, "sine", .04, 140); }
    if (name === "venom") { playTone(494, .3, "sawtooth", .04, 247); playNoise(.35, 900, .06); }
    if (name === "poison") { playNoise(.7, 520, .13); playTone(196, .65, "sawtooth", .05, 65); }
    if (name === "poisonTick") playTone(150 + Math.random() * 40, .09, "sine", .055, 72);
    if (name === "thunder") { playNoise(.5, 2600, .16); playTone(1400, .18, "sawtooth", .05, 180); playNoise(.7, 420, .14, .06); playTone(72, .6, "sine", .18, 36, .05); }
    if (name === "coin") { playTone(1568, .16, "triangle", .07, 2093); playTone(2093, .2, "triangle", .06, 2637, .12); playTone(2637, .24, "triangle", .05, 3136, .26); }
    if (name === "coinLand") { playTone(2093, .3, "triangle", .09, 1568); playTone(3136, .34, "sine", .06, null, .05); playNoise(.12, 5200, .05); }
    if (name === "victory") [523, 659, 784, 1046].forEach(function (freq, i) {
      playTone(freq, .34, "triangle", .09, null, i * .13);
    });
  }

  /* ---------- 背景音樂：Web Audio 程式生成，不用音樂檔 ----------
     三首循環曲共用一個排程器（每小節 8 個八分音符、共 4 小節）：
     主選單是沉穩的賭桌爵士、戰鬥是快節奏驅動、殭屍王是低沉的 Boss 曲。
     瀏覽器不准自動播放，所以等玩家第一次點畫面（或按鍵）才啟動。 */
  const MUSIC_TRACKS = {
    menu: {
      bpm: 82, echo: .37,
      chords: [[62, 65, 69, 72], [58, 62, 65, 69], [58, 62, 65, 67], [57, 61, 64, 67]],
      bassRoots: [38, 34, 43, 45],
      melody: [
        74, 0, 72, 0, 69, 0, 65, 0,
        70, 0, 69, 0, 65, 0, 62, 0,
        67, 0, 70, 0, 74, 0, 72, 70,
        73, 0, 76, 0, 73, 0, 69, 0
      ]
    },
    battle: {
      bpm: 138, echo: .22,
      chords: [[62, 65, 69], [58, 62, 65], [57, 60, 65], [57, 61, 64]],
      bassRoots: [38, 34, 41, 45],
      melody: [
        74, 0, 74, 0, 77, 0, 74, 0,
        70, 0, 74, 0, 77, 0, 74, 0,
        81, 0, 77, 0, 72, 0, 74, 0,
        76, 0, 73, 0, 69, 0, 73, 0
      ]
    },
    boss: {
      bpm: 104, echo: .43,
      chords: [[50, 53, 57, 62], [51, 55, 58, 63], [50, 53, 57, 62], [49, 55, 61, 64]],
      bassRoots: [38, 39, 38, 45],
      melody: [
        74, 0, 0, 0, 73, 0, 0, 0,
        75, 0, 0, 74, 0, 0, 0, 0,
        74, 0, 0, 70, 0, 0, 69, 0,
        73, 0, 0, 0, 76, 0, 0, 0
      ]
    }
  };

  function midiFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function musicTargetVolume() {
    return (!musicOn ? 0 : paused ? .16 : .5) * (musicVolume / .8) * SOUND_BOOST;
  }

  function applyMusicVolume(seconds) {
    if (!musicMaster || !audioCtx) return;
    musicMaster.gain.setTargetAtTime(
      musicTargetVolume(), audioCtx.currentTime, Math.max(.03, (seconds || .6) / 3));
  }

  function musicNote(time, midi, duration, options) {
    const opts = options || {};
    const bus = musicBus;
    if (!bus) return;
    const gain = audioCtx.createGain();
    const attack = opts.attack || .01;
    gain.gain.setValueAtTime(.0001, time);
    gain.gain.exponentialRampToValueAtTime(opts.volume || .05, time + attack);
    gain.gain.exponentialRampToValueAtTime(.0001, time + Math.max(duration, attack + .02));
    let head = gain;
    if (opts.filterFreq) {
      const filter = audioCtx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = opts.filterFreq;
      filter.Q.value = .6;
      gain.connect(filter);
      head = filter;
    }
    head.connect(bus);
    if (opts.echo && musicDelay) {
      const send = audioCtx.createGain();
      send.gain.value = opts.echo;
      head.connect(send);
      send.connect(musicDelay);
    }
    const detunes = opts.detune ? [-opts.detune, opts.detune] : [0];
    detunes.forEach(function (cents) {
      const osc = audioCtx.createOscillator();
      osc.type = opts.type || "triangle";
      osc.frequency.value = midiFreq(midi);
      osc.detune.value = cents;
      osc.connect(gain);
      osc.start(time);
      osc.stop(time + duration + .05);
    });
  }

  function musicNoiseHit(time, duration, filterType, filterFreq, volume) {
    const bus = musicBus;
    if (!bus || !musicNoiseBuffer) return;
    const source = audioCtx.createBufferSource();
    source.buffer = musicNoiseBuffer;
    source.loop = true;
    const filter = audioCtx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = filterFreq;
    filter.Q.value = .8;
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(.0001, time + duration);
    source.connect(filter).connect(gain).connect(bus);
    source.start(time, Math.random() * .5);
    source.stop(time + duration + .02);
  }

  function musicKick(time, volume, baseFreq) {
    const bus = musicBus;
    if (!bus) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(baseFreq || 120, time);
    osc.frequency.exponentialRampToValueAtTime(38, time + .22);
    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(.0001, time + .26);
    osc.connect(gain).connect(bus);
    osc.start(time);
    osc.stop(time + .3);
  }

  function musicTom(time, midi, volume) {
    const bus = musicBus;
    if (!bus) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const freq = midiFreq(midi);
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, time);
    osc.frequency.exponentialRampToValueAtTime(freq * .58, time + .32);
    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(.0001, time + .36);
    osc.connect(gain).connect(bus);
    osc.start(time);
    osc.stop(time + .4);
  }

  function musicBell(time, midi, volume) {
    const bus = musicBus;
    if (!bus) return;
    [[1, 1, 1.9], [2.02, .45, 1.25], [2.74, .22, .8], [3.76, .1, .45]].forEach(function (partial) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = midiFreq(midi) * partial[0];
      gain.gain.setValueAtTime(volume * partial[1], time);
      gain.gain.exponentialRampToValueAtTime(.0001, time + partial[2]);
      osc.connect(gain).connect(bus);
      if (musicDelay) {
        const send = audioCtx.createGain();
        send.gain.value = .3;
        gain.connect(send);
        send.connect(musicDelay);
      }
      osc.start(time);
      osc.stop(time + partial[2] + .05);
    });
  }

  function musicBass(time, midi, duration, volume) {
    musicNote(time, midi, duration,
      { type: "triangle", volume: volume, filterFreq: 520, attack: .008 });
    musicNote(time, midi, duration,
      { type: "sine", volume: volume * .85, attack: .008 });
  }

  function scheduleMusicStep(step, time) {
    const track = MUSIC_TRACKS[musicTrackName];
    const stepDur = 60 / track.bpm / 2;
    const bar = Math.floor(step / 8);
    const beat = step % 8;
    const chord = track.chords[bar];
    const root = track.bassRoots[bar];
    const melodyNote = track.melody[step];

    if (musicTrackName === "menu") {
      if (beat === 0) {
        chord.forEach(function (note) {
          musicNote(time, note, stepDur * 8.4,
            { type: "triangle", volume: .02, attack: .5, detune: 5, filterFreq: 1600 });
        });
      }
      if (beat === 3 || beat === 6) {
        chord.forEach(function (note) {
          musicNote(time, note + 12, stepDur * 1.5,
            { type: "triangle", volume: beat === 3 ? .013 : .009, attack: .006, echo: .18 });
        });
      }
      if (beat === 0) musicBass(time, root, stepDur * 2.6, .13);
      if (beat === 3) musicBass(time, root + 7, stepDur * 1.8, .1);
      if (beat === 6) musicBass(time, root + 12, stepDur * 1.4, .07);
      if (beat === 0 || beat === 4) musicKick(time, .15, 105);
      if (beat === 2 || beat === 6) musicNoiseHit(time, .2, "bandpass", 5200, .032);
      musicNoiseHit(time, .045, "highpass", 8200, beat % 2 ? .02 : .011);
      if (melodyNote) {
        musicNote(time, melodyNote, stepDur * 2.1,
          { type: "triangle", volume: .072, attack: .008, echo: .32 });
        musicNote(time, melodyNote + 12, stepDur * 1.4,
          { type: "sine", volume: .016, attack: .008, echo: .25 });
      }
    } else if (musicTrackName === "battle") {
      if (beat === 0) {
        chord.forEach(function (note) {
          musicNote(time, note, stepDur * 8.2,
            { type: "sawtooth", volume: .011, attack: .12, detune: 6, filterFreq: 950 });
        });
      }
      const arpPattern = [0, 1, 2, 1, 0, 1, 2, 1];
      musicNote(time, chord[arpPattern[beat]] + 12, stepDur * .95,
        { type: "square", volume: .02, attack: .005, filterFreq: 2600, echo: .14 });
      const bassPattern = [0, 0, 12, 0, 0, 0, 12, 7];
      musicBass(time, root + bassPattern[beat], stepDur * .92, .115);
      if (beat % 2 === 0) musicKick(time, .27, 128);
      if (beat === 2 || beat === 6) musicNoiseHit(time, .16, "bandpass", 1900, .1);
      musicNoiseHit(time, beat === 7 && bar === 3 ? .22 : .04,
        "highpass", 8600, beat % 2 ? .034 : .016);
      if (melodyNote) {
        musicNote(time, melodyNote, stepDur * 1.7,
          { type: "sawtooth", volume: .042, attack: .01, filterFreq: 2300, echo: .28 });
      }
    } else {
      if (beat === 0) {
        chord.forEach(function (note) {
          musicNote(time, note, stepDur * 8.6,
            { type: "sawtooth", volume: .026, attack: .55, detune: 7, filterFreq: 720 });
        });
        musicBell(time, root + 24, .085);
      }
      if (beat === 0) musicBass(time, root, stepDur * 3.2, .15);
      if (beat === 3) musicBass(time, root, stepDur * 1.8, .12);
      if (beat === 6) musicBass(time, root + 1, stepDur * 1.8, .1);
      if (beat === 0 || beat === 3 || beat === 6) musicKick(time, .33, 92);
      if (beat === 4 && bar < 3) musicNoiseHit(time, .24, "bandpass", 1500, .11);
      if (bar === 3 && beat >= 4) musicTom(time, 50 - (beat - 4) * 3, .17);
      if (beat % 2 === 0) musicNoiseHit(time, .05, "highpass", 7800, .013);
      if (melodyNote) {
        musicBell(time, melodyNote, .055);
        musicNote(time, melodyNote, stepDur * 2.4,
          { type: "sawtooth", volume: .026, attack: .03, filterFreq: 1500, echo: .3 });
      }
    }
  }

  function musicSchedulerTick() {
    if (!audioCtx || !musicOn) return;
    // 分頁切到背景時計時器會被節流，回到前景先跳過錯過的拍子，避免一口氣補播。
    if (musicNextTime < audioCtx.currentTime - .05) {
      musicNextTime = audioCtx.currentTime + .06;
    }
    while (musicNextTime < audioCtx.currentTime + .14) {
      scheduleMusicStep(musicStep, musicNextTime);
      musicNextTime += 60 / MUSIC_TRACKS[musicTrackName].bpm / 2;
      musicStep = (musicStep + 1) % 32;
    }
  }

  function startMusicScheduler() {
    if (musicTimer || !audioCtx) return;
    if (musicNextTime < audioCtx.currentTime + .03) {
      musicNextTime = audioCtx.currentTime + .06;
    }
    musicTimer = setInterval(musicSchedulerTick, 25);
    musicSchedulerTick();
  }

  function stopMusicScheduler() {
    if (musicTimer) clearInterval(musicTimer);
    musicTimer = null;
  }

  function createMusicGraph() {
    const compressor = audioCtx.createDynamicsCompressor();
    // 音樂放大 2 倍（+6dB）後門檻同步 +6dB，壓縮程度不變，音量才真的等比例變大。
    compressor.threshold.value = -12;
    compressor.knee.value = 18;
    compressor.ratio.value = 4;
    compressor.attack.value = .01;
    compressor.release.value = .24;
    compressor.connect(audioCtx.destination);

    musicMaster = audioCtx.createGain();
    musicMaster.gain.value = 0;
    musicMaster.connect(compressor);

    musicDelay = audioCtx.createDelay(1);
    musicDelay.delayTime.value = MUSIC_TRACKS[musicTrackName].echo;
    const delayFilter = audioCtx.createBiquadFilter();
    delayFilter.type = "lowpass";
    delayFilter.frequency.value = 1800;
    const feedback = audioCtx.createGain();
    feedback.gain.value = .32;
    const delayOut = audioCtx.createGain();
    delayOut.gain.value = .5;
    musicDelay.connect(delayFilter);
    delayFilter.connect(feedback);
    feedback.connect(musicDelay);
    delayFilter.connect(delayOut);
    delayOut.connect(musicMaster);

    musicNoiseBuffer = audioCtx.createBuffer(1, audioCtx.sampleRate, audioCtx.sampleRate);
    const data = musicNoiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }

  function startMusic() {
    if (!musicOn) return;
    const ctx = ensureAudioContext();
    if (!ctx) return;
    if (musicStarted && musicTimer && musicBus) return;
    if (!musicStarted) {
      createMusicGraph();
      musicStarted = true;
      musicStep = 0;
      musicNextTime = ctx.currentTime + .08;
    }
    if (!musicBus) {
      musicBus = ctx.createGain();
      musicBus.gain.value = 1;
      musicBus.connect(musicMaster);
    }
    if (musicDelay) {
      musicDelay.delayTime.setTargetAtTime(
        MUSIC_TRACKS[musicTrackName].echo, ctx.currentTime, .1);
    }
    applyMusicVolume(.9);
    if (!document.hidden) startMusicScheduler();
  }

  function stopMusic() {
    stopMusicScheduler();
    applyMusicVolume(.45);
    if (musicBus && audioCtx) {
      const oldBus = musicBus;
      musicBus = null;
      oldBus.gain.setTargetAtTime(0, audioCtx.currentTime, .12);
      setTimeout(function () { oldBus.disconnect(); }, 900);
    }
  }

  // 切歌用兩條 bus 交叉淡入淡出，已經排程的音符留在舊 bus 上淡出。
  function setMusicTrack(name) {
    if (name === musicTrackName) return;
    musicTrackName = name;
    if (!musicStarted || !musicOn || !audioCtx) return;
    if (musicDelay) {
      musicDelay.delayTime.setTargetAtTime(
        MUSIC_TRACKS[name].echo, audioCtx.currentTime, .15);
    }
    const oldBus = musicBus;
    musicBus = audioCtx.createGain();
    musicBus.gain.value = 0;
    musicBus.connect(musicMaster);
    musicBus.gain.setTargetAtTime(1, audioCtx.currentTime, .2);
    if (oldBus) {
      oldBus.gain.setTargetAtTime(0, audioCtx.currentTime, .2);
      setTimeout(function () { oldBus.disconnect(); }, 1300);
    }
    musicStep = 0;
    if (!document.hidden) startMusicScheduler();
  }

  document.addEventListener("pointerdown", startMusic);
  document.addEventListener("keydown", startMusic);
  document.addEventListener("visibilitychange", function () {
    if (!musicStarted || !audioCtx) return;
    if (document.hidden) {
      stopMusicScheduler();
      if (musicMaster) {
        musicMaster.gain.setTargetAtTime(0, audioCtx.currentTime, .08);
      }
    } else if (musicOn) {
      musicNextTime = audioCtx.currentTime + .08;
      applyMusicVolume(.7);
      startMusicScheduler();
    }
  });

  function resizeFxCanvas() {
    if (!fxCanvas || !arenaEl) return;
    const rect = arenaEl.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    fxCanvas.width = Math.max(1, Math.round(rect.width * dpr));
    fxCanvas.height = Math.max(1, Math.round(rect.height * dpr));
    fxCanvas.style.width = rect.width + "px";
    fxCanvas.style.height = rect.height + "px";
    const ctx = fxCanvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawParticle(ctx, p) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = p.glow || 10;
    if (p.shape === "star") {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const radius = i % 2 === 0 ? p.size : p.size * .45;
        const angle = i * Math.PI / 5 - Math.PI / 2;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
    } else if (p.shape === "rect") {
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function runCanvasParticles() {
    if (canvasRunning) return;
    canvasRunning = true;
    let last = performance.now();
    function frame(now) {
      if (paused) {
        last = now;
        requestAnimationFrame(frame);
        return;
      }
      const dt = Math.min(34, now - last) / 16.7 * battleSpeed;
      last = now;
      const ctx = fxCanvas.getContext("2d");
      const rect = arenaEl.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);
      canvasParticles = canvasParticles.filter(function (p) { return p.life > 0; });
      canvasParticles.forEach(function (p) {
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += (p.gravity || 0) * dt;
        p.vx *= Math.pow(p.drag || .985, dt);
        p.vy *= Math.pow(p.drag || .985, dt);
        p.rotation += (p.spin || 0) * dt;
        drawParticle(ctx, p);
      });
      if (canvasParticles.length > 0 || !battleEl.hidden) {
        requestAnimationFrame(frame);
      } else {
        canvasRunning = false;
        ctx.clearRect(0, 0, rect.width, rect.height);
      }
    }
    requestAnimationFrame(frame);
  }

  function spawnCanvasParticles(x, y, palette, count, options) {
    const opts = options || {};
    resizeFxCanvas();
    for (let i = 0; i < count; i++) {
      const angle = opts.angle !== undefined
        ? opts.angle + (Math.random() - .5) * (opts.spread || 1.2)
        : Math.random() * Math.PI * 2;
      const speed = (opts.speed || 4.2) * (.35 + Math.random());
      canvasParticles.push({
        x: x + (Math.random() - .5) * (opts.jitter || 8),
        y: y + (Math.random() - .5) * (opts.jitter || 8),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed + (opts.upward || 0),
        gravity: opts.gravity !== undefined ? opts.gravity : .12,
        drag: opts.drag || .982,
        size: (opts.size || 4.5) * (.55 + Math.random()),
        color: palette[Math.floor(Math.random() * palette.length)],
        shape: opts.shape || (Math.random() < .28 ? "star" : "circle"),
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - .5) * .24,
        glow: opts.glow || 13,
        life: (opts.life || 46) * (.6 + Math.random() * .75),
        maxLife: opts.life || 46
      });
    }
    if (canvasParticles.length > 900) canvasParticles.splice(0, canvasParticles.length - 900);
    runCanvasParticles();
  }

  function startAmbientParticles() {
    if (ambientTimer) return;
    ambientTimer = setInterval(function () {
      if (paused || battleEl.hidden || !arenaEl.clientWidth) return;
      const rect = arenaEl.getBoundingClientRect();
      const arenaKey = state && state.arena;
      const palette = arenaKey === "poison" ? ["#d9f99d", "#a3e635", "#65a30d", "#ecfccb"]
        : arenaKey === "lightning" ? ["#fef08a", "#fde047", "#bae6fd", "#ffffff"]
        : arenaKey === "smoke" ? ["#e2e8f0", "#cbd5e1", "#94a3b8", "#f1f5f9"]
        : arenaKey === "diamond" ? FX_PALETTES.diamond
        : ["#ffffff", "#fef9c3", "#bae6fd", "#bbf7d0"];
      spawnCanvasParticles(
        Math.random() * rect.width,
        rect.height * (.55 + Math.random() * .4),
        palette,
        2,
        { speed: .45, upward: -1.15, gravity: -.012, size: 2.6, life: 86, jitter: 22, glow: 9 }
      );
    }, 420);
  }

  function canvasBurstAt(targetIndex, palette, count, power) {
    const center = centerOf(fighterEl(targetIndex));
    spawnCanvasParticles(center.x, center.y, palette, count || 42, {
      speed: power || 5.4,
      size: 5,
      life: 54,
      gravity: .14
    });
  }

  function confettiRain() {
    const rect = arenaEl.getBoundingClientRect();
    const palette = ["#f43f5e", "#f59e0b", "#facc15", "#22c55e", "#38bdf8", "#8b5cf6", "#ffffff"];
    for (let i = 0; i < 7; i++) {
      setTimeout(function () {
        spawnCanvasParticles(
          rect.width * (.12 + Math.random() * .76),
          -8,
          palette,
          34,
          { angle: Math.PI / 2, spread: .75, speed: 2.4, gravity: .075, drag: .995, size: 6, life: 118, shape: "rect", jitter: 70 }
        );
      }, scaledMs(i * 150));
    }
  }

  function characterSVG(classKey, uid) {
    if (classKey === "mage") {
      return '<svg viewBox="0 0 180 180" role="img" aria-label="法師">' +
        '<defs><linearGradient id="' + uid + '-robe" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b5cf6"/><stop offset="1" stop-color="#2563eb"/></linearGradient>' +
        '<radialGradient id="' + uid + '-orb"><stop offset="0" stop-color="#fff7ae"/><stop offset=".55" stop-color="#38bdf8"/><stop offset="1" stop-color="#2563eb"/></radialGradient></defs>' +
        '<path d="M132 42 L146 158" stroke="#7c4a21" stroke-width="8" stroke-linecap="round"/>' +
        '<circle cx="130" cy="34" r="17" fill="url(#' + uid + '-orb)" stroke="#dbeafe" stroke-width="3"/>' +
        '<path d="M130 6 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4z" fill="#fde68a"/>' +
        '<path d="M88 66 L50 158 Q90 172 128 158 L106 72 Q90 60 88 66Z" fill="url(#' + uid + '-robe)"/>' +
        '<path d="M62 132 Q90 144 116 132 L120 150 Q90 162 58 150Z" fill="#1e3a8a" opacity=".55"/>' +
        '<path d="M104 92 Q126 84 134 66" fill="none" stroke="#6d28d9" stroke-width="17" stroke-linecap="round"/>' +
        '<circle cx="90" cy="58" r="25" fill="#f2c29b"/>' +
        '<path d="M72 72 Q90 112 108 72 Q104 96 90 104 Q76 96 72 72Z" fill="#e5e7eb"/>' +
        '<circle cx="81" cy="57" r="3.5" fill="#1f2937"/><circle cx="99" cy="57" r="3.5" fill="#1f2937"/>' +
        '<path d="M52 48 L94 4 L116 48 Q84 36 52 48Z" fill="#4c1d95"/>' +
        '<ellipse cx="86" cy="49" rx="42" ry="10" fill="#6d28d9"/>' +
        '<path d="M82 24 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="#fde68a"/>' +
        '<rect x="70" y="112" width="40" height="9" rx="4" fill="#f59e0b"/></svg>';
    }
    if (classKey === "tank") {
      return '<svg viewBox="0 0 180 180" role="img" aria-label="坦克">' +
        '<defs><linearGradient id="' + uid + '-armor" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e5e7eb"/><stop offset=".55" stop-color="#94a3b8"/><stop offset="1" stop-color="#475569"/></linearGradient>' +
        '<linearGradient id="' + uid + '-shield" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbbf24"/><stop offset="1" stop-color="#b45309"/></linearGradient></defs>' +
        '<path d="M42 82 L24 150" stroke="#cbd5e1" stroke-width="9" stroke-linecap="round"/>' +
        '<path d="M18 142 L34 162 L28 132Z" fill="#e2e8f0"/>' +
        '<path d="M58 78 Q90 62 118 78 L126 152 Q90 164 52 152Z" fill="url(#' + uid + '-armor)"/>' +
        '<path d="M62 104 H118 M90 78 V152" stroke="#64748b" stroke-width="5"/>' +
        '<circle cx="90" cy="56" r="27" fill="#d6a679"/>' +
        '<path d="M60 54 Q64 22 90 20 Q118 22 121 54 L108 48 Q90 40 72 48Z" fill="url(#' + uid + '-armor)"/>' +
        '<path d="M90 20 Q104 2 124 8 Q108 18 100 30Z" fill="#dc2626"/>' +
        '<rect x="70" y="52" width="40" height="8" rx="4" fill="#334155"/>' +
        '<path d="M112 66 Q150 76 148 112 Q146 146 116 160 Q96 142 98 104 Q100 78 112 66Z" fill="url(#' + uid + '-shield)" stroke="#92400e" stroke-width="5"/>' +
        '<path d="M123 84 L132 112 L123 140 L114 112Z" fill="#fff7ed" opacity=".9"/>' +
        '<rect x="66" y="124" width="48" height="10" rx="5" fill="#92400e"/></svg>';
    }
    if (classKey === "assassin") {
      return '<svg viewBox="0 0 180 180" role="img" aria-label="刺客">' +
        '<defs><linearGradient id="' + uid + '-cloak" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#334155"/><stop offset="1" stop-color="#020617"/></linearGradient></defs>' +
        '<path d="M118 96 L158 66" stroke="#e2e8f0" stroke-width="8" stroke-linecap="round"/>' +
        '<path d="M150 58 L170 48 L158 72Z" fill="#f8fafc"/>' +
        '<path d="M88 62 L42 160 Q74 146 90 160 Q108 146 134 160 L108 68 Q90 54 88 62Z" fill="url(#' + uid + '-cloak)"/>' +
        '<path d="M58 92 Q90 112 122 92 L116 116 Q90 130 64 116Z" fill="#7f1d1d"/>' +
        '<path d="M104 94 Q128 88 142 74" fill="none" stroke="#1e293b" stroke-width="16" stroke-linecap="round"/>' +
        '<circle cx="90" cy="56" r="27" fill="#111827"/>' +
        '<path d="M58 58 Q66 18 94 16 Q124 22 122 60 Q104 42 90 44 Q72 42 58 58Z" fill="#1f2937"/>' +
        '<path d="M66 62 Q90 76 114 62 L108 86 Q90 94 72 86Z" fill="#374151"/>' +
        '<circle cx="79" cy="58" r="4" fill="#f43f5e"/><circle cx="101" cy="58" r="4" fill="#f43f5e"/>' +
        '<path d="M76 126 L104 126" stroke="#f43f5e" stroke-width="6" stroke-linecap="round"/></svg>';
    }
    if (classKey === "archer") {
      return '<svg viewBox="0 0 180 180" role="img" aria-label="弓箭手">' +
        '<defs><linearGradient id="' + uid + '-cloak" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#14b8a6"/><stop offset="1" stop-color="#134e4a"/></linearGradient></defs>' +
        '<g transform="rotate(14 46 104)"><rect x="34" y="76" width="24" height="62" rx="7" fill="#92400e" stroke="#5b3a1e" stroke-width="4"/>' +
        '<path d="M40 76 L38 44 M48 76 L48 40 M56 76 L58 46" stroke="#d6b48c" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M38 44 l-8 -10 12 2z M48 40 l-4 -13 11 6z M58 46 l3 -13 8 9z" fill="#2dd4bf"/></g>' +
        '<path d="M88 62 L44 160 Q76 148 92 160 Q108 148 132 160 L110 68 Q92 54 88 62Z" fill="url(#' + uid + '-cloak)"/>' +
        '<path d="M60 96 Q92 114 124 96 L118 120 Q92 134 66 120Z" fill="#0f766e"/>' +
        '<rect x="68" y="126" width="48" height="10" rx="5" fill="#92400e"/>' +
        '<rect x="86" y="124" width="14" height="14" rx="3" fill="#f6cf6b"/>' +
        '<path d="M102 92 Q122 92 134 90" fill="none" stroke="#0f766e" stroke-width="15" stroke-linecap="round"/>' +
        '<path d="M76 96 Q92 92 106 90" fill="none" stroke="#115e59" stroke-width="15" stroke-linecap="round"/>' +
        '<circle cx="90" cy="56" r="26" fill="#f2c29b"/>' +
        '<path d="M58 60 Q62 16 94 14 Q126 18 124 62 Q106 40 90 42 Q70 40 58 60Z" fill="#0f766e"/>' +
        '<path d="M104 22 Q122 6 138 12 Q124 22 114 34Z" fill="#f6cf6b"/>' +
        '<path d="M68 74 Q90 88 112 74 L106 94 Q90 102 74 94Z" fill="#134e4a"/>' +
        '<circle cx="80" cy="57" r="3.5" fill="#1f2937"/><circle cx="100" cy="57" r="3.5" fill="#1f2937"/>' +
        '<path d="M73 48 L86 52 M107 48 L94 52" stroke="#134e4a" stroke-width="3.5" stroke-linecap="round"/>' +
        '<path d="M138 24 Q172 90 138 156" fill="none" stroke="#7c4a21" stroke-width="8" stroke-linecap="round"/>' +
        '<path d="M138 24 L106 90 L138 156" fill="none" stroke="#e7e5e4" stroke-width="2.5"/>' +
        '<path d="M106 90 L158 90" stroke="#d6b48c" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M152 80 L170 90 L152 100Z" fill="#e8ecff"/>' +
        '<path d="M106 90 l-14 -9 4 9 -4 9z" fill="#2dd4bf"/>' +
        '<circle cx="136" cy="90" r="8" fill="#f2c29b"/><circle cx="106" cy="90" r="7" fill="#f2c29b"/></svg>';
    }
    if (classKey === "gambler") {
      return '<svg viewBox="0 0 180 180" role="img" aria-label="賭徒">' +
        '<defs><linearGradient id="' + uid + '-suit" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b2f3a"/><stop offset=".55" stop-color="#14161f"/><stop offset="1" stop-color="#05060a"/></linearGradient>' +
        '<linearGradient id="' + uid + '-hat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3f4d"/><stop offset="1" stop-color="#0b0c12"/></linearGradient></defs>' +
        '<g transform="rotate(18 140 96)"><rect x="124" y="62" width="34" height="50" rx="5" fill="#ffffff" stroke="#b45309" stroke-width="3"/>' +
        '<text x="141" y="96" text-anchor="middle" font-size="26" fill="#111827">\u2660</text></g>' +
        '<g transform="rotate(2 140 96)"><rect x="124" y="58" width="34" height="50" rx="5" fill="#fffbeb" stroke="#b45309" stroke-width="3"/>' +
        '<text x="141" y="92" text-anchor="middle" font-size="26" fill="#dc2626">\u2665</text></g>' +
        '<g transform="rotate(-14 140 96)"><rect x="124" y="62" width="34" height="50" rx="5" fill="#ffffff" stroke="#b45309" stroke-width="3"/>' +
        '<text x="141" y="96" text-anchor="middle" font-size="26" fill="#dc2626">\u2666</text></g>' +
        '<path d="M58 80 Q90 64 120 80 L130 160 Q90 172 50 160Z" fill="url(#' + uid + '-suit)"/>' +
        '<path d="M74 74 L90 118 L106 74 L98 70 L90 84 L82 70Z" fill="#f8fafc"/>' +
        '<path d="M86 82 H94 L92 96 L96 124 L90 134 L84 124 L88 96Z" fill="#dc2626"/>' +
        '<path d="M58 80 L84 72 L90 96 L66 116Z M120 80 L96 72 L90 96 L114 116Z" fill="#1f2330"/>' +
        '<path d="M104 108 l14 -5 -2 12z" fill="#f6cf6b"/>' +
        '<rect x="64" y="140" width="52" height="10" rx="5" fill="#0b0c12"/>' +
        '<rect x="82" y="138" width="16" height="14" rx="3" fill="#f6cf6b"/>' +
        '<path d="M104 94 Q126 96 138 104" fill="none" stroke="#14161f" stroke-width="16" stroke-linecap="round"/>' +
        '<circle cx="140" cy="106" r="9" fill="#f2c29b"/>' +
        '<path d="M64 96 Q44 108 40 128" fill="none" stroke="#14161f" stroke-width="16" stroke-linecap="round"/>' +
        '<circle cx="38" cy="136" r="17" fill="#dc2626" stroke="#ffffff" stroke-width="5" stroke-dasharray="7 6"/>' +
        '<circle cx="38" cy="136" r="9" fill="#f6cf6b"/>' +
        '<circle cx="90" cy="54" r="26" fill="#f2c29b"/>' +
        '<path d="M64 52 Q66 30 90 30 Q114 30 116 52 L108 40 Q90 34 72 40Z" fill="#292524"/>' +
        '<path d="M66 40 L70 8 Q90 2 110 8 L114 40 Q90 33 66 40Z" fill="url(#' + uid + '-hat)"/>' +
        '<path d="M68 32 Q90 26 112 32 L113 41 Q90 35 67 41Z" fill="#dc2626"/>' +
        '<rect x="83" y="27" width="14" height="11" rx="2" fill="none" stroke="#f6cf6b" stroke-width="3"/>' +
        '<g transform="rotate(16 112 22)"><rect x="104" y="8" width="16" height="24" rx="3" fill="#ffffff" stroke="#b45309" stroke-width="2"/>' +
        '<text x="112" y="26" text-anchor="middle" font-size="14" fill="#dc2626">\u2665</text></g>' +
        '<ellipse cx="90" cy="42" rx="42" ry="9" fill="#0b0c12"/>' +
        '<ellipse cx="90" cy="40" rx="42" ry="8" fill="#232733"/>' +
        '<path d="M64 56 H116" stroke="#f6cf6b" stroke-width="3"/>' +
        '<rect x="66" y="50" width="20" height="13" rx="6" fill="#0b0c12"/>' +
        '<rect x="94" y="50" width="20" height="13" rx="6" fill="#0b0c12"/>' +
        '<path d="M70 53 l7 7 M98 53 l7 7" stroke="#f8fafc" stroke-width="2.5" opacity=".65"/>' +
        '<path d="M78 74 Q90 82 102 72" fill="none" stroke="#9a3412" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M84 78 Q90 80 96 77" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/></svg>';
    }
    if (classKey === "magician") {
      return '<svg viewBox="0 0 180 180" role="img" aria-label="魔術師">' +
        '<defs><linearGradient id="' + uid + '-coat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a1042"/><stop offset=".55" stop-color="#2a0a2e"/><stop offset="1" stop-color="#12041a"/></linearGradient>' +
        '<linearGradient id="' + uid + '-hat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b0764"/><stop offset="1" stop-color="#170524"/></linearGradient></defs>' +
        '<path d="M56 84 L30 168 Q46 158 56 166 L62 96Z M124 84 L150 168 Q134 158 124 166 L118 96Z" fill="url(#' + uid + '-coat)"/>' +
        '<path d="M58 80 Q90 64 122 80 L128 158 Q90 170 52 158Z" fill="url(#' + uid + '-coat)"/>' +
        '<path d="M72 74 L90 126 L108 74 L98 69 L90 86 L82 69Z" fill="#fdf4ff"/>' +
        '<path d="M58 80 L82 70 L90 100 L64 122Z M122 80 L98 70 L90 100 L116 122Z" fill="#581c87"/>' +
        '<path d="M64 122 L90 100 L116 122" fill="none" stroke="#f6cf6b" stroke-width="3"/>' +
        '<circle cx="90" cy="112" r="4" fill="#f6cf6b"/><circle cx="90" cy="126" r="4" fill="#f6cf6b"/><circle cx="90" cy="140" r="4" fill="#f6cf6b"/>' +
        '<path d="M76 76 L90 84 L76 92 Q70 84 76 76Z M104 76 L90 84 L104 92 Q110 84 104 76Z" fill="#d946ef"/>' +
        '<circle cx="90" cy="84" r="5" fill="#a21caf"/>' +
        '<path d="M104 96 Q128 88 140 70" fill="none" stroke="#2a0a2e" stroke-width="16" stroke-linecap="round"/>' +
        '<path d="M138 72 L162 34" stroke="#170524" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M138 72 L146 60" stroke="#f8fafc" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M162 14 l4.5 11 11 4.5 -11 4.5 -4.5 11 -4.5 -11 -11 -4.5 11 -4.5z" fill="#f6cf6b"/>' +
        '<circle cx="140" cy="70" r="9" fill="#ffffff"/>' +
        '<path d="M64 96 Q44 104 38 124" fill="none" stroke="#2a0a2e" stroke-width="16" stroke-linecap="round"/>' +
        '<circle cx="37" cy="132" r="10" fill="#ffffff"/>' +
        '<g transform="rotate(-16 37 140)"><rect x="22" y="122" width="30" height="42" rx="5" fill="#ffffff" stroke="#a21caf" stroke-width="3"/>' +
        '<text x="37" y="152" text-anchor="middle" font-size="24" fill="#a21caf">\u2666</text></g>' +
        '<circle cx="90" cy="54" r="26" fill="#f2c29b"/>' +
        '<path d="M66 50 Q70 30 90 30 Q110 30 114 50 L106 38 Q90 33 74 38Z" fill="#292524"/>' +
        '<circle cx="80" cy="55" r="3.5" fill="#1f2937"/><circle cx="100" cy="55" r="3.5" fill="#1f2937"/>' +
        '<path d="M72 46 Q80 42 87 46 M93 46 Q100 42 108 46" fill="none" stroke="#292524" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M74 70 Q82 64 90 69 Q98 64 106 70 Q98 76 90 73 Q82 76 74 70Z" fill="#292524"/>' +
        '<path d="M82 78 Q90 82 98 78" fill="none" stroke="#9a3412" stroke-width="3.5" stroke-linecap="round"/>' +
        '<g transform="rotate(-7 90 30)"><path d="M64 38 L68 2 Q90 -4 112 2 L116 38 Q90 31 64 38Z" fill="url(#' + uid + '-hat)"/>' +
        '<path d="M66 28 Q90 22 114 28 L115 38 Q90 32 65 38Z" fill="#d946ef"/>' +
        '<path d="M84 24 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5z" fill="#f6cf6b"/>' +
        '<ellipse cx="90" cy="39" rx="44" ry="9" fill="#170524"/>' +
        '<ellipse cx="90" cy="37" rx="44" ry="8" fill="#3b0764"/></g>' +
        '<path d="M118 22 Q134 4 152 10 Q140 16 136 28 Q148 26 154 34 Q138 44 124 36 Q116 30 118 22Z" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>' +
        '<circle cx="146" cy="18" r="6" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>' +
        '<path d="M151 16 L160 19 L151 23Z" fill="#f59e0b"/>' +
        '<circle cx="148" cy="17" r="1.8" fill="#1f2937"/></svg>';
    }
    if (classKey === "zombieKing") {
      return '<svg viewBox="0 0 180 180" role="img" aria-label="殭屍王">' +
        '<defs><linearGradient id="' + uid + '-cape" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#991b1b"/><stop offset="1" stop-color="#1c0505"/></linearGradient>' +
        '<linearGradient id="' + uid + '-armor" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4d7c0f"/><stop offset=".55" stop-color="#365314"/><stop offset="1" stop-color="#16260a"/></linearGradient>' +
        '<linearGradient id="' + uid + '-crown" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fef3c7"/><stop offset=".55" stop-color="#f6cf6b"/><stop offset="1" stop-color="#b45309"/></linearGradient></defs>' +
        '<path d="M90 30 L22 170 Q56 154 90 166 Q124 154 158 170 L130 40 Q90 20 50 40Z" fill="url(#' + uid + '-cape)"/>' +
        '<path d="M64 92 L22 118" stroke="#65a30d" stroke-width="19" stroke-linecap="round"/>' +
        '<path d="M116 92 L158 118" stroke="#65a30d" stroke-width="19" stroke-linecap="round"/>' +
        '<path d="M22 118 l-14 4 12 6 -14 8 16 2z M158 118 l14 4 -12 6 14 8 -16 2z" fill="#e7e5e4"/>' +
        '<ellipse cx="58" cy="84" rx="21" ry="14" fill="url(#' + uid + '-crown)" stroke="#92400e" stroke-width="3"/>' +
        '<ellipse cx="122" cy="84" rx="21" ry="14" fill="url(#' + uid + '-crown)" stroke="#92400e" stroke-width="3"/>' +
        '<path d="M56 76 Q90 60 124 76 L132 158 Q90 172 48 158Z" fill="url(#' + uid + '-armor)" stroke="#0c1a05" stroke-width="3"/>' +
        '<path d="M62 104 Q90 118 118 104 L114 132 Q90 144 66 132Z" fill="#1c0505" opacity=".55"/>' +
        '<circle cx="90" cy="104" r="13" fill="url(#' + uid + '-crown)" stroke="#92400e" stroke-width="3"/>' +
        '<circle cx="90" cy="104" r="6" fill="#dc2626"/>' +
        '<rect x="62" y="140" width="56" height="11" rx="5" fill="#292524"/>' +
        '<rect x="82" y="138" width="16" height="15" rx="3" fill="url(#' + uid + '-crown)"/>' +
        '<circle cx="90" cy="52" r="30" fill="#65a30d" stroke="#365314" stroke-width="3"/>' +
        '<path d="M62 44 Q66 18 90 20 Q114 18 118 44 Q104 30 90 32 Q76 30 62 44Z" fill="#1c1917"/>' +
        '<path d="M60 36 L64 10 L79 25 L90 4 L101 25 L116 10 L120 36 Q90 27 60 36Z" fill="url(#' + uid + '-crown)" stroke="#92400e" stroke-width="3"/>' +
        '<circle cx="71" cy="29" r="3.5" fill="#dc2626"/><circle cx="90" cy="25" r="4" fill="#9333ea"/><circle cx="109" cy="29" r="3.5" fill="#16a34a"/>' +
        '<path d="M68 46 L84 51 M112 46 L96 51" stroke="#1c1917" stroke-width="4.5" stroke-linecap="round"/>' +
        '<circle cx="77" cy="55" r="6" fill="#fef08a"/><circle cx="103" cy="55" r="6" fill="#fef08a"/>' +
        '<circle cx="77" cy="55" r="2.6" fill="#dc2626"/><circle cx="103" cy="55" r="2.6" fill="#dc2626"/>' +
        '<path d="M74 74 Q90 84 106 74 L102 84 L95 76 L90 86 L84 76 L78 84Z" fill="#f5f5f4" stroke="#365314" stroke-width="2"/>' +
        '<path d="M64 34 L75 45 M75 34 L64 45" stroke="#365314" stroke-width="3"/></svg>';
    }
    return '<svg viewBox="0 0 180 180" role="img" aria-label="殭屍">' +
      '<defs><linearGradient id="' + uid + '-shirt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#65a30d"/><stop offset="1" stop-color="#365314"/></linearGradient></defs>' +
      '<g transform="rotate(-10 48 92)"><path d="M28 24 H68 L78 58 V158 H18 V58Z" fill="#6b4423" stroke="#3f2a16" stroke-width="5"/>' +
      '<path d="M48 52 V104 M34 72 H62" stroke="#d6b48c" stroke-width="7" stroke-linecap="round"/></g>' +
      '<path d="M76 82 L132 70" stroke="#84cc16" stroke-width="17" stroke-linecap="round"/>' +
      '<path d="M78 104 L136 104" stroke="#65a30d" stroke-width="17" stroke-linecap="round"/>' +
      '<path d="M62 78 Q92 64 116 80 L122 154 Q90 166 58 154Z" fill="url(#' + uid + '-shirt)"/>' +
      '<path d="M70 118 L88 104 L96 124 L112 108 L116 140 Q90 150 64 140Z" fill="#292524" opacity=".55"/>' +
      '<circle cx="90" cy="54" r="28" fill="#84cc16"/>' +
      '<path d="M64 42 Q72 18 96 24 L88 36 L104 26 Q116 38 112 50 Q92 34 64 42Z" fill="#1c1917"/>' +
      '<circle cx="79" cy="54" r="5" fill="#fef3c7"/><circle cx="102" cy="54" r="5" fill="#fef3c7"/>' +
      '<circle cx="80" cy="55" r="2" fill="#111827"/><circle cx="103" cy="55" r="2" fill="#111827"/>' +
      '<path d="M76 74 Q92 82 106 72" fill="none" stroke="#365314" stroke-width="4"/>' +
      '<path d="M84 72 V80 M94 75 V83 M102 71 V78" stroke="#365314" stroke-width="3"/>' +
      '<path d="M64 34 L76 44 M76 34 L64 44" stroke="#365314" stroke-width="3"/></svg>';
  }


  const DICE_DOTS = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8]
  };
  const DICE_ORIENTATION = {
    1: [0, 0],
    2: [-90, 0],
    3: [0, -90],
    4: [0, 90],
    5: [90, 0],
    6: [0, 180]
  };

  function buildDiceCube() {
    diceCube.replaceChildren();
    [1, 6, 3, 4, 2, 5].forEach(function (value) {
      const face = document.createElement("span");
      face.className = "dice-face face-" + value;
      for (let i = 0; i < 9; i++) {
        const dot = document.createElement("i");
        if (DICE_DOTS[value].includes(i)) dot.className = "on";
        face.append(dot);
      }
      diceCube.append(face);
    });
    setDiceFace(6, false);
  }

  function setDiceFace(value, spin) {
    const orientation = DICE_ORIENTATION[value] || [0, 0];
    if (spin) diceSpin += 720;
    diceCube.style.transform =
      "rotateX(" + (orientation[0] + diceSpin) + "deg) rotateY(" + (orientation[1] + diceSpin) + "deg)";
    diceEl.setAttribute("aria-label", "骰子 " + value + " 點，點一下也可以擲骰");
  }

  function tumbleDice() {
    const x = Math.floor(Math.random() * 4) * 90 + diceSpin;
    const y = Math.floor(Math.random() * 4) * 90 + diceSpin;
    const z = Math.floor(Math.random() * 3 - 1) * 24;
    diceCube.style.transform = "rotateX(" + x + "deg) rotateY(" + y + "deg) rotateZ(" + z + "deg)";
  }

  function makeRandomClassOption(isSelected, badge, desc, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "class-option class-random" + (isSelected ? " selected" : "");
    button.innerHTML =
      '<div class="class-art random-art">?</div>' +
      '<div class="class-info"><strong><span>隨機角色</span><span>' + badge + "</span></strong>" +
      "<span>" + desc + "</span></div>";
    button.addEventListener("click", onClick);
    return button;
  }

  function makeClassOption(key, isSelected, uid, onClick) {
    const info = CLASSES[key];
    const button = document.createElement("button");
    button.type = "button";
    button.className = "class-option class-" + key + (isSelected ? " selected" : "");
    button.innerHTML =
      '<div class="class-art">' + characterSVG(key, uid) + "</div>" +
      '<div class="class-info"><strong><span>' + info.name + "</span><span>HP " + info.hp + "</span></strong>" +
      "<span>" + info.passive + "</span>" +
      "<span>傷害：" + info.damage.join(" / ") + "</span></div>";
    button.addEventListener("click", onClick);
    return button;
  }

  function renderClassOptions(playerIndex, container) {
    container.replaceChildren();
    const isPvePlayer = mode === "pve" && playerIndex === 0;
    const isPveComputer = mode === "pve" && playerIndex === 1;

    if (isPvePlayer) {
      container.append(makeRandomClassOption(
        pveChoice === "random", "你",
        "開始對戰時自動抽職業，抽完顯示結果再開打。",
        function () {
          if (pveDrawing) return;
          pveChoice = "random";
          renderSelection();
        }
      ));
    }
    if (isPveComputer) {
      container.append(makeRandomClassOption(
        computerChoice === "random", "電腦",
        "開始對戰時，電腦隨機選一個職業。",
        function () {
          if (pveDrawing) return;
          computerChoice = "random";
          renderSelection();
        }
      ));
    }

    PLAYABLE_CLASSES.forEach(function (key) {
      const isSelected = isPvePlayer
        ? pveChoice === key
        : isPveComputer
          ? computerChoice === key
          : selected[playerIndex] === key;
      container.append(makeClassOption(
        key, isSelected, "select-" + playerIndex + "-" + key,
        function () {
          if (pveDrawing) return;
          if (isPvePlayer) {
            pveChoice = key;
            selected[0] = key;
          } else if (isPveComputer) {
            computerChoice = key;
          } else {
            selected[playerIndex] = key;
          }
          renderSelection();
        }
      ));
    });
  }

  function renderSelection() {
    document.querySelector("#selection-title").textContent =
      mode === "pve" ? "PVE 挑戰電腦" : "同機對戰・選角對戰";
    document.querySelector("#selection-subtitle").textContent =
      mode === "pve"
        ? "你的職業可以自己選，也可以選「隨機角色」按開始自動抽；電腦可隨機或指定職業。開戰前丟硬幣決定先攻，輪到電腦時它會自動擲骰。"
        : "P1 與 P2 各自選擇一個職業，輪流在同一台裝置上擲骰；開戰前丟硬幣決定先攻。";
    document.querySelector("#selection-back").textContent =
      mode === "pve" ? "← 回主選單" : "← 回 PVP 設定";
    document.querySelector("#select-title-p1").textContent =
      mode === "pve" ? "你的職業" : "P1 選擇職業";
    document.querySelector("#select-title-p2").textContent =
      mode === "pve" ? "電腦職業" : "P2 選擇職業";
    if (!pveDrawing) document.querySelector("#pve-draw").hidden = true;
    startBtn.disabled = pveDrawing;
    startBtn.textContent = pveDrawing
      ? "自動抽角色中…"
      : mode === "pve"
        ? pveChoice === "random" ? "開始挑戰電腦・自動抽角色" : "開始挑戰電腦"
        : "開始同機對戰";
    renderClassOptions(0, document.querySelector("#select-p1"));
    renderClassOptions(1, document.querySelector("#select-p2"));
  }

  function renderPvpSetup() {
    document.querySelectorAll("[data-pvp-style]").forEach(function (button) {
      button.classList.toggle("selected", button.dataset.pvpStyle === pvpStyle);
    });
    pvpNextBtn.disabled = false;
    pvpNextBtn.textContent = pvpStyle === "random" ? "前往抽獎機" : "前往選角";
  }

  function setLotteryMachine(prefix, classKey, label) {
    const art = document.querySelector("#" + prefix + "-art");
    const name = document.querySelector("#" + prefix + "-name");
    if (!art || !name) return;
    art.innerHTML = classKey
      ? characterSVG(classKey, prefix + "-" + classKey + "-" + Date.now())
      : "?";
    name.textContent = label || (classKey ? CLASSES[classKey].name : "尚未抽獎");
  }

  function renderLottery() {
    [0, 1].forEach(function (index) {
      const key = lotterySelections[index];
      const card = document.querySelector("#lottery-card-" + index);
      const machine = card.querySelector(".lottery-machine");
      setLotteryMachine(
        "lottery-" + index,
        key,
        lotteryDrawing[index] ? "自動抽獎中…" : key ? CLASSES[key].name : "等待開始"
      );
      machine.classList.toggle("drawing", lotteryDrawing[index]);
      machine.classList.toggle("drawn", Boolean(key) && !lotteryDrawing[index]);
    });
    const drawing = lotteryDrawing[0] || lotteryDrawing[1];
    lotteryStartBtn.disabled = drawing || autoDrawRunning;
    lotteryStartBtn.textContent = drawing
      ? "自動抽角色中…"
      : lotterySelections[0] && lotterySelections[1]
        ? "抽好了，開戰！"
        : "開始對戰";
  }

  async function animateLotteryMachine(prefix, finalKey, machineEl, silent, token) {
    const keys = PLAYABLE_CLASSES;
    if (machineEl) machineEl.classList.add("drawing");
    ensureAudio();
    const steps = 18;
    for (let step = 0; step < steps; step++) {
      if (token !== undefined && token !== autoDrawToken) return;
      const key = step === steps - 1
        ? finalKey
        : keys[Math.floor(Math.random() * keys.length)];
      setLotteryMachine(prefix, key, step === steps - 1 ? CLASSES[key].name : "自動抽獎中…");
      if (!silent) playSound("dice");
      await rawSleep(scaledMs(55 + step * 9));
    }
    if (machineEl) {
      machineEl.classList.remove("drawing");
      machineEl.classList.add("drawn");
    }
    if (!silent) {
      playSound("victory");
      if (navigator.vibrate) navigator.vibrate([35, 35, 70]);
    }
  }

  async function drawLocalLottery(index, token) {
    if (lotteryDrawing[index]) return;
    const keys = PLAYABLE_CLASSES;
    const result = keys[Math.floor(Math.random() * keys.length)];
    lotteryDrawing[index] = true;
    renderLottery();
    const machine = document.querySelector("#lottery-card-" + index + " .lottery-machine");
    // 兩台同時抽，音效只由 P1 那台出，避免疊兩份。
    await animateLotteryMachine("lottery-" + index, result, machine, index === 1, token);
    if (token !== autoDrawToken) return;
    lotterySelections[index] = result;
    selected[index] = result;
    lotteryDrawing[index] = false;
    renderLottery();
  }

  // 按開始對戰才抽：兩台抽獎機自動同時抽，抽完停一下看結果就直接開打。
  async function startLotteryBattle() {
    if (autoDrawRunning || lotteryDrawing[0] || lotteryDrawing[1]) return;
    ensureAudio();
    autoDrawRunning = true;
    const token = ++autoDrawToken;
    lotterySelections[0] = null;
    lotterySelections[1] = null;
    renderLottery();
    await Promise.all([drawLocalLottery(0, token), drawLocalLottery(1, token)]);
    if (token !== autoDrawToken || lotteryEl.hidden) return;
    if (!lotterySelections[0] || !lotterySelections[1]) {
      autoDrawRunning = false;
      renderLottery();
      return;
    }
    renderLottery();
    await sleep(2350);
    if (token !== autoDrawToken || lotteryEl.hidden) return;
    beginBattle(false);
    autoDrawRunning = false;
    renderLottery();
  }

  function resetLocalLottery() {
    autoDrawRunning = false;
    lotterySelections[0] = null;
    lotterySelections[1] = null;
    lotteryDrawing[0] = false;
    lotteryDrawing[1] = false;
    renderLottery();
  }

  // PVE 玩家選隨機角色：按開始後抽獎機自動抽，停下來顯示抽到誰再開打；
  // 抽到的職業寫進 battleClasses，同職業重賽保留、不重抽。
  async function startPveRandomBattle() {
    if (pveDrawing || autoDrawRunning) return;
    ensureAudio();
    pveDrawing = true;
    autoDrawRunning = true;
    const token = ++autoDrawToken;
    const result = randomPlayableClass();
    const computerClass = resolveComputerClass();
    const panel = document.querySelector("#pve-draw");
    const vsText = document.querySelector("#pve-draw-vs");
    panel.hidden = false;
    vsText.textContent = computerChoice === "random"
      ? "電腦職業：隨機，開戰時揭曉"
      : "電腦職業：" + CLASSES[computerClass].name;
    startBtn.disabled = true;
    startBtn.textContent = "自動抽角色中…";
    const reduceMotion = window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    panel.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    const machine = panel.querySelector(".lottery-machine");
    machine.classList.remove("drawn");
    await animateLotteryMachine("pve-draw", result, machine, false, token);
    if (token !== autoDrawToken || selectionEl.hidden || mode !== "pve") {
      pveDrawing = false;
      autoDrawRunning = false;
      return;
    }
    setLotteryMachine("pve-draw", result,
      "你抽到" + CLASSES[result].name + "・HP " + CLASSES[result].hp);
    vsText.textContent = "你（" + CLASSES[result].name + "）對上電腦" +
      (computerChoice === "random"
        ? "隨機職業「" + CLASSES[computerClass].name + "」"
        : CLASSES[computerClass].name) + "，準備開戰！";
    startBtn.textContent = "抽到" + CLASSES[result].name + "，開戰！";
    await sleep(2350);
    if (token !== autoDrawToken || selectionEl.hidden || mode !== "pve") {
      pveDrawing = false;
      autoDrawRunning = false;
      return;
    }
    pveDrawing = false;
    autoDrawRunning = false;
    beginBattle(false, true, [result, computerClass]);
  }

  const CLASS_NOTES = {
    mage: "擲到 2～6 點會獲得冰盾，保護自己抵擋下一次敵方攻擊。擲到 6 點的冰火五重天除了 20 點骰子傷害，還會以火槍立即造成 5 點傷害、讓敵方灼燒 5 回合，並獲得 50% 減傷冰盾。",
    tank: "每到自己回合先獲得 2 點 SD（護盾），SD 可以一直疊加，藍色 SD 條滿格代表 10 點。擲到 6 點的反甲會把下一次敵方攻擊實際造成的傷害反彈 50%，包含被 SD 吸收的部分。",
    assassin: "傷害最高，但 HP 只有 16。擲到 2～5 點靠隱形免傷，擲到 6 點直接無敵；唯一被動「天生麗質」只受到點數傷害與毒圈傷害，其餘全部免疫，包含火槍、灼燒、毒箭、反甲、出老千、毒霧與閃電擂台；毒圈不免疫，照常逐滴扣血。",
    zombie: "擲到 5、6 點可用棺材重擊眩暈敵方。第一次 HP 歸零會以 10 HP 復活，之後骰子傷害變為 2 倍，但棺材重擊不再造成眩暈。",
    archer: "唯一被動「命中要害」讓每次攻擊都有機會打出 200% 或 300% 傷害。擲 3 點毒箭讓敵方中毒 2 回合（每回合 2 點、無視 SD，刺客免疫）；擲 4、5 點煙霧箭降低敵方下回合命中率，落空時整次攻擊都不生效；擲 6 點弓箭護體從自己下一回合開始連續 2 回合，每回合 +5 SD、回復 10 HP 且減傷 20%。攻擊被免傷時毒箭與煙霧箭不生效。",
    gambler: "唯一被動「賭性堅強」每回合開始必定（100%）多拿一次重骰，可以一直累積，低點就重骰拚高點。擲 2～5 點「出老千」命中後敵方額外直接 -5 HP（無視 SD，刺客天生麗質免疫），但點數越低越容易被發現、自身 -5 HP；落空或被免傷時出老千不生效。擲 6 點「歐皇上身」之後自己 3 個回合每次擲骰（含重骰）額外 +10% 機率變成 6 點，可疊加。",
    magician: "唯一被動「替身」：替身 HP 100，敵方每次攻擊 50% 機率整次打到替身上（技能不作用於本體），替身歸零後消失；環境傷害直接扣本體。（無盡模式玩家魔術師整輪只能用兩次替身：每關開始才召喚、沒打爆帶著剩餘 HP 跨關不回滿、打爆下一關才召第二個、用完不再有替身。）擲 4 點「帽子戲法」讓敵方下一次攻擊 30% 機率點數傷害打到自己；擲 5 點「黃金骰子」下回合骰子變黃金造型，依點數回復 HP 1／1／3／5／7／10；擲 6 點「彩虹骰子」下回合骰子變彩虹造型，依點數 +SD 2／4／6／8／10／15 且減傷 10%／20%／30%／40%／50%／60%。",
    zombieKing: "闖關模式第三關「夢魘」的專屬 Boss，HP 120。唯一被動「重蹈覆轍」每回合 50% 機率拿到一次重骰機會（可累積，電腦擲到 1～3 點自動重骰）；2～5 點「屍變」依點數回復 2／3／4／5 HP（不超過上限），6 點「破土迷霧」造成我方命中率 -60% 持續二回合。殭屍王沒有殭屍的復活。"
  };

  function renderGuide() {
    const tabs = document.querySelector("#guide-tabs");
    tabs.replaceChildren();
    Object.keys(CLASSES).forEach(function (key) {
      const info = CLASSES[key];
      const button = document.createElement("button");
      button.type = "button";
      button.className = "guide-tab class-" + key + (selectedGuide === key ? " selected" : "");
      button.innerHTML = '<span class="guide-tab-art">' + characterSVG(key, "guide-tab-" + key) +
        "</span><strong>" + info.name + "</strong>" +
        (info.boss ? '<span class="boss-tag">👑 BOSS</span>' : "");
      button.addEventListener("click", function () {
        selectedGuide = key;
        renderGuide();
      });
      tabs.append(button);
    });

    const info = CLASSES[selectedGuide];
    const rows = info.damage.map(function (damage, index) {
      return "<tr><td>" + (index + 1) + " 點</td><td>" + damage + "</td><td>" + info.skills[index] + "</td></tr>";
    }).join("");
    document.querySelector("#guide-detail").innerHTML =
      '<div class="guide-hero"><div class="guide-art">' + characterSVG(selectedGuide, "guide-detail") + "</div>" +
      '<div><h3>' + info.name + '</h3><p class="guide-hp">HP ' + info.hp + "</p>" +
      (info.boss ? '<span class="guide-boss-badge">👑 遊戲 Boss・玩家不能使用</span>' : "") +
      '<p><strong>唯一被動</strong><br>' + info.passive + "</p>" +
      "<p>" + CLASS_NOTES[selectedGuide] + "</p></div></div>" +
      '<div class="guide-table-wrap"><table class="guide-table"><thead><tr><th>骰子點數</th><th>' +
      "傷害</th><th>技能</th></tr></thead>" +
      "<tbody>" + rows + "</tbody></table></div>";
  }

  function showScreen(screen) {
    menuEl.hidden = screen !== "menu";
    adventureEl.hidden = screen !== "adventure";
    endlessEl.hidden = screen !== "endless";
    pvpSetupEl.hidden = screen !== "pvpSetup";
    lotteryEl.hidden = screen !== "lottery";
    selectionEl.hidden = screen !== "selection";
    guideEl.hidden = screen !== "guide";
    battleEl.hidden = screen !== "battle";
    document.querySelector("#app-header").hidden = screen === "battle";
    settingsOverlay.hidden = true;
    document.body.classList.remove("settings-open");
    document.body.classList.toggle("battle-mode", screen === "battle");
    // 非戰鬥畫面（主選單、選角、抽獎機、職業說明）都播主選單曲；
    // 戰鬥曲／Boss 曲由 beginBattle 依對手決定。applyMusicVolume 同時
    // 把從暫停選單離開時壓低的音量恢復。
    if (screen !== "battle") setMusicTrack("menu");
    applyMusicVolume(.7);
  }

  function statusChips(player) {
    const chips = [];
    if (player.reduction > 0) chips.push((player.classKey === "archer" ? "護體減傷 " : player.classKey === "magician" ? "彩虹減傷 " : "冰盾 ") + Math.round(player.reduction * 100) + "%");
    if (player.classKey === "magician") {
      // 無盡玩家魔術師（decoyUsesLeft 非 null）額外顯示整輪剩餘次數；
      // 其他模式與無盡敵方魔術師照舊只顯示替身 HP／已消失。
      if (player.decoyUsesLeft != null) {
        chips.push(player.decoyHp > 0
          ? "🪄 替身 HP " + player.decoyHp + "/" + player.decoyMaxHp +
            "・剩餘次數 " + player.decoyUsesLeft
          : player.decoyUsesLeft > 0
            ? "🪄 替身已消失・剩餘次數 " + player.decoyUsesLeft + "（下一關召喚）"
            : "🪄 替身已用盡");
      } else {
        chips.push(player.decoyHp > 0 ? "🪄 替身 HP " + player.decoyHp + "/" + player.decoyMaxHp : "替身已消失");
      }
    }
    if (player.hatTrick) chips.push("🎩 帽子戲法・敵攻30%反傷");
    if (player.pendingDice === "gold") chips.push("✨ 黃金骰子・下回合回復");
    if (player.pendingDice === "rainbow") chips.push("🌈 彩虹骰子・下回合+SD減傷");
    if (player.invisible > 0) chips.push("隱形 " + Math.round(player.invisible * 100) + "% 免傷");
    if (player.invincible) chips.push("無敵");
    if (player.reflect) chips.push("反甲 50%");
    if (player.burn > 0) chips.push("灼燒 " + player.burn + " 回合");
    if (player.stun > 0) chips.push("眩暈 " + player.stun + " 回合");
    if (player.venom > 0) chips.push("中毒 " + player.venom + " 回合");
    if (player.smoke > 0) chips.push("煙霧 命中率 -" + Math.round(player.smoke * 100) + "%");
    if (player.mist > 0) chips.push("破土迷霧 命中率 -60%・剩 " + player.mist + " 回合");
    if (player.isBoss) chips.push("👑 BOSS・重蹈覆轍");
    if (player.sdMult !== 1) chips.push("困難強化 傷害+10%・SD+50%");
    if (player.arenaDmgMult > 1) chips.push("💎 傷害+100%・SD+50%");
    if (player.buffDmgPct > 0) chips.push("🎁 傷害BUFF +" + fmtBuffNumber(player.buffDmgPct) + "%");
    if (player.buffReduction > 0) chips.push("🎁 減傷BUFF " + fmtBuffNumber(player.buffReduction * 100) + "%");
    if (player.maxHpBonus > 0) chips.push("∞ HP上限 +" + player.maxHpBonus);
    if (player.strengthPct != null) chips.push("∞ 敵方強度 HP " +
      (player.strengthPct > 0 ? "+" : "") + player.strengthPct + "%・傷害 " +
      (player.strengthPct > 0 ? "+" : "") + player.strengthPct + "%");
    if (player.guardTurns > 0) chips.push("弓箭護體 剩 " + player.guardTurns + " 回合");
    if (player.luckyStacks && player.luckyStacks.length) chips.push("🍀 歐皇 ×" +
      player.luckyStacks.length + "層・6點+" + player.luckyStacks.length * 10 +
      "%・剩" + player.luckyStacks.slice().sort(function (a, b) { return a - b; }).join("/") + "回合");
    if (player.classKey === "zombie") chips.push(player.revived ? "已復活・傷害 2 倍" : "可復活一次");
    return chips.map(function (chip) { return '<span class="chip">' + chip + "</span>"; }).join("");
  }

  function hpPercent(player) {
    return Math.max(0, Math.min(100, player.hp / player.maxHp * 100));
  }

  // SD 沒有上限，藍條以 10 點為滿格；超過 10 點時條維持全滿，數字照實顯示。
  function sdPercent(player) {
    return Math.max(0, Math.min(100, player.shield / 10 * 100));
  }

  function renderPlayer(viewState, index) {
    const player = viewState.players[index];
    const card = document.querySelector("#player-" + index);
    const percent = hpPercent(player);
    card.className = "player-card class-" + player.classKey +
      (viewState.current === index && !viewState.winner ? " active" : "") +
      (player.dead ? " dead" : "");
    card.innerHTML =
      '<div class="player-top"><h2>' + player.label + " " + player.className + "</h2>" +
      (viewState.current === index && !viewState.winner ? '<span class="turn-tag">行動中</span>' : "") + "</div>" +
      '<div class="hp-row"><span class="meter-label hp-label">HP</span><span data-hp-text="' + index + '">' + player.hp + " / " + player.maxHp + "</span></div>" +
      '<div class="hp-bar"><div class="hp-ghost" data-hp-ghost="' + index + '" style="width:' + percent + '%"></div><div class="hp-fill' + (percent <= 30 ? " low" : "") + '" data-hp-fill="' + index + '" style="width:' + percent + '%"></div></div>' +
      '<div class="hp-row sd-row"><span class="meter-label sd-label">SD</span><span data-sd-text="' + index + '">' + player.shield + "</span></div>" +
      '<div class="sd-bar"><div class="sd-fill" data-sd-fill="' + index + '" style="width:' + sdPercent(player) + '%"></div></div>' +
      '<div class="stats">' + statusChips(player) + "</div>" +
      '<p class="passive">' + CLASSES[player.classKey].passive + "</p>";
  }

  function renderArena(viewState) {
    viewState.players.forEach(function (player, index) {
      const plate = document.querySelector("#plate-" + index);
      const fighter = document.querySelector("#fighter-" + index);
      const percent = hpPercent(player);
      plate.className = "battle-plate plate-p" + (index + 1) +
        (player.isBoss ? " boss-plate" : "") +
        (viewState.current === index && !viewState.winner && !(coinTossing && !coinRevealed) ? " active" : "");
      const chips = statusChips(player);
      plate.innerHTML =
        '<div class="plate-top"><span class="plate-name"><strong>' + player.label + " " + player.className + "</strong>" +
        (!(coinTossing && !coinRevealed) && viewState.firstPlayer === index ? '<span class="first-badge">先攻</span>' : "") +
        '</span><span class="reroll-badge' +
        (player.rerolls > 0 ? "" : " empty") + '">重骰 ×' + player.rerolls + "</span></div>" +
        '<div class="meter-head"><span class="meter-label hp-label">HP</span><span class="meter-value" data-hp-text="' + index + '">' +
        player.hp + "/" + player.maxHp + "</span></div>" +
        '<div class="hp-bar plate-hp"><div class="hp-ghost" data-hp-ghost="' + index + '" style="width:' + percent + '%"></div><div class="hp-fill' + (percent <= 30 ? " low" : "") +
        '" data-hp-fill="' + index + '" style="width:' + percent + '%"></div></div>' +
        '<div class="meter-head"><span class="meter-label sd-label">SD</span><span class="meter-value" data-sd-text="' + index + '">' +
        player.shield + "</span></div>" +
        '<div class="sd-bar plate-sd"><div class="sd-fill" data-sd-fill="' + index + '" style="width:' + sdPercent(player) + '%"></div></div>' +
        (chips ? '<div class="plate-status">' + chips + "</div>" : "");

      fighter.className = "fighter fighter-p" + (index + 1) + " class-" + player.classKey +
        (viewState.current === index && !viewState.winner && !(coinTossing && !coinRevealed) ? " active" : "") +
        (player.dead ? " dead" : "") +
        (player.shield > 0 ? " has-shield" : "") +
        (player.reduction > 0 ? " has-ice" : "") +
        (player.invisible > 0 ? " is-invisible" : "") +
        (player.invincible ? " is-invincible" : "") +
        (player.reflect ? " has-reflect" : "") +
        (player.burn > 0 ? " is-burning" : "") +
        (player.stun > 0 ? " is-stunned" : "") +
        (player.venom > 0 ? " is-venomed" : "") +
        (player.smoke > 0 || player.mist > 0 ? " is-smoked" : "") +
        (player.guardTurns > 0 ? " has-guard" : "") +
        (player.luckyStacks && player.luckyStacks.length ? " has-lucky" : "") +
        (player.hatTrick ? " has-hat" : "") +
        (player.classKey === "magician" && player.decoyHp > 0 ? " has-decoy" : "");
      fighter.querySelector(".character").innerHTML = characterSVG(player.classKey, "battle-" + index);
      fighter.querySelector(".status-fx").innerHTML =
        (player.burn > 0 ? '<span class="flame f1"></span><span class="flame f2"></span><span class="flame f3"></span>' : "") +
        (player.stun > 0 ? '<span class="stun-orbit"><i></i><i></i><i></i></span>' : "") +
        (player.venom > 0 ? '<span class="venom-bubble b1"></span><span class="venom-bubble b2"></span><span class="venom-bubble b3"></span>' : "") +
        (player.smoke > 0 || player.mist > 0 ? '<span class="smoke-puff s1"></span><span class="smoke-puff s2"></span>' : "") +
        (player.luckyStacks && player.luckyStacks.length ? '<span class="lucky-spark l1"></span><span class="lucky-spark l2"></span><span class="lucky-spark l3"></span>' : "") +
        (player.classKey === "magician" && player.decoyHp > 0 && !player.dead
          ? '<span class="decoy-phantom">' + characterSVG("magician", "decoy-" + index) +
            "<b>替身 HP " + player.decoyHp + "</b></span>" : "");
    });
  }

  function renderRoundBadge(view) {
    const round = view.round || 1;
    roundText.textContent = (mode === "adventure" && adventure
      ? ADVENTURE_STAGES[adventure.stage - 1].title + "｜"
      : mode === "endless" && endless
        ? "∞ 無盡第 " + endless.stage + " 關｜" : "") + "第 " + round + " 回合";
    // 無盡 HUD：目前關卡、敵方強度、累積傷害加成與 HP 上限常駐顯示。
    const showEndlessHud = mode === "endless" && Boolean(endless);
    endlessHudEl.hidden = !showEndlessHud;
    arenaEl.classList.toggle("endless-mode", showEndlessHud);
    if (showEndlessHud) {
      const pct = endlessStrengthPct(endless.stage);
      const me = view.players[0];
      // 文字保持精簡，手機寬度一行放得下（含魔術師替身資訊），
      // 不壓到敵方名牌；極端高關卡數字變長時才換行。
      endlessHudEl.textContent = "∞ 第" + endless.stage + "關・強度" +
        (pct > 0 ? "+" : "") + pct + "%・傷害+" +
        fmtBuffNumber(me.buffDmgPct || 0) + "%・HP上限" +
        me.maxHp +
        // 無盡魔術師：HUD 同步顯示替身 HP 與整輪剩餘次數，用完顯示已用盡。
        (me.classKey === "magician" && me.decoyUsesLeft != null
          ? me.decoyHp > 0
            ? "・替身HP" + me.decoyHp + "・剩" + me.decoyUsesLeft + "次"
            : me.decoyUsesLeft > 0
              ? "・替身已消失・剩" + me.decoyUsesLeft + "次"
              : "・替身已用盡"
          : "");
    }
    roundBadge.classList.toggle("warning", round === 4 && !view.winner);
    roundBadge.classList.toggle("active", round >= 5);
    arenaEl.classList.toggle("poison-warning", round === 4 && !view.winner);
    arenaEl.classList.toggle("poison-active", round >= 5);
    if (round === 4 && !view.winner) {
      roundPoison.textContent = "⚠ 毒圈即將來襲";
    } else if (round >= 5) {
      roundPoison.textContent = "☠ 毒圈 -" + poisonDamageForRound(round);
    } else {
      roundPoison.textContent = "";
    }
    // 擂台主題與標籤：外觀換景，標籤常駐顯示目前擂台。
    const arena = arenaInfo(view);
    ARENA_KEYS.forEach(function (key) {
      arenaEl.classList.toggle("arena-" + key, arena.key === key);
    });
    arenaTag.textContent = arena.icon + " " + arena.name;
    arenaTag.className = "arena-tag" + (arena.key === "classic" ? "" : " arena-tag-" + arena.key);
  }

  function renderBattle(viewState) {
    const view = viewState || state;
    if (!view) return;
    renderArena(view);
    renderRoundBadge(view);

    const computerTurn = (mode === "pve" || mode === "adventure" || mode === "endless") && view.current === 1 && !view.winner;

    if (view.winner) {
      winnerEl.hidden = false;
      winnerEl.textContent = mode === "adventure" && adventure
        ? view.winner === "draw" ? "本關平手！"
          : view.winner === "你"
            ? adventure.stage >= 3 ? "🏆 闖關通關！" : ADVENTURE_STAGES[adventure.stage - 1].title + "通過！"
            : "闖關失敗"
        : mode === "endless" && endless
          ? view.winner === "draw" ? "本關平手！"
            : view.winner === "你" ? "∞ 第 " + endless.stage + " 關通過！" : "無盡模式結束"
          : view.winner === "draw" ? "平手！" : view.winner + " 獲勝！";
      rollBtn.disabled = true;
      rollBtn.textContent = "對戰結束";
    } else {
      winnerEl.hidden = true;
      rollBtn.disabled = rolling || computerTurn || coinTossing || buffChoosing;
      const current = view.players[view.current];
      rollBtn.textContent = arenaRevealing
        ? "擂台公布中…"
        : coinTossing
        ? "丟硬幣決定先攻…"
        : buffChoosing
          ? mode === "endless" ? "選卡中…" : "選擇 BUFF 中…"
          : computerTurn
          ? current.label + "思考中…"
          : current.label + " " + current.className + " 擲骰";
    }
    battleControls.classList.toggle(
      "busy",
      rolling || computerTurn || Boolean(view.winner) || coinTossing || buffChoosing
    );
    battleControls.classList.toggle("coin-waiting", coinTossing);
    diceEl.disabled =
      rolling || computerTurn || Boolean(view.winner) || paused || coinTossing || buffChoosing;

    logEl.replaceChildren();
    view.log.slice().reverse().forEach(function (message) {
      const item = document.createElement("li");
      item.textContent = message;
      logEl.append(item);
    });
  }

  function updateHpVisual(finalState, instant) {
    finalState.players.forEach(function (player, index) {
      const percent = hpPercent(player);
      document.querySelectorAll('[data-hp-fill="' + index + '"]').forEach(function (fill) {
        fill.style.width = percent + "%";
        fill.classList.toggle("low", percent <= 30);
      });
      if (instant) {
        document.querySelectorAll('[data-hp-ghost="' + index + '"]').forEach(function (ghost) {
          ghost.style.width = percent + "%";
        });
      } else {
        setTimeout(function () {
          document.querySelectorAll('[data-hp-ghost="' + index + '"]').forEach(function (ghost) {
            ghost.style.width = percent + "%";
          });
        }, scaledMs(420));
      }
      document.querySelectorAll('[data-hp-text="' + index + '"]').forEach(function (text) {
        text.textContent = text.closest(".battle-plate")
          ? player.hp + "/" + player.maxHp
          : player.hp + " / " + player.maxHp;
      });
      document.querySelectorAll('[data-sd-fill="' + index + '"]').forEach(function (fill) {
        fill.style.width = sdPercent(player) + "%";
      });
      document.querySelectorAll('[data-sd-text="' + index + '"]').forEach(function (text) {
        text.textContent = player.shield;
      });
    });
  }

  function centerOf(element) {
    const arenaRect = arenaEl.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    return {
      x: rect.left - arenaRect.left + rect.width / 2,
      y: rect.top - arenaRect.top + rect.height / 2
    };
  }

  function fighterEl(index) {
    return document.querySelector("#fighter-" + index);
  }

  // 所有提示橫幅都多停留 1.5 秒（三次各 +0.5 秒），讓玩家看清楚再消失；
  // 戰鬥速度大於 1 倍時，停留時間會依倍率縮短。
  async function showBanner(main, sub, duration, className) {
    skillBanner.className = "skill-banner" + (className ? " " + className : "");
    skillBanner.innerHTML = "<strong>" + main + "</strong>" + (sub ? "<span>" + sub + "</span>" : "");
    skillBanner.classList.add("show");
    await sleep((duration || 750) + 1500);
    skillBanner.classList.remove("show");
    await sleep(140);
  }

  function floatingText(targetIndex, text, className) {
    const center = centerOf(fighterEl(targetIndex));
    const el = document.createElement("div");
    el.className = "floating-text " + (className || "");
    el.textContent = text;
    el.style.left = center.x + "px";
    el.style.top = (center.y - 72) + "px";
    fxLayer.append(el);
    // 浮字提示多停留 1.5 秒（三次各 +0.5 秒）：先放大出現、停留看清楚、最後才淡出。
    const animation = el.animate([
      { transform: "translate(-50%, 0) scale(.8)", opacity: 0 },
      { transform: "translate(-50%, -18px) scale(1.15)", opacity: 1, offset: .12 },
      { transform: "translate(-50%, -34px) scale(1.05)", opacity: 1, offset: .74 },
      { transform: "translate(-50%, -62px) scale(1)", opacity: 0 }
    ], { duration: scaledMs(2450), easing: "ease-out" });
    animation.onfinish = function () { el.remove(); };
  }

  function burst(targetIndex, className, count) {
    const center = centerOf(fighterEl(targetIndex));
    for (let i = 0; i < (count || 14); i++) {
      const particle = document.createElement("span");
      particle.className = "burst-particle " + (className || "");
      particle.style.left = center.x + "px";
      particle.style.top = center.y + "px";
      fxLayer.append(particle);
      const angle = Math.random() * Math.PI * 2;
      const distance = 34 + Math.random() * 62;
      const animation = particle.animate([
        { transform: "translate(-50%,-50%) scale(1)", opacity: 1 },
        { transform: "translate(" + (Math.cos(angle) * distance - 4) + "px," +
          (Math.sin(angle) * distance - 18) + "px) scale(.2)", opacity: 0 }
      ], { duration: scaledMs(520 + Math.random() * 260), easing: "cubic-bezier(.2,.8,.3,1)" });
      animation.onfinish = function () { particle.remove(); };
    }
  }


  async function chargeEffect(targetIndex, classKey, roll) {
    const center = centerOf(fighterEl(targetIndex));
    const ring = document.createElement("div");
    ring.className = "charge-ring charge-" + classKey + (roll === 6 ? " charge-ultimate" : "");
    ring.style.left = center.x + "px";
    ring.style.top = (center.y + 58) + "px";
    fxLayer.append(ring);
    const palette = FX_PALETTES[classKey] || FX_PALETTES.buff;
    spawnCanvasParticles(center.x, center.y + 52, palette, roll === 6 ? 46 : 26, {
      angle: -Math.PI / 2, spread: 2.4, speed: 2.2, upward: -2.4,
      gravity: -.035, size: 4.2, life: 42, jitter: 74
    });
    playSound(roll === 6 ? "ultimate" : "shield");
    await sleep(roll === 6 ? 520 : 360);
    ring.remove();
  }

  function shockwaveRing(targetIndex, className, delay) {
    setTimeout(function () {
      const center = centerOf(fighterEl(targetIndex));
      const ring = document.createElement("div");
      ring.className = "shockwave-ring " + (className || "");
      ring.style.left = center.x + "px";
      ring.style.top = center.y + "px";
      fxLayer.append(ring);
      const animation = ring.animate([
        { transform: "translate(-50%,-50%) scale(.18)", opacity: .95 },
        { transform: "translate(-50%,-50%) scale(1.55)", opacity: 0 }
      ], { duration: scaledMs(620), easing: "cubic-bezier(.15,.75,.3,1)" });
      animation.onfinish = function () { ring.remove(); };
    }, scaledMs(delay || 0));
  }

  function flashImpact(strength) {
    impactFlash.classList.remove("show", "strong");
    void impactFlash.offsetWidth;
    if (strength === "strong") impactFlash.classList.add("strong");
    impactFlash.classList.add("show");
    setTimeout(function () { impactFlash.classList.remove("show", "strong"); }, scaledMs(360));
  }

  function afterimage(targetIndex, delay) {
    setTimeout(function () {
      const fighter = fighterEl(targetIndex);
      const arenaRect = arenaEl.getBoundingClientRect();
      const rect = fighter.getBoundingClientRect();
      const ghost = document.createElement("div");
      ghost.className = "afterimage";
      ghost.innerHTML = fighter.querySelector(".character").innerHTML;
      ghost.style.left = (rect.left - arenaRect.left) + "px";
      ghost.style.top = (rect.top - arenaRect.top) + "px";
      ghost.style.width = rect.width + "px";
      ghost.style.height = rect.height + "px";
      if (targetIndex === 1) ghost.style.transform = "scaleX(-1)";
      fxLayer.append(ghost);
      const animation = ghost.animate([
        { opacity: .58, filter: "hue-rotate(35deg) saturate(2)" },
        { opacity: 0, filter: "hue-rotate(90deg) saturate(2.6)" }
      ], { duration: scaledMs(520), easing: "ease-out" });
      animation.onfinish = function () { ghost.remove(); };
    }, scaledMs(delay || 0));
  }

  async function targetMarker(targetIndex) {
    const center = centerOf(fighterEl(targetIndex));
    const marker = document.createElement("div");
    marker.className = "target-marker";
    marker.style.left = center.x + "px";
    marker.style.top = (center.y + 62) + "px";
    fxLayer.append(marker);
    await sleep(430);
    marker.remove();
  }

  function poisonCloud(targetIndex) {
    const center = centerOf(fighterEl(targetIndex));
    for (let i = 0; i < 7; i++) {
      const cloud = document.createElement("span");
      cloud.className = "poison-cloud";
      cloud.style.left = (center.x + (Math.random() - .5) * 96) + "px";
      cloud.style.top = (center.y + 28 + (Math.random() - .5) * 44) + "px";
      cloud.style.animationDelay = scaledMs(i * 45) + "ms";
      fxLayer.append(cloud);
      setTimeout(function () { cloud.remove(); }, scaledMs(980));
    }
    spawnCanvasParticles(center.x, center.y + 34, FX_PALETTES.zombie, 34, {
      speed: 1.7, upward: -1.4, gravity: -.025, size: 5, life: 62, jitter: 82
    });
  }

  function smokeCloud(targetIndex) {
    const center = centerOf(fighterEl(targetIndex));
    for (let i = 0; i < 8; i++) {
      const cloud = document.createElement("span");
      cloud.className = "smoke-cloud";
      cloud.style.left = (center.x + (Math.random() - .5) * 110) + "px";
      cloud.style.top = (center.y + 10 + (Math.random() - .5) * 70) + "px";
      cloud.style.animationDelay = scaledMs(i * 55) + "ms";
      fxLayer.append(cloud);
      setTimeout(function () { cloud.remove(); }, scaledMs(1150));
    }
    spawnCanvasParticles(center.x, center.y + 20, ["#e2e8f0", "#94a3b8", "#64748b", "#ffffff"], 30, {
      speed: 1.5, upward: -1.1, gravity: -.02, size: 5, life: 58, jitter: 86
    });
  }

  function groundCrack(targetIndex) {
    const center = centerOf(fighterEl(targetIndex));
    const crack = document.createElement("div");
    crack.className = "ground-crack";
    crack.style.left = center.x + "px";
    crack.style.top = (center.y + 70) + "px";
    fxLayer.append(crack);
    setTimeout(function () { crack.remove(); }, scaledMs(1250));
  }

  async function showCutin(attacker, attack) {
    cutinEl.className = "cutin cutin-" + attacker.classKey;
    cutinEl.querySelector(".cutin-art").innerHTML = characterSVG(attacker.classKey, "cutin");
    cutinEl.querySelector(".cutin-text span").textContent =
      attacker.label + " " + attacker.className + " 擲出 6 點";
    cutinEl.querySelector(".cutin-text strong").textContent = attack.skill;
    speedLines.classList.add("show");
    requestAnimationFrame(function () { cutinEl.classList.add("show"); });
    const center = centerOf(fighterEl(attack.attacker));
    spawnCanvasParticles(center.x, center.y, FX_PALETTES[attacker.classKey] || FX_PALETTES.buff, 58, {
      speed: 5.8, size: 5.2, life: 58, gravity: .06
    });
    await sleep(3100);
    cutinEl.classList.remove("show");
    speedLines.classList.remove("show");
    await sleep(180);
  }

  async function projectile(fromIndex, toIndex, type, options) {
    const opts = options || {};
    const from = centerOf(fighterEl(fromIndex));
    const to = centerOf(fighterEl(toIndex));
    const el = document.createElement("div");
    el.className = "projectile " + type + (opts.crit ? " crit-arrow" : "");
    el.style.left = from.x + "px";
    el.style.top = from.y + "px";
    fxLayer.append(el);
    playSound(type === "fireball" ? "fire" : type === "arrow" ? "bow"
      : type === "card" || type === "magic-card" ? "card"
      : type === "magic-star" || type === "dove" ? "magic"
      : type === "chip" ? "chip" : "whoosh");
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const arc = opts.arc !== undefined ? opts.arc :
      type === "coffin" ? -118 : type === "rock" ? -76 : type === "arrow" ? -26 : -42;
    const palette = type === "fireball" ? FX_PALETTES.fire :
      type === "ice" || type === "arcane" ? FX_PALETTES.mage :
      type === "arrow" ? FX_PALETTES.archer :
      type === "card" || type === "chip" ? FX_PALETTES.gambler :
      type === "magic-star" || type === "magic-card" || type === "dove" ? FX_PALETTES.magician :
      type === "rock" || type === "spike" ? FX_PALETTES.tank : FX_PALETTES.zombie;
    let trailActive = true;
    function trailFrame() {
      if (!trailActive) return;
      const arenaRect = arenaEl.getBoundingClientRect();
      const rect = el.getBoundingClientRect();
      spawnCanvasParticles(
        rect.left - arenaRect.left + rect.width / 2,
        rect.top - arenaRect.top + rect.height / 2,
        palette,
        type === "coffin" ? 2 : 4,
        { speed: .8, gravity: type === "fireball" ? -.04 : .03, size: type === "fireball" ? 5.5 : 4, life: 30, jitter: 12 }
      );
      requestAnimationFrame(trailFrame);
    }
    requestAnimationFrame(trailFrame);
    const angle = Math.atan2(dy, dx) * 180 / Math.PI;
    const frames = type === "arrow"
      ? [
          { transform: "translate(-50%,-50%) rotate(" + angle + "deg) scale(.8)", opacity: 0 },
          { transform: "translate(calc(-50% + " + dx * .5 + "px), calc(-50% + " + (dy * .5 + arc) + "px)) rotate(" + angle + "deg) scale(1.08)", opacity: 1, offset: .5 },
          { transform: "translate(calc(-50% + " + dx + "px), calc(-50% + " + dy + "px)) rotate(" + angle + "deg) scale(1)", opacity: 1 }
        ]
      : [
          { transform: "translate(-50%,-50%) scale(.55) rotate(0deg)", opacity: 0 },
          { transform: "translate(calc(-50% + " + dx * .48 + "px), calc(-50% + " + (dy * .48 + arc) + "px)) scale(1.22) rotate(190deg)", opacity: 1, offset: .52 },
          { transform: "translate(calc(-50% + " + dx + "px), calc(-50% + " + dy + "px)) scale(1.05) rotate(360deg)", opacity: 1 }
        ];
    const animation = el.animate(frames, {
      duration: scaledMs(opts.duration || (type === "coffin" ? 720 : type === "arrow" ? 340 : 540)),
      easing: type === "arrow" ? "cubic-bezier(.3,.6,.4,1)" : "cubic-bezier(.25,.7,.35,1)",
      fill: "forwards"
    });
    await animation.finished.catch(function () {});
    trailActive = false;
    el.remove();
  }

  async function slashEffect(targetIndex, className, rotation) {
    const center = centerOf(fighterEl(targetIndex));
    const el = document.createElement("div");
    el.className = "slash " + (className || "");
    el.style.left = center.x + "px";
    el.style.top = center.y + "px";
    fxLayer.append(el);
    playSound("slash");
    const angle = rotation === undefined ? -38 : rotation;
    const animation = el.animate([
      { transform: "translate(-50%,-50%) rotate(" + angle + "deg) scaleX(.15) scaleY(.7)", opacity: 0 },
      { transform: "translate(-50%,-50%) rotate(" + angle + "deg) scaleX(1.35) scaleY(1.25)", opacity: 1, offset: .32 },
      { transform: "translate(-50%,-50%) rotate(" + angle + "deg) scaleX(1.65) scaleY(.55)", opacity: 0 }
    ], { duration: scaledMs(460), easing: "ease-out" });
    await animation.finished.catch(function () {});
    el.remove();
  }

  async function hitReaction(targetIndex, damageEvent, effectClass) {
    const fighter = fighterEl(targetIndex);
    const amount = damageEvent ? damageEvent.amount : 0;
    const big = amount >= 20;
    fighter.classList.add("hit");
    arenaEl.classList.add("hit-stop");
    flashImpact(big ? "strong" : "");
    shockwaveRing(targetIndex, effectClass, 0);
    shockwaveRing(targetIndex, effectClass, 130);
    const palette = effectClass === "fire-particle" ? FX_PALETTES.fire :
      effectClass === "magic-particle" ? FX_PALETTES.mage :
      effectClass === "slash-particle" ? FX_PALETTES.assassin :
      effectClass === "arrow-particle" ? FX_PALETTES.archer :
      effectClass === "chip-particle" ? FX_PALETTES.gambler :
      effectClass === "magician-particle" ? FX_PALETTES.magician :
      effectClass === "poison-particle" ? FX_PALETTES.zombie : FX_PALETTES.tank;
    canvasBurstAt(targetIndex, palette, big ? 86 : 52, big ? 7.4 : 5.6);
    burst(targetIndex, effectClass, big ? 28 : 18);
    playSound(big ? "bigHit" : "hit");
    if (navigator.vibrate) navigator.vibrate(big ? [45, 35, 70] : 28);
    setTimeout(function () { arenaEl.classList.remove("hit-stop"); }, scaledMs(110));
    if (damageEvent) {
      floatingText(targetIndex, "-" + amount, big ? "big-damage" : "damage");
      if (damageEvent.shieldAbsorbed > 0) {
        setTimeout(function () {
          floatingText(targetIndex, "SD 吸收 " + damageEvent.shieldAbsorbed, "shield-text");
          playSound("shield");
        }, scaledMs(190));
      }
      if (damageEvent.revived) {
        setTimeout(function () {
          floatingText(targetIndex, "終極狂怒・復活", "revive-text");
          canvasBurstAt(targetIndex, FX_PALETTES.zombie, 90, 7);
          shockwaveRing(targetIndex, "poison-particle", 0);
          playSound("ultimate");
        }, scaledMs(340));
      }
    }
    await sleep(big ? 1150 : 1040);
    fighter.classList.remove("hit");
  }

  function buffText(attacker, roll, resultPlayer) {
    if (attacker.classKey === "mage" && roll >= 2) return "冰盾 " + [0,20,30,40,50,50][roll - 1] + "%";
    if (attacker.classKey === "tank" && roll >= 2 && roll <= 5) {
      const base = [0,1,2,3,4,0][roll - 1];
      return "SD +" + Math.round(base * (attacker.sdMult || 1) * (attacker.arenaSdMult || 1));
    }
    if (attacker.classKey === "tank" && roll === 6) return "反甲啟動";
    if (attacker.classKey === "assassin" && roll >= 2 && roll <= 5) return "隱形 " + [0,60,70,80,90,0][roll - 1] + "%";
    if (attacker.classKey === "assassin" && roll === 6) return "無敵";
    if (attacker.classKey === "archer" && roll === 6) return "弓箭護體 2 回合";
    if (attacker.classKey === "gambler" && roll === 6) {
      const layers = resultPlayer && resultPlayer.luckyStacks ? resultPlayer.luckyStacks.length : 1;
      return "歐皇上身 ×" + layers + "層・6點+" + layers * 10 + "%（3回合）";
    }
    if (attacker.classKey === "magician" && roll === 4) return "帽子戲法・敵攻30%反傷";
    if (attacker.classKey === "magician" && roll === 5) return "黃金骰子・下回合啟動";
    if (attacker.classKey === "magician" && roll === 6) return "彩虹骰子・下回合啟動";
    if (attacker.classKey === "zombieKing" && roll >= 2 && roll <= 5) return "屍變 HP +" + roll;
    return null;
  }


  async function animateGuardTick(event) {
    const fighter = fighterEl(event.target);
    fighter.classList.add("buffing");
    floatingText(event.target,
      "弓箭護體 +" + (event.shieldGain || 5) + " SD" + (event.healed > 0 ? " · HP +" + event.healed : "") + " · 減傷 20%",
      "guard-text");
    burst(event.target, "arrow-particle", 20);
    const center = centerOf(fighter);
    spawnCanvasParticles(center.x, center.y + 54, FX_PALETTES.archer, 48, {
      angle: -Math.PI / 2, spread: 1.7, speed: 2.6, upward: -2.8,
      gravity: -.04, size: 4.6, life: 52, jitter: 76
    });
    shockwaveRing(event.target, "arrow-particle", 0);
    playSound("shield");
    await sleep(1180);
    fighter.classList.remove("buffing");
  }

  async function animatePoison(event, resultState, token) {
    const cancelled = function () { return token !== undefined && token !== battleToken; };
    const view = JSON.parse(JSON.stringify(resultState));
    view.round = event.round;
    view.winner = null;
    view.players.forEach(function (player, index) {
      player.hp = event.startHp[index];
      player.dead = false;
    });
    renderRoundBadge(view);
    arenaEl.classList.add("poison-active", "poison-resolving");
    battleControls.classList.add("busy");
    playSound("poison");
    if (navigator.vibrate) navigator.vibrate([40, 40, 40]);
    await showBanner(
      "☠ 毒圈收縮",
      "第 " + event.round + " 回合結束 · 逐滴扣除 " + event.amount + " HP",
      1000,
      "poison-banner"
    );
    if (cancelled()) { arenaEl.classList.remove("poison-resolving"); return false; }
    updateHpVisual(view, true);
    [0, 1].forEach(function (index) {
      poisonCloud(index);
      fighterEl(index).classList.add("poisoned");
    });
    const interval = event.ticks <= 2 ? 430 :
      event.ticks <= 4 ? 330 :
      event.ticks <= 8 ? 230 :
      event.ticks <= 16 ? 145 :
      event.ticks <= 32 ? 98 : 66;
    for (let tick = 1; tick <= event.ticks; tick++) {
      view.players.forEach(function (player, index) {
        player.hp = Math.max(0, event.startHp[index] - tick);
      });
      updateHpVisual(view, true);
      roundPoison.textContent = "☠ 毒圈 -" + tick + " / " + event.amount;
      playSound("poisonTick");
      if (tick % 4 === 0 || tick === event.ticks) {
        [0, 1].forEach(function (index) { poisonCloud(index); });
      }
      await sleep(interval);
      if (cancelled()) {
        fighterEl(0).classList.remove("poisoned");
        fighterEl(1).classList.remove("poisoned");
        arenaEl.classList.remove("poison-resolving");
        return false;
      }
    }
    fighterEl(0).classList.remove("poisoned");
    fighterEl(1).classList.remove("poisoned");
    if (event.revived && event.revived.length) {
      await sleep(320);
      if (cancelled()) { arenaEl.classList.remove("poison-resolving"); return false; }
      view.players.forEach(function (player, index) { player.hp = event.endHp[index]; });
      updateHpVisual(view, true);
      event.revived.forEach(function (index) {
        floatingText(index, "終極狂怒・復活", "revive-text");
        canvasBurstAt(index, FX_PALETTES.zombie, 90, 7);
        shockwaveRing(index, "poison-particle", 0);
      });
      playSound("ultimate");
      await showBanner("殭屍復活！", "毒圈停止，剩餘毒傷不扣", 1050, "poison-banner");
    } else if (event.winner) {
      view.players.forEach(function (player, index) {
        if (event.endHp[index] <= 0) floatingText(index, "☠ 毒圈擊倒", "poison-text");
      });
      await sleep(1120);
    } else {
      [0, 1].forEach(function (index) {
        floatingText(index, "☠ -" + event.ticks, "poison-text");
      });
      await sleep(1020);
    }
    arenaEl.classList.remove("poison-resolving");
    return !cancelled();
  }

  // 毒霧擂台結算動畫：橫幅公布後雙方同時逐滴扣 2 HP（和毒圈同節奏）。
  async function animateArenaPoison(event, resultState, token) {
    const cancelled = function () { return token !== undefined && token !== battleToken; };
    const view = JSON.parse(JSON.stringify(resultState));
    view.round = event.round;
    view.winner = null;
    view.players.forEach(function (player, index) {
      player.hp = event.startHp[index];
      player.dead = false;
    });
    renderRoundBadge(view);
    battleControls.classList.add("busy");
    playSound("poison");
    if (navigator.vibrate) navigator.vibrate([30, 30, 30]);
    const immune = event.immune || [];
    await showBanner(
      "☠ 毒霧擂台",
      "第 " + event.round + " 回合結束 · 各受 " + event.amount + " 點毒傷害" +
        (immune.length ? " · 刺客天生麗質免疫" : ""),
      1000,
      "poison-banner"
    );
    if (cancelled()) return false;
    updateHpVisual(view, true);
    [0, 1].forEach(function (index) {
      if (immune.indexOf(index) >= 0) {
        floatingText(index, "天生麗質 · 免疫毒霧", "immune-text");
        burst(index, "immune-particle", 16);
      } else {
        poisonCloud(index);
        fighterEl(index).classList.add("poisoned");
      }
    });
    for (let tick = 1; tick <= event.ticks; tick++) {
      view.players.forEach(function (player, index) {
        player.hp = immune.indexOf(index) >= 0
          ? event.startHp[index]
          : Math.max(0, event.startHp[index] - tick);
      });
      updateHpVisual(view, true);
      playSound("poisonTick");
      await sleep(430);
      if (cancelled()) {
        fighterEl(0).classList.remove("poisoned");
        fighterEl(1).classList.remove("poisoned");
        return false;
      }
    }
    fighterEl(0).classList.remove("poisoned");
    fighterEl(1).classList.remove("poisoned");
    view.players.forEach(function (player, index) { player.hp = event.endHp[index]; });
    updateHpVisual(view, true);
    if (event.revived && event.revived.length) {
      event.revived.forEach(function (index) {
        floatingText(index, "終極狂怒・復活", "revive-text");
        canvasBurstAt(index, FX_PALETTES.zombie, 90, 7);
        shockwaveRing(index, "poison-particle", 0);
      });
      playSound("ultimate");
      await showBanner("殭屍復活！", "毒霧停止，剩餘毒傷不扣", 1050, "poison-banner");
    } else if (event.winner) {
      view.players.forEach(function (player, index) {
        if (event.endHp[index] <= 0) floatingText(index, "☠ 毒霧擊倒", "poison-text");
      });
      await sleep(1120);
    } else {
      [0, 1].forEach(function (index) {
        if (immune.indexOf(index) < 0) {
          floatingText(index, "☠ -" + event.ticks, "poison-text");
        }
      });
      await sleep(1020);
    }
    return !cancelled();
  }

  async function animateTurn(snapshot, events, token, finalState) {
    const resultState = finalState || state;
    const cancelled = function () { return token !== undefined && token !== battleToken; };
    const attack = events.find(function (event) { return event.type === "attack"; });
    if (!attack) return;
    const attacker = snapshot.players[attack.attacker];
    const attackerEl = fighterEl(attack.attacker);
    const defenderEl = fighterEl(attack.defender);
    const immune = events.find(function (event) { return event.type === "immune"; });
    const damageEvents = events.filter(function (event) { return event.type === "damage"; });
    const mainDamage = damageEvents.find(function (event) { return event.source === "骰子傷害"; });

    arenaEl.classList.add("fx-" + attack.classKey);
    resizeFxCanvas();
    startAmbientParticles();

    if (attack.roll === 6) {
      await showCutin(attacker, attack);
    } else {
      await showBanner(
        attacker.label + " " + attacker.className + " 擲出 " + attack.roll + " 點",
        attack.skill + " · 傷害 " + attack.baseDamage +
          (attack.critMultiplier > 1 ? " · 命中要害 " + (attack.critMultiplier * 100) + "%" : ""),
        1600
      );
    }

    if (cancelled()) return;

    const goldDiceEvent = events.find(function (event) { return event.type === "goldDice"; });
    if (goldDiceEvent) {
      floatingText(goldDiceEvent.target,
        goldDiceEvent.actual > 0 ? "✨ 黃金骰子・HP +" + goldDiceEvent.actual
          : "✨ 黃金骰子・HP 已滿",
        "gold-dice-text");
      burst(goldDiceEvent.target, "buff-particle", 22);
      canvasBurstAt(goldDiceEvent.target, FX_PALETTES.buff, 56, 5);
      shockwaveRing(goldDiceEvent.target, "buff-particle", 0);
      playSound("magic");
      await sleep(1150);
      if (cancelled()) return;
    }
    const rainbowDiceEvent = events.find(function (event) { return event.type === "rainbowDice"; });
    if (rainbowDiceEvent) {
      floatingText(rainbowDiceEvent.target,
        "🌈 彩虹骰子・SD +" + rainbowDiceEvent.sdGain +
          "・減傷 " + Math.round(rainbowDiceEvent.reduction * 100) + "%",
        "rainbow-dice-text");
      burst(rainbowDiceEvent.target, "magician-particle", 24);
      canvasBurstAt(rainbowDiceEvent.target, FX_PALETTES.magician, 64, 5.4);
      shockwaveRing(rainbowDiceEvent.target, "magician-particle", 0);
      playSound("magic");
      await sleep(1200);
      if (cancelled()) return;
    }

    await chargeEffect(attack.attacker, attack.classKey, attack.roll);
    if (cancelled()) return;
    attackerEl.classList.add("attacking", "attack-" + attack.classKey);
    if (attack.roll === 6) arenaEl.classList.add("ultimate");
    speedLines.classList.add("show");

    if (attack.missed) {
      smokeCloud(attack.attacker);
      playSound("smoke");
      floatingText(attack.attacker, attack.mistPenalty
        ? "破土迷霧 · 命中率 -60% · 落空"
        : attack.arenaMissed
          ? "🌫️ 煙霧擂台 · 命中率 -20% · 落空"
          : "煙霧干擾 · 命中率 -" + Math.round(attack.smokePenalty * 100) + "% · 落空",
        attack.mistPenalty ? "mist-text" : "smoke-text");
      await sleep(1280);
    } else if (attack.classKey === "mage") {
      if (attack.roll === 6) {
        await Promise.all([
          projectile(attack.attacker, attack.defender, "fireball"),
          sleep(130).then(function () { return projectile(attack.attacker, attack.defender, "ice"); }),
          sleep(260).then(function () { return projectile(attack.attacker, attack.defender, "arcane"); })
        ]);
      } else {
        await Promise.all([
          projectile(attack.attacker, attack.defender, "arcane"),
          sleep(150).then(function () { return projectile(attack.attacker, attack.defender, attack.roll >= 3 ? "ice" : "arcane"); })
        ]);
      }
    } else if (attack.classKey === "tank") {
      groundCrack(attack.attacker);
      await sleep(300);
      await Promise.all([
        projectile(attack.attacker, attack.defender, "rock"),
        sleep(120).then(function () { return projectile(attack.attacker, attack.defender, "rock"); }),
        sleep(240).then(function () { return slashEffect(attack.defender, "shockwave", 0); })
      ]);
      groundCrack(attack.defender);
    } else if (attack.classKey === "archer") {
      await projectile(attack.attacker, attack.defender, "arrow", {
        duration: attack.critMultiplier > 1 ? 300 : 360,
        arc: -30,
        crit: attack.critMultiplier > 1
      });
      if (attack.critMultiplier > 1 && !immune) {
        floatingText(attack.defender, "命中要害 " + (attack.critMultiplier * 100) + "%！", "crit-text");
        burst(attack.defender, "buff-particle", 26);
        canvasBurstAt(attack.defender, FX_PALETTES.buff, 72, 6.4);
        shockwaveRing(attack.defender, "buff-particle", 0);
        flashImpact("strong");
        arenaEl.classList.add("shake");
        setTimeout(function () { arenaEl.classList.remove("shake"); }, scaledMs(520));
        playSound("crit");
        if (navigator.vibrate) navigator.vibrate([35, 30, 60]);
        await sleep(960);
      }
    } else if (attack.classKey === "assassin") {
      afterimage(attack.attacker, 0);
      afterimage(attack.attacker, 120);
      afterimage(attack.attacker, 240);
      await sleep(300);
      await slashEffect(attack.defender, "assassin-slash", -42);
      await slashEffect(attack.defender, "assassin-slash", 28);
      if (attack.roll >= 5) await slashEffect(attack.defender, "assassin-slash", -8);
    } else if (attack.classKey === "gambler") {
      if (attack.roll === 6) {
        await Promise.all([
          projectile(attack.attacker, attack.defender, "card"),
          sleep(120).then(function () { return projectile(attack.attacker, attack.defender, "chip"); }),
          sleep(240).then(function () { return projectile(attack.attacker, attack.defender, "card"); }),
          sleep(360).then(function () { return projectile(attack.attacker, attack.defender, "chip"); })
        ]);
        canvasBurstAt(attack.defender, FX_PALETTES.gambler, 80, 6.6);
        playSound("chip");
      } else {
        await Promise.all([
          projectile(attack.attacker, attack.defender, "card"),
          sleep(140).then(function () { return projectile(attack.attacker, attack.defender, "chip"); })
        ]);
      }
    } else if (attack.classKey === "magician") {
      if (attack.roll === 6) {
        await Promise.all([
          projectile(attack.attacker, attack.defender, "magic-star"),
          sleep(130).then(function () { return projectile(attack.attacker, attack.defender, "dove"); }),
          sleep(260).then(function () { return projectile(attack.attacker, attack.defender, "magic-card"); }),
          sleep(390).then(function () { return projectile(attack.attacker, attack.defender, "magic-star"); })
        ]);
        canvasBurstAt(attack.defender, FX_PALETTES.magician, 80, 6.6);
        playSound("magic");
      } else {
        await Promise.all([
          projectile(attack.attacker, attack.defender, "magic-star"),
          sleep(150).then(function () { return projectile(attack.attacker, attack.defender, "magic-card"); })
        ]);
      }
    } else if (attack.classKey === "zombie" && attack.roll >= 5) {
      poisonCloud(attack.attacker);
      await targetMarker(attack.defender);
      await projectile(attack.attacker, attack.defender, "coffin");
      playSound("coffin");
      groundCrack(attack.defender);
      poisonCloud(attack.defender);
    } else {
      poisonCloud(attack.attacker);
      await sleep(280);
      await slashEffect(attack.defender, "claw", -34);
      await slashEffect(attack.defender, "claw", 24);
    }

    speedLines.classList.remove("show");
    if (cancelled()) return;

    const decoyHitEvent = events.find(function (event) { return event.type === "decoyHit"; });
    const hatTrickEvent = events.find(function (event) { return event.type === "hatTrick"; });
    if (decoyHitEvent) {
      defenderEl.classList.add("dodging");
      floatingText(attack.defender,
        decoyHitEvent.decoyDown
          ? "🪄 替身擋下 -" + decoyHitEvent.amount + "・替身消失！"
          : "🪄 替身擋下 -" + decoyHitEvent.amount + "・替身剩 " + decoyHitEvent.decoyHpAfter,
        "decoy-text");
      burst(attack.defender, "magician-particle", 26);
      canvasBurstAt(attack.defender, FX_PALETTES.magician, 72, 6);
      shockwaveRing(attack.defender, "magician-particle", 0);
      shockwaveRing(attack.defender, "magician-particle", 150);
      flashImpact(decoyHitEvent.decoyDown ? "strong" : "");
      playSound("magic");
      if (navigator.vibrate) navigator.vibrate(30);
      await sleep(1250);
      defenderEl.classList.remove("dodging");
    } else if (hatTrickEvent) {
      defenderEl.classList.add("dodging");
      floatingText(attack.defender, "🎩 帽子戲法！打到自己", "hat-text");
      burst(attack.defender, "magician-particle", 24);
      canvasBurstAt(attack.defender, FX_PALETTES.magician, 66, 5.8);
      shockwaveRing(attack.defender, "magician-particle", 0);
      playSound("magic");
      await sleep(1150);
      defenderEl.classList.remove("dodging");
    } else if (immune) {
      defenderEl.classList.add("dodging");
      floatingText(attack.defender, "免傷", "immune-text");
      burst(attack.defender, "immune-particle", 18);
      canvasBurstAt(attack.defender, FX_PALETTES.immune, 54, 5.2);
      shockwaveRing(attack.defender, "immune-particle", 0);
      shockwaveRing(attack.defender, "immune-particle", 150);
      playSound("immune");
      await sleep(1180);
      defenderEl.classList.remove("dodging");
    } else if (mainDamage) {
      if (attack.baseDamage >= 15 || attack.roll === 6) {
        arenaEl.classList.add("shake");
        setTimeout(function () { arenaEl.classList.remove("shake"); }, scaledMs(520));
      }
      const effect = attack.classKey === "mage" ? "magic-particle" :
        attack.classKey === "tank" ? "rock-particle" :
        attack.classKey === "archer" ? "arrow-particle" :
        attack.classKey === "gambler" ? "chip-particle" :
        attack.classKey === "magician" ? "magician-particle" :
        attack.classKey === "assassin" ? "slash-particle" : "poison-particle";
      await hitReaction(attack.defender, mainDamage, effect);
    }

    if (cancelled()) return;
    attackerEl.classList.remove("attacking", "attack-" + attack.classKey);
    arenaEl.classList.remove("ultimate", "fx-" + attack.classKey);

    const stunApplied = events.find(function (event) { return event.type === "stunApplied"; });
    if (stunApplied && !immune) {
      floatingText(stunApplied.target, "眩暈 " + stunApplied.turns + " 回合", "stun-text");
      canvasBurstAt(stunApplied.target, FX_PALETTES.buff, 38, 4.4);
      await sleep(960);
    }

    const venomApplied = events.find(function (event) { return event.type === "venomApplied"; });
    if (venomApplied && !immune) {
      floatingText(venomApplied.target, "毒箭 · 中毒 2 回合", "venom-text");
      poisonCloud(venomApplied.target);
      playSound("venom");
      await sleep(1020);
    }
    const venomImmune = events.find(function (event) { return event.type === "venomImmune"; });
    if (venomImmune && !immune) {
      floatingText(venomImmune.target, "天生麗質 · 免疫毒箭", "immune-text");
      burst(venomImmune.target, "immune-particle", 16);
      playSound("immune");
      await sleep(1020);
    }
    const cheatImmune = events.find(function (event) {
      return event.type === "cheat" && event.defenderImmune;
    });
    if (cheatImmune && !immune) {
      floatingText(cheatImmune.defender, "天生麗質 · 免疫出老千", "immune-text");
      burst(cheatImmune.defender, "immune-particle", 16);
      playSound("immune");
      await sleep(1020);
      if (!cheatImmune.caught) {
        floatingText(cheatImmune.attacker, "出老千成功・未被發現", "cheat-ok-text");
        burst(cheatImmune.attacker, "chip-particle", 18);
        canvasBurstAt(cheatImmune.attacker, FX_PALETTES.gambler, 46, 4.6);
        playSound("chip");
        await sleep(1120);
      }
    }
    const smokeApplied = events.find(function (event) { return event.type === "smokeApplied"; });
    if (smokeApplied && !immune) {
      floatingText(smokeApplied.target,
        "煙霧箭 · 命中率 -" + Math.round(smokeApplied.penalty * 100) + "%", "smoke-text");
      smokeCloud(smokeApplied.target);
      playSound("smoke");
      await sleep(1060);
    }

    const mistApplied = events.find(function (event) { return event.type === "mistApplied"; });
    if (mistApplied && !immune) {
      floatingText(mistApplied.target, "破土迷霧 · 命中率 -60%・二回合", "mist-text");
      smokeCloud(mistApplied.target);
      poisonCloud(mistApplied.target);
      playSound("smoke");
      await sleep(1120);
    }

    // 回合結束事件（毒霧擂台、毒圈）依發生順序播放；其後才發生的
    // 灼燒／中毒／護體（下一回合開始）延後到回合結束動畫之後。
    const roundEndEvents = events.filter(function (event) {
      return event.type === "poison" || event.type === "arenaPoison";
    });
    const firstRoundEndIndex = roundEndEvents.length ? events.indexOf(roundEndEvents[0]) : -1;
    const deferredTicks = [];
    for (const event of damageEvents) {
      if (event === mainDamage) continue;
      if ((event.source === "灼燒傷害" || event.source === "毒箭傷害") &&
          firstRoundEndIndex >= 0 && events.indexOf(event) > firstRoundEndIndex) {
        deferredTicks.push(event);
        continue;
      }
      if (event.source === "火槍傷害") {
        await Promise.all([
          projectile(attack.attacker, attack.defender, "fireball"),
          sleep(140).then(function () { return projectile(attack.attacker, attack.defender, "fireball"); })
        ]);
        await hitReaction(event.target, event, "fire-particle");
        floatingText(event.target, "灼燒 5 回合", "burn-text");
        poisonCloud(event.target);
        await sleep(880);
      } else if (event.source === "出老千傷害") {
        const cheatEvent = events.find(function (item) { return item.type === "cheat"; });
        fighterEl(event.target).classList.add("hit");
        floatingText(event.target, "出老千 -" + event.amount + " HP", "cheat-text");
        burst(event.target, "chip-particle", 22);
        canvasBurstAt(event.target, FX_PALETTES.gambler, 58, 5.2);
        shockwaveRing(event.target, "chip-particle", 0);
        playSound("card");
        if (navigator.vibrate) navigator.vibrate(32);
        await sleep(1120);
        fighterEl(event.target).classList.remove("hit");
        if (event.revived) {
          floatingText(event.target, "終極狂怒・復活", "revive-text");
          canvasBurstAt(event.target, FX_PALETTES.zombie, 90, 7);
          playSound("ultimate");
          await sleep(1020);
        } else if (cheatEvent && !cheatEvent.caught) {
          floatingText(attack.attacker, "出老千成功・未被發現", "cheat-ok-text");
          burst(attack.attacker, "chip-particle", 18);
          canvasBurstAt(attack.attacker, FX_PALETTES.gambler, 46, 4.6);
          playSound("chip");
          await sleep(1120);
        }
      } else if (event.source === "被發現傷害") {
        fighterEl(event.target).classList.add("hit");
        floatingText(event.target, "被發現！自身 -5 HP", "caught-text");
        burst(event.target, "slash-particle", 24);
        canvasBurstAt(event.target, FX_PALETTES.assassin, 62, 5.4);
        shockwaveRing(event.target, "slash-particle", 0);
        flashImpact("strong");
        playSound("caught");
        if (navigator.vibrate) navigator.vibrate([40, 30, 60]);
        await sleep(1220);
        fighterEl(event.target).classList.remove("hit");
      } else if (event.source === "帽子戲法傷害") {
        await hitReaction(event.target, event, "magician-particle");
        if (event.revived) {
          floatingText(event.target, "終極狂怒・復活", "revive-text");
          canvasBurstAt(event.target, FX_PALETTES.zombie, 90, 7);
          playSound("ultimate");
          await sleep(1020);
        }
      } else if (event.source === "反甲傷害") {
        floatingText(attack.defender, "反甲", "reflect-text");
        shockwaveRing(attack.defender, "rock-particle", 0);
        await Promise.all([
          projectile(attack.defender, attack.attacker, "spike"),
          sleep(130).then(function () { return projectile(attack.defender, attack.attacker, "spike"); })
        ]);
        await hitReaction(event.target, event, "rock-particle");
      } else if (event.source === "灼燒傷害") {
        burst(event.target, "fire-particle", 20);
        canvasBurstAt(event.target, FX_PALETTES.fire, 58, 4.8);
        floatingText(event.target, "灼燒 -" + event.amount, "burn-text");
        playSound("fire");
        await sleep(1120);
      } else if (event.source === "毒箭傷害") {
        burst(event.target, "poison-particle", 20);
        canvasBurstAt(event.target, FX_PALETTES.zombie, 54, 4.6);
        poisonCloud(event.target);
        floatingText(event.target, "中毒 -" + event.amount, "venom-text");
        if (event.revived) {
          setTimeout(function () {
            floatingText(event.target, "終極狂怒・復活", "revive-text");
            canvasBurstAt(event.target, FX_PALETTES.zombie, 90, 7);
          }, scaledMs(320));
        }
        playSound("venom");
        await sleep(1140);
      }
    }

    if (cancelled()) return;
    const buff = buffText(attacker, attack.roll, resultState.players[attack.attacker]);
    if (buff && !attack.missed && !resultState.players[attack.attacker].dead) {
      attackerEl.classList.add("buffing");
      floatingText(attack.attacker, buff, "buff-text");
      burst(attack.attacker, "buff-particle", 20);
      const center = centerOf(attackerEl);
      spawnCanvasParticles(center.x, center.y + 54, FX_PALETTES.buff, 52, {
        angle: -Math.PI / 2, spread: 1.7, speed: 2.6, upward: -2.8,
        gravity: -.04, size: 4.6, life: 52, jitter: 76
      });
      shockwaveRing(attack.attacker, "buff-particle", 0);
      playSound("shield");
      await sleep(1120);
      attackerEl.classList.remove("buffing");
    }

    const guardTicks = events.filter(function (event) { return event.type === "guardTick"; });
    const earlyGuardTicks = guardTicks.filter(function (event) {
      return firstRoundEndIndex < 0 || events.indexOf(event) < firstRoundEndIndex;
    });
    const deferredGuardTicks = guardTicks.filter(function (event) {
      return firstRoundEndIndex >= 0 && events.indexOf(event) > firstRoundEndIndex;
    });
    for (const guardTick of earlyGuardTicks) {
      await animateGuardTick(guardTick);
      if (cancelled()) return;
    }

    for (const gamblerReroll of events.filter(function (event) { return event.type === "gamblerReroll"; })) {
      floatingText(gamblerReroll.target, "賭性堅強・重骰 +1（×" + gamblerReroll.rerolls + "）", "gambler-text");
      burst(gamblerReroll.target, "chip-particle", 20);
      canvasBurstAt(gamblerReroll.target, FX_PALETTES.gambler, 46, 4.8);
      playSound("chip");
      await sleep(1120);
      if (cancelled()) return;
    }

    for (const luckyExpired of events.filter(function (event) { return event.type === "luckyExpired"; })) {
      if (!resultState.winner) {
        floatingText(luckyExpired.target,
          luckyExpired.layers > 0
            ? "歐皇到期・剩 " + luckyExpired.layers + " 層"
            : "歐皇上身結束",
          "gambler-text");
        await sleep(1020);
        if (cancelled()) return;
      }
    }

    for (const bossReroll of events.filter(function (event) { return event.type === "bossReroll"; })) {
      floatingText(bossReroll.target, "重蹈覆轍・重骰 +1（×" + bossReroll.rerolls + "）", "mist-text");
      burst(bossReroll.target, "poison-particle", 20);
      canvasBurstAt(bossReroll.target, FX_PALETTES.zombieKing, 46, 4.8);
      playSound("shield");
      await sleep(1120);
      if (cancelled()) return;
    }

    const stunSkips = events.filter(function (event) { return event.type === "stunSkip"; });
    for (const stunSkip of stunSkips) {
      const player = resultState.players[stunSkip.target];
      await showBanner(player.label + " " + player.className + " 眩暈", "跳過本回合", 760);
      if (cancelled()) return;
    }

    if (events.some(function (event) { return event.type === "poisonWarning"; })) {
      playSound("poison");
      await showBanner("⚠ 毒圈即將來襲", "第 5 回合結束開始扣 1 HP，之後每回合倍增", 1200, "poison-banner");
      if (cancelled()) return;
    }
    if (events.some(function (event) { return event.type === "poisonActive"; })) {
      playSound("poison");
      await showBanner("☠ 毒圈降臨", "本回合結束各扣 1 HP（刺客也照常扣）", 1100, "poison-banner");
      if (cancelled()) return;
    }
    for (const roundEndEvent of roundEndEvents) {
      const finished = roundEndEvent.type === "arenaPoison"
        ? await animateArenaPoison(roundEndEvent, resultState, token)
        : await animatePoison(roundEndEvent, resultState, token);
      if (!finished) return;
    }
    for (const guardTick of deferredGuardTicks) {
      await animateGuardTick(guardTick);
      if (cancelled()) return;
    }
    for (const event of deferredTicks) {
      if (event.source === "毒箭傷害") {
        burst(event.target, "poison-particle", 20);
        canvasBurstAt(event.target, FX_PALETTES.zombie, 54, 4.6);
        poisonCloud(event.target);
        floatingText(event.target, "中毒 -" + event.amount, "venom-text");
        playSound("venom");
      } else {
        burst(event.target, "fire-particle", 20);
        canvasBurstAt(event.target, FX_PALETTES.fire, 58, 4.8);
        floatingText(event.target, "灼燒 -" + event.amount, "burn-text");
        playSound("fire");
      }
      await sleep(1120);
      if (cancelled()) return;
    }

    if (cancelled()) return;
    updateHpVisual(resultState);
    await sleep(roundEndEvents.length ? 650 : damageEvents.length ? 980 : 520);

    if (resultState.winner && resultState.winner !== "draw") {
      const winnerIndex = resultState.players.findIndex(function (player) { return player.label === resultState.winner; });
      if (winnerIndex >= 0) {
        fighterEl(winnerIndex).classList.add("victory");
        canvasBurstAt(winnerIndex, FX_PALETTES.buff, 110, 7.6);
        shockwaveRing(winnerIndex, "buff-particle", 0);
        shockwaveRing(winnerIndex, "buff-particle", 220);
      }
      if ((mode !== "adventure" && mode !== "endless") || winnerIndex === 0) {
        confettiRain();
        playSound("victory");
      }
      await sleep(1400);
    } else if (resultState.winner === "draw") {
      confettiRain();
      await sleep(1150);
    }
  }

  function randomPlayableClass() {
    return PLAYABLE_CLASSES[Math.floor(Math.random() * PLAYABLE_CLASSES.length)];
  }

  function resolveComputerClass() {
    return computerChoice === "random" ? randomPlayableClass() : computerChoice;
  }

  function resolveBattleClasses() {
    if (mode === "pvp") {
      return pvpStyle === "random"
        ? [lotterySelections[0], lotterySelections[1]]
        : [selected[0], selected[1]];
    }
    return [
      pveChoice === "random" ? randomPlayableClass() : pveChoice,
      resolveComputerClass()
    ];
  }

  function syncPauseMenu() {
    pauseTitle.textContent = "暫停";
    resumeBtn.textContent = "繼續遊戲";
    restartBtn.hidden = false;
    // 無盡暫停選單：繼續／重新開始無盡／回主選單（不另設重新選角）。
    reselectBtn.hidden = mode === "endless";
    restartBtn.textContent = mode === "adventure" ? "重打本關"
      : mode === "endless" ? "重新開始無盡" : "同職業重賽";
    reselectBtn.textContent = mode === "adventure" ? "重新闖關"
      : mode === "pvp" && pvpStyle === "random" ? "重新抽角色" : "重新選職業";
    battleMenuBtn.textContent = "回主選單";
  }

  function setPaused(value) {
    paused = value;
    pauseOverlay.hidden = !value;
    arenaEl.classList.toggle("paused", paused);
    if (!value) logBox.hidden = true;
    syncPauseMenu();
    applyMusicVolume(.45);
  }

  function prepareBattleScreen() {
    battleToken += 1;
    cancelRerollDecision();
    cancelBuffChoice();
    rolling = false;
    coinTossing = false;
    arenaRevealing = false;
    hideCoinToss();
    stageIntroEl.hidden = true;
    stageIntroEl.classList.remove("leaving");
    stageResultEl.hidden = true;
    buffChoiceEl.hidden = true;
    endlessCardChoiceEl.hidden = true;
    paused = false;
    pauseOverlay.hidden = true;
    logBox.hidden = true;
    arenaEl.classList.remove("paused", "poison-warning", "poison-active", "poison-resolving");
    showScreen("battle");
    fxLayer.replaceChildren();
    canvasParticles = [];
    diceEl.classList.remove("rolling", "landed", "dice-gold", "dice-rainbow");
    battleControls.classList.remove("rolling-dice", "deciding");
    hideRerollPanel();
    setDiceFace(6, false);
    syncPauseMenu();
    resizeFxCanvas();
    startAmbientParticles();
    return battleToken;
  }

  function beginBattle(useSameClasses, force, explicitClasses, options) {
    if (rolling && !force) return;
    const opts = options || {};
    if (explicitClasses) {
      battleClasses = explicitClasses.slice();
    } else if (!useSameClasses) {
      battleClasses = resolveBattleClasses();
    }
    if (!battleClasses[0] || !battleClasses[1]) return;
    ensureAudio();
    state = startGame(
      battleClasses[0],
      battleClasses[1],
      opts.labels || (mode === "pve" ? ["你", "電腦"] : ["P1", "P2"]),
      undefined,
      { modifiers: opts.modifiers, logLine: opts.logLine }
    );
    const token = prepareBattleScreen();
    const bossBattle = Boolean(opts.intro && opts.intro.boss) ||
      battleClasses.indexOf("zombieKing") !== -1;
    setMusicTrack(bossBattle ? "boss" : "battle");
    startMusic();
    coinTossing = true;
    renderBattle(state);
    if (opts.intro) {
      runStageIntro(opts.intro, token);
    } else {
      runArenaReveal(token);
    }
  }

  // 開打前先公布本場擂台（外觀已換景），看清楚事件後才丟硬幣決定先攻。
  async function runArenaReveal(token) {
    const arena = arenaInfo(state);
    arenaRevealing = true;
    renderBattle(state);
    playSound(arena.key === "poison" ? "poison"
      : arena.key === "lightning" ? "thunder"
      : arena.key === "smoke" ? "smoke"
      : arena.key === "diamond" ? "crit" : "coinLand");
    if (arena.key === "diamond") {
      canvasBurstAt(0, FX_PALETTES.diamond, 60, 6);
      canvasBurstAt(1, FX_PALETTES.diamond, 60, 6);
    } else if (arena.key === "poison") {
      poisonCloud(0);
      poisonCloud(1);
    } else if (arena.key === "smoke") {
      smokeCloud(0);
      smokeCloud(1);
    }
    if (navigator.vibrate && arena.key !== "classic") navigator.vibrate(30);
    await showBanner(
      arena.icon + " " + arena.name,
      "出現率 " + Math.round(arena.chance * 100) + "% · " + arena.desc,
      arena.key === "classic" ? 900 : 1500,
      arena.key === "classic" ? "" : "arena-banner-" + arena.key
    );
    if (token !== battleToken) return;
    arenaRevealing = false;
    runCoinToss(token);
  }

  // 闖關每關登場提示，之後公布擂台、再丟硬幣決定先攻。
  async function runStageIntro(intro, token) {
    document.querySelector("#stage-intro-panel").classList.toggle("boss-panel", Boolean(intro.boss));
    document.querySelector("#stage-intro-kicker").textContent = intro.kicker || "闖關模式";
    document.querySelector("#stage-intro-title").textContent = intro.title;
    document.querySelector("#stage-intro-text").textContent = intro.text;
    stageIntroEl.classList.remove("leaving");
    stageIntroEl.hidden = false;
    playSound(intro.boss ? "ultimate" : "coinLand");
    if (intro.boss && navigator.vibrate) navigator.vibrate([60, 40, 90]);
    renderBattle(state);
    await sleep(intro.boss ? 3700 : 3200);
    if (token !== battleToken) return;
    stageIntroEl.classList.add("leaving");
    await sleep(230);
    if (token !== battleToken) return;
    stageIntroEl.hidden = true;
    stageIntroEl.classList.remove("leaving");
    runArenaReveal(token);
  }

  function renderAdventureClassOptions() {
    const container = document.querySelector("#adventure-class-list");
    container.replaceChildren();
    PLAYABLE_CLASSES.forEach(function (key) {
      container.append(makeClassOption(
        key, adventureChoice === key, "adventure-select-" + key,
        function () {
          if (adventureDrawing || autoDrawRunning) return;
          adventureChoice = key;
          renderAdventureSetup();
        }
      ));
    });
  }

  function renderAdventureSetup() {
    const choose = adventureStyle === "choose";
    document.querySelectorAll("[data-adventure-style]").forEach(function (button) {
      button.classList.toggle("selected", button.dataset.adventureStyle === adventureStyle);
    });
    document.querySelector("#adventure-subtitle").textContent = choose
      ? "選角闖關：挑一個職業整輪固定使用（殭屍王不能選）；連打三關，每關結束血量重置、滿血進下一關，重骰每關重置 2 次，丟硬幣決定先攻，毒圈照常；每回合開始 BUFF 二選一，傷害BUFF整輪累積。"
      : "隨機闖關：按「開始闖關」後抽獎機會自動抽你的職業、整輪固定不換；連打三關，每關結束血量重置、滿血進下一關，重骰每關重置 2 次，丟硬幣決定先攻，毒圈照常；每回合開始 BUFF 二選一，傷害BUFF整輪累積。";
    document.querySelector("#adventure-choose-panel").hidden = !choose;
    document.querySelector("#adventure-card").hidden = choose;
    if (choose) renderAdventureClassOptions();
    const key = adventure ? adventure.playerClass : null;
    const machine = document.querySelector("#adventure-card .lottery-machine");
    const startAdventureBtn = document.querySelector("#adventure-start-btn");
    setLotteryMachine("adventure", key,
      adventureDrawing ? "自動抽獎中…" : key ? CLASSES[key].name + "・HP " + CLASSES[key].hp : "等待開始");
    machine.classList.toggle("drawing", adventureDrawing);
    machine.classList.toggle("drawn", Boolean(key) && !adventureDrawing);
    startAdventureBtn.disabled = adventureDrawing || autoDrawRunning;
    startAdventureBtn.textContent = adventureDrawing
      ? "自動抽職業中…"
      : choose
        ? "以" + CLASSES[adventureChoice].name + "開始闖關"
        : key
          ? "抽到" + CLASSES[key].name + "（整輪固定），進入第一關！"
          : "開始闖關・自動抽職業";
  }

  function startAdventureSetup() {
    autoDrawToken += 1;
    autoDrawRunning = false;
    mode = "adventure";
    adventure = {
      playerClass: null, stage: 1, enemyClass: null,
      buffDmgPct: 0, buffDmgPctAtStageStart: 0, buffRound: 0
    };
    adventureDrawing = false;
    renderAdventureSetup();
    showScreen("adventure");
  }

  async function drawAdventureClass(token) {
    if (!adventure || adventure.playerClass || adventureDrawing) return false;
    const result = PLAYABLE_CLASSES[Math.floor(Math.random() * PLAYABLE_CLASSES.length)];
    adventureDrawing = true;
    renderAdventureSetup();
    const machine = document.querySelector("#adventure-card .lottery-machine");
    await animateLotteryMachine("adventure", result, machine, false, token);
    if (token !== autoDrawToken || mode !== "adventure" || !adventure) return false;
    adventure.playerClass = result;
    adventureDrawing = false;
    renderAdventureSetup();
    return true;
  }

  // 選角闖關直接以選定職業進第一關；隨機闖關按開始才抽，
  // 抽獎機自動抽職業，抽完停一下看結果就進第一關。
  async function startAdventure() {
    if (!adventure || adventureDrawing || autoDrawRunning) return;
    ensureAudio();
    if (adventureStyle === "choose") {
      adventure.playerClass = adventureChoice;
      beginAdventureStage(1, false);
      return;
    }
    if (adventure.playerClass) {
      beginAdventureStage(1, false);
      return;
    }
    autoDrawRunning = true;
    const token = ++autoDrawToken;
    const drawn = await drawAdventureClass(token);
    if (!drawn || token !== autoDrawToken || adventureEl.hidden) return;
    await sleep(2350);
    if (token !== autoDrawToken || adventureEl.hidden || !adventure || !adventure.playerClass) return;
    beginAdventureStage(1, false);
    autoDrawRunning = false;
    renderAdventureSetup();
  }

  function beginAdventureStage(stage, keepEnemy, retry) {
    if (!adventure || !adventure.playerClass) return;
    // 傷害BUFF 整輪累積；重打本關回到進入本關時的數值，避免刷 BUFF。
    if (retry) {
      adventure.buffDmgPct = adventure.buffDmgPctAtStageStart;
    } else {
      adventure.buffDmgPctAtStageStart = adventure.buffDmgPct;
    }
    adventure.buffRound = 0;
    adventure.stage = stage;
    const enemyClass = stage === 3 ? "zombieKing"
      : keepEnemy && adventure.enemyClass
        ? adventure.enemyClass
        : PLAYABLE_CLASSES[Math.floor(Math.random() * PLAYABLE_CLASSES.length)];
    adventure.enemyClass = enemyClass;
    const playerNameText = CLASSES[adventure.playerClass].name;
    const enemyNameText = CLASSES[enemyClass].name;
    const intros = [
      {
        title: "第一關・簡單",
        text: "你（" + playerNameText + "）對上敵方隨機職業「" + enemyNameText +
          "」，正常強度。每回合開始可以二選一 BUFF，丟硬幣決定先攻！"
      },
      {
        title: "第二關・困難",
        text: "敵方隨機職業「" + enemyNameText + "」受到困難強化：所有傷害 +10%、HP +10%、" +
          "獲得 SD +50%（四捨五入）。你的血量已重置，丟硬幣決定先攻！"
      },
      {
        title: "☠ 夢魘・殭屍王",
        boss: true,
        text: "專屬 Boss 殭屍王登場！HP 120、被動「重蹈覆轍」每回合 50% 機率拿到重骰，" +
          "6 點「破土迷霧」命中率 -60%。你的血量已重置，丟硬幣決定先攻！"
      }
    ];
    beginBattle(false, true, [adventure.playerClass, enemyClass], {
      labels: ["你", stage === 3 ? "BOSS" : "敵方"],
      modifiers: [
        { buffDmgPct: adventure.buffDmgPct },
        stage === 2 ? { hpMult: 1.1, dmgMult: 1.1, sdMult: 1.5 } : null
      ],
      logLine: "🏰 闖關模式" + ADVENTURE_STAGES[stage - 1].title + "：你（" + playerNameText +
        "）對上" + (stage === 3 ? "專屬 Boss " : "敵方") + enemyNameText +
        "。每關血量重置、重骰重置 2 次；每回合開始 BUFF 二選一。",
      intro: intros[stage - 1]
    });
  }

  // 闖關每關結束結算：過關進下一關、失敗/通關給重新闖關或回主選單。
  async function handleAdventureEnd(token) {
    await sleep(700);
    if (token !== battleToken || mode !== "adventure" || !adventure || !state || !state.winner) return;
    const stage = adventure.stage;
    const playerClassName = CLASSES[adventure.playerClass].name;
    const enemyClassName = CLASSES[adventure.enemyClass].name;
    const panel = document.querySelector("#stage-result-panel");
    const title = document.querySelector("#stage-result-title");
    const text = document.querySelector("#stage-result-text");
    const actions = document.querySelector("#stage-result-actions");
    panel.classList.toggle("boss-panel", stage === 3 && state.winner !== "你");
    document.querySelector("#stage-result-kicker").textContent =
      "闖關模式・" + ADVENTURE_STAGES[stage - 1].title;
    actions.replaceChildren();
    function addAction(label, primary, handler) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      if (primary) button.className = "primary-stage";
      button.addEventListener("click", function () {
        stageResultEl.hidden = true;
        handler();
      });
      actions.append(button);
    }
    if (state.winner === "你" && stage < 3) {
      title.textContent = ADVENTURE_STAGES[stage - 1].title + "通過！";
      text.textContent = "你（" + playerClassName + "）擊敗敵方" + enemyClassName +
        "。血量重置、滿血進入" + ADVENTURE_STAGES[stage].title + "，重骰重置 2 次" +
        (adventure.buffDmgPct > 0
          ? "；傷害BUFF +" + fmtBuffNumber(adventure.buffDmgPct) + "% 保留到下一關。" : "。");
      addAction("進入" + ADVENTURE_STAGES[stage].title, true, function () {
        beginAdventureStage(stage + 1, false);
      });
      addAction("回主選單", false, function () { goMenu(true); });
    } else if (state.winner === "你") {
      title.textContent = "🏆 闖關通關！";
      text.textContent = "你以" + playerClassName + "連過簡單、困難、夢魘三關，" +
        "擊敗專屬 Boss 殭屍王，成為命運賭桌的贏家！";
      addAction("重新闖關（可重新選角）", true, startAdventureSetup);
      addAction("回主選單", false, function () { goMenu(true); });
    } else if (state.winner === "draw") {
      title.textContent = "本關平手";
      text.textContent = "你（" + playerClassName + "）與" + enemyClassName +
        "同時倒下，未能通過" + ADVENTURE_STAGES[stage - 1].title + "。";
      addAction("重打本關", true, function () { beginAdventureStage(stage, true, true); });
      addAction("重新闖關（可重新選角）", false, startAdventureSetup);
      addAction("回主選單", false, function () { goMenu(true); });
    } else {
      title.textContent = "闖關失敗";
      text.textContent = "你以" + playerClassName + "打到" + ADVENTURE_STAGES[stage - 1].title +
        "，倒在" + enemyClassName + "手下。下次換個職業再挑戰殭屍王！";
      addAction("重新闖關（可重新選角）", true, startAdventureSetup);
      addAction("回主選單", false, function () { goMenu(true); });
    }
    stageResultEl.hidden = false;
  }

  // 闖關 BUFF 二選一：每回合開始（雙方行動前）跳出，選完才繼續流程。
  function buffCardHTML(buff) {
    const player = state.players[0];
    let valueText, name, desc, hint;
    if (buff.type === "hp") {
      valueText = "+" + buff.value + " HP";
      name = "生命回復";
      desc = "立即回復 " + buff.value + " 點 HP（不超過上限）";
      hint = player.hp >= player.maxHp
        ? "目前已滿血 " + player.hp + "/" + player.maxHp
        : "目前 HP " + player.hp + "/" + player.maxHp;
    } else if (buff.type === "sd") {
      valueText = "+" + buff.value + " SD";
      name = "護盾強化";
      desc = "立即獲得 " + buff.value + " 點 SD";
      hint = "目前 SD " + player.shield;
    } else if (buff.type === "reduction") {
      valueText = "減傷 " + buff.value + "%";
      name = "減傷結界";
      desc = "一回合減傷，可疊加；持續到下一次敵方攻擊判定";
      hint = player.buffReduction > 0
        ? "目前減傷BUFF " + fmtBuffNumber(player.buffReduction * 100) + "% → " +
          fmtBuffNumber(player.buffReduction * 100 + buff.value) + "%"
        : "與冰盾／弓箭護體疊加";
    } else {
      valueText = "傷害 +" + fmtBuffNumber(buff.value) + "%";
      name = "傷害增幅";
      desc = "所有傷害永久 +" + fmtBuffNumber(buff.value) + "%，整輪闖關可疊加";
      hint = "目前傷害BUFF +" + fmtBuffNumber(player.buffDmgPct || 0) + "% → +" +
        fmtBuffNumber((player.buffDmgPct || 0) + buff.value) + "%";
    }
    return '<span class="buff-tier">' + buff.tierName + "</span>" +
      '<span class="buff-value">' + valueText + "</span>" +
      '<span class="buff-name">' + name + "</span>" +
      '<span class="buff-desc">' + desc + "</span>" +
      '<span class="buff-hint">' + hint + "</span>" +
      '<span class="buff-rate">出現率 ' + fmtBuffNumber(0.25 * buff.chance * 100) + "%</span>";
  }

  function cancelBuffChoice() {
    buffChoiceEl.hidden = true;
    endlessCardChoiceEl.hidden = true;
    buffChoosing = false;
    if (buffResolve) {
      const resolve = buffResolve;
      buffResolve = null;
      resolve(null);
    }
  }

  function settleBuffChoice(buff) {
    if (!buffResolve) return;
    const resolve = buffResolve;
    buffResolve = null;
    buffChoiceEl.hidden = true;
    buffChoosing = false;
    ensureAudio();
    resolve(buff);
  }

  // 每回合只跳一次；選完套用 BUFF，並同步整輪傷害BUFF累積。
  async function maybeAdventureBuff(token) {
    if (mode !== "adventure" || !adventure || !state || state.winner) return;
    if (adventure.buffRound >= state.round) return;
    adventure.buffRound = state.round;
    const options = [rollAdventureBuff(Math.random), rollAdventureBuff(Math.random)];
    buffChoosing = true;
    document.querySelector("#buff-kicker").textContent =
      "闖關模式・" + ADVENTURE_STAGES[adventure.stage - 1].title;
    document.querySelector("#buff-title").textContent =
      "第 " + state.round + " 回合・選擇 BUFF";
    const cards = document.querySelector("#buff-cards");
    cards.replaceChildren();
    options.forEach(function (buff) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "buff-card tier-" + buff.tier;
      card.innerHTML = buffCardHTML(buff);
      card.addEventListener("click", function () { settleBuffChoice(buff); });
      cards.append(card);
    });
    buffChoiceEl.hidden = false;
    renderBattle(state);
    playSound("coinLand");
    const chosen = await new Promise(function (resolve) { buffResolve = resolve; });
    if (!chosen || token !== battleToken || mode !== "adventure" || !state || state.winner) return;
    const result = applyAdventureBuff(state, chosen);
    adventure.buffDmgPct = state.players[0].buffDmgPct || 0;
    renderBattle(state);
    floatingText(0, result.floatText, "buff-text");
    canvasBurstAt(0, FX_PALETTES.buff,
      chosen.tier === "diamond" || chosen.tier === "gold" ? 70 : 36, 4.6);
    playSound(chosen.tier === "diamond" ? "crit"
      : chosen.tier === "gold" ? "ultimate" : "shield");
    if (navigator.vibrate) {
      navigator.vibrate(chosen.tier === "diamond" || chosen.tier === "gold" ? [40, 30, 60] : 24);
    }
    await sleep(1020);
  }

  /* ---------- 無盡模式 ---------- */
  const ENDLESS_BEST_KEY = "yitou-endless-best-stage";

  function endlessBestStage() {
    try {
      const value = parseInt(window.localStorage.getItem(ENDLESS_BEST_KEY), 10);
      return Number.isFinite(value) && value > 0 ? value : 0;
    } catch (error) {
      return 0;
    }
  }

  function saveEndlessBestStage(stage) {
    if (stage <= endlessBestStage()) return false;
    try {
      window.localStorage.setItem(ENDLESS_BEST_KEY, String(stage));
      return true;
    } catch (error) {
      return false;
    }
  }

  function endlessStrengthText(stage) {
    const pct = endlessStrengthPct(stage);
    if (pct === 0) return "正常強度（HP ±0%／傷害 ±0%）";
    return "HP " + (pct > 0 ? "+" : "") + pct + "%／傷害 " +
      (pct > 0 ? "+" : "") + pct + "%";
  }

  function renderEndlessClassOptions() {
    const container = document.querySelector("#endless-class-list");
    container.replaceChildren();
    PLAYABLE_CLASSES.forEach(function (key) {
      container.append(makeClassOption(
        key, endlessChoice === key, "endless-select-" + key,
        function () {
          if (endlessDrawing || autoDrawRunning) return;
          endlessChoice = key;
          renderEndlessSetup();
        }
      ));
    });
  }

  function renderEndlessSetup() {
    const choose = endlessStyle === "choose";
    document.querySelectorAll("[data-endless-style]").forEach(function (button) {
      button.classList.toggle("selected", button.dataset.endlessStyle === endlessStyle);
    });
    document.querySelector("#endless-subtitle").textContent = choose
      ? "自選角色：挑一個職業整輪固定使用（殭屍王不能選）；敵方每關隨機職業、下一關 HP／傷害各 +20%（第 1 關 -50%、第 2 關 -30%、第 3 關 -10%、第 4 關 +10%），每回合三選一張永久疊加的強化卡，過關自動進下一關，HP 與 SD 跨關保留，看你能撐到第幾關！"
      : "隨機角色：按「開始無盡挑戰」後抽獎機會自動抽你的職業、整輪固定不換；敵方每關隨機職業、下一關 HP／傷害各 +20%（第 1 關 -50%、第 2 關 -30%、第 3 關 -10%、第 4 關 +10%），每回合三選一張永久疊加的強化卡，過關自動進下一關，HP 與 SD 跨關保留！";
    const best = endlessBestStage();
    document.querySelector("#endless-best").textContent = best > 0
      ? "🏆 最高紀錄：第 " + best + " 關"
      : "🏆 最高紀錄：尚無紀錄";
    document.querySelector("#endless-choose-panel").hidden = !choose;
    document.querySelector("#endless-card").hidden = choose;
    if (choose) renderEndlessClassOptions();
    const key = endless ? endless.playerClass : null;
    const machine = document.querySelector("#endless-card .lottery-machine");
    const startEndlessBtn = document.querySelector("#endless-start-btn");
    setLotteryMachine("endless", key,
      endlessDrawing ? "自動抽獎中…" : key ? CLASSES[key].name + "・HP " + CLASSES[key].hp : "等待開始");
    machine.classList.toggle("drawing", endlessDrawing);
    machine.classList.toggle("drawn", Boolean(key) && !endlessDrawing);
    startEndlessBtn.disabled = endlessDrawing || autoDrawRunning;
    startEndlessBtn.textContent = endlessDrawing
      ? "自動抽職業中…"
      : choose
        ? "以" + CLASSES[endlessChoice].name + "開始無盡挑戰"
        : key
          ? "抽到" + CLASSES[key].name + "（整輪固定），進入第 1 關！"
          : "開始無盡挑戰・自動抽職業";
  }

  function startEndlessSetup() {
    autoDrawToken += 1;
    autoDrawRunning = false;
    mode = "endless";
    endless = {
      playerClass: null, stage: 1, enemyClass: null,
      buffDmgPct: 0, maxHpBonus: 0, carryHp: null, carryShield: 0,
      // 無盡魔術師整輪只能用兩次替身：開局 2 次，替身 HP 跨關保留。
      decoyUsesLeft: 2, carryDecoyHp: 0,
      kills: 0, cardsDrawn: 0, bestTierRank: 0, bestTierName: null,
      cardRound: 0, newBest: false
    };
    endlessDrawing = false;
    renderEndlessSetup();
    showScreen("endless");
  }

  async function drawEndlessClass(token) {
    if (!endless || endless.playerClass || endlessDrawing) return false;
    const result = PLAYABLE_CLASSES[Math.floor(Math.random() * PLAYABLE_CLASSES.length)];
    endlessDrawing = true;
    renderEndlessSetup();
    const machine = document.querySelector("#endless-card .lottery-machine");
    await animateLotteryMachine("endless", result, machine, false, token);
    if (token !== autoDrawToken || mode !== "endless" || !endless) return false;
    endless.playerClass = result;
    endlessDrawing = false;
    renderEndlessSetup();
    return true;
  }

  // 自選角色直接進第 1 關；隨機角色按開始才抽，抽完停一下看結果就開打。
  async function startEndless() {
    if (!endless || endlessDrawing || autoDrawRunning) return;
    ensureAudio();
    if (endlessStyle === "choose") {
      endless.playerClass = endlessChoice;
      beginEndlessStage(1);
      return;
    }
    if (endless.playerClass) {
      beginEndlessStage(1);
      return;
    }
    autoDrawRunning = true;
    const token = ++autoDrawToken;
    const drawn = await drawEndlessClass(token);
    if (!drawn || token !== autoDrawToken || endlessEl.hidden) return;
    await sleep(2350);
    if (token !== autoDrawToken || endlessEl.hidden || !endless || !endless.playerClass) return;
    beginEndlessStage(1);
    autoDrawRunning = false;
    renderEndlessSetup();
  }

  function beginEndlessStage(stage) {
    if (!endless || !endless.playerClass) return;
    endless.stage = stage;
    endless.cardRound = 0;
    if (saveEndlessBestStage(stage)) endless.newBest = true;
    const enemyClass = PLAYABLE_CLASSES[Math.floor(Math.random() * PLAYABLE_CLASSES.length)];
    endless.enemyClass = enemyClass;
    const mult = endlessEnemyMult(stage);
    const playerNameText = CLASSES[endless.playerClass].name;
    const enemyNameText = CLASSES[enemyClass].name;
    const baseMaxHp = CLASSES[endless.playerClass].hp + endless.maxHpBonus;
    // 無盡魔術師替身（整輪兩次）：本關開始的召喚結果先算給進關提示看，
    // 實際扣次數在 startGame 的 endlessDecoyUses 判定裡做，兩邊規則一致。
    const decoyText = endless.playerClass !== "magician" ? ""
      : endless.carryDecoyHp > 0
        ? "替身帶著剩餘 HP " + endless.carryDecoyHp + " 跨關保留（不回滿），整輪剩餘替身次數 " +
          endless.decoyUsesLeft + " 次。"
        : endless.decoyUsesLeft > 0
          ? "本關開始召喚替身 HP 100（整輪只能用兩次，召喚後剩餘 " +
            (endless.decoyUsesLeft - 1) + " 次）。"
          : "替身已用盡，本關起沒有替身。";
    const carryText = stage === 1
      ? "每回合開始三選一張強化卡永久疊加，過關自動進下一關！" + decoyText
      : "你的 HP " + endless.carryHp + "/" + baseMaxHp + "、SD " + endless.carryShield +
        " 跨關保留，傷害加成 +" + fmtBuffNumber(endless.buffDmgPct) + "%。" + decoyText;
    beginBattle(false, true, [endless.playerClass, enemyClass], {
      labels: ["你", "敵方"],
      modifiers: [
        {
          buffDmgPct: endless.buffDmgPct,
          endlessDmgPct: endless.buffDmgPct,
          maxHpBonus: endless.maxHpBonus,
          carryHp: endless.carryHp,
          carryShield: endless.carryShield,
          endlessDecoyUses: endless.playerClass === "magician"
            ? endless.decoyUsesLeft : null,
          carryDecoyHp: endless.carryDecoyHp
        },
        { hpMult: mult, dmgMult: mult, strengthPct: endlessStrengthPct(stage) }
      ],
      logLine: "∞ 無盡模式第 " + stage + " 關：你（" + playerNameText +
        "）對上敵方隨機職業「" + enemyNameText + "」，敵方強度 " +
        endlessStrengthText(stage) + "。HP／SD 跨關保留、重骰重置 2 次；每回合開始三選一張卡，過關自動進下一關。",
      intro: {
        kicker: "∞ 無盡模式",
        title: "第 " + stage + " 關",
        text: "敵方隨機職業「" + enemyNameText + "」，強度 " +
          endlessStrengthText(stage) + "（四捨五入、最低 1 點）。" + carryText +
          "丟硬幣決定先攻！"
      }
    });
    // 本關開始若召喚了替身，startGame 已扣 1 次，同步回整輪紀錄。
    if (state && state.players[0].decoyUsesLeft != null) {
      endless.decoyUsesLeft = state.players[0].decoyUsesLeft;
    }
  }

  // 無盡每關結束：過關顯示短暫提示後自動進下一關（不用按按鈕）；
  // 戰敗／平手結算整輪，照常給按鈕。
  async function handleEndlessEnd(token) {
    await sleep(700);
    if (token !== battleToken || mode !== "endless" || !endless || !state || !state.winner) return;
    const stage = endless.stage;
    const playerClassName = CLASSES[endless.playerClass].name;
    const enemyClassName = CLASSES[endless.enemyClass].name;
    const panel = document.querySelector("#stage-result-panel");
    const title = document.querySelector("#stage-result-title");
    const text = document.querySelector("#stage-result-text");
    const actions = document.querySelector("#stage-result-actions");
    panel.classList.toggle("boss-panel", state.winner !== "你");
    document.querySelector("#stage-result-kicker").textContent =
      "∞ 無盡模式・第 " + stage + " 關";
    actions.replaceChildren();
    function addAction(label, primary, handler) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      if (primary) button.className = "primary-stage";
      button.addEventListener("click", function () {
        stageResultEl.hidden = true;
        handler();
      });
      actions.append(button);
    }
    if (state.winner === "你") {
      endless.kills += 1;
      const snapshot = endlessCarrySnapshot(state.players[0], state.arena);
      endless.carryHp = snapshot.carryHp;
      endless.carryShield = snapshot.carryShield;
      endless.buffDmgPct = state.players[0].buffDmgPct || 0;
      endless.maxHpBonus = state.players[0].maxHpBonus || 0;
      // 替身沒被打爆就帶著剩餘 HP 跨關；被打爆則下一關才召喚下一個。
      endless.carryDecoyHp = snapshot.carryDecoyHp;
      if (snapshot.decoyUsesLeft != null) endless.decoyUsesLeft = snapshot.decoyUsesLeft;
      const decoyText = endless.playerClass !== "magician" ? ""
        : snapshot.carryDecoyHp > 0
          ? "替身 HP " + snapshot.carryDecoyHp + " 跨關保留（不回滿），整輪剩餘替身次數 " +
            endless.decoyUsesLeft + " 次。"
          : endless.decoyUsesLeft > 0
            ? "替身已消失，下一關開始召喚下一個（整輪剩餘替身次數 " +
              endless.decoyUsesLeft + " 次）。"
            : "替身已用盡，之後關卡不再有替身。";
      title.textContent = "第 " + stage + " 關通過！";
      text.textContent = "你（" + playerClassName + "）擊敗敵方" + enemyClassName +
        "。HP " + snapshot.carryHp + "/" + snapshot.baseMaxHp + "、SD " +
        snapshot.carryShield + " 跨關保留，重骰重置 2 次；第 " + (stage + 1) +
        " 關敵方強度 " + endlessStrengthText(stage + 1) + "。" + decoyText;
      const autoNote = document.createElement("div");
      autoNote.className = "endless-auto-next";
      autoNote.textContent = "∞ 自動進入第 " + (stage + 1) + " 關…";
      actions.append(autoNote);
      stageResultEl.hidden = false;
      // 短暫提示後自動接下一關；暫停時 sleep 會停住，
      // 重新開始／回主選單會換 battleToken，中斷這次自動進關。
      await sleep(2200);
      if (token !== battleToken || mode !== "endless" || !endless ||
          endless.stage !== stage) return;
      stageResultEl.hidden = true;
      beginEndlessStage(stage + 1);
      return;
    } else {
      if (state.winner === "draw") endless.kills += 1;
      if (saveEndlessBestStage(stage)) endless.newBest = true;
      const best = endlessBestStage();
      title.textContent = state.winner === "draw" ? "同時倒下・無盡結束" : "無盡模式結束";
      text.textContent = "你以" + playerClassName + "打到第 " + stage + " 關" +
        (state.winner === "draw"
          ? "，與敵方" + enemyClassName + "同時倒下"
          : "，倒在敵方" + enemyClassName + "手下") +
        "。本輪擊敗 " + endless.kills + " 名敵人、抽了 " + endless.cardsDrawn +
        " 張卡，最高等級卡：" +
        (endless.bestTierName ? "【" + endless.bestTierName + "】" : "無") +
        "。最高紀錄：第 " + best + " 關" +
        (endless.newBest && best === stage ? "（新紀錄！）" : "") + "。";
      addAction("再來一輪（可重新選角）", true, startEndlessSetup);
      addAction("回主選單", false, function () { goMenu(true); });
    }
    stageResultEl.hidden = false;
  }

  function endlessCardHTML(card) {
    const player = state.players[0];
    let valueText, name, desc, hint;
    if (card.type === "maxhp") {
      const baseMaxHp = CLASSES[player.classKey].hp + (player.maxHpBonus || 0);
      valueText = "HP上限 +" + card.value;
      name = "生命上限";
      desc = "HP 上限與目前 HP 同步 +" + card.value + "，永久疊加、整輪有效";
      hint = "基礎上限 " + baseMaxHp + " → " + (baseMaxHp + card.value);
    } else if (card.type === "damage") {
      valueText = "傷害 +" + card.value + "%";
      name = "傷害增幅";
      desc = "所有傷害永久 +" + card.value + "%，整輪可疊加（四捨五入）";
      hint = "目前傷害加成 +" + fmtBuffNumber(player.buffDmgPct || 0) + "% → +" +
        fmtBuffNumber((player.buffDmgPct || 0) + card.value) + "%";
    } else if (card.type === "hp") {
      valueText = "+" + card.value + " HP";
      name = "生命回復";
      desc = "立即回復 " + card.value + " 點 HP（不超過上限）";
      hint = player.hp >= player.maxHp
        ? "目前已滿血 " + player.hp + "/" + player.maxHp
        : "目前 HP " + player.hp + "/" + player.maxHp;
    } else {
      valueText = "+" + card.value + " SD";
      name = "護盾強化";
      desc = "立即獲得 " + card.value + " 點 SD，跨關保留";
      hint = "目前 SD " + player.shield;
    }
    let sparkles = "";
    if (card.tier === "diamond" || card.tier === "rainbow") {
      const spots = [[12, 10], [84, 14], [20, 82], [78, 78], [50, 6], [8, 48], [90, 46], [64, 90]];
      sparkles = spots.map(function (spot, index) {
        return '<span class="card-sparkle" style="left:' + spot[0] + "%;top:" + spot[1] +
          "%;font-size:" + (15 + (index % 3) * 6) + 'px;animation-delay:' +
          (index * 0.14) + 's" aria-hidden="true">✦</span>';
      }).join("");
    }
    return sparkles +
      '<span class="buff-tier">' + card.tierName + "</span>" +
      '<span class="buff-value">' + valueText + "</span>" +
      '<span class="buff-name">' + name + "</span>" +
      '<span class="buff-desc">' + desc + "</span>" +
      '<span class="buff-hint">' + hint + "</span>" +
      '<span class="buff-rate">出現率 ' + fmtBuffNumber(0.25 * card.chance * 100) + "%</span>";
  }

  // 無盡三選一：每回合開始亮出 3 張卡（各自獨立照原機率表抽），
  // 點選 1 張套用、另外 2 張消失；鑽石／彩虹選中時播放特效。
  async function maybeEndlessCard(token) {
    if (mode !== "endless" || !endless || !state || state.winner) return;
    if (endless.cardRound >= state.round) return;
    endless.cardRound = state.round;
    const options = [rollEndlessCard(Math.random), rollEndlessCard(Math.random),
      rollEndlessCard(Math.random)];
    buffChoosing = true;
    document.querySelector("#endless-card-kicker").textContent =
      "∞ 無盡模式・第 " + endless.stage + " 關";
    document.querySelector("#endless-card-title").textContent =
      "第 " + state.round + " 回合・三選一";
    const cardsEl = document.querySelector("#endless-cards");
    cardsEl.replaceChildren();
    const cardButtons = options.map(function (card, index) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "endless-draw-card tier-" + card.tier;
      button.style.animationDelay = (index * 0.09) + "s";
      button.innerHTML = endlessCardHTML(card);
      button.addEventListener("click", function () {
        if (!buffResolve) return;
        const settle = buffResolve;
        buffResolve = null;
        cardButtons.forEach(function (other) {
          other.disabled = true;
          other.classList.toggle("chosen", other === button);
          other.classList.toggle("dimmed", other !== button);
        });
        settle(card);
      });
      cardsEl.append(button);
      return button;
    });
    endlessCardChoiceEl.hidden = false;
    renderBattle(state);
    playSound("card");
    const card = await new Promise(function (resolve) { buffResolve = resolve; });
    if (!card || token !== battleToken || mode !== "endless" || !state || state.winner) return;
    ensureAudio();
    playSound("card");
    if (card.tier === "rainbow") {
      playSound("crit");
      setTimeout(function () { playSound("victory"); }, scaledMs(180));
      confettiRain();
      canvasBurstAt(0, FX_PALETTES.diamond, 90, 6.4);
      canvasBurstAt(0, FX_PALETTES.magician, 70, 5.6);
      if (navigator.vibrate) navigator.vibrate([50, 40, 90]);
    } else if (card.tier === "diamond") {
      playSound("crit");
      canvasBurstAt(0, FX_PALETTES.diamond, 90, 6.2);
      shockwaveRing(0, "buff-particle", 0);
      if (navigator.vibrate) navigator.vibrate([45, 35, 80]);
    } else if (card.tier === "gold") {
      playSound("ultimate");
      canvasBurstAt(0, FX_PALETTES.buff, 64, 5.2);
      if (navigator.vibrate) navigator.vibrate([35, 30, 55]);
    }
    // 選中的卡放大亮起、另外兩張淡出消失，看清楚選了什麼再套用。
    await sleep(card.tier === "diamond" || card.tier === "rainbow" ? 1500 : 950);
    if (token !== battleToken || mode !== "endless" || !state || state.winner) return;
    const result = applyEndlessCard(state, card);
    endless.buffDmgPct = state.players[0].buffDmgPct || 0;
    endless.maxHpBonus = state.players[0].maxHpBonus || 0;
    endless.cardsDrawn += 1;
    const rank = ENDLESS_TIER_RANK[card.tier] || 0;
    if (rank > endless.bestTierRank) {
      endless.bestTierRank = rank;
      endless.bestTierName = card.tierName;
    }
    endlessCardChoiceEl.hidden = true;
    buffChoosing = false;
    renderBattle(state);
    floatingText(0, result.floatText, "buff-text");
    canvasBurstAt(0, FX_PALETTES.buff,
      card.tier === "diamond" || card.tier === "rainbow" || card.tier === "gold" ? 70 : 36, 4.6);
    playSound(card.tier === "diamond" || card.tier === "rainbow" ? "crit"
      : card.tier === "gold" ? "ultimate" : "shield");
    if (navigator.vibrate) navigator.vibrate(24);
    await sleep(1020);
  }

  function hideCoinToss() {
    coinTossEl.hidden = true;
    coinTossEl.classList.remove("leaving");
    coinEl.classList.remove("flipping");
    coinResultEl.classList.remove("show");
    coinResultEl.innerHTML = "";
    coinRevealed = false;
  }

  // 開局丟硬幣：翻轉約 1.4 秒落定，顯示先攻結果約 2.35 秒後才開始第一回合
  // （提示字三次各 +0.5 秒；戰鬥速度大於 1 倍時依倍率縮短）。
  // 暫停時 sleep 與硬幣動畫一起停住；重賽／回主選單以 battleToken 中斷舊動畫。
  async function runCoinToss(token) {
    const first = state.firstPlayer === 1 ? 1 : 0;
    const firstPlayer = state.players[first];
    const secondPlayer = state.players[1 - first];
    document.querySelector("#coin-front-label").textContent = state.players[0].label;
    document.querySelector("#coin-front-class").textContent = state.players[0].className;
    document.querySelector("#coin-back-label").textContent = state.players[1].label;
    document.querySelector("#coin-back-class").textContent = state.players[1].className;
    coinResultEl.innerHTML = "";
    coinResultEl.classList.remove("show");
    coinTossEl.classList.remove("leaving");
    coinTossEl.hidden = false;
    coinEl.classList.remove("flipping");
    coinEl.style.setProperty("--coin-end", first === 0 ? "1440deg" : "1620deg");
    void coinEl.offsetWidth;
    coinEl.classList.add("flipping");
    playSound("coin");
    await sleep(1420);
    if (token !== battleToken) return;
    coinResultEl.innerHTML = "<strong>" + firstPlayer.label + " 先攻！</strong>" +
      "<small>" + firstPlayer.className + " 先攻・" + secondPlayer.label + " " +
      secondPlayer.className + " 後攻</small>";
    coinResultEl.classList.add("show");
    coinRevealed = true;
    playSound("coinLand");
    if (navigator.vibrate) navigator.vibrate(28);
    renderBattle(state);
    await sleep(2350);
    if (token !== battleToken) return;
    coinTossEl.classList.add("leaving");
    await sleep(230);
    if (token !== battleToken) return;
    hideCoinToss();
    coinTossing = false;
    renderBattle(state);
    const openingReroll = state.events.find(function (event) {
      return event.type === "gamblerReroll";
    });
    if (openingReroll) {
      floatingText(openingReroll.target,
        "賭性堅強・重骰 +1（×" + openingReroll.rerolls + "）", "gambler-text");
      burst(openingReroll.target, "chip-particle", 20);
      canvasBurstAt(openingReroll.target, FX_PALETTES.gambler, 46, 4.8);
      playSound("chip");
      await sleep(1120);
      if (token !== battleToken) return;
    }
    if (mode === "adventure") {
      await maybeAdventureBuff(token);
      if (token !== battleToken) return;
    }
    if (mode === "endless") {
      await maybeEndlessCard(token);
      if (token !== battleToken) return;
    }
    maybeComputerTurn();
  }

  function hideRerollPanel() {
    rerollPanel.hidden = true;
    rollBtn.hidden = false;
    battleControls.classList.remove("deciding");
  }

  function cancelRerollDecision() {
    hideRerollPanel();
    if (rerollResolve) {
      const resolve = rerollResolve;
      rerollResolve = null;
      resolve(false);
    }
  }

  function askReroll(roll, remaining) {
    return new Promise(function (resolve) {
      rerollResolve = resolve;
      rerollText.textContent = "擲出 " + roll + " 點，要重骰嗎？";
      keepRollBtn.textContent = "保留 " + roll + " 點";
      rerollBtn.textContent = "重骰（剩 " + remaining + " 次）";
      rollBtn.hidden = true;
      rerollPanel.hidden = false;
      battleControls.classList.remove("busy");
      battleControls.classList.add("deciding");
    });
  }

  function settleRerollDecision(wantsReroll) {
    if (!rerollResolve) return;
    const resolve = rerollResolve;
    rerollResolve = null;
    hideRerollPanel();
    battleControls.classList.add("busy");
    ensureAudio();
    playSound(wantsReroll ? "shield" : "hit");
    resolve(wantsReroll);
  }

  async function animateDiceRoll(finalRoll, token) {
    diceEl.classList.add("rolling");
    battleControls.classList.add("rolling-dice");
    const timer = setInterval(function () {
      if (paused) return;
      tumbleDice();
      playSound("dice");
    }, scaledMs(105));
    await sleep(820);
    clearInterval(timer);
    if (token !== battleToken) return false;
    diceEl.classList.remove("rolling");
    setDiceFace(finalRoll, true);
    diceEl.classList.add("landed");
    playSound(finalRoll === 6 ? "ultimate" : "hit");
    if (navigator.vibrate) navigator.vibrate(finalRoll === 6 ? [35, 30, 55] : 24);
    const diceCenter = centerOf(diceEl);
    spawnCanvasParticles(diceCenter.x, diceCenter.y, finalRoll === 6 ? FX_PALETTES.fire : FX_PALETTES.buff, finalRoll === 6 ? 72 : 38, {
      speed: finalRoll === 6 ? 6.2 : 4.4, size: 4.8, life: 50, gravity: .1
    });
    await sleep(560);
    diceEl.classList.remove("landed");
    battleControls.classList.remove("rolling-dice");
    return token === battleToken;
  }

  // 閃電擂台落雷動畫：閃電劈下、浮字提示 -3 HP，停留看清楚後才擲骰。
  async function animateArenaLightning(event, token) {
    const center = centerOf(fighterEl(event.target));
    const bolt = document.createElement("div");
    bolt.className = "lightning-bolt";
    bolt.style.left = center.x + "px";
    bolt.style.top = (center.y - 30) + "px";
    fxLayer.append(bolt);
    const boltAnim = bolt.animate([
      { opacity: 0, transform: "translate(-50%, -130%) scaleY(.6)" },
      { opacity: 1, transform: "translate(-50%, -100%) scaleY(1)", offset: .18 },
      { opacity: 1, transform: "translate(-50%, -100%) scaleY(1)", offset: .62 },
      { opacity: 0, transform: "translate(-50%, -96%) scaleY(.92)" }
    ], { duration: scaledMs(780), easing: "ease-out" });
    boltAnim.onfinish = function () { bolt.remove(); };
    if (event.immune) {
      floatingText(event.target, "天生麗質 · 免疫閃電", "immune-text");
      burst(event.target, "immune-particle", 18);
      shockwaveRing(event.target, "immune-particle", 0);
      playSound("immune");
      updateHpVisual(state);
      await sleep(1150);
      if (token !== battleToken) return;
      return;
    }
    flashImpact("strong");
    arenaEl.classList.add("shake");
    setTimeout(function () { arenaEl.classList.remove("shake"); }, scaledMs(520));
    fighterEl(event.target).classList.add("hit");
    canvasBurstAt(event.target, FX_PALETTES.lightning, 64, 6.4);
    burst(event.target, "buff-particle", 22);
    shockwaveRing(event.target, "buff-particle", 0);
    floatingText(event.target, "⚡ 閃電 -3 HP", "lightning-text");
    playSound("thunder");
    if (navigator.vibrate) navigator.vibrate([45, 30, 70]);
    updateHpVisual(state);
    await sleep(1150);
    fighterEl(event.target).classList.remove("hit");
    if (token !== battleToken) return;
    if (event.revived) {
      floatingText(event.target, "終極狂怒・復活", "revive-text");
      canvasBurstAt(event.target, FX_PALETTES.zombie, 90, 7);
      shockwaveRing(event.target, "poison-particle", 0);
      playSound("ultimate");
      await sleep(1120);
    } else if (event.dead) {
      floatingText(event.target, "⚡ 閃電擊倒", "lightning-text");
      await sleep(1120);
    }
  }

  async function performRoll() {
    if (!state || state.winner || rolling || paused || coinTossing) return;
    rolling = true;
    const token = battleToken;
    // 魔術師黃金／彩虹骰子：這回合擲骰（含重骰）骰子換造型。
    const pendingDiceKind = state.players[state.current].pendingDice;
    diceEl.classList.toggle("dice-gold", pendingDiceKind === "gold");
    diceEl.classList.toggle("dice-rainbow", pendingDiceKind === "rainbow");
    let snapshot = JSON.parse(JSON.stringify(state));
    // 賭徒歐皇上身：每次擲骰（含重骰）先判定是否直接變成 6 點，
    // 骰子動畫直接停在最終點數。
    function rollForCurrentPlayer() {
      return applyLuckyRoll(state.players[state.current],
        Math.floor(Math.random() * 6) + 1, Math.random);
    }
    let diceResult = rollForCurrentPlayer();
    let finalRoll = diceResult.roll;

    renderBattle(snapshot);

    // 閃電擂台：輪到自己擲骰時先判定 20% 落雷（重骰不重複判定）。
    const lightning = resolveArenaLightning(state, Math.random);
    if (lightning) {
      await animateArenaLightning(lightning, token);
      if (token !== battleToken) return;
      if (state.winner) {
        rolling = false;
        renderBattle(state);
        const winnerIndex = state.players.findIndex(function (player) {
          return player.label === state.winner;
        });
        if (winnerIndex >= 0) {
          fighterEl(winnerIndex).classList.add("victory");
          canvasBurstAt(winnerIndex, FX_PALETTES.buff, 110, 7.6);
          shockwaveRing(winnerIndex, "buff-particle", 0);
        }
        if ((mode !== "adventure" && mode !== "endless") || winnerIndex === 0) {
          confettiRain();
          playSound("victory");
        }
        await sleep(1400);
        if (token !== battleToken) return;
        if (mode === "adventure") handleAdventureEnd(token);
        if (mode === "endless") handleEndlessEnd(token);
        return;
      }
      snapshot = JSON.parse(JSON.stringify(state));
      renderBattle(snapshot);
    }

    while (true) {
      if (!await animateDiceRoll(finalRoll, token)) return;

      const attackerIndex = state.current;
      if (diceResult.triggered) {
        const luckyPlayer = state.players[attackerIndex];
        const luckyMessage = playerName(luckyPlayer) + " 歐皇上身發動（" +
          luckyPlayer.luckyStacks.length + " 層，+" +
          luckyPlayer.luckyStacks.length * 10 + "%）！骰子直接變成 6 點。";
        addLog(state, luckyMessage);
        snapshot.log.push(luckyMessage);
        renderBattle(snapshot);
        floatingText(attackerIndex, "歐皇上身・變成 6 點！", "lucky-text");
        burst(attackerIndex, "chip-particle", 24);
        canvasBurstAt(attackerIndex, FX_PALETTES.gambler, 64, 5.6);
        playSound("chip");
        if (navigator.vibrate) navigator.vibrate([30, 30, 60]);
        await sleep(1120);
        if (token !== battleToken) return;
      }
      const attacker = state.players[attackerIndex];
      if (attacker.rerolls <= 0) break;

      let wantsReroll = false;
      if ((mode === "pve" || mode === "adventure" || mode === "endless") && attackerIndex === 1) {
        // 電腦擲到 1～2 點才重骰（賭徒與殭屍王 1～3 點），其餘保留。
        if (finalRoll <= (attacker.classKey === "zombieKing" ||
            attacker.classKey === "gambler" ? 3 : 2)) {
          await sleep(650);
          if (token !== battleToken) return;
          wantsReroll = true;
        }
      } else {
        const rerollPromise = askReroll(finalRoll, attacker.rerolls);
        if (pendingDiceKind) {
          rerollText.textContent += pendingDiceKind === "gold"
            ? "（黃金骰子依最終點數回復 HP）"
            : "（彩虹骰子依最終點數 +SD 與減傷）";
        }
        wantsReroll = await rerollPromise;
        if (token !== battleToken) return;
      }
      if (!wantsReroll) break;

      useReroll(state);
      snapshot.players[attackerIndex].rerolls = attacker.rerolls;
      const message = playerName(attacker) + " 使用重骰，捨棄 " + finalRoll +
        " 點（剩餘重骰 " + attacker.rerolls + " 次）。";
      addLog(state, message);
      snapshot.log.push(message);
      renderBattle(snapshot);
      floatingText(attackerIndex, "重骰！", "buff-text");
      playSound("shield");
      await sleep(950);
      if (token !== battleToken) return;
      diceResult = rollForCurrentPlayer();
      finalRoll = diceResult.roll;
    }

    rollDice(state, finalRoll, Math.random);
    const events = state.events.slice();
    renderBattle(snapshot);

    await animateTurn(snapshot, events, token);

    if (token !== battleToken) return;
    diceEl.classList.remove("dice-gold", "dice-rainbow");
    rolling = false;
    renderBattle(state);
    if (mode === "adventure" && state.winner) {
      handleAdventureEnd(token);
    } else if (mode === "endless" && state.winner) {
      handleEndlessEnd(token);
    } else if (mode === "adventure") {
      await maybeAdventureBuff(token);
      if (token === battleToken) maybeComputerTurn();
    } else if (mode === "endless") {
      await maybeEndlessCard(token);
      if (token === battleToken) maybeComputerTurn();
    } else {
      maybeComputerTurn();
    }
  }

  async function maybeComputerTurn() {
    if ((mode !== "pve" && mode !== "adventure" && mode !== "endless") || !state || state.winner || state.current !== 1 || rolling || coinTossing || buffChoosing) return;
    const token = battleToken;
    renderBattle(state);
    await sleep(900);
    if (token !== battleToken || (mode !== "pve" && mode !== "adventure" && mode !== "endless") || !state || state.winner || state.current !== 1 || buffChoosing) return;
    performRoll();
  }

  function goMenu(force) {
    if (rolling && !force) return;
    autoDrawToken += 1;
    autoDrawRunning = false;
    lotteryDrawing[0] = false;
    lotteryDrawing[1] = false;
    adventureDrawing = false;
    endlessDrawing = false;
    pveDrawing = false;
    battleToken += 1;
    cancelRerollDecision();
    cancelBuffChoice();
    rolling = false;
    coinTossing = false;
    arenaRevealing = false;
    hideCoinToss();
    paused = false;
    pauseOverlay.hidden = true;
    logBox.hidden = true;
    arenaEl.classList.remove("paused", "poison-warning", "poison-active", "poison-resolving");
    stageIntroEl.hidden = true;
    stageResultEl.hidden = true;
    adventure = null;
    endless = null;
    endlessHudEl.hidden = true;
    arenaEl.classList.remove("endless-mode");
    showScreen("menu");
  }

  document.querySelector("#menu-pvp").addEventListener("click", function () {
    mode = "pvp";
    renderPvpSetup();
    showScreen("pvpSetup");
  });
  document.querySelector("#menu-pve").addEventListener("click", function () {
    mode = "pve";
    renderSelection();
    showScreen("selection");
  });
  document.querySelector("#menu-adventure").addEventListener("click", function () {
    ensureAudio();
    startAdventureSetup();
  });
  document.querySelector("#adventure-back").addEventListener("click", function () {
    goMenu(true);
  });
  document.querySelectorAll("[data-adventure-style]").forEach(function (button) {
    button.addEventListener("click", function () {
      if (adventureDrawing || autoDrawRunning) return;
      adventureStyle = button.dataset.adventureStyle;
      if (adventure) adventure.playerClass = null;
      renderAdventureSetup();
    });
  });
  document.querySelector("#adventure-start-btn").addEventListener("click", startAdventure);
  document.querySelector("#menu-endless").addEventListener("click", function () {
    ensureAudio();
    startEndlessSetup();
  });
  document.querySelector("#endless-back").addEventListener("click", function () {
    goMenu(true);
  });
  document.querySelectorAll("[data-endless-style]").forEach(function (button) {
    button.addEventListener("click", function () {
      if (endlessDrawing || autoDrawRunning) return;
      endlessStyle = button.dataset.endlessStyle;
      if (endless) endless.playerClass = null;
      renderEndlessSetup();
    });
  });
  document.querySelector("#endless-start-btn").addEventListener("click", startEndless);
  document.querySelector("#menu-guide").addEventListener("click", function () {
    renderGuide();
    showScreen("guide");
  });
  document.querySelector("#pvp-setup-back").addEventListener("click", function () {
    showScreen("menu");
  });
  document.querySelector("#lottery-back").addEventListener("click", function () {
    autoDrawToken += 1;
    resetLocalLottery();
    renderPvpSetup();
    showScreen("pvpSetup");
  });
  document.querySelector("#selection-back").addEventListener("click", function () {
    // PVE 隨機抽獎中按返回：取消抽獎，不要抽完又跳進戰鬥。
    autoDrawToken += 1;
    autoDrawRunning = false;
    pveDrawing = false;
    if (mode === "pvp") {
      renderPvpSetup();
      showScreen("pvpSetup");
    } else {
      goMenu(true);
    }
  });
  document.querySelector("#guide-back").addEventListener("click", function () { goMenu(true); });

  document.querySelectorAll("[data-pvp-style]").forEach(function (button) {
    button.addEventListener("click", function () {
      pvpStyle = button.dataset.pvpStyle;
      renderPvpSetup();
    });
  });
  pvpNextBtn.addEventListener("click", function () {
    mode = "pvp";
    ensureAudio();
    if (pvpStyle === "random") {
      autoDrawToken += 1;
      resetLocalLottery();
      showScreen("lottery");
    } else {
      renderSelection();
      showScreen("selection");
    }
  });

  lotteryStartBtn.addEventListener("click", startLotteryBattle);

  startBtn.addEventListener("click", function () {
    if (mode === "pve" && pveChoice === "random") {
      startPveRandomBattle();
    } else {
      beginBattle(false);
    }
  });
  restartBtn.addEventListener("click", function () {
    if (mode === "adventure" && adventure) {
      beginAdventureStage(adventure.stage, true, true);
    } else if (mode === "endless") {
      // 重新開始無盡：回到無盡設定，可重新選角或改隨機。
      battleToken += 1;
      cancelRerollDecision();
      cancelBuffChoice();
      rolling = false;
      coinTossing = false;
      arenaRevealing = false;
      hideCoinToss();
      paused = false;
      pauseOverlay.hidden = true;
      logBox.hidden = true;
      arenaEl.classList.remove("paused");
      stageIntroEl.hidden = true;
      stageResultEl.hidden = true;
      startEndlessSetup();
    } else {
      beginBattle(true, true);
    }
  });
  reselectBtn.addEventListener("click", function () {
    battleToken += 1;
    cancelRerollDecision();
    cancelBuffChoice();
    rolling = false;
    coinTossing = false;
    arenaRevealing = false;
    hideCoinToss();
    paused = false;
    pauseOverlay.hidden = true;
    logBox.hidden = true;
    arenaEl.classList.remove("paused");
    stageIntroEl.hidden = true;
    stageResultEl.hidden = true;
    if (mode === "adventure") {
      startAdventureSetup();
    } else if (mode === "endless") {
      startEndlessSetup();
    } else if (mode === "pvp" && pvpStyle === "random") {
      resetLocalLottery();
      showScreen("lottery");
    } else {
      renderSelection();
      showScreen("selection");
    }
  });
  battleMenuBtn.addEventListener("click", function () { goMenu(true); });

  gearBtn.addEventListener("click", function () { setPaused(true); });
  resumeBtn.addEventListener("click", function () { setPaused(false); });
  logToggleBtn.addEventListener("click", function () {
    logBox.hidden = !logBox.hidden;
    if (!logBox.hidden) logBox.scrollTop = logBox.scrollHeight;
  });
  pauseOverlay.addEventListener("click", function (event) {
    if (event.target === pauseOverlay) setPaused(false);
  });

  function requestRoll() {
    if (paused || coinTossing || buffChoosing) return;
    if ((mode === "pve" || mode === "adventure" || mode === "endless") && state && state.current === 1) return;
    ensureAudio();
    performRoll();
  }
  rollBtn.addEventListener("click", requestRoll);
  diceEl.addEventListener("click", requestRoll);
  keepRollBtn.addEventListener("click", function () { settleRerollDecision(false); });
  rerollBtn.addEventListener("click", function () { settleRerollDecision(true); });

  /* ---------- 音量與開關：主畫面設定與戰鬥暫停選單共用同一組狀態 ---------- */
  function syncAudioControls() {
    document.querySelectorAll("[data-audio-toggle]").forEach(function (btn) {
      const on = btn.dataset.audioToggle === "music" ? musicOn : soundOn;
      btn.textContent = on ? "開" : "關";
      btn.setAttribute("aria-pressed", String(on));
    });
    document.querySelectorAll("[data-volume]").forEach(function (slider) {
      const value = slider.dataset.volume === "music" ? musicVolume : sfxVolume;
      slider.value = String(Math.round(value * 100));
    });
    document.querySelectorAll("[data-volume-value]").forEach(function (el) {
      const value = el.dataset.volumeValue === "music" ? musicVolume : sfxVolume;
      el.textContent = Math.round(value * 100) + "%";
    });
    document.querySelectorAll("[data-volume-row]").forEach(function (row) {
      const on = row.dataset.volumeRow === "music" ? musicOn : soundOn;
      row.classList.toggle("is-off", !on);
    });
  }

  document.querySelectorAll("[data-audio-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (btn.dataset.audioToggle === "music") {
        musicOn = !musicOn;
        if (musicOn) {
          musicStep = 0;
          startMusic();
        } else {
          stopMusic();
        }
      } else {
        soundOn = !soundOn;
        if (soundOn) {
          ensureAudio();
          playSound("immune");
        }
      }
      syncAudioControls();
    });
  });

  document.querySelectorAll("[data-volume]").forEach(function (slider) {
    slider.addEventListener("input", function () {
      const value = Number(slider.value) / 100;
      if (slider.dataset.volume === "music") {
        musicVolume = value;
        applyMusicVolume(.15);
      } else {
        sfxVolume = value;
        if (sfxMaster && audioCtx) {
          sfxMaster.gain.setTargetAtTime(sfxVolume / .8 * SOUND_BOOST, audioCtx.currentTime, .03);
        }
      }
      syncAudioControls();
    });
    // 放開音效滑桿時播一聲，讓玩家聽到現在的音效音量。
    slider.addEventListener("change", function () {
      if (slider.dataset.volume === "sfx" && soundOn) playSound("immune");
    });
  });

  /* ---------- 戰鬥速度：主畫面設定與戰鬥暫停選單共用同一組狀態 ---------- */
  function syncSpeedControls() {
    document.querySelectorAll("[data-battle-speed]").forEach(function (btn) {
      btn.setAttribute("aria-pressed",
        String(Number(btn.dataset.battleSpeed) === battleSpeed));
    });
    document.documentElement.style.setProperty(
      "--battle-time-scale", String(1 / battleSpeed));
  }

  document.querySelectorAll("[data-battle-speed]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      battleSpeed = Number(btn.dataset.battleSpeed) || 1;
      syncSpeedControls();
      playSound("immune");
    });
  });

  /* ---------- 主畫面齒輪：設定面板 ---------- */
  function openSettings() {
    settingsOverlay.hidden = false;
    document.body.classList.add("settings-open");
    settingsCloseBtn.focus();
  }
  function closeSettings() {
    settingsOverlay.hidden = true;
    document.body.classList.remove("settings-open");
    menuGearBtn.focus();
  }
  menuGearBtn.addEventListener("click", openSettings);
  settingsCloseBtn.addEventListener("click", closeSettings);
  settingsOverlay.addEventListener("click", function (event) {
    if (event.target === settingsOverlay) closeSettings();
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !settingsOverlay.hidden) closeSettings();
  });
  window.addEventListener("resize", resizeFxCanvas);

  document.querySelector("#menu-characters").innerHTML =
    PLAYABLE_CLASSES.map(function (key) {
      return '<div class="menu-character class-' + key + '"><div class="menu-character-art">' +
        characterSVG(key, "menu-" + key) + '</div><span class="menu-character-name">' + CLASSES[key].name +
        '</span><span class="menu-character-hp">HP ' + CLASSES[key].hp + "</span></div>";
    }).join("");

  buildDiceCube();
  syncAudioControls();
  syncSpeedControls();
  renderPvpSetup();
  renderLottery();
  renderSelection();
  renderGuide();
  showScreen("menu");
}
