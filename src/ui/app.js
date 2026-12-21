import {
  ACHIEVEMENTS,
  BALL_STYLES,
  CHAPTERS,
  PADDLE_STYLES,
  STAGE_BLUEPRINTS,
  WORKSHOP_UPGRADES,
  getWorkshopCost,
} from '../game/config.js';
import { tx, pickLang } from '../game/i18n.js';
import { THEME_MAP } from '../game/themes.js';
import { SaveManager } from '../game/save.js';
import { HarmonyAudio } from '../audio/synth.js';
import { LumaEngine } from '../game/engine.js';

const save = new SaveManager();
const audio = new HarmonyAudio();
audio.setSettings(save.data.settings);

const $ = (id) => document.getElementById(id);

const els = {
  canvas: $('game-canvas'),
  lobbyOverlay: $('lobby-overlay'),
  perkOverlay: $('perk-overlay'),
  workshopOverlay: $('workshop-overlay'),
  stagesOverlay: $('stages-overlay'),
  pauseOverlay: $('pause-overlay'),
  endOverlay: $('end-overlay'),
  toastStack: $('toast-stack'),
  serveHint: $('serve-hint'),
  comboPill: $('combo-pill'),
  bossHud: $('boss-hud'),
};

let wsTab = 'upgrades';
let activePerkChoices = [];
let activePerkMeta = null;
let starRevealTimers = [];
let lastEnd = null;
let lastHud = null;

function applyThemeCss(t) {
  const root = document.documentElement.style;
  root.setProperty('--page-bg', t.pageBg);
  root.setProperty('--text-primary', t.textPrimary);
  root.setProperty('--text-muted', t.textMuted);
  root.setProperty('--surface-glass', t.surfaceGlass);
  root.setProperty('--surface-border', t.surfaceBorder);
  root.setProperty('--board-shadow', t.boardShadow);
  root.setProperty('--accent', t.accent);
  root.setProperty('--accent-soft', t.accentSoft);
}

function showToast(icon, kicker, name) {
  audio.playStageClear();
  const div = document.createElement('div');
  div.className = 'toast-card';
  div.innerHTML = `
    <div class="toast-ico">${icon}</div>
    <div>
      <div class="toast-kicker">${kicker}</div>
      <div class="toast-name">${name}</div>
    </div>
  `;
  els.toastStack.appendChild(div);
  setTimeout(() => div.remove(), 3800);
}

save.onAchievement((ach) => {
  const lang = save.data.lang;
  showToast(ach.icon, tx(lang, 'achToastKicker', ach.reward), pickLang(lang, ach, 'name'));
});

save.onSkinUnlock(({ kind, style }) => {
  const lang = save.data.lang;
  showToast(kind === 'ball' ? '●' : '▬', tx(lang, 'skinToastKicker'), pickLang(lang, style, 'name'));
});

const engine = new LumaEngine(els.canvas, save, audio, {
  onThemeChange: applyThemeCss,
  onHud: renderHud,
  onPerkDraft: openPerkDraft,
  onPerkHotkey: (idx) => {
    const p = activePerkChoices[idx];
    if (p) choosePerk(p.id);
  },
  onRunEnd: openEndOverlay,
});

function renderStaticI18n() {
  const lang = save.data.lang;
  document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
  document.title = tx(lang, 'pageTitle');

  $('btn-lang-top').textContent = lang === 'en' ? '中文' : 'EN';
  $('btn-lang-pause').textContent = lang === 'en' ? '切换中文' : 'Switch EN';

  $('txt-brand-kicker').textContent = tx(lang, 'brandKicker');
  $('txt-brand-title').textContent = tx(lang, 'brandTitle');
  $('txt-brand-sub').textContent = tx(lang, 'brandSub');
  $('txt-hero-desc').textContent = tx(lang, 'heroDesc');
  $('txt-theme-auto').textContent = tx(lang, 'themeAuto');

  $('txt-start-campaign').textContent = tx(lang, 'startCampaign', save.data.highestStage);
  $('txt-start-campaign-sub').textContent = tx(lang, 'startCampaignSub');
  $('txt-start-endless').textContent = tx(lang, 'startEndless');
  $('txt-best-record').textContent = tx(lang, 'bestRecord', save.data.stats.bestEndless.toLocaleString());

  $('txt-btn-stages').textContent = tx(lang, 'btnStages');
  $('txt-btn-workshop').textContent = tx(lang, 'btnWorkshop');
  $('txt-btn-styles').textContent = tx(lang, 'btnStyles');
  $('txt-btn-quests').textContent = tx(lang, 'btnQuests');
  $('txt-btn-parry').textContent = tx(lang, 'btnParry');
  $('btn-audio-toggle').textContent = `♪ ${save.data.settings.sound ? tx(lang, 'soundOn') : tx(lang, 'soundOff')}`;

  $('txt-stages-title').textContent = tx(lang, 'stagesModalTitle');
  $('txt-stages-hint').textContent = tx(lang, 'stageReplayHint');

  $('txt-hint-move').textContent = tx(lang, 'hintMove');
  $('txt-hint-parry').textContent = tx(lang, 'hintParry');
  $('txt-hint-ult').textContent = tx(lang, 'hintUlt');

  els.serveHint.innerHTML = tx(lang, 'serveHint');
  $('combo-suffix').textContent = tx(lang, 'comboSuffix');

  // Tabs
  $('tab-upgrades').textContent = `✦ ${tx(lang, 'tabUpgrades')}`;
  $('tab-styles').textContent = `◈ ${tx(lang, 'tabStyles')}`;
  $('tab-quests').innerHTML = `◎ ${tx(lang, 'tabQuests')} <span id="tab-q-count" class="notif-count hidden">0</span>`;
  $('tab-ach').innerHTML = `◇ ${tx(lang, 'tabAchievements')} <span id="tab-ach-count" class="notif-count hidden">0</span>`;

  // Pause & End
  $('txt-paused-kicker').textContent = tx(lang, 'pausedKicker');
  $('txt-paused-title').textContent = tx(lang, 'pausedTitle');
  $('txt-opt-sound').textContent = tx(lang, 'optSound');
  $('txt-opt-ambient').textContent = tx(lang, 'optAmbient');
  $('txt-opt-shake').textContent = tx(lang, 'optShake');
  $('txt-opt-lang').textContent = tx(lang, 'optLang');
  $('txt-btn-resume').textContent = tx(lang, 'btnResume');
  $('txt-btn-quit').textContent = tx(lang, 'btnQuit');

  $('txt-stat-score').textContent = tx(lang, 'statScore');
  $('txt-stat-stage').textContent = tx(lang, 'statStage');
  $('txt-stat-combo').textContent = tx(lang, 'statCombo');
  $('txt-stat-pearls').textContent = tx(lang, 'statPearls');
  $('txt-btn-retry').textContent = tx(lang, 'btnRetry');
  $('txt-btn-go-ws').textContent = tx(lang, 'btnGoWorkshop');
  $('txt-btn-home').textContent = tx(lang, 'btnHome');
}

function renderLobby() {
  renderStaticI18n();
  const d = save.data;
  $('hud-pearls').textContent = d.pearls.toLocaleString();
  $('badge-stars').textContent = `${d.stats.totalStars || 0}★`;

  document.querySelectorAll('#theme-swatches .swatch').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.theme === (d.themeId || 'auto'));
  });

  const canBuy = WORKSHOP_UPGRADES.some((u) => {
    const lv = d.upgrades[u.id] || 0;
    return lv < u.maxLevel && d.pearls >= getWorkshopCost(u, lv);
  });
  $('dot-workshop').classList.toggle('hidden', !canBuy);

  const readyQ = save.getReadyQuestCount();
  const unclaimedAch = save.getUnclaimedCount();
  const totalNotif = readyQ + unclaimedAch;

  $('badge-quests').textContent = totalNotif;
  $('badge-quests').classList.toggle('hidden', totalNotif === 0);

  const qBadge = $('tab-q-count');
  if (qBadge) {
    qBadge.textContent = readyQ;
    qBadge.classList.toggle('hidden', readyQ === 0);
  }
  const aBadge = $('tab-ach-count');
  if (aBadge) {
    aBadge.textContent = unclaimedAch;
    aBadge.classList.toggle('hidden', unclaimedAch === 0);
  }
}

function renderHud(h) {
  lastHud = h;
  const lang = save.data.lang;
  const isLobby = h.state === 'lobby';
  const isPlaying = h.state === 'playing';
  const modalOpen = !els.workshopOverlay.classList.contains('hidden')
    || !els.stagesOverlay.classList.contains('hidden');

  els.lobbyOverlay.classList.toggle('hidden', !isLobby || modalOpen);
  els.pauseOverlay.classList.toggle('hidden', h.state !== 'paused');
  $('btn-pause').classList.toggle('hidden', isLobby || h.state === 'ended');

  $('hud-stage').textContent = isLobby ? tx(lang, 'brandTitle') : h.stageName;
  $('hud-score').textContent = h.score.toLocaleString();
  $('hud-pearls').textContent = save.data.pearls.toLocaleString();

  $('hud-lives').textContent = isLobby ? '' : '♥'.repeat(Math.max(0, h.lives));
  els.serveHint.classList.toggle('hidden', !(isPlaying && h.serving));
  els.comboPill.classList.toggle('hidden', !(isPlaying && (h.combo >= 3 || h.fever)));
  els.comboPill.classList.toggle('fever', !!h.fever);
  $('combo-num').textContent = h.fever ? `🔥 ${h.combo}` : h.combo;
  $('combo-suffix').textContent = h.fever ? tx(lang, 'feverComboSuffix') : tx(lang, 'comboSuffix');

  // Live Boss HP Bar HUD
  const showBoss = isPlaying && !!h.boss;
  els.bossHud.classList.toggle('hidden', !showBoss);
  if (showBoss) {
    $('boss-hud-name').textContent = h.boss.name;
    $('boss-hud-hp').textContent = `${h.boss.hp}/${h.boss.maxHp}`;
    const pct = Math.max(0, Math.min(100, (h.boss.hp / Math.max(1, h.boss.maxHp)) * 100));
    $('boss-hud-fill').style.width = `${pct}%`;
  }

  const bRow = $('buffs-row');
  if (bRow) {
    bRow.innerHTML = (h.buffs || [])
      .map((bf) => `<span class="buff-pill" style="background:${bf.color}">${bf.label}${bf.sec != null ? ` ${bf.sec}s` : ''}</span>`)
      .join('');
  }

  const pRow = $('perks-row');
  if (pRow.childElementCount !== h.perks.length) {
    pRow.innerHTML = h.perks
      .map((p) => `<div class="perk-dot" title="${pickLang(lang, p, 'name')}: ${pickLang(lang, p, 'desc')}">${p.icon}</div>`)
      .join('');
  }

  const parryBtn = $('btn-parry');
  if (parryBtn) parryBtn.disabled = !isPlaying;

  const resBtn = $('btn-resonance');
  const ready = isPlaying && h.resonance >= 100;
  resBtn.disabled = !ready;
  resBtn.classList.toggle('ready', ready);
  $('res-fill').style.width = `${h.resonance}%`;
  $('res-text').textContent = ready ? tx(lang, 'resReady') : tx(lang, 'resCharging', h.resonance);
}

function clearStarTimers() {
  starRevealTimers.forEach((id) => clearTimeout(id));
  starRevealTimers = [];
}

function openPerkDraft(stageNum, bonusPearls, choices, stars = 3, titleKey = 'hlHarmonic') {
  clearStarTimers();
  activePerkChoices = choices;
  activePerkMeta = { stageNum, bonusPearls, stars, titleKey };
  renderPerkDraft(true);
  els.perkOverlay.classList.remove('hidden');
}

function renderPerkDraft(animateStars = false) {
  if (!activePerkMeta) return;
  const lang = save.data.lang;
  const stars = Math.max(1, Math.min(3, activePerkMeta.stars ?? 3));
  $('txt-perk-kicker').textContent = tx(lang, 'perkKicker');
  $('perk-title').textContent = tx(lang, 'perkTitle', activePerkMeta.stageNum);
  $('clear-title-pill').textContent = tx(lang, activePerkMeta.titleKey || 'hlHarmonic');
  $('perk-bonus').textContent = tx(lang, 'perkBonusSimple', activePerkMeta.bonusPearls);

  const starEls = document.querySelectorAll('#clear-stars .reveal-star');
  if (animateStars) {
    starEls.forEach((el) => el.classList.remove('earned', 'pop', 'missed'));
    starEls.forEach((el, idx) => {
      const tid = setTimeout(() => {
        if (idx < stars) {
          el.classList.add('earned', 'pop');
          audio.playStarChime(idx);
        } else {
          el.classList.add('missed');
        }
      }, 160 + idx * 240);
      starRevealTimers.push(tid);
    });
  } else {
    starEls.forEach((el, idx) => {
      el.classList.toggle('earned', idx < stars);
      el.classList.toggle('missed', idx >= stars);
    });
  }

  const grid = $('perk-grid');
  grid.innerHTML = '';
  activePerkChoices.forEach((p, idx) => {
    const card = document.createElement('div');
    card.className = 'perk-card';
    card.innerHTML = `
      <span class="perk-key">${tx(lang, 'hotkey', idx + 1)}</span>
      <div class="perk-ico">${p.icon}</div>
      <div class="perk-tag">${pickLang(lang, p, 'tag')}</div>
      <div class="perk-name">${pickLang(lang, p, 'name')}</div>
      <div class="perk-desc">${pickLang(lang, p, 'desc')}</div>
    `;
    card.addEventListener('click', () => choosePerk(p.id));
    grid.appendChild(card);
  });
}

function choosePerk(id) {
  clearStarTimers();
  els.perkOverlay.classList.add('hidden');
  activePerkChoices = [];
  activePerkMeta = null;
  engine.applyPerk(id);
}

function openWorkshop(tab = 'upgrades') {
  wsTab = tab;
  audio.playClick();
  els.lobbyOverlay.classList.add('hidden');
  els.stagesOverlay.classList.add('hidden');
  els.workshopOverlay.classList.remove('hidden');
  renderWorkshop();
}

function openStages() {
  audio.playClick();
  els.lobbyOverlay.classList.add('hidden');
  els.workshopOverlay.classList.add('hidden');
  els.stagesOverlay.classList.remove('hidden');
  renderStages();
}

function renderStages() {
  const d = save.data;
  const lang = d.lang;
  const maxStars = STAGE_BLUEPRINTS.length * 3;
  const earnedHandcrafted = STAGE_BLUEPRINTS.reduce((acc, _, i) => acc + (d.stageStars[i + 1] || 0), 0);
  $('txt-stages-title').textContent = tx(lang, 'stagesModalTitle');
  $('txt-stages-hint').textContent = tx(lang, 'stageReplayHint');
  $('stages-stars-total').textContent = tx(lang, 'stagesStarsTotal', earnedHandcrafted, maxStars);

  const body = $('stages-body');
  body.innerHTML = '';

  for (const ch of CHAPTERS) {
    const stageIndices = [];
    STAGE_BLUEPRINTS.forEach((bp, idx) => {
      if (bp.chapter === ch.id) stageIndices.push(idx);
    });
    const chStars = stageIndices.reduce((acc, idx) => acc + (d.stageStars[idx + 1] || 0), 0);
    const chMax = stageIndices.length * 3;
    const isPerfect = chMax > 0 && chStars >= chMax;

    const block = document.createElement('div');
    block.className = `chapter-block${isPerfect ? ' perfect' : ''}`;

    const chTheme = THEME_MAP[ch.themeId];
    const dotsHtml = (chTheme?.previewDots || [])
      .map((c) => `<span class="chapter-dot" style="background:${c}"></span>`)
      .join('');

    const hdr = document.createElement('div');
    hdr.className = 'chapter-header';
    hdr.innerHTML = `
      <span class="chapter-title-wrap">
        <span class="chapter-dots">${dotsHtml}</span>
        <span class="chapter-title">${tx(lang, 'chapterLabel', ch.id, pickLang(lang, ch, 'name'))}</span>
      </span>
      <span class="chapter-right">
        ${isPerfect ? `<span class="chapter-perfect-seal">${tx(lang, 'chapterPerfect')}</span>` : ''}
        <span class="chapter-stars">${chStars} / ${chMax} ★</span>
      </span>
    `;
    block.appendChild(hdr);

    const grid = document.createElement('div');
    grid.className = 'stage-grid';

    for (const idx of stageIndices) {
      const num = idx + 1;
      const bp = STAGE_BLUEPRINTS[idx];
      const unlocked = num <= (d.highestStage || 1);
      const isCurrent = num === (d.highestStage || 1);
      const stars = d.stageStars[num] || 0;
      const hasPortals = !!(bp.portals && bp.portals.length);
      const hasBumpers = !!(bp.bumpers && bp.bumpers.length);
      const hasPatrol = (bp.rows || []).some((r) => r.includes('M'));

      const badges = [];
      if (bp.isBoss) {
        badges.push(`<span class="stage-boss-pill">♛ ${tx(lang, 'stageBossTag')}</span>`);
      } else {
        if (hasPortals) badges.push('<span class="stage-mech-dot" title="Portal">◎</span>');
        if (hasBumpers) badges.push('<span class="stage-mech-dot" title="Bumper">◉</span>');
        if (hasPatrol) badges.push('<span class="stage-mech-dot" title="Patrol">⇄</span>');
      }

      const starHtml = unlocked
        ? `<span class="stage-stars">${'★'.repeat(stars)}<span class="star-empty">${'★'.repeat(3 - stars)}</span></span>`
        : '<span class="stage-lock">🔒</span>';

      const tile = document.createElement('button');
      tile.className = `stage-tile${bp.isBoss ? ' boss' : ''}${isCurrent ? ' current' : ''}${!unlocked ? ' locked' : ''}`;
      tile.disabled = !unlocked;
      tile.dataset.stage = String(num);
      tile.innerHTML = `
        <div class="stage-top">
          <span class="stage-num">${String(num).padStart(2, '0')}</span>
          <span class="stage-badges">${badges.join('')}</span>
        </div>
        <div class="stage-name">${pickLang(lang, bp, 'name')}</div>
        ${starHtml}
      `;
      grid.appendChild(tile);
    }

    block.appendChild(grid);
    body.appendChild(block);
  }

  const infBtn = $('btn-play-infinite');
  const hasInfinite = (d.highestStage || 1) > STAGE_BLUEPRINTS.length;
  infBtn.classList.toggle('hidden', !hasInfinite);
  if (hasInfinite) {
    $('txt-play-infinite').textContent = tx(lang, 'stageContinue21', d.highestStage);
  }
}

function renderWorkshop() {
  const d = save.data;
  const lang = d.lang;
  $('ws-pearls').textContent = d.pearls.toLocaleString();
  document.querySelectorAll('.tab-pill').forEach((b) => {
    b.classList.toggle('active', b.dataset.tab === wsTab);
  });

  const body = $('ws-body');
  body.innerHTML = '';

  if (wsTab === 'upgrades') {
    for (const u of WORKSHOP_UPGRADES) {
      const lv = d.upgrades[u.id] || 0;
      const isMax = lv >= u.maxLevel;
      const cost = getWorkshopCost(u, lv);
      const canBuy = !isMax && d.pearls >= cost;
      const card = document.createElement('div');
      card.className = 'ws-item';
      card.innerHTML = `
        <div>
          <div class="ws-head"><span>${u.icon} ${pickLang(lang, u, 'name')}</span><span class="ws-lv">Lv.${lv}/${u.maxLevel}</span></div>
          <p class="ws-desc">${pickLang(lang, u, 'desc')}</p>
          <div class="ws-eff">${u.effectText(lv, lang)}</div>
        </div>
        <button class="ws-btn" data-buy="${u.id}" ${canBuy ? '' : 'disabled'}>
          ${isMax ? tx(lang, 'maxed') : tx(lang, 'upgradeBtn', cost)}
        </button>
      `;
      body.appendChild(card);
    }
  } else if (wsTab === 'styles') {
    // Section 1: Ball Styles
    const h1 = document.createElement('div');
    h1.className = 'ws-section-title';
    h1.textContent = `● ${tx(lang, 'sectionBalls')}`;
    body.appendChild(h1);

    for (const bs of BALL_STYLES) {
      const unlocked = !!d.unlockedBalls[bs.id];
      const equipped = d.ballStyle === bs.id;
      const prog = save.getUnlockProgress(bs.unlock);
      const pct = Math.min(100, (prog.cur / Math.max(1, prog.target)) * 100);
      const grad = `radial-gradient(circle at 30% 30%, ${bs.preview.join(', ')})`;

      const card = document.createElement('div');
      card.className = `ws-item${equipped ? ' highlight' : ''}`;
      card.innerHTML = `
        <div>
          <div class="style-preview">
            <div class="preview-ball" style="background:${grad};--pb-glow:${bs.preview[1] || bs.preview[0]}"></div>
          </div>
          <div class="ws-head"><span>${pickLang(lang, bs, 'name')}</span><span class="ws-lv">${unlocked ? (equipped ? '★' : '✓') : `${Math.min(prog.cur, prog.target)}/${prog.target}`}</span></div>
          <p class="ws-desc">${pickLang(lang, bs, 'desc')}</p>
          ${!unlocked ? `<div class="ws-eff">${pickLang(lang, bs, 'unlockText')}</div><div class="ws-bar"><div class="ws-fill" style="width:${pct}%"></div></div>` : ''}
        </div>
        <button class="ws-btn" data-equip-ball="${bs.id}" ${!unlocked || equipped ? 'disabled' : ''}>
          ${equipped ? tx(lang, 'equipped') : unlocked ? tx(lang, 'equip') : tx(lang, 'locked')}
        </button>
      `;
      body.appendChild(card);
    }

    // Section 2: Paddle Styles
    const h2 = document.createElement('div');
    h2.className = 'ws-section-title';
    h2.textContent = `▬ ${tx(lang, 'sectionPaddles')}`;
    body.appendChild(h2);

    for (const ps of PADDLE_STYLES) {
      const unlocked = !!d.unlockedPaddles[ps.id];
      const equipped = d.paddleStyle === ps.id;
      const prog = save.getUnlockProgress(ps.unlock);
      const pct = Math.min(100, (prog.cur / Math.max(1, prog.target)) * 100);

      const card = document.createElement('div');
      card.className = `ws-item${equipped ? ' highlight' : ''}`;
      card.innerHTML = `
        <div>
          <div class="style-preview">
            <div class="preview-paddle" style="background:${ps.preview[0]};--pp-accent:${ps.preview[1]}"></div>
          </div>
          <div class="ws-head"><span>${pickLang(lang, ps, 'name')}</span><span class="ws-lv">${unlocked ? (equipped ? '★' : '✓') : `${Math.min(prog.cur, prog.target)}/${prog.target}`}</span></div>
          <p class="ws-desc">${pickLang(lang, ps, 'desc')}</p>
          ${!unlocked ? `<div class="ws-eff">${pickLang(lang, ps, 'unlockText')}</div><div class="ws-bar"><div class="ws-fill" style="width:${pct}%"></div></div>` : ''}
        </div>
        <button class="ws-btn" data-equip-paddle="${ps.id}" ${!unlocked || equipped ? 'disabled' : ''}>
          ${equipped ? tx(lang, 'equipped') : unlocked ? tx(lang, 'equip') : tx(lang, 'locked')}
        </button>
      `;
      body.appendChild(card);
    }
  } else if (wsTab === 'quests') {
    const hdr = document.createElement('div');
    hdr.className = 'ws-section-title';
    hdr.innerHTML = `<span>${tx(lang, 'questsHeader')}</span><span>${tx(lang, 'questsDoneCount', d.stats.questsCompleted || 0)}</span>`;
    body.appendChild(hdr);

    for (const q of d.quests || []) {
      const ready = q.progress >= q.target;
      const pct = Math.min(100, (q.progress / q.target) * 100);
      const card = document.createElement('div');
      card.className = `ws-item${ready ? ' highlight' : ''}`;
      card.style.gridColumn = '1 / -1';
      card.innerHTML = `
        <div>
          <div class="ws-head"><span>◎ ${save.getQuestLabel(q, lang)}</span><span class="ws-lv">${q.progress}/${q.target}</span></div>
          <div class="ws-bar"><div class="ws-fill" style="width:${pct}%"></div></div>
        </div>
        <button class="ws-btn" data-claim-quest="${q.id}" ${ready ? '' : 'disabled'}>
          ${ready ? tx(lang, 'claim', q.reward) : tx(lang, 'rewardLabel', q.reward)}
        </button>
      `;
      body.appendChild(card);
    }
  } else {
    for (const a of ACHIEVEMENTS) {
      const val = d.stats[a.stat] || 0;
      const unlocked = !!d.achUnlocked[a.id];
      const claimed = !!d.achClaimed[a.id];
      const pct = Math.min(100, (val / a.target) * 100);

      const card = document.createElement('div');
      card.className = `ws-item${unlocked && !claimed ? ' highlight' : ''}`;
      card.innerHTML = `
        <div>
          <div class="ws-head"><span>${a.icon} ${pickLang(lang, a, 'name')}</span><span class="ws-lv">${Math.min(val, a.target)}/${a.target}</span></div>
          <p class="ws-desc">${pickLang(lang, a, 'desc')}</p>
          <div class="ws-bar"><div class="ws-fill" style="width:${pct}%"></div></div>
        </div>
        <button class="ws-btn" data-claim-ach="${a.id}" ${unlocked && !claimed ? '' : 'disabled'}>
          ${claimed ? tx(lang, 'claimed') : unlocked ? tx(lang, 'claim', a.reward) : tx(lang, 'rewardLabel', a.reward)}
        </button>
      `;
      body.appendChild(card);
    }
  }
}

function openEndOverlay(sum) {
  lastEnd = sum;
  renderEndOverlay();
  els.endOverlay.classList.remove('hidden');
}

function renderEndOverlay() {
  if (!lastEnd) return;
  const lang = save.data.lang;
  $('end-kicker').textContent = tx(lang, 'endComplete');
  $('end-title').textContent = lastEnd.mode === 'endless'
    ? tx(lang, 'endEndlessTitle', lastEnd.stage)
    : tx(lang, 'endStageTitle', lastEnd.stage);
  $('end-score').textContent = lastEnd.score.toLocaleString();
  $('end-stage').textContent = tx(lang, 'stageFmt', lastEnd.stage);
  $('end-combo').textContent = `${lastEnd.maxCombo}×`;
  $('end-pearls').textContent = `+${lastEnd.pearlsEarned}`;
}

function toggleLanguage() {
  audio.playClick();
  save.setLang(save.data.lang === 'zh' ? 'en' : 'zh');
  engine.refreshLabels();
  if (!els.perkOverlay.classList.contains('hidden')) renderPerkDraft();
  if (!els.stagesOverlay.classList.contains('hidden')) renderStages();
  if (!els.endOverlay.classList.contains('hidden')) renderEndOverlay();
}

// ---- Wire Events ----
$('btn-lang-top').addEventListener('click', toggleLanguage);
$('btn-lang-pause').addEventListener('click', toggleLanguage);

$('btn-start-campaign').addEventListener('click', () => {
  audio.playClick();
  engine.startRun('campaign', save.data.highestStage);
});

$('btn-start-endless').addEventListener('click', () => {
  audio.playClick();
  engine.startRun('endless', 1);
});

$('btn-open-stages').addEventListener('click', openStages);
$('btn-close-stages').addEventListener('click', () => {
  audio.playClick();
  els.stagesOverlay.classList.add('hidden');
  if (engine.state === 'lobby') els.lobbyOverlay.classList.remove('hidden');
});

$('stages-body').addEventListener('click', (e) => {
  const tile = e.target.closest('.stage-tile');
  if (!tile || tile.disabled) return;
  const stageNum = Number(tile.dataset.stage);
  if (!stageNum) return;
  audio.playClick();
  els.stagesOverlay.classList.add('hidden');
  els.lobbyOverlay.classList.add('hidden');
  engine.startRun('campaign', stageNum);
});

$('btn-play-infinite').addEventListener('click', () => {
  audio.playClick();
  els.stagesOverlay.classList.add('hidden');
  els.lobbyOverlay.classList.add('hidden');
  engine.startRun('campaign', save.data.highestStage);
});

$('btn-open-workshop').addEventListener('click', () => openWorkshop('upgrades'));
$('btn-open-styles').addEventListener('click', () => openWorkshop('styles'));
$('btn-open-quests').addEventListener('click', () => openWorkshop('quests'));
$('btn-close-ws').addEventListener('click', () => {
  audio.playClick();
  els.workshopOverlay.classList.add('hidden');
  if (engine.state === 'lobby') els.lobbyOverlay.classList.remove('hidden');
});

document.querySelectorAll('.tab-pill').forEach((b) => {
  b.addEventListener('click', () => {
    audio.playClick();
    wsTab = b.dataset.tab;
    renderWorkshop();
  });
});

$('ws-body').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  if (btn.dataset.buy && save.buyUpgrade(btn.dataset.buy)) {
    audio.playPowerup(0);
    renderWorkshop();
  } else if (btn.dataset.equipBall && save.equipBallStyle(btn.dataset.equipBall)) {
    audio.playClick();
    renderWorkshop();
  } else if (btn.dataset.equipPaddle && save.equipPaddleStyle(btn.dataset.equipPaddle)) {
    audio.playClick();
    renderWorkshop();
  } else if (btn.dataset.claimQuest && save.claimQuest(btn.dataset.claimQuest)) {
    audio.playStageClear();
    renderWorkshop();
  } else if (btn.dataset.claimAch && save.claimAchievement(btn.dataset.claimAch)) {
    audio.playStageClear();
    renderWorkshop();
  }
});

$('theme-swatches').addEventListener('click', (e) => {
  const btn = e.target.closest('.swatch');
  if (!btn) return;
  audio.playClick();
  save.data.themeId = btn.dataset.theme;
  save.save();
  engine.applyTheme(btn.dataset.theme === 'auto' ? 'obsidian_vivid' : btn.dataset.theme);
});

$('btn-audio-toggle').addEventListener('click', () => {
  const on = !save.data.settings.sound;
  save.data.settings.sound = on;
  save.data.settings.ambient = on;
  audio.setSettings(save.data.settings);
  $('opt-sound').checked = on;
  $('opt-ambient').checked = on;
  save.save();
});

$('btn-pause').addEventListener('click', () => { audio.playClick(); engine.togglePause(); });
$('btn-resume').addEventListener('click', () => { audio.playClick(); engine.togglePause(); });
$('btn-quit').addEventListener('click', () => {
  audio.playClick();
  els.pauseOverlay.classList.add('hidden');
  engine.returnToLobby();
});

$('btn-parry').addEventListener('pointerdown', (e) => {
  const btn = $('btn-parry');
  if (btn.disabled) return;
  e.preventDefault();
  btn.blur();
  audio.ensure();
  engine.triggerParryOrLaunch();
  btn.classList.add('flash');
  setTimeout(() => btn.classList.remove('flash'), 160);
});

$('btn-resonance').addEventListener('pointerdown', (e) => {
  const btn = $('btn-resonance');
  if (btn.disabled) return;
  e.preventDefault();
  btn.blur();
  engine.activateResonanceWave();
});

$('btn-retry').addEventListener('click', () => {
  audio.playClick();
  els.endOverlay.classList.add('hidden');
  engine.startRun(lastEnd?.mode || 'campaign', lastEnd?.mode === 'endless' ? 1 : (lastEnd?.stage || save.data.highestStage));
});
$('btn-end-ws').addEventListener('click', () => {
  audio.playClick();
  els.endOverlay.classList.add('hidden');
  engine.returnToLobby();
  openWorkshop('styles');
});
$('btn-end-home').addEventListener('click', () => {
  audio.playClick();
  els.endOverlay.classList.add('hidden');
  engine.returnToLobby();
});

$('opt-sound').checked = save.data.settings.sound;
$('opt-ambient').checked = save.data.settings.ambient;
$('opt-shake').checked = save.data.settings.shake;

$('opt-sound').addEventListener('change', (e) => {
  save.data.settings.sound = e.target.checked;
  audio.setSettings(save.data.settings);
  save.save();
});
$('opt-ambient').addEventListener('change', (e) => {
  save.data.settings.ambient = e.target.checked;
  audio.setSettings(save.data.settings);
  save.save();
});
$('opt-shake').addEventListener('change', (e) => {
  save.data.settings.shake = e.target.checked;
  save.save();
});

save.subscribe(() => {
  // Responsive exact 560:760 aspect-ratio board fitter for PC, iPad & iPhone
function fitStageLayout() {
  const frame = document.querySelector('.stage-frame');
  const shell = $('app-shell');
  if (!frame || !shell) return;

  const cs = getComputedStyle(shell);
  const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
  const padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
  const vv = window.visualViewport;
  const vw = Math.max(280, (vv ? vv.width : window.innerWidth) - padX);
  const vh = Math.max(380, (vv ? vv.height : window.innerHeight) - padY);

  const topBar = frame.querySelector('.top-bar');
  const bottomBar = frame.querySelector('.bottom-bar');
  const topH = topBar ? Math.ceil(topBar.getBoundingClientRect().height) : 38;
  const botH = bottomBar ? Math.ceil(bottomBar.getBoundingClientRect().height) : 42;
  const gap = parseFloat(getComputedStyle(frame).rowGap) || 8;
  const chromeH = Math.max(76, topH + botH + gap * 2);

  // Allow lush full-height playfield on portrait iPads (up to 960px tall), balanced 860px cap on large PC monitors
  const heightCap = vh > vw ? 980 : 860;
  const maxBoardW = Math.max(240, vw);
  const maxBoardH = Math.max(280, Math.min(vh - chromeH, heightCap));

  const scale = Math.min(maxBoardW / 560, maxBoardH / 760);
  const boardW = Math.floor(560 * scale);
  const boardH = Math.floor(760 * scale);
  const chromeW = Math.floor(Math.min(vw, Math.max(boardW, 340)));

  frame.style.setProperty('--board-w', `${boardW}px`);
  frame.style.setProperty('--board-h', `${boardH}px`);
  frame.style.setProperty('--chrome-w', `${chromeW}px`);
  engine.resizeCanvas();
}

window.addEventListener('resize', fitStageLayout);
window.addEventListener('orientationchange', () => setTimeout(fitStageLayout, 100));
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', fitStageLayout);
}

renderLobby();
fitStageLayout();
requestAnimationFrame(fitStageLayout);
  if (!els.workshopOverlay.classList.contains('hidden')) renderWorkshop();
  if (!els.stagesOverlay.classList.contains('hidden')) renderStages();
  if (lastHud) renderHud(lastHud);
});

// Responsive exact 560:760 aspect-ratio board fitter for PC, iPad & iPhone
function fitStageLayout() {
  const frame = document.querySelector('.stage-frame');
  const shell = $('app-shell');
  if (!frame || !shell) return;

  const cs = getComputedStyle(shell);
  const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
  const padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
  const vv = window.visualViewport;
  const vw = Math.max(280, (vv ? vv.width : window.innerWidth) - padX);
  const vh = Math.max(380, (vv ? vv.height : window.innerHeight) - padY);

  const topBar = frame.querySelector('.top-bar');
  const bottomBar = frame.querySelector('.bottom-bar');
  const topH = topBar ? Math.ceil(topBar.getBoundingClientRect().height) : 38;
  const botH = bottomBar ? Math.ceil(bottomBar.getBoundingClientRect().height) : 42;
  const gap = parseFloat(getComputedStyle(frame).rowGap) || 8;
  const chromeH = Math.max(76, topH + botH + gap * 2);

  // Allow lush full-height playfield on portrait iPads (up to 960px tall), balanced 860px cap on large PC monitors
  const heightCap = vh > vw ? 980 : 860;
  const maxBoardW = Math.max(240, vw);
  const maxBoardH = Math.max(280, Math.min(vh - chromeH, heightCap));

  const scale = Math.min(maxBoardW / 560, maxBoardH / 760);
  const boardW = Math.floor(560 * scale);
  const boardH = Math.floor(760 * scale);
  const chromeW = Math.floor(Math.min(vw, Math.max(boardW, 340)));

  frame.style.setProperty('--board-w', `${boardW}px`);
  frame.style.setProperty('--board-h', `${boardH}px`);
  frame.style.setProperty('--chrome-w', `${chromeW}px`);
  engine.resizeCanvas();
}

window.addEventListener('resize', fitStageLayout);
window.addEventListener('orientationchange', () => setTimeout(fitStageLayout, 100));
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', fitStageLayout);
}

renderLobby();
fitStageLayout();
requestAnimationFrame(fitStageLayout);
