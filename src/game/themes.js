// 5 Curated High-Aesthetic Opaque Carved-Stone & Cloisonné Jewel Palettes — 1 Signature World per Chapter!

export const THEMES = [
  // ================= CHAPTER 1: OBSIDIAN SAPPHIRE (Swiss Watch Midnight Blue & Champagne Gold) =================
  {
    id: 'obsidian_vivid',
    name: '曜石深海',
    en: 'Obsidian Sapphire',
    isDark: true,
    swatch: '#2563eb',
    previewDots: ['#0ea5e9', '#2563eb', '#d97706'],
    pageBg: 'linear-gradient(155deg, #070b14 0%, #0f172a 55%, #080d18 100%)',
    boardBase: '#0d1322',
    boardVignette: 'rgba(4, 7, 15, 0.60)',
    boardGrid: 'rgba(148, 184, 232, 0.068)',
    boardShadow: 'rgba(0, 0, 0, 0.58)',
    textPrimary: '#f8fafc',
    textMuted: '#94a3b8',
    surfaceGlass: 'rgba(19, 27, 46, 0.88)',
    surfaceBorder: 'rgba(148, 184, 232, 0.22)',
    accent: '#38bdf8',
    accentSoft: 'rgba(56, 189, 248, 0.20)',
    paddleBody: '#1e293b',
    paddleTop: '#334155',
    paddleCap: '#38bdf8',
    paddleCore: '#7dd3fc',
    ballCore: '#ffffff',
    ballRim: '#38bdf8',
    ballPower: '#fbbf24',
    brickTints: [
      { fill: '#0ea5e9', light: '#67e8f9', dark: '#0369a1', ink: '#ffffff' }, // Glacier Aqua
      { fill: '#2563eb', light: '#60a5fa', dark: '#1e40af', ink: '#ffffff' }, // Aegean Cobalt
      { fill: '#d97706', light: '#fcd34d', dark: '#92400e', ink: '#ffffff' }, // Champagne Gold
      { fill: '#6366f1', light: '#a5b4fc', dark: '#3730a3', ink: '#ffffff' }, // Royal Tanzanite
      { fill: '#e11d48', light: '#fda4af', dark: '#9f1239', ink: '#ffffff' }, // Velvet Ruby
      { fill: '#9333ea', light: '#d8b4fe', dark: '#6b21a8', ink: '#ffffff' }, // Imperial Amethyst
      { fill: '#475569', light: '#94a3b8', dark: '#1e293b', ink: '#f8fafc' }, // Basalt Slate
    ],
    special: {
      prism: { fill: '#06b6d4', light: '#67e8f9', dark: '#0e7490', ink: '#ffffff' },
      bomb:  { fill: '#e11d48', light: '#fb7185', dark: '#9f1239', ink: '#ffffff' },
      beam:  { fill: '#eab308', light: '#fef08a', dark: '#a16207', ink: '#1c1917' },
      steel: { fill: '#64748b', light: '#94a3b8', dark: '#334155', ink: '#ffffff' },
      boss:  { fill: '#be123c', light: '#fda4af', dark: '#881337', ink: '#ffffff' },
    },
  },

  // ================= CHAPTER 2: PORCELAIN CERAMIC (Museum Ivory, Celadon, Cobalt Blue & Cinnabar Seal) =================
  {
    id: 'vivid_daylight',
    name: '景泰晴釉',
    en: 'Porcelain Glaze',
    isDark: false,
    swatch: '#0d9488',
    previewDots: ['#0d9488', '#1d4ed8', '#dc2626'],
    pageBg: 'linear-gradient(155deg, #f7f3ec 0%, #ede6da 55%, #e5dccd 100%)',
    boardBase: '#faf7f2',
    boardVignette: 'rgba(120, 108, 92, 0.14)',
    boardGrid: 'rgba(68, 64, 60, 0.062)',
    boardShadow: 'rgba(41, 37, 36, 0.15)',
    textPrimary: '#1c1917',
    textMuted: '#57534e',
    surfaceGlass: 'rgba(255, 252, 247, 0.90)',
    surfaceBorder: 'rgba(68, 64, 60, 0.14)',
    accent: '#1d4ed8',
    accentSoft: 'rgba(29, 78, 216, 0.14)',
    paddleBody: '#1e293b',
    paddleTop: '#334155',
    paddleCap: '#1d4ed8',
    paddleCore: '#38bdf8',
    ballCore: '#ffffff',
    ballRim: '#1d4ed8',
    ballPower: '#d97706',
    brickTints: [
      { fill: '#0d9488', light: '#5eead4', dark: '#115e59', ink: '#ffffff' }, // Celadon Jade Glaze
      { fill: '#1d4ed8', light: '#60a5fa', dark: '#1e3a8a', ink: '#ffffff' }, // Blue-and-White Cobalt
      { fill: '#d97706', light: '#fbbf24', dark: '#92400e', ink: '#ffffff' }, // Imperial Kiln Ochre
      { fill: '#dc2626', light: '#f87171', dark: '#991b1b', ink: '#ffffff' }, // Cinnabar Seal Red
      { fill: '#7e22ce', light: '#c084fc', dark: '#581c87', ink: '#ffffff' }, // Fired Plum Glaze
      { fill: '#312e81', light: '#818cf8', dark: '#1e1b4b', ink: '#ffffff' }, // Indigo Cloisonné
      { fill: '#44403c', light: '#78716c', dark: '#1c1917', ink: '#fafaf9' }, // Fired Stoneware
    ],
    special: {
      prism: { fill: '#0891b2', light: '#22d3ee', dark: '#155e75', ink: '#ffffff' },
      bomb:  { fill: '#b91c1c', light: '#f87171', dark: '#7f1d1d', ink: '#ffffff' },
      beam:  { fill: '#d97706', light: '#fde047', dark: '#92400e', ink: '#1c1917' },
      steel: { fill: '#57534e', light: '#a8a29e', dark: '#292524', ink: '#ffffff' },
      boss:  { fill: '#9f1239', light: '#fb7185', dark: '#6b0f2a', ink: '#ffffff' },
    },
  },

  // ================= CHAPTER 3: CRIMSON ECLIPSE (Art-Deco Sunset, Molten Tangerine, Coral & Velvet Plum) =================
  {
    id: 'solar_flare',
    name: '绯红日蚀',
    en: 'Crimson Eclipse',
    isDark: true,
    swatch: '#ea580c',
    previewDots: ['#f59e0b', '#ea580c', '#d946ef'],
    pageBg: 'linear-gradient(155deg, #160916 0%, #261024 55%, #130714 100%)',
    boardBase: '#1b0c1c',
    boardVignette: 'rgba(10, 3, 12, 0.62)',
    boardGrid: 'rgba(251, 146, 60, 0.068)',
    boardShadow: 'rgba(0, 0, 0, 0.62)',
    textPrimary: '#fff7ed',
    textMuted: '#e2a3c7',
    surfaceGlass: 'rgba(38, 16, 38, 0.88)',
    surfaceBorder: 'rgba(251, 146, 60, 0.25)',
    accent: '#f97316',
    accentSoft: 'rgba(249, 115, 22, 0.22)',
    paddleBody: '#3b0764',
    paddleTop: '#581c87',
    paddleCap: '#f97316',
    paddleCore: '#fde047',
    ballCore: '#ffffff',
    ballRim: '#fb923c',
    ballPower: '#fde047',
    brickTints: [
      { fill: '#f59e0b', light: '#fde68a', dark: '#b45309', ink: '#1c1917' }, // Sunlit Honey Amber
      { fill: '#ea580c', light: '#fdba74', dark: '#9a3412', ink: '#ffffff' }, // Molten Tangerine
      { fill: '#f43f5e', light: '#fda4af', dark: '#be123c', ink: '#ffffff' }, // Coral Sunset Ruby
      { fill: '#d946ef', light: '#f5d0fe', dark: '#a21caf', ink: '#ffffff' }, // Twilight Orchid
      { fill: '#9333ea', light: '#d8b4fe', dark: '#581c87', ink: '#ffffff' }, // Velvet Dusk Plum
      { fill: '#be185d', light: '#f472b6', dark: '#831843', ink: '#ffffff' }, // Deep Garnet Wine
      { fill: '#57534e', light: '#a8a29e', dark: '#292524', ink: '#fafaf9' }, // Smoked Bronze
    ],
    special: {
      prism: { fill: '#ec4899', light: '#f9a8d4', dark: '#9d174d', ink: '#ffffff' },
      bomb:  { fill: '#dc2626', light: '#fca5a5', dark: '#991b1b', ink: '#ffffff' },
      beam:  { fill: '#facc15', light: '#fef08a', dark: '#a16207', ink: '#1c1917' },
      steel: { fill: '#6b5b6e', light: '#a795ab', dark: '#3b2e3e', ink: '#ffffff' },
      boss:  { fill: '#e11d48', light: '#fda4af', dark: '#881337', ink: '#ffffff' },
    },
  },

  // ================= CHAPTER 4: IMPERIAL JADE (Malachite Sanctum, Emerald, Peacock Teal & Antique Gold) =================
  {
    id: 'emerald_arcade',
    name: '翠玉秘殿',
    en: 'Imperial Jade',
    isDark: true,
    swatch: '#059669',
    previewDots: ['#65a30d', '#059669', '#ca8a04'],
    pageBg: 'linear-gradient(155deg, #061814 0%, #0b2922 55%, #051310 100%)',
    boardBase: '#09201b',
    boardVignette: 'rgba(2, 10, 8, 0.58)',
    boardGrid: 'rgba(110, 231, 183, 0.068)',
    boardShadow: 'rgba(0, 0, 0, 0.58)',
    textPrimary: '#ecfdf5',
    textMuted: '#6ee7b7',
    surfaceGlass: 'rgba(12, 41, 34, 0.88)',
    surfaceBorder: 'rgba(110, 231, 183, 0.22)',
    accent: '#10b981',
    accentSoft: 'rgba(16, 185, 129, 0.22)',
    paddleBody: '#115e59',
    paddleTop: '#0f766e',
    paddleCap: '#eab308',
    paddleCore: '#6ee7b7',
    ballCore: '#ffffff',
    ballRim: '#34d399',
    ballPower: '#fde047',
    brickTints: [
      { fill: '#65a30d', light: '#bef264', dark: '#3f6212', ink: '#ffffff' }, // Spring Peridot
      { fill: '#059669', light: '#6ee7b7', dark: '#065f46', ink: '#ffffff' }, // Imperial Emerald Jade
      { fill: '#0891b2', light: '#67e8f9', dark: '#155e75', ink: '#ffffff' }, // Peacock Malachite
      { fill: '#ca8a04', light: '#fef08a', dark: '#854d0e', ink: '#1c1917' }, // Antique Temple Gold
      { fill: '#d97706', light: '#fcd34d', dark: '#92400e', ink: '#ffffff' }, // Warm Amber Bronze
      { fill: '#e11d48', light: '#fda4af', dark: '#881337', ink: '#ffffff' }, // Tourmaline Ruby
      { fill: '#334155', light: '#64748b', dark: '#0f172a', ink: '#f8fafc' }, // Serpentine Slate
    ],
    special: {
      prism: { fill: '#14b8a6', light: '#5eead4', dark: '#0f766e', ink: '#ffffff' },
      bomb:  { fill: '#e11d48', light: '#fb7185', dark: '#9f1239', ink: '#ffffff' },
      beam:  { fill: '#eab308', light: '#fef08a', dark: '#a16207', ink: '#1c1917' },
      steel: { fill: '#475569', light: '#94a3b8', dark: '#1e293b', ink: '#ffffff' },
      boss:  { fill: '#be123c', light: '#fda4af', dark: '#881337', ink: '#ffffff' },
    },
  },

  // ================= CHAPTER 5: CELESTIAL ONYX & 24K GOLD (Grand Finale Prestige Palette!) =================
  {
    id: 'celestial_gold',
    name: '终焉黑金',
    en: 'Celestial Onyx',
    isDark: true,
    swatch: '#eab308',
    previewDots: ['#eab308', '#38bdf8', '#8b5cf6'],
    pageBg: 'linear-gradient(155deg, #08080d 0%, #141122 52%, #09080e 100%)',
    boardBase: '#0e0c18',
    boardVignette: 'rgba(3, 2, 8, 0.68)',
    boardGrid: 'rgba(251, 191, 36, 0.072)',
    boardShadow: 'rgba(0, 0, 0, 0.66)',
    textPrimary: '#fefce8',
    textMuted: '#d6bc74',
    surfaceGlass: 'rgba(22, 19, 36, 0.90)',
    surfaceBorder: 'rgba(251, 191, 36, 0.28)',
    accent: '#eab308',
    accentSoft: 'rgba(234, 179, 8, 0.22)',
    paddleBody: '#1e1b4b',
    paddleTop: '#312e81',
    paddleCap: '#fbbf24',
    paddleCore: '#38bdf8',
    ballCore: '#ffffff',
    ballRim: '#fbbf24',
    ballPower: '#38bdf8',
    brickTints: [
      { fill: '#eab308', light: '#fef08a', dark: '#a16207', ink: '#1c1917' }, // Sovereign 24K Gold
      { fill: '#0284c7', light: '#7dd3fc', dark: '#075985', ink: '#ffffff' }, // Astral Starlight Blue
      { fill: '#f43f5e', light: '#fecdd3', dark: '#be123c', ink: '#ffffff' }, // Rose-Gold Ruby
      { fill: '#7c3aed', light: '#ddd6fe', dark: '#4c1d95', ink: '#ffffff' }, // Cosmic Amethyst
      { fill: '#ea580c', light: '#fed7aa', dark: '#9a3412', ink: '#ffffff' }, // Forged Solar Copper
      { fill: '#be123c', light: '#fda4af', dark: '#7f1d1d', ink: '#ffffff' }, // Imperial Crown Crimson
      { fill: '#27272a', light: '#71717a', dark: '#09090b', ink: '#fef08a' }, // Carved Black Onyx
    ],
    special: {
      prism: { fill: '#0ea5e9', light: '#7dd3fc', dark: '#0369a1', ink: '#ffffff' },
      bomb:  { fill: '#e11d48', light: '#fda4af', dark: '#881337', ink: '#ffffff' },
      beam:  { fill: '#facc15', light: '#fef9c3', dark: '#a16207', ink: '#1c1917' },
      steel: { fill: '#3f3f46', light: '#a1a1aa', dark: '#18181b', ink: '#fef08a' },
      boss:  { fill: '#9f1239', light: '#fde047', dark: '#6b0f2a', ink: '#fef08a' },
    },
  },
];

export const THEME_MAP = Object.fromEntries(THEMES.map((t) => [t.id, t]));
