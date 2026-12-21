import { ACHIEVEMENTS, BALL_STYLES, PADDLE_STYLES, WORKSHOP_UPGRADES, getWorkshopCost } from './config.js';

const SAVE_KEY = 'luma_bounce_v1';

const QUEST_TEMPLATES = [
  { type: 'bricks',   base: 35, step: 20, reward: 95,  zh: (t) => `击碎 ${t} 块雕石砖`,      en: (t) => `Shatter ${t} Bricks` },
  { type: 'capsules', base: 4,  step: 2,  reward: 110, zh: (t) => `接住 ${t} 个效果胶囊`,    en: (t) => `Catch ${t} Capsules` },
  { type: 'parries',  base: 3,  step: 2,  reward: 120, zh: (t) => `触发 ${t} 次完美弹反`,    en: (t) => `Land ${t} Perfect Parries` },
  { type: 'stages',   base: 1,  step: 1,  reward: 130, zh: (t) => `通关 ${t} 个乐章关卡`,    en: (t) => `Clear ${t} Stage${t > 1 ? 's' : ''}` },
  { type: 'pulses',   base: 1,  step: 1,  reward: 105, zh: (t) => `释放 ${t} 次共鸣脉冲波`,  en: (t) => `Trigger ${t} Resonance Pulse${t > 1 ? 's' : ''}` },
  { type: 'combos',   base: 12, step: 6,  reward: 115, zh: (t) => `达成 1 次 ${t}× 连弹`,    en: (t) => `Reach a ${t}× Combo` },
];

function defaultSave() {
  return {
    version: 3,
    lang: 'zh',
    pearls: 120,
    highestStage: 1,
    stageStars: {},  // stageNum -> 1..3
    stageBest: {},   // stageNum -> best score
    themeId: 'auto',
    ballStyle: 'starlight',
    paddleStyle: 'alloy',
    unlockedBalls: { starlight: true },
    unlockedPaddles: { alloy: true },
    upgrades: {
      base_dmg: 0,
      paddle_width: 0,
      start_balls: 0,
      parry_mastery: 0,
      drop_rate: 0,
      floor_shield: 0,
      resonance_charge: 0,
      pearl_greed: 0,
    },
    stats: {
      bricksBroken: 0,
      maxCombo: 0,
      maxBalls: 1,
      perfectParries: 0,
      orbsReflected: 0,
      portalWarps: 0,
      totalStars: 0,
      highestStage: 1,
      bestEndless: 0,
      runsPlayed: 0,
      questsCompleted: 0,
    },
    achUnlocked: {},
    achClaimed: {},
    questsTier: 0,
    quests: [],
    settings: {
      sound: true,
      ambient: true,
      shake: true,
    },
  };
}

export class SaveManager {
  constructor() {
    this.data = this.load();
    this.listeners = new Set();
    this.achListeners = new Set();
    this.skinListeners = new Set();
    this._backfillStageStars();
    this.ensureQuests();
    this.checkCosmeticUnlocks(false);
  }

  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultSave();
      const p = JSON.parse(raw);
      const d = defaultSave();
      const validThemes = new Set(['auto', 'obsidian_vivid', 'vivid_daylight', 'solar_flare', 'emerald_arcade', 'celestial_gold']);
      const themeId = validThemes.has(p.themeId) ? p.themeId : 'auto';
      return {
        ...d,
        ...p,
        lang: p.lang === 'en' ? 'en' : 'zh',
        themeId,
        stageStars: { ...(p.stageStars || {}) },
        stageBest: { ...(p.stageBest || {}) },
        unlockedBalls: { ...d.unlockedBalls, ...(p.unlockedBalls || {}) },
        unlockedPaddles: { ...d.unlockedPaddles, ...(p.unlockedPaddles || {}) },
        upgrades: { ...d.upgrades, ...(p.upgrades || {}) },
        stats: { ...d.stats, ...(p.stats || {}) },
        settings: { ...d.settings, ...(p.settings || {}) },
      };
    } catch {
      return defaultSave();
    }
  }

  // Credit 2 stars retroactively for any stage already cleared before 3-star system existed
  _backfillStageStars() {
    const hs = Math.max(this.data.highestStage || 1, this.data.stats.highestStage || 1);
    for (let s = 1; s < hs; s++) {
      if (!this.data.stageStars[s]) this.data.stageStars[s] = 2;
    }
    this._recomputeTotalStars();
  }

  _recomputeTotalStars() {
    let sum = 0;
    for (const k of Object.keys(this.data.stageStars)) {
      sum += Number(this.data.stageStars[k]) || 0;
    }
    this.data.stats.totalStars = sum;
  }

  recordStageClear(stageNum, stars, score) {
    const prevS = this.data.stageStars[stageNum] || 0;
    if (stars > prevS) this.data.stageStars[stageNum] = stars;
    const prevScore = this.data.stageBest[stageNum] || 0;
    if (score > prevScore) this.data.stageBest[stageNum] = score;
    if (stageNum + 1 > this.data.highestStage) {
      this.data.highestStage = stageNum + 1;
    }
    if (this.data.highestStage > (this.data.stats.highestStage || 1)) {
      this.data.stats.highestStage = this.data.highestStage;
    }
    this._recomputeTotalStars();
    this.checkAchievements();
    this.checkCosmeticUnlocks(true);
    this.save();
  }

  save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.data));
    } catch {
      // ignore
    }
    this.listeners.forEach((fn) => fn(this.data));
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  onAchievement(fn) {
    this.achListeners.add(fn);
    return () => this.achListeners.delete(fn);
  }

  onSkinUnlock(fn) {
    this.skinListeners.add(fn);
    return () => this.skinListeners.delete(fn);
  }

  setLang(lang) {
    this.data.lang = lang === 'en' ? 'en' : 'zh';
    this.save();
  }

  ensureQuests() {
    if (!Array.isArray(this.data.quests)) this.data.quests = [];
    while (this.data.quests.length < 3) {
      this.data.quests.push(this._makeQuest(this.data.quests.map((q) => q.type)));
    }
    this.save();
  }

  _makeQuest(excludeTypes = []) {
    const pool = QUEST_TEMPLATES.filter((t) => !excludeTypes.includes(t.type));
    const list = pool.length ? pool : QUEST_TEMPLATES;
    const tpl = list[Math.floor(Math.random() * list.length)];
    const tier = Math.floor((this.data.questsTier || 0) / 3);
    const target = tpl.base + tier * tpl.step;
    return {
      id: `${tpl.type}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type: tpl.type,
      target,
      progress: 0,
      reward: Math.round(tpl.reward * (1 + tier * 0.25)),
    };
  }

  getQuestLabel(q, lang = this.data.lang) {
    const tpl = QUEST_TEMPLATES.find((t) => t.type === q.type) || QUEST_TEMPLATES[0];
    return lang === 'en' ? tpl.en(q.target) : tpl.zh(q.target);
  }

  progressQuest(type, amount = 1, mode = 'add') {
    let changed = false;
    for (const q of this.data.quests) {
      if (q.type !== type || q.progress >= q.target) continue;
      if (mode === 'max') {
        if (amount > q.progress) {
          q.progress = Math.min(q.target, amount);
          changed = true;
        }
      } else {
        q.progress = Math.min(q.target, q.progress + amount);
        changed = true;
      }
    }
    if (changed) this.save();
  }

  claimQuest(id) {
    const idx = this.data.quests.findIndex((q) => q.id === id);
    if (idx === -1) return null;
    const q = this.data.quests[idx];
    if (q.progress < q.target) return null;
    this.data.pearls += q.reward;
    this.data.questsTier = (this.data.questsTier || 0) + 1;
    this.data.stats.questsCompleted = (this.data.stats.questsCompleted || 0) + 1;
    const others = this.data.quests.filter((_, i) => i !== idx).map((x) => x.type);
    this.data.quests[idx] = this._makeQuest(others);
    this.checkCosmeticUnlocks(true);
    this.save();
    return q.reward;
  }

  getReadyQuestCount() {
    return (this.data.quests || []).filter((q) => q.progress >= q.target).length;
  }

  addPearls(amount) {
    this.data.pearls += Math.max(0, Math.floor(amount));
    this.save();
  }

  recordStat(key, val, mode = 'add') {
    if (mode === 'add') {
      this.data.stats[key] = (this.data.stats[key] || 0) + val;
    } else if (mode === 'max') {
      if (val > (this.data.stats[key] || 0)) this.data.stats[key] = val;
    }
    this.checkAchievements();
    this.checkCosmeticUnlocks(true);
    this.save();
  }

  _meetsUnlock(cond) {
    if (!cond || cond.type === 'free') return true;
    const st = this.data.stats;
    if (cond.type === 'stage') return Math.max(this.data.highestStage || 1, st.highestStage || 1) >= cond.target;
    if (cond.type === 'quests') return (st.questsCompleted || 0) >= cond.target;
    if (cond.type === 'parries') return (st.perfectParries || 0) >= cond.target;
    if (cond.type === 'combo') return (st.maxCombo || 0) >= cond.target;
    if (cond.type === 'stars') return (st.totalStars || 0) >= cond.target;
    return false;
  }

  getUnlockProgress(cond) {
    if (!cond || cond.type === 'free') return { cur: 1, target: 1 };
    const st = this.data.stats;
    if (cond.type === 'stage') return { cur: Math.max(this.data.highestStage || 1, st.highestStage || 1), target: cond.target };
    if (cond.type === 'quests') return { cur: st.questsCompleted || 0, target: cond.target };
    if (cond.type === 'parries') return { cur: st.perfectParries || 0, target: cond.target };
    if (cond.type === 'combo') return { cur: st.maxCombo || 0, target: cond.target };
    if (cond.type === 'stars') return { cur: st.totalStars || 0, target: cond.target };
    return { cur: 0, target: 1 };
  }

  checkCosmeticUnlocks(notify = true) {
    for (const bs of BALL_STYLES) {
      if (this.data.unlockedBalls[bs.id]) continue;
      if (this._meetsUnlock(bs.unlock)) {
        this.data.unlockedBalls[bs.id] = true;
        if (notify) this.skinListeners.forEach((fn) => fn({ kind: 'ball', style: bs }));
      }
    }
    for (const ps of PADDLE_STYLES) {
      if (this.data.unlockedPaddles[ps.id]) continue;
      if (this._meetsUnlock(ps.unlock)) {
        this.data.unlockedPaddles[ps.id] = true;
        if (notify) this.skinListeners.forEach((fn) => fn({ kind: 'paddle', style: ps }));
      }
    }
  }

  equipBallStyle(id) {
    if (!this.data.unlockedBalls[id]) return false;
    this.data.ballStyle = id;
    this.save();
    return true;
  }

  equipPaddleStyle(id) {
    if (!this.data.unlockedPaddles[id]) return false;
    this.data.paddleStyle = id;
    this.save();
    return true;
  }

  checkAchievements() {
    for (const a of ACHIEVEMENTS) {
      if (this.data.achUnlocked[a.id]) continue;
      if ((this.data.stats[a.stat] || 0) >= a.target) {
        this.data.achUnlocked[a.id] = true;
        this.achListeners.forEach((fn) => fn(a));
      }
    }
  }

  claimAchievement(id) {
    const a = ACHIEVEMENTS.find((x) => x.id === id);
    if (!a || !this.data.achUnlocked[id] || this.data.achClaimed[id]) return false;
    this.data.achClaimed[id] = true;
    this.data.pearls += a.reward;
    this.save();
    return true;
  }

  getUnclaimedCount() {
    return ACHIEVEMENTS.filter((a) => this.data.achUnlocked[a.id] && !this.data.achClaimed[a.id]).length;
  }

  buyUpgrade(id) {
    const def = WORKSHOP_UPGRADES.find((u) => u.id === id);
    if (!def) return false;
    const lv = this.data.upgrades[id] || 0;
    if (lv >= def.maxLevel) return false;
    const cost = getWorkshopCost(def, lv);
    if (this.data.pearls < cost) return false;
    this.data.pearls -= cost;
    this.data.upgrades[id] = lv + 1;
    this.save();
    return true;
  }
}
