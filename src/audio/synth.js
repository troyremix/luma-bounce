// Musical Marimba / Kalimba / Soft Glass Bell Stereo Web Audio Engine

// Lush C-major pentatonic / Lydian scale across 2.5 octaves — every bounce sounds musical!
const SCALE_HZ = [
  261.63, 293.66, 329.63, 392.00, 440.00, 493.88,
  523.25, 587.33, 659.25, 783.99, 880.00, 987.77,
  1046.50, 1174.66, 1318.51, 1567.98,
];

export class HarmonyAudio {
  constructor() {
    this.ctx = null;
    this.soundEnabled = true;
    this.ambientEnabled = true;
    this.lastNoteAt = 0;
    this.ambientTimer = null;
    this.ambientStep = 0;
    this.active = false;
    this.fever = false;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setSettings({ sound, ambient }) {
    if (typeof sound === 'boolean') this.soundEnabled = sound;
    if (typeof ambient === 'boolean') {
      this.ambientEnabled = ambient;
      if (!ambient) this.stopAmbient();
      else if (this.active) this.startAmbient();
    }
  }

  setActive(isPlaying) {
    this.active = isPlaying;
    if (!isPlaying) this.fever = false;
    if (isPlaying && this.ambientEnabled) this.startAmbient();
    else this.stopAmbient();
  }

  setFever(on) {
    this.fever = !!on;
  }

  _panner(pan = 0) {
    if (!this.ctx || typeof this.ctx.createStereoPanner !== 'function') return this.ctx.destination;
    const p = this.ctx.createStereoPanner();
    p.pan.value = Math.max(-0.7, Math.min(0.7, pan));
    p.connect(this.ctx.destination);
    return p;
  }

  // Warm wooden Marimba note climbing the pentatonic scale with combo (+ Fever chorus sparkle!)
  playBrickHit(combo = 0, pan = 0, destroyed = false, isCrit = false, fever = false) {
    if (!this.soundEnabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastNoteAt < 26) return;
    this.lastNoteAt = nowMs;
    const ctx = this.ensure();
    if (!ctx) return;

    const now = ctx.currentTime;
    const freq = SCALE_HZ[combo % SCALE_HZ.length];
    const dest = this._panner(pan);

    // 1. Warm sine fundamental (marimba body)
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(destroyed ? 0.13 : 0.085, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0008, now + (destroyed ? 0.34 : 0.22));
    osc.connect(g).connect(dest);
    osc.start(now);
    osc.stop(now + 0.36);

    // 2. Crisp Stone-Crack Impact Transient (solid rock snap + shatter crunch!)
    const crackDur = destroyed ? 0.085 : 0.038;
    const len = Math.max(1, Math.floor(ctx.sampleRate * crackDur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.pow(1 - i / len, destroyed ? 1.8 : 2.6);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = destroyed ? 2400 : 3200;
    bp.Q.value = 1.4;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(destroyed ? 0.16 : 0.085, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + crackDur);
    noiseSrc.connect(bp).connect(ng).connect(dest);
    noiseSrc.start(now);

    // Solid low stone thud for tactile weight!
    const thud = ctx.createOscillator();
    const tg = ctx.createGain();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(destroyed ? 180 : 240, now);
    thud.frequency.exponentialRampToValueAtTime(62, now + 0.055);
    tg.gain.setValueAtTime(destroyed ? 0.14 : 0.075, now);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    thud.connect(tg).connect(dest);
    thud.start(now);
    thud.stop(now + 0.065);

    // 3. Crystalline shimmer overtone when ceramic tile shatters, crits, or during FEVER chorus!
    if (destroyed || isCrit || fever) {
      const bell = ctx.createOscillator();
      const bg = ctx.createGain();
      bell.type = 'sine';
      bell.frequency.setValueAtTime(freq * (isCrit || fever ? 2.0 : 1.5), now + 0.008);
      bg.gain.setValueAtTime(fever ? 0.052 : 0.055, now + 0.008);
      bg.gain.exponentialRampToValueAtTime(0.0008, now + (fever ? 0.36 : 0.42));
      bell.connect(bg).connect(dest);
      bell.start(now + 0.008);
      bell.stop(now + 0.44);
    }

    // 4. Upbeat subtle hi-hat groove tick during FEVER mode!
    if (fever && combo % 2 === 0) {
      const hatLen = Math.max(1, Math.floor(ctx.sampleRate * 0.024));
      const hBuf = ctx.createBuffer(1, hatLen, ctx.sampleRate);
      const hd = hBuf.getChannelData(0);
      for (let i = 0; i < hatLen; i++) hd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / hatLen, 3);
      const hs = ctx.createBufferSource();
      hs.buffer = hBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 6400;
      const hg = ctx.createGain();
      hg.gain.setValueAtTime(0.055, now);
      hg.gain.exponentialRampToValueAtTime(0.001, now + 0.024);
      hs.connect(hp).connect(hg).connect(dest);
      hs.start(now);
    }
  }

  playPaddleBounce(pan = 0, isParry = false) {
    if (!this.soundEnabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dest = this._panner(pan);

    // Soft tactile low wood-block resonance
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isParry ? 261.63 : 196.0, now);
    osc.frequency.exponentialRampToValueAtTime(isParry ? 523.25 : 146.8, now + 0.11);
    g.gain.setValueAtTime(isParry ? 0.14 : 0.095, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);
    osc.connect(g).connect(dest);
    osc.start(now);
    osc.stop(now + 0.18);

    // Golden harmonic chord on Perfect Parry!
    if (isParry) {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        const o = ctx.createOscillator();
        const og = ctx.createGain();
        o.type = 'triangle';
        const t = now + idx * 0.025;
        o.frequency.setValueAtTime(f, t);
        og.gain.setValueAtTime(0.055, t);
        og.gain.exponentialRampToValueAtTime(0.0008, t + 0.36);
        o.connect(og).connect(dest);
        o.start(t);
        o.stop(t + 0.38);
      });
    }
  }

  playWallTap(pan = 0) {
    if (!this.soundEnabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dest = this._panner(pan);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.045);
    g.gain.setValueAtTime(0.032, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.05);
    osc.connect(g).connect(dest);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  playPowerup(pan = 0) {
    if (!this.soundEnabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dest = this._panner(pan);
    [523.25, 659.25, 987.77].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      const t = now + i * 0.04;
      o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.07, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.24);
      o.connect(g).connect(dest);
      o.start(t);
      o.stop(t + 0.26);
    });
  }

  playShockwave() {
    if (!this.soundEnabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Deep warm harmonic bloom + shimmering fifth
    [130.81, 196.0, 261.63, 392.0].forEach((f, idx) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = idx === 0 ? 'sine' : 'triangle';
      o.frequency.setValueAtTime(f, now);
      o.frequency.exponentialRampToValueAtTime(f * 1.15, now + 0.55);
      g.gain.setValueAtTime(idx === 0 ? 0.14 : 0.05, now);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.65);
      o.connect(g).connect(ctx.destination);
      o.start(now);
      o.stop(now + 0.68);
    });
  }

  playStageClear() {
    if (!this.soundEnabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [392.0, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      const t = now + i * 0.075;
      o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.09, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.55);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.58);
    });
  }

  playLifeLost() {
    if (!this.soundEnabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [293.66, 220.0].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      const t = now + i * 0.12;
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 0.84, t + 0.25);
      g.gain.setValueAtTime(0.09, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.28);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.3);
    });
  }

  playClick() {
    if (!this.soundEnabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(587.33, now);
    g.gain.setValueAtTime(0.045, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.06);
    o.connect(g).connect(ctx.destination);
    o.start(now);
    o.stop(now + 0.07);
  }

  playPortalWarp(pan = 0) {
    if (!this.soundEnabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dest = this._panner(pan);
    [440, 659.25, 880].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      const t = now + i * 0.025;
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 1.45, t + 0.16);
      g.gain.setValueAtTime(0.06, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.18);
      o.connect(g).connect(dest);
      o.start(t);
      o.stop(t + 0.2);
    });
  }

  playBumperPing(pan = 0) {
    if (!this.soundEnabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dest = this._panner(pan);
    [1046.5, 1567.98].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = i === 0 ? 'triangle' : 'sine';
      o.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(i === 0 ? 0.1 : 0.06, now);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.28);
      o.connect(g).connect(dest);
      o.start(now);
      o.stop(now + 0.3);
    });
  }

  playBossSkill() {
    if (!this.soundEnabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(145, now);
    o.frequency.exponentialRampToValueAtTime(220, now + 0.18);
    o.frequency.exponentialRampToValueAtTime(92, now + 0.36);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.38);
    o.connect(g).connect(ctx.destination);
    o.start(now);
    o.stop(now + 0.4);
  }

  playReflectCounter() {
    if (!this.soundEnabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [587.33, 880, 1174.66, 1567.98].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      const t = now + i * 0.02;
      o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.085, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.32);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.34);
    });
  }

  // Exhilarating chorus drop when hitting 20x FEVER!
  playFeverEnter() {
    if (!this.soundEnabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = i % 2 === 0 ? 'triangle' : 'sine';
      const t = now + i * 0.036;
      o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.085, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.48);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.52);
    });
  }

  // Dramatic low heartbeat timpani pulse when Last-Brick Bullet-Time engages!
  playDramaPulse() {
    if (!this.soundEnabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(102, now);
    o.frequency.exponentialRampToValueAtTime(48, now + 0.24);
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.28);
    o.connect(g).connect(ctx.destination);
    o.start(now);
    o.stop(now + 0.3);
  }

  // Peggle-inspired joyful finale fanfare on final brick shatter!
  playFinaleFanfare(isBoss = false) {
    if (!this.soundEnabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = isBoss
      ? [261.63, 392.0, 523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98]
      : [392.0, 523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = i >= notes.length - 2 ? 'triangle' : 'sine';
      const t = now + i * 0.055;
      o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.095, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.72);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.76);
    });
  }

  // Delicate ascending crystalline "tink!" as celebration pearls vacuum into the paddle
  playPearlTick(idx = 0) {
    if (!this.soundEnabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(880 + Math.min(12, idx) * 65, now);
    g.gain.setValueAtTime(0.048, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.14);
    o.connect(g).connect(ctx.destination);
    o.start(now);
    o.stop(now + 0.16);
  }

  // Sequential "Ding - Ding - DONG!" 3-star reveal chimes!
  playStarChime(starIdx = 0) {
    if (!this.soundEnabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const baseFreqs = [783.99, 987.77, 1174.66]; // G5 -> B5 -> D6
    const f = baseFreqs[Math.min(2, Math.max(0, starIdx))];
    const chord = starIdx === 2 ? [f, 1567.98, 2093.0] : [f, f * 1.5];
    chord.forEach((cf, j) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = j === 0 ? 'triangle' : 'sine';
      o.frequency.setValueAtTime(cf, now + j * 0.018);
      g.gain.setValueAtTime(j === 0 ? 0.105 : 0.055, now + j * 0.018);
      g.gain.exponentialRampToValueAtTime(0.0008, now + (starIdx === 2 ? 0.62 : 0.36));
      o.connect(g).connect(ctx.destination);
      o.start(now + j * 0.018);
      o.stop(now + 0.66);
    });
  }

  // Serene Rhodes-like ambient breathing chord pad (blossoms with upper octave shimmer during FEVER!)
  startAmbient() {
    if (!this.ambientEnabled || this.ambientTimer) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const chords = [
      [130.81, 196.0, 246.94, 329.63], // Cmaj7
      [110.0, 164.81, 220.0, 293.66],  // Am9
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 392.0],  // G6
    ];
    const playChord = () => {
      if (!this.ambientEnabled || !this.active || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const chord = chords[this.ambientStep++ % chords.length];
      const notes = this.fever ? [...chord, chord[2] * 2, chord[3] * 2] : chord;
      notes.forEach((f, idx) => {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = this.fever && idx >= 4 ? 'triangle' : 'sine';
        o.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(0.0005, now);
        g.gain.linearRampToValueAtTime(idx >= 4 ? 0.011 : (this.fever ? 0.019 : 0.015), now + 0.65);
        g.gain.exponentialRampToValueAtTime(0.0005, now + 3.4);
        o.connect(g).connect(this.ctx.destination);
        o.start(now);
        o.stop(now + 3.5);
      });
    };
    playChord();
    this.ambientTimer = setInterval(playChord, 3400);
  }

  stopAmbient() {
    if (this.ambientTimer) {
      clearInterval(this.ambientTimer);
      this.ambientTimer = null;
    }
  }
}
