// 5 Curated Gallery Morandi Opaque Carved-Ceramic & Mineral Glaze Palettes — 1 Signature World per Chapter!

export const THEMES = [
  // ================= CHAPTER 1: NORDIC SLATE & SAND (Dusk Stoneware Morandi) =================
  {
    id: 'obsidian_vivid',
    name: '静谧暮蓝',
    en: 'Nordic Slate',
    isDark: true,
    swatch: '#647c99',
    previewDots: ['#6e9496', '#647c99', '#b59e82'],
    pageBg: 'linear-gradient(155deg, #13161d 0%, #1c202a 55%, #12151c 100%)',
    boardBase: '#171b24',
    boardVignette: 'rgba(8, 10, 16, 0.52)',
    boardGrid: 'rgba(186, 198, 214, 0.055)',
    boardShadow: 'rgba(0, 0, 0, 0.52)',
    textPrimary: '#f3f1ec',
    textMuted: '#9ea6b3',
    surfaceGlass: 'rgba(28, 33, 44, 0.90)',
    surfaceBorder: 'rgba(186, 198, 214, 0.18)',
    accent: '#7d9db8',
    accentSoft: 'rgba(125, 157, 184, 0.22)',
    paddleBody: '#252b38',
    paddleTop: '#3c4557',
    paddleCap: '#7d9db8',
    paddleCore: '#b8d0e0',
    ballCore: '#ffffff',
    ballRim: '#93b2c9',
    ballPower: '#d4b47c',
    brickTints: [
      { fill: '#6e9496', light: '#95b7b8', dark: '#4b6d70', ink: '#fdfbf7' }, // Misty Seafoam
      { fill: '#647c99', light: '#8da3be', dark: '#435770', ink: '#fdfbf7' }, // Nordic Slate Blue
      { fill: '#b59e82', light: '#d1be9f', dark: '#8a755b', ink: '#26211c' }, // Warm Oat Sand
      { fill: '#b57363', light: '#d29688', dark: '#894f42', ink: '#fdfbf7' }, // Dusty Terracotta
      { fill: '#7c7291', light: '#a197b5', dark: '#584f6b', ink: '#fdfbf7' }, // Smoked Lavender
      { fill: '#966678', light: '#ba8d9e', dark: '#6e4554', ink: '#fdfbf7' }, // Dusk Mauve
      { fill: '#535863', light: '#777d8a', dark: '#363a42', ink: '#f4f1ea' }, // Basalt Ash
    ],
    special: {
      prism: { fill: '#5f8e91', light: '#87b5b8', dark: '#3f676a', ink: '#fdfbf7' },
      bomb:  { fill: '#a85652', light: '#c97c78', dark: '#7c3936', ink: '#fdfbf7' },
      beam:  { fill: '#c4a46a', light: '#dec38e', dark: '#967944', ink: '#26211c' },
      steel: { fill: '#636973', light: '#8b919c', dark: '#41464f', ink: '#f4f1ea' },
      boss:  { fill: '#8c4251', light: '#b56c7b', dark: '#612834', ink: '#fdfbf7' },
    },
  },

  // ================= CHAPTER 2: MORANDI ATELIER (Sunlit Warm Limestone & Matte Ceramic Vessels) =================
  {
    id: 'vivid_daylight',
    name: '暖瓷莫兰迪',
    en: 'Morandi Atelier',
    isDark: false,
    swatch: '#8fa38e',
    previewDots: ['#8fa38e', '#748da6', '#c78d6b'],
    pageBg: 'linear-gradient(155deg, #f2ede5 0%, #e7e0d4 55%, #dfd7c8 100%)',
    boardBase: '#f6f2ea',
    boardVignette: 'rgba(130, 118, 102, 0.13)',
    boardGrid: 'rgba(92, 82, 70, 0.058)',
    boardShadow: 'rgba(64, 54, 44, 0.14)',
    textPrimary: '#2c2623',
    textMuted: '#736a62',
    surfaceGlass: 'rgba(252, 249, 243, 0.90)',
    surfaceBorder: 'rgba(110, 98, 84, 0.16)',
    accent: '#748da6',
    accentSoft: 'rgba(116, 141, 166, 0.18)',
    paddleBody: '#38332f',
    paddleTop: '#544d47',
    paddleCap: '#8fa38e',
    paddleCore: '#d9c6a5',
    ballCore: '#ffffff',
    ballRim: '#748da6',
    ballPower: '#c79b5e',
    brickTints: [
      { fill: '#8fa38e', light: '#b1c3b0', dark: '#687c67', ink: '#fdfbf7' }, // Dry Sage Leaf
      { fill: '#748da6', light: '#99b0c7', dark: '#526a82', ink: '#fdfbf7' }, // Chalky Denim
      { fill: '#c78d6b', light: '#e0ae8f', dark: '#9c6648', ink: '#fdfbf7' }, // Sunbaked Clay
      { fill: '#b87c82', light: '#d49fa4', dark: '#8f575d', ink: '#fdfbf7' }, // Dusty Rose
      { fill: '#8b7f9e', light: '#aea4bf', dark: '#675b7a', ink: '#fdfbf7' }, // Muted Wisteria
      { fill: '#a86454', light: '#c78677', dark: '#7d4437', ink: '#fdfbf7' }, // Warm Terracotta
      { fill: '#6e655f', light: '#918881', dark: '#4d4641', ink: '#faf7f2' }, // Stoneware Cocoa
    ],
    special: {
      prism: { fill: '#638d91', light: '#8cb3b8', dark: '#456a6e', ink: '#fdfbf7' },
      bomb:  { fill: '#a8524b', light: '#c97871', dark: '#7d3732', ink: '#fdfbf7' },
      beam:  { fill: '#c7a465', light: '#e0c289', dark: '#997940', ink: '#2c2623' },
      steel: { fill: '#7a756f', light: '#9e9993', dark: '#57524d', ink: '#faf7f2' },
      boss:  { fill: '#82424d', light: '#ab6a75', dark: '#5c2a33', ink: '#fdfbf7' },
    },
  },

  // ================= CHAPTER 3: DRIED ROSE & TERRACOTTA (Warm Dusk Espresso Morandi) =================
  {
    id: 'solar_flare',
    name: '枯玫瑰陶土',
    en: 'Dried Rose',
    isDark: true,
    swatch: '#b56d76',
    previewDots: ['#c2a072', '#c48262', '#b56d76'],
    pageBg: 'linear-gradient(155deg, #1a1316 0%, #261c20 55%, #171114 100%)',
    boardBase: '#1f171b',
    boardVignette: 'rgba(12, 7, 10, 0.56)',
    boardGrid: 'rgba(214, 178, 172, 0.058)',
    boardShadow: 'rgba(0, 0, 0, 0.56)',
    textPrimary: '#f7f1ec',
    textMuted: '#baa5a8',
    surfaceGlass: 'rgba(40, 30, 34, 0.90)',
    surfaceBorder: 'rgba(214, 178, 172, 0.20)',
    accent: '#c48262',
    accentSoft: 'rgba(196, 130, 98, 0.22)',
    paddleBody: '#33252a',
    paddleTop: '#4d3940',
    paddleCap: '#c48262',
    paddleCore: '#dec097',
    ballCore: '#ffffff',
    ballRim: '#d49a80',
    ballPower: '#dec097',
    brickTints: [
      { fill: '#c2a072', light: '#dec097', dark: '#94744b', ink: '#261e18' }, // Warm Sand Ochre
      { fill: '#c48262', light: '#dea285', dark: '#965b3f', ink: '#fdfbf7' }, // Apricot Clay
      { fill: '#b56d76', light: '#d1929a', dark: '#8a4a52', ink: '#fdfbf7' }, // Dried Rose
      { fill: '#966e8a', light: '#b893ad', dark: '#6e4b64', ink: '#fdfbf7' }, // Smoked Orchid
      { fill: '#7a5c78', light: '#9e809c', dark: '#573d55', ink: '#fdfbf7' }, // Vintage Fig
      { fill: '#9e564c', light: '#bf7b71', dark: '#733931', ink: '#fdfbf7' }, // Roasted Sienna
      { fill: '#5e5354', light: '#827577', dark: '#3d3536', ink: '#f7f1ee' }, // Smoked Umber
    ],
    special: {
      prism: { fill: '#a66d85', light: '#c793a8', dark: '#7a4a5f', ink: '#fdfbf7' },
      bomb:  { fill: '#a64b47', light: '#c7726e', dark: '#78312e', ink: '#fdfbf7' },
      beam:  { fill: '#cca96e', light: '#e6c893', dark: '#9c7c46', ink: '#261e18' },
      steel: { fill: '#6b6166', light: '#8f848a', dark: '#4a4246', ink: '#f7f1ee' },
      boss:  { fill: '#8c3d4c', light: '#b56675', dark: '#612531', ink: '#fdfbf7' },
    },
  },

  // ================= CHAPTER 4: CELADON & MOSS (Kyoto Pottery & Misty Pine Morandi) =================
  {
    id: 'emerald_arcade',
    name: '雾松青瓷',
    en: 'Celadon Moss',
    isDark: true,
    swatch: '#638f7e',
    previewDots: ['#859e78', '#638f7e', '#b59f6b'],
    pageBg: 'linear-gradient(155deg, #101916 0%, #182521 55%, #0e1613 100%)',
    boardBase: '#14201c',
    boardVignette: 'rgba(6, 12, 10, 0.54)',
    boardGrid: 'rgba(176, 204, 192, 0.058)',
    boardShadow: 'rgba(0, 0, 0, 0.54)',
    textPrimary: '#f0f4f1',
    textMuted: '#99b0a6',
    surfaceGlass: 'rgba(24, 38, 34, 0.90)',
    surfaceBorder: 'rgba(176, 204, 192, 0.20)',
    accent: '#7aa694',
    accentSoft: 'rgba(122, 166, 148, 0.22)',
    paddleBody: '#21332d',
    paddleTop: '#334d44',
    paddleCap: '#b59f6b',
    paddleCore: '#a3c9b8',
    ballCore: '#ffffff',
    ballRim: '#8ab5a3',
    ballPower: '#d4c08e',
    brickTints: [
      { fill: '#859e78', light: '#a7bf9b', dark: '#607854', ink: '#fdfbf7' }, // Soft Matcha
      { fill: '#638f7e', light: '#88b3a2', dark: '#446b5c', ink: '#fdfbf7' }, // Longquan Celadon
      { fill: '#5c878f', light: '#83acb3', dark: '#3e646b', ink: '#fdfbf7' }, // Eucalyptus Mist
      { fill: '#b59f6b', light: '#d4c08e', dark: '#8a7647', ink: '#232118' }, // Antique Reed Gold
      { fill: '#b08261', light: '#cfa384', dark: '#855c40', ink: '#fdfbf7' }, // Warm Camel Clay
      { fill: '#9e6870', light: '#bf8d94', dark: '#75474e', ink: '#fdfbf7' }, // Muted Berry Clay
      { fill: '#4f5d59', light: '#72827d', dark: '#34403d', ink: '#eef5f2' }, // Moss Slate
    ],
    special: {
      prism: { fill: '#5e918e', light: '#86b8b5', dark: '#406b68', ink: '#fdfbf7' },
      bomb:  { fill: '#a65550', light: '#c77c77', dark: '#7a3834', ink: '#fdfbf7' },
      beam:  { fill: '#c4aa6a', light: '#dec78e', dark: '#947c44', ink: '#232118' },
      steel: { fill: '#5d6966', light: '#828f8b', dark: '#3e4745', ink: '#eef5f2' },
      boss:  { fill: '#85434f', light: '#ad6b77', dark: '#5c2a34', ink: '#fdfbf7' },
    },
  },

  // ================= CHAPTER 5: SMOKED OBSIDIAN & CHAMPAGNE (Haute Minimalist Morandi) =================
  {
    id: 'celestial_gold',
    name: '曜灰香槟',
    en: 'Smoked Champagne',
    isDark: true,
    swatch: '#c4aa74',
    previewDots: ['#c4aa74', '#7493ab', '#83749e'],
    pageBg: 'linear-gradient(155deg, #121117 0%, #1c1a24 55%, #111015 100%)',
    boardBase: '#16151e',
    boardVignette: 'rgba(6, 5, 10, 0.60)',
    boardGrid: 'rgba(212, 194, 152, 0.060)',
    boardShadow: 'rgba(0, 0, 0, 0.60)',
    textPrimary: '#f7f3ea',
    textMuted: '#b5ab98',
    surfaceGlass: 'rgba(28, 26, 36, 0.90)',
    surfaceBorder: 'rgba(212, 194, 152, 0.22)',
    accent: '#c4aa74',
    accentSoft: 'rgba(196, 170, 116, 0.22)',
    paddleBody: '#282636',
    paddleTop: '#3e3b52',
    paddleCap: '#c4aa74',
    paddleCore: '#a3bfd4',
    ballCore: '#ffffff',
    ballRim: '#d4be8e',
    ballPower: '#9bb7cc',
    brickTints: [
      { fill: '#c4aa74', light: '#e0ca99', dark: '#967e4d', ink: '#211d15' }, // Brushed Champagne
      { fill: '#7493ab', light: '#9bb7cc', dark: '#506d85', ink: '#fdfbf7' }, // Glacier Mist
      { fill: '#b37882', light: '#d19ca5', dark: '#87525b', ink: '#fdfbf7' }, // Antique Rose-Gold
      { fill: '#83749e', light: '#a799c2', dark: '#5f5178', ink: '#fdfbf7' }, // Smoked Amethyst
      { fill: '#b07858', light: '#cf9a7c', dark: '#855338', ink: '#fdfbf7' }, // Burnished Copper
      { fill: '#94505d', light: '#b87682', dark: '#6b343e', ink: '#fdfbf7' }, // Imperial Claret
      { fill: '#45434d', light: '#696675', dark: '#29272e', ink: '#f2e4bd' }, // Matte Obsidian
    ],
    special: {
      prism: { fill: '#658ea6', light: '#8eb5cc', dark: '#456a80', ink: '#fdfbf7' },
      bomb:  { fill: '#9e4c54', light: '#c2747c', dark: '#733138', ink: '#fdfbf7' },
      beam:  { fill: '#cfb274', light: '#e8cf99', dark: '#9e8349', ink: '#211d15' },
      steel: { fill: '#5c5a66', light: '#83818f', dark: '#3c3a45', ink: '#f2e4bd' },
      boss:  { fill: '#823c4c', light: '#ad6575', dark: '#592431', ink: '#f5e6c4' },
    },
  },
];

export const THEME_MAP = Object.fromEntries(THEMES.map((t) => [t.id, t]));
