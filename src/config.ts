import type {
  ArtistDef,
  ArtistPersonality,
  ExcuseDef,
  ItemDef,
  ItemId,
  PersonalityConfig,
  PublisherLevelDef,
  ShopDef,
  ShopId,
} from './types';

export const GAME_DURATION_SEC = 180;
export const OFFICE_HALF_W = 8.6;
export const OFFICE_HALF_D = 6.6;
export const OUTDOOR_MAX_X = 24.0;
export const DOOR_HALF_WIDTH = 1.7;
export const PLAYER_SPAWN: [number, number, number] = [0, 0, 4.2];
export const SHOP_INTERACT_POS: [number, number, number] = [11.6, 0, -1.3];
export const SHOP_STALL_POS: [number, number, number] = [11.6, 0, -3.5];
export const DOOR_WORLD_POS: [number, number, number] = [OFFICE_HALF_W, 0, 0];
export const STARTING_SALARY = 100;
export const COACH_COST = 40;
export const RECRUIT_COST = 60;
export const IGNORE_PENALTY_FIRST_SEC = 24;
export const IGNORE_PENALTY_REPEAT_SEC = 16;
export const RAGE_CRITICAL_THRESHOLD = 75;
export const VOLUNTARY_BURST_MIN_RAGE = 25;
export const FULFILL_RAGE_GAIN = 30;
export const SURVEY_INTERVAL_SEC = 42;
export const CHAPTERS_PER_SEASON = 4;

export const PUBLISHER_LEVELS: PublisherLevelDef[] = [
  {
    level: 1,
    name: '簡陋小屋',
    minRep: 0,
    minArtists: 1,
    maxArtists: 2,
    badge: '🏚️ Lv.1 簡陋小屋',
    desc: '只有兩張書桌的破舊小屋（最低需 1 位漫畫家），門外有 24H 便利店！',
  },
  {
    level: 2,
    name: '新興工作室',
    minRep: 110,
    minArtists: 2,
    maxArtists: 3,
    badge: '🏡 Lv.2 新興工作室',
    desc: '解鎖第 3 位漫畫家「阿宅健太」（最低需 2 人），門外新開【匠人漫畫文具店】！',
  },
  {
    level: 3,
    name: '人氣編輯部',
    minRep: 260,
    minArtists: 3,
    maxArtists: 4,
    badge: '🏢 Lv.3 人氣編輯部',
    desc: '解鎖第 4 位漫畫家「貓奴美咲」（最低需 3 人），門外新開【奇葩靈感雜貨鋪】！',
  },
  {
    level: 4,
    name: '黃金雜誌社',
    minRep: 460,
    minArtists: 4,
    maxArtists: 5,
    badge: '🌟 Lv.4 黃金雜誌社',
    desc: '解鎖第 5 位王牌新人「新星阿誠」（最低需 4 人，不可少於四人！），可培養 2 位主力！',
  },
  {
    level: 5,
    name: '一流出版社',
    minRep: 720,
    minArtists: 5,
    maxArtists: 5,
    badge: '👑 Lv.5 一流出版社',
    desc: '業界傳奇殿堂（最低需 5 位全員到齊）！豪華裝潢與頂尖漫畫家團隊大集結！',
  },
];

export function getPublisherInfo(level: number): PublisherLevelDef {
  const idx = Math.max(0, Math.min(PUBLISHER_LEVELS.length - 1, level - 1));
  return PUBLISHER_LEVELS[idx];
}

export function getPublisherLevelForRep(rep: number): number {
  let lv = 1;
  for (const def of PUBLISHER_LEVELS) {
    if (rep >= def.minRep) lv = def.level;
  }
  return lv;
}

export function getNextLevelRep(level: number): number | null {
  const next = PUBLISHER_LEVELS.find((p) => p.level === level + 1);
  return next ? next.minRep : null;
}

export const SHOPS: ShopDef[] = [
  {
    id: 'convenience',
    name: '24H 催稿便利店',
    shortName: '24H 便利店',
    emoji: '🏪',
    unlockLevel: 1,
    stallPos: [11.6, 0, -3.5],
    stallRotY: 0,
    interactPos: [11.6, 0, -1.3],
    signLine1: '24H 催稿便利店',
    signLine2: '能量飲 · 抹茶 · 獵奇零食',
    signBg: '#fffaf0',
    signAccent: '#ff5e78',
    tintColor: 0xffffff,
    ringColor: 0xffb82e,
    itemIds: ['energy', 'matcha', 'chips'],
  },
  {
    id: 'stationery',
    name: '匠人漫畫文具店',
    shortName: '漫畫文具店',
    emoji: '✏️',
    unlockLevel: 2,
    stallPos: [16.2, 0, -3.5],
    stallRotY: 0,
    interactPos: [16.2, 0, -1.3],
    signLine1: '匠人漫畫文具店',
    signLine2: '黃金筆 · 機械鍵帽 · 眼罩',
    signBg: '#e7f5ff',
    signAccent: '#1c7ed6',
    tintColor: 0xb8e2ff,
    ringColor: 0x5cc0ff,
    itemIds: ['goldpen', 'keycap', 'eyemask'],
  },
  {
    id: 'oddity',
    name: '奇葩靈感雜貨鋪',
    shortName: '奇葩雜貨鋪',
    emoji: '🔮',
    unlockLevel: 3,
    stallPos: [20.8, 0, -3.5],
    stallRotY: 0,
    interactPos: [20.8, 0, -1.3],
    signLine1: '奇葩靈感雜貨鋪',
    signLine2: '逗貓棒 · 開光水晶球',
    signBg: '#f3f0ff',
    signAccent: '#7950f2',
    tintColor: 0xe3d4ff,
    ringColor: 0xb197fc,
    itemIds: ['cattoy', 'crystal'],
  },
];

export function getShopDef(id: ShopId): ShopDef {
  return SHOPS.find((s) => s.id === id) ?? SHOPS[0];
}

export function getUnlockedShops(level: number): ShopDef[] {
  return SHOPS.filter((s) => s.unlockLevel <= level);
}

export const OFFICE_RANDOM_SPAWN_SPOTS: Array<{ pos: [number, number, number]; label: string }> = [
  { pos: [0.0, 0, -4.35], label: '咖啡吧台旁' },
  { pos: [-6.1, 0, -3.2], label: '西側備品架' },
  { pos: [6.0, 0, -3.5], label: '冰箱休息區' },
  { pos: [-1.8, 0, -0.4], label: '中央地毯左側' },
  { pos: [1.9, 0, -0.3], label: '中央地毯右側' },
  { pos: [0.0, 0, 2.2], label: '編輯部走道中' },
  { pos: [-6.8, 0, 0.2], label: '漫畫書牆邊' },
  { pos: [6.6, 0, 2.8], label: '貓咪角落旁' },
  { pos: [-2.1, 0, 4.9], label: '南側窗台邊' },
  { pos: [2.6, 0, 4.8], label: '入口迎賓區' },
  { pos: [5.6, 0, -0.5], label: '大門走道旁' },
];

export const PERSONALITIES: Record<ArtistPersonality, PersonalityConfig> = {
  procrastinator: {
    id: 'procrastinator',
    label: '拖延症',
    badgeColor: '#ffd8a8',
    desc: '交稿速度偏慢，拖久容易讓編輯火氣飆升',
    drawSpeedMult: 0.85,
    rageGainMult: 1.35,
    burstAffectionLoss: 20,
    ignoreAffectionLoss: 9,
    nurtureAffectionGain: 10,
    hitWorkBonus: 0.04,
  },
  sensitive: {
    id: 'sensitive',
    label: '玻璃心',
    badgeColor: '#ffd6e7',
    desc: '被發火爆發時好感度大跌，但細心鼓勵好感飆升超快！',
    drawSpeedMult: 0.95,
    rageGainMult: 1.0,
    burstAffectionLoss: 28,
    ignoreAffectionLoss: 13,
    nurtureAffectionGain: 16,
    hitWorkBonus: 0.08,
  },
  hotblooded: {
    id: 'hotblooded',
    label: '熱血派',
    badgeColor: '#ffc9c9',
    desc: '爆肝手速最快，比較耐罵，高好感容易畫出熱血神作！',
    drawSpeedMult: 1.25,
    rageGainMult: 0.9,
    burstAffectionLoss: 14,
    ignoreAffectionLoss: 8,
    nurtureAffectionGain: 11,
    hitWorkBonus: 0.12,
  },
  perfectionist: {
    id: 'perfectionist',
    label: '完美主義',
    badgeColor: '#e5dbff',
    desc: '作畫較慢但潛力高，高好感時神作爆發率最高！',
    drawSpeedMult: 0.8,
    rageGainMult: 1.15,
    burstAffectionLoss: 22,
    ignoreAffectionLoss: 11,
    nurtureAffectionGain: 12,
    hitWorkBonus: 0.18,
  },
};

export const STRENGTH_TIERS: Array<{ level: number; title: string; scale: number; muscle: number }> = [
  { level: 1, title: '和平實習編輯', scale: 1.0, muscle: 0.0 },
  { level: 2, title: '熱血催稿編輯', scale: 1.08, muscle: 0.35 },
  { level: 3, title: '資深總編助手', scale: 1.16, muscle: 0.65 },
  { level: 4, title: '王牌編輯主任', scale: 1.24, muscle: 0.9 },
  { level: 5, title: '傳奇出版總編', scale: 1.32, muscle: 1.15 },
];

export function getStrengthInfo(level: number) {
  const idx = Math.max(0, Math.min(STRENGTH_TIERS.length - 1, level - 1));
  return STRENGTH_TIERS[idx];
}

export const ITEMS: Record<ItemId, ItemDef> = {
  // === Office Free Random-Spawn Items ===
  coffee: {
    id: 'coffee',
    name: '冰美式咖啡',
    emoji: '🧊☕',
    modelFile: 'assets/models/item_coffee.glb',
    spawnPos: [0.0, 0, -4.35],
    stationName: '辦公室隨機處',
    glowColor: 0x58d6b2,
    source: 'office',
    price: 0,
    difficulty: 1,
    desc: '免費暢飲的提神冰美式，專治腦袋藍畫面當機',
  },
  stylus: {
    id: 'stylus',
    name: '備用繪圖筆',
    emoji: '✏️',
    modelFile: 'assets/models/item_stylus.glb',
    spawnPos: [-6.1, 0, -3.2],
    stationName: '辦公室隨機處',
    glowColor: 0x74b9ff,
    source: 'office',
    price: 0,
    difficulty: 1,
    desc: '緊急救援用的繪圖筆，從異次元找回來的備品',
  },
  duck: {
    id: 'duck',
    name: '靈感橡皮鴨',
    emoji: '🦆💡',
    modelFile: 'assets/models/item_duck.glb',
    spawnPos: [-1.8, 0, -0.4],
    stationName: '辦公室隨機處',
    glowColor: 0xffd43b,
    source: 'office',
    price: 0,
    difficulty: 1,
    desc: '對著它念台詞與解說劇情，分鏡卡關瞬間打通！',
  },
  tape: {
    id: 'tape',
    name: '萬能電工膠帶',
    emoji: '🩹🔧',
    modelFile: 'assets/models/item_tape.glb',
    spawnPos: [1.9, 0, -0.3],
    stationName: '辦公室隨機處',
    glowColor: 0x38d9a9,
    source: 'office',
    price: 0,
    difficulty: 1,
    desc: '繪圖板閃爍、椅子嘎吱響，貼一圈什麼都能修！',
  },

  // === Shop 1: 24H 催稿便利店 (Lv.1) ===
  energy: {
    id: 'energy',
    name: '限定特濃能量飲',
    emoji: '⚡🥫',
    modelFile: 'assets/models/item_energy.glb',
    spawnPos: [11.6, 0, -2.8],
    stationName: '24H 便利店',
    glowColor: 0xa9e34b,
    source: 'shop',
    shopId: 'convenience',
    price: 80,
    difficulty: 1,
    desc: '超商限定超濃縮能量飲，瞬間開啟熱血爆肝二檔！',
  },
  matcha: {
    id: 'matcha',
    name: '手刷抹茶歐蕾',
    emoji: '🍵✨',
    modelFile: 'assets/models/item_matcha.glb',
    spawnPos: [12.4, 0, -2.8],
    stationName: '24H 便利店',
    glowColor: 0x8ce99a,
    source: 'shop',
    shopId: 'convenience',
    price: 100,
    difficulty: 1,
    desc: '街角職人現泡抹茶，撫平浮躁與玻璃心的療癒神飲！',
  },
  chips: {
    id: 'chips',
    name: '香菜口味洋芋片',
    emoji: '🌿🥔',
    modelFile: 'assets/models/item_chips.glb',
    spawnPos: [13.2, 0, -2.8],
    stationName: '24H 便利店',
    glowColor: 0x69db7c,
    source: 'shop',
    shopId: 'convenience',
    price: 90,
    difficulty: 1,
    desc: '半夜限定獵奇零嘴，一口下去反派表情靈感狂湧！',
  },

  // === Shop 2: 匠人漫畫文具店 (Lv.2) ===
  goldpen: {
    id: 'goldpen',
    name: '傳說黃金沾水筆',
    emoji: '🖊️👑',
    modelFile: 'assets/models/item_goldpen.glb',
    spawnPos: [16.4, 0, -2.8],
    stationName: '漫畫文具店',
    glowColor: 0xffd43b,
    source: 'shop',
    shopId: 'stationery',
    price: 160,
    difficulty: 2,
    desc: '畫起來自帶金光的傳說級沾水筆，專治線條強迫症！',
  },
  keycap: {
    id: 'keycap',
    name: '靜音機械鍵帽',
    emoji: '⌨️✨',
    modelFile: 'assets/models/item_keycap.glb',
    spawnPos: [17.2, 0, -2.8],
    stationName: '漫畫文具店',
    glowColor: 0x74c0fc,
    source: 'shop',
    shopId: 'stationery',
    price: 120,
    difficulty: 2,
    desc: '拯救彈飛的 Ctrl+Z 鍵！清脆手感讓修圖效率翻倍！',
  },
  eyemask: {
    id: 'eyemask',
    name: '溫熱蒸汽眼罩',
    emoji: '😴♨️',
    modelFile: 'assets/models/item_eyemask.glb',
    spawnPos: [18.0, 0, -2.8],
    stationName: '漫畫文具店',
    glowColor: 0xffa8c5,
    source: 'shop',
    shopId: 'stationery',
    price: 110,
    difficulty: 2,
    desc: '舒緩爆肝盯螢幕的酸澀雙眼，再也不把主角畫成馬鈴薯！',
  },

  // === Shop 3: 奇葩靈感雜貨鋪 (Lv.3) ===
  cattoy: {
    id: 'cattoy',
    name: '豪華羽毛逗貓棒',
    emoji: '🪶🐱',
    modelFile: 'assets/models/item_cattoy.glb',
    spawnPos: [14.4, 0, 3.2],
    stationName: '奇葩雜貨鋪',
    glowColor: 0xff8ec6,
    source: 'shop',
    shopId: 'oddity',
    price: 140,
    difficulty: 3,
    desc: '頂級手工羽毛逗貓棒，瞬間把壓在原稿上的貓主子引開！',
  },
  crystal: {
    id: 'crystal',
    name: '開光靈感水晶球',
    emoji: '🔮⚡',
    modelFile: 'assets/models/item_crystal.glb',
    spawnPos: [15.6, 0, 3.2],
    stationName: '奇葩雜貨鋪',
    glowColor: 0xb197fc,
    source: 'shop',
    shopId: 'oddity',
    price: 180,
    difficulty: 3,
    desc: '驅散水星逆行與存在主義危機，強行召喚離家出走的靈感之神！',
  },
};

export const OFFICE_ITEM_IDS: ItemId[] = ['coffee', 'stylus', 'duck', 'tape'];
export const SHOP_ITEM_IDS: ItemId[] = ['energy', 'matcha', 'chips', 'goldpen', 'keycap', 'eyemask', 'cattoy', 'crystal'];

export const EXCUSE_POOL: ExcuseDef[] = [
  // Office items (minLevel: 1)
  {
    id: 'coffee_bsod',
    excuse: '腦袋出現藍畫面當機了！快給我冰美式咖啡強制重開機！',
    solutionHint: '找辦公室的 🧊☕冰美式咖啡',
    solvedQuote: '咕嚕咕嚕…系統重開成功！手速回來了！',
    needItem: 'coffee',
    minLevel: 1,
    preferredPersonalities: ['procrastinator', 'hotblooded'],
  },
  {
    id: 'coffee_sleepy',
    excuse: '眼皮比截稿日還重…沒冰美式我會直接睡死在原稿上！',
    solutionHint: '找辦公室的 🧊☕冰美式咖啡',
    solvedQuote: '醒了醒了！這回直接爆肝畫完！',
    needItem: 'coffee',
    minLevel: 1,
  },
  {
    id: 'stylus_blackhole',
    excuse: '繪圖筆被桌底異次元黑洞吸走了！總不能用手指沾墨水吧？',
    solutionHint: '找辦公室的 ✏️備用繪圖筆',
    solvedQuote: '得救了！有筆就能把名場面畫出來！',
    needItem: 'stylus',
    minLevel: 1,
    preferredPersonalities: ['sensitive', 'procrastinator'],
  },
  {
    id: 'stylus_blunt',
    excuse: '筆尖磨成圓頭了，現在畫出來的線比我的拖稿紀錄還粗！',
    solutionHint: '找辦公室的 ✏️備用繪圖筆',
    solvedQuote: '新筆超順手！線條銳利度 MAX！',
    needItem: 'stylus',
    minLevel: 1,
  },
  {
    id: 'duck_plot',
    excuse: '主角為什麼要黑化我卡關三小時！快拿靈感橡皮鴨讓我對著它講台詞！',
    solutionHint: '找辦公室的 🦆💡靈感橡皮鴨 陪練台詞',
    solvedQuote: '嘎嘎！跟鴨子聊完瞬間想通反轉劇情了！',
    needItem: 'duck',
    minLevel: 1,
    preferredPersonalities: ['perfectionist', 'sensitive'],
  },
  {
    id: 'duck_philosophy',
    excuse: '分鏡節奏全卡死！我急需跟靈感橡皮鴨進行一場深度哲學對談！',
    solutionHint: '找辦公室的 🦆💡靈感橡皮鴨 解開分鏡心結',
    solvedQuote: '橡皮鴨眼神充滿智慧…我悟了！！',
    needItem: 'duck',
    minLevel: 1,
  },
  {
    id: 'tape_tablet',
    excuse: '繪圖板接觸不良一直閃爍！快找萬能膠帶把它跟我的靈魂一起黏牢！',
    solutionHint: '找辦公室的 🩹🔧萬能電工膠帶 固定繪圖板',
    solvedQuote: '貼上膠帶居然真的不閃了！科學奇蹟！',
    needItem: 'tape',
    minLevel: 1,
    preferredPersonalities: ['hotblooded', 'procrastinator'],
  },
  {
    id: 'tape_chair',
    excuse: '椅子一直嘎吱響害我節奏全亂！快用萬能膠帶幫我封印它！',
    solutionHint: '找辦公室的 🩹🔧萬能電工膠帶 封印椅子',
    solvedQuote: '世界安靜了！現在進入無我畫稿境界！',
    needItem: 'tape',
    minLevel: 1,
  },

  // Shop 1: 24H 便利店 (minLevel: 1)
  {
    id: 'energy_shonen',
    excuse: '熱血打鬥回少了靈魂！去便利店買限定特濃能量飲幫我開二檔！',
    solutionHint: '去 🏪24H便利店 買 ⚡🥫限定特濃能量飲',
    solvedQuote: '喔喔喔！！腎上腺素狂飆，筆尖冒煙啦！',
    needItem: 'energy',
    minLevel: 1,
    preferredPersonalities: ['hotblooded'],
  },
  {
    id: 'energy_overclock',
    excuse: '手速跟不上腦洞了！急需便利店的限定特濃能量飲超頻！',
    solutionHint: '去 🏪24H便利店 買 ⚡🥫限定特濃能量飲',
    solvedQuote: '超頻啟動！！一秒三格不是夢！',
    needItem: 'energy',
    minLevel: 1,
  },
  {
    id: 'matcha_zen',
    excuse: '心浮氣躁畫不出戀愛泡泡！快去便利店買手刷抹茶歐蕾淨化心靈！',
    solutionHint: '去 🏪24H便利店 買 🍵✨手刷抹茶歐蕾',
    solvedQuote: '好香好療癒～戀愛少女心大爆發！',
    needItem: 'matcha',
    minLevel: 1,
    preferredPersonalities: ['sensitive', 'perfectionist'],
  },
  {
    id: 'chips_cilantro',
    excuse: '半夜突然超想吃獵奇零食！沒有香菜口味洋芋片我畫不出反派的邪惡臉！',
    solutionHint: '去 🏪24H便利店 買 🌿🥔香菜口味洋芋片',
    solvedQuote: '唔哇這衝擊味蕾的味道！反派顏藝完美還原！',
    needItem: 'chips',
    minLevel: 1,
    preferredPersonalities: ['procrastinator', 'hotblooded'],
  },
  {
    id: 'chips_midnight',
    excuse: '嘴巴好寂寞想嚼脆脆的怪東西！快去便利店買香菜洋芋片救我！',
    solutionHint: '去 🏪24H便利店 買 🌿🥔香菜口味洋芋片',
    solvedQuote: '卡滋卡滋！靈感隨著香菜味衝上腦門啦！',
    needItem: 'chips',
    minLevel: 1,
  },

  // Shop 2: 匠人漫畫文具店 (minLevel: 2)
  {
    id: 'goldpen_climax',
    excuse: '這話是世紀大高潮，沒用文具店的傳說黃金沾水筆根本對不起讀者！',
    solutionHint: '去 ✏️漫畫文具店 買 🖊️👑傳說黃金沾水筆',
    solvedQuote: '這支筆在發光！！每一條網線都是藝術品！',
    needItem: 'goldpen',
    minLevel: 2,
    preferredPersonalities: ['perfectionist', 'hotblooded'],
  },
  {
    id: 'keycap_ctrlz',
    excuse: 'Ctrl+Z 鍵被我按到彈飛進虛空了！快去文具店買靜音機械鍵帽救命！',
    solutionHint: '去 ✏️漫畫文具店 買 ⌨️✨靜音機械鍵帽 修鍵盤',
    solvedQuote: '喀哒喀哒！我的復原鍵復活了！安心狂畫！',
    needItem: 'keycap',
    minLevel: 2,
    preferredPersonalities: ['perfectionist', 'procrastinator'],
  },
  {
    id: 'keycap_shortcut',
    excuse: '快捷鍵卡死讓我沒辦法縮放畫布！急需文具店的靜音機械鍵帽！',
    solutionHint: '去 ✏️漫畫文具店 買 ⌨️✨靜音機械鍵帽',
    solvedQuote: '這鍵帽手感太神啦！修圖速度直接起飛！',
    needItem: 'keycap',
    minLevel: 2,
  },
  {
    id: 'eyemask_samba',
    excuse: '連續盯螢幕十二小時，我已經看到分鏡在跳森巴舞了…快買蒸汽眼罩！',
    solutionHint: '去 ✏️漫畫文具店 買 😴♨️溫熱蒸汽眼罩 護眼',
    solvedQuote: '呼～眼睛瞬間復活！分鏡乖乖站好啦！',
    needItem: 'eyemask',
    minLevel: 2,
    preferredPersonalities: ['sensitive', 'procrastinator'],
  },
  {
    id: 'eyemask_potato',
    excuse: '眼睛酸到把男主角畫成馬鈴薯了！快去文具店買溫熱蒸汽眼罩！',
    solutionHint: '去 ✏️漫畫文具店 買 😴♨️溫熱蒸汽眼罩',
    solvedQuote: '溫熱超舒服！男主角終於變回帥哥了！',
    needItem: 'eyemask',
    minLevel: 2,
  },

  // Shop 3: 奇葩靈感雜貨鋪 (minLevel: 3)
  {
    id: 'cattoy_boss',
    excuse: '貓主子霸佔原稿當睡墊，敢趕牠我就會被抓花！快去奇葩雜貨鋪買逗貓棒！',
    solutionHint: '去 🔮奇葩雜貨鋪 買 🪶🐱豪華羽毛逗貓棒 調虎離山',
    solvedQuote: '主子去追羽毛了！趁現在極速完稿！',
    needItem: 'cattoy',
    minLevel: 3,
    preferredPersonalities: ['perfectionist', 'sensitive'],
  },
  {
    id: 'crystal_mercury',
    excuse: '今天水星逆行害我陷入存在主義危機…快去奇葩雜貨鋪買開光水晶球驅邪！',
    solutionHint: '去 🔮奇葩雜貨鋪 買 🔮⚡開光靈感水晶球 破除水逆',
    solvedQuote: '水晶球指示我下一格要畫大爆炸！太準啦！',
    needItem: 'crystal',
    minLevel: 3,
    preferredPersonalities: ['sensitive', 'perfectionist'],
  },
  {
    id: 'crystal_muse',
    excuse: '靈感之神離家出走了！快去奇葩雜貨鋪買開光靈感水晶球把祂召喚回來！',
    solutionHint: '去 🔮奇葩雜貨鋪 買 🔮⚡開光靈感水晶球 召喚靈感',
    solvedQuote: '靈感之神降臨！！這回劇情直接封神！',
    needItem: 'crystal',
    minLevel: 3,
    preferredPersonalities: ['hotblooded', 'procrastinator'],
  },
];

export const SURVEY_COMMENTS_UP: string[] = [
  '讀者熱議：「這回分鏡太神啦！敲碗動畫化！」',
  '問卷人氣急升：「反派角色意外超有魅力！」',
  '編輯部回函爆滿：「笑到噴茶，每週必追！」',
  '書店店長推薦：「新單行本一上架就被搶光！」',
  '網路討論度破表：「這神轉折我雞皮疙瘩掉滿地！」',
];

export const SURVEY_COMMENTS_DOWN: string[] = [
  '讀者吐槽：「這回拖戲太嚴重，主角走了三頁還沒出門…」',
  '問卷微幅下滑：「背景留白太多，以為印壞了！」',
  '讀者疑惑：「伏筆埋太深，連作者都忘記了吧？」',
  '試閱回饋：「角色臉型跟上一話長得不太一樣喔！」',
  '網路熱議：「這回節奏有點趕，希望老師多休息！」',
];

export function pickQuirkyExcuse(
  publisherLevel: number,
  personality: ArtistPersonality,
  excludeExcuseId?: string,
  preferShopChance = 0.48,
): ExcuseDef {
  const eligible = EXCUSE_POOL.filter((e) => e.minLevel <= publisherLevel);
  const notSame = eligible.filter((e) => e.id !== excludeExcuseId);
  const pool = notSame.length > 0 ? notSame : eligible;

  const wantShop = Math.random() < preferShopChance;
  const sourceFiltered = pool.filter((e) => (wantShop ? ITEMS[e.needItem].source === 'shop' : ITEMS[e.needItem].source === 'office'));
  const candidates = sourceFiltered.length > 0 ? sourceFiltered : pool;

  const personalityMatches = candidates.filter((e) => e.preferredPersonalities?.includes(personality));
  if (personalityMatches.length > 0 && Math.random() < 0.6) {
    return personalityMatches[Math.floor(Math.random() * personalityMatches.length)];
  }
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export const ARTIST_ROSTER: ArtistDef[] = [
  {
    id: 'night_owl',
    variant: 1,
    unlockLevel: 1,
    name: '小夜老師',
    personality: 'procrastinator',
    basePotential: 3,
    excuse: '腦袋出現藍畫面當機了！快給我冰美式咖啡強制重開機！',
    hardExcuse: '普通咖啡沒用了！我要外面便利店的手刷抹茶歐蕾！',
    tiedQuote: '好喝！有幹勁了，我立刻趕稿！',
    doneQuote: '呼…這話終於畫完啦！',
    hitQuote: '靈感大爆發！！這回絕對登上人氣榜首！',
    needItem: 'coffee',
    hardNeedItem: 'matcha',
    requiredStrength: 2,
    deskPos: [-3.9, 0, -2.1],
    deskRotY: 0.3,
    pagesReward: 20,
    salaryReward: 130,
    repReward: 48,
    difficulty: 1,
  },
  {
    id: 'scatterbrain',
    variant: 2,
    unlockLevel: 1,
    name: '迷糊桃子',
    personality: 'sensitive',
    basePotential: 3,
    excuse: '繪圖筆被桌底異次元黑洞吸走了！總不能用手指沾墨水吧？',
    hardExcuse: '一般筆卡卡的…去文具店幫我買黃金沾水筆嘛！',
    tiedQuote: '謝謝編輯！我會溫柔又認真畫完的！',
    doneQuote: '交稿成功～心情好好喔！',
    hitQuote: '太幸福了！！這篇愛情喜劇一定大賣！',
    needItem: 'stylus',
    hardNeedItem: 'goldpen',
    requiredStrength: 2,
    deskPos: [3.9, 0, -2.1],
    deskRotY: -0.3,
    pagesReward: 20,
    salaryReward: 140,
    repReward: 50,
    difficulty: 1,
  },
  {
    id: 'slacker',
    variant: 3,
    unlockLevel: 2,
    name: '阿宅健太',
    personality: 'hotblooded',
    basePotential: 4,
    excuse: '我要外面便利店的限定特濃能量飲，燃燒靈魂！',
    hardExcuse: 'Ctrl+Z 鍵彈飛了！快去文具店買靜音機械鍵帽！',
    tiedQuote: '喔喔喔！！燃起來了，手速全開！',
    doneQuote: '熱血交稿完成！下一話更精彩！',
    hitQuote: '必殺神回完成！！銷量準備破百萬啦！！',
    needItem: 'energy',
    hardNeedItem: 'keycap',
    requiredStrength: 3,
    deskPos: [-4.8, 0, 1.5],
    deskRotY: 1.0,
    pagesReward: 24,
    salaryReward: 170,
    repReward: 62,
    difficulty: 2,
  },
  {
    id: 'cat_lover',
    variant: 4,
    unlockLevel: 3,
    name: '貓奴美咲',
    personality: 'perfectionist',
    basePotential: 4,
    excuse: '主子壓在原稿上，需要奇葩雜貨鋪的豪華羽毛逗貓棒！',
    hardExcuse: '今天水星逆行！快去奇葩雜貨鋪買開光靈感水晶球！',
    tiedQuote: '主子去玩逗貓棒了…細修作畫模式啟動！',
    doneQuote: '完美無瑕的原稿完成！',
    hitQuote: '每一格都是藝術！！絕對的年度神作！！',
    needItem: 'cattoy',
    hardNeedItem: 'crystal',
    requiredStrength: 4,
    deskPos: [4.8, 0, 1.5],
    deskRotY: -1.0,
    pagesReward: 26,
    salaryReward: 200,
    repReward: 74,
    difficulty: 3,
  },
  {
    id: 'rookie_ace',
    variant: 1,
    unlockLevel: 4,
    name: '新星阿誠',
    personality: 'hotblooded',
    basePotential: 5,
    excuse: '想畫出王牌連載！我需要文具店的黃金沾水筆加持！',
    hardExcuse: '靈感之神離家出走了！快去奇葩雜貨鋪買開光水晶球！',
    tiedQuote: '這支筆太神啦！！筆尖在發光！！',
    doneQuote: '超燃交稿！感謝總編栽培！',
    hitQuote: '世代神作誕生！！全社準備開香檳慶祝！！',
    needItem: 'goldpen',
    hardNeedItem: 'crystal',
    requiredStrength: 4,
    deskPos: [-4.6, 0, 4.4],
    deskRotY: 1.85,
    pagesReward: 30,
    salaryReward: 240,
    repReward: 90,
    difficulty: 3,
  },
];

export const ARTISTS: ArtistDef[] = ARTIST_ROSTER;
