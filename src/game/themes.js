// 5 Editorial High-Taste + High-Readability Opaque Mineral-Porcelain Palettes
// Engineered with 3-Axis Separation (Lightness Ladder + Warm/Cool Alternation + Refined 50-68% Enamel Chroma)

export const THEMES = [
  // ================= CHAPTER 1: AEGEAN DUSK (Midnight Porcelain, Verdigris, Champagne & Camellia) =================
  {
    id: 'obsidian_vivid',
    name: '暮蓝釉境',
    en: 'Aegean Dusk',
    isDark: true,
    swatch: '#2f969c',
    previewDots: ['#cbd9e6', '#2f969c', '#e0a96d'],
    pageBg: 'linear-gradient(155deg, #0d111a 0%, #161d2b 55%, #0c1018 100%)',
    boardBase: '#121724',
    boardVignette: 'rgba(5, 8, 15, 0.56)',
    boardGrid: 'rgba(176, 198, 224, 0.060)',
    boardShadow: 'rgba(0, 0, 0, 0.55)',
    textPrimary: '#f5f4f0',
    textMuted: '#99a6ba',
    surfaceGlass: 'rgba(22, 29, 44, 0.90)',
    surfaceBorder: 'rgba(176, 198, 224, 0.20)',
    accent: '#4db3ba',
    accentSoft: 'rgba(77, 179, 186, 0.22)',
    paddleBody: '#1e2738',
    paddleTop: '#35435c',
    paddleCap: '#e0a96d',
    paddleCore: '#67d1d6',
    ballCore: '#ffffff',
    ballRim: '#67c8cf',
    ballPower: '#eab66e',
    brickTints: [
      { fill: '#cbd9e6', light: '#edf4fa', dark: '#98adc2', ink: '#1d2636' }, // Tier 1: Pale Moonstone Porcelain (High L, Dark Ink!)
      { fill: '#2f969c', light: '#5cc2c7', dark: '#1d6b70', ink: '#ffffff' }, // Tier 2: Aegean Verdigris (Cool Teal)
      { fill: '#e0a96d', light: '#f5cca0', dark: '#b37b40', ink: '#261b10' }, // Tier 3: Warm Champagne Apricot (Bright Warm, Dark Ink!)
      { fill: '#d45d68', light: '#eb8d96', dark: '#a13842', ink: '#ffffff' }, // Tier 4: Camellia Coral (Rich Editorial Rose)
      { fill: '#36528c', light: '#5d7bbd', dark: '#213561', ink: '#ffffff' }, // Tier 5: Royal Prussian Indigo (Deep Cool)
      { fill: '#7a3758', light: '#a65b80', dark: '#521f38', ink: '#f7e5c6' }, // Tier 6: Imperial Mulberry Lacquer (Deep Wine + Gold Ink)
      { fill: '#363c4a', light: '#596275', dark: '#1f232e', ink: '#f2d9a2' }, // Tier 7: Midnight Basalt (Dark Stone + Gold Ink)
    ],
    special: {
      prism:  { fill: '#22a6b3', light: '#68dce6', dark: '#137580', ink: '#ffffff' },
      bomb:   { fill: '#c4454d', light: '#e8767d', dark: '#8c262d', ink: '#ffffff' },
      beam:   { fill: '#e0b85c', light: '#f7db94', dark: '#ad8732', ink: '#241a0d' },
      patrol: { fill: '#2a416b', light: '#5878b0', dark: '#182847', ink: '#e0f2fe' },
      steel:  { fill: '#576273', light: '#838fa3', dark: '#363e4a', ink: '#f8fafc' },
      boss:   { fill: '#992b45', light: '#cf5b76', dark: '#631528', ink: '#fae3b4' },
    },
  },

  // ================= CHAPTER 2: ATELIER PORCELAIN (Warm Sunlit Limestone, Celadon, Cerulean, Saffron & Crimson) =================
  {
    id: 'vivid_daylight',
    name: '陶釉晴光',
    en: 'Atelier Porcelain',
    isDark: false,
    swatch: '#3d7ea6',
    previewDots: ['#a8cbbd', '#3d7ea6', '#d9894c'],
    pageBg: 'linear-gradient(155deg, #f3eee5 0%, #e9e2d6 55%, #e1d8c9 100%)',
    boardBase: '#f7f3eb',
    boardVignette: 'rgba(128, 114, 96, 0.13)',
    boardGrid: 'rgba(84, 74, 62, 0.058)',
    boardShadow: 'rgba(56, 46, 36, 0.14)',
    textPrimary: '#26211d',
    textMuted: '#6b625a',
    surfaceGlass: 'rgba(253, 250, 245, 0.92)',
    surfaceBorder: 'rgba(98, 86, 72, 0.16)',
    accent: '#356f96',
    accentSoft: 'rgba(53, 111, 150, 0.16)',
    paddleBody: '#2b2826',
    paddleTop: '#47423e',
    paddleCap: '#3d7ea6',
    paddleCore: '#a8cbbd',
    ballCore: '#ffffff',
    ballRim: '#356f96',
    ballPower: '#d48a46',
    brickTints: [
      { fill: '#a8cbbd', light: '#cee8dd', dark: '#79a192', ink: '#1c2e28' }, // Tier 1: Pale Celadon Porcelain (High L, Dark Ink!)
      { fill: '#3d7ea6', light: '#6ba8cf', dark: '#255778', ink: '#ffffff' }, // Tier 2: Mediterranean Cerulean (Clean Cool)
      { fill: '#e09553', light: '#f5be89', dark: '#b36b2d', ink: '#291a0d' }, // Tier 3: Sunlit Saffron Terracotta (Bright Warm, Dark Ink!)
      { fill: '#c24e58', light: '#e07b84', dark: '#912e37', ink: '#ffffff' }, // Tier 4: Venetian Rose Crimson (Rich Warm Accent)
      { fill: '#36496e', light: '#5b729e', dark: '#212e4a', ink: '#ffffff' }, // Tier 5: Deep Juniper Indigo (Deep Cool)
      { fill: '#753951', light: '#a15d78', dark: '#4d2033', ink: '#fae8cc' }, // Tier 6: Bordeaux Plum Glaze (Deep Wine)
      { fill: '#423b37', light: '#69605b', dark: '#26211f', ink: '#f5e6cc' }, // Tier 7: Roasted Espresso Stoneware
    ],
    special: {
      prism:  { fill: '#288f96', light: '#5ec2c9', dark: '#186369', ink: '#ffffff' },
      bomb:   { fill: '#b83e3b', light: '#db6c69', dark: '#852220', ink: '#ffffff' },
      beam:   { fill: '#dbb256', light: '#f2d38a', dark: '#a8812d', ink: '#261d0d' },
      patrol: { fill: '#2b4466', light: '#54739e', dark: '#192b45', ink: '#e0f2fe' },
      steel:  { fill: '#6c6863', light: '#96918b', dark: '#474440', ink: '#faf7f2' },
      boss:   { fill: '#8c2b40', light: '#bf566d', dark: '#5c1625', ink: '#fae3b4' },
    },
  },

  // ================= CHAPTER 3: MARRAKECH SUNSET (Velvet Plum, Desert Peach, Turquoise Jewel & Hibiscus) =================
  {
    id: 'solar_flare',
    name: '绯霞落日',
    en: 'Marrakech Sunset',
    isDark: true,
    swatch: '#d97848',
    previewDots: ['#edd1b0', '#2f8f96', '#cf4e6c'],
    pageBg: 'linear-gradient(155deg, #170f15 0%, #241620 55%, #140c12 100%)',
    boardBase: '#1c121a',
    boardVignette: 'rgba(10, 5, 9, 0.58)',
    boardGrid: 'rgba(232, 186, 158, 0.062)',
    boardShadow: 'rgba(0, 0, 0, 0.58)',
    textPrimary: '#faf3ec',
    textMuted: '#c7a7b3',
    surfaceGlass: 'rgba(38, 24, 34, 0.90)',
    surfaceBorder: 'rgba(232, 186, 158, 0.22)',
    accent: '#e08a4f',
    accentSoft: 'rgba(224, 138, 79, 0.22)',
    paddleBody: '#331e2c',
    paddleTop: '#523247',
    paddleCap: '#e08a4f',
    paddleCore: '#5ec2c9',
    ballCore: '#ffffff',
    ballRim: '#e89d6b',
    ballPower: '#f2cf88',
    brickTints: [
      { fill: '#edd1b0', light: '#fcf0e1', dark: '#bfa07e', ink: '#291c12' }, // Tier 1: Warm Desert Ivory (High L, Dark Ink!)
      { fill: '#2f8f96', light: '#60c2c9', dark: '#1b6469', ink: '#ffffff' }, // Tier 2: Marrakech Turquoise Jewel (Signature Cool Pop!)
      { fill: '#e08a4f', light: '#f5b587', dark: '#b0612c', ink: '#29170b' }, // Tier 3: Sunset Apricot Terracotta (Bright Warm, Dark Ink!)
      { fill: '#cf4e6c', light: '#eb8199', dark: '#9c2d47', ink: '#ffffff' }, // Tier 4: Hibiscus Rose (Editorial Warm Rose)
      { fill: '#694a8c', light: '#9372ba', dark: '#462c63', ink: '#ffffff' }, // Tier 5: Twilight Amethyst (Deep Dusk Violet)
      { fill: '#7d2e46', light: '#ab546e', dark: '#521729', ink: '#fae3b4' }, // Tier 6: Burgundy Lacquer (Deep Wine + Gold Ink)
      { fill: '#453a3d', light: '#6b5c60', dark: '#292123', ink: '#f2d9a2' }, // Tier 7: Smoked Bronze (Dark Metal)
    ],
    special: {
      prism:  { fill: '#26999e', light: '#64d1d6', dark: '#156b70', ink: '#ffffff' },
      bomb:   { fill: '#c44147', light: '#e87277', dark: '#8c2227', ink: '#ffffff' },
      beam:   { fill: '#e3bb62', light: '#f7dc9c', dark: '#b08935', ink: '#261c0d' },
      patrol: { fill: '#4a365e', light: '#7a6094', dark: '#2d1f3b', ink: '#f5e6ff' },
      steel:  { fill: '#665b63', light: '#8f828c', dark: '#423940', ink: '#faf3ec' },
      boss:   { fill: '#9c2848', light: '#d15678', dark: '#631329', ink: '#fae3b4' },
    },
  },

  // ================= CHAPTER 4: SONG MINERAL JADE (《千里江山图》 Celadon, Malachite, Gold Leaf, Azurite & Seal Red) =================
  {
    id: 'emerald_arcade',
    name: '青绿山水',
    en: 'Song Mineral Jade',
    isDark: true,
    swatch: '#268c6e',
    previewDots: ['#b8d8c5', '#268c6e', '#d9ae52'],
    pageBg: 'linear-gradient(155deg, #0b1614 0%, #122420 55%, #091311 100%)',
    boardBase: '#0f1e1a',
    boardVignette: 'rgba(4, 10, 8, 0.56)',
    boardGrid: 'rgba(176, 212, 194, 0.060)',
    boardShadow: 'rgba(0, 0, 0, 0.56)',
    textPrimary: '#f2f5f2',
    textMuted: '#92b0a4',
    surfaceGlass: 'rgba(18, 36, 31, 0.90)',
    surfaceBorder: 'rgba(176, 212, 194, 0.20)',
    accent: '#42a888',
    accentSoft: 'rgba(66, 168, 136, 0.22)',
    paddleBody: '#172e28',
    paddleTop: '#284d43',
    paddleCap: '#d9ae52',
    paddleCore: '#69c9aa',
    ballCore: '#ffffff',
    ballRim: '#62bfa0',
    ballPower: '#ebd07f',
    brickTints: [
      { fill: '#b8d8c5', light: '#dcf2e5', dark: '#85ad96', ink: '#182b22' }, // Tier 1: Pale Celadon Mist (High L, Dark Ink!)
      { fill: '#268c6e', light: '#54ba9b', dark: '#15614a', ink: '#ffffff' }, // Tier 2: Song Mineral Malachite (Rich Emerald)
      { fill: '#d9ae52', light: '#f0cf84', dark: '#a67f2c', ink: '#261d0c' }, // Tier 3: Antique Temple Gold Leaf (Bright Warm, Dark Ink!)
      { fill: '#2e6699', light: '#5a94c7', dark: '#1b446b', ink: '#ffffff' }, // Tier 4: Mineral Azurite Lapis (石青 Deep Blue!)
      { fill: '#c24d47', light: '#e07a75', dark: '#8f2d28', ink: '#ffffff' }, // Tier 5: Cinnabar Seal Red (朱砂印红!)
      { fill: '#2b504b', light: '#4e7d76', dark: '#17332f', ink: '#f2d99b' }, // Tier 6: Ancient Deep Jade (Deep Pine + Gold Ink)
      { fill: '#363e3c', light: '#5a6663', dark: '#1e2422', ink: '#edd8a6' }, // Tier 7: Inkstone Charcoal (端砚石)
    ],
    special: {
      prism:  { fill: '#259996', light: '#5ec9c6', dark: '#156b69', ink: '#ffffff' },
      bomb:   { fill: '#bf4343', light: '#e37171', dark: '#8a2525', ink: '#ffffff' },
      beam:   { fill: '#e0b858', light: '#f7db92', dark: '#ab852e', ink: '#261c0b' },
      patrol: { fill: '#254a66', light: '#4d7ba1', dark: '#153045', ink: '#e0f2fe' },
      steel:  { fill: '#52635f', light: '#7a8f8a', dark: '#33403d', ink: '#f2f5f2' },
      boss:   { fill: '#8f2c3c', light: '#c45869', dark: '#5e1622', ink: '#fae3b4' },
    },
  },

  // ================= CHAPTER 5: ART-DECO ONYX & GOLD (Ivory Pearl, 24K Champagne, Sapphire, Ruby & Black Onyx) =================
  {
    id: 'celestial_gold',
    name: '曜金星穹',
    en: 'Art-Deco Onyx',
    isDark: true,
    swatch: '#d4a94c',
    previewDots: ['#ebe4d5', '#d4a94c', '#3584b8'],
    pageBg: 'linear-gradient(155deg, #0d0c12 0%, #171522 55%, #0c0b10 100%)',
    boardBase: '#12101a',
    boardVignette: 'rgba(4, 3, 9, 0.64)',
    boardGrid: 'rgba(224, 196, 130, 0.068)',
    boardShadow: 'rgba(0, 0, 0, 0.64)',
    textPrimary: '#faf6ec',
    textMuted: '#c7b893',
    surfaceGlass: 'rgba(24, 21, 34, 0.92)',
    surfaceBorder: 'rgba(224, 196, 130, 0.25)',
    accent: '#d4a94c',
    accentSoft: 'rgba(212, 169, 76, 0.22)',
    paddleBody: '#201d30',
    paddleTop: '#383354',
    paddleCap: '#d4a94c',
    paddleCore: '#6ab6e0',
    ballCore: '#ffffff',
    ballRim: '#e0bc6b',
    ballPower: '#6cc4ed',
    brickTints: [
      { fill: '#ebe4d5', light: '#ffffff', dark: '#bfb5a1', ink: '#1e1b18' }, // Tier 1: Ivory Pearl (Luminous Pale, Dark Ink!)
      { fill: '#3584b8', light: '#66b2e3', dark: '#1e5a85', ink: '#ffffff' }, // Tier 2: Glacier Sapphire (Crisp Cool Jewel)
      { fill: '#d4a94c', light: '#edd085', dark: '#9e7726', ink: '#211909' }, // Tier 3: 24K Champagne Gold (Luminous Gold, Dark Ink!)
      { fill: '#c74863', light: '#e87890', dark: '#91283f', ink: '#ffffff' }, // Tier 4: Cartier Velvet Ruby (Rich Crimson Rose)
      { fill: '#6c529e', light: '#967cc9', dark: '#483273', ink: '#ffffff' }, // Tier 5: Royal Amethyst (Deep Cosmic Violet)
      { fill: '#732c41', light: '#a35068', dark: '#4a1625', ink: '#fae3b4' }, // Tier 6: Sovereign Claret (Deep Wine + Gold Ink)
      { fill: '#2f2d38', light: '#545163', dark: '#18171f', ink: '#f2d99b' }, // Tier 7: Polished Black Onyx (Obsidian + Gold Ink!)
    ],
    special: {
      prism:  { fill: '#2694b8', light: '#64c6e6', dark: '#156682', ink: '#ffffff' },
      bomb:   { fill: '#bf3d4c', light: '#e36d7b', dark: '#87202c', ink: '#ffffff' },
      beam:   { fill: '#e0b856', light: '#f7dc94', dark: '#ab842c', ink: '#211909' },
      patrol: { fill: '#2c3d66', light: '#566fa8', dark: '#192542', ink: '#e0f2fe' },
      steel:  { fill: '#52505e', light: '#7d7a8c', dark: '#32303b', ink: '#f5e2b5' },
      boss:   { fill: '#8f243f', light: '#d4a94c', dark: '#591124', ink: '#fae3b4' },
    },
  },
];

export const THEME_MAP = Object.fromEntries(THEMES.map((t) => [t.id, t]));
