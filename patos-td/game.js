'use strict';
/* =========================================================
   PATOS EN GUARDIA — motor del juego
   ========================================================= */
const W = 960, H = 640, PATH_W = 46, TR = 22, STEP = 1 / 60, WIN_ROUND = 40, TAU = Math.PI * 2;
const $ = s => document.querySelector(s);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rand = (a, b) => a + Math.random() * (b - a);
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const shadeCache = {};
function shade(hex, amt) {
  const k = hex + amt; if (shadeCache[k]) return shadeCache[k];
  let c = hex.replace('#', ''); if (c.length === 3) c = c.split('').map(ch => ch + ch).join('');
  const n = parseInt(c, 16); const f = v => amt < 0 ? Math.round(v * (1 + amt)) : Math.round(v + (255 - v) * amt);
  return (shadeCache[k] = `rgb(${f(n >> 16 & 255)},${f(n >> 8 & 255)},${f(n & 255)})`);
}
function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }

/* ---------- Valores derivados de enemigos ---------- */
const RBE = {}, DEATHS = {};
function calcRbe(t) {
  if (RBE[t]) return RBE[t];
  const T = ENEMIES[t]; let r = T.hp, d = 1;
  for (const k of T.kids) { r += calcRbe(k); d += DEATHS[k]; }
  DEATHS[t] = d; return (RBE[t] = r);
}
Object.keys(ENEMIES).forEach(calcRbe);
const DUCK_SC = 1.35;
const PROJ_R = { pan: 6, baguette: 8, pluma: 5, shuriken: 7, huevo: 7, magia: 6, bala: 6, balaFuego: 7, fuego: 8 };
const FIREBALL = { proj: 'fuego', splash: 50, splashMax: 15, dmg: 2, armor: true, burn: 1, burnT: 3, speed: 420, pierce: 1, shots: 1 };
const MODES = [['first', 'Primero'], ['last', 'Último'], ['strong', 'Fuerte'], ['close', 'Cerca']];

/* ---------- Audio sintetizado ---------- */
const SFX = {
  ac: null, master: null, on: true, last: {},
  init() {
    if (this.ac) { if (this.ac.state === 'suspended') this.ac.resume(); return; }
    try {
      this.ac = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ac.createGain(); this.master.gain.value = 0.45; this.master.connect(this.ac.destination);
      this.bus = this.ac.createGain(); this.bus.connect(this.master);   // bus de efectos (volumen propio)
      const len = this.ac.sampleRate * 0.5; this.noise = this.ac.createBuffer(1, len, this.ac.sampleRate);
      const d = this.noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { this.ac = null; }
    if (this.ac && typeof onAudioReady === 'function') onAudioReady();
  },
  tone(type, f1, f2, dur, vol, delay = 0, filter = 0) {
    const ac = this.ac, t = ac.currentTime + delay;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let n = o;
    if (filter) { const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = filter; f.Q.value = 3; o.connect(f); n = f; }
    n.connect(g); g.connect(this.bus); o.start(t); o.stop(t + dur + 0.02);
  },
  burst(dur, vol, freq) {
    const ac = this.ac, t = ac.currentTime;
    const s = ac.createBufferSource(); s.buffer = this.noise;
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(80, t + dur);
    const g = ac.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.bus); s.start(t); s.stop(t + dur);
  },
  play(n) {
    if (!this.on || !this.ac) return;
    const now = performance.now(), gap = { pop: 35, clink: 70, boom: 70, shoot: 55, freeze: 90, zap: 60 }[n] || 20;
    if (now - (this.last[n] || 0) < gap) return; this.last[n] = now;
    switch (n) {
      case 'pop': this.tone('sine', rand(600, 950), 140, 0.07, 0.07); break;
      case 'quack': this.tone('sawtooth', 560, 360, 0.13, 0.12, 0, 1100); this.tone('sawtooth', 540, 330, 0.1, 0.08, 0.14, 1000); break;
      case 'boom': this.burst(0.35, 0.32, 1200); break;
      case 'freeze': this.tone('triangle', 1600, 2600, 0.18, 0.05); this.tone('sine', 2400, 3200, 0.12, 0.035, 0.05); break;
      case 'zap': this.tone('square', 900, 200, 0.09, 0.04); this.burst(0.08, 0.1, 4000); break;
      case 'coin': this.tone('square', 988, 988, 0.06, 0.035); this.tone('square', 1319, 1319, 0.12, 0.035, 0.06); break;
      case 'leak': this.tone('sine', 240, 70, 0.35, 0.2); break;
      case 'clink': this.tone('square', 2200, 1800, 0.03, 0.025); break;
      case 'round': [523, 659, 784].forEach((f, i) => this.tone('triangle', f, f, 0.14, 0.08, i * 0.09)); break;
      case 'win': [523, 659, 784, 1047].forEach((f, i) => this.tone('triangle', f, f, 0.25, 0.1, i * 0.14)); break;
      case 'lose': [392, 330, 262, 196].forEach((f, i) => this.tone('triangle', f, f * 0.97, 0.3, 0.1, i * 0.2)); break;
      case 'buy': this.tone('triangle', 660, 990, 0.1, 0.07); break;
      case 'upgrade': [660, 880, 1175].forEach((f, i) => this.tone('triangle', f, f, 0.1, 0.06, i * 0.06)); break;
      case 'sell': this.tone('triangle', 800, 400, 0.12, 0.07); break;
      case 'shoot': this.tone('sine', 420, 260, 0.05, 0.02); break;
      case 'error': this.tone('square', 180, 150, 0.12, 0.04); break;
      case 'ability': this.tone('sawtooth', 200, 800, 0.4, 0.08, 0, 900); this.burst(0.4, 0.15, 2500); break;
    }
  },
};

/* ---------- Camino ---------- */
let PATH = null;
function buildPath(pts) {
  const segs = []; let tot = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], len = Math.hypot(x2 - x1, y2 - y1);
    segs.push({ x1, y1, x2, y2, len, start: tot, ang: Math.atan2(y2 - y1, x2 - x1) }); tot += len;
  }
  return { pts, segs, total: tot };
}
function posAt(d) {
  const s = PATH.segs; let i = 0;
  while (i < s.length - 1 && d > s[i].start + s[i].len) i++;
  const g = s[i], t = clamp((d - g.start) / g.len, 0, 1);
  return { x: g.x1 + (g.x2 - g.x1) * t, y: g.y1 + (g.y2 - g.y1) * t, ang: g.ang };
}
function distSeg(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1, l = dx * dx + dy * dy;
  const t = l ? clamp(((px - x1) * dx + (py - y1) * dy) / l, 0, 1) : 0;
  return Math.hypot(px - x1 - dx * t, py - y1 - dy * t);
}
function distToPts(pts, x, y) { let m = 1e9; for (let i = 0; i < pts.length - 1; i++) m = Math.min(m, distSeg(x, y, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1])); return m; }
function inWater(map, x, y, m = 0) {
  for (const w of map.water) {
    if (w.t === 'e') {
      const rx = w.rx - m, ry = w.ry - m; if (rx <= 0 || ry <= 0) continue;
      const dx = (x - w.x) / rx, dy = (y - w.y) / ry; if (dx * dx + dy * dy <= 1) return true;
    } else if (x >= w.x + m && x <= w.x + w.w - m && y >= w.y + m && y <= w.y + w.h - m) return true;
  }
  return false;
}
function waterShape(x, w, grow) { if (w.t === 'e') x.moveTo(w.x + w.rx + grow, w.y), x.ellipse(w.x, w.y, w.rx + grow, w.ry + grow, 0, 0, TAU); else x.rect(w.x - grow, w.y - grow, w.w + grow * 2, w.h + grow * 2); }

/* ---------- Fondo del mapa (pre-renderizado) ---------- */
function paintMap(x, map) {
  const rng = mulberry32(map.seed), pts = map.path, trees = [];
  // césped vivo con degradado
  const gg = x.createRadialGradient(W * 0.5, H * 0.45, 60, W * 0.5, H * 0.5, W * 0.75);
  gg.addColorStop(0, '#a6e34f'); gg.addColorStop(0.6, '#8cd13f'); gg.addColorStop(1, '#6fb52f');
  x.fillStyle = gg; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) {
    x.globalAlpha = 0.28; x.fillStyle = i % 3 === 0 ? '#bdf06a' : i % 3 === 1 ? '#7cc536' : '#99db48';
    x.beginPath(); x.ellipse(rng() * W, rng() * H, 12 + rng() * 46, 7 + rng() * 22, rng() * 3, 0, TAU); x.fill();
  }
  x.globalAlpha = 0.55; x.strokeStyle = '#6aad2c'; x.lineWidth = 1.6;
  for (let i = 0; i < 420; i++) {
    const a = rng() * W, b = rng() * H; x.beginPath();
    x.moveTo(a, b); x.lineTo(a - 2, b - 6); x.moveTo(a, b); x.lineTo(a + 1, b - 7); x.moveTo(a, b); x.lineTo(a + 3, b - 5); x.stroke();
  }
  x.globalAlpha = 1;
  // agua
  for (const w of map.water) {
    x.fillStyle = 'rgba(0,0,0,.12)'; x.beginPath(); waterShape(x, w, 12); x.fill();
    x.fillStyle = map.sand; x.beginPath(); waterShape(x, w, 9); x.fill();
    const cx = w.t === 'e' ? w.x : W / 2, cy = w.t === 'e' ? w.y : w.y + w.h / 2, rad = w.t === 'e' ? Math.max(w.rx, w.ry) : w.h;
    const g = x.createRadialGradient(cx, cy - rad * 0.2, 4, cx, cy, rad * 1.1); g.addColorStop(0, map.water1); g.addColorStop(1, map.water2);
    x.fillStyle = g; x.beginPath(); waterShape(x, w, 0); x.fill();
    x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 2.5; x.beginPath(); waterShape(x, w, -4); x.stroke();
  }
  // camino de adoquines
  const trace = () => { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); };
  x.lineJoin = 'round'; x.lineCap = 'round';
  x.save(); x.translate(0, 4); trace(); x.strokeStyle = 'rgba(30,60,10,.28)'; x.lineWidth = PATH_W + 14; x.stroke(); x.restore();
  trace(); x.strokeStyle = '#6f777e'; x.lineWidth = PATH_W + 10; x.stroke();
  trace(); x.strokeStyle = '#8e969d'; x.lineWidth = PATH_W + 2; x.stroke();
  const P = buildPath(pts), stoneCols = ['#c9ced3', '#bfc5cb', '#d5d9dd', '#b6bcc2', '#cdd2c8'];
  for (let d = -10, row = 0; d < P.total + 10; d += 14, row++) {
    const s = P.segs.find(g => d <= g.start + g.len) || P.segs[P.segs.length - 1];
    const t = clamp((d - s.start) / s.len, 0, 1), bx = s.x1 + (s.x2 - s.x1) * t, by = s.y1 + (s.y2 - s.y1) * t;
    const lanes = row % 2 ? [-11.5, 11.5] : [-15.5, 0, 15.5];
    for (const off of lanes) {
      const w2 = row % 2 ? 21 : 13, px = bx - Math.sin(s.ang) * (off + (rng() - 0.5) * 1.5), py = by + Math.cos(s.ang) * (off + (rng() - 0.5) * 1.5);
      x.save(); x.translate(px, py); x.rotate(s.ang + (rng() - 0.5) * 0.25);
      const sw = 11 + rng() * 2, sh = w2 - 1 + rng() * 2;
      x.fillStyle = '#7c848b'; rr(x, -sw / 2, -sh / 2 + 1.5, sw, sh, 4); x.fill();
      x.fillStyle = stoneCols[Math.floor(rng() * stoneCols.length)]; rr(x, -sw / 2, -sh / 2, sw, sh - 1.5, 4); x.fill();
      x.fillStyle = 'rgba(255,255,255,.35)'; rr(x, -sw / 2 + 2, -sh / 2 + 1.5, sw - 5, 3, 1.5); x.fill();
      x.restore();
    }
  }
  // puentes donde el camino cruza el agua
  x.save(); x.beginPath(); map.water.forEach(w => waterShape(x, w, 2)); x.clip();
  trace(); x.strokeStyle = '#5c3a1c'; x.lineWidth = PATH_W + 10; x.stroke();
  trace(); x.strokeStyle = '#a8743f'; x.lineWidth = PATH_W + 2; x.stroke();
  trace(); x.strokeStyle = '#6e4523'; x.lineWidth = PATH_W + 2; x.setLineDash([2.5, 8]); x.lineCap = 'butt'; x.stroke(); x.setLineDash([]); x.lineCap = 'round';
  x.restore();
  // juncos y nenúfares
  for (const w of map.water) {
    const n = w.t === 'e' ? 9 : 26;
    for (let i = 0; i < n; i++) {
      let px, py;
      if (w.t === 'e') { const a = rng() * TAU; px = w.x + Math.cos(a) * (w.rx + 4); py = w.y + Math.sin(a) * (w.ry + 4); }
      else { px = rng() * W; py = rng() < 0.5 ? w.y - 2 : w.y + w.h + 2; }
      if (distToPts(pts, px, py) < PATH_W) continue;
      for (let k = 0; k < 3; k++) {
        const bx = px + (k - 1) * 3, h = 12 + rng() * 8;
        x.strokeStyle = '#3f7a2c'; x.lineWidth = 2; x.beginPath(); x.moveTo(bx, py); x.lineTo(bx + (k - 1) * 2, py - h); x.stroke();
        if (k === 1) { x.fillStyle = '#7a4a25'; x.beginPath(); x.ellipse(bx, py - h, 2.2, 4.5, 0, 0, TAU); x.fill(); }
      }
    }
    const pads = w.t === 'e' ? 5 : 14;
    for (let i = 0; i < pads; i++) {
      let px, py, tries = 0;
      do { px = w.t === 'e' ? w.x + (rng() - 0.5) * w.rx * 1.6 : rng() * W; py = w.t === 'e' ? w.y + (rng() - 0.5) * w.ry * 1.6 : w.y + 12 + rng() * (w.h - 24); tries++; }
      while ((!inWater(map, px, py, 10) || distToPts(pts, px, py) < PATH_W) && tries < 20);
      if (tries >= 20) continue;
      const r = 6 + rng() * 5, a = rng() * TAU;
      x.fillStyle = '#4caf50'; x.strokeStyle = '#2e7d32'; x.lineWidth = 1.2;
      x.beginPath(); x.moveTo(px, py); x.arc(px, py, r, a + 0.35, a + TAU - 0.35); x.closePath(); x.fill(); x.stroke();
      if (rng() < 0.3) { x.fillStyle = '#ff8fb1'; x.beginPath(); x.arc(px + 2, py - 1, 2.6, 0, TAU); x.fill(); }
    }
  }
  // rocas y flores
  for (let i = 0; i < 70; i++) {
    const px = rng() * W, py = rng() * H;
    if (distToPts(pts, px, py) < PATH_W / 2 + 6 || inWater(map, px, py, -10)) continue;
    if (i < 10) {
      x.fillStyle = 'rgba(0,0,0,.15)'; x.beginPath(); x.ellipse(px + 2, py + 3, 8, 5, 0, 0, TAU); x.fill();
      x.fillStyle = '#9aa0a6'; x.beginPath(); x.ellipse(px, py, 8, 6, rng(), 0, TAU); x.fill();
      x.fillStyle = '#c3c8cc'; x.beginPath(); x.ellipse(px - 2, py - 2, 3.5, 2.2, 0, 0, TAU); x.fill();
    } else {
      const col = ['#ffffff', '#ffe066', '#ff8fab', '#bdb2ff'][i % 4];
      x.fillStyle = col; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; x.beginPath(); x.arc(px + Math.cos(a) * 2.6, py + Math.sin(a) * 2.6, 2, 0, TAU); x.fill(); }
      x.fillStyle = '#f4a261'; x.beginPath(); x.arc(px, py, 1.6, 0, TAU); x.fill();
    }
  }
  // árboles (obstáculos)
  for (let i = 0, tries = 0; i < 11 && tries < 400; tries++) {
    const px = 20 + rng() * (W - 40), py = 20 + rng() * (H - 40), r = 17 + rng() * 9;
    if (distToPts(pts, px, py) < PATH_W / 2 + r + 6 || inWater(map, px, py, -r - 6)) continue;
    if (trees.some(t => Math.hypot(t.x - px, t.y - py) < t.r + r + 30)) continue;
    const end = pts[pts.length - 1]; if (Math.hypot(end[0] - px, end[1] - py) < 70) continue;
    trees.push({ x: px, y: py, r }); i++;
    x.fillStyle = 'rgba(0,0,0,.2)'; x.beginPath(); x.ellipse(px + 5, py + 7, r, r * 0.8, 0, 0, TAU); x.fill();
    const blobs = [[0, 0, 1], [-0.45, -0.2, 0.65], [0.45, -0.25, 0.6], [0.1, 0.4, 0.6]];
    for (const [ox, oy, s] of blobs) { x.fillStyle = '#2f7d32'; x.beginPath(); x.arc(px + ox * r, py + oy * r, r * s, 0, TAU); x.fill(); }
    for (const [ox, oy, s] of blobs) { x.fillStyle = '#43a047'; x.beginPath(); x.arc(px + ox * r - 2, py + oy * r - 3, r * s * 0.72, 0, TAU); x.fill(); }
    x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.arc(px - r * 0.3, py - r * 0.35, r * 0.28, 0, TAU); x.fill();
  }
  // margaritas
  for (let i = 0; i < 60; i++) {
    const cx = rng() * W, cy = rng() * H;
    for (let k = 0; k < 1 + Math.floor(rng() * 3); k++) {
      const px = cx + (rng() - 0.5) * 24, py = cy + (rng() - 0.5) * 18;
      if (distToPts(pts, px, py) < PATH_W / 2 + 8 || inWater(map, px, py, -12)) continue;
      x.fillStyle = '#ffffff'; x.strokeStyle = 'rgba(80,110,40,.5)'; x.lineWidth = 0.8;
      for (let p = 0; p < 6; p++) { const a = p / 6 * TAU; x.beginPath(); x.ellipse(px + Math.cos(a) * 3.6, py + Math.sin(a) * 3.6, 2.8, 1.8, a, 0, TAU); x.fill(); x.stroke(); }
      x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(px, py, 2.2, 0, TAU); x.fill();
    }
  }
  // borde de selva: hojas grandes que asoman por los bordes
  const leafCols = ['#1f7a2a', '#2e9a36', '#3fb544', '#26883a', '#48c24e'];
  const end = pts[pts.length - 1];
  const leaf = (px, py, ang, len, wid, col) => {
    x.save(); x.translate(px, py); x.rotate(ang);
    x.fillStyle = 'rgba(0,30,0,.25)'; x.beginPath(); x.moveTo(0, 4); x.quadraticCurveTo(len * 0.5, -wid + 4, len, 4); x.quadraticCurveTo(len * 0.5, wid + 4, 0, 4); x.fill();
    x.fillStyle = col; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(len * 0.5, -wid, len, 0); x.quadraticCurveTo(len * 0.5, wid, 0, 0); x.fill();
    x.strokeStyle = 'rgba(255,255,255,.3)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(2, 0); x.lineTo(len * 0.92, 0); x.stroke();
    x.strokeStyle = 'rgba(0,40,0,.35)'; x.lineWidth = 1;
    for (let k = 1; k < 5; k++) { const lx = len * k / 5.5; x.beginPath(); x.moveTo(lx, 0); x.lineTo(lx + len * 0.08, -wid * 0.55); x.moveTo(lx, 0); x.lineTo(lx + len * 0.08, wid * 0.55); x.stroke(); }
    x.restore();
  };
  const per = 2 * (W + H);
  for (let s = 0; s < per; s += 34 + rng() * 18) {
    let px, py, inward;
    if (s < W) { px = s; py = -6; inward = Math.PI / 2; }
    else if (s < W + H) { px = W + 6; py = s - W; inward = Math.PI; }
    else if (s < 2 * W + H) { px = W - (s - W - H); py = H + 6; inward = -Math.PI / 2; }
    else { px = -6; py = H - (s - 2 * W - H); inward = 0; }
    if (Math.hypot(end[0] - px, end[1] - py) < 90) continue;
    const n = 2 + Math.floor(rng() * 3);
    for (let k = 0; k < n; k++) {
      leaf(px + (rng() - 0.5) * 20, py + (rng() - 0.5) * 20, inward + (rng() - 0.5) * 1.6, 34 + rng() * 34, 10 + rng() * 9, leafCols[Math.floor(rng() * leafCols.length)]);
    }
  }
  return trees;
}
function renderBg(map, cw, ch) {
  const c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const x = c.getContext('2d'); x.scale(cw / W, ch / H);
  const trees = paintMap(x, map); return { canvas: c, trees };
}

/* ---------- Dibujo: patos ---------- */
function drawDuck(x, cx, cy, ang, def, sc = 1, tiers = [0, 0]) {
  const L = def.look, body = L.body, dark = shade(body, -0.55);
  x.save(); x.translate(cx, cy); x.scale(sc, sc);
  if (L.acc === 'pirate') {
    x.save(); x.rotate(ang);
    x.fillStyle = 'rgba(0,40,60,.25)'; x.beginPath(); x.ellipse(2, 5, 30, 16, 0, 0, TAU); x.fill();
    x.fillStyle = '#8b5a2b'; x.strokeStyle = '#4a2a10'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(-24, -13); x.lineTo(12, -13); x.quadraticCurveTo(32, 0, 12, 13); x.lineTo(-24, 13); x.quadraticCurveTo(-28, 0, -24, -13); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#b07b45'; rr(x, -21, -9, 32, 18, 4); x.fill();
    x.fillStyle = '#2b2b2b'; const n = tiers[0] >= 1 ? 3 : 2;
    for (let i = 0; i < n; i++) { const bx = -16 + i * 10; x.fillRect(bx, -17, 6, 5); x.fillRect(bx, 12, 6, 5); }
    x.restore();
  } else {
    x.fillStyle = 'rgba(0,0,0,.2)'; x.beginPath(); x.ellipse(1, 5, 17, 12, 0, 0, TAU); x.fill();
  }
  if (Math.max(tiers[0], tiers[1]) >= 3) {
    x.strokeStyle = 'rgba(255,200,0,.9)'; x.lineWidth = 3; x.beginPath(); x.arc(0, 0, L.acc === 'pirate' ? 30 : 21, 0, TAU); x.stroke();
  }
  x.rotate(ang);
  // luz fija desde arriba a la izquierda, aunque el pato gire
  const lc = Math.cos(-ang), ls = Math.sin(-ang), lx = -7 * lc + 7 * ls, ly = -7 * ls - 7 * lc;
  const bodyG = x.createRadialGradient(lx, ly, 1, 0, 0, 17); bodyG.addColorStop(0, shade(body, 0.55)); bodyG.addColorStop(0.55, body); bodyG.addColorStop(1, shade(body, -0.3));
  const headG = x.createRadialGradient(8 + lx * 0.5, ly * 0.5, 0.5, 8, 0, 9); headG.addColorStop(0, shade(L.head, 0.6)); headG.addColorStop(0.6, L.head); headG.addColorStop(1, shade(L.head, -0.28));
  x.fillStyle = bodyG; x.strokeStyle = dark; x.lineWidth = 2.2;
  x.beginPath(); x.moveTo(-10, -5); x.lineTo(-19, 0); x.lineTo(-10, 5); x.closePath(); x.fill(); x.stroke();
  x.beginPath(); x.ellipse(-1, 0, 13, 10.5, 0, 0, TAU); x.fill(); x.stroke();
  x.fillStyle = shade(body, -0.14);
  x.beginPath(); x.ellipse(-3, -7, 8.5, 3.6, -0.15, 0, TAU); x.fill(); x.stroke();
  x.beginPath(); x.ellipse(-3, 7, 8.5, 3.6, 0.15, 0, TAU); x.fill(); x.stroke();
  x.fillStyle = headG; x.beginPath(); x.arc(8, 0, 7.5, 0, TAU); x.fill(); x.stroke();
  const bk = x.createLinearGradient(12, -3, 12, 3); bk.addColorStop(0, '#ffc04d'); bk.addColorStop(1, '#f08a00');
  x.fillStyle = bk; x.strokeStyle = '#9a4f00'; x.lineWidth = 1.6; x.beginPath(); x.ellipse(15.5, 0, 5, 3.4, 0, 0, TAU); x.fill(); x.stroke();
  for (const s of [-1, 1]) {
    x.fillStyle = '#fff'; x.strokeStyle = 'rgba(40,20,0,.6)'; x.lineWidth = 0.8; x.beginPath(); x.arc(10, 3.4 * s, 2.5, 0, TAU); x.fill(); x.stroke();
    x.fillStyle = '#141414'; x.beginPath(); x.arc(10.8, 3.4 * s, 1.45, 0, TAU); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.arc(10.3, 3.4 * s - 0.6, 0.55, 0, TAU); x.fill();
  }
  switch (L.acc) {
    case 'bread':
      x.fillStyle = tiers[0] >= 2 ? '#d9a050' : '#c98a3c'; x.strokeStyle = '#8a5a22'; x.lineWidth = 1.2;
      if (tiers[0] >= 2) { x.beginPath(); x.ellipse(19, 0, 4, 11, 0, 0, TAU); x.fill(); x.stroke(); }
      else { rr(x, 16, -5, 7, 10, 3); x.fill(); x.stroke(); }
      if (tiers[1] >= 1) { x.fillStyle = '#1b1b1b'; x.fillRect(9, -6, 4, 4.5); x.fillRect(9, 1.5, 4, 4.5); x.fillRect(10, -2, 2, 4); }
      break;
    case 'ninja':
      x.strokeStyle = '#e63946'; x.lineWidth = 2.4; x.beginPath(); x.arc(8, 0, 6.8, 0, TAU); x.stroke();
      x.beginPath(); x.moveTo(1, 0); x.lineTo(-7, -5); x.moveTo(1, 0); x.lineTo(-6, 4); x.stroke();
      break;
    case 'helmet':
      x.fillStyle = '#41592a'; x.beginPath(); x.arc(7, 0, 7.6, Math.PI * 0.45, Math.PI * 1.55); x.closePath(); x.fill();
      x.fillStyle = 'rgba(255,255,255,.25)'; x.beginPath(); x.arc(5, -2, 2.5, 0, TAU); x.fill();
      x.fillStyle = '#fffaf0'; x.strokeStyle = '#c9b89a'; x.lineWidth = 1; x.beginPath(); x.ellipse(-4, 0, 4, 3, 0, 0, TAU); x.fill(); x.stroke();
      break;
    case 'ice':
      x.strokeStyle = '#ffffff'; x.lineWidth = 1.6;
      for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI; x.beginPath(); x.moveTo(-2 - Math.cos(a) * 5, -Math.sin(a) * 5); x.lineTo(-2 + Math.cos(a) * 5, Math.sin(a) * 5); x.stroke(); }
      x.strokeStyle = 'rgba(127,211,255,.8)'; x.lineWidth = 1; x.beginPath(); x.arc(-1, 0, 15, 0, TAU); x.stroke();
      break;
    case 'wizard':
      x.fillStyle = '#4b2a8a'; x.beginPath(); x.arc(7, 0, 8.6, 0, TAU); x.fill();
      x.fillStyle = '#6a40b8'; x.beginPath(); x.arc(7, 0, 5.2, 0, TAU); x.fill();
      x.fillStyle = '#ffd166'; star(x, 7, 0, 3.4, 1.4, 5);
      break;
    case 'chef':
      x.fillStyle = '#ffffff'; x.strokeStyle = '#d8d8d8'; x.lineWidth = 1;
      for (const [a, b, r] of [[5, -3.5, 4], [5, 3.5, 4], [2, 0, 4.4], [9, 0, 3.8]]) { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); x.stroke(); }
      break;
    case 'goggles':
      x.strokeStyle = '#2b2b2b'; x.lineWidth = 1.8; x.beginPath(); x.arc(8, 0, 7, Math.PI * 0.6, Math.PI * 1.4); x.stroke();
      x.fillStyle = '#7fd6ff'; x.lineWidth = 1.4;
      x.beginPath(); x.arc(11, -3.6, 2.7, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.arc(11, 3.6, 2.7, 0, TAU); x.fill(); x.stroke();
      x.strokeStyle = '#7a4a25'; x.lineWidth = 2; x.beginPath(); x.moveTo(26, 0); x.lineTo(21, 0); x.moveTo(26, 0); x.lineTo(29, -4); x.moveTo(26, 0); x.lineTo(29, 4); x.stroke();
      break;
    case 'pirate':
      x.fillStyle = '#1d1d1d'; x.beginPath(); x.moveTo(14, 0); x.lineTo(2, -9); x.lineTo(4, 0); x.lineTo(2, 9); x.closePath(); x.fill();
      x.fillStyle = '#fff'; x.beginPath(); x.arc(6, 0, 1.6, 0, TAU); x.fill();
      break;
  }
  x.restore();
}
function star(x, cx, cy, ro, ri, n) {
  x.beginPath();
  for (let i = 0; i < n * 2; i++) { const r = i % 2 ? ri : ro, a = i / (n * 2) * TAU - Math.PI / 2; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
  x.closePath(); x.fill();
}

/* ---------- Estado ---------- */
let G = null, BG = null, CLOCK = 0;
const cv = $('#cv'), ctx = cv.getContext('2d');
const VIEW = { scale: 1 };
const MOUSE = { x: -100, y: -100, in: false };
const price = c => Math.max(5, Math.round(c * (G ? G.diff.price : 1) / 5) * 5);
const sellValue = t => Math.floor(t.spent * 0.7);

function newGame(mapIdx, diffIdx) {
  const map = MAPS[mapIdx], diff = DIFFS[diffIdx];
  PATH = buildPath(map.path);
  BG = renderBg(map, W * 2, H * 2);
  G = {
    map, mapIdx, diffIdx, diff, money: diff.money, lives: diff.lives, maxLives: diff.lives,
    round: 0, roundActive: false, spawnQ: [], roundT: 0,
    enemies: [], towers: [], projs: [], effects: [], particles: [], texts: [], timers: [], phoenixes: [],
    speed: 1, paused: false, auto: false, autoT: 0, over: false, won: false, freeplay: false,
    nextId: 1, time: 0, shake: 0, sel: null, placing: null, hoverDef: null, trees: BG.trees, amb: makeAmbient(map),
  };
  onNewGame();
}

/* ---------- Vida ambiental: mariposas, libélulas y sombras de nubes ---------- */
function makeAmbient(map) {
  const a = { flies: [], clouds: [] };
  const cols = ['#ffd166', '#ff8fab', '#a0e7ff', '#ffffff', '#c3a6ff'];
  for (let i = 0; i < 7; i++) a.flies.push({ x: rand(0, W), y: rand(0, H), a: rand(0, TAU), c: cols[i % cols.length], drag: i >= 5, ph: rand(0, 6) });
  for (let i = 0; i < 3; i++) a.clouds.push({ x: rand(-200, W), y: rand(0, H), r: rand(90, 160), v: rand(8, 16) });
  return a;
}
function updateAmbient(dt) {
  const A = G.amb;
  for (const f of A.flies) {
    f.a += rand(-3, 3) * dt; f.ph += dt * (f.drag ? 30 : 14);
    const v = f.drag ? 60 : 28;
    f.x += Math.cos(f.a) * v * dt; f.y += Math.sin(f.a) * v * dt;
    if (f.x < -20) f.x = W + 20; if (f.x > W + 20) f.x = -20; if (f.y < -20) f.y = H + 20; if (f.y > H + 20) f.y = -20;
  }
  for (const c of A.clouds) { c.x += c.v * dt; if (c.x - c.r > W) { c.x = -c.r * 2; c.y = rand(0, H); } }
}
function drawAmbient(x, front) {
  const A = G.amb;
  if (!front) {
    for (const f of A.flies) {
      x.save(); x.translate(f.x, f.y); x.rotate(f.a);
      if (f.drag) {
        const w = Math.abs(Math.sin(f.ph)) * 0.6 + 0.4;
        x.fillStyle = 'rgba(200,240,255,.7)';
        x.beginPath(); x.ellipse(0, -5 * w, 2.5, 6 * w, 0.3, 0, TAU); x.ellipse(0, 5 * w, 2.5, 6 * w, -0.3, 0, TAU); x.fill();
        x.fillStyle = '#1fa2c9'; x.fillRect(-7, -1.2, 12, 2.4);
      } else {
        const w = Math.abs(Math.cos(f.ph));
        x.fillStyle = f.c; x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 0.8;
        x.beginPath(); x.ellipse(-1, -4 * w, 3.5, 4.5 * w + 0.3, 0, 0, TAU); x.ellipse(-1, 4 * w, 3.5, 4.5 * w + 0.3, 0, 0, TAU); x.fill(); x.stroke();
        x.fillStyle = '#333'; x.fillRect(-3, -0.8, 6, 1.6);
      }
      x.restore();
    }
  } else {
    x.fillStyle = 'rgba(20,40,30,.07)';
    for (const c of A.clouds) { x.beginPath(); x.ellipse(c.x, c.y, c.r, c.r * 0.6, 0, 0, TAU); x.ellipse(c.x + c.r * 0.6, c.y + 10, c.r * 0.7, c.r * 0.45, 0, 0, TAU); x.fill(); }
  }
}

/* ---------- Rondas ---------- */
const HAND_ROUNDS = {
  1: [['g', 20, 0.8, 0]],
  2: [['g', 30, 0.55, 0]],
  3: [['g', 20, 0.6, 0], ['b', 8, 0.9, 6]],
  4: [['b', 30, 0.5, 0], ['g', 15, 0.4, 3]],
  5: [['b', 25, 0.45, 0], ['m', 8, 0.9, 5]],
  6: [['m', 20, 0.6, 0], ['b', 20, 0.4, 2]],
  7: [['b', 30, 0.35, 0], ['q', 8, 0.9, 4]],
  8: [['m', 30, 0.4, 0], ['L', 4, 1.5, 6]],
  9: [['q', 20, 0.5, 0], ['m', 10, 0.6, 3]],
  10: [['L', 10, 0.9, 0], ['q', 20, 0.4, 4]],
  11: [['b', 15, 0.5, 0, true], ['m', 25, 0.4, 3]],
  12: [['q', 25, 0.35, 0], ['C', 3, 2, 4]],
  13: [['L', 25, 0.5, 0], ['m', 20, 0.3, 2]],
  14: [['m', 20, 0.4, 0, true], ['C', 8, 1.2, 5]],
  15: [['q', 35, 0.22, 0], ['L', 12, 0.6, 3], ['C', 4, 1.5, 8]],
};
const ROUND_TIPS = {
  11: '¡Atención! Llegan plagas CAMUFLADAS: necesitas patos que las detecten (Ninja, Escarcha o mejoras de visión).',
  12: '¡Caracoles acorazados! Solo los dañan explosiones, magia o mejoras especiales.',
  20: '¡Cuidado! El Rey Sapo se acerca al estanque...',
  40: '¡La Gran Garza viene a por los huevos! ¡Última ronda!',
};
function buildRound(r) {
  const groups = [];
  const add = (type, n, gap, start, camo) => groups.push({ type, n, gap, start, camo: !!camo });
  if (HAND_ROUNDS[r]) HAND_ROUNDS[r].forEach(g => add(...g));
  else {
    const rng = mulberry32(r * 9973 + 7);
    let target = 200 * Math.pow(1.12, r - 15);
    if (r > 40) target *= Math.pow(1.05, r - 40);
    const k = r - 16;
    const pool = [['b', Math.max(0.2, 3 - k * 0.15)], ['m', 3], ['q', 3 + k * 0.05], ['L', 2 + k * 0.12], ['C', 1 + k * 0.14]];
    const wsum = pool.reduce((a, p) => a + p[1], 0);
    let start = 0;
    for (let gi = 0; gi < 7 && target > 0; gi++) {
      let pick = rng() * wsum, type = 'b';
      for (const [t, w] of pool) { if ((pick -= w) <= 0) { type = t; break; } }
      const rb = RBE[type], chunk = Math.max(rb * 4, target * (0.25 + rng() * 0.25));
      const n = clamp(Math.round(chunk / rb), 3, 90);
      const gap = clamp((7 + rng() * 5) / n, 0.06, 0.9);
      const camo = r >= 18 && rng() < Math.min(0.45, 0.15 + (r - 18) * 0.015);
      add(type, n, gap, start, camo);
      target -= n * rb; start += 2 + rng() * 4;
    }
    const mid = start * 0.6;
    if (r % 10 === 0 && r >= 20 && r < 40) for (let i = 0; i < r / 10 - 1; i++) add('S', 1, 1, mid + i * 4);
    if (r === 35) add('S', 3, 3, mid);
    if (r === 40) { add('G', 1, 1, mid); add('S', 1, 1, mid + 8); }
    if (r > 40 && r % 5 === 0) add('G', Math.floor((r - 40) / 10) + 1, 6, mid);
    else if (r > 40) add('S', 1 + Math.floor((r - 40) / 4), 3, mid);
  }
  const q = [];
  for (const g of groups) for (let i = 0; i < g.n; i++) q.push({ t: g.start + i * g.gap, type: g.type, camo: g.camo });
  return q.sort((a, b) => a.t - b.t);
}
function startRound() {
  if (!G || G.roundActive || G.over) return;
  SFX.init();
  G.round++; G.spawnQ = buildRound(G.round); G.roundT = 0; G.roundActive = true; G.autoT = 0;
  for (const t of G.towers) {
    if (t.stats.income) { t.payLeft = Math.round(t.stats.income * (t.stats.incomeMult || 1)); t.payChunk = Math.ceil(t.payLeft / 5); t.payTimer = 1.5; }
  }
  SFX.play('round'); updateControls();
  const boss = G.spawnQ.find(s => ENEMIES[s.type].boss);
  if (boss) banner(`¡${ENEMIES[boss.type].name.toUpperCase()}!`, 'Se acerca un jefe', 'boss');
  else banner(`RONDA ${G.round}`, G.round === 1 ? '¡Que no lleguen al nido!' : '', 'round');
}
function endRound() {
  G.roundActive = false;
  const bonus = 80 + G.round * 5; G.money += bonus; bumpCash();
  if (G.round < WIN_ROUND || G.freeplay) banner('¡RONDA SUPERADA!', `+${bonus} monedas`, 'win');
  let bankTotal = 0;
  for (const t of G.towers) {
    if (t.payLeft > 0) { gain(t.payLeft, t.x, t.y - 20); t.payLeft = 0; }
    if (t.stats.bank) bankTotal += Math.min(300, Math.floor(G.money * 0.03));
  }
  if (bankTotal) { G.money += bankTotal; addText(W / 2, 90, `Intereses del banco +${bankTotal}`, '#b8f2a0', 18); }
  G.projs.length = 0; G.phoenixes.length = 0;
  saveBest();
  if (typeof addXP === 'function') { addXP(20 + G.round * 4); if (G.round % 10 === 0) { addEggs(1); toast('🥚 ¡Has ganado un huevo dorado!', 3); } }
  if (G.round >= WIN_ROUND && !G.won) {
    G.won = true; SFX.play('win'); confetti();
    const firstWin = !mapWon(G.mapIdx); setMapWon(G.mapIdx);
    const nextMap = MAPS[G.mapIdx + 1];
    const unlockTxt = firstWin && nextMap ? ` ¡Has desbloqueado ${nextMap.name}! 🔓` : '';
    showPanel('¡VICTORIA!', `Has resistido las ${WIN_ROUND} rondas en ${G.map.name}.${unlockTxt} ¿Te atreves con el modo libre?`,
      [['Modo libre', () => { G.freeplay = true; hidePanel(); }], ['Menú', showMenu]], 'win');
  } else {
    if (ROUND_TIPS[G.round + 1] && (typeof SETTINGS === 'undefined' || SETTINGS.tips)) toast(ROUND_TIPS[G.round + 1], 6);
    if (G.auto) G.autoT = 0.8;
  }
  updateControls();
}
function saveBest() {
  try {
    const k = `patosTD_best_${G.map.id}_${G.diffIdx}`;
    if ((+localStorage.getItem(k) || 0) < G.round) localStorage.setItem(k, G.round);
  } catch (e) { /* almacenamiento no disponible */ }
}
function mapWon(i) {
  const m = MAPS[i]; if (!m) return false;
  try { if (localStorage.getItem(`patosTD_win_${m.id}`)) return true; } catch (e) { /* nada */ }
  return getBest(m.id, m.diff) >= WIN_ROUND;
}
function setMapWon(i) { try { localStorage.setItem(`patosTD_win_${MAPS[i].id}`, '1'); } catch (e) { /* nada */ } }
function mapUnlocked(i) { return i === 0 || mapWon(i - 1); }
function getBest(mapId, diffIdx) { try { return +localStorage.getItem(`patosTD_best_${mapId}_${diffIdx}`) || 0; } catch (e) { return 0; } }

/* ---------- Enemigos ---------- */
function spawnEnemy(type, dist, camo, spdMult) {
  const T = ENEMIES[type];
  const hpMul = T.boss && G.round > 40 ? 1 + (G.round - 40) * 0.2 : 1;
  const e = {
    id: G.nextId++, type, T, hp: T.hp * hpMul, maxHp: T.hp * hpMul, dist: Math.max(0, dist), camo: !!camo && !T.boss,
    frozen: 0, frzImm: 0, perma: false, permaT: 0, slowT: 0, slowF: 1, burnT: 0, burnDps: 0, burnAcc: 0, flash: 0,
    wob: Math.random() * 6, spdMult: spdMult || (G.round > 30 ? 1 + (G.round - 30) * 0.02 : 1), x: 0, y: 0, ang: 0, dead: false,
  };
  const p = posAt(e.dist); e.x = p.x; e.y = p.y; e.ang = p.ang;
  G.enemies.push(e); return e;
}
const rbeOf = e => RBE[e.type] - e.T.hp + Math.ceil(e.hp);
function hurt(e, dmg, src) {
  if (e.dead || dmg <= 0) return;
  if (e.T.armored && !src.armor) { if (Math.random() < 0.25) { spark(e.x, e.y); SFX.play('clink'); } return; }
  if (e.T.boss && src.bossMult) dmg *= src.bossMult;
  e.hp -= dmg; e.flash = 0.07;
  if (e.hp <= 0) kill(e, -e.hp, src);
}
function kill(e, overflow, src) {
  e.dead = true;
  G.money += e.T.reward || 1;
  if (src && src.tower) src.tower.pops++;
  popFx(e);
  const kids = e.T.kids.map((k, i) => spawnEnemy(k, e.dist - i * 10, e.camo, e.spdMult));
  if (overflow > 0.001 && kids.length) hurt(kids[0], overflow, src);
  if (e.T.boss) { G.shake = 0.5; SFX.play('boom'); addText(e.x, e.y - 30, `¡${e.T.name} derrotado!`, '#ffe066', 20); }
}
function obliterate(e) { e.dead = true; G.money += DEATHS[e.type]; popFx(e); }
function applyFreeze(e, t, perma) {
  if (e.T.boss) applySlow(e, 0.5, t);
  else {
    // no se puede volver a congelar a una plaga ya congelada ni justo después de descongelarse:
    // así nunca se queda parada para siempre (antes podía bloquear la ronda)
    if (e.frozen > 0 || e.frzImm > 0) return;
    e.frozen = t; if (perma) e.perma = true;
  }
}
function applySlow(e, f, t) {
  if (e.T.boss) f = 1 - (1 - f) / 2;
  if (e.slowT <= 0 || f < e.slowF) e.slowF = f;
  e.slowT = Math.max(e.slowT, t);
}
function canSee(t, e) { return !e.camo || t.stats.camo; }
function enemySpeed(e) {
  if (e.frozen > 0) return 0;
  let v = e.T.spd * e.spdMult;
  if (e.slowT > 0) v *= e.slowF;
  if (e.permaT > 0) v *= 0.6;
  return v;
}
function updateEnemies(dt) {
  for (let i = 0; i < G.enemies.length; i++) {
    const e = G.enemies[i]; if (e.dead) continue;
    const v = enemySpeed(e);
    if (e.frozen > 0) {
      e.frozen -= dt;
      if (e.frozen <= 0) { e.frzImm = 1.2; if (e.perma) { e.permaT = 2.5; e.perma = false; } }
    } else if (e.frzImm > 0) e.frzImm -= dt;
    if (e.slowT > 0) { e.slowT -= dt; if (e.slowT <= 0) e.slowF = 1; }
    if (e.permaT > 0) e.permaT -= dt;
    if (e.flash > 0) e.flash -= dt;
    e.dist += v * dt;
    if (e.burnT > 0) {
      e.burnT -= dt; e.burnAcc += e.burnDps * dt;
      if (e.burnAcc >= 1) { const d = Math.floor(e.burnAcc); e.burnAcc -= d; hurt(e, d, { armor: true }); if (e.dead) continue; }
    }
    if (e.dist >= PATH.total) { leak(e); continue; }
    const p = posAt(e.dist); e.x = p.x; e.y = p.y; e.ang = p.ang;
  }
}
function leak(e) {
  e.dead = true;
  const lost = rbeOf(e);
  G.lives -= lost; G.shake = Math.max(G.shake, 0.2);
  SFX.play('leak');
  const end = PATH.pts[PATH.pts.length - 1];
  addText(end[0], end[1] - 30, `-${lost} 🥚`, '#ff8a80', 18);
  if (G.lives <= 0 && !G.over) gameOver();
}
function gameOver() {
  G.lives = 0; G.over = true; G.roundActive = false; saveBest(); SFX.play('lose');
  showPanel('¡SE LLEVARON LOS HUEVOS!', `Las plagas invadieron el nido en la ronda ${G.round} de ${G.map.name} (${G.diff.name}).`,
    [['Reintentar', () => { hidePanel(); newGame(G.mapIdx, G.diffIdx); }], ['Menú', showMenu]], 'lose');
}

/* ---------- Torres ---------- */
function computeStats(t) {
  const s = JSON.parse(JSON.stringify(t.def.base));
  for (let p = 0; p < 2; p++) for (let i = 0; i < t.tiers[p]; i++) t.def.paths[p][i].f(s);
  t.stats = s;
}
function canPlace(def, x, y) {
  if (x < TR || x > W - TR || y < TR || y > H - TR) return false;
  if (distToPath(x, y) < PATH_W / 2 + TR - 3) return false;
  for (const t of G.towers) if (Math.hypot(t.x - x, t.y - y) < TR * 2) return false;
  for (const t of G.trees) if (Math.hypot(t.x - x, t.y - y) < t.r + TR * 0.5) return false;
  const end = PATH.pts[PATH.pts.length - 1]; if (Math.hypot(end[0] - x, end[1] - y) < 42) return false;
  if (def.water) return inWater(G.map, x, y, 14);
  return !inWater(G.map, x, y, -TR * 0.6);
}
function distToPath(x, y) { let m = 1e9; for (const g of PATH.segs) m = Math.min(m, distSeg(x, y, g.x1, g.y1, g.x2, g.y2)); return m; }
function placeTower(def, x, y) {
  const c = price(def.cost);
  if (G.money < c) { SFX.play('error'); toast('No tienes suficientes monedas.', 2); return false; }
  if (!canPlace(def, x, y)) { SFX.play('error'); return false; }
  G.money -= c;
  const t = { id: G.nextId++, def, x, y, tiers: [0, 0], cd: 0.2, angle: -Math.PI / 2, mode: 'first', pops: 0, spent: c, shots: 0, abCd: 0, payLeft: 0, payChunk: 0, payTimer: 0, anim: 0, born: 0 };
  computeStats(t); t.mode = t.stats.target || 'first';
  G.towers.push(t);
  SFX.play('quack'); burst(x, y, '#ffffff', 10);
  return t;
}
function canUpgrade(t, p) {
  const tier = t.tiers[p]; if (tier >= 3) return 'max';
  if (tier + 1 >= 2 && t.tiers[1 - p] >= 2) return 'lock';
  return 'ok';
}
function upgrade(t, p) {
  if (!t || canUpgrade(t, p) !== 'ok') return;
  const u = t.def.paths[p][t.tiers[p]], c = price(u.c);
  if (G.money < c) { SFX.play('error'); return; }
  G.money -= c; t.spent += c; t.tiers[p]++;
  const hadIncome = t.stats.income || 0;
  computeStats(t);
  if (G.roundActive && t.stats.income && !hadIncome) { t.payLeft = 0; }
  SFX.play('upgrade'); burst(t.x, t.y, '#ffe066', 16);
}
function sellTower(t) {
  const v = sellValue(t); G.money += v; addText(t.x, t.y - 20, `+${v}`, '#ffe066', 16);
  G.towers = G.towers.filter(o => o !== t); if (G.sel === t) G.sel = null;
  SFX.play('sell'); burst(t.x, t.y, '#c8a06a', 12);
}
function pickTarget(t, range) {
  let best = null, bv = -Infinity;
  for (const e of G.enemies) {
    if (e.dead || !canSee(t, e)) continue;
    const dx = e.x - t.x, dy = e.y - t.y, d2 = dx * dx + dy * dy, rr2 = range + e.T.r;
    if (d2 > rr2 * rr2 || e.x < -5) continue;
    let v;
    switch (t.mode) {
      case 'last': v = -e.dist; break;
      case 'strong': v = rbeOf(e) * 100000 + e.dist; break;
      case 'close': v = -d2; break;
      default: v = e.dist;
    }
    if (v > bv) { bv = v; best = e; }
  }
  return best;
}
function aimAt(t, e, spd) {
  const tt = Math.hypot(e.x - t.x, e.y - t.y) / spd;
  const p = posAt(Math.min(PATH.total, e.dist + enemySpeed(e) * tt));
  return Math.atan2(p.y - t.y, p.x - t.x);
}
function fireProj(t, ang, o, from) {
  const s = o ? Object.assign({}, t.stats, o) : t.stats, spd = s.speed;
  const ox = from ? from.x : t.x, oy = from ? from.y : t.y;
  G.projs.push({
    x: ox + Math.cos(ang) * 14, y: oy + Math.sin(ang) * 14, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
    life: s.life || (s.range * 1.2 + 30) / spd, dmg: s.dmg, pierce: s.pierce || 1, armor: !!s.armor,
    splash: s.splash || 0, splashMax: s.splashMax || 0, cluster: !!s.cluster, stun: s.stun || 0,
    slow: s.slow || 0, slowT: s.slowT || 0, burn: s.burn || 0, burnT: s.burnT || 0, bossMult: s.bossMult || 1,
    kind: s.proj, r: PROJ_R[s.proj] || 6, tower: t, hit: new Set(), dead: false,
  });
}
function updateTower(t, dt) {
  const s = t.stats;
  t.anim = Math.max(0, t.anim - dt * 5); t.born += dt;
  if (G.roundActive && t.payLeft > 0) {
    t.payTimer -= dt;
    if (t.payTimer <= 0) { const c = Math.min(t.payLeft, t.payChunk); t.payLeft -= c; gain(c, t.x, t.y - 20); t.payTimer = 2.6; t.anim = 1; }
  }
  if (G.roundActive && t.abCd > 0) t.abCd -= dt;
  if (s.kind === 'farm') return;
  t.cd -= dt; if (t.cd > 0) return;

  if (s.kind === 'pulse') {
    const list = G.enemies.slice(); let any = false;
    for (const e of list) { if (!e.dead && Math.hypot(e.x - t.x, e.y - t.y) < s.range + e.T.r && e.x > -5) { any = true; break; } }
    if (!any) { t.cd = 0; return; }
    let n = 0; const src = { armor: s.armor, tower: t };
    for (const e of list) {
      if (e.dead || Math.hypot(e.x - t.x, e.y - t.y) >= s.range + e.T.r) continue;
      hurt(e, s.dmg, src);
      if (!e.dead) applyFreeze(e, s.freeze, s.perma);
      if (++n >= s.pierce) break;
    }
    G.effects.push({ type: 'ring', x: t.x, y: t.y, r0: 10, r1: s.range, t: 0, max: 0.35, color: '#bfefff' });
    SFX.play('freeze'); t.cd = s.rate; t.anim = 1; return;
  }

  const target = pickTarget(t, s.range);
  if (!target) { t.cd = 0; return; }
  t.anim = 1; t.cd = s.rate; t.shots++;
  if (s.kind === 'proj') {
    const a = aimAt(t, target, s.speed); t.angle = a;
    const n = s.shots || 1;
    for (let i = 0; i < n; i++) fireProj(t, a + (i - (n - 1) / 2) * (s.spread || 0));
    if (s.fireball && t.shots % 3 === 0) fireProj(t, a, FIREBALL);
    SFX.play('shoot');
  } else if (s.kind === 'chain') {
    t.angle = Math.atan2(target.y - t.y, target.x - t.x);
    const hit = new Set(), pts = [[t.x + Math.cos(t.angle) * 14, t.y + Math.sin(t.angle) * 14]], src = { armor: true, tower: t };
    let cur = target;
    for (let i = 0; i < s.chain && cur; i++) {
      hit.add(cur.id); pts.push([cur.x, cur.y]);
      const cx = cur.x, cy = cur.y;
      hurt(cur, s.dmg, src);
      let next = null, nd = 95 * 95;
      for (const e of G.enemies) {
        if (e.dead || hit.has(e.id) || !canSee(t, e)) continue;
        const d2 = (e.x - cx) ** 2 + (e.y - cy) ** 2; if (d2 < nd) { nd = d2; next = e; }
      }
      cur = next;
    }
    G.effects.push({ type: 'bolt', pts, t: 0, max: 0.16 });
    if (s.fireball && t.shots % 3 === 0) fireProj(t, t.angle, Object.assign({ range: s.range }, FIREBALL));
    SFX.play('zap');
  } else if (s.kind === 'hitscan') {
    t.angle = Math.atan2(target.y - t.y, target.x - t.x);
    const tx = target.x, ty = target.y, src = { armor: s.armor, tower: t, bossMult: s.bossMult };
    hurt(target, s.dmg, src);
    G.effects.push({ type: 'tracer', x1: t.x, y1: t.y, x2: tx, y2: ty, t: 0, max: 0.12 });
    if (s.shrapnel) {
      let n = 0;
      for (const e of G.enemies.slice()) {
        if (e.dead || e === target || Math.hypot(e.x - tx, e.y - ty) > 70) continue;
        hurt(e, 2, src); if (++n >= 6) break;
      }
      G.effects.push({ type: 'ring', x: tx, y: ty, r0: 5, r1: 60, t: 0, max: 0.2, color: '#d9c7a0' });
    }
    SFX.play('shoot');
  }
}
function explode(x, y, p, rad, max) {
  rad = rad || p.splash; max = max || p.splashMax;
  G.effects.push({ type: 'boom', x, y, r0: rad * 0.3, r1: rad, t: 0, max: 0.3 });
  SFX.play('boom');
  let n = 0;
  for (const e of G.enemies.slice()) {
    if (e.dead) continue;
    if ((e.x - x) ** 2 + (e.y - y) ** 2 > (rad + e.T.r) ** 2) continue;
    hurt(e, p.dmg, p);
    if (!e.dead) {
      if (p.stun) applyFreeze(e, p.stun, false);
      if (p.burn) { e.burnT = Math.max(e.burnT, p.burnT); e.burnDps = Math.max(e.burnDps, p.burn); }
    }
    if (++n >= max) break;
  }
  if (p.cluster && !p.isSub) {
    const sub = Object.assign({}, p, { isSub: true, cluster: false });
    for (let i = 0; i < 4; i++) {
      const a = i / 4 * TAU + Math.PI / 4;
      G.timers.push({ t: 0.12 + i * 0.04, fn: () => explode(x + Math.cos(a) * 34, y + Math.sin(a) * 34, sub, 30, 8) });
    }
  }
}
function updateProjs(dt) {
  for (const p of G.projs) {
    if (p.dead) continue;
    p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
    if (p.life <= 0 || p.x < -40 || p.x > W + 40 || p.y < -40 || p.y > H + 40) { p.dead = true; continue; }
    const n = G.enemies.length;
    for (let i = 0; i < n; i++) {
      const e = G.enemies[i];
      if (e.dead || p.hit.has(e.id)) continue;
      const rr2 = e.T.r + p.r;
      if ((e.x - p.x) ** 2 + (e.y - p.y) ** 2 > rr2 * rr2) continue;
      if (p.splash) { explode(p.x, p.y, p); p.dead = true; break; }
      p.hit.add(e.id);
      hurt(e, p.dmg, p);
      if (!e.dead) {
        if (p.slow) applySlow(e, p.slow, p.slowT);
        if (p.burn) { e.burnT = Math.max(e.burnT, p.burnT); e.burnDps = Math.max(e.burnDps, p.burn); }
      }
      if (--p.pierce <= 0) { p.dead = true; break; }
    }
  }
}

/* ---------- Habilidades ---------- */
function useAbility(t) {
  if (!G || G.over || G.paused) return;
  const id = t.stats.ability; if (!id || t.abCd > 0) return;
  switch (id) {
    case 'plumas':
      for (let i = 0; i < 48; i++) fireProj(t, i / 48 * TAU, { dmg: 3, pierce: 6, speed: 700, life: 1.1, proj: 'shuriken', armor: false, slow: 0 });
      break;
    case 'meteoro': {
      let best = null; for (const e of G.enemies) if (!e.dead && e.x > 0 && (!best || rbeOf(e) > rbeOf(best))) best = e;
      if (!best) { toast('No hay ningún objetivo.', 2); return; }
      const tx = best.x, ty = best.y;
      G.effects.push({ type: 'meteor', x: tx, y: ty, t: 0, max: 0.6 });
      G.timers.push({ t: 0.6, fn: () => { explode(tx, ty, { dmg: 600, armor: true, tower: t, splash: 120, splashMax: 250, bossMult: 1 }); G.shake = 0.6; } });
      break;
    }
    case 'cero':
      for (const e of G.enemies) applyFreeze(e, 5, false);
      G.effects.push({ type: 'flash', t: 0, max: 0.6, color: '#bfefff' }); SFX.play('freeze');
      break;
    case 'fenix':
      G.phoenixes.push({ t: 15, a: 0, x: t.x, y: t.y, cd: 0, tower: t });
      break;
    case 'subasta':
      gain(1500, t.x, t.y - 24);
      break;
    case 'kraken': {
      const list = G.enemies.filter(e => !e.dead && !e.T.boss && e.x > 0).sort((a, b) => b.dist - a.dist).slice(0, 30);
      if (!list.length) { toast('No hay ningún objetivo.', 2); return; }
      let total = 0;
      for (const e of list) { G.effects.push({ type: 'tentacle', x: e.x, y: e.y, t: 0, max: 0.7 }); total += DEATHS[e.type]; obliterate(e); t.pops += DEATHS[e.type]; }
      addText(t.x, t.y - 26, `+${total}`, '#ffe066', 16); G.shake = 0.4;
      break;
    }
  }
  t.abCd = ABILITIES[id].cd; t.anim = 1;
  SFX.play('ability');
}
function updatePhoenixes(dt) {
  for (const f of G.phoenixes) {
    f.t -= dt; f.a += dt * 0.9;
    const tx = W / 2 + Math.cos(f.a) * 230, ty = H / 2 + Math.sin(f.a * 1.3) * 170;
    f.x += (tx - f.x) * Math.min(1, dt * 3); f.y += (ty - f.y) * Math.min(1, dt * 3);
    if (Math.random() < 0.5) G.particles.push({ x: f.x + rand(-6, 6), y: f.y + rand(-6, 6), vx: rand(-20, 20), vy: rand(-20, 20), life: 0.5, max: 0.5, color: Math.random() < 0.5 ? '#ff9f1c' : '#ffd166', size: 4 });
    f.cd -= dt;
    if (f.cd <= 0) {
      let best = null; for (const e of G.enemies) if (!e.dead && e.x > 0 && (!best || e.dist > best.dist)) best = e;
      if (best) {
        const a = Math.atan2(best.y - f.y, best.x - f.x);
        fireProj(f.tower, a, { dmg: 3, pierce: 4, speed: 650, life: 1.3, proj: 'fuego', armor: true, burn: 1, burnT: 2, splash: 0, shots: 1 }, f);
      }
      f.cd = 0.13;
    }
  }
  G.phoenixes = G.phoenixes.filter(f => f.t > 0);
}

/* ---------- Efectos ---------- */
function popFx(e) {
  SFX.play('pop');
  if (G.particles.length > 380) return;
  const n = e.T.boss ? 30 : 6;
  for (let i = 0; i < n; i++) { const a = rand(0, TAU), v = rand(60, 170); G.particles.push({ x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.4, max: 0.4, color: e.T.color, size: rand(2.5, 4.5), star: i % 3 === 0 }); }
  if (G.effects.length < 120) G.effects.push({ type: 'pop', x: e.x, y: e.y, r: e.T.r, t: 0, max: 0.2 });
  if (e.T.boss) { G.effects.push({ type: 'word', x: e.x, y: e.y, txt: '¡KA-BLOP!', t: 0, max: 1.1 }); confetti(e.x, e.y, 60); }
}
function confetti(x, y, n = 160) {
  const cols = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93', '#ff9f1c', '#ffffff'];
  for (let i = 0; i < n; i++) {
    const a = rand(0, TAU), v = rand(80, 380);
    G.particles.push({ x: x ?? rand(0, W), y: y ?? rand(-20, H * 0.4), vx: Math.cos(a) * v, vy: Math.sin(a) * v - (x ? 0 : 120), life: rand(1, 2.2), max: 2.2, color: cols[i % cols.length], size: rand(3, 5.5), star: i % 2 === 0 });
  }
}
function burst(x, y, color, n) { for (let i = 0; i < n; i++) { const a = rand(0, TAU), v = rand(40, 150); G.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.5, max: 0.5, color, size: rand(2, 4) }); } }
function spark(x, y) { for (let i = 0; i < 3; i++) { const a = rand(0, TAU); G.particles.push({ x, y, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90, life: 0.18, max: 0.18, color: '#fff5b0', size: 2 }); } }
function addText(x, y, txt, color, size = 15) { G.texts.push({ x, y, txt, color, size, t: 0, max: 1.3 }); }
function gain(v, x, y) { G.money += v; addText(x, y, `+${v}`, '#ffe066', 17); SFX.play('coin'); bumpCash(); }

/* ---------- Bucle principal ---------- */
function update(dt) {
  G.time += dt; CLOCK = G.time;
  if (G.shake > 0) G.shake -= dt;
  updateAmbient(dt);
  if (G.roundActive) {
    G.roundT += dt;
    while (G.spawnQ.length && G.spawnQ[0].t <= G.roundT) { const s = G.spawnQ.shift(); spawnEnemy(s.type, 0, s.camo); }
  }
  for (const tm of G.timers) { tm.t -= dt; if (tm.t <= 0 && !tm.done) { tm.done = true; tm.fn(); } }
  G.timers = G.timers.filter(tm => !tm.done);
  for (const t of G.towers) updateTower(t, dt);
  updatePhoenixes(dt);
  updateEnemies(dt);
  updateProjs(dt);
  for (const f of G.effects) f.t += dt;
  G.effects = G.effects.filter(f => f.t < f.max);
  for (const p of G.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.94; p.vy *= 0.94; p.life -= dt; }
  G.particles = G.particles.filter(p => p.life > 0);
  for (const t of G.texts) { t.t += dt; t.y -= 26 * dt; }
  G.texts = G.texts.filter(t => t.t < t.max);
  G.enemies = G.enemies.filter(e => !e.dead);
  G.projs = G.projs.filter(p => !p.dead);
  if (G.over) return;
  if (G.roundActive && !G.spawnQ.length && !G.enemies.length) endRound();
  if (G.autoT > 0) { G.autoT -= dt; if (G.autoT <= 0) startRound(); }
}

let lastT = performance.now(), acc = 0;
function frame(now) {
  const real = Math.min(0.1, (now - lastT) / 1000); lastT = now;
  if (curScreen !== 'scrGame') { MENUFX.frame(real); requestAnimationFrame(frame); return; }
  if (G && !G.paused && !G.over) {
    acc += real * G.speed;
    let steps = 0;
    while (acc >= STEP && steps < 12) { update(STEP); acc -= STEP; steps++; }
    if (steps >= 12) acc = 0;
  } else if (G && G.over) { // deja terminar las animaciones
    for (const p of G.particles) p.life -= real;
  }
  if (G) { draw(); syncUI(); }
  requestAnimationFrame(frame);
}

/* ---------- Dibujo ---------- */
function draw() {
  const x = ctx;
  x.setTransform(VIEW.scale, 0, 0, VIEW.scale, 0, 0);
  if (G.shake > 0) x.translate(rand(-4, 4) * G.shake * 2, rand(-4, 4) * G.shake * 2);
  x.drawImage(BG.canvas, 0, 0, W, H);
  drawWater(x);
  drawNest(x);
  drawAmbient(x, false);
  // rango del pato seleccionado
  if (G.sel && G.sel.stats.range && G.sel.stats.range < 1000) drawRange(x, G.sel.x, G.sel.y, G.sel.stats.range, true);
  for (const e of G.enemies) drawEnemy(x, e);
  // estelas de proyectiles
  x.lineCap = 'round';
  for (const p of G.projs) {
    const c = { pluma: 'rgba(255,255,255,.5)', shuriken: 'rgba(220,230,240,.45)', magia: 'rgba(190,140,255,.55)', fuego: 'rgba(255,150,40,.55)', balaFuego: 'rgba(255,150,40,.5)' }[p.kind] || 'rgba(255,255,255,.3)';
    x.strokeStyle = c; x.lineWidth = p.r * 1.1;
    x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035); x.stroke();
  }
  const towers = G.towers.slice().sort((a, b) => a.y - b.y);
  for (const t of towers) drawTower(x, t);
  for (const p of G.projs) drawProj(x, p);
  for (const f of G.phoenixes) drawPhoenix(x, f);
  for (const f of G.effects) drawEffect(x, f);
  for (const p of G.particles) {
    const k = Math.max(0, p.life / p.max);
    x.globalAlpha = Math.min(1, k * 1.6); x.fillStyle = p.color;
    const s = p.size * (0.5 + 0.5 * k);
    if (p.star) { x.save(); x.translate(p.x, p.y); x.rotate(p.life * 8); star(x, 0, 0, s * 1.5, s * 0.6, 5); x.restore(); }
    else { x.beginPath(); x.arc(p.x, p.y, s, 0, TAU); x.fill(); }
  }
  x.globalAlpha = 1;
  drawAmbient(x, true);
  x.textAlign = 'center'; x.lineJoin = 'round';
  for (const t of G.texts) {
    const k = t.t / t.max, pop = k < 0.15 ? 0.6 + k / 0.15 * 0.5 : 1.1 - Math.min(0.1, (k - 0.15));
    x.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    x.font = `${Math.round(t.size * pop)}px 'Lilita One', Fredoka, sans-serif`;
    x.lineWidth = 5; x.strokeStyle = '#3a2208'; x.strokeText(t.txt, t.x, t.y); x.fillStyle = t.color; x.fillText(t.txt, t.x, t.y);
  }
  x.globalAlpha = 1;
  // fantasma de colocación
  if (G.placing && MOUSE.in) {
    const ok = canPlace(G.placing, MOUSE.x, MOUSE.y) && G.money >= price(G.placing.cost);
    const r = G.placing.base.range;
    if (r && r < 1000) drawRange(x, MOUSE.x, MOUSE.y, r, ok);
    else { x.strokeStyle = ok ? 'rgba(255,255,255,.7)' : 'rgba(255,80,80,.8)'; x.lineWidth = 2; x.beginPath(); x.arc(MOUSE.x, MOUSE.y, TR + 4, 0, TAU); x.stroke(); }
    x.globalAlpha = 0.8; drawDuck(x, MOUSE.x, MOUSE.y, -Math.PI / 2, G.placing, DUCK_SC); x.globalAlpha = 1;
    if (!ok) { x.strokeStyle = '#ff5252'; x.lineWidth = 3; x.beginPath(); x.moveTo(MOUSE.x - 8, MOUSE.y - 8); x.lineTo(MOUSE.x + 8, MOUSE.y + 8); x.moveTo(MOUSE.x + 8, MOUSE.y - 8); x.lineTo(MOUSE.x - 8, MOUSE.y + 8); x.stroke(); }
  }
  if (G.paused) { x.fillStyle = 'rgba(20,30,20,.35)'; x.fillRect(0, 0, W, H); }
}
function drawRange(x, cx, cy, r, ok) {
  x.fillStyle = ok ? 'rgba(255,255,255,.16)' : 'rgba(255,60,60,.2)';
  x.strokeStyle = ok ? 'rgba(255,255,255,.85)' : 'rgba(255,80,80,.9)'; x.lineWidth = 2.5;
  x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill();
  x.setLineDash([10, 7]); x.lineDashOffset = -CLOCK * 20; x.stroke(); x.setLineDash([]); x.lineDashOffset = 0;
}
function drawWater(x) {
  const t = CLOCK;
  x.save(); x.beginPath(); G.map.water.forEach(w => waterShape(x, w, 0)); x.clip();
  x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = 1.5;
  for (const w of G.map.water) {
    const n = w.t === 'e' ? 4 : 14;
    for (let i = 0; i < n; i++) {
      const bx = w.t === 'e' ? w.x - w.rx * 0.6 + (i % 2) * w.rx * 0.5 + Math.sin(t * 0.6 + i) * 8 : ((i * 97 + t * 18) % (W + 80)) - 40;
      const by = w.t === 'e' ? w.y - w.ry * 0.5 + i * w.ry * 0.3 : w.y + 14 + (i % 4) * 16;
      x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(bx + 8, by - 3 + Math.sin(t * 2 + i) * 2, bx + 16, by); x.stroke();
    }
  }
  x.restore();
}
function drawNest(x) {
  const [nx, ny] = PATH.pts[PATH.pts.length - 1];
  x.save(); x.translate(nx, ny);
  x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.ellipse(3, 5, 30, 24, 0, 0, TAU); x.fill();
  x.fillStyle = '#6b4422'; x.beginPath(); x.arc(0, 0, 26, 0, TAU); x.fill();
  x.lineWidth = 3;
  for (let i = 0; i < 18; i++) { x.strokeStyle = i % 2 ? '#a87440' : '#8b5a2b'; x.beginPath(); x.arc(0, 0, 19 + (i % 3) * 3.5, i * 0.7, i * 0.7 + 1.1); x.stroke(); }
  x.fillStyle = '#4a2d14'; x.beginPath(); x.arc(0, 0, 14, 0, TAU); x.fill();
  const n = Math.ceil(5 * Math.max(0, G.lives) / G.maxLives);
  const pos = [[-5, -4, -0.3], [5, -4, 0.3], [0, 4, 0], [-8, 4, -0.5], [8, 4, 0.5]];
  for (let i = 0; i < n; i++) {
    const [ex, ey, a] = pos[i];
    x.fillStyle = '#fff6e0'; x.strokeStyle = '#d8c7a4'; x.lineWidth = 1;
    x.beginPath(); x.ellipse(ex, ey, 4.6, 6, a, 0, TAU); x.fill(); x.stroke();
    x.fillStyle = 'rgba(160,190,140,.6)'; x.beginPath(); x.arc(ex + 1, ey + 1, 0.9, 0, TAU); x.fill();
  }
  x.restore();
}
function drawTower(x, t) {
  const sel = G.sel === t;
  if (sel) {
    x.fillStyle = 'rgba(255,230,80,.35)'; x.beginPath(); x.arc(t.x, t.y, 32 + Math.sin(CLOCK * 6) * 2, 0, TAU); x.fill();
  }
  let ang = t.angle;
  if (t.stats.kind === 'pulse' || t.stats.kind === 'farm') ang = -Math.PI / 2 + Math.sin(CLOCK * 1.5 + t.id) * 0.15;
  // aparición con rebote + respiración
  const b = Math.min(1, t.born / 0.35), back = b < 1 ? 1 + 2.7 * Math.pow(b - 1, 3) + 1.7 * Math.pow(b - 1, 2) : 1;
  const sc = back * (1 + t.anim * 0.14 + Math.sin(CLOCK * 3 + t.id) * 0.025);
  drawDuck(x, t.x, t.y, ang, t.def, sc * DUCK_SC, t.tiers);
  // pips de mejora
  for (let p = 0; p < 2; p++) for (let i = 0; i < 3; i++) {
    x.fillStyle = i < t.tiers[p] ? (p ? '#4cc9f0' : '#ffb703') : 'rgba(0,0,0,.25)';
    x.beginPath(); x.arc(t.x - 16 + i * 6 + p * 20, t.y + 27, 2.4, 0, TAU); x.fill();
  }
  if (t.stats.ability && t.abCd <= 0) { x.fillStyle = '#ffd60a'; x.beginPath(); x.arc(t.x + 20, t.y - 20, 5, 0, TAU); x.fill(); x.strokeStyle = '#6b4a00'; x.lineWidth = 1; x.stroke(); }
}
function eyes(x, ang, r) {
  const fx = Math.cos(ang), fy = Math.sin(ang), px = -fy * r * 0.33, py = fx * r * 0.33;
  const cx = fx * r * 0.35, cy = fy * r * 0.35 - r * 0.15;
  for (const s of [-1, 1]) {
    x.fillStyle = '#fff'; x.beginPath(); x.arc(cx + px * s, cy + py * s, r * 0.27, 0, TAU); x.fill();
    x.fillStyle = '#111'; x.beginPath(); x.arc(cx + px * s + fx * r * 0.1, cy + py * s + fy * r * 0.1, r * 0.13, 0, TAU); x.fill();
  }
}
function drawEnemy(x, e) {
  const T = e.T, r = T.r, t = CLOCK + e.wob, frozen = e.frozen > 0;
  x.save(); x.translate(e.x, e.y);
  if (e.camo) x.globalAlpha = 0.55;
  switch (T.kind) {
    case 'slime': {
      const sq = frozen ? 1 : 1 + Math.sin(t * 8) * 0.07;
      x.fillStyle = 'rgba(0,0,0,.18)'; x.beginPath(); x.ellipse(0, r * 0.65, r, r * 0.42, 0, 0, TAU); x.fill();
      x.fillStyle = T.color; x.strokeStyle = shade(T.color, -0.55); x.lineWidth = 2.4;
      x.beginPath(); x.ellipse(0, 0, r * sq, r / sq, 0, 0, TAU); x.fill(); x.stroke();
      x.fillStyle = shade(T.color, 0.3); x.beginPath(); x.ellipse(-r * 0.15, -r * 0.2, r * 0.6 * sq, r * 0.5 / sq, 0, 0, TAU); x.fill();
      x.fillStyle = 'rgba(255,255,255,.65)'; x.beginPath(); x.ellipse(-r * 0.38, -r * 0.42, r * 0.24, r * 0.14, -0.6, 0, TAU); x.fill();
      if (e.type === 'L') { x.fillStyle = shade(T.color, -0.25); for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(Math.cos(i * 2.1) * r * 0.55, Math.sin(i * 2.1) * r * 0.5 + r * 0.2, r * 0.12, 0, TAU); x.fill(); } }
      eyes(x, e.ang, r);
      break;
    }
    case 'mosq': {
      x.scale(r / 9, r / 9);
      const f = Math.abs(Math.sin(t * 40));
      x.rotate(e.ang);
      x.fillStyle = 'rgba(0,0,0,.15)'; x.beginPath(); x.ellipse(0, 9, 8, 3, 0, 0, TAU); x.fill();
      x.fillStyle = 'rgba(220,240,255,.7)'; x.strokeStyle = 'rgba(120,140,160,.6)'; x.lineWidth = 1;
      x.beginPath(); x.ellipse(-2, -6, 7, 3 + f * 2, -0.4, 0, TAU); x.fill(); x.stroke();
      x.beginPath(); x.ellipse(-2, 6, 7, 3 + f * 2, 0.4, 0, TAU); x.fill(); x.stroke();
      x.fillStyle = T.color; x.beginPath(); x.ellipse(-3, 0, 8, 4.5, 0, 0, TAU); x.fill();
      x.fillStyle = shade(T.color, -0.4); for (let i = -1; i <= 1; i++) x.fillRect(-5 + i * 3.5, -4, 1.6, 8);
      x.fillStyle = '#3b1f12'; x.beginPath(); x.arc(6, 0, 3.6, 0, TAU); x.fill();
      x.fillStyle = '#ff3b3b'; x.beginPath(); x.arc(7, -1.8, 1.2, 0, TAU); x.arc(7, 1.8, 1.2, 0, TAU); x.fill();
      x.strokeStyle = '#3b1f12'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(9, 0); x.lineTo(15, 0); x.stroke();
      break;
    }
    case 'snail': {
      x.rotate(e.ang);
      x.fillStyle = 'rgba(0,0,0,.18)'; x.beginPath(); x.ellipse(2, 8, r * 1.2, r * 0.45, 0, 0, TAU); x.fill();
      x.fillStyle = '#d9c7a0'; x.strokeStyle = '#a8946a'; x.lineWidth = 1.3;
      x.beginPath(); x.ellipse(3, 0, r * 1.2, r * 0.5, 0, 0, TAU); x.fill(); x.stroke();
      x.strokeStyle = '#a8946a'; x.beginPath(); x.moveTo(r, -2); x.lineTo(r * 1.5, -6); x.moveTo(r, 2); x.lineTo(r * 1.5, 6); x.stroke();
      x.fillStyle = '#333'; x.beginPath(); x.arc(r * 1.5, -6, 1.6, 0, TAU); x.arc(r * 1.5, 6, 1.6, 0, TAU); x.fill();
      const sr = r * 0.88;
      x.fillStyle = '#b8c0c8'; x.strokeStyle = '#5d6670'; x.lineWidth = 2;
      x.beginPath(); x.arc(-3, 0, sr, 0, TAU); x.fill(); x.stroke();
      x.strokeStyle = '#7b8590'; x.lineWidth = 1.8; x.beginPath();
      for (let a = 0; a < TAU * 2.2; a += 0.3) { const rad = sr * (1 - a / (TAU * 2.4)); x.lineTo(-3 + Math.cos(a) * rad * 0.9, Math.sin(a) * rad * 0.9); }
      x.stroke();
      x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.arc(-3 - sr * 0.4, -sr * 0.4, sr * 0.22, 0, TAU); x.fill();
      break;
    }
    case 'frog': {
      x.rotate(e.ang);
      x.fillStyle = 'rgba(0,0,0,.2)'; x.beginPath(); x.ellipse(0, r * 0.4, r * 1.2, r * 0.8, 0, 0, TAU); x.fill();
      const hop = frozen ? 0 : Math.abs(Math.sin(t * 3)) * 3;
      x.fillStyle = shade(T.color, -0.25);
      for (const s of [-1, 1]) { x.beginPath(); x.ellipse(-r * 0.55, s * r * 0.85, r * 0.55, r * 0.28, s * 0.5, 0, TAU); x.fill(); x.beginPath(); x.ellipse(r * 0.6, s * r * 0.75, r * 0.3, r * 0.18, -s * 0.5, 0, TAU); x.fill(); }
      x.fillStyle = T.color; x.strokeStyle = shade(T.color, -0.4); x.lineWidth = 2;
      x.beginPath(); x.ellipse(hop, 0, r, r * 0.85, 0, 0, TAU); x.fill(); x.stroke();
      x.fillStyle = shade(T.color, 0.25); x.beginPath(); x.ellipse(hop - r * 0.1, 0, r * 0.6, r * 0.5, 0, 0, TAU); x.fill();
      for (const s of [-1, 1]) {
        x.fillStyle = T.color; x.beginPath(); x.arc(hop + r * 0.5, s * r * 0.45, r * 0.3, 0, TAU); x.fill(); x.stroke();
        x.fillStyle = '#fff'; x.beginPath(); x.arc(hop + r * 0.55, s * r * 0.45, r * 0.2, 0, TAU); x.fill();
        x.fillStyle = '#111'; x.beginPath(); x.arc(hop + r * 0.62, s * r * 0.45, r * 0.1, 0, TAU); x.fill();
      }
      x.fillStyle = '#ffd60a'; x.strokeStyle = '#b8860b'; x.lineWidth = 1.5;
      x.beginPath(); x.moveTo(hop - r * 0.5, -r * 0.35);
      for (let i = 0; i <= 4; i++) { x.lineTo(hop - r * 0.5 + (i % 2 ? -r * 0.35 : -r * 0.05), -r * 0.35 + i * r * 0.175); }
      x.lineTo(hop - r * 0.5, r * 0.35); x.closePath(); x.fill(); x.stroke();
      break;
    }
    case 'heron': {
      x.rotate(e.ang);
      const fl = Math.sin(t * 3) * 0.25;
      x.fillStyle = 'rgba(0,0,0,.18)'; x.beginPath(); x.ellipse(6, 14, r * 1.3, r * 0.7, 0, 0, TAU); x.fill();
      x.fillStyle = shade(T.color, -0.2); x.strokeStyle = shade(T.color, -0.45); x.lineWidth = 2;
      for (const s of [-1, 1]) {
        x.save(); x.rotate(s * fl);
        x.beginPath(); x.moveTo(r * 0.2, s * r * 0.2); x.quadraticCurveTo(-r * 0.2, s * r * 1.5, -r * 0.9, s * r * 1.3); x.lineTo(-r * 0.6, s * r * 0.2); x.closePath(); x.fill(); x.stroke();
        x.restore();
      }
      x.fillStyle = T.color; x.beginPath(); x.ellipse(0, 0, r * 0.75, r * 0.38, 0, 0, TAU); x.fill(); x.stroke();
      x.strokeStyle = T.color; x.lineWidth = r * 0.2; x.beginPath(); x.moveTo(r * 0.5, 0); x.lineTo(r * 1.05, 0); x.stroke();
      x.fillStyle = '#e8edf2'; x.strokeStyle = shade(T.color, -0.45); x.lineWidth = 1.5; x.beginPath(); x.arc(r * 1.12, 0, r * 0.2, 0, TAU); x.fill(); x.stroke();
      x.fillStyle = '#f4c430'; x.beginPath(); x.moveTo(r * 1.25, -r * 0.07); x.lineTo(r * 1.8, 0); x.lineTo(r * 1.25, r * 0.07); x.closePath(); x.fill();
      x.strokeStyle = '#222'; x.lineWidth = 2; x.beginPath(); x.moveTo(r * 1.05, 0); x.lineTo(r * 0.7, -r * 0.12); x.stroke();
      x.fillStyle = '#ffd60a'; x.beginPath(); x.arc(r * 1.17, -r * 0.08, 2, 0, TAU); x.arc(r * 1.17, r * 0.08, 2, 0, TAU); x.fill();
      break;
    }
  }
  x.globalAlpha = 1;
  if (e.camo) { x.strokeStyle = 'rgba(40,90,30,.9)'; x.lineWidth = 1.5; x.setLineDash([3, 3]); x.beginPath(); x.arc(0, 0, r + 3, 0, TAU); x.stroke(); x.setLineDash([]); }
  if (frozen) {
    x.fillStyle = 'rgba(190,235,255,.55)'; x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 1.5;
    x.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; x.lineTo(Math.cos(a) * (r + 3), Math.sin(a) * (r + 3)); } x.closePath(); x.fill(); x.stroke();
  } else if (e.slowT > 0 || e.permaT > 0) {
    x.strokeStyle = 'rgba(160,220,255,.8)'; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, r + 2, 0, TAU); x.stroke();
  }
  if (e.burnT > 0) {
    for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; x.fillStyle = i % 2 ? '#ff9f1c' : '#ffd166'; x.beginPath(); x.arc(Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6 - 3, 2.5, 0, TAU); x.fill(); }
  }
  if (e.flash > 0) { x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); }
  x.restore();
  if (T.boss) {
    const w = r * 2.4, y = e.y - r - 14;
    x.fillStyle = 'rgba(0,0,0,.55)'; rr(x, e.x - w / 2 - 2, y - 2, w + 4, 9, 4); x.fill();
    const k = clamp(e.hp / e.maxHp, 0, 1);
    x.fillStyle = k > 0.5 ? '#7bd389' : k > 0.25 ? '#ffd166' : '#ef476f'; rr(x, e.x - w / 2, y, Math.max(2, w * k), 5, 2.5); x.fill();
  }
}
function drawProj(x, p) {
  x.save(); x.translate(p.x, p.y);
  const a = Math.atan2(p.vy, p.vx);
  switch (p.kind) {
    case 'pan': x.rotate(a + CLOCK * 10); x.fillStyle = '#e0b070'; x.strokeStyle = '#9a6428'; x.lineWidth = 1.5; rr(x, -5, -4, 10, 8, 2.5); x.fill(); x.stroke(); break;
    case 'baguette':
      x.rotate(a); x.fillStyle = '#d9a050'; x.strokeStyle = '#8a5520'; x.lineWidth = 1.5;
      x.beginPath(); x.ellipse(0, 0, 11, 3.8, 0, 0, TAU); x.fill(); x.stroke();
      x.beginPath(); for (let i = -6; i <= 6; i += 4) { x.moveTo(i - 1.5, -2.5); x.lineTo(i + 1.5, 2.5); } x.stroke(); break;
    case 'pluma':
      x.rotate(a); x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(0, 0, 8, 2.6, 0, 0, TAU); x.fill();
      x.strokeStyle = '#8a9aa0'; x.lineWidth = 1; x.beginPath(); x.moveTo(-10, 0); x.lineTo(8, 0); x.stroke(); break;
    case 'shuriken':
      x.rotate(CLOCK * 20); x.fillStyle = '#cfd6de'; x.strokeStyle = '#59626b'; x.lineWidth = 1;
      x.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 2.2 : 7.5, an = i / 8 * TAU; x.lineTo(Math.cos(an) * r, Math.sin(an) * r); } x.closePath(); x.fill(); x.stroke(); break;
    case 'huevo':
      x.rotate(CLOCK * 8); x.fillStyle = '#fffaf0'; x.strokeStyle = '#b9a687'; x.lineWidth = 1.5;
      x.beginPath(); x.ellipse(0, 0, 7, 5.5, 0, 0, TAU); x.fill(); x.stroke(); break;
    case 'magia':
      x.fillStyle = 'rgba(180,120,255,.35)'; x.beginPath(); x.arc(0, 0, 10, 0, TAU); x.fill();
      x.fillStyle = '#efe2ff'; x.beginPath(); x.arc(0, 0, 4.5, 0, TAU); x.fill(); break;
    case 'bala':
      x.fillStyle = '#222'; x.beginPath(); x.arc(0, 0, 5, 0, TAU); x.fill();
      x.fillStyle = 'rgba(255,255,255,.4)'; x.beginPath(); x.arc(-1.5, -1.5, 1.6, 0, TAU); x.fill(); break;
    default:
      x.fillStyle = 'rgba(255,120,0,.4)'; x.beginPath(); x.arc(0, 0, p.kind === 'fuego' ? 11 : 9, 0, TAU); x.fill();
      x.fillStyle = '#ffd166'; x.beginPath(); x.arc(0, 0, 5, 0, TAU); x.fill();
  }
  x.restore();
}
function drawPhoenix(x, f) {
  x.save(); x.translate(f.x, f.y);
  const fl = Math.sin(CLOCK * 12) * 0.4;
  x.globalAlpha = Math.min(1, f.t);
  x.fillStyle = 'rgba(255,140,0,.3)'; x.beginPath(); x.arc(0, 0, 30, 0, TAU); x.fill();
  x.fillStyle = '#ff7b00';
  for (const s of [-1, 1]) { x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(s * 18, -18 - fl * 10 * s, s * 30, -4 + fl * 8); x.quadraticCurveTo(s * 16, 6, 0, 6); x.fill(); }
  x.fillStyle = '#ffd166'; x.beginPath(); x.ellipse(0, 2, 7, 11, 0, 0, TAU); x.fill();
  x.fillStyle = '#fff3b0'; x.beginPath(); x.arc(0, -10, 5, 0, TAU); x.fill();
  x.fillStyle = '#ff9f1c'; x.beginPath(); x.moveTo(-2, -14); x.lineTo(0, -19); x.lineTo(2, -14); x.fill();
  x.restore(); x.globalAlpha = 1;
}
function drawEffect(x, f) {
  const k = f.t / f.max;
  switch (f.type) {
    case 'ring': {
      const r = f.r0 + (f.r1 - f.r0) * k;
      x.globalAlpha = 1 - k; x.strokeStyle = f.color; x.lineWidth = 4; x.beginPath(); x.arc(f.x, f.y, r, 0, TAU); x.stroke();
      x.globalAlpha = (1 - k) * 0.2; x.fillStyle = f.color; x.fill(); x.globalAlpha = 1; break;
    }
    case 'boom': {
      const r = f.r0 + (f.r1 - f.r0) * Math.sqrt(k);
      x.globalAlpha = 1 - k;
      x.fillStyle = '#ffb703'; x.beginPath(); x.arc(f.x, f.y, r, 0, TAU); x.fill();
      x.fillStyle = '#fff3b0'; x.beginPath(); x.arc(f.x, f.y, r * 0.55, 0, TAU); x.fill();
      x.strokeStyle = '#fb8500'; x.lineWidth = 3; x.beginPath(); x.arc(f.x, f.y, r, 0, TAU); x.stroke();
      x.globalAlpha = 1; break;
    }
    case 'bolt': {
      x.globalAlpha = 1 - k; x.lineCap = 'round'; x.lineJoin = 'round';
      for (const [w, c] of [[7, 'rgba(120,200,255,.5)'], [2.5, '#fffbd0']]) {
        x.strokeStyle = c; x.lineWidth = w; x.beginPath();
        f.pts.forEach((p, i) => {
          if (!i) { x.moveTo(p[0], p[1]); return; }
          const q = f.pts[i - 1];
          for (let s = 1; s <= 3; s++) { const u = s / 3; x.lineTo(q[0] + (p[0] - q[0]) * u + (s < 3 ? rand(-6, 6) : 0), q[1] + (p[1] - q[1]) * u + (s < 3 ? rand(-6, 6) : 0)); }
        });
        x.stroke();
      }
      x.globalAlpha = 1; break;
    }
    case 'tracer':
      x.globalAlpha = 1 - k; x.strokeStyle = '#fff8dc'; x.lineWidth = 2;
      x.beginPath(); x.moveTo(f.x1, f.y1); x.lineTo(f.x2, f.y2); x.stroke(); x.globalAlpha = 1; break;
    case 'meteor': {
      const y = f.y - 520 * (1 - k), sz = 14 + 12 * k;
      x.fillStyle = 'rgba(255,120,0,.45)'; x.beginPath(); x.moveTo(f.x - sz, y); x.lineTo(f.x, y - 90); x.lineTo(f.x + sz, y); x.fill();
      x.fillStyle = '#fffaf0'; x.strokeStyle = '#b9a687'; x.lineWidth = 2; x.beginPath(); x.ellipse(f.x, y, sz * 0.8, sz, 0, 0, TAU); x.fill(); x.stroke();
      x.strokeStyle = 'rgba(255,80,80,.7)'; x.lineWidth = 2; x.setLineDash([6, 6]); x.beginPath(); x.arc(f.x, f.y, 120 * k, 0, TAU); x.stroke(); x.setLineDash([]);
      break;
    }
    case 'tentacle': {
      const h = Math.sin(k * Math.PI) * 34;
      x.strokeStyle = '#7b2cbf'; x.lineWidth = 9; x.lineCap = 'round';
      x.beginPath(); x.moveTo(f.x - 6, f.y + 14); x.quadraticCurveTo(f.x + 14, f.y + 4 - h * 0.5, f.x, f.y - h + 10); x.stroke();
      x.strokeStyle = '#c77dff'; x.lineWidth = 3; x.stroke();
      x.globalAlpha = 1 - k; x.fillStyle = 'rgba(60,140,200,.5)'; x.beginPath(); x.arc(f.x, f.y + 10, 16, 0, TAU); x.fill(); x.globalAlpha = 1;
      break;
    }
    case 'pop': {
      x.globalAlpha = 1 - k; x.strokeStyle = '#ffffff'; x.lineWidth = 3 * (1 - k) + 0.5;
      const r = f.r * (0.6 + k * 1.1);
      x.beginPath();
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; x.moveTo(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r); x.lineTo(f.x + Math.cos(a) * (r + 5), f.y + Math.sin(a) * (r + 5)); }
      x.stroke(); x.globalAlpha = 1; break;
    }
    case 'word': {
      const s = k < 0.2 ? k / 0.2 * 1.3 : 1.3 - (k - 0.2) * 0.3;
      x.save(); x.translate(f.x, f.y - 30 - k * 20); x.rotate(-0.12); x.scale(s, s);
      x.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
      x.font = "34px 'Lilita One', Fredoka, sans-serif"; x.textAlign = 'center'; x.lineJoin = 'round';
      x.lineWidth = 8; x.strokeStyle = '#3a1500'; x.strokeText(f.txt, 0, 0);
      const g = x.createLinearGradient(0, -24, 0, 6); g.addColorStop(0, '#fff176'); g.addColorStop(1, '#ff8f00');
      x.fillStyle = g; x.fillText(f.txt, 0, 0); x.restore(); x.globalAlpha = 1; break;
    }
    case 'flash':
      x.globalAlpha = (1 - k) * 0.45; x.fillStyle = f.color; x.fillRect(0, 0, W, H); x.globalAlpha = 1; break;
  }
}

