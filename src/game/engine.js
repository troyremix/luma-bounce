import { THEMES, THEME_MAP } from './themes.js';
import { PERK_CARDS, generateStageLayout } from './config.js';
import { tx, pickLang } from './i18n.js';

export const BOARD_W = 560;
export const BOARD_H = 760;

const COLS = 9;
const MARGIN_X = 26;
const TOP_OFFSET = 64;
const GAP = 7;
const BRICK_W = (BOARD_W - MARGIN_X * 2 - GAP * (COLS - 1)) / COLS;
const BRICK_H = 34;
const PADDLE_Y = BOARD_H - 54;
const PADDLE_H = 20;
const UI_FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Segoe UI", sans-serif';

const POWERUP_DEFS = [
  { id: 'split',  zh: '分裂×3', en: 'SPLIT ×3', descZh: '光球一变三',    descEn: 'Triple Balls',    color: '#06b6d4', light: '#67e8f9', dark: '#0e7490' },
  { id: 'wide',   zh: '加宽板', en: 'WIDE BAR', descZh: '挡板大幅加宽',  descEn: 'Wider Paddle',    color: '#3b82f6', light: '#93c5fd', dark: '#1d4ed8' },
  { id: 'pierce', zh: '穿透球', en: 'PIERCE',   descZh: '直穿砖块不反弹',descEn: 'Pass-Thru Balls', color: '#f59e0b', light: '#fde68a', dark: '#b45309' },
  { id: 'laser',  zh: '双激光', en: 'LASERS',   descZh: '自动双翼激光',  descEn: 'Twin Lasers',     color: '#f43f5e', light: '#fda4af', dark: '#be123c' },
  { id: 'slow',   zh: '慢动作', en: 'SLOW-MO',  descZh: '球速放缓易接',  descEn: 'Calm Ball Speed', color: '#10b981', light: '#6ee7b7', dark: '#047857' },
  { id: 'shield', zh: '防漏盾', en: 'SHIELD',   descZh: '底幕光盾 +2',   descEn: 'Floor Shield +2', color: '#8b5cf6', light: '#c4b5fd', dark: '#6d28d9' },
];

// Procedural ceramic/stone spider-web fracture generator
function generateTileFracture(relX, relY, rays = 3) {
  const segs = [];
  const baseAngle = Math.random() * Math.PI * 2;
  for (let i = 0; i < rays; i++) {
    const a0 = baseAngle + (i / rays) * Math.PI * 2 + (Math.random() - 0.5) * 0.55;
    let cx = relX;
    let cy = relY;
    let angle = a0;
    const steps = 3 + Math.floor(Math.random() * 2);
    for (let s = 0; s < steps; s++) {
      const len = 0.14 + Math.random() * 0.16;
      angle += (Math.random() - 0.5) * 0.65;
      const nx = Math.max(-0.5, Math.min(0.5, cx + Math.cos(angle) * len));
      const ny = Math.max(-0.5, Math.min(0.5, cy + Math.sin(angle) * len * 1.35));
      segs.push({ x1: cx, y1: cy, x2: nx, y2: ny, main: true });
      if (s === 1 && Math.random() < 0.78) {
        const ba = angle + (Math.random() < 0.5 ? 0.65 : -0.65) + (Math.random() - 0.5) * 0.35;
        const blen = 0.11 + Math.random() * 0.12;
        const bx = Math.max(-0.5, Math.min(0.5, nx + Math.cos(ba) * blen));
        const by = Math.max(-0.5, Math.min(0.5, ny + Math.sin(ba) * blen * 1.35));
        segs.push({ x1: nx, y1: ny, x2: bx, y2: by, main: false });
      }
      cx = nx;
      cy = ny;
    }
  }
  return segs;
}

// Ultra-fine high-DPI carved mineral stone grain texture (256x256 downscaled 0.5x for Retina crispness)
function createStoneGrainPattern(ctx) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  const img = g.createImageData(256, 256);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = Math.random() > 0.5 ? 255 : 0;
    d[i] = v;
    d[i + 1] = v;
    d[i + 2] = v;
    d[i + 3] = Math.floor(Math.random() * 11);
  }
  g.putImageData(img, 0, 0);
  // Subtle ultra-crisp carved mineral vein lines
  g.strokeStyle = 'rgba(255,255,255,0.055)';
  g.lineWidth = 1.1;
  g.beginPath();
  g.moveTo(0, 64); g.quadraticCurveTo(108, 36, 256, 98);
  g.moveTo(24, 212); g.quadraticCurveTo(136, 168, 256, 192);
  g.moveTo(0, 148); g.quadraticCurveTo(84, 126, 200, 168);
  g.stroke();
  const pat = ctx.createPattern(c, 'repeat');
  if (pat && typeof DOMMatrix !== 'undefined' && typeof pat.setTransform === 'function') {
    pat.setTransform(new DOMMatrix().scale(0.5, 0.5));
  }
  return pat;
}

export class LumaEngine {
  constructor(canvas, saveManager, audio, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.save = saveManager;
    this.audio = audio;
    this.cb = callbacks;

    this.state = 'lobby';
    this.mode = 'campaign';
    this.stage = 1;
    this.currentLayout = generateStageLayout(1);
    this.theme = THEMES[0];

    this.bricks = [];
    this.balls = [];
    this.portals = [];
    this.bumpers = [];
    this.voidOrbs = [];
    this.counterBolts = [];
    this.bossSkillTimer = 5.0;
    this.bossChargeTimer = 0;
    this.bossMaxHp = 0;
    this.capsules = [];
    this.lasers = [];
    this.particles = [];
    this.sparks = [];
    this.ripples = [];
    this.arcs = [];
    this.beams = [];
    this.floats = [];
    this.pickupBanners = [];
    this.celebrationPearls = [];

    // Fever Mode (20x No-Drop Rally) & Last-Brick Dramatic Bullet-Time
    this.feverActive = false;
    this.dramaScale = 1.0;
    this.dramaZoom = 1.0;
    this.dramaFocusX = BOARD_W / 2;
    this.dramaFocusY = BOARD_H * 0.34;
    this.dramaTimer = 0;
    this.dramaPulseCd = 0;
    this.dramaTarget = null;
    this.clearFxTimer = 0;
    this.clearBannerText = '';
    this.clearPending = null;
    this.lastBrokenPos = { x: BOARD_W / 2, y: BOARD_H * 0.34 };
    this.stageStats = { parries: 0, reflected: 0, maxCombo: 0, livesLost: 0, elapsed: 0, feverReached: false, isBoss: false };

    this.paddle = {
      x: BOARD_W / 2,
      targetX: BOARD_W / 2,
      prevX: BOARD_W / 2,
      vx: 0,
      width: 112,
      targetWidth: 112,
      recoilY: 0,
      impactFlash: 0,
      parryTimer: 0,
      parryCooldown: 0,
      wideTimer: 0,
      zapTimer: 0,
      laserTimer: 0,
      laserCd: 0,
      pierceTimer: 0,
      slowTimer: 0,
    };

    this.lives = 3;
    this.floorShield = 0;
    this.resonance = 0;
    this.run = this._freshRun();

    this.hitStop = 0;
    this.shakeTime = 0;
    this.shakeAmp = 0;
    this.clock = 0;
    this.lastFrame = performance.now();
    this.hudTimer = 0;
    this.endlessDropTimer = 0;

    this.keys = { left: false, right: false };

    this._setupCanvas();
    this.stonePattern = createStoneGrainPattern(this.ctx);
    this._bindInput();
    this._setupLobbyDemo();

    this._loop = this._loop.bind(this);
    requestAnimationFrame(this._loop);
  }

  get lang() {
    return this.save.data.lang || 'zh';
  }

  _setupCanvas() {
    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());
    window.addEventListener('orientationchange', () => setTimeout(() => this.resizeCanvas(), 120));
    if (typeof ResizeObserver !== 'undefined') {
      this._ro = new ResizeObserver(() => this.resizeCanvas());
      this._ro.observe(this.canvas.parentElement || this.canvas);
    }
  }

  resizeCanvas() {
    const rect = this.canvas.getBoundingClientRect();
    const cssW = rect.width > 40 ? rect.width : BOARD_W;
    const cssH = rect.height > 40 ? rect.height : BOARD_H;
    const nativeDpr = Math.max(1, window.devicePixelRatio || 1);
    const physW = cssW * nativeDpr;
    // Match native Retina pixels; integer-supersample 1x/1.25x screens so bricks & CJK text stay razor-sharp
    const ss = physW < 1120 ? Math.min(3, Math.ceil(1120 / Math.max(200, physW))) : 1;
    const backW = Math.min(2400, Math.max(1120, Math.round(cssW * nativeDpr * ss)));
    const backH = Math.min(3260, Math.max(1520, Math.round(cssH * nativeDpr * ss)));
    if (this.canvas.width !== backW || this.canvas.height !== backH) {
      this.canvas.width = backW;
      this.canvas.height = backH;
    }
    this.ctx.setTransform(backW / BOARD_W, 0, 0, backH / BOARD_H, 0, 0);
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = 'high';
  }

  _bindInput() {
    const mapX = (clientX, edgeMargin = false) => {
      const rect = this.canvas.getBoundingClientRect();
      let norm = (clientX - rect.left) / Math.max(1, rect.width);
      // Slight edge tolerance on touchscreens so thumbs reach walls easily near phone bezels
      if (edgeMargin) norm = (norm - 0.03) / 0.94;
      return Math.max(0, Math.min(BOARD_W, norm * BOARD_W));
    };

    let activeTouchId = null;
    let touchDownTime = 0;
    let touchStartX = 0;
    let touchStartY = 0;
    let touchMoved = false;

    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.state !== 'playing') return;
      this.audio.ensure();

      if (e.pointerType === 'touch' || e.pointerType === 'pen') {
        e.preventDefault();
        // Second finger tap while steering triggers instant Perfect Parry / Launch!
        if (activeTouchId !== null && activeTouchId !== e.pointerId) {
          this.triggerParryOrLaunch();
          return;
        }
        activeTouchId = e.pointerId;
        touchDownTime = performance.now();
        touchStartX = e.clientX;
        touchStartY = e.clientY;
        touchMoved = false;
        this.paddle.targetX = mapX(e.clientX, true);
        try { this.canvas.setPointerCapture(e.pointerId); } catch {}
        // If ball is waiting to serve, touching launches immediately on tap-up or quick tap
        return;
      }

      this.paddle.targetX = mapX(e.clientX, false);
      if (e.button === 2) this.activateResonanceWave();
      else this.triggerParryOrLaunch();
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (this.state !== 'playing') return;
      if (e.pointerType === 'touch' || e.pointerType === 'pen') {
        if (e.pointerId !== activeTouchId) return;
        e.preventDefault();
        if (Math.hypot(e.clientX - touchStartX, e.clientY - touchStartY) > 10) touchMoved = true;
        this.paddle.targetX = mapX(e.clientX, true);
        return;
      }
      this.paddle.targetX = mapX(e.clientX, false);
    });

    const endTouch = (e) => {
      if (e.pointerId !== activeTouchId) return;
      const dt = performance.now() - touchDownTime;
      activeTouchId = null;
      if (this.state === 'playing' && (!touchMoved || dt < 185 || this.balls.some((b) => b.stuck))) {
        this.triggerParryOrLaunch();
      }
    };
    this.canvas.addEventListener('pointerup', endTouch);
    this.canvas.addEventListener('pointercancel', () => { activeTouchId = null; });

    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    window.addEventListener('keydown', (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = true;
      if (e.code === 'Space' && this.state === 'playing') {
        e.preventDefault();
        this.audio.ensure();
        this.triggerParryOrLaunch();
      }
      if ((e.code === 'KeyE' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') && this.state === 'playing') {
        this.activateResonanceWave();
      }
      if ((e.code === 'Escape' || e.code === 'KeyP') && (this.state === 'playing' || this.state === 'paused')) {
        this.togglePause();
      }
      if (this.state === 'perk_draft') {
        if (e.key === '1') this.cb.onPerkHotkey?.(0);
        if (e.key === '2') this.cb.onPerkHotkey?.(1);
        if (e.key === '3') this.cb.onPerkHotkey?.(2);
      }
    });
    window.addEventListener('keyup', (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = false;
    });
  }

  _freshRun() {
    const u = this.save.data.upgrades;
    return {
      score: 0,
      pearlsEarned: 0,
      bricksBroken: 0,
      combo: 0,
      maxCombo: 0,
      hitCounter: 0,
      damageMult: 1 + (u.base_dmg || 0) * 0.18,
      paddleWidthMult: 1 + (u.paddle_width || 0) * 0.08,
      startBalls: 1 + (u.start_balls || 0),
      parryMult: 2.0 + (u.parry_mastery || 0) * 0.25,
      parryBonusWindow: (u.parry_mastery || 0) * 0.015,
      parryPierce: 1,
      parrySplit: 0,
      dropChanceBonus: (u.drop_rate || 0) * 0.035,
      floorShieldPerStage: u.floor_shield || 0,
      resChargeMult: 1 + (u.resonance_charge || 0) * 0.15,
      pearlMult: 1 + (u.pearl_greed || 0) * 0.18,
      ballScale: 1,
      splitEvery: 0,
      comboCritLevel: 0,
      splashLevel: 0,
      chainLevel: 0,
      laserLevel: 0,
      magnetPills: false,
      pierceSurgeLevel: 0,
      bricksSinceSurge: 0,
      activePerks: [],
    };
  }

  applyTheme(themeId) {
    const resolved = (this.save.data.themeId && this.save.data.themeId !== 'auto')
      ? (THEME_MAP[this.save.data.themeId] || THEMES[0])
      : (THEME_MAP[themeId] || THEMES[0]);
    this.theme = resolved;
    this.cb.onThemeChange?.(resolved);
  }

  refreshLabels() {
    this._emitHud();
  }

  _setupLobbyDemo() {
    this.state = 'lobby';
    this.stage = 1;
    this._setFever(false, true);
    this._resetDrama();
    this.clearFxTimer = 0;
    this.clearPending = null;
    const layout = generateStageLayout(1);
    this.currentLayout = layout;
    this.applyTheme(layout.themeId);
    this._clearDynamicFx();
    this._buildBricksFromLayout(layout, 1);
    this.paddle.x = BOARD_W / 2;
    this.paddle.targetX = BOARD_W / 2;
    this.paddle.width = 116;
    this.balls = [this._createBall(BOARD_W / 2, PADDLE_Y - 18, 220, -340, false)];
    this.audio.setActive(false);
    this._emitHud();
  }

  startRun(mode = 'campaign', startStage = 1) {
    this.audio.ensure();
    this.mode = mode;
    this.stage = mode === 'campaign' ? startStage : 1;
    this.run = this._freshRun();
    this._setFever(false, true);
    this._resetDrama();
    this.clearFxTimer = 0;
    this.clearPending = null;
    this.lives = 3;
    this.resonance = 25;
    this.state = 'playing';
    this.save.recordStat('runsPlayed', 1, 'add');
    this.audio.setActive(true);
    this._loadStage(this.stage);
  }

  returnToLobby() {
    this._setupLobbyDemo();
  }

  togglePause() {
    if (this.state === 'playing') {
      this.state = 'paused';
      this.audio.setActive(false);
      this._emitHud();
    } else if (this.state === 'paused') {
      this.state = 'playing';
      this.audio.setActive(true);
      this.lastFrame = performance.now();
      this._emitHud();
    }
  }

  applyPerk(perkId) {
    const def = PERK_CARDS.find((p) => p.id === perkId);
    if (!def) return;
    def.apply(this.run, this);
    this.run.activePerks.push(def);
    this.audio.playPowerup(0);
    this.stage += 1;
    this.state = 'playing';
    this.lastFrame = performance.now();
    this._loadStage(this.stage);
  }

  _haptic(pattern) {
    if (!this.save.data.settings.shake) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try { navigator.vibrate(pattern); } catch {}
    }
  }

  _resetDrama() {
    this.dramaScale = 1.0;
    this.dramaZoom = 1.0;
    this.dramaTimer = 0;
    this.dramaPulseCd = 0;
    this.dramaTarget = null;
  }

  _setFever(active, silent = false) {
    const next = !!active;
    if (this.feverActive === next) return;
    this.feverActive = next;
    this.audio.setFever(next);
    if (next && !silent && this.state === 'playing') {
      this.stageStats.feverReached = true;
      this.audio.playFeverEnter();
      this._haptic([14, 24, 22]);
      this._addShake(0.18, 4.2);
      this._spawnRipple(this.paddle.x, PADDLE_Y - 12, '#fbbf24', 240, 0.65, 4);
      this._spawnRipple(BOARD_W / 2, BOARD_H / 2, '#f43f5e', 310, 0.72, 3);
      this._pushPickupBanner(tx(this.lang, 'feverEnter'), '', '#f59e0b', 'pulse');
    }
  }

  _clearDynamicFx() {
    this.voidOrbs = [];
    this.counterBolts = [];
    this.capsules = [];
    this.lasers = [];
    this.particles = [];
    this.sparks = [];
    this.ripples = [];
    this.arcs = [];
    this.beams = [];
    this.floats = [];
    this.pickupBanners = [];
    this.celebrationPearls = [];
  }

  _loadStage(stageNum) {
    const layout = generateStageLayout(stageNum);
    this.currentLayout = layout;
    this.applyTheme(layout.themeId);
    this._clearDynamicFx();
    this._resetDrama();
    this.stageStats = {
      parries: 0,
      reflected: 0,
      maxCombo: this.run.combo,
      livesLost: 0,
      elapsed: 0,
      feverReached: this.feverActive,
      isBoss: !!layout.isBoss,
    };
    this._buildBricksFromLayout(layout, stageNum);

    // Build Paired Spatial Portals & Kinetic Pinball Bumpers!
    this.portals = (layout.portals || []).map((p) => ({
      ax: p.ax * BOARD_W,
      ay: p.ay,
      bx: p.bx * BOARD_W,
      by: p.by,
      r: 19,
      color: p.color || '#22d3ee',
      flashA: 0,
      flashB: 0,
    }));
    this.bumpers = (layout.bumpers || []).map((bm) => ({
      x: bm.x,
      y: bm.y,
      r: bm.r || 21,
      pulse: 0,
    }));

    // Boss Battle Setup
    const bossBricks = this.bricks.filter((b) => b.type === 'boss');
    this.bossMaxHp = bossBricks.reduce((s, b) => s + b.maxHp, 0);
    this.bossSkillTimer = 4.6;
    this.bossChargeTimer = 0;

    this.floorShield = this.run.floorShieldPerStage;
    this.paddle.wideTimer = 0;
    this.paddle.zapTimer = 0;
    this.paddle.laserTimer = 0;
    this.paddle.slowTimer = 0;
    this.paddle.pierceTimer = this.run.pierceSurgeLevel > 0 ? 3.0 : 0;
    this.paddle.width = Math.min(200, 108 * this.run.paddleWidthMult);
    this.paddle.targetWidth = this.paddle.width;
    this.paddle.x = BOARD_W / 2;
    this.paddle.targetX = BOARD_W / 2;
    this.endlessDropTimer = 14;

    this._resetServeBalls();
    this._emitHud();
  }

  _buildBricksFromLayout(layout, stageNum) {
    this.bricks = [];
    const hpScale = 1 + (stageNum - 1) * 0.34;
    layout.rows.forEach((rowStr, r) => {
      for (let c = 0; c < Math.min(COLS, rowStr.length); c++) {
        const ch = rowStr[c];
        if (ch === '.' || ch === ' ') continue;
        const x = MARGIN_X + c * (BRICK_W + GAP);
        const y = TOP_OFFSET + r * (BRICK_H + GAP);
        let type = 'normal';
        let hp = 1;

        if (ch === 'P') { type = 'prism'; hp = Math.max(1, Math.round(1.5 * hpScale)); }
        else if (ch === 'B') { type = 'bomb'; hp = Math.max(1, Math.round(1.5 * hpScale)); }
        else if (ch === 'H') { type = 'beam_h'; hp = Math.max(1, Math.round(2 * hpScale)); }
        else if (ch === 'V') { type = 'beam_v'; hp = Math.max(1, Math.round(2 * hpScale)); }
        else if (ch === 'S') { type = 'steel'; hp = Math.max(6, Math.round(7 * hpScale)); }
        else if (ch === 'X') { type = 'boss'; hp = Math.max(10, Math.round(12 * hpScale)); }
        else if (ch === 'M') { type = 'patrol'; hp = Math.max(2, Math.round(3 * hpScale)); }
        else {
          const tier = Math.max(1, Math.min(7, Number(ch) || 1));
          hp = Math.max(1, Math.round(tier * hpScale));
        }

        const isShiftBoss = type === 'boss' && (layout.bossSkill === 'shift_orb' || layout.bossSkill === 'sovereign');
        this.bricks.push({
          x, y, w: BRICK_W, h: BRICK_H, row: r, col: c, type, hp, maxHp: hp,
          moveVx: type === 'patrol' ? (c < 4 ? 86 : -86) : (isShiftBoss ? 48 : 0),
          joltX: 0, joltY: 0, tremor: 0, flash: 0,
          appearDelay: (r * 0.04) + (c * 0.015),
          appearProg: 0,
          cracks: [],
          chippedCorner: Math.floor(Math.random() * 4),
          veinSeed: (r * 13 + c * 7) % 11,
        });
      }
    });
  }

  _createBall(x, y, vx, vy, stuck = false) {
    return {
      x, y, vx, vy, stuck, stuckOffset: 0,
      r: 8.2 * this.run.ballScale,
      powerTimer: 0, pierceLeft: 0, portalCd: 0, trail: [],
      piercedBricks: new Set(),
    };
  }

  _resetServeBalls() {
    this.balls = [];
    this.run.combo = 0;
    const count = this.run.startBalls;
    for (let i = 0; i < count; i++) {
      const spread = count > 1 ? (i / (count - 1) - 0.5) * 38 : 0;
      const b = this._createBall(this.paddle.x + spread, PADDLE_Y - PADDLE_H / 2 - 9 * this.run.ballScale, 0, 0, true);
      b.stuckOffset = spread;
      this.balls.push(b);
    }
    this.save.recordStat('maxBalls', this.balls.length, 'max');
  }

  spawnExtraBall(originX = this.paddle.x, originY = PADDLE_Y - 24, powered = false) {
    if (this.balls.length >= 24) return;
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.05;
    const spd = this._baseBallSpeed();
    const b = this._createBall(originX, originY, Math.cos(angle) * spd, Math.sin(angle) * spd, false);
    if (powered) {
      b.powerTimer = 4.2;
      b.pierceLeft = this.run.parryPierce;
    }
    this.balls.push(b);
    this.save.recordStat('maxBalls', this.balls.length, 'max');
  }

  _baseBallSpeed() {
    const base = 445 + Math.min(130, (this.stage - 1) * 14);
    return this.paddle.slowTimer > 0 ? base * 0.72 : base;
  }

  triggerParryOrLaunch() {
    const stuckBalls = this.balls.filter((b) => b.stuck);
    if (stuckBalls.length > 0) {
      const spd = this._baseBallSpeed();
      stuckBalls.forEach((b, i) => {
        b.stuck = false;
        const spread = stuckBalls.length > 1 ? (i / (stuckBalls.length - 1) - 0.5) * 0.52 : (Math.random() - 0.5) * 0.24;
        const angle = -Math.PI / 2 + spread;
        b.vx = Math.cos(angle) * spd;
        b.vy = Math.sin(angle) * spd;
      });
      this.paddle.recoilY = 3.5;
      this.paddle.impactFlash = 0.8;
      this.audio.playPaddleBounce((this.paddle.x / BOARD_W) * 2 - 1, false);
      this._spawnRipple(this.paddle.x, PADDLE_Y, this.theme.accent, 55, 0.35);
      return;
    }

    if (this.paddle.parryCooldown <= 0) {
      this.paddle.parryTimer = 0.22 + this.run.parryBonusWindow;
      this.paddle.parryCooldown = 0.55;
      this.paddle.recoilY = -2.5;
      this._spawnRipple(this.paddle.x, PADDLE_Y, this.theme.ballPower, 72, 0.32);
    }
  }

  activateResonanceWave() {
    if (this.state !== 'playing' || this.resonance < 100) return;
    this.resonance = 0;
    this.audio.playShockwave();
    this._addShake(0.28, 6);
    this.save.progressQuest('pulses', 1);
    this._spawnRipple(this.paddle.x, PADDLE_Y, this.theme.ballPower, 780, 0.85, 5);
    this._spawnRipple(this.paddle.x, PADDLE_Y, this.theme.accent, 660, 0.72, 3);
    this._pushPickupBanner(tx(this.lang, 'floatWave'), '', this.theme.ballPower, 'pulse');

    const waveDmg = Math.max(2, Math.round(3.5 * this.run.damageMult));
    const snapshot = [...this.bricks];
    snapshot.forEach((br) => {
      this._damageBrick(br, waveDmg, 0, -1, true, true);
    });
    this.spawnExtraBall(this.paddle.x - 24, PADDLE_Y - 22, true);
    this.spawnExtraBall(this.paddle.x + 24, PADDLE_Y - 22, true);
    this._emitHud();
  }

  _addShake(dur, amp) {
    if (!this.save.data.settings.shake) return;
    this.shakeTime = Math.max(this.shakeTime, dur);
    this.shakeAmp = Math.max(this.shakeAmp, amp);
  }

  _spawnRipple(x, y, color, maxR = 65, dur = 0.42, lineWidth = 2.5) {
    this.ripples.push({ x, y, color, maxR, life: dur, maxLife: dur, lineWidth });
  }

  // Non-overlapping damage / event callouts (gently nudges away from nearby floats!)
  _spawnFloat(x, y, text, color, size = 15) {
    if (this.floats.length > 28) this.floats.shift();
    let fy = y;
    for (const existing of this.floats) {
      if (Math.abs(existing.x - x) < 42 && Math.abs(existing.y - fy) < 20) {
        fy -= 22;
      }
    }
    this.floats.push({ x, y: fy, text, color, size, life: 0.65, maxLife: 0.65 });
  }

  // Sleek Non-Overlapping Stacked Toast Feed for Power-Up Pickups & Milestones!
  _pushPickupBanner(title, subtitle, color, iconType = 'split') {
    // Keep at most 4 stacked banners neatly spaced; push older ones upward smoothly!
    if (this.pickupBanners.length >= 4) {
      this.pickupBanners.shift();
    }
    this.pickupBanners.push({
      title,
      subtitle,
      color,
      iconType,
      y: PADDLE_Y - 42,
      life: 1.55,
      maxLife: 1.55,
      age: 0,
    });
  }

  _spawnSparks(x, y, color = '#ffffff', count = 6, dirX = 0, dirY = 1) {
    for (let i = 0; i < count; i++) {
      if (this.sparks.length > 150) break;
      const baseA = Math.atan2(dirY, dirX);
      const a = baseA + (Math.random() - 0.5) * 2.2;
      const spd = 190 + Math.random() * 280;
      this.sparks.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        len: 7 + Math.random() * 10,
        color: i % 2 === 0 ? '#ffffff' : color,
        life: 0.14 + Math.random() * 0.14,
        maxLife: 0.26,
      });
    }
  }

  _spawnShards(x, y, color, darkColor, count = 12) {
    for (let i = 0; i < count; i++) {
      if (this.particles.length > 240) break;
      const a = Math.random() * Math.PI * 2;
      const spd = 90 + Math.random() * 230;
      const sz = 4.5 + Math.random() * 7.5;
      this.particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 65,
        pts: [
          { x: -sz * 0.65, y: -sz * 0.45 },
          { x: sz * (0.4 + Math.random() * 0.45), y: -sz * 0.38 },
          { x: sz * 0.35, y: sz * (0.45 + Math.random() * 0.4) },
          ...(Math.random() < 0.6 ? [{ x: -sz * 0.5, y: sz * 0.38 }] : []),
        ],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 14,
        color: i % 3 === 0 ? (darkColor || color) : color,
        life: 0.38 + Math.random() * 0.34,
        maxLife: 0.72,
      });
    }
  }

  // ==========================================================================
  // BRICK DAMAGE, SPECIAL SYNERGIES & CHAIN REACTIONS
  // ==========================================================================

  _damageBrick(br, dmg, dirX = 0, dirY = -1, isCrit = false, fromAoe = false, hitRelX = 0, hitRelY = 0) {
    if (br.hp <= 0) return;

    br.hp -= dmg;
    br.flash = 1.0;
    br.joltX = dirX * 3.0;
    br.joltY = dirY * 3.0;
    br.tremor = 0.085;

    const st = this._getBrickStyle(br);
    const hitWorldX = br.x + br.w * (0.5 + hitRelX);
    const hitWorldY = br.y + br.h * (0.5 + hitRelY);

    this._spawnSparks(hitWorldX, hitWorldY, isCrit ? this.theme.ballPower : st.light, isCrit ? 9 : 5, -dirX, -dirY);

    if (br.hp > 0 && br.maxHp > 1) {
      const dmgFrac = 1 - br.hp / br.maxHp;
      const desiredTrees = dmgFrac >= 0.65 ? 3 : dmgFrac >= 0.32 ? 2 : 1;
      if (!br.cracks) br.cracks = [];
      while (br.cracks.length < desiredTrees) {
        const ox = br.cracks.length === 0 ? Math.max(-0.34, Math.min(0.34, hitRelX)) : (Math.random() - 0.5) * 0.52;
        const oy = br.cracks.length === 0 ? Math.max(-0.32, Math.min(0.32, hitRelY)) : (Math.random() - 0.5) * 0.48;
        br.cracks.push(generateTileFracture(ox, oy, 3 + Math.floor(Math.random() * 2)));
      }
      this._spawnShards(hitWorldX, hitWorldY, st.fill, st.dark, 4);
    }

    const cx = br.x + br.w / 2;
    const cy = br.y + br.h / 2;
    const pan = (cx / BOARD_W) * 2 - 1;

    if (!fromAoe) {
      this.run.combo += 1;
      this.run.hitCounter += 1;
      if (this.run.combo > this.stageStats.maxCombo) this.stageStats.maxCombo = this.run.combo;
      if (this.run.combo > this.run.maxCombo) {
        this.run.maxCombo = this.run.combo;
        if (this.state === 'playing') {
          this.save.recordStat('maxCombo', this.run.maxCombo, 'max');
          this.save.progressQuest('combos', this.run.maxCombo, 'max');
        }
      }
      if (this.state === 'playing' && this.run.combo >= 20 && !this.feverActive) {
        this._setFever(true);
      }
      this.resonance = Math.min(100, this.resonance + 2.4 * this.run.resChargeMult);
    }

    const destroyed = br.hp <= 0;
    if (this.state === 'playing') {
      this.audio.playBrickHit(this.run.combo, pan, destroyed, isCrit, this.feverActive);
      if (this.feverActive) {
        this._spawnSparks(hitWorldX, hitWorldY, '#fde047', destroyed ? 7 : 3, -dirX, -dirY);
      }
      if (destroyed && !fromAoe) {
        this.hitStop = Math.max(this.hitStop, isCrit ? 0.02 : 0.013);
        this._addShake(0.08, isCrit ? 3.8 : 2.2);
        this._haptic(isCrit ? 12 : 7);
      } else if (!fromAoe) {
        this._addShake(0.05, 1.3);
      }
    }

    this._spawnRipple(cx, cy, isCrit ? this.theme.ballPower : st.light, destroyed ? 68 : 34, destroyed ? 0.36 : 0.22);

    if (this.state === 'playing' && (isCrit || destroyed || dmg >= 2)) {
      this._spawnFloat(cx, cy - 6, isCrit ? `${dmg}✦` : `${dmg}`, isCrit ? this.theme.ballPower : this.theme.textPrimary, isCrit ? 18 : 13);
    }

    if (!fromAoe && this.run.splashLevel > 0) {
      const r = 68 + this.run.splashLevel * 14;
      for (const other of this.bricks) {
        if (other === br || other.hp <= 0) continue;
        if (Math.hypot(other.x + other.w / 2 - cx, other.y + other.h / 2 - cy) <= r) {
          this._damageBrick(other, Math.max(1, Math.round(dmg * 0.45 * this.run.splashLevel)), 0, 0, false, true);
        }
      }
    }

    if (!fromAoe && this.run.chainLevel > 0 && Math.random() < 0.42) {
      const targets = this.bricks
        .filter((o) => o !== br && o.hp > 0 && Math.hypot(o.x - br.x, o.y - br.y) < 155)
        .slice(0, 1 + this.run.chainLevel);
      for (const t of targets) {
        this.arcs.push({ x1: cx, y1: cy, x2: t.x + t.w / 2, y2: t.y + t.h / 2, life: 0.18, maxLife: 0.18 });
        this._damageBrick(t, Math.max(1, Math.round(dmg * 0.7)), 0, 0, false, true);
      }
    }

    if (destroyed) {
      this._onBrickDestroyed(br, cx, cy, st);
    }
  }

  _onBrickDestroyed(br, cx, cy, st) {
    this.lastBrokenPos = { x: cx, y: cy };
    this._spawnShards(cx, cy, st.fill, st.dark, br.type === 'boss' ? 28 : 15);
    this._spawnSparks(cx, cy, st.light, br.type === 'boss' ? 18 : 9, 0, 0);
    if (this.state !== 'playing') return;

    const feverMult = this.feverActive ? 2 : 1;
    const pts = Math.round((br.type === 'boss' ? 400 : 35) * (1 + Math.min(4, this.run.combo * 0.05)) * feverMult);
    this.run.score += pts;
    this.run.bricksBroken += 1;
    // Bricks shattered while already in Pierce mode do not recharge Pierce Surge (prevents infinite loop!)
    if (this.paddle.pierceTimer <= 0) {
      this.run.bricksSinceSurge += 1;
    }

    const pearlGain = Math.max(1, Math.round((br.type === 'boss' ? 18 : 2) * this.run.pearlMult));
    this.run.pearlsEarned += pearlGain;
    this.save.addPearls(pearlGain);
    this.save.recordStat('bricksBroken', 1, 'add');
    this.save.progressQuest('bricks', 1);

    if (this.run.pierceSurgeLevel > 0 && this.run.bricksSinceSurge >= 16) {
      this.run.bricksSinceSurge = 0;
      const surgeDur = Math.min(4.5, 2.5 + this.run.pierceSurgeLevel * 0.5);
      this.paddle.pierceTimer = Math.max(this.paddle.pierceTimer, surgeDur);
      this._pushPickupBanner(tx(this.lang, 'floatSurge'), '', this.theme.ballPower, 'pierce');
    }

    if (br.type === 'prism') {
      this.spawnExtraBall(cx, cy, false);
      this.spawnExtraBall(cx, cy, false);
      this._pushPickupBanner(tx(this.lang, 'floatPrism'), '', this.theme.special.prism.light, 'split');
      this.audio.playPowerup((cx / BOARD_W) * 2 - 1);
    } else if (br.type === 'bomb') {
      this._addShake(0.22, 6.5);
      this.audio.playShockwave();
      this._spawnRipple(cx, cy, this.theme.special.bomb.light, 128, 0.48, 4);
      this._spawnShards(cx, cy, this.theme.special.bomb.fill, this.theme.special.bomb.dark, 22);
      for (const other of [...this.bricks]) {
        if (other === br || other.hp <= 0) continue;
        if (Math.hypot(other.x + other.w / 2 - cx, other.y + other.h / 2 - cy) < 118) {
          this._damageBrick(other, Math.max(3, Math.round(4 * this.run.damageMult)), 0, 0, true, true);
        }
      }
    } else if (br.type === 'beam_h') {
      this.beams.push({ horizontal: true, pos: cy, life: 0.28, maxLife: 0.28 });
      this.audio.playPowerup((cx / BOARD_W) * 2 - 1);
      for (const other of [...this.bricks]) {
        if (other === br || other.hp <= 0) continue;
        if (Math.abs(other.y + other.h / 2 - cy) < BRICK_H * 0.8) {
          this._damageBrick(other, Math.max(2, Math.round(3.2 * this.run.damageMult)), 0, 0, true, true);
        }
      }
    } else if (br.type === 'beam_v') {
      this.beams.push({ horizontal: false, pos: cx, life: 0.28, maxLife: 0.28 });
      this.audio.playPowerup((cx / BOARD_W) * 2 - 1);
      for (const other of [...this.bricks]) {
        if (other === br || other.hp <= 0) continue;
        if (Math.abs(other.x + other.w / 2 - cx) < BRICK_W * 0.8) {
          this._damageBrick(other, Math.max(2, Math.round(3.2 * this.run.damageMult)), 0, 0, true, true);
        }
      }
    } else if (br.type === 'boss') {
      this._addShake(0.28, 7.5);
      this._spawnRipple(cx, cy, this.theme.special.boss.light, 160, 0.56, 4);
    }

    const dropChance = 0.16 + this.run.dropChanceBonus;
    if (br.type !== 'steel' && Math.random() < dropChance) {
      const def = POWERUP_DEFS[Math.floor(Math.random() * POWERUP_DEFS.length)];
      this.capsules.push({ x: Math.max(54, Math.min(BOARD_W - 54, cx)), y: cy, vx: 0, vy: 145, def, pulse: Math.random() * 6 });
    }
  }

  _collectCapsule(cap) {
    this.audio.playPowerup((cap.x / BOARD_W) * 2 - 1);
    this._spawnRipple(cap.x, PADDLE_Y, cap.def.color, 65, 0.4);
    this.save.progressQuest('capsules', 1);

    const title = this.lang === 'en' ? cap.def.en : cap.def.zh;
    const sub = this.lang === 'en' ? cap.def.descEn : cap.def.descZh;
    this._pushPickupBanner(title, sub, cap.def.color, cap.def.id);

    const id = cap.def.id;
    if (id === 'split') {
      const curr = [...this.balls].slice(0, 4);
      for (const b of curr) {
        this.spawnExtraBall(b.x, b.y, b.powerTimer > 0);
        this.spawnExtraBall(b.x, b.y, b.powerTimer > 0);
      }
    } else if (id === 'wide') {
      this.paddle.wideTimer = 14;
    } else if (id === 'pierce') {
      this.paddle.pierceTimer = 5;
    } else if (id === 'laser') {
      this.paddle.laserTimer = 11;
    } else if (id === 'slow') {
      this.paddle.slowTimer = 9;
    } else if (id === 'shield') {
      this.floorShield += 2;
    }
    this._emitHud();
  }

  // ==========================================================================
  // MAIN LOOP & MAGNET CAPSULE SEPARATION PHYSICS
  // ==========================================================================

  _loop(now) {
    requestAnimationFrame(this._loop);
    const dt = Math.min(0.033, (now - this.lastFrame) / 1000);
    this.lastFrame = now;
    this.clock += dt;

    if (this.state === 'lobby') {
      this._updateDemo(dt);
    } else if (this.state === 'playing') {
      if (this.hitStop > 0) this.hitStop = Math.max(0, this.hitStop - dt);
      else this._updatePlaying(dt);
    } else if (this.state === 'stage_clear_fx') {
      if (this.hitStop > 0) this.hitStop = Math.max(0, this.hitStop - dt);
      else this._updateStageClearFx(dt);
    }

    this._render();
  }

  _updateDemo(dt) {
    const lead = this.balls[0];
    if (lead) {
      this.paddle.x += (lead.x - this.paddle.x) * Math.min(1, dt * 8);
      this.paddle.x = Math.max(66, Math.min(BOARD_W - 66, this.paddle.x));
    }
    this._stepPhysics(dt, true);
    if (this.bricks.filter((b) => b.hp > 0).length < 6) {
      this._buildBricksFromLayout(generateStageLayout(1), 1);
    }
  }

  _updatePlaying(rawDt) {
    // 0. Last-Brick Dramatic Bullet-Time Director (Peggle-style tension before final shatter!)
    if (this.balls.some((b) => !b.stuck)) this.stageStats.elapsed += rawDt;
    if (this.dramaPulseCd > 0) this.dramaPulseCd = Math.max(0, this.dramaPulseCd - rawDt);

    const aliveClearable = this.bricks.filter((b) => b.hp > 0 && b.type !== 'steel');
    let dramaEngaged = false;
    if (aliveClearable.length === 1) {
      const target = aliveClearable[0];
      const maxOneHit = Math.max(2, Math.ceil(this.run.damageMult * (this.run.parryMult + 0.5)));
      if (target.hp <= maxOneHit && this.dramaTimer < 0.72) {
        const tcx = target.x + target.w / 2;
        const tcy = target.y + target.h / 2;
        const approaching = this.balls.some((b) => {
          if (b.stuck) return false;
          const dx = tcx - b.x;
          const dy = tcy - b.y;
          const dist = Math.hypot(dx, dy);
          return dist < 142 && (dx * b.vx + dy * b.vy) > 0;
        }) || this.counterBolts.some((cb) => Math.hypot(tcx - cb.x, tcy - cb.y) < 160);

        if (approaching) {
          dramaEngaged = true;
          this.dramaTarget = target;
          this.dramaFocusX += (tcx - this.dramaFocusX) * Math.min(1, rawDt * 8);
          this.dramaFocusY += (tcy - this.dramaFocusY) * Math.min(1, rawDt * 8);
          if (this.dramaTimer === 0 && this.dramaPulseCd <= 0) {
            this.audio.playDramaPulse();
            this.dramaPulseCd = 1.4;
          }
          this.dramaTimer += rawDt;
        }
      }
    }

    if (dramaEngaged) {
      this.dramaScale += (0.26 - this.dramaScale) * Math.min(1, rawDt * 18);
      this.dramaZoom += (1.11 - this.dramaZoom) * Math.min(1, rawDt * 9);
    } else {
      this.dramaTarget = null;
      this.dramaScale += (1.0 - this.dramaScale) * Math.min(1, rawDt * 14);
      this.dramaZoom += (1.0 - this.dramaZoom) * Math.min(1, rawDt * 10);
      this.dramaTimer = Math.max(0, this.dramaTimer - rawDt * 1.8);
    }

    const dt = rawDt * this.dramaScale;

    // 1. Paddle motion (uses rawDt so steering stays silky responsive even in bullet-time!)
    const keyDir = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
    if (keyDir !== 0) this.paddle.targetX += keyDir * 580 * rawDt;
    const zapFactor = this.paddle.zapTimer > 0 ? 0.72 : 1.0;
    const desiredW = Math.min(230, 108 * this.run.paddleWidthMult * (this.paddle.wideTimer > 0 ? 1.38 : 1) * zapFactor);
    this.paddle.width += (desiredW - this.paddle.width) * Math.min(1, rawDt * 10);
    const halfW = this.paddle.width / 2;
    this.paddle.targetX = Math.max(halfW + 10, Math.min(BOARD_W - halfW - 10, this.paddle.targetX));

    this.paddle.prevX = this.paddle.x;
    this.paddle.x += (this.paddle.targetX - this.paddle.x) * Math.min(1, rawDt * 24);
    this.paddle.vx = (this.paddle.x - this.paddle.prevX) / Math.max(0.001, rawDt);

    this.paddle.recoilY += (0 - this.paddle.recoilY) * Math.min(1, rawDt * 26);
    if (this.paddle.impactFlash > 0) this.paddle.impactFlash = Math.max(0, this.paddle.impactFlash - rawDt * 7);
    if (this.paddle.parryTimer > 0) this.paddle.parryTimer = Math.max(0, this.paddle.parryTimer - rawDt);
    if (this.paddle.parryCooldown > 0) this.paddle.parryCooldown = Math.max(0, this.paddle.parryCooldown - rawDt);
    if (this.paddle.wideTimer > 0) this.paddle.wideTimer = Math.max(0, this.paddle.wideTimer - dt);
    if (this.paddle.zapTimer > 0) this.paddle.zapTimer = Math.max(0, this.paddle.zapTimer - dt);
    if (this.paddle.pierceTimer > 0) this.paddle.pierceTimer = Math.max(0, this.paddle.pierceTimer - dt);
    if (this.paddle.slowTimer > 0) this.paddle.slowTimer = Math.max(0, this.paddle.slowTimer - dt);
    if (this.paddle.laserTimer > 0) this.paddle.laserTimer = Math.max(0, this.paddle.laserTimer - dt);

    // Boss Active Skills Director (Summon Barriers / Fire Parry-Reflectable Void Orbs!)
    const activeBosses = this.bricks.filter((b) => b.type === 'boss' && b.hp > 0);
    if (activeBosses.length > 0 && this.balls.some((b) => !b.stuck)) {
      if (this.bossChargeTimer > 0) {
        this.bossChargeTimer -= dt;
        if (this.bossChargeTimer <= 0) {
          this._executeBossSkill(activeBosses);
        }
      } else {
        this.bossSkillTimer -= dt;
        if (this.bossSkillTimer <= 0) {
          this.bossChargeTimer = 0.85;
          this.bossSkillTimer = Math.max(3.8, 5.8 - this.stage * 0.08);
          this.audio.playBossSkill();
        }
      }
    }

    // Update Boss Void Orbs (Dodge OR Perfect-Parry to Reflect Straight Into Boss!)
    for (let i = this.voidOrbs.length - 1; i >= 0; i--) {
      const orb = this.voidOrbs[i];
      orb.x += orb.vx * dt;
      orb.y += orb.vy * dt;
      orb.phase += dt * 10;

      if (Math.abs(orb.y - PADDLE_Y) < 20 && Math.abs(orb.x - this.paddle.x) < halfW + orb.r) {
        if (this.paddle.parryTimer > 0) {
          // HEROIC PERFECT PARRY COUNTER-REFLECT!!
          this.paddle.parryTimer = 0;
          this.paddle.recoilY = 5.5;
          this.paddle.impactFlash = 1.0;
          this.hitStop = 0.035;
          this._addShake(0.18, 5.2);
          this._haptic(20);
          this.audio.playReflectCounter();
          this.stageStats.parries += 1;
          this.stageStats.reflected += 1;
          this.run.combo += 2;
          if (this.run.combo >= 20 && !this.feverActive) this._setFever(true);
          this.save.recordStat('perfectParries', 1, 'add');
          this.save.recordStat('orbsReflected', 1, 'add');
          this.save.progressQuest('parries', 1);
          this._spawnRipple(orb.x, PADDLE_Y, '#fbbf24', 120, 0.45, 4);
          this._spawnSparks(orb.x, PADDLE_Y, '#fbbf24', 14, 0, -1);
          this._pushPickupBanner(tx(this.lang, 'floatReflect'), '', '#fbbf24', 'pierce');
          this.counterBolts.push({ x: orb.x, y: PADDLE_Y - 14, vy: -760, dmg: Math.max(6, Math.round(7.5 * this.run.damageMult)) });
        } else {
          // Zapped! Temporary paddle shrink
          this.paddle.zapTimer = 2.4;
          this._addShake(0.16, 4.0);
          this.audio.playLifeLost();
          this._spawnSparks(orb.x, PADDLE_Y, '#ef4444', 10, 0, -1);
          this._pushPickupBanner(tx(this.lang, 'floatZap'), '', '#ef4444', 'pulse');
        }
        this.voidOrbs.splice(i, 1);
        continue;
      }
      if (orb.y > BOARD_H + 24 || orb.x < -20 || orb.x > BOARD_W + 20) {
        this.voidOrbs.splice(i, 1);
      }
    }

    // Update Reflected Golden Counter-Bolts homing into Boss Cores!
    for (let i = this.counterBolts.length - 1; i >= 0; i--) {
      const cb = this.counterBolts[i];
      const tgt = this.bricks.find((b) => b.type === 'boss' && b.hp > 0) || this.bricks.find((b) => b.hp > 0);
      if (tgt) {
        const txp = tgt.x + tgt.w / 2;
        cb.x += (txp - cb.x) * Math.min(1, dt * 8);
      }
      cb.y += cb.vy * dt;
      let hit = false;
      for (const br of this.bricks) {
        if (br.hp <= 0) continue;
        if (cb.x >= br.x - 6 && cb.x <= br.x + br.w + 6 && cb.y >= br.y && cb.y <= br.y + br.h) {
          this._damageBrick(br, cb.dmg, 0, -1, true, false, 0, 0);
          this._spawnRipple(cb.x, cb.y, '#fbbf24', 96, 0.42, 3.5);
          hit = true;
          break;
        }
      }
      if (hit || cb.y < 10) this.counterBolts.splice(i, 1);
    }

    // Twin Lasers
    const hasLasers = this.paddle.laserTimer > 0 || this.run.laserLevel > 0;
    if (hasLasers && this.balls.some((b) => !b.stuck)) {
      this.paddle.laserCd -= dt;
      const interval = this.paddle.laserTimer > 0 ? 0.36 : Math.max(0.45, 1.05 - this.run.laserLevel * 0.2);
      if (this.paddle.laserCd <= 0) {
        this.paddle.laserCd = interval;
        const lDmg = Math.max(1, Math.round(1.1 * this.run.damageMult));
        this.lasers.push({ x: this.paddle.x - halfW + 14, y: PADDLE_Y - 12, vy: -740, dmg: lDmg });
        this.lasers.push({ x: this.paddle.x + halfW - 14, y: PADDLE_Y - 12, vy: -740, dmg: lDmg });
      }
    }

    // 2. Core Physics
    this._stepPhysics(dt, false);

    // 3. Lasers
    for (let i = this.lasers.length - 1; i >= 0; i--) {
      const l = this.lasers[i];
      l.y += l.vy * dt;
      let hit = false;
      for (const br of this.bricks) {
        if (br.hp <= 0) continue;
        if (l.x >= br.x && l.x <= br.x + br.w && l.y >= br.y && l.y <= br.y + br.h) {
          this._damageBrick(br, l.dmg, 0, -1, false, true);
          hit = true;
          break;
        }
      }
      if (hit || l.y < 10) this.lasers.splice(i, 1);
    }

    // 4. Falling Power-Up Capsules with ANTI-OVERLAP SEPARATION (fixes Magnet stacking completely!)
    const minSepX = 98;
    const minSepY = 34;
    for (let i = 0; i < this.capsules.length; i++) {
      for (let j = i + 1; j < this.capsules.length; j++) {
        const a = this.capsules[i];
        const b = this.capsules[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        if (Math.abs(dx) < minSepX && Math.abs(dy) < minSepY) {
          const pushX = (minSepX - Math.abs(dx)) * 0.52 * (dx >= 0 ? 1 : -1 || (i % 2 === 0 ? 1 : -1));
          const pushY = (minSepY - Math.abs(dy)) * 0.35 * (dy >= 0 ? 1 : -1);
          a.x = Math.max(52, Math.min(BOARD_W - 52, a.x - pushX));
          b.x = Math.max(52, Math.min(BOARD_W - 52, b.x + pushX));
          a.y -= pushY * 0.6;
          b.y += pushY * 0.6;
        }
      }
    }

    for (let i = this.capsules.length - 1; i >= 0; i--) {
      const cap = this.capsules[i];
      cap.pulse += dt * 4.5;
      if (this.run.magnetPills && cap.y > BOARD_H * 0.36) {
        // Fan capsules gently across the paddle span instead of converging onto 1 single point!
        const spreadTarget = this.paddle.x + ((i % 3) - 1) * Math.min(48, halfW * 0.55);
        cap.x += (spreadTarget - cap.x) * Math.min(1, dt * 3.8);
        cap.x = Math.max(52, Math.min(BOARD_W - 52, cap.x));
      }
      cap.y += cap.vy * dt;
      if (Math.abs(cap.y - PADDLE_Y) < 22 && Math.abs(cap.x - this.paddle.x) < halfW + 42) {
        this._collectCapsule(cap);
        this.capsules.splice(i, 1);
        continue;
      }
      if (cap.y > BOARD_H + 28) this.capsules.splice(i, 1);
    }

    // 5. Update Stacked Pickup Banners (smooth non-overlapping vertical queue!)
    for (let i = this.pickupBanners.length - 1; i >= 0; i--) {
      const bn = this.pickupBanners[i];
      bn.life -= dt;
      bn.age += dt;
      if (bn.life <= 0) {
        this.pickupBanners.splice(i, 1);
        continue;
      }
      const slotFromBottom = this.pickupBanners.length - 1 - i;
      const targetY = PADDLE_Y - 46 - slotFromBottom * 34;
      bn.y += (targetY - bn.y) * Math.min(1, dt * 14);
    }

    // 6. Endless Mode descent
    if (this.mode === 'endless' && this.balls.some((b) => !b.stuck)) {
      this.endlessDropTimer -= dt;
      if (this.endlessDropTimer <= 0) {
        this.endlessDropTimer = Math.max(9, 15 - this.stage * 0.4);
        this._pushEndlessRow();
      }
    }

    // 7. Stage Clear
    const remaining = this.bricks.filter((b) => b.hp > 0 && b.type !== 'steel');
    if (remaining.length === 0) {
      this._onStageClear();
      return;
    }

    this.hudTimer += dt;
    if (this.hudTimer >= 0.06) {
      this.hudTimer = 0;
      this._emitHud();
    }
  }

  _pushEndlessRow() {
    for (const br of this.bricks) {
      br.y += BRICK_H + GAP;
      if (br.y + br.h >= PADDLE_Y - 22 && br.hp > 0 && br.type !== 'steel') {
        this._finishRun(false);
        return;
      }
    }
    const hpScale = 1 + this.stage * 0.35;
    for (let c = 0; c < COLS; c++) {
      if (Math.random() < 0.16) continue;
      const x = MARGIN_X + c * (BRICK_W + GAP);
      const y = TOP_OFFSET;
      const r = Math.random();
      const type = r < 0.08 ? 'prism' : r < 0.14 ? 'bomb' : r < 0.19 ? 'beam_h' : 'normal';
      const hp = Math.max(1, Math.round((2 + Math.floor(Math.random() * 4)) * hpScale));
      this.bricks.push({
        x, y, w: BRICK_W, h: BRICK_H, row: 0, col: c, type, hp, maxHp: hp,
        joltX: 0, joltY: -8, tremor: 0, flash: 0.3, appearDelay: 0, appearProg: 1,
        cracks: [], chippedCorner: Math.floor(Math.random() * 4), veinSeed: c % 11,
      });
    }
  }

  _executeBossSkill(bossBricks) {
    const skill = this.currentLayout.bossSkill || 'summon';
    const emitter = bossBricks[Math.floor(Math.random() * bossBricks.length)];
    const ex = emitter.x + emitter.w / 2;
    const ey = emitter.y + emitter.h;

    if (skill === 'summon' || (skill === 'sovereign' && Math.random() < 0.36)) {
      // Summon up to 2 protective shield bricks in open slots on row 3/4!
      let spawned = 0;
      const targetRow = 4;
      for (const c of [2, 3, 4, 5, 6]) {
        if (spawned >= 2) break;
        const nx = MARGIN_X + c * (BRICK_W + GAP);
        const ny = TOP_OFFSET + targetRow * (BRICK_H + GAP);
        const occupied = this.bricks.some((b) => b.hp > 0 && Math.abs(b.x - nx) < BRICK_W * 0.8 && Math.abs(b.y - ny) < BRICK_H * 0.8);
        if (!occupied) {
          const hp = Math.max(2, Math.round(2 * (1 + this.stage * 0.25)));
          this.bricks.push({
            x: nx, y: ny, w: BRICK_W, h: BRICK_H, row: targetRow, col: c, type: 'normal',
            hp, maxHp: hp, moveVx: 0, joltX: 0, joltY: -6, tremor: 0, flash: 0.7,
            appearDelay: 0, appearProg: 0.1, cracks: [], chippedCorner: 0, veinSeed: c,
          });
          this._spawnRipple(nx + BRICK_W / 2, ny + BRICK_H / 2, '#f43f5e', 56, 0.36);
          spawned++;
        }
      }
      if (spawned > 0) {
        this._pushPickupBanner(tx(this.lang, 'floatBossShield'), '', '#f43f5e', 'shield');
      }
    }

    if (skill !== 'summon') {
      // Launch 1 or 2 glowing crimson Void Orbs toward player paddle (Parry to Reflect!)
      const count = (skill === 'twin_orb' || skill === 'sovereign') ? 2 : 1;
      for (let i = 0; i < count; i++) {
        const aimX = this.paddle.x + (count === 2 ? (i === 0 ? -48 : 48) : (Math.random() - 0.5) * 40);
        const dx = aimX - ex;
        const dy = PADDLE_Y - ey;
        const dist = Math.max(1, Math.hypot(dx, dy));
        const spd = 225 + Math.min(60, this.stage * 2.5);
        this.voidOrbs.push({ x: ex, y: ey, vx: (dx / dist) * spd, vy: (dy / dist) * spd, r: 10.5, phase: 0 });
      }
      this._spawnRipple(ex, ey, '#ef4444', 76, 0.4, 3);
      this._pushPickupBanner(tx(this.lang, 'floatBossOrb'), '', '#ef4444', 'pulse');
    }
  }

  _stepPhysics(dt, isDemo) {
    // Update Portals & Bumpers flash pulses
    for (const p of this.portals) {
      if (p.flashA > 0) p.flashA = Math.max(0, p.flashA - dt * 3);
      if (p.flashB > 0) p.flashB = Math.max(0, p.flashB - dt * 3);
    }
    for (const bm of this.bumpers) {
      if (bm.pulse > 0) bm.pulse = Math.max(0, bm.pulse - dt * 6);
    }

    for (let i = this.bricks.length - 1; i >= 0; i--) {
      const br = this.bricks[i];
      if (br.hp <= 0) { this.bricks.splice(i, 1); continue; }
      if (br.appearDelay > 0) br.appearDelay -= dt;
      else br.appearProg = Math.min(1, br.appearProg + dt * 7.0);
      if (br.flash > 0) br.flash = Math.max(0, br.flash - dt * 8.5);
      if (br.tremor > 0) br.tremor = Math.max(0, br.tremor - dt);
      br.joltX *= Math.max(0, 1 - 24 * dt);
      br.joltY *= Math.max(0, 1 - 24 * dt);

      // Moving Patrol Bricks & Shifting Boss Cores!
      if (br.moveVx) {
        const nx = br.x + br.moveVx * dt;
        let blocked = nx < MARGIN_X || nx + br.w > BOARD_W - MARGIN_X;
        if (!blocked) {
          for (const other of this.bricks) {
            if (other === br || other.hp <= 0) continue;
            if (Math.abs(other.y - br.y) < BRICK_H * 0.7 && nx < other.x + other.w + 4 && nx + br.w + 4 > other.x) {
              blocked = true;
              break;
            }
          }
        }
        if (blocked) br.moveVx = -br.moveVx;
        else br.x = nx;
      }
    }

    const subSteps = 4;
    const subDt = dt / subSteps;
    const targetSpeed = this._baseBallSpeed();

    for (let bi = this.balls.length - 1; bi >= 0; bi--) {
      const b = this.balls[bi];
      if (b.powerTimer > 0) b.powerTimer = Math.max(0, b.powerTimer - dt);
      if (b.portalCd > 0) b.portalCd = Math.max(0, b.portalCd - dt);

      if (b.stuck) {
        b.x = this.paddle.x + b.stuckOffset;
        b.y = PADDLE_Y - PADDLE_H / 2 - b.r - 1;
        continue;
      }

      b.trail.push({ x: b.x, y: b.y });
      if (b.trail.length > 14) b.trail.shift();

      // Cosmetic ambient sparks for Molten / Quantum / Nebula ball styles!
      const bStyle = this.save.data.ballStyle || 'starlight';
      if (!isDemo && Math.random() < 0.32) {
        if (bStyle === 'molten') this._spawnSparks(b.x, b.y, '#f97316', 1, -b.vx, -b.vy);
        else if (bStyle === 'quantum') this._spawnSparks(b.x, b.y, '#22d3ee', 1, -b.vx, -b.vy);
        else if (bStyle === 'nebula') this._spawnSparks(b.x, b.y, '#e879f9', 1, -b.vx, -b.vy);
      }

      const desiredSpd = b.powerTimer > 0 ? targetSpeed * 1.18 : targetSpeed;
      const curSpd = Math.hypot(b.vx, b.vy) || desiredSpd;
      const adj = curSpd + (desiredSpd - curSpd) * Math.min(1, dt * 4);
      b.vx = (b.vx / curSpd) * adj;
      b.vy = (b.vy / curSpd) * adj;

      let lost = false;
      for (let s = 0; s < subSteps; s++) {
        b.x += b.vx * subDt;
        b.y += b.vy * subDt;

        if (b.x - b.r < 10) {
          b.x = 10 + b.r;
          b.vx = Math.abs(b.vx);
          if (!isDemo) this.audio.playWallTap(-0.7);
        } else if (b.x + b.r > BOARD_W - 10) {
          b.x = BOARD_W - 10 - b.r;
          b.vx = -Math.abs(b.vx);
          if (!isDemo) this.audio.playWallTap(0.7);
        }
        if (b.y - b.r < 12) {
          b.y = 12 + b.r;
          b.vy = Math.abs(b.vy);
          if (!isDemo) this.audio.playWallTap((b.x / BOARD_W) * 2 - 1);
        }

        // Paddle catch
        const halfW = this.paddle.width / 2;
        if (
          b.vy > 0 &&
          b.y + b.r >= PADDLE_Y - PADDLE_H / 2 &&
          b.y - b.r <= PADDLE_Y + PADDLE_H / 2 + 6 &&
          b.x + b.r >= this.paddle.x - halfW &&
          b.x - b.r <= this.paddle.x + halfW
        ) {
          const hitNorm = Math.max(-1, Math.min(1, (b.x - this.paddle.x) / halfW));
          const maxAngle = Math.PI * 0.37;
          const outAngle = -Math.PI / 2 + hitNorm * maxAngle + Math.max(-0.14, Math.min(0.14, this.paddle.vx * 0.00025));
          const spd = Math.hypot(b.vx, b.vy);
          b.vx = Math.cos(outAngle) * spd;
          b.vy = Math.sin(outAngle) * spd;
          b.y = PADDLE_Y - PADDLE_H / 2 - b.r - 0.5;

          const isParry = !isDemo && this.paddle.parryTimer > 0;
          this.paddle.recoilY = isParry ? 5.0 : 3.2;
          this.paddle.impactFlash = 1.0;
          this._spawnSparks(b.x, PADDLE_Y - PADDLE_H / 2, isParry ? this.theme.ballPower : this.theme.paddleCap, isParry ? 10 : 5, 0, -1);

          if (!isDemo) {
            // Keep musical rally streak alive on clean catches; Perfect Parry adds +2 streak!
            this.audio.playPaddleBounce((this.paddle.x / BOARD_W) * 2 - 1, isParry);
            if (isParry) {
              this.paddle.parryTimer = 0;
              b.powerTimer = 4.6;
              b.pierceLeft = this.run.parryPierce;
              this.hitStop = 0.028;
              this._addShake(0.14, 3.8);
              this._haptic(16);
              this.stageStats.parries += 1;
              this.run.combo += 2;
              if (this.run.combo > this.stageStats.maxCombo) this.stageStats.maxCombo = this.run.combo;
              if (this.run.combo > this.run.maxCombo) {
                this.run.maxCombo = this.run.combo;
                this.save.recordStat('maxCombo', this.run.maxCombo, 'max');
                this.save.progressQuest('combos', this.run.maxCombo, 'max');
              }
              if (this.run.combo >= 20 && !this.feverActive) this._setFever(true);
              this.save.recordStat('perfectParries', 1, 'add');
              this.save.progressQuest('parries', 1);
              this._spawnRipple(b.x, PADDLE_Y, this.theme.ballPower, 105, 0.45, 3.5);
              this._pushPickupBanner(tx(this.lang, 'floatParry'), '', this.theme.ballPower, 'pierce');
              if (this.run.parrySplit > 0) this.spawnExtraBall(b.x, PADDLE_Y - 18, true);
            } else {
              this._spawnRipple(b.x, PADDLE_Y, this.theme.accent, 42, 0.26);
            }
          }
        }

        // Floor shield bounce
        if (b.y + b.r >= BOARD_H - 14 && b.vy > 0) {
          if (isDemo || this.floorShield > 0) {
            if (!isDemo) {
              this.floorShield -= 1;
              this._pushPickupBanner(tx(this.lang, 'floatFloor'), '', '#8b5cf6', 'shield');
              this.audio.playPaddleBounce((b.x / BOARD_W) * 2 - 1, false);
            }
            b.y = BOARD_H - 14 - b.r;
            b.vy = -Math.abs(b.vy);
            this._spawnRipple(b.x, BOARD_H - 14, this.theme.accent, 68, 0.36);
          } else if (b.y - b.r > BOARD_H + 14) {
            lost = true;
            break;
          }
        }

        // Paired Spatial Portals (Instant Warp Behind Enemy Lines!)
        if (b.portalCd <= 0 && this.portals.length > 0) {
          for (const pt of this.portals) {
            const dA = Math.hypot(b.x - pt.ax, b.y - pt.ay);
            const dB = Math.hypot(b.x - pt.bx, b.y - pt.by);
            if (dA < pt.r + b.r * 0.45) {
              b.x = pt.bx;
              b.y = pt.by;
              b.portalCd = 0.38;
              b.trail = [];
              b.piercedBricks?.clear();
              b.vx *= 1.08;
              b.vy *= 1.08;
              pt.flashA = 1.0;
              pt.flashB = 1.0;
              this._spawnRipple(pt.ax, pt.ay, pt.color, 58, 0.35);
              this._spawnRipple(pt.bx, pt.by, pt.color, 68, 0.4);
              if (!isDemo) {
                this.audio.playPortalWarp((pt.bx / BOARD_W) * 2 - 1);
                this.save.recordStat('portalWarps', 1, 'add');
              }
              break;
            } else if (dB < pt.r + b.r * 0.45) {
              b.x = pt.ax;
              b.y = pt.ay;
              b.portalCd = 0.38;
              b.trail = [];
              b.piercedBricks?.clear();
              b.vx *= 1.08;
              b.vy *= 1.08;
              pt.flashA = 1.0;
              pt.flashB = 1.0;
              this._spawnRipple(pt.bx, pt.by, pt.color, 58, 0.35);
              this._spawnRipple(pt.ax, pt.ay, pt.color, 68, 0.4);
              if (!isDemo) {
                this.audio.playPortalWarp((pt.ax / BOARD_W) * 2 - 1);
                this.save.recordStat('portalWarps', 1, 'add');
              }
              break;
            }
          }
        }

        // Kinetic Pinball Bumpers (Radial Speed-Boost Rebound + Sonic Chip!)
        for (const bm of this.bumpers) {
          const dx = b.x - bm.x;
          const dy = b.y - bm.y;
          const dist = Math.hypot(dx, dy);
          const minD = bm.r + b.r;
          if (dist < minD && dist > 0.001) {
            const nx = dx / dist;
            const ny = dy / dist;
            const spd = Math.min(targetSpeed * 1.32, Math.hypot(b.vx, b.vy) * 1.12);
            b.x = bm.x + nx * (minD + 1);
            b.y = bm.y + ny * (minD + 1);
            b.vx = nx * spd;
            b.vy = ny * spd;
            bm.pulse = 1.0;
            this._spawnRipple(bm.x, bm.y, '#fbbf24', 82, 0.35, 3);
            this._spawnSparks(b.x, b.y, '#fbbf24', 7, nx, ny);
            if (!isDemo) {
              this.run.score += 25;
              this.run.combo += 1;
              this.audio.playBumperPing((bm.x / BOARD_W) * 2 - 1);
              this._addShake(0.06, 2.2);
              for (const br of this.bricks) {
                if (br.hp > 0 && Math.hypot(br.x + br.w / 2 - bm.x, br.y + br.h / 2 - bm.y) < 84) {
                  this._damageBrick(br, 1, 0, -1, false, true);
                }
              }
            }
          }
        }

        // Clear pierced bricks once the ball fully exits them so future rebounds can hit again
        if (b.piercedBricks && b.piercedBricks.size > 0) {
          for (const pbr of b.piercedBricks) {
            if (pbr.hp <= 0) { b.piercedBricks.delete(pbr); continue; }
            const cxp = Math.max(pbr.x, Math.min(b.x, pbr.x + pbr.w));
            const cyp = Math.max(pbr.y, Math.min(b.y, pbr.y + pbr.h));
            const ddx = b.x - cxp;
            const ddy = b.y - cyp;
            if (ddx * ddx + ddy * ddy > (b.r + 1.5) * (b.r + 1.5)) {
              b.piercedBricks.delete(pbr);
            }
          }
        }

        // Brick collisions (1 damage settlement per pass-through; Steel & Boss Cores deflect Pierce!)
        for (const br of this.bricks) {
          if (br.hp <= 0 || b.piercedBricks?.has(br)) continue;
          const closestX = Math.max(br.x, Math.min(b.x, br.x + br.w));
          const closestY = Math.max(br.y, Math.min(b.y, br.y + br.h));
          const dx = b.x - closestX;
          const dy = b.y - closestY;
          if (dx * dx + dy * dy <= b.r * b.r) {
            const isHeavyArmor = br.type === 'steel' || br.type === 'boss';
            const hasGlobalPierce = this.paddle.pierceTimer > 0;
            const hasBallPierce = b.pierceLeft > 0;
            const prevHp = br.hp;

            const isComboCrit = this.run.comboCritLevel > 0 && this.run.combo >= 8;
            const isPowered = b.powerTimer > 0;
            let dmg = this.run.damageMult;
            if (isPowered) dmg *= this.run.parryMult;
            if (isComboCrit) dmg *= 1.85 + (this.run.comboCritLevel - 1) * 0.45;
            dmg = Math.max(1, Math.round(dmg));

            const willPierce = !isHeavyArmor && (hasGlobalPierce || (hasBallPierce && dmg >= prevHp));

            if (willPierce) {
              b.piercedBricks?.add(br);
              if (hasBallPierce && !hasGlobalPierce) b.pierceLeft -= 1;
            } else {
              const overlapX = (br.w / 2 + b.r) - Math.abs(b.x - (br.x + br.w / 2));
              const overlapY = (br.h / 2 + b.r) - Math.abs(b.y - (br.y + br.h / 2));
              if (overlapX < overlapY) {
                const dirX = b.x < br.x + br.w / 2 ? -1 : 1;
                b.vx = dirX * Math.abs(b.vx);
                b.x += dirX * (overlapX + 0.5);
              } else {
                const dirY = b.y < br.y + br.h / 2 ? -1 : 1;
                b.vy = dirY * Math.abs(b.vy);
                b.y += dirY * (overlapY + 0.5);
              }
              const spd = Math.hypot(b.vx, b.vy);
              if (Math.abs(b.vy) < spd * 0.24) {
                b.vy = (b.vy >= 0 ? 1 : -1) * spd * 0.28;
                b.vx = Math.sign(b.vx || 1) * Math.sqrt(Math.max(1, spd * spd - b.vy * b.vy));
              }
            }

            const hitRelX = (closestX - (br.x + br.w / 2)) / br.w;
            const hitRelY = (closestY - (br.y + br.h / 2)) / br.h;
            this._damageBrick(br, dmg, Math.sign(b.vx), Math.sign(b.vy), isPowered || isComboCrit, false, hitRelX, hitRelY);

            if (!isDemo && this.run.splitEvery > 0 && this.run.hitCounter % Math.max(6, 13 - this.run.splitEvery * 2) === 0) {
              this.spawnExtraBall(b.x, b.y, false);
            }
            break;
          }
        }
      }

      if (lost) this.balls.splice(bi, 1);
    }

    if (!isDemo && this.balls.length === 0) {
      this.lives -= 1;
      this.stageStats.livesLost += 1;
      this.run.combo = 0;
      this._setFever(false);
      this._resetDrama();
      this.audio.playLifeLost();
      this._addShake(0.22, 5);
      this._haptic([24, 30, 24]);
      if (this.lives <= 0) this._finishRun(false);
      else {
        this._resetServeBalls();
        this._emitHud();
      }
    }

    for (let i = this.ripples.length - 1; i >= 0; i--) {
      this.ripples[i].life -= dt;
      if (this.ripples[i].life <= 0) this.ripples.splice(i, 1);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) { this.particles.splice(i, 1); continue; }
      p.vy += 680 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
    }
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.life -= dt;
      if (sp.life <= 0) { this.sparks.splice(i, 1); continue; }
      sp.vx *= Math.max(0, 1 - 5 * dt);
      sp.vy *= Math.max(0, 1 - 5 * dt);
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
    }
    for (let i = this.arcs.length - 1; i >= 0; i--) {
      this.arcs[i].life -= dt;
      if (this.arcs[i].life <= 0) this.arcs.splice(i, 1);
    }
    for (let i = this.beams.length - 1; i >= 0; i--) {
      this.beams[i].life -= dt;
      if (this.beams[i].life <= 0) this.beams.splice(i, 1);
    }
    for (let i = this.floats.length - 1; i >= 0; i--) {
      const f = this.floats[i];
      f.life -= dt;
      f.y -= 36 * dt;
      if (f.life <= 0) this.floats.splice(i, 1);
    }
    if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);
  }

  _pickStageTitleKey(stars) {
    const s = this.stageStats;
    if (s.isBoss && s.reflected >= 1) return 'hlBossCounter';
    if (s.isBoss && s.livesLost === 0) return 'hlBossSlayer';
    if (s.parries >= 4) return 'hlParryVirtuoso';
    if (s.feverReached || s.maxCombo >= 25) return 'hlFeverMaestro';
    if (s.elapsed > 0 && s.elapsed <= 28) return 'hlBlitzClear';
    if (s.livesLost === 0 && stars === 3) return 'hlFlawless';
    if (this.lives === 1) return 'hlClutch';
    return 'hlHarmonic';
  }

  _onStageClear() {
    const isBoss = !!this.currentLayout?.isBoss;
    const stars = this.lives >= 3 ? 3 : this.lives === 2 ? 2 : 1;
    const bonus = Math.round((45 + this.stage * 22 + stars * 15) * this.run.pearlMult);
    const titleKey = this._pickStageTitleKey(stars);

    this.run.pearlsEarned += bonus;
    this.save.addPearls(bonus);
    this.save.progressQuest('stages', 1);

    if (this.mode === 'campaign') {
      this.save.recordStageClear(this.stage, stars, this.run.score);
    } else {
      this.save.recordStat('bestEndless', this.run.score, 'max');
    }

    const pool = [...PERK_CARDS];
    const picks = [];
    while (picks.length < 3 && pool.length) {
      picks.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    }

    // Launch Peggle-style 1.38s Stage Clear Finale Celebration (fireworks + pearl fountain + fanfare)!
    this.audio.playFinaleFanfare(isBoss);
    this._haptic([20, 35, 30]);
    this.hitStop = 0.075;
    this._addShake(0.24, isBoss ? 7.0 : 4.8);
    this.dramaScale = 1.0;
    this.dramaTarget = null;

    const originX = this.lastBrokenPos?.x ?? BOARD_W / 2;
    const originY = this.lastBrokenPos?.y ?? BOARD_H * 0.34;
    this._spawnRipple(originX, originY, '#fde047', 280, 0.72, 4.5);
    this._spawnRipple(originX, originY, '#38bdf8', 210, 0.58, 3.2);
    this._spawnShards(originX, originY, '#fbbf24', '#f43f5e', 26);
    this._spawnSparks(originX, originY, '#fef08a', 26, 0, 0);

    // Remaining balls explode into celebratory fireworks!
    for (const b of this.balls) {
      this._spawnRipple(b.x, b.y, '#fbbf24', 110, 0.45, 2.8);
      this._spawnSparks(b.x, b.y, '#fde047', 14, 0, 0);
      this._spawnShards(b.x, b.y, '#38bdf8', '#f472b6', 10);
    }
    this.balls = [];
    this.voidOrbs = [];
    this.lasers = [];
    this.counterBolts = [];

    // Spawn luminous Golden Celebration Pearl Fountain vacuumed into the paddle!
    const pearlCount = isBoss ? 18 : 12;
    this.celebrationPearls = [];
    for (let i = 0; i < pearlCount; i++) {
      const ang = -Math.PI * 0.85 + (i / Math.max(1, pearlCount - 1)) * Math.PI * 0.7 + (Math.random() - 0.5) * 0.25;
      const spd = 150 + Math.random() * 190;
      this.celebrationPearls.push({
        x: originX,
        y: originY,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 90,
        delay: 0.16 + i * 0.032,
        idx: i,
        r: 5.5 + (i % 3) * 0.9,
      });
    }

    this.clearBannerText = isBoss ? tx(this.lang, 'bossClearBanner') : tx(this.lang, 'clearBanner', this.stage);
    this.clearFxTimer = 1.38;
    this.clearPending = { stage: this.stage, bonus, picks, stars, titleKey };
    this.state = 'stage_clear_fx';
    this._emitHud();
  }

  _updateStageClearFx(dt) {
    this.clearFxTimer -= dt;
    this.dramaZoom += (1.0 - this.dramaZoom) * Math.min(1, dt * 4.5);
    this.paddle.recoilY += (0 - this.paddle.recoilY) * Math.min(1, dt * 20);
    if (this.paddle.impactFlash > 0) this.paddle.impactFlash = Math.max(0, this.paddle.impactFlash - dt * 5);
    if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);

    // Animate golden celebration pearls arcing out then swooping straight into the paddle!
    for (let i = this.celebrationPearls.length - 1; i >= 0; i--) {
      const p = this.celebrationPearls[i];
      if (p.delay > 0) {
        p.delay -= dt;
        p.vy += 520 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      } else {
        const dx = this.paddle.x - p.x;
        const dy = PADDLE_Y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 26) {
          this.paddle.impactFlash = 0.75;
          this.paddle.recoilY = 2.4;
          this.audio.playPearlTick(p.idx);
          this._spawnSparks(this.paddle.x + (Math.random() - 0.5) * 32, PADDLE_Y - 6, '#fde047', 4, 0, -1);
          this.celebrationPearls.splice(i, 1);
          continue;
        }
        const pull = 1280;
        p.vx += (dx / dist) * pull * dt * 2.2;
        p.vy += (dy / dist) * pull * dt * 2.2;
        const spd = Math.hypot(p.vx, p.vy);
        if (spd > 860) { p.vx = (p.vx / spd) * 860; p.vy = (p.vy / spd) * 860; }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
    }

    // Keep ripples, stone shards, sparks & floats smoothly alive during celebration
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      this.ripples[i].life -= dt;
      if (this.ripples[i].life <= 0) this.ripples.splice(i, 1);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) { this.particles.splice(i, 1); continue; }
      p.vy += 640 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
    }
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.life -= dt;
      if (sp.life <= 0) { this.sparks.splice(i, 1); continue; }
      sp.vx *= Math.max(0, 1 - 4.5 * dt);
      sp.vy *= Math.max(0, 1 - 4.5 * dt);
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
    }
    for (let i = this.floats.length - 1; i >= 0; i--) {
      const f = this.floats[i];
      f.life -= dt;
      f.y -= 36 * dt;
      if (f.life <= 0) this.floats.splice(i, 1);
    }

    if (this.clearFxTimer <= 0 && this.clearPending) {
      const pend = this.clearPending;
      this.clearPending = null;
      this.celebrationPearls = [];
      this.dramaZoom = 1.0;
      this.state = 'perk_draft';
      this.cb.onPerkDraft?.(pend.stage, pend.bonus, pend.picks, pend.stars, pend.titleKey);
      this._emitHud();
    }
  }

  _finishRun(victory) {
    this.state = 'ended';
    this.audio.setActive(false);
    if (this.mode === 'endless') this.save.recordStat('bestEndless', this.run.score, 'max');
    this.save.save();
    this.cb.onRunEnd?.({
      victory,
      mode: this.mode,
      stage: this.stage,
      score: this.run.score,
      bricksBroken: this.run.bricksBroken,
      maxCombo: this.run.maxCombo,
      pearlsEarned: this.run.pearlsEarned,
    });
  }

  _emitHud() {
    const lang = this.lang;
    const buffs = [];
    const defBy = (id) => POWERUP_DEFS.find((d) => d.id === id);
    if (this.paddle.wideTimer > 0) buffs.push({ label: lang === 'en' ? defBy('wide').en : defBy('wide').zh, sec: Math.ceil(this.paddle.wideTimer), color: '#3b82f6' });
    if (this.paddle.pierceTimer > 0) buffs.push({ label: lang === 'en' ? defBy('pierce').en : defBy('pierce').zh, sec: Math.ceil(this.paddle.pierceTimer), color: '#f59e0b' });
    if (this.paddle.laserTimer > 0) buffs.push({ label: lang === 'en' ? defBy('laser').en : defBy('laser').zh, sec: Math.ceil(this.paddle.laserTimer), color: '#f43f5e' });
    if (this.paddle.slowTimer > 0) buffs.push({ label: lang === 'en' ? defBy('slow').en : defBy('slow').zh, sec: Math.ceil(this.paddle.slowTimer), color: '#10b981' });
    if (this.paddle.zapTimer > 0) buffs.push({ label: tx(lang, 'buffZap'), sec: Math.ceil(this.paddle.zapTimer), color: '#ef4444' });
    if (this.floorShield > 0) buffs.push({ label: tx(lang, 'buffShield', this.floorShield), sec: null, color: '#8b5cf6' });

    const bossBricks = this.bricks.filter((b) => b.type === 'boss' && b.hp > 0);
    const bossHp = bossBricks.reduce((s, b) => s + b.hp, 0);

    const stageTitle = this.mode === 'endless'
      ? tx(lang, 'endlessLabel', this.stage)
      : tx(lang, 'stageLabel', this.stage, pickLang(lang, this.currentLayout, 'name'));

    this.cb.onHud?.({
      state: this.state,
      mode: this.mode,
      stage: this.stage,
      stageName: stageTitle,
      lives: this.lives,
      score: this.run.score,
      combo: this.run.combo,
      fever: this.feverActive,
      balls: this.balls.length,
      floorShield: this.floorShield,
      resonance: Math.floor(this.resonance),
      pearlsEarned: this.run.pearlsEarned,
      perks: this.run.activePerks,
      buffs,
      boss: bossHp > 0 ? { name: pickLang(lang, this.currentLayout, 'name'), hp: bossHp, maxHp: Math.max(bossHp, this.bossMaxHp) } : null,
      serving: this.balls.some((b) => b.stuck),
    });
  }

  // ==========================================================================
  // STUDIO-CRAFTED INLAID GEMSTONE BRICKS, MEDALLION CAPSULES & 12 SKINS!
  // ==========================================================================

  _getBrickStyle(br) {
    const t = this.theme;
    if (br.type === 'prism')  return t.special.prism;
    if (br.type === 'bomb')   return t.special.bomb;
    if (br.type === 'beam_h') return t.special.beam;
    if (br.type === 'beam_v') return t.special.beam;
    if (br.type === 'steel')  return t.special.steel;
    if (br.type === 'boss')   return t.special.boss;
    if (br.type === 'patrol') return t.special.patrol || t.brickTints[1];
    const idx = Math.min(t.brickTints.length - 1, Math.max(0, Math.ceil(br.hp / Math.max(1, 1 + (this.stage - 1) * 0.25)) - 1));
    return t.brickTints[idx];
  }

  // Shared vector emblem drawer for both Power-Up Capsules & Pickup Toast Banners!
  _drawPowerIcon(ctx, type, cx, cy, r, color = '#ffffff') {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (type === 'split') {
      // Three luminous mini spheres in triangle
      for (const [ox, oy] of [[0, -r * 0.45], [-r * 0.48, r * 0.38], [r * 0.48, r * 0.38]]) {
        ctx.beginPath();
        ctx.arc(cx + ox, cy + oy, r * 0.28, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (type === 'wide') {
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.72, cy); ctx.lineTo(cx + r * 0.72, cy);
      ctx.moveTo(cx - r * 0.35, cy - r * 0.42); ctx.lineTo(cx - r * 0.75, cy); ctx.lineTo(cx - r * 0.35, cy + r * 0.42);
      ctx.moveTo(cx + r * 0.35, cy - r * 0.42); ctx.lineTo(cx + r * 0.75, cy); ctx.lineTo(cx + r * 0.35, cy + r * 0.42);
      ctx.stroke();
    } else if (type === 'pierce') {
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.55, cy + r * 0.55); ctx.lineTo(cx + r * 0.6, cy - r * 0.6);
      ctx.moveTo(cx + r * 0.05, cy - r * 0.6); ctx.lineTo(cx + r * 0.6, cy - r * 0.6); ctx.lineTo(cx + r * 0.6, cy - r * 0.05);
      ctx.stroke();
    } else if (type === 'laser') {
      for (const ox of [-r * 0.32, r * 0.32]) {
        ctx.beginPath();
        ctx.moveTo(cx + ox, cy + r * 0.6); ctx.lineTo(cx + ox, cy - r * 0.6);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + ox, cy - r * 0.62, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (type === 'slow') {
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.68, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - r * 0.42);
      ctx.moveTo(cx, cy); ctx.lineTo(cx + r * 0.34, cy + r * 0.16);
      ctx.stroke();
    } else if (type === 'shield') {
      ctx.beginPath();
      ctx.arc(cx, cy + r * 0.35, r * 0.72, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.65, cy + r * 0.48); ctx.lineTo(cx + r * 0.65, cy + r * 0.48);
      ctx.stroke();
    } else {
      // Pulse star
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.62, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _render() {
    const ctx = this.ctx;
    const t = this.theme;
    const lang = this.lang;

    ctx.setTransform(this.canvas.width / BOARD_W, 0, 0, this.canvas.height / BOARD_H, 0, 0);
    ctx.save();
    if (this.dramaZoom > 1.001) {
      const px = Math.max(80, Math.min(BOARD_W - 80, this.dramaFocusX));
      const py = Math.max(70, Math.min(BOARD_H - 120, this.dramaFocusY));
      ctx.translate(px, py);
      ctx.scale(this.dramaZoom, this.dramaZoom);
      ctx.translate(-px, -py);
    }
    if (this.shakeTime > 0) {
      ctx.translate((Math.random() - 0.5) * this.shakeAmp, (Math.random() - 0.5) * this.shakeAmp);
    }

    // 1. Board Surface + Vignette
    ctx.fillStyle = t.boardBase;
    ctx.fillRect(0, 0, BOARD_W, BOARD_H);

    const vig = ctx.createRadialGradient(BOARD_W / 2, BOARD_H * 0.42, BOARD_W * 0.18, BOARD_W / 2, BOARD_H / 2, BOARD_H * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, t.boardVignette);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, BOARD_W, BOARD_H);

    // 2. Architectural Hairline Grid
    ctx.strokeStyle = t.boardGrid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let gx = 40; gx < BOARD_W; gx += 40) { ctx.moveTo(gx, 0); ctx.lineTo(gx, BOARD_H); }
    for (let gy = 40; gy < BOARD_H; gy += 40) { ctx.moveTo(0, gy); ctx.lineTo(BOARD_W, gy); }
    ctx.stroke();

    // 2b. FEVER TIME Radiant Chromatic Border Pulse (20x No-Drop Rally!)
    if (this.feverActive && (this.state === 'playing' || this.state === 'stage_clear_fx')) {
      const fPulse = 0.55 + Math.sin(this.clock * 8) * 0.25;
      const fHue = (this.clock * 110) % 360;
      ctx.save();
      ctx.strokeStyle = `hsla(${fHue}, 95%, 64%, ${fPulse * 0.65})`;
      ctx.shadowColor = `hsl(${fHue}, 95%, 60%)`;
      ctx.shadowBlur = 18;
      ctx.lineWidth = 4;
      ctx.strokeRect(3, 3, BOARD_W - 6, BOARD_H - 6);
      ctx.restore();
    }

    // 3. Shockwave Ripples
    for (const r of this.ripples) {
      const p = 1 - r.life / r.maxLife;
      const rad = 8 + p * r.maxR;
      ctx.save();
      ctx.globalAlpha = (1 - p) * 0.48;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = r.lineWidth * (1 - p * 0.55);
      ctx.beginPath();
      ctx.arc(r.x, r.y, rad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Floor Safety Barrier
    if (this.floorShield > 0) {
      ctx.save();
      const pulse = 0.62 + Math.sin(this.clock * 4) * 0.18;
      ctx.strokeStyle = t.accent;
      ctx.globalAlpha = pulse;
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(24, BOARD_H - 14);
      ctx.lineTo(BOARD_W - 24, BOARD_H - 14);
      ctx.stroke();
      ctx.restore();
    }

    // 5. Row/Col Laser Beams
    for (const bm of this.beams) {
      const a = bm.life / bm.maxLife;
      ctx.save();
      ctx.globalAlpha = a * 0.8;
      ctx.fillStyle = t.special.beam.light;
      if (bm.horizontal) ctx.fillRect(10, bm.pos - 9 * a, BOARD_W - 20, 18 * a);
      else ctx.fillRect(bm.pos - 9 * a, 12, 18 * a, BOARD_H - 24);
      ctx.restore();
    }

    // 5b. Recessed Horizontal Patrol Guide Rails behind moving bricks!
    const patrolRows = new Set(this.bricks.filter((b) => b.moveVx && b.hp > 0).map((b) => b.y + b.h / 2));
    if (patrolRows.size > 0) {
      ctx.save();
      ctx.strokeStyle = t.isDark ? 'rgba(148, 178, 224, 0.22)' : 'rgba(51, 65, 85, 0.18)';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      for (const py of patrolRows) {
        ctx.beginPath();
        ctx.moveTo(MARGIN_X + 6, py);
        ctx.lineTo(BOARD_W - MARGIN_X - 6, py);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 5c. Paired Spatial Portals (Spinning Vortex Rings!)
    for (const pt of this.portals) {
      // Subtle dotted link line during warp flash
      if (pt.flashA > 0.05 || pt.flashB > 0.05) {
        ctx.save();
        ctx.setLineDash([5, 6]);
        ctx.strokeStyle = pt.color;
        ctx.globalAlpha = Math.max(pt.flashA, pt.flashB) * 0.55;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(pt.ax, pt.ay);
        ctx.lineTo(pt.bx, pt.by);
        ctx.stroke();
        ctx.restore();
      }
      for (const [px, py, fl] of [[pt.ax, pt.ay, pt.flashA], [pt.bx, pt.by, pt.flashB]]) {
        ctx.save();
        ctx.translate(px, py);
        const rad = pt.r * (1 + fl * 0.22);
        const g = ctx.createRadialGradient(0, 0, 2, 0, 0, rad);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.45, pt.color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.globalAlpha = 0.55 + fl * 0.4;
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 0.95;
        ctx.rotate(this.clock * 3.4);
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 2.4;
        for (let a = 0; a < 3; a++) {
          ctx.beginPath();
          ctx.arc(0, 0, rad * 0.78, a * (Math.PI * 2 / 3), a * (Math.PI * 2 / 3) + 1.25);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // 5d. Kinetic Pinball Bumpers (Machined Glowing Ruby/Gold Posts!)
    for (const bm of this.bumpers) {
      ctx.save();
      const s = 1 + bm.pulse * 0.22;
      ctx.translate(bm.x, bm.y);
      ctx.scale(s, s);
      ctx.shadowColor = bm.pulse > 0.1 ? '#fde047' : 'rgba(245, 158, 11, 0.45)';
      ctx.shadowBlur = 12 + bm.pulse * 12;

      const bg = ctx.createRadialGradient(-4, -4, 2, 0, 0, bm.r);
      bg.addColorStop(0, '#fde047');
      bg.addColorStop(0.55, '#f59e0b');
      bg.addColorStop(1, '#78350f');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(0, 0, bm.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowColor = 'transparent';

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, bm.r - 3, 0, Math.PI * 2);
      ctx.stroke();

      // Inner dark machined cap + diamond stud
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(0, 0, bm.r * 0.46, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = bm.pulse > 0.1 ? '#ffffff' : '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(0, -5); ctx.lineTo(5, 0); ctx.lineTo(0, 5); ctx.lineTo(-5, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 6. CRAFTED INLAID FACETED STONE & CLOISONNÉ GEMSTONE RECTANGULAR BRICKS!
    for (const br of this.bricks) {
      if (br.hp <= 0 || br.appearProg <= 0.01) continue;
      this._renderBrick(ctx, br, t, lang);
    }

    // 6b. Last-Brick Dramatic Golden Target Aura (during Bullet-Time approach!)
    if (this.dramaTarget && this.dramaTarget.hp > 0 && this.dramaScale < 0.85) {
      const br = this.dramaTarget;
      const pulse = 0.7 + Math.sin(this.clock * 22) * 0.3;
      ctx.save();
      ctx.strokeStyle = `rgba(254, 240, 138, ${pulse})`;
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 18;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(br.x - 4, br.y - 4, br.w + 8, br.h + 8, 5);
      ctx.stroke();
      ctx.restore();
    }

    // 7. Chain-Lightning Arcs
    for (const a of this.arcs) {
      ctx.save();
      ctx.globalAlpha = a.life / a.maxLife;
      ctx.strokeStyle = t.ballPower;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(a.x1, a.y1);
      ctx.lineTo((a.x1 + a.x2) / 2 + (Math.random() - 0.5) * 14, (a.y1 + a.y2) / 2 + (Math.random() - 0.5) * 14);
      ctx.lineTo(a.x2, a.y2);
      ctx.stroke();
      ctx.restore();
    }

    // 8. Twin Rhythm Lasers
    for (const l of this.lasers) {
      ctx.save();
      ctx.fillStyle = t.accent;
      ctx.shadowColor = t.accent;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.roundRect(l.x - 2, l.y - 10, 4, 18, 2);
      ctx.fill();
      ctx.restore();
    }

    // 8b. Crimson Boss Void Orbs (Dodge OR Parry to Reflect!) & Golden Counter-Bolts!
    for (const orb of this.voidOrbs) {
      ctx.save();
      ctx.translate(orb.x, orb.y);
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 14;
      const g = ctx.createRadialGradient(-2, -2, 1, 0, 0, orb.r);
      g.addColorStop(0, '#fef08a');
      g.addColorStop(0.45, '#ef4444');
      g.addColorStop(1, '#7f1d1d');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, orb.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fca5a5';
      ctx.lineWidth = 1.6;
      ctx.rotate(orb.phase);
      ctx.beginPath();
      ctx.arc(0, 0, orb.r + 3.5, 0, Math.PI * 1.1);
      ctx.stroke();
      ctx.restore();
    }
    for (const cb of this.counterBolts) {
      ctx.save();
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 16;
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.roundRect(cb.x - 4, cb.y - 16, 8, 30, 4);
      ctx.fill();
      ctx.restore();
    }

    // 9. SCULPTED MEDALLION POWER-UP CAPSULES (Machined Metal Rim + Vector Icon + Sheen Sweep!)
    for (const cap of this.capsules) {
      this._renderCapsule(ctx, cap, lang);
    }

    // 10. Heavy Shattered Stone Chunks + White-Hot Impact Sparks
    for (const p of this.particles) {
      const a = Math.min(1, (p.life / p.maxLife) * 1.6);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      p.pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.lineCap = 'round';
    for (const sp of this.sparks) {
      const a = sp.life / sp.maxLife;
      const spd = Math.hypot(sp.vx, sp.vy) || 1;
      ctx.globalAlpha = a;
      ctx.strokeStyle = sp.color;
      ctx.lineWidth = 1.8 * a + 0.6;
      ctx.beginPath();
      ctx.moveTo(sp.x, sp.y);
      ctx.lineTo(sp.x - (sp.vx / spd) * sp.len, sp.y - (sp.vy / spd) * sp.len);
      ctx.stroke();
    }
    ctx.restore();

    // 11. EQUIPPED PADDLE STYLE (6 Distinct Custom Designs!)
    this._renderPaddle(ctx, t);

    // 12. EQUIPPED BALL STYLE (6 Distinct Custom Balls & Trails!)
    for (const b of this.balls) {
      this._renderBall(ctx, b, t);
    }

    // 13. Non-Overlapping Crisp Floating Damage Numbers
    for (const f of this.floats) {
      const a = Math.min(1, (f.life / f.maxLife) * 1.4);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = f.color;
      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = 4;
      ctx.font = `800 ${f.size}px -apple-system, "PingFang SC", "Segoe UI", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }

    // 14. SLEEK NON-OVERLAPPING STACKED PICKUP TOAST FEED!
    this._renderPickupBanners(ctx, t);

    // 15. Golden Celebration Pearl Fountain + Stage Clear Finale Banner!
    if (this.celebrationPearls.length > 0) {
      for (const p of this.celebrationPearls) {
        ctx.save();
        ctx.shadowColor = '#fbbf24';
        ctx.shadowBlur = 12;
        const pg = ctx.createRadialGradient(p.x - 1.5, p.y - 1.5, 0.8, p.x, p.y, p.r);
        pg.addColorStop(0, '#ffffff');
        pg.addColorStop(0.5, '#fde047');
        pg.addColorStop(1, '#d97706');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    if (this.state === 'stage_clear_fx' && this.clearBannerText) {
      const prog = 1 - Math.max(0, this.clearFxTimer) / 1.38;
      const alpha = prog < 0.16 ? prog / 0.16 : prog > 0.82 ? (1 - prog) / 0.18 : 1;
      const scale = prog < 0.2 ? 0.86 + (prog / 0.2) * 0.14 : 1;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.translate(BOARD_W / 2, BOARD_H * 0.42 - prog * 18);
      ctx.scale(scale, scale);

      const font = `900 22px ${UI_FONT}`;
      ctx.font = font;
      const bw = Math.min(BOARD_W - 44, ctx.measureText(this.clearBannerText).width + 52);
      ctx.fillStyle = 'rgba(12, 16, 28, 0.86)';
      ctx.shadowColor = 'rgba(251, 191, 36, 0.55)';
      ctx.shadowBlur = 24;
      ctx.beginPath();
      ctx.roundRect(-bw / 2, -26, bw, 52, 26);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.stroke();

      this._drawCrispLabel(ctx, this.clearBannerText, 0, 1, font, '#fef08a');
      ctx.restore();
    }

    ctx.restore();
  }

  // Crisp high-DPI contoured text helper (eliminates blurry shadowBlur halo on small CJK/digits)
  _drawCrispLabel(ctx, text, x, y, font, inkColor) {
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const isLightInk = !(typeof inkColor === 'string' && /^#[0-5]/.test(inkColor));
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;
    ctx.strokeStyle = isLightInk ? 'rgba(6, 10, 22, 0.74)' : 'rgba(255, 255, 255, 0.40)';
    ctx.lineWidth = isLightInk ? 2.5 : 1.6;
    ctx.strokeText(text, x, y);
    ctx.fillStyle = inkColor;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  // ---- CRAFTED INLAID FACETED GEMSTONE BRICK RENDERER ----
  _renderBrick(ctx, br, t, lang) {
    const st = this._getBrickStyle(br);
    const ease = 1 - Math.pow(1 - br.appearProg, 3);
    const tremX = br.tremor > 0 ? (Math.random() - 0.5) * 2.8 : 0;
    const tremY = br.tremor > 0 ? (Math.random() - 0.5) * 2.8 : 0;
    const stationary = ease > 0.999 && br.joltX === 0 && br.joltY === 0 && br.tremor === 0 && !br.moveVx;
    const rawCx = br.x + br.w / 2 + br.joltX + tremX;
    const rawCy = br.y + br.h / 2 + br.joltY + tremY;
    const rw = stationary ? Math.round(br.w) : br.w * ease;
    const rh = stationary ? Math.round(br.h) : br.h * ease;
    const rx = stationary ? Math.round(rawCx - rw / 2) : rawCx - rw / 2;
    const ry = stationary ? Math.round(rawCy - rh / 2) : rawCy - rh / 2;
    const cx = rx + rw / 2;
    const cy = ry + rh / 2;
    const cornerR = 2;
    const dmgRatio = 1 - br.hp / Math.max(1, br.maxHp);

    ctx.save();

    // Grounded architectural elevation shadow
    ctx.shadowColor = t.isDark ? 'rgba(0, 0, 0, 0.56)' : 'rgba(15, 23, 42, 0.24)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 3.5;

    // 1. Rich Diagonal Studio Gemstone Base Gradient (NOT a flat color!)
    const baseGrad = ctx.createLinearGradient(rx, ry, rx + rw, ry + rh);
    baseGrad.addColorStop(0, st.light);
    baseGrad.addColorStop(0.45, st.fill);
    baseGrad.addColorStop(1, st.dark);
    ctx.fillStyle = baseGrad;
    ctx.beginPath();
    ctx.roundRect(rx, ry, rw, rh, cornerR);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(rx, ry, rw, rh, cornerR);
    ctx.clip();

    // 2. Sculpted Mitered Outer Stone Bevel Facets
    const bev = 4.0;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.beginPath();
    ctx.moveTo(rx, ry); ctx.lineTo(rx + rw, ry);
    ctx.lineTo(rx + rw - bev, ry + bev); ctx.lineTo(rx + bev, ry + bev);
    ctx.closePath(); ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.beginPath();
    ctx.moveTo(rx, ry); ctx.lineTo(rx + bev, ry + bev);
    ctx.lineTo(rx + bev, ry + rh - bev); ctx.lineTo(rx, ry + rh);
    ctx.closePath(); ctx.fill();

    ctx.fillStyle = 'rgba(0, 0, 0, 0.40)';
    ctx.beginPath();
    ctx.moveTo(rx, ry + rh); ctx.lineTo(rx + bev, ry + rh - bev);
    ctx.lineTo(rx + rw - bev, ry + rh - bev); ctx.lineTo(rx + rw, ry + rh);
    ctx.closePath(); ctx.fill();

    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    ctx.beginPath();
    ctx.moveTo(rx + rw, ry); ctx.lineTo(rx + rw, ry + rh);
    ctx.lineTo(rx + rw - bev, ry + rh - bev); ctx.lineTo(rx + rw - bev, ry + bev);
    ctx.closePath(); ctx.fill();

    // 3. Recessed Carved Inner Inlay Tablet (Cloisonné / Faceted Gem precision!)
    const ix = rx + bev;
    const iy = ry + bev;
    const iw = rw - bev * 2;
    const ih = rh - bev * 2;
    const innerGrad = ctx.createLinearGradient(ix, iy, ix + iw, iy + ih);
    innerGrad.addColorStop(0, st.dark);
    innerGrad.addColorStop(0.24, st.fill);
    innerGrad.addColorStop(0.84, st.fill);
    innerGrad.addColorStop(1, st.light);
    ctx.fillStyle = innerGrad;
    ctx.fillRect(ix, iy, iw, ih);

    // Subtle specular diagonal stone polish highlight across inner inlay
    ctx.fillStyle = 'rgba(255, 255, 255, 0.095)';
    ctx.beginPath();
    ctx.moveTo(ix + iw * 0.08, iy);
    ctx.lineTo(ix + iw * 0.36, iy);
    ctx.lineTo(ix + iw * 0.16, iy + ih);
    ctx.lineTo(ix - iw * 0.12, iy + ih);
    ctx.closePath();
    ctx.fill();

    // Fine Retina carved mineral vein grain
    if (this.stonePattern) {
      ctx.save();
      ctx.translate((br.veinSeed || 0) * 9, (br.veinSeed || 0) * 5);
      ctx.fillStyle = this.stonePattern;
      ctx.fillRect(rx - 100, ry - 60, rw + 200, rh + 120);
      ctx.restore();
    }

    // Crisp recessed inner bezel hairline (dark top/left shadow, bright bottom/right catch)
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(ix, iy + ih); ctx.lineTo(ix, iy); ctx.lineTo(ix + iw, iy);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.30)';
    ctx.beginPath();
    ctx.moveTo(ix + iw, iy); ctx.lineTo(ix + iw, iy + ih); ctx.lineTo(ix, iy + ih);
    ctx.stroke();

    // 4. Bespoke Architectural Reliefs for Special Tiles!
    if (br.type === 'beam_h') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
      ctx.fillRect(rx, cy - 1.5, rw, 3);
      // Crisp vector left/right chevrons framing the label
      ctx.strokeStyle = st.ink;
      ctx.lineWidth = 1.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(ix + 5.5, cy - 3.5); ctx.lineTo(ix + 2.2, cy); ctx.lineTo(ix + 5.5, cy + 3.5);
      ctx.moveTo(ix + iw - 5.5, cy - 3.5); ctx.lineTo(ix + iw - 2.2, cy); ctx.lineTo(ix + iw - 5.5, cy + 3.5);
      ctx.stroke();
    } else if (br.type === 'beam_v') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
      ctx.fillRect(cx - 1.5, ry, 3, rh);
      ctx.strokeStyle = st.ink;
      ctx.lineWidth = 1.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 3.5, iy + 4.5); ctx.lineTo(cx, iy + 1.5); ctx.lineTo(cx + 3.5, iy + 4.5);
      ctx.moveTo(cx - 3.5, iy + ih - 4.5); ctx.lineTo(cx, iy + ih - 1.5); ctx.lineTo(cx + 3.5, iy + ih - 4.5);
      ctx.stroke();
    } else if (br.type === 'bomb') {
      const pulse = 0.34 + Math.sin(this.clock * 6) * 0.16;
      ctx.strokeStyle = `rgba(254, 240, 138, ${pulse})`;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(ix + 1.2, iy + 1.2, iw - 2.4, ih - 2.4);
    } else if (br.type === 'boss') {
      const charging = this.bossChargeTimer > 0;
      const pulse = charging ? 0.92 : (0.42 + Math.sin(this.clock * 5) * 0.22);
      ctx.strokeStyle = charging ? `rgba(255, 110, 110, ${pulse})` : `rgba(253, 224, 71, ${pulse})`;
      ctx.lineWidth = charging ? 2.8 : 1.9;
      ctx.strokeRect(ix + 1, iy + 1, iw - 2, ih - 2);
    } else if (br.type === 'prism') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(ix + 1.5, iy + 1.5, iw - 3, ih - 3);
    } else if (br.type === 'patrol') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
      ctx.lineWidth = 1.1;
      ctx.strokeRect(ix + 1.2, iy + 1.2, iw - 2.4, ih - 2.4);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.fillRect(ix + 2, cy - 1.2, 4.5, 2.4);
      ctx.fillRect(ix + iw - 6.5, cy - 1.2, 4.5, 2.4);
    }

    // 5. Sharp Ceramic/Stone Spider-Web Fractures + Chipped Corner
    if (br.cracks && br.cracks.length > 0) {
      if (dmgRatio >= 0.5) {
        const cornerPts = [
          [[rx, ry], [rx + 10, ry], [rx, ry + 8]],
          [[rx + rw, ry], [rx + rw - 10, ry], [rx + rw, ry + 8]],
          [[rx, ry + rh], [rx + 10, ry + rh], [rx, ry + rh - 8]],
          [[rx + rw, ry + rh], [rx + rw - 10, ry + rh], [rx + rw, ry + rh - 8]],
        ][br.chippedCorner % 4];
        ctx.fillStyle = t.boardBase;
        ctx.beginPath();
        ctx.moveTo(cornerPts[0][0], cornerPts[0][1]);
        ctx.lineTo(cornerPts[1][0], cornerPts[1][1]);
        ctx.lineTo(cornerPts[2][0], cornerPts[2][1]);
        ctx.closePath();
        ctx.fill();
      }
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const tree of br.cracks) {
        ctx.strokeStyle = 'rgba(8, 10, 16, 0.82)';
        for (const seg of tree) {
          ctx.lineWidth = seg.main ? 1.55 : 0.9;
          ctx.beginPath();
          ctx.moveTo(cx + seg.x1 * rw, cy + seg.y1 * rh);
          ctx.lineTo(cx + seg.x2 * rw, cy + seg.y2 * rh);
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)';
        for (const seg of tree) {
          ctx.lineWidth = seg.main ? 0.8 : 0.5;
          ctx.beginPath();
          ctx.moveTo(cx + seg.x1 * rw + 0.8, cy + seg.y1 * rh + 0.8);
          ctx.lineTo(cx + seg.x2 * rw + 0.8, cy + seg.y2 * rh + 0.8);
          ctx.stroke();
        }
      }
    }

    if (br.flash > 0.01) {
      ctx.fillStyle = `rgba(255, 255, 255, ${br.flash * 0.74})`;
      ctx.fillRect(rx, ry, rw, rh);
    }
    ctx.restore();

    // Crisp outer hairline frame + razor upper specular edge + corner glint
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.roundRect(rx + 0.45, ry + 0.45, rw - 0.9, rh - 0.9, cornerR);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(rx + 2, ry + 0.8);
    ctx.lineTo(rx + rw - 2, ry + 0.8);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.fillRect(rx + 1.2, ry + 1.2, 3.2, 1.3);
    ctx.fillRect(rx + 1.2, ry + 1.2, 1.3, 3.2);

    // Razor-sharp contoured typography (zero blur!)
    if (br.type === 'prism') {
      this._drawCrispLabel(ctx, tx(lang, 'brickPrism'), cx, cy + 0.5, `800 12px ${UI_FONT}`, st.ink);
    } else if (br.type === 'bomb') {
      this._drawCrispLabel(ctx, tx(lang, 'brickBomb'), cx, cy + 0.5, `800 11.5px ${UI_FONT}`, st.ink);
    } else if (br.type === 'beam_h') {
      this._drawCrispLabel(ctx, tx(lang, 'brickBeamH'), cx, cy + 0.5, `800 11.5px ${UI_FONT}`, st.ink);
    } else if (br.type === 'beam_v') {
      this._drawCrispLabel(ctx, tx(lang, 'brickBeamV'), cx, cy + 0.5, `800 11px ${UI_FONT}`, st.ink);
    } else if (br.type === 'steel') {
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        ctx.beginPath();
        ctx.arc(cx + dx * (rw * 0.36), cy + dy * (rh * 0.28), 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      this._drawCrispLabel(ctx, String(br.hp), cx, cy + 0.5, `800 12.5px ${UI_FONT}`, st.ink);
    } else if (br.type === 'boss') {
      this._drawCrispLabel(ctx, tx(lang, 'brickBoss', br.hp), cx, cy + 0.5, `800 11.5px ${UI_FONT}`, st.ink);
    } else if (br.maxHp > 1 || br.hp > 1) {
      this._drawCrispLabel(ctx, String(br.hp), cx, cy + 0.5, `800 13.5px ${UI_FONT}`, st.ink);
    }

    ctx.restore();
  }

  // ---- SCULPTED MEDALLION POWER-UP CAPSULE RENDERER ----
  _renderCapsule(ctx, cap, lang) {
    const pw = 92;
    const ph = 28;
    const r = ph / 2;
    const x = cap.x;
    const y = cap.y;
    const label = lang === 'en' ? cap.def.en : cap.def.zh;

    ctx.save();
    ctx.translate(x, y);

    // Subtle colored energy aura behind capsule
    ctx.shadowColor = cap.def.color;
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-pw / 2, -ph / 2, pw, ph, r);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    // Clip interior for brushed dark metallic gradient + live sheen sweep
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-pw / 2, -ph / 2, pw, ph, r);
    ctx.clip();

    const bg = ctx.createLinearGradient(-pw / 2, -ph / 2, pw / 2, ph / 2);
    bg.addColorStop(0, '#1e293b');
    bg.addColorStop(0.55, '#0f172a');
    bg.addColorStop(1, cap.def.dark);
    ctx.fillStyle = bg;
    ctx.fillRect(-pw / 2, -ph / 2, pw, ph);

    // Animated diagonal metallic light glint sweeping cleanly across pill!
    const sweep = ((this.clock * 1.1 + cap.pulse) % 2.4) - 0.5;
    if (sweep >= 0 && sweep <= 1.2) {
      const sx = -pw / 2 + sweep * (pw + 26) - 18;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.beginPath();
      ctx.moveTo(sx, -ph / 2); ctx.lineTo(sx + 14, -ph / 2);
      ctx.lineTo(sx + 4, ph / 2); ctx.lineTo(sx - 10, ph / 2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Crisp colored glowing metallic bezel rim
    ctx.strokeStyle = cap.def.light;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-pw / 2 + 0.75, -ph / 2 + 0.75, pw - 1.5, ph - 1.5, r - 0.5);
    ctx.stroke();

    // Left circular glowing emblem medallion!
    const medX = -pw / 2 + r;
    ctx.fillStyle = cap.def.color;
    ctx.beginPath();
    ctx.arc(medX, 0, r - 3.2, 0, Math.PI * 2);
    ctx.fill();
    this._drawPowerIcon(ctx, cap.def.id, medX, 0, r - 6, '#ffffff');

    // Crisp clean label in the right compartment
    ctx.fillStyle = '#f8fafc';
    ctx.font = `800 11px ${UI_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 12, 0.5);

    ctx.restore();
  }

  // ---- SLEEK NON-OVERLAPPING STACKED PICKUP TOAST FEED ----
  _renderPickupBanners(ctx, t) {
    for (const bn of this.pickupBanners) {
      const fadeIn = Math.min(1, bn.age / 0.14);
      const fadeOut = Math.min(1, bn.life / 0.35);
      const alpha = fadeIn * fadeOut;
      const slideX = (1 - fadeIn) * 14;
      const text = bn.subtitle ? `${bn.title} · ${bn.subtitle}` : bn.title;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `700 12px ${UI_FONT}`;
      const tw = ctx.measureText(text).width;
      const pw = tw + 46;
      const ph = 27;
      const cx = BOARD_W / 2 + slideX;
      const cy = bn.y;

      ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 3;

      ctx.fillStyle = t.isDark ? 'rgba(15, 23, 42, 0.90)' : 'rgba(15, 23, 42, 0.88)';
      ctx.beginPath();
      ctx.roundRect(cx - pw / 2, cy - ph / 2, pw, ph, 13.5);
      ctx.fill();
      ctx.shadowColor = 'transparent';

      ctx.strokeStyle = bn.color;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Glowing emblem dot on left
      const iconX = cx - pw / 2 + 14;
      ctx.fillStyle = bn.color;
      ctx.beginPath();
      ctx.arc(iconX, cy, 8.5, 0, Math.PI * 2);
      ctx.fill();
      this._drawPowerIcon(ctx, bn.iconType, iconX, cy, 5.5, '#ffffff');

      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, iconX + 14, cy + 0.5);
      ctx.restore();
    }
  }

  // ---- 7 SCULPTED 3D METALLIC & CRYSTAL PADDLE MODELS ----
  _renderPaddle(ctx, t) {
    const style = this.save.data.paddleStyle || 'alloy';
    const pw = this.paddle.width;
    const ph = PADDLE_H;
    const cx = this.paddle.x;
    const cy = PADDLE_Y + this.paddle.recoilY;
    const halfW = pw / 2;
    const halfH = ph / 2;
    const capW = Math.min(20, Math.max(15, pw * 0.15));
    const isParry = this.paddle.parryTimer > 0;
    const speedRatio = Math.min(1, Math.abs(this.paddle.vx) / 720);
    const tilt = Math.max(-0.042, Math.min(0.042, this.paddle.vx * 0.000075));

    const hue = (this.clock * 70) % 360;
    const palettes = {
      alloy:        { rim: '#e2e8f0', hi: '#94a3b8', mid: '#334155', lo: '#0f172a', capHi: '#38bdf8', capMid: '#0284c7', capLo: '#0c4a6e', core: '#7dd3fc', coreHi: '#ffffff', trim: '#bae6fd' },
      gilded:       { rim: '#fef08a', hi: '#44403c', mid: '#1c1917', lo: '#09090b', capHi: '#fde047', capMid: '#d97706', capLo: '#78350f', core: '#fbbf24', coreHi: '#fef9c3', trim: '#f59e0b' },
      crimson:      { rim: '#fda4af', hi: '#475569', mid: '#1e293b', lo: '#090d16', capHi: '#fb7185', capMid: '#e11d48', capLo: '#881337', core: '#f43f5e', coreHi: '#ffe4e6', trim: '#fb7185' },
      jade:         { rim: '#a7f3d0', hi: '#10b981', mid: '#047857', lo: '#022c22', capHi: '#fde047', capMid: '#d97706', capLo: '#78350f', core: '#34d399', coreHi: '#ecfdf5', trim: '#fbbf24' },
      orbital:      { rim: '#cffafe', hi: '#475569', mid: '#1e293b', lo: '#090d16', capHi: '#67e8f9', capMid: '#06b6d4', capLo: '#164e63', core: '#22d3ee', coreHi: '#ecfeff', trim: '#38bdf8' },
      aurora_aegis: { rim: '#f8fafc', hi: `hsl(${hue}, 62%, 48%)`, mid: `hsl(${(hue + 28) % 360}, 52%, 22%)`, lo: '#0b1020', capHi: `hsl(${(hue + 65) % 360}, 95%, 72%)`, capMid: `hsl(${(hue + 95) % 360}, 85%, 48%)`, capLo: `hsl(${(hue + 110) % 360}, 80%, 24%)`, core: `hsl(${(hue + 145) % 360}, 95%, 68%)`, coreHi: '#ffffff', trim: `hsl(${(hue + 40) % 360}, 95%, 78%)` },
      sovereign:    { rim: '#fef08a', hi: '#4338ca', mid: '#1e1b4b', lo: '#0f0c29', capHi: '#fde047', capMid: '#eab308', capLo: '#854d0e', core: '#38bdf8', coreHi: '#fef9c3', trim: '#fbbf24' },
    };
    const pal = palettes[style] || palettes.alloy;
    const activeCore = isParry || this.resonance >= 100 ? '#fde047' : pal.core;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);

    // 1. Twin Hover-Thruster Plasma Downwash Jets (reactive to speed & rhythm!)
    const jetPulse = 0.85 + Math.sin(this.clock * 18) * 0.15;
    const jetH = (11 + speedRatio * 7) * jetPulse;
    const jetOffsets = [-halfW * 0.58, halfW * 0.58];
    for (const jx of jetOffsets) {
      ctx.save();
      ctx.globalAlpha = isParry ? 0.72 : 0.44;
      const jg = ctx.createRadialGradient(jx, halfH + 2, 1, jx, halfH + 3, 18 + speedRatio * 6);
      jg.addColorStop(0, isParry ? '#fef08a' : pal.capHi);
      jg.addColorStop(0.55, isParry ? '#f59e0b' : pal.capMid);
      jg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = jg;
      ctx.beginPath();
      ctx.ellipse(jx, halfH + 3, 18, jetH * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Grounded soft ambient floor shadow beneath paddle
    const ambShadow = ctx.createRadialGradient(0, halfH + 9, 4, 0, halfH + 9, halfW * 0.95);
    ambShadow.addColorStop(0, t.isDark ? 'rgba(0, 0, 0, 0.55)' : 'rgba(15, 23, 42, 0.24)');
    ambShadow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = ambShadow;
    ctx.fillRect(-halfW - 14, halfH + 1, pw + 28, 16);

    // 2. Sculpted Twin Micro-Laser Cannons (mounted behind upper shoulders when active)
    if (this.paddle.laserTimer > 0 || this.run.laserLevel > 0) {
      for (const dir of [-1, 1]) {
        const lx = dir * (halfW - capW - 4);
        ctx.save();
        const cg = ctx.createLinearGradient(lx - 4, -halfH - 8, lx + 4, -halfH + 1);
        cg.addColorStop(0, '#f8fafc');
        cg.addColorStop(0.5, '#64748b');
        cg.addColorStop(1, '#1e293b');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.roundRect(lx - 3.6, -halfH - 7, 7.2, 9, 2);
        ctx.fill();
        ctx.fillStyle = '#fb7185';
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur = 7;
        ctx.beginPath();
        ctx.arc(lx, -halfH - 6.5, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 3. Sovereign Floating Golden Crescent Wing-Fins (30-Star Exclusive Detail!)
    if (style === 'sovereign') {
      const floatY = Math.sin(this.clock * 4.5) * 1.6;
      for (const dir of [-1, 1]) {
        ctx.save();
        ctx.translate(dir * (halfW + 6), floatY);
        const fg = ctx.createLinearGradient(0, -halfH, 0, halfH);
        fg.addColorStop(0, '#fef08a');
        fg.addColorStop(0.5, '#f59e0b');
        fg.addColorStop(1, '#92400e');
        ctx.fillStyle = fg;
        ctx.shadowColor = 'rgba(251, 191, 36, 0.55)';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(dir * -2, -halfH + 1);
        ctx.lineTo(dir * 6, -halfH - 2.5);
        ctx.lineTo(dir * 9, 0);
        ctx.lineTo(dir * 5, halfH + 1);
        ctx.lineTo(dir * -2, halfH - 2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    // 4. Main Sculpted 3D Chassis Rendering
    if (style === 'orbital') {
      // Split-wing 3D levitating thruster pods linked by twin oscillating plasma helix beams!
      const podW = Math.max(26, pw * 0.27);
      const spanHalf = halfW - podW + 4;

      // Glowing magnetic plasma bridge
      ctx.save();
      ctx.shadowColor = activeCore;
      ctx.shadowBlur = 14;
      const beamG = ctx.createLinearGradient(0, -4, 0, 4);
      beamG.addColorStop(0, activeCore);
      beamG.addColorStop(0.5, '#ffffff');
      beamG.addColorStop(1, activeCore);
      ctx.fillStyle = beamG;
      ctx.beginPath();
      ctx.roundRect(-spanHalf, -3.2, spanHalf * 2, 6.4, 3.2);
      ctx.fill();

      // Animated plasma wave arc
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      const steps = 16;
      for (let i = 0; i <= steps; i++) {
        const frac = i / steps;
        const bx = -spanHalf + frac * spanHalf * 2;
        const by = Math.sin(frac * Math.PI * 3 + this.clock * 14) * 3.6;
        if (i === 0) ctx.moveTo(bx, by);
        else ctx.lineTo(bx, by);
      }
      ctx.stroke();

      // Magnetic containment rings
      ctx.strokeStyle = pal.capHi;
      ctx.lineWidth = 1.3;
      for (const rxPos of [-spanHalf * 0.45, 0, spanHalf * 0.45]) {
        ctx.beginPath();
        ctx.ellipse(rxPos, 0, 3.2, 6.8, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // Sculpted 3D Left & Right Thruster Pods
      for (const dir of [-1, 1]) {
        const px0 = dir < 0 ? -halfW : halfW - podW;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.48)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 4;
        const pg = ctx.createLinearGradient(0, -halfH, 0, halfH);
        pg.addColorStop(0, pal.rim);
        pg.addColorStop(0.18, pal.hi);
        pg.addColorStop(0.58, pal.mid);
        pg.addColorStop(1, pal.lo);
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.roundRect(px0, -halfH, podW, ph, 6);
        ctx.fill();
        ctx.shadowColor = 'transparent';

        // Inner emitter collar
        const collarX = dir < 0 ? px0 + podW - 6 : px0 + 1;
        ctx.fillStyle = pal.capHi;
        ctx.beginPath();
        ctx.roundRect(collarX, -halfH + 3, 5, ph - 6, 2);
        ctx.fill();

        // Top metallic specular edge
        ctx.strokeStyle = 'rgba(255,255,255,0.65)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(px0 + 5, -halfH + 1);
        ctx.lineTo(px0 + podW - 5, -halfH + 1);
        ctx.stroke();
        ctx.restore();
      }
    } else {
      // Sculpted 3D Aerodynamic Double-Bevel Silhouette
      const buildHullPath = () => {
        ctx.beginPath();
        if (style === 'crimson') {
          // Aggressive swept fighter-blade contour
          ctx.moveTo(-halfW + 10, -halfH);
          ctx.lineTo(halfW - 10, -halfH);
          ctx.lineTo(halfW, -halfH + 5);
          ctx.lineTo(halfW - 2, halfH - 4);
          ctx.lineTo(halfW - 14, halfH);
          ctx.lineTo(-halfW + 14, halfH);
          ctx.lineTo(-halfW + 2, halfH - 4);
          ctx.lineTo(-halfW, -halfH + 5);
        } else {
          // Precision machined aerodynamic capsule-chamfer hull
          ctx.moveTo(-halfW + 9, -halfH);
          ctx.lineTo(halfW - 9, -halfH);
          ctx.quadraticCurveTo(halfW, -halfH, halfW, -1);
          ctx.lineTo(halfW - 1.5, halfH - 5);
          ctx.quadraticCurveTo(halfW - 3, halfH, halfW - 11, halfH);
          ctx.lineTo(-halfW + 11, halfH);
          ctx.quadraticCurveTo(-halfW + 3, halfH, -halfW + 1.5, halfH - 5);
          ctx.lineTo(-halfW, -1);
          ctx.quadraticCurveTo(-halfW, -halfH, -halfW + 9, -halfH);
        }
        ctx.closePath();
      };

      // Outer elevated shadow + base metallic chassis
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.50)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 5;
      const bodyGrad = ctx.createLinearGradient(0, -halfH, 0, halfH);
      bodyGrad.addColorStop(0, pal.rim);
      bodyGrad.addColorStop(0.14, pal.hi);
      bodyGrad.addColorStop(0.50, pal.mid);
      bodyGrad.addColorStop(0.84, pal.lo);
      bodyGrad.addColorStop(1, pal.mid);
      ctx.fillStyle = bodyGrad;
      buildHullPath();
      ctx.fill();
      ctx.shadowColor = 'transparent';

      // Clip inside hull for crisp 3D facets, brushed sheen & cylindrical end-caps
      buildHullPath();
      ctx.clip();

      // Upper 3D angled bevel plane (catches bright overhead studio light!)
      const topBevelG = ctx.createLinearGradient(0, -halfH, 0, -halfH + 5.5);
      topBevelG.addColorStop(0, 'rgba(255, 255, 255, 0.44)');
      topBevelG.addColorStop(1, 'rgba(255, 255, 255, 0.04)');
      ctx.fillStyle = topBevelG;
      ctx.fillRect(-halfW, -halfH, pw, 5.5);

      // Lower 3D underside chamfer shadow + subtle bounce rim light
      const botBevelG = ctx.createLinearGradient(0, halfH - 5, 0, halfH);
      botBevelG.addColorStop(0, 'rgba(0, 0, 0, 0.42)');
      botBevelG.addColorStop(0.82, 'rgba(0, 0, 0, 0.54)');
      botBevelG.addColorStop(1, 'rgba(0, 0, 0, 0.35)');
      ctx.fillStyle = botBevelG;
      ctx.fillRect(-halfW, halfH - 5, pw, 5);
      ctx.save();
      ctx.globalAlpha = 0.36;
      ctx.fillStyle = pal.capHi;
      ctx.fillRect(-halfW + 10, halfH - 1.2, pw - 20, 1.2);
      ctx.restore();

      // Sculpted 3D Cylindrical Metallic End-Caps (Left & Right Nacelles)
      const capGrad = ctx.createLinearGradient(0, -halfH, 0, halfH);
      capGrad.addColorStop(0, isParry ? '#fef9c3' : pal.capHi);
      capGrad.addColorStop(0.32, isParry ? '#fbbf24' : pal.capMid);
      capGrad.addColorStop(0.78, isParry ? '#b45309' : pal.capLo);
      capGrad.addColorStop(1, isParry ? '#fde047' : pal.capMid);
      ctx.fillStyle = capGrad;

      // Left sculpted nacelle
      ctx.beginPath();
      ctx.moveTo(-halfW, -halfH);
      ctx.lineTo(-halfW + capW + 2, -halfH);
      ctx.lineTo(-halfW + capW - 3, halfH);
      ctx.lineTo(-halfW, halfH);
      ctx.closePath();
      ctx.fill();

      // Right sculpted nacelle
      ctx.beginPath();
      ctx.moveTo(halfW - capW - 2, -halfH);
      ctx.lineTo(halfW, -halfH);
      ctx.lineTo(halfW, halfH);
      ctx.lineTo(halfW - capW + 3, halfH);
      ctx.closePath();
      ctx.fill();

      // Recessed dark seam groove + glowing LED accent ring between caps and hull
      for (const dir of [-1, 1]) {
        const sxTop = dir * (halfW - capW - 2);
        const sxBot = dir * (halfW - capW + 3);
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.65)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(sxTop, -halfH);
        ctx.lineTo(sxBot, halfH);
        ctx.stroke();

        ctx.strokeStyle = isParry ? '#fef08a' : pal.trim;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(sxTop - dir * 1.6, -halfH + 2);
        ctx.lineTo(sxBot - dir * 1.6, halfH - 2);
        ctx.stroke();

        // Micro-machined metallic vents on each end-cap
        ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
        for (const vy of [-3.5, 1.5]) {
          ctx.beginPath();
          ctx.roundRect(dir < 0 ? -halfW + 4.5 : halfW - 10.5, vy, 6, 2, 1);
          ctx.fill();
        }
      }

      // Gilded / Jade / Sovereign bespoke gold filigree rail lines
      if (style === 'gilded' || style === 'jade' || style === 'sovereign') {
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.52)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-halfW + capW + 4, -halfH + 3.2);
        ctx.lineTo(halfW - capW - 4, -halfH + 3.2);
        ctx.moveTo(-halfW + capW + 2, halfH - 3.2);
        ctx.lineTo(halfW - capW - 2, halfH - 3.2);
        ctx.stroke();
      }

      // Crimson Blade glowing plasma cutting edge along top shoulder
      if (style === 'crimson') {
        ctx.strokeStyle = '#fb7185';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-halfW + 10, -halfH + 1.2);
        ctx.lineTo(halfW - 10, -halfH + 1.2);
        ctx.stroke();
      }

      // 5. Recessed Sapphire-Glass Harmonic Crystal Window (Center Energy Instrument!)
      const slotW = Math.max(26, pw - capW * 2 - 16);
      const slotH = 8.4;
      const sx = -slotW / 2;
      const sy = -slotH / 2 + 0.5;

      // Dark recessed chamber
      ctx.fillStyle = '#060a14';
      ctx.beginPath();
      ctx.roundRect(sx, sy, slotW, slotH, slotH / 2);
      ctx.fill();

      // Luminous segmented crystal bar inside chamber (scales with resonance!)
      const resRatio = Math.max(0.14, Math.min(1, this.resonance / 100));
      const fillW = (slotW - 4) * resRatio;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(sx + 2, sy + 1.8, slotW - 4, slotH - 3.6, 2.4);
      ctx.clip();

      const coreG = ctx.createLinearGradient(0, sy, 0, sy + slotH);
      coreG.addColorStop(0, pal.coreHi);
      coreG.addColorStop(0.5, activeCore);
      coreG.addColorStop(1, pal.capMid);
      ctx.fillStyle = coreG;
      ctx.shadowColor = activeCore;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.roundRect(-fillW / 2, sy + 1.8, fillW, slotH - 3.6, 2.2);
      ctx.fill();
      ctx.shadowColor = 'transparent';

      // Subtle animated harmonic wave sweep gliding across crystal bar
      const sweepX = ((this.clock * 46) % (slotW + 30)) - (slotW / 2 + 15);
      const swG = ctx.createLinearGradient(sweepX - 10, 0, sweepX + 10, 0);
      swG.addColorStop(0, 'rgba(255,255,255,0)');
      swG.addColorStop(0.5, 'rgba(255,255,255,0.65)');
      swG.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = swG;
      ctx.fillRect(sweepX - 10, sy, 20, slotH);

      // Precision crystal segment tick dividers
      ctx.fillStyle = 'rgba(6, 10, 20, 0.36)';
      const segs = 6;
      for (let i = 1; i < segs; i++) {
        const txPos = sx + (slotW / segs) * i;
        ctx.fillRect(txPos - 0.5, sy, 1, slotH);
      }
      ctx.restore();

      // Curved sapphire-glass cover reflection over the crystal window
      ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
      ctx.beginPath();
      ctx.roundRect(sx + 3, sy + 0.8, slotW - 6, 2.4, 1.2);
      ctx.fill();

      // Beveled metallic rim framing the window
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.roundRect(sx, sy, slotW, slotH, slotH / 2);
      ctx.stroke();

      // Impact kinetic flash across entire chassis on ball bounce
      if (this.paddle.impactFlash > 0.02) {
        ctx.fillStyle = `rgba(255, 255, 255, ${this.paddle.impactFlash * 0.42})`;
        ctx.fillRect(-halfW, -halfH, pw, ph);
      }
      ctx.restore();

      // Crisp outer machined edge outline + studio top specular ridge
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.52)';
      ctx.lineWidth = 1;
      buildHullPath();
      ctx.stroke();

      ctx.strokeStyle = this.paddle.impactFlash > 0.1 ? '#ffffff' : 'rgba(255, 255, 255, 0.62)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-halfW + 10, -halfH + 0.7);
      ctx.lineTo(halfW - 10, -halfH + 0.7);
      ctx.stroke();
    }

    // 6. Sculpted 3D Center Sweet-Spot Diamond Crest (precision aiming indicator!)
    ctx.save();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(0, -halfH - 2.2);
    ctx.lineTo(6.2, -halfH + 2.8);
    ctx.lineTo(0, -halfH + 6.4);
    ctx.lineTo(-6.2, -halfH + 2.8);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = isParry ? '#fef08a' : '#ffffff';
    ctx.shadowColor = activeCore;
    ctx.shadowBlur = 7;
    ctx.beginPath();
    ctx.moveTo(0, -halfH - 1);
    ctx.lineTo(4.2, -halfH + 2.5);
    ctx.lineTo(0, -halfH + 5);
    ctx.lineTo(-4.2, -halfH + 2.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 7. Perfect Parry Energy Deflector Arc Shield!
    if (isParry) {
      ctx.save();
      ctx.strokeStyle = '#fde047';
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 16;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-halfW - 5, -halfH + 4);
      ctx.quadraticCurveTo(0, -halfH - 13, halfW + 5, -halfH + 4);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-halfW + 4, -halfH + 1);
      ctx.quadraticCurveTo(0, -halfH - 10, halfW - 4, -halfH + 1);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  // ---- 6 DISTINCT UNLOCKABLE BALL STYLES! ----
  _renderBall(ctx, b, t) {
    const style = this.save.data.ballStyle || 'starlight';
    const isPower = b.powerTimer > 0 || this.paddle.pierceTimer > 0;
    const hue = (this.clock * 140) % 360;

    let trailColor = isPower ? t.ballPower : t.ballRim;
    let midColor = isPower ? '#fef08a' : '#e0f2fe';
    let rimColor = isPower ? t.ballPower : t.ballRim;

    if (!isPower) {
      if (this.feverActive && this.state === 'playing') {
        trailColor = '#fbbf24';
        midColor = '#fef08a';
        rimColor = '#f43f5e';
      } else if (style === 'molten')     { trailColor = '#f97316'; midColor = '#fde047'; rimColor = '#dc2626'; }
      else if (style === 'aurora') { trailColor = `hsl(${hue}, 90%, 62%)`; midColor = `hsl(${(hue + 50) % 360}, 95%, 82%)`; rimColor = `hsl(${(hue + 110) % 360}, 88%, 58%)`; }
      else if (style === 'solar_ring') { trailColor = '#fbbf24'; midColor = '#fef9c3'; rimColor = '#d97706'; }
      else if (style === 'quantum') { trailColor = '#06b6d4'; midColor = '#cffafe'; rimColor = '#4f46e5'; }
      else if (style === 'nebula') { trailColor = '#c084fc'; midColor = '#f5d0fe'; rimColor = '#7e22ce'; }
      else if (style === 'celestial') { trailColor = '#38bdf8'; midColor = '#fef08a'; rimColor = '#fbbf24'; }
    }

    // Continuous tapered trail
    if (b.trail.length > 1) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 1; i < b.trail.length; i++) {
        const p0 = b.trail[i - 1];
        const p1 = b.trail[i];
        const frac = i / b.trail.length;
        ctx.strokeStyle = style === 'aurora' && !isPower ? `hsl(${(hue + i * 18) % 360}, 90%, 62%)` : trailColor;
        ctx.globalAlpha = frac * frac * (isPower ? 0.56 : 0.38);
        ctx.lineWidth = Math.max(1.2, b.r * 1.45 * frac);
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (b.stuck && this.state === 'playing') {
      ctx.save();
      ctx.setLineDash([4, 7]);
      ctx.strokeStyle = t.accent;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(b.x, b.y);
      ctx.lineTo(b.x, b.y - 82);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.shadowColor = rimColor;
    ctx.shadowBlur = isPower ? 16 : 11;

    // Spinning gyroscopic halo ring(s) for Solar Ring & Celestial Crown styles!
    if (style === 'solar_ring' || style === 'celestial') {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(this.clock * 6);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, b.r * 1.55, b.r * 0.58, 0, 0, Math.PI * 2);
      ctx.stroke();
      if (style === 'celestial') {
        ctx.rotate(Math.PI / 2);
        ctx.strokeStyle = '#38bdf8';
        ctx.beginPath();
        ctx.ellipse(0, 0, b.r * 1.6, b.r * 0.55, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    const bgBall = ctx.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.3, 0.8, b.x, b.y, b.r);
    bgBall.addColorStop(0, '#ffffff');
    bgBall.addColorStop(0.62, midColor);
    bgBall.addColorStop(1, rimColor);
    ctx.fillStyle = bgBall;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
