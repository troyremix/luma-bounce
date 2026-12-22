// Luma Bounce: 20 Handcrafted Stages (5 Chapters + 5 Mechanic Bosses), Portals, Bumpers, Patrols, Perks & Cosmetics

export const CHAPTERS = [
  { id: 1, name: '曜石初章', nameEn: 'Obsidian Overture', themeId: 'obsidian_vivid' },
  { id: 2, name: '晴空釉境', nameEn: 'Porcelain Citadel', themeId: 'vivid_daylight' },
  { id: 3, name: '炽烈霓虹', nameEn: 'Crimson Eclipse',   themeId: 'solar_flare' },
  { id: 4, name: '翡翠圣殿', nameEn: 'Emerald Sanctum',   themeId: 'emerald_arcade' },
  { id: 5, name: '终焉星曜', nameEn: 'Celestial Onyx',    themeId: 'celestial_gold' },
];

// Legend for blueprint rows (9 cols):
// '.' empty | '1'..'7' HP tier | 'P' prism (+2 balls) | 'B' bomb | 'H' row beam | 'V' col beam
// 'S' steel armor | 'X' Boss Core | 'M' moving patrol brick
// Optional stage props:
// portals: [ { ax, ay, bx, by, color } ] (normalized 0..1 of board width, y in px)
// bumpers: [ { x, y, r } ] (board coordinates in 560x760)
// bossSkill: 'summon' | 'orb' | 'twin_orb' | 'shift_orb' | 'sovereign'

export const STAGE_BLUEPRINTS = [
  // ============ CHAPTER 1: OBSIDIAN OVERTURE (Stages 1-4) ============
  {
    chapter: 1,
    name: '初声 · 拱廊',
    nameEn: 'First Arch',
    themeId: 'obsidian_vivid',
    rows: [
      '..12321..',
      '.12P3P21.',
      '1222B2221',
      '.1122211.',
      '..1.1.1..',
    ],
  },
  {
    chapter: 1,
    name: '双柱 · 回响',
    nameEn: 'Twin Pillars',
    themeId: 'obsidian_vivid',
    rows: [
      '223...322',
      '2P3.B.3P2',
      '22H222H22',
      '122.3.221',
      '11..1..11',
    ],
  },
  {
    chapter: 1,
    name: '裂隙 · 星门',
    nameEn: 'Rift Gateway',
    themeId: 'obsidian_vivid',
    portals: [{ ax: 0.14, ay: 430, bx: 0.86, by: 120, color: '#22d3ee' }],
    rows: [
      '..33B33..',
      '.23P4P32.',
      '22S232S22',
      '.12H2H21.',
      '..1...1..',
    ],
  },
  {
    chapter: 1,
    name: '首领 · 瓷心圣碑',
    nameEn: 'Boss · Monolith Core',
    themeId: 'obsidian_vivid',
    isBoss: true,
    bossSkill: 'summon',
    rows: [
      '..S3X3S..',
      '.3P4X4P3.',
      '223B4B322',
      '.S22H22S.',
      '..1.2.1..',
    ],
  },

  // ============ CHAPTER 2: VIVID CITADEL (Stages 5-8) ============
  {
    chapter: 2,
    name: '巡逻 · 阶梯',
    nameEn: 'Patrol Steps',
    themeId: 'vivid_daylight',
    rows: [
      '334...433',
      '.32P.P23.',
      '..23B32..',
      '.M.....M.',
      '222.H.222',
      '..M...M..',
    ],
  },
  {
    chapter: 2,
    name: '双门 · 穹顶',
    nameEn: 'Twin Warp Vault',
    themeId: 'vivid_daylight',
    portals: [{ ax: 0.15, ay: 380, bx: 0.50, by: 96, color: '#8b5cf6' }],
    rows: [
      '.433B334.',
      '3P34443P3',
      '3S2H3H2S3',
      '.22.3.22.',
      'S..M.M..S',
    ],
  },
  {
    chapter: 2,
    name: '弹柱 · 迷宫',
    nameEn: 'Bumper Labyrinth',
    themeId: 'vivid_daylight',
    bumpers: [
      { x: 165, y: 360, r: 22 },
      { x: 395, y: 360, r: 22 },
    ],
    rows: [
      '..44P44..',
      '.343B343.',
      '33V444V33',
      '.322H223.',
      '..2P2P2..',
    ],
  },
  {
    chapter: 2,
    name: '首领 · 双子星盾',
    nameEn: 'Boss · Twin Aegis',
    themeId: 'vivid_daylight',
    isBoss: true,
    bossSkill: 'orb',
    bumpers: [{ x: 280, y: 365, r: 20 }],
    rows: [
      '.S4X3X4S.',
      '3P4B4B4P3',
      '33V444V33',
      '.M..H..M.',
      '..2.2.2..',
    ],
  },

  // ============ CHAPTER 3: SOLAR FORGE (Stages 9-12) ============
  {
    chapter: 3,
    name: '熔炉 · 连爆',
    nameEn: 'Chain Foundry',
    themeId: 'solar_flare',
    portals: [{ ax: 0.85, ay: 420, bx: 0.15, by: 118, color: '#f97316' }],
    rows: [
      '4B43P34B4',
      '.434B434.',
      '33H555H33',
      '.3P3B3P3.',
      '22..3..22',
    ],
  },
  {
    chapter: 3,
    name: '双轨 · 奔流',
    nameEn: 'Dual Tracks',
    themeId: 'solar_flare',
    rows: [
      '..55P55..',
      '44S4B4S44',
      '.M..4..M.',
      '33H454H33',
      '..M...M..',
      '.22P.P22.',
    ],
  },
  {
    chapter: 3,
    name: '共振 · 弹珠台',
    nameEn: 'Pinball Arena',
    themeId: 'solar_flare',
    bumpers: [
      { x: 145, y: 350, r: 21 },
      { x: 280, y: 415, r: 23 },
      { x: 415, y: 350, r: 21 },
    ],
    rows: [
      '.545P545.',
      '4P43B34P4',
      '43V555V34',
      '.33H4H33.',
      '...3.3...',
    ],
  },
  {
    chapter: 3,
    name: '首领 · 炽日熔核',
    nameEn: 'Boss · Solar Core',
    themeId: 'solar_flare',
    isBoss: true,
    bossSkill: 'twin_orb',
    portals: [{ ax: 0.12, ay: 450, bx: 0.88, by: 108, color: '#facc15' }],
    rows: [
      'S45X5X54S',
      '4P4B6B4P4',
      '33V5X5V33',
      '.S.M.M.S.',
      '..3H3H3..',
    ],
  },

  // ============ CHAPTER 4: EMERALD SANCTUM (Stages 13-16) ============
  {
    chapter: 4,
    name: '玉阶 · 叠影',
    nameEn: 'Jade Cascade',
    themeId: 'emerald_arcade',
    portals: [
      { ax: 0.14, ay: 420, bx: 0.50, by: 112, color: '#34d399' },
    ],
    rows: [
      '555.P.555',
      '.545B545.',
      '..4V5V4..',
      '.43H5H34.',
      '3P3.4.3P3',
      '..M...M..',
    ],
  },
  {
    chapter: 4,
    name: '幽廊 · 巡卫',
    nameEn: 'Sanctum Patrol',
    themeId: 'emerald_arcade',
    bumpers: [
      { x: 190, y: 385, r: 21 },
      { x: 370, y: 385, r: 21 },
    ],
    rows: [
      '.655B556.',
      '5S4P5P4S5',
      '54H666H45',
      '.M..4..M.',
      '43.3P3.34',
      '..M...M..',
    ],
  },
  {
    chapter: 4,
    name: '风铃 · 穹顶',
    nameEn: 'Chime Dome',
    themeId: 'emerald_arcade',
    portals: [{ ax: 0.85, ay: 410, bx: 0.15, by: 105, color: '#22d3ee' }],
    bumpers: [{ x: 280, y: 350, r: 24 }],
    rows: [
      '..66P66..',
      '.564B465.',
      '5P5V6V5P5',
      '44H555H44',
      '.S34B43S.',
    ],
  },
  {
    chapter: 4,
    name: '首领 · 翡翠魔方',
    nameEn: 'Boss · Jade Matrix',
    themeId: 'emerald_arcade',
    isBoss: true,
    bossSkill: 'shift_orb',
    bumpers: [
      { x: 155, y: 380, r: 20 },
      { x: 405, y: 380, r: 20 },
    ],
    rows: [
      '.S5X6X5S.',
      '5P5B6B5P5',
      '44V6X6V44',
      '.M.H5H.M.',
      '..4P4P4..',
    ],
  },

  // ============ CHAPTER 5: CELESTIAL FINALE (Stages 17-20) ============
  {
    chapter: 5,
    name: '双星 · 跃迁',
    nameEn: 'Binary Warp',
    themeId: 'celestial_gold',
    portals: [
      { ax: 0.13, ay: 430, bx: 0.87, by: 112, color: '#38bdf8' },
      { ax: 0.87, ay: 430, bx: 0.13, by: 112, color: '#f472b6' },
    ],
    rows: [
      '665.B.566',
      '6P56665P6',
      '5S4H6H4S5',
      '.54V5V45.',
      '..4P4P4..',
    ],
  },
  {
    chapter: 5,
    name: '钢铁 · 堡垒',
    nameEn: 'Iron Bastion',
    themeId: 'celestial_gold',
    portals: [{ ax: 0.50, ay: 440, bx: 0.50, by: 96, color: '#fbbf24' }],
    rows: [
      'S76P7P67S',
      '665B7B566',
      'SS5H6H5SS',
      '.54V5V45.',
      '..M.B.M..',
      '.44...44.',
    ],
  },
  {
    chapter: 5,
    name: '狂想 · 交响',
    nameEn: 'Grand Symphony',
    themeId: 'celestial_gold',
    portals: [{ ax: 0.14, ay: 425, bx: 0.86, by: 115, color: '#22d3ee' }],
    bumpers: [
      { x: 180, y: 375, r: 21 },
      { x: 380, y: 375, r: 21 },
    ],
    rows: [
      '76P7B7P67',
      '.6657566.',
      '65V6B6V56',
      '.5H676H5.',
      '5P4.M.4P5',
      '..M...M..',
    ],
  },
  {
    chapter: 5,
    name: '终幕 · 苍穹谐振王',
    nameEn: 'Final Boss · Sovereign',
    themeId: 'celestial_gold',
    isBoss: true,
    bossSkill: 'sovereign',
    portals: [{ ax: 0.13, ay: 445, bx: 0.87, by: 106, color: '#facc15' }],
    bumpers: [
      { x: 185, y: 390, r: 20 },
      { x: 375, y: 390, r: 20 },
    ],
    rows: [
      'S6X7X7X6S',
      '6P6B7B6P6',
      '55V7X7V55',
      '.S.H6H.S.',
      '..M.P.M..',
    ],
  },
];

export function generateStageLayout(stageNum) {
  if (stageNum <= STAGE_BLUEPRINTS.length) {
    return STAGE_BLUEPRINTS[stageNum - 1];
  }
  const themeOrder = ['obsidian_vivid', 'vivid_daylight', 'solar_flare', 'emerald_arcade', 'celestial_gold'];
  const themeId = themeOrder[(stageNum - 1) % themeOrder.length];
  const isBoss = stageNum % 4 === 0;
  const rows = [];
  const rowCount = isBoss ? 6 : 6 + (stageNum % 2);
  const maxTier = Math.min(7, 4 + Math.floor(stageNum / 4));

  for (let r = 0; r < rowCount; r++) {
    const half = [];
    for (let c = 0; c < 5; c++) {
      if (isBoss && r <= 2 && c === 4) {
        half.push('X');
        continue;
      }
      const wave = Math.sin((r + stageNum) * 0.9 + c * 0.7);
      if (wave < -0.45 && r > 0) {
        half.push('.');
      } else {
        const roll = Math.random();
        if (roll < 0.08) half.push('P');
        else if (roll < 0.14) half.push('B');
        else if (roll < 0.19) half.push(Math.random() < 0.5 ? 'H' : 'V');
        else if (roll < 0.24 && r >= 3 && c <= 1) half.push('M');
        else if (roll < 0.28 && r >= 2 && c <= 2) half.push('S');
        else {
          const t = Math.max(1, Math.min(maxTier, maxTier - Math.floor(r * 0.55) + (c === 4 ? 1 : 0)));
          half.push(String(t));
        }
      }
    }
    rows.push(half.join('') + half.slice(0, 4).reverse().join(''));
  }

  return {
    chapter: 5,
    name: isBoss ? `首领 · 无限乐章 ${stageNum}` : `回响 · 乐章 ${stageNum}`,
    nameEn: isBoss ? `Boss · Echo ${stageNum}` : `Harmonic ${stageNum}`,
    themeId,
    isBoss,
    bossSkill: isBoss ? 'sovereign' : undefined,
    portals: stageNum % 2 === 1 ? [{ ax: 0.14, ay: 430, bx: 0.86, by: 112, color: '#38bdf8' }] : [],
    bumpers: stageNum % 3 === 0 ? [{ x: 175, y: 380, r: 21 }, { x: 385, y: 380, r: 21 }] : [],
    rows,
  };
}

// ============================================================================
// UNLOCKABLE BALL & PADDLE COSMETICS (7 BALLS + 7 PADDLES!)
// ============================================================================

export const BALL_STYLES = [
  {
    id: 'starlight',
    name: '星辉原核',
    nameEn: 'Starlight Core',
    desc: '经典高光晶球与流光尾迹',
    descEn: 'Classic luminous orb with smooth trail',
    preview: ['#ffffff', '#38bdf8'],
    unlock: { type: 'free' },
    unlockText: '初始解锁',
    unlockTextEn: 'Default',
  },
  {
    id: 'molten',
    name: '熔岩曜石',
    nameEn: 'Molten Ember',
    desc: '炽热火芯与迸裂火星拖尾',
    descEn: 'Blazing magma core trailing fiery embers',
    preview: ['#fef08a', '#f97316', '#dc2626'],
    unlock: { type: 'stage', target: 2 },
    unlockText: '通关第 1 幕解锁',
    unlockTextEn: 'Clear Stage 1',
  },
  {
    id: 'aurora',
    name: '极光棱镜',
    nameEn: 'Aurora Prism',
    desc: '虹彩变色晶核与七彩光谱拖尾',
    descEn: 'Shifting iridescent prism with rainbow ribbon',
    preview: ['#34d399', '#38bdf8', '#c084fc'],
    unlock: { type: 'quests', target: 2 },
    unlockText: '完成 2 个任务解锁',
    unlockTextEn: 'Complete 2 Quests',
  },
  {
    id: 'solar_ring',
    name: '赤金星环',
    nameEn: 'Solar Gyro',
    desc: '鎏金核心外绕高速自转星环',
    descEn: 'Gilded core encircled by a spinning gyro ring',
    preview: ['#fffbeb', '#facc15', '#b45309'],
    unlock: { type: 'parries', target: 8 },
    unlockText: '累计触发 8 次完美弹反解锁',
    unlockTextEn: 'Land 8 Perfect Parries',
  },
  {
    id: 'quantum',
    name: '量子雷球',
    nameEn: 'Quantum Arc',
    desc: '高压电浆晶球，飞行时闪烁微电流',
    descEn: 'Crackling cobalt plasma orb with electric trail',
    preview: ['#e0f2fe', '#06b6d4', '#6366f1'],
    unlock: { type: 'stage', target: 5 },
    unlockText: '到达第 5 幕解锁',
    unlockTextEn: 'Reach Stage 5',
  },
  {
    id: 'nebula',
    name: '虚空星尘',
    nameEn: 'Void Nebula',
    desc: '暗紫星云内核，拖出闪烁星尘颗粒',
    descEn: 'Deep cosmic core trailing starry dust motes',
    preview: ['#f472b6', '#8b5cf6', '#1e1b4b'],
    unlock: { type: 'quests', target: 6 },
    unlockText: '完成 6 个任务解锁',
    unlockTextEn: 'Complete 6 Quests',
  },
  {
    id: 'celestial',
    name: '苍穹星冠',
    nameEn: 'Celestial Crown',
    desc: '双轴交叉金蓝星环拱卫的至尊晶核',
    descEn: 'Twin crossed orbital rings around a sovereign diamond core',
    preview: ['#ffffff', '#22d3ee', '#fbbf24'],
    unlock: { type: 'stars', target: 18 },
    unlockText: '累计获得 18 颗关卡星解锁',
    unlockTextEn: 'Earn 18 Stage Stars ★',
  },
];

export const PADDLE_STYLES = [
  {
    id: 'alloy',
    name: '精工合金',
    nameEn: 'Alloy CNC',
    desc: '切角深蓝合金机身配亮色装甲护翼',
    descEn: 'Chamfered alloy chassis with armored wing-caps',
    preview: ['#334155', '#38bdf8'],
    unlock: { type: 'free' },
    unlockText: '初始解锁',
    unlockTextEn: 'Default',
  },
  {
    id: 'gilded',
    name: '鎏金皇冠',
    nameEn: 'Gilded Crest',
    desc: '黑曜石拉丝镶嵌香槟金翼与金光核心',
    descEn: 'Obsidian lacquer framed in champagne gold',
    preview: ['#1e1b18', '#fbbf24'],
    unlock: { type: 'stage', target: 3 },
    unlockText: '到达第 3 幕解锁',
    unlockTextEn: 'Reach Stage 3',
  },
  {
    id: 'crimson',
    name: '绯红锋刃',
    nameEn: 'Crimson Blade',
    desc: '碳纤维竞速掠翼造型与炽红等离子灯槽',
    descEn: 'Carbon swept-wing blade with scarlet plasma vents',
    preview: ['#1f2937', '#f43f5e'],
    unlock: { type: 'quests', target: 1 },
    unlockText: '完成 1 个任务解锁',
    unlockTextEn: 'Complete 1 Quest',
  },
  {
    id: 'jade',
    name: '翡翠玉雕',
    nameEn: 'Imperial Jade',
    desc: '帝王翡翠机身配古铜金边与温润玉芯',
    descEn: 'Carved emerald jade inlaid with burnished brass',
    preview: ['#065f46', '#34d399'],
    unlock: { type: 'stage', target: 5 },
    unlockText: '到达第 5 幕解锁',
    unlockTextEn: 'Reach Stage 5',
  },
  {
    id: 'orbital',
    name: '星轨磁浮',
    nameEn: 'Orbital Rail',
    desc: '分体磁悬浮双翼，中段悬浮电浆能量柱',
    descEn: 'Split levitating rail wings cradling a plasma beam',
    preview: ['#0f172a', '#22d3ee'],
    unlock: { type: 'combo', target: 35 },
    unlockText: '单次达成 35 连弹解锁',
    unlockTextEn: 'Reach 35× Combo',
  },
  {
    id: 'aurora_aegis',
    name: '极光圣盾',
    nameEn: 'Aurora Aegis',
    desc: '流光变色全息晶体翼板，随时间折射极光',
    descEn: 'Iridescent holographic wing-bar shifting live hues',
    preview: ['#6366f1', '#ec4899'],
    unlock: { type: 'quests', target: 5 },
    unlockText: '完成 5 个任务解锁',
    unlockTextEn: 'Complete 5 Quests',
  },
  {
    id: 'sovereign',
    name: '苍穹权杖',
    nameEn: 'Sovereign Scepter',
    desc: '皇家金蓝双翼冠饰，弹反大师专属荣耀横条',
    descEn: 'Royal gilded diamond crest bar for 3-Star champions',
    preview: ['#1e1b4b', '#fbbf24'],
    unlock: { type: 'stars', target: 30 },
    unlockText: '累计获得 30 颗关卡星解锁',
    unlockTextEn: 'Earn 30 Stage Stars ★',
  },
];

// ============================================================================
// SYNERGY PERK CARDS & WORKSHOP UPGRADES
// ============================================================================

export const PERK_CARDS = [
  {
    id: 'prism_echo',
    name: '折光分身',
    nameEn: 'Prism Echo',
    tag: '多球流',
    tagEn: 'MULTIBALL',
    icon: '◈',
    desc: '每累计弹击 12 次，自动从球体分裂出 1 颗额外光球',
    descEn: 'Every 12 brick hits spawns +1 bonus ball automatically',
    apply: (run) => { run.splitEvery += 1; },
  },
  {
    id: 'harmonic_crit',
    name: '音律暴击',
    nameEn: 'Harmonic Crit',
    tag: '爆发流',
    tagEn: 'BURST',
    icon: '✦',
    desc: '连击达到 8× 以上时，所有球体造成 2 倍共鸣暴击',
    descEn: 'At 8×+ combo, all hits deal 2× Resonance Crit damage',
    apply: (run) => { run.comboCritLevel += 1; },
  },
  {
    id: 'ripple_nova',
    name: '震荡冲击',
    nameEn: 'Shockwave',
    tag: '范围清场',
    tagEn: 'AOE',
    icon: '◎',
    desc: '每次击中砖块都会扩散一圈冲击波，溅射邻近方块',
    descEn: 'Every impact emits a shockwave damaging nearby bricks',
    apply: (run) => { run.splashLevel += 1; },
  },
  {
    id: 'gold_arc',
    name: '金丝链电',
    nameEn: 'Chain Arc',
    tag: '连锁流',
    tagEn: 'CHAIN',
    icon: '⚡',
    desc: '击中砖块有 42% 概率向附近 2 块砖传导金色电弧',
    descEn: '42% chance on hit to arc lightning to 2 nearby bricks',
    apply: (run) => { run.chainLevel += 1; },
  },
  {
    id: 'twin_lasers',
    name: '双翼激光',
    nameEn: 'Twin Lasers',
    tag: '火力流',
    tagEn: 'FIREPOWER',
    icon: '∥',
    desc: '挡板两端装上脉冲激光炮，随节奏自动向上射击',
    descEn: 'Mounts rhythmic dual laser emitters on paddle wings',
    apply: (run) => { run.laserLevel += 1; },
  },
  {
    id: 'safety_floor',
    name: '底幕护盾',
    nameEn: 'Safety Floor',
    tag: '生存保障',
    tagEn: 'DEFENSE',
    icon: '▬',
    desc: '每关自动生成底部柔性光幕，帮你稳稳弹回 2 次漏球',
    descEn: 'Grants +2 bottom safety bounces at the start of each stage',
    apply: (run, eng) => { run.floorShieldPerStage += 2; eng.floorShield += 2; },
  },
  {
    id: 'heavy_ceramic',
    name: '重击陨球',
    nameEn: 'Heavy Meteor',
    tag: '重炮流',
    tagEn: 'HEAVY',
    icon: '●',
    desc: '光球体积 +18%、基础伤害 +45%，完美弹反击穿 2 块砖',
    descEn: '+18% ball size, +45% damage, Parry pierces +1 brick',
    apply: (run) => { run.damageMult *= 1.45; run.ballScale *= 1.18; run.parryPierce += 1; },
  },
  {
    id: 'wide_bar',
    name: '宽幅横条',
    nameEn: 'Wide Chassis',
    tag: '稳健操控',
    tagEn: 'CONTROL',
    icon: '⟷',
    desc: '挡板永久加宽 22%，且完美弹反判定窗口更宽松',
    descEn: '+22% paddle width and wider Perfect Parry timing window',
    apply: (run) => { run.paddleWidthMult *= 1.22; run.parryBonusWindow += 0.08; },
  },
  {
    id: 'magnet_pills',
    name: '引力吸附',
    nameEn: 'Capsule Magnet',
    tag: '道具流',
    tagEn: 'LOOT',
    icon: '🧲',
    desc: '掉落的效果胶囊自动飞向挡板并错开排列，掉率大幅提升',
    descEn: 'Capsules magnetically curve toward paddle (neatly spaced) + higher drops',
    apply: (run) => { run.magnetPills = true; run.dropChanceBonus += 0.14; },
  },
  {
    id: 'parry_storm',
    name: '弹反分裂',
    nameEn: 'Parry Split',
    tag: '技巧流',
    tagEn: 'SKILL',
    icon: '✧',
    desc: '触发完美弹反时，瞬间额外分裂 1 颗金色强击球！',
    descEn: 'Perfect Parry immediately splits +1 golden Power Ball!',
    apply: (run) => { run.parrySplit += 1; },
  },
  {
    id: 'pierce_surge',
    name: '穿透共振',
    nameEn: 'Pierce Surge',
    tag: '穿刺流',
    tagEn: 'PIERCE',
    icon: '⟐',
    desc: '进入下一幕及每击碎 16 块砖，获得 3 秒全体穿透（钢甲与首领可格挡）',
    descEn: 'Stage start & every 16 bricks grant 3s Pierce (blocked by Steel/Boss)',
    apply: (run) => { run.pierceSurgeLevel += 1; },
  },
  {
    id: 'heart_restore',
    name: '晶核生命',
    nameEn: 'Heart Core',
    tag: '续航',
    tagEn: 'VITALITY',
    icon: '♥',
    desc: '立即回复 +1 颗生命，并立刻发射 +1 颗额外光球',
    descEn: 'Restore +1 Heart and immediately launch +1 extra ball',
    apply: (run, eng) => { eng.lives = Math.min(6, eng.lives + 1); eng.spawnExtraBall(); },
  },
];

export const WORKSHOP_UPGRADES = [
  {
    id: 'base_dmg',
    name: '陨球冲击强化',
    nameEn: 'Impact Power',
    icon: '✦',
    desc: '永久提高所有光球的基础击碎威力',
    descEn: 'Permanently boosts base ball damage against all bricks',
    maxLevel: 15,
    baseCost: 50,
    costMult: 1.42,
    effectText: (lv, lang) => lang === 'en' ? `Damage +${lv * 18}%` : `伤害 +${lv * 18}%`,
  },
  {
    id: 'paddle_width',
    name: '精工挡板延展',
    nameEn: 'Paddle Span',
    icon: '⟷',
    desc: '永久加宽初始挡板长度，接球与弹反更从容',
    descEn: 'Permanently widens your starting paddle',
    maxLevel: 10,
    baseCost: 60,
    costMult: 1.45,
    effectText: (lv, lang) => lang === 'en' ? `Width +${lv * 8}%` : `挡板宽度 +${lv * 8}%`,
  },
  {
    id: 'start_balls',
    name: '多球启程',
    nameEn: 'Multi-Serve',
    icon: '◈',
    desc: '每关开局发球时额外自带更多光球',
    descEn: 'Start every stage serving extra balls at once',
    maxLevel: 3,
    baseCost: 220,
    costMult: 2.3,
    effectText: (lv, lang) => lang === 'en' ? `Start with ${1 + lv} Balls` : `开局 ${1 + lv} 颗光球`,
  },
  {
    id: 'parry_mastery',
    name: '完美弹反增幅',
    nameEn: 'Parry Mastery',
    icon: '✧',
    desc: '提升完美弹反造成的强击倍率与容错窗口',
    descEn: 'Increases Perfect Parry damage multiplier and timing window',
    maxLevel: 10,
    baseCost: 70,
    costMult: 1.44,
    effectText: (lv, lang) => lang === 'en' ? `Power ×${(2.0 + lv * 0.25).toFixed(2)}` : `强击 ×${(2.0 + lv * 0.25).toFixed(2)}`,
  },
  {
    id: 'drop_rate',
    name: '胶囊掉落增幅',
    nameEn: 'Capsule Luck',
    icon: '💊',
    desc: '碎砖时掉落分裂、激光、穿透等效果胶囊的概率提升',
    descEn: 'Increases power-up capsule drop chance from shattered bricks',
    maxLevel: 10,
    baseCost: 65,
    costMult: 1.42,
    effectText: (lv, lang) => lang === 'en' ? `Drop Rate +${(lv * 3.5).toFixed(1)}%` : `掉率 +${(lv * 3.5).toFixed(1)}%`,
  },
  {
    id: 'floor_shield',
    name: '底幕光盾守护',
    nameEn: 'Floor Shield',
    icon: '▬',
    desc: '每关开局自带底部安全弹回光幕层数',
    descEn: 'Start each stage with bottom safety barrier bounces',
    maxLevel: 5,
    baseCost: 130,
    costMult: 1.75,
    effectText: (lv, lang) => lang === 'en' ? `${lv} Shields / Stage` : `每关 ${lv} 层底幕`,
  },
  {
    id: 'resonance_charge',
    name: '共鸣脉冲充能',
    nameEn: 'Pulse Charge',
    icon: '◎',
    desc: '连击为全屏共鸣脉冲波（右键/E）充能更快',
    descEn: 'Charges your full-board Resonance Pulse faster',
    maxLevel: 10,
    baseCost: 75,
    costMult: 1.42,
    effectText: (lv, lang) => lang === 'en' ? `Charge +${lv * 15}%` : `充能 +${lv * 15}%`,
  },
  {
    id: 'pearl_greed',
    name: '流光珍珠增产',
    nameEn: 'Pearl Greed',
    icon: '○',
    desc: '击碎砖块与过关获得更多工坊珍珠',
    descEn: 'Earn bonus Pearls from shattered bricks and stage clears',
    maxLevel: 12,
    baseCost: 60,
    costMult: 1.4,
    effectText: (lv, lang) => lang === 'en' ? `Pearls +${lv * 18}%` : `珍珠收益 +${lv * 18}%`,
  },
];

export const ACHIEVEMENTS = [
  { id: 'bricks_100',   name: '初试清音',   nameEn: 'First Shatter',    icon: '◇', desc: '累计击碎 100 块雕石砖',    descEn: 'Shatter 100 bricks total',       stat: 'bricksBroken',  target: 100,  reward: 80 },
  { id: 'bricks_600',   name: '碎玉成诗',   nameEn: 'Stone Breaker',    icon: '◈', desc: '累计击碎 600 块雕石砖',    descEn: 'Shatter 600 bricks total',       stat: 'bricksBroken',  target: 600,  reward: 220 },
  { id: 'bricks_2500',  name: '琉光大师',   nameEn: 'Master Sculptor',  icon: '✦', desc: '累计击碎 2,500 块雕石砖',  descEn: 'Shatter 2,500 bricks total',     stat: 'bricksBroken',  target: 2500, reward: 600 },
  { id: 'combo_20',     name: '清脆连弹',   nameEn: 'Crisp Rally',      icon: '♪', desc: '单次不落地达成 20 连击',   descEn: 'Reach a 20× aerial combo',       stat: 'maxCombo',      target: 20,   reward: 90 },
  { id: 'combo_50',     name: '行云流水',   nameEn: 'Flow State',       icon: '♫', desc: '单次不落地达成 50 连击',   descEn: 'Reach a 50× aerial combo',       stat: 'maxCombo',      target: 50,   reward: 240 },
  { id: 'combo_120',    name: '天籁狂想',   nameEn: 'Virtuoso',         icon: '♬', desc: '单次不落地达成 120 连击',  descEn: 'Reach a 120× aerial combo',      stat: 'maxCombo',      target: 120,  reward: 580 },
  { id: 'balls_6',      name: '满盘星雨',   nameEn: 'Meteor Shower',    icon: '◎', desc: '场上同时存在 6 颗光球',    descEn: 'Have 6 active balls at once',    stat: 'maxBalls',      target: 6,    reward: 120 },
  { id: 'balls_15',     name: '流光瀑布',   nameEn: 'Starfall Cascade', icon: '✧', desc: '场上同时存在 15 颗光球',   descEn: 'Have 15 active balls at once',   stat: 'maxBalls',      target: 15,   reward: 350 },
  { id: 'parry_5',      name: '精准共振',   nameEn: 'Sharp Reflex',     icon: '⚡', desc: '累计触发 5 次完美弹反',    descEn: 'Land 5 Perfect Parries',         stat: 'perfectParries',target: 5,    reward: 100 },
  { id: 'parry_30',     name: '节奏掌舵者', nameEn: 'Parry Maestro',    icon: '★', desc: '累计触发 30 次完美弹反',   descEn: 'Land 30 Perfect Parries',        stat: 'perfectParries',target: 30,   reward: 300 },
  { id: 'reflect_5',    name: '以彼之道',   nameEn: 'Counter Master',   icon: '⟐', desc: '弹反反弹 5 颗首领红球',    descEn: 'Parry-reflect 5 Boss Void Orbs', stat: 'orbsReflected', target: 5,    reward: 280 },
  { id: 'warp_15',      name: '星门漫游者', nameEn: 'Warp Walker',      icon: '◌', desc: '累计穿越空间传送门 15 次', descEn: 'Warp through 15 Spatial Portals',stat: 'portalWarps',   target: 15,   reward: 180 },
  { id: 'stage_4',      name: '破晓首领',   nameEn: 'Monolith Slayer',  icon: '♛', desc: '通关第 4 幕「瓷心圣碑」',  descEn: 'Clear Stage 4 Boss',             stat: 'highestStage',  target: 5,    reward: 260 },
  { id: 'stage_12',     name: '炽日征服者', nameEn: 'Solar Victor',     icon: '☀', desc: '通关第 12 幕「炽日熔核」', descEn: 'Clear Stage 12 Boss',            stat: 'highestStage',  target: 13,   reward: 520 },
  { id: 'stage_20',     name: '苍穹主宰',   nameEn: 'Sovereign Slayer', icon: '❖', desc: '通关第 20 幕终极首领',     descEn: 'Defeat Stage 20 Final Boss',     stat: 'highestStage',  target: 21,   reward: 1200 },
  { id: 'stars_24',     name: '满星演奏家', nameEn: 'Star Virtuoso',    icon: '★', desc: '累计收集 24 颗关卡星',     descEn: 'Earn 24 Stage Stars',            stat: 'totalStars',    target: 24,   reward: 480 },
  { id: 'endless_5000', name: '无尽回响',   nameEn: 'Endless Echo',     icon: '∞', desc: '无尽模式单局达到 5,000 分',descEn: 'Score 5,000 in Endless Mode',    stat: 'bestEndless',   target: 5000, reward: 280 },
  { id: 'endless_20k',  name: '永恒乐章',   nameEn: 'Eternal Symphony', icon: '★', desc: '无尽模式单局达到 20,000 分',descEn: 'Score 20,000 in Endless Mode',  stat: 'bestEndless',  target: 20000,reward: 750 },
];

export function getWorkshopCost(def, level) {
  return Math.floor(def.baseCost * Math.pow(def.costMult, level));
}
