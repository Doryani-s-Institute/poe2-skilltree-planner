import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const UPSTREAM = process.env.POE2_UPSTREAM_DIR || path.join(ROOT, 'upstream');
const DATA_DIR = path.join(ROOT, 'data');
const OUT_DIR = path.join(ROOT, 'generated');
fs.mkdirSync(OUT_DIR, { recursive: true });

if (!fs.existsSync(path.join(UPSTREAM, 'data.json'))) {
  console.error('Missing upstream/data.json. Clone https://github.com/grindinggear/poe2-skilltree-export into ./upstream first (or set POE2_UPSTREAM_DIR).');
  process.exit(1);
}

const d10 = JSON.parse(fs.readFileSync(path.join(UPSTREAM, 'data.json'), 'utf8'));
const d05cnPath = process.env.POE2_05_CN_TREE || '';
const d05enPath = process.env.POE2_05_EN_TREE || '';
const zhDir = process.env.POE2_ZH_DICT_DIR || '';

const d05cn = d05cnPath && fs.existsSync(d05cnPath) ? JSON.parse(fs.readFileSync(d05cnPath, 'utf8')) : { nodes: {} };
const d05en = d05enPath && fs.existsSync(d05enPath) ? JSON.parse(fs.readFileSync(d05enPath, 'utf8')) : { nodes: {} };

const loadZhEntries = (file) => {
  if (!zhDir) return {};
  const p = path.join(zhDir, file);
  if (!fs.existsSync(p)) return {};
  return JSON.parse(fs.readFileSync(p, 'utf8')).entries || {};
};

const cleanText = (s) => String(s || '')
  .replace(/\[([^\]|]+)\|([^\]]+)\]/g, '$2')
  .replace(/\[([^\]]+)\]/g, '$1')
  .replace(/<[^>]+>\{([^}]+)\}/g, '$1')
  .replace(/\s+/g, ' ')
  .trim();

const numRe = /[+-]?\d+(?:\.\d+)?/g;

// Official PoE2 1.0 Patch Notes + Class/Ascendancy/Keystone/High-frequency 1.0 Glossary
const CLASS_ZH = {
  Marauder: '野蛮人',
  Witch: '女巫',
  Ranger: '游侠',
  Duelist: '决斗者',
  Shadow: '暗影',
  Templar: '圣堂武僧',
  Warrior: '战士',
  Sorceress: '魔巫',
  Huntress: '女猎手',
  Mercenary: '佣兵',
  Monk: '行者',
  Druid: '德鲁伊',
};

const ASC_ZH = {
  Infernalist: '狱火师',
  'Blood Mage': '血法师',
  Lich: '巫妖',
  'Abyssal Lich': '深渊巫妖',
  Deadeye: '锐眼',
  Pathfinder: '追猎者',
  'Master at Arms': '武器大师',
  Knight: '骑士',
  Assassin: '刺客',
  Infiltrator: '潜行者',
  Titan: '泰坦',
  Warbringer: '战争使者',
  'Smith of Kitava': '奇塔弗铁匠',
  Stormweaver: '风暴编织者',
  Chronomancer: '时空术士',
  'Disciple of Varashta': '瓦拉什塔门徒',
  Amazon: '亚马逊',
  'Spirit Walker': '唤灵行者',
  Ritualist: '仪式师',
  Tactician: '战术家',
  Witchhunter: '猎巫人',
  'Gemling Legionnaire': '古灵使徒',
  'Martial Artist': '武术大师',
  Invoker: '祈求者',
  'Acolyte of Chayula': '夏乌拉追随者',
  Oracle: '神谕者',
  Shaman: '萨满',
};

const EXTRA_NAMES_ZH = {
  // 1.0 New Keystones (official 1.0 PN)
  'Embrace the Night': '拥抱黑夜',
  'Indomitable Will': '不屈意志',
  'Emergency Aid': '紧急救护',
  'Withering Disintegration': '凋零崩解',
  'Trarthan Ingenuity': '特拉特斯奇巧',
  'Arcane Archery': '奥术箭术',
  // Frequent 1.0 small/notable names
  'Jewel Socket': '珠宝插槽',
  'Sinister Jewel Socket': '险恶珠宝插槽',
  'Attribute': '属性',
  'Ambush Damage': '伏击伤害',
  'Flask Charges': '药剂充能',
  'Shade Life': '幽影生命',
  'Faster Poison': '加速中毒',
  'Readied Stance Damage': '预备姿态伤害',
  'Trap Cooldown Recovery Rate': '陷阱冷却回复速度',
  'Bleeding Speed': '流血速度',
  'Damage while Buried Blade in Presence': '埋藏之刃存在时伤害',
  'Shade Duration': '幽影持续时间',
  'Recoup Speed': '吸纳速度',
  'Chance for Additional Fissures': '额外裂隙几率',
  'Fissure Damage': '裂隙伤害',
  'Shade Damage': '幽影伤害',
  'Hazard Area of Effect': '危害范围效果',
  'Impale Magnitude': '穿刺强度',
  'Fragment Skill Detonation Time': '碎片技能引爆时间',
  'Attack Damage against Bleeding Enemies': '对流血敌人的攻击伤害',
  'Damage if Consumed Frenzy Charge': '消耗狂怒球后伤害',
  'Flask Effect Duration and Physical Damage': '药剂持续时间与物理伤害',
  'Flask Charges and Physical Damage': '药剂充能与物理伤害',
  'Spell Damage with Martial Weapons': '战武法术伤害',
  'Rage Decay Rate': '盛怒衰减速度',
  'Faster Ignites': '加速点燃',
  'Aftershock Chance': '余震几率',
  'Fire Damage if Consumed Endurance Charge': '消耗耐力球后火焰伤害',
  'Two Handed Accuracy': '双手武器命中',
  'Quarterstaff Area of Effect': '长杖范围效果',
  'Mana Regeneration and Arcane Surge Effect': '魔力再生与秘术增强效果',
  'Grenade Mastery': '手雷专精',
  'Blood Dominance': '鲜血支配',
  'Crimson Blade': '赤红刀锋',
  'Sanguine Tides': '血魔之潮',
  'Pyromantic Pact': '纵火之契',
  'Loyal Pack': '忠诚兽群',
  'Ketashi Retainer': '科塔席家臣',
  'Infernal Pact': '炼狱之契',
  'Order of the Keepers': '守护者教团',
  'Shared Teachings': '共同教诲',
  'Unraveling': '解析',
  'Traditions of Combat': '战斗传统',
  'Lessons in War': '战争之道',
  'Perfect Crime': '完美犯罪',
  'Rivers of Blood': '血河',
  'Maraketh Artefacts': '马拉克斯遗物',
  'Vaal Artefacts': '瓦尔遗物',
};

// Official-terminology 1.0 stat templates ({0}, {1} match extracted numbers in order)
const EXTRA_STAT_TEMPLATES = [
  ['Add {0}% of maximum Energy Shield to your Stun Threshold', '将能量护盾上限的 {0}% 加入你的晕眩阈值'],
  ['{0}% increased Damage with Ambushing Skills', '伏击技能伤害提高 {0}%'],
  ['Add {0}% of maximum Energy Shield to your Ailment Threshold', '将能量护盾上限的 {0}% 加入你的异常状态阈值'],
  ['Add {0}% of maximum Energy Shield to your Freeze Threshold', '将能量护盾上限的 {0}% 加入你的冻结阈值'],
  ['{0}% Surpassing chance for Slam Skills you use yourself to cause an Aftershock', '你自己使用的猛击技能有 {0}% 超额几率触发余震'],
  ['{0}% Surpassing chance for Mace Slam Skills you use yourself to cause an Aftershock', '你自己使用的锤类猛击技能有 {0}% 超额几率触发余震'],
  ['{0}% Surpassing chance for Shapeshift Slam Skills you use yourself to cause an Aftershock', '你自己使用的变形猛击技能有 {0}% 超额几率触发余震'],
  ['Shades have {0}% increased maximum Life', '幽影的生命上限提高 {0}%'],
  ['{0}% increased Decay inflicted', '施加的朽坏效果提高 {0}%'],
  ['{0}% Surpassing Chance to create an additional Fissure', '有 {0}% 超额几率额外创造 1 道裂隙'],
  ['{0}% Surpassing Chance for Fissures to Branch an additional time', '裂隙有 {0}% 超额几率额外分叉 1 次'],
  ['{0}% increased Damage if you have used a skill from Ready Stance Recently', '近期使用过预备姿态技能时，伤害提高 {0}%'],
  ['{0}% Surpassing chance to extract an additional Impale', '有 {0}% 超额几率额外提取 1 层穿刺'],
  ['{0}% increased Shade duration', '幽影持续时间延长 {0}%'],
  ["{0}% increased Damage if you've consumed a Frenzy Charge in the past {1} seconds", '过去 {1} 秒内消耗过狂怒球时，伤害提高 {0}%'],
  ["{0}% increased Skill Speed if you've consumed a Frenzy Charge in the past {1} seconds", '过去 {1} 秒内消耗过狂怒球时，技能速度提高 {0}%'],
  ['{0}% increased Damage while a Buried Blade is in your Presence', '你存在范围内有埋藏之刃时，伤害提高 {0}%'],
  ['Fragment Skills have {0}% increased Freeze Buildup', '碎片技能的冻结积蓄提高 {0}%'],
  ['Fragment Skills have {0}% reduced Detonation Time', '碎片技能的引爆时间缩短 {0}%'],
  ['Fragment Skills have {0}% increased Detonation Time', '碎片技能的引爆时间延长 {0}%'],
  ['Fragment Skills deal {0}% increased Damage', '碎片技能造成的伤害提高 {0}%'],
  ['Fragment Skills have {0}% increased Area of Effect', '碎片技能的范围效果扩大 {0}%'],
  ['{0}% increased Spell Damage while wielding a Martial Weapon', '装备战武时，法术伤害提高 {0}%'],
  ['{0}% increased Mana Cost Efficiency of Skills used by Totems', '图腾使用技能的魔力消耗效能提高 {0}%'],
  ['{0} to Maximum Darkness', '黑暗上限 {0}'],
  ['Skills which create Fissures deal {0}% increased Damage', '创造裂隙的技能伤害提高 {0}%'],
  ['Skills which create Fissures have {0}% increased Duration', '创造裂隙的技能持续时间延长 {0}%'],
  ['{0}% increased damage with Shades', '幽影造成的伤害提高 {0}%'],
  ["{0}% increased Armour if you've consumed an Endurance Charge in the past {1} seconds", '过去 {1} 秒内消耗过耐力球时，护甲提高 {0}%'],
  ["{0}% increased Fire Damage if you've consumed an Endurance Charge in the past {1} seconds", '过去 {1} 秒内消耗过耐力球时，火焰伤害提高 {0}%'],
  ["{0}% increased Critical Damage Bonus if you've consumed a Power Charge in the past {1} seconds", '过去 {1} 秒内消耗过暴击球时，暴击伤害加成提高 {0}%'],
  ['{0}% increased Movement Speed while in Stealth', '潜行时移动速度提高 {0}%'],
  ['{0}% increased Mana Regeneration rate while in Stealth', '潜行时魔力再生速度提高 {0}%'],
  ['Bow Attacks have {0}% Surpassing chance to fire an additional Projectile', '弓类攻击有 {0}% 超额几率额外发射 1 个投射物'],
  ['Critical Hits Break {0}% increased Armour', '暴击击碎护甲量提高 {0}%'],
  ['{0}% increased Damage with Hits against Pinned Enemies', '击中被定身敌人的伤害提高 {0}%'],
  ['You can apply {0} Maximum Impales on targets', '你可在目标上施加的穿刺上限 {0}'],
  ['{0}% increased Critical Damage Bonus against Stunned Enemies', '对被晕眩敌人的暴击伤害加成提高 {0}%'],
  ['{0}% increased Critical Damage Bonus against Unique Enemies', '对传奇敌人的暴击伤害加成提高 {0}%'],
  ['{0}% increased Sand Disk Travel Distance', '沙盘飞行距离延长 {0}%'],
  ['Sand Disks have {0}% increased Area of Effect', '沙盘范围效果扩大 {0}%'],
  ['Hits from your Sand Disks inflict {0} Wind Blade', '你的沙盘击中时施加 {0} 层风刃'],
  ['{0}% reduced Movement Speed Penalty while Readied', '预备状态下的移动速度惩罚降低 {0}%'],
  ['{0}% reduced Movement Speed Penalty while Blocking', '格挡时的移动速度惩罚降低 {0}%'],
  ['Martial Weapons have {0}% reduced Attribute Requirements', '战武的属性需求降低 {0}%'],
  ['Traps have {0}% Surpassing Chance to Rearm', '陷阱有 {0}% 超额几率重新武装'],
  ['Hazards have {0}% Surpassing Chance to Rearm', '危害有 {0}% 超额几率重新武装'],
  ['Gain {0} Rage on Melee Hit while a Buried Blade is in your Presence', '存在范围内有埋藏之刃时，近战击中获得 {0} 点盛怒'],
  ['{0}% increased Melee Damage with Hits on targets within {1} metres', '对 {1} 米内目标的近战击中伤害提高 {0}%'],
  ["{0}% increased Spell Damage if you've used a Mana Flask in the past {1} seconds", '过去 {1} 秒内使用过魔力药剂时，法术伤害提高 {0}%'],
  ["{0}% increased Attack Speed if you've used a Flask in the past {1} seconds", '过去 {1} 秒内使用过药剂时，攻击速度提高 {0}%'],
  ['{0}% reduced additional Life Loss from Corrupted Blood', '腐化之血造成的额外生命流失降低 {0}%'],
  ['{0}% increased Attack Speed while you have a Totem', '拥有图腾时攻击速度提高 {0}%'],
  ['Boosted Skills have a {0}% chance to Intimidate on hit', '强化技能击中有 {0}% 几率威吓敌人'],
  ['Boosted Skills deal {0}% increased Damage', '强化技能造成的伤害提高 {0}%'],
  ['{0} to Buried Blade Limit', '埋藏之刃上限 {0}'],
  ['{0} to Shade Limit', '幽影上限 {0}'],
  ['Opening Blows have {0}% increased Critical Damage Bonus', '先手一击的暴击伤害加成提高 {0}%'],
  ['Opening Blows deal {0}% increased Damage', '先手一击造成的伤害提高 {0}%'],
  ['{0}% chance to not destroy Corpses when Consuming them', '吞噬灵柩时有 {0}% 几率不摧毁灵柩'],
  ['Skills used while Readied have {0}% increased Critical Damage Bonus', '预备状态下使用的技能暴击伤害加成提高 {0}%'],
  ['Remove Ignite on you when you use a Mana Flask', '使用魔力药剂时移除你身上的点燃状态'],
  ['{0}% increased effect of Intimidate', '威吓效果提高 {0}%'],
  ['{0}% increased Skill Effect Duration for Plant Skills', '植物技能的效果持续时间延长 {0}%'],
  ['{0}% increased Accuracy Rating with Melee Weapons', '近战武器的命中值提高 {0}%'],
  ['{0}% of Damage is taken from Mana before Life if you\'ve', '若你在以下条件下，{0}% 伤害先由魔力承受再由生命承受：'],
  ['used a Mana Flask in the past {0} seconds', '过去 {0} 秒内使用过魔力药剂'],
  ['{0}% increased Mana Cost Efficiency of Attacks if you\'ve', '若满足以下条件，攻击技能的魔力消耗效能提高 {0}%：'],
  ['Select a Warband to reveal new Passive Skills', '选择一个战团以揭示新的天赋技能'],
  ['Bleeding you inflict deals damage {0}% faster', '你施加的流血造成伤害的速度加快 {0}%'],
  ['Ignites you inflict deal damage {0}% faster', '你施加的点燃造成伤害的速度加快 {0}%'],
  ['Poisons you inflict deal damage {0}% faster', '你施加的中毒造成伤害的速度加快 {0}%'],
  ['{0}% faster start of Energy Shield Recharge', '能量护盾充能开始速度加快 {0}%'],
  ['• {0} to maximum Runic Ward per {1} Armour and Evasion on Equipped Body Armour', '• 装备的胸甲每有 {1} 点护甲与闪避，符文结界上限 {0}'],
  ['• {0} to maximum Runic Ward per {1} Energy Shield on Equipped Body Armour', '• 装备的胸甲每有 {1} 点能量护盾，符文结界上限 {0}'],
  ['• Chosen Skill has {0}% increased Runic Ward Cost Efficiency and no Reservation', '• 所选技能的符文结界消耗效能提高 {0}% 且无保留'],
  ['+5 to any Attribute', '任意属性 +5'],
];

const exactName = new Map();
const exactStat = new Map();
const tmplStat = new Map();

function registerPair(enRaw, zhRaw, isName = false) {
  const en = cleanText(enRaw);
  const zh = cleanText(zhRaw);
  if (!en || !zh || en.startsWith('##')) return;
  const lk = en.toLowerCase();
  if (isName) {
    if (!exactName.has(lk)) exactName.set(lk, zh);
    return;
  }
  if (!exactStat.has(lk)) exactStat.set(lk, zh);
  const enNums = en.match(numRe) || [];
  const zhNums = zh.match(numRe) || [];
  if (en.includes('{0}')) {
    const tk = en.replace(/\{\d+\}/g, '#').replace(numRe, '#').toLowerCase();
    if (!tmplStat.has(tk)) tmplStat.set(tk, { zh, isBrace: true });
  } else if (enNums.length > 0 && enNums.length === zhNums.length) {
    const tk = en.replace(numRe, '#').toLowerCase();
    if (!tmplStat.has(tk)) {
      const used = new Set();
      const mapIdx = [];
      let ok = true;
      for (const zn of zhNums) {
        const zAbs = zn.replace(/^[+-]/, '');
        let found = -1;
        for (let i = 0; i < enNums.length; i++) {
          if (!used.has(i) && enNums[i].replace(/^[+-]/, '') === zAbs) { found = i; used.add(i); break; }
        }
        if (found === -1) { ok = false; break; }
        mapIdx.push(found);
      }
      if (ok) tmplStat.set(tk, { zh, mapIdx, isBrace: false });
    }
  }
}

// Priority 0: Verified 1.0 Ascendancy & Main-Tree Chinese translations
const ascZhPath = path.join(DATA_DIR, 'asc-zh-translations.json');
if (fs.existsSync(ascZhPath)) {
  const ascZh = JSON.parse(fs.readFileSync(ascZhPath, 'utf8'));
  for (const [en, zh] of Object.entries(ascZh.names || {})) registerPair(en, zh, true);
  for (const [en, zh] of Object.entries(ascZh.stats || {})) registerPair(en, zh, false);
}
const mainNamesPath = path.join(DATA_DIR, 'main-zh-names.json');
if (fs.existsSync(mainNamesPath)) {
  const mainNames = JSON.parse(fs.readFileSync(mainNamesPath, 'utf8'));
  for (const [en, zh] of Object.entries(mainNames)) registerPair(en, zh, true);
}
const mainStatsPath = path.join(DATA_DIR, 'main-zh-stats.json');
if (fs.existsSync(mainStatsPath)) {
  const mainStats = JSON.parse(fs.readFileSync(mainStatsPath, 'utf8'));
  for (const [en, zh] of Object.entries(mainStats)) registerPair(en, zh, false);
}

// Priority 1: Explicit 1.0 glossary (official PN names & high-freq 1.0 templates)
for (const [en, zh] of Object.entries(EXTRA_NAMES_ZH)) registerPair(en, zh, true);
for (const [en, zh] of Object.entries(ASC_ZH)) registerPair(en, zh, true);
for (const [en, zh] of EXTRA_STAT_TEMPLATES) registerPair(en, zh, false);

// Priority 2: Official 0.5 EN <-> 0.5 CN aligned pairs
for (const [k, nEn] of Object.entries(d05en.nodes || {})) {
  const nCn = d05cn.nodes?.[k];
  if (!nCn) continue;
  if (nEn.name && nCn.name) registerPair(nEn.name, nCn.name, true);
  const sEn = (nEn.stats || []).flatMap((x) => x.split('\n')).map(cleanText).filter(Boolean);
  const sCn = (nCn.stats || []).flatMap((x) => x.split('\n')).map(cleanText).filter(Boolean);
  if (sEn.length === sCn.length) {
    for (let i = 0; i < sEn.length; i++) registerPair(sEn[i], sCn[i], false);
  }
}

// Priority 3: Local zh-rCN dictionaries
const zhAll = Object.assign(
  {},
  loadZhEntries('tags.json'),
  loadZhEntries('ui.json'),
  loadZhEntries('gems.json'),
  loadZhEntries('stats.json'),
  loadZhEntries('passives.json'),
);
for (const [k, v] of Object.entries(zhAll)) {
  registerPair(k, v, true);
  registerPair(k, v, false);
}

function translateName(enRaw) {
  const en = cleanText(enRaw);
  if (!en) return '';
  return exactName.get(en.toLowerCase()) || '';
}

function translateStat(enRaw) {
  const en = cleanText(enRaw);
  if (!en) return '';
  const lk = en.toLowerCase();
  if (exactStat.has(lk)) return exactStat.get(lk);
  const tk = en.replace(numRe, '#').toLowerCase();
  const entry = tmplStat.get(tk);
  if (!entry) return '';
  const nums = en.match(numRe) || [];
  if (entry.isBrace) {
    return entry.zh.replace(/\{(\d+)\}/g, (_, idx) => nums[Number(idx)] ?? _);
  }
  let pos = 0;
  return entry.zh.replace(numRe, (m) => {
    const srcIdx = entry.mapIdx[pos++];
    const val = nums[srcIdx];
    if (val === undefined) return m;
    if (m.startsWith('+') && !val.startsWith('+') && !val.startsWith('-')) return '+' + val;
    return val;
  });
}

// Build class start mapping
const classStartByIndex = new Map();
for (const [id, n] of Object.entries(d10.nodes)) {
  if (Array.isArray(n.classStartIndex)) {
    for (const idx of n.classStartIndex) classStartByIndex.set(idx, String(id));
  }
}

// Identify ascendancy start nodes
const ascStartById = new Map();
for (const [id, n] of Object.entries(d10.nodes)) {
  if (n.isAscendancyStart && n.ascendancyId) {
    ascStartById.set(n.ascendancyId, String(id));
  }
}

// Collect valid ascendancy IDs that belong to named playable ascendancies
const validAscMap = new Map(); // ascId -> asc info
const classesOut = [];
for (let i = 0; i < d10.classes.length; i++) {
  const c = d10.classes[i];
  const startNodeId = classStartByIndex.get(i);
  const startNode = d10.nodes[startNodeId];
  const allStartNb = [...new Set([...(startNode?.out || []), ...(startNode?.in || [])])].map(String);
  const entryIds = allStartNb.filter((nbId) => {
    const nb = d10.nodes[nbId];
    return nb && !nb.ascendancyId && !nb.isMastery && typeof nb.x === 'number';
  });

  const ascs = [];
  for (const a of c.ascendancies || []) {
    if (!a.name) continue;
    // Note: Abyssal Lich (Witch3b) shares Witch3 nodes with overridePairs!
    const baseAscId = ascStartById.has(a.id) ? a.id : a.id.replace(/[a-z]$/i, '');
    const ascStartId = ascStartById.get(baseAscId) || null;
    if (!ascStartId) continue;
    const ascNodes = Object.values(d10.nodes).filter((n) => n.ascendancyId === baseAscId && typeof n.x === 'number');
    const xs = ascNodes.map((n) => n.x);
    const ys = ascNodes.map((n) => n.y);
    const ascObj = {
      id: a.id,
      baseAscId,
      nameEn: a.name,
      nameZh: ASC_ZH[a.name] || translateName(a.name) || a.name,
      startNodeId: ascStartId,
      overridePairs: Array.isArray(a.overridePairs) ? {} : (a.overridePairs || {}),
      cx: Math.round((Math.min(...xs) + Math.max(...xs)) / 2),
      cy: Math.round((Math.min(...ys) + Math.max(...ys)) / 2),
      radius: Math.round(Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 2 + 520),
    };
    ascs.push(ascObj);
    validAscMap.set(baseAscId, true);
  }

  classesOut.push({
    index: i,
    id: c.name.toLowerCase(),
    nameEn: c.name,
    nameZh: CLASS_ZH[c.name] || c.name,
    str: c.base_str,
    dex: c.base_dex,
    int: c.base_int,
    startNodeId,
    startX: Math.round(startNode?.x || 0),
    startY: Math.round(startNode?.y || 0),
    entryIds,
    overridePairs: Array.isArray(c.overridePairs) ? {} : (c.overridePairs || {}),
    ascendancies: ascs,
  });
}

// Build interactive nodes + masteries + sockets ordering
const nodesOut = {};
const masteriesOut = [];
const mainSockets = [];
let statTotal = 0, statHit = 0, nameTotal = 0, nameHit = 0;

function formatNodeData(raw) {
  const nameEn = cleanText(raw.name || '');
  const nameZh = translateName(nameEn);
  if (nameEn && raw.classStartIndex === undefined && !raw.isMastery) {
    nameTotal++;
    if (nameZh) nameHit++;
  }
  const statsEn = [];
  const statsZh = [];
  for (const s of raw.stats || []) {
    for (const line of String(s).split('\n')) {
      const en = cleanText(line);
      if (!en) continue;
      statTotal++;
      const zh = translateStat(en);
      if (zh) statHit++;
      statsEn.push(en);
      statsZh.push(zh || '');
    }
  }
  return { nameEn, nameZh, statsEn, statsZh };
}

for (const [id, n] of Object.entries(d10.nodes)) {
  if (typeof n.x !== 'number' || typeof n.y !== 'number') continue;
  // Skip placeholder unnamed ascendancies
  if (n.ascendancyId && !validAscMap.has(n.ascendancyId)) continue;
  // Skip off-tree Sinister/Blighted jewel socket bank (unconnected stacked slots)
  if (n.isJewelSocket && n.isBlighted) continue;

  if (n.isMastery) {
    masteriesOut.push({
      id: String(id),
      x: Math.round(n.x * 10) / 10,
      y: Math.round(n.y * 10) / 10,
      icon: n.icon || '',
      effect: n.activeEffectImage || '',
    });
    continue;
  }

  let kind = 'small';
  if (n.classStartIndex !== undefined) kind = 'class_start';
  else if (n.isAscendancyStart) kind = 'asc_start';
  else if (n.isKeystone) kind = 'keystone';
  else if (n.isJewelSocket) kind = 'socket';
  else if (n.isNotable) kind = 'notable';

  const { nameEn, nameZh, statsEn, statsZh } = formatNodeData(n);
  const out = {
    id: String(id),
    k: kind,
    x: Math.round(n.x * 10) / 10,
    y: Math.round(n.y * 10) / 10,
    nEn: nameEn,
    nZh: nameZh,
    sEn: statsEn,
    sZh: statsZh,
    ic: n.icon || '',
  };
  if (n.ascendancyId) out.asc = n.ascendancyId;
  if (n.isGenericAttribute) out.attr = 1;
  if (n.isFree) out.free = 1;
  if (n.isBlighted) out.anoint = 1;
  if (n.isMultipleChoice || n.isMultipleChoiceVariant) out.mc = 1;
  if (n.grantedStrength) out.gStr = n.grantedStrength;
  if (n.grantedDexterity) out.gDex = n.grantedDexterity;
  if (n.grantedIntelligence) out.gInt = n.grantedIntelligence;
  const grantedPoints = (n.grantedPassivePoints ?? 0) + (n.passivePointsGranted ?? 0);
  if (grantedPoints) out.gPts = grantedPoints;
  if (n.weaponPassivePointsGranted) out.gWpts = n.weaponPassivePointsGranted;
  if (Array.isArray(n.keystonesInRadius) && n.keystonesInRadius.length) {
    out.kir = n.keystonesInRadius.map(String);
  }
  if (n.unlockConstraint) out.uc = n.unlockConstraint;
  if (n.flavourText?.length) out.flv = n.flavourText.map(cleanText).join(' ');

  nodesOut[String(id)] = out;
  if (kind === 'socket' && !n.ascendancyId) mainSockets.push(out);
}

// Assign stable socket labels S01..S61 clockwise from top (-90 deg)
mainSockets.sort((a, b) => {
  const angA = (Math.atan2(a.y, a.x) + Math.PI * 2.5) % (Math.PI * 2);
  const angB = (Math.atan2(b.y, b.x) + Math.PI * 2.5) % (Math.PI * 2);
  if (Math.abs(angA - angB) > 0.04) return angA - angB;
  return Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y);
});
mainSockets.forEach((s, idx) => {
  s.code = 'S' + String(idx + 1).padStart(2, '0');
});

// Build skill overrides referenced by classes/ascendancies
const usedOverrideIds = new Set();
for (const c of classesOut) {
  for (const ovId of Object.values(c.overridePairs || {})) usedOverrideIds.add(String(ovId));
  for (const a of c.ascendancies) {
    for (const ovId of Object.values(a.overridePairs || {})) usedOverrideIds.add(String(ovId));
  }
}
const overridesOut = {};
for (const ovId of usedOverrideIds) {
  const raw = d10.skillOverrides?.[ovId];
  if (!raw) continue;
  const { nameEn, nameZh, statsEn, statsZh } = formatNodeData(raw);
  overridesOut[ovId] = {
    nEn: nameEn,
    nZh: nameZh,
    sEn: statsEn,
    sZh: statsZh,
    ic: raw.icon || '',
  };
}

// Build deduplicated edges (main tree & ascendancies separately, no cross-links, no mastery links)
const edgeSeen = new Set();
const edgesOut = [];
for (const [id, n] of Object.entries(d10.nodes)) {
  const a = nodesOut[String(id)];
  if (!a) continue;
  const connByTarget = new Map();
  for (const c of n.connections || []) connByTarget.set(String(c.to), c);

  const targets = [...new Set([...(n.out || []), ...(n.in || [])])].map(String);
  for (const tid of targets) {
    const b = nodesOut[tid];
    if (!b) continue;
    // Never connect main tree / class_start to ascendancy nodes
    if ((a.asc || '') !== (b.asc || '')) continue;
    // Skip hidden connections (e.g., Smith of Kitava internal sub-nodes if flagged)
    if (d10.nodes[id]?.hideConnection || d10.nodes[tid]?.hideConnection) continue;

    const key = Number(id) < Number(tid) ? `${id}-${tid}` : `${tid}-${id}`;
    if (edgeSeen.has(key)) continue;
    edgeSeen.add(key);

    // Check connection arc metadata from either direction
    let conn = connByTarget.get(tid);
    if (!conn || !conn.orbit) {
      const rev = (d10.nodes[tid]?.connections || []).find((c) => String(c.to) === String(id));
      if (rev && rev.orbit) conn = rev;
    }
    if (conn && conn.orbit && typeof conn.orbitX === 'number' && typeof conn.orbitY === 'number') {
      edgesOut.push([String(id), tid, conn.orbit, Math.round(conn.orbitX * 10) / 10, Math.round(conn.orbitY * 10) / 10]);
    } else {
      edgesOut.push([String(id), tid, 0]);
    }
  }
}

// Collect compact sprite frames used by our renderer
const loadSpriteFrames = (file) => {
  const raw = JSON.parse(fs.readFileSync(path.join(UPSTREAM, 'assets', file), 'utf8'));
  const frames = {};
  for (const [k, v] of Object.entries(raw.frames)) {
    const f = v.frame;
    frames[k] = [f.x, f.y, f.w, f.h];
  }
  return { size: raw.meta.size, frames };
};

const frameSprites = loadSpriteFrames('frame.json');
const skillsActive = loadSpriteFrames('skills.json');
const skillsDisabled = loadSpriteFrames('skills-disabled.json');
const groupBgSprites = loadSpriteFrames('group-background.json');

// Prune skill sprite maps to only icons actually referenced by nodes or overrides
const usedIcons = new Set();
for (const n of Object.values(nodesOut)) if (n.ic) usedIcons.add(n.ic);
for (const o of Object.values(overridesOut)) if (o.ic) usedIcons.add(o.ic);

// Index skills.json and skills-disabled.json by prefix + fallback by raw icon path
const activeByIcon = new Map();
const disabledByIcon = new Map();
for (const [k, rect] of Object.entries(skillsActive.frames)) {
  const sep = k.indexOf(':');
  const pfx = k.slice(0, sep);
  const ic = k.slice(sep + 1);
  if (!activeByIcon.has(ic)) activeByIcon.set(ic, {});
  activeByIcon.get(ic)[pfx] = rect;
}
for (const [k, rect] of Object.entries(skillsDisabled.frames)) {
  const sep = k.indexOf(':');
  const pfx = k.slice(0, sep);
  const ic = k.slice(sep + 1);
  if (!disabledByIcon.has(ic)) disabledByIcon.set(ic, {});
  disabledByIcon.get(ic)[pfx] = rect;
}

const activeIcons = {};
const disabledIcons = {};
let iconMapped = 0;
for (const ic of usedIcons) {
  const am = activeByIcon.get(ic);
  const dm = disabledByIcon.get(ic);
  if (am) {
    iconMapped++;
    activeIcons[ic] = am.keystoneActive || am.notableActive || am.normalActive || Object.values(am)[0];
    // Preserve specific variant when same icon path exists in multiple sizes
    if (am.normalActive && am.notableActive) {
      activeIcons['normal:' + ic] = am.normalActive;
      activeIcons['notable:' + ic] = am.notableActive;
    }
  }
  if (dm) {
    disabledIcons[ic] = dm.keystoneInactive || dm.notableInactive || dm.normalInactive || Object.values(dm)[0];
    if (dm.normalInactive && dm.notableInactive) {
      disabledIcons['normal:' + ic] = dm.normalInactive;
      disabledIcons['notable:' + ic] = dm.notableInactive;
    }
  } else if (activeIcons[ic]) {
    disabledIcons[ic] = activeIcons[ic];
  }
}

// Connectivity sanity check on main tree
const adj = new Map();
for (const [a, b] of edgesOut) {
  if (!adj.has(a)) adj.set(a, []);
  if (!adj.has(b)) adj.set(b, []);
  adj.get(a).push(b);
  adj.get(b).push(a);
}
const vis = new Set();
const startSample = classesOut[1].entryIds[0];
const q = [startSample];
vis.add(startSample);
while (q.length) {
  const cur = q.shift();
  for (const nb of adj.get(cur) || []) {
    if (!vis.has(nb) && nodesOut[nb] && !nodesOut[nb].asc && nodesOut[nb].k !== 'class_start') {
      vis.add(nb);
      q.push(nb);
    }
  }
}
const reachableSockets = mainSockets.filter((s) => vis.has(s.id)).length;
const reachableKeystones = Object.values(nodesOut).filter((n) => n.k === 'keystone' && vis.has(n.id)).length;

const payload = {
  version: '1.0.0 preview',
  source: 'grindinggear/poe2-skilltree-export',
  bounds: { minX: -13200, maxX: 13200, minY: -12900, maxY: 13100 },
  classes: classesOut,
  nodes: nodesOut,
  edges: edgesOut,
  overrides: overridesOut,
  sprites: {
    frame: frameSprites.frames,
    groupBg: groupBgSprites.frames,
    activeIcons,
    disabledIcons,
  },
};

fs.writeFileSync(path.join(OUT_DIR, 'tree-data.json'), JSON.stringify(payload));
const sizeMB = (fs.statSync(path.join(OUT_DIR, 'tree-data.json')).size / 1048576).toFixed(2);
console.log('=== BUILD DATA SUMMARY ===');
console.log(`Nodes: ${Object.keys(nodesOut).length} (Main sockets: ${mainSockets.length}, Keystones: ${Object.values(nodesOut).filter(n => n.k === 'keystone').length}, Notables: ${Object.values(nodesOut).filter(n => n.k === 'notable').length}, Ascendancy: ${Object.values(nodesOut).filter(n => n.asc).length})`);
console.log(`Edges: ${edgesOut.length} (curved arcs: ${edgesOut.filter(e => e[2] !== 0).length})`);
console.log(`Main connectivity from Witch start: ${vis.size} nodes, ${reachableSockets}/${mainSockets.length} sockets, ${reachableKeystones}/38 keystones`);
console.log(`Classes: ${classesOut.length}, Overrides: ${Object.keys(overridesOut).length}`);
console.log(`Icons mapped: ${iconMapped}/${usedIcons.size}`);
console.log(`ZH Name coverage: ${nameHit}/${nameTotal} (${(nameHit / nameTotal * 100).toFixed(1)}%)`);
console.log(`ZH Stat coverage: ${statHit}/${statTotal} (${(statHit / statTotal * 100).toFixed(1)}%)`);
console.log(`tree-data.json size: ${sizeMB} MB`);
