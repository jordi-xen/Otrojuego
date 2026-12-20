'use strict';
/* =========================================================
   PATOS EN GUARDIA — música suave del menú
   Melodía tropical tranquila (kalimba, acordes, bajo y un
   poco de eco) generada en el navegador: no usa archivos.
   Suena en las pantallas del menú y se funde al entrar en partida.
   ========================================================= */
const MUSIC = {
  out: null, vol: null, dry: null, verb: null, timer: null, nextT: 0, step: 0, stopTimer: null, playing: false, mode: 'menu',
  BPM: 84,
  // acordes (8 compases) y melodía en pentatónica de Do
  CHORDS: [
    [[261.6, 329.6, 392.0], 130.8], [[220.0, 261.6, 329.6], 110.0], [[174.6, 220.0, 261.6], 87.3], [[196.0, 246.9, 293.7], 98.0],
    [[261.6, 329.6, 392.0], 130.8], [[164.8, 196.0, 246.9], 82.4], [[174.6, 220.0, 261.6], 87.3], [[196.0, 246.9, 293.7], 98.0],
  ],
  SCALE: [523.3, 587.3, 659.3, 784.0, 880.0, 1046.5],
  MELODY: [
    [4, -1, 2, -1, 3, -1, 2, 0], [-1, 4, -1, 2, 0, -1, -1, -1], [3, -1, 2, -1, 0, -1, 2, -1], [1, -1, 3, -1, 4, -1, 3, -1],
    [5, -1, 4, -1, 2, -1, 3, -1], [2, -1, -1, 1, 0, -1, -1, -1], [3, -1, 2, 0, -1, 2, -1, 3], [1, -1, -1, -1, -1, -1, -1, -1],
  ],

  setup() {
    if (this.out) return true;
    if (!SFX.ac) return false;
    const ac = SFX.ac;
    this.out = ac.createGain(); this.out.gain.value = 0; this.out.connect(SFX.master);     // fundido de entrada/salida
    this.vol = ac.createGain(); this.vol.gain.value = 0.6; this.vol.connect(this.out);     // volumen de la música (ajustes)
    this.dry = ac.createGain(); this.dry.gain.value = 0.85; this.dry.connect(this.vol);
    // eco suave (reverberación generada)
    const len = Math.floor(ac.sampleRate * 2.4), ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    this.verb = ac.createConvolver(); this.verb.buffer = ir;
    const wet = ac.createGain(); wet.gain.value = 0.32; this.verb.connect(wet); wet.connect(this.vol);
    return true;
  },
  note(type, f, t, dur, vol, atk = 0.01, send = 0.4, filt = 0) {
    const ac = SFX.ac, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + atk); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let n = o;
    if (filt) { const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = filt; o.connect(fl); n = fl; }
    n.connect(g); g.connect(this.dry);
    if (send) { const s = ac.createGain(); s.gain.value = send; g.connect(s); s.connect(this.verb); }
    o.start(t); o.stop(t + dur + 0.05);
  },
  kalimba(f, t, v) { this.note('sine', f, t, 1.3, v, 0.004, 0.5); this.note('sine', f * 4.02, t, 0.16, v * 0.22, 0.002, 0.3); this.note('triangle', f * 2, t, 0.35, v * 0.12, 0.003, 0.2); },
  pad(fs, t, dur) { for (const f of fs) { this.note('triangle', f, t, dur, 0.03, 0.7, 0.6, 900); this.note('sine', f * 1.006, t, dur, 0.025, 0.9, 0.6); } },
  bass(f, t, v) { this.note('sine', f, t, 0.9, v, 0.02, 0.1, 400); },
  shaker(t, v) {
    if (!SFX.noise) return;
    const ac = SFX.ac, s = ac.createBufferSource(); s.buffer = SFX.noise;
    const f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 6500;
    const g = ac.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    s.connect(f); f.connect(g); g.connect(this.dry); s.start(t); s.stop(t + 0.08);
  },
  schedule(step, t) {
    const bar = Math.floor(step / 8) % 8, sub = step % 8, barLen = 60 / this.BPM * 4;
    const [chord, root] = this.CHORDS[bar];
    if (this.mode === 'game') { this.scheduleGame(step, t, bar, sub, chord, root, barLen); return; }
    if (sub === 0) { this.pad(chord, t, barLen * 1.15); this.bass(root, t, 0.11); }
    if (sub === 4) this.bass(root * 1.5, t, 0.06);
    const m = this.MELODY[bar][sub];
    if (m >= 0) this.kalimba(this.SCALE[m], t, 0.085);
    if (sub % 2 === 1) this.shaker(t, 0.012);
    // segunda vuelta: arpegio suave encima
    if (Math.floor(step / 64) % 2 === 1 && sub % 2 === 0) this.kalimba(chord[(sub / 2) % 3] * 2, t + 0.02, 0.03);
  },
  /* versión de partida: más rápida y con ritmo (bombo, palmas, marimba) */
  kick(t, v) {
    const ac = SFX.ac, o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    o.connect(g); g.connect(this.dry); o.start(t); o.stop(t + 0.22);
  },
  clap(t, v) {
    if (!SFX.noise) return;
    const ac = SFX.ac, s = ac.createBufferSource(); s.buffer = SFX.noise;
    const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1600; f.Q.value = 0.8;
    const g = ac.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    s.connect(f); f.connect(g); g.connect(this.dry);
    const sg = ac.createGain(); sg.gain.value = 0.35; g.connect(sg); sg.connect(this.verb);
    s.start(t); s.stop(t + 0.15);
  },
  marimba(f, t, v) { this.note('sine', f, t, 0.45, v, 0.003, 0.25); this.note('sine', f * 3.9, t, 0.06, v * 0.25, 0.002, 0.1); },
  scheduleGame(step, t, bar, sub, chord, root, barLen) {
    if (sub === 0) this.pad(chord, t, barLen * 1.05);
    if (sub % 2 === 0) this.bass(sub % 4 === 0 ? root : root * 1.5, t, 0.1);
    if (sub === 0 || sub === 4 || sub === 7) this.kick(t, 0.22);
    if (sub === 2 || sub === 6) this.clap(t, 0.07);
    this.shaker(t, sub % 2 ? 0.016 : 0.009);
    const m = this.MELODY[bar][sub];
    if (m >= 0) this.marimba(this.SCALE[m], t, 0.075);
    if (sub % 2 === 1) this.marimba(chord[((sub - 1) / 2) % 3] * 2, t, 0.03);
  },
  setMode(m) {
    if (this.mode === m) return;
    this.mode = m; this.BPM = m === 'game' ? 112 : 84;
    if (this.timer && SFX.ac) {
      const now = SFX.ac.currentTime, g = this.out.gain;
      this.step = 0; this.nextT = now + 0.18;
      if (this.playing) { g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(0, now + 0.12); g.linearRampToValueAtTime(1, now + 1.2); }
    }
  },
  tick() {
    const ac = SFX.ac;
    while (this.nextT < ac.currentTime + 0.3) {
      this.schedule(this.step, this.nextT);
      this.nextT += 60 / this.BPM / 2;
      this.step = (this.step + 1) % 128;
    }
  },
  fade(target, secs) {
    const g = this.out.gain, now = SFX.ac.currentTime;
    g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(target, now + secs);
  },
  start() {
    if (!this.setup()) return;
    clearTimeout(this.stopTimer); this.stopTimer = null;
    if (!this.timer) {
      this.nextT = SFX.ac.currentTime + 0.12; this.step = 0;
      this.timer = setInterval(() => this.tick(), 90);
    }
    if (!this.playing) { this.playing = true; this.fade(1, 2.0); }
  },
  stop() {
    if (!this.out || !this.playing) return;
    this.playing = false; this.fade(0, 1.0);
    clearTimeout(this.stopTimer);
    this.stopTimer = setTimeout(() => { if (!this.playing) { clearInterval(this.timer); this.timer = null; } }, 1200);
  },
  /* decide si debe sonar según los ajustes y la pantalla actual */
  update() {
    if (!SFX.ac) return;
    const inGame = typeof curScreen !== 'undefined' && curScreen === 'scrGame';
    if (this.setup()) this.vol.gain.setTargetAtTime(SETTINGS.musicVol * (inGame ? 0.75 : 1), SFX.ac.currentTime, 0.05);
    const want = inGame ? SETTINGS.gameMusic : SETTINGS.music;
    this.setMode(inGame ? 'game' : 'menu');
    if (want) this.start(); else this.stop();
  },
};
