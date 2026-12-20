'use strict';
/* =========================================================
   PATOS EN GUARDIA — escena animada del menú
   Aldea de los patos en vista lateral: cabaña, molino panadero,
   el gran nido con el huevo dorado, patos, patitos y plagas al acecho.
   ========================================================= */
const MW = 1280, MH = 720, OUT = '#3a2208';

/* Pato de perfil (mirando a la derecha). o: { body, wing, acc, blink, flap, flip, hold } */
function sideDuck(x, cx, cy, s, o = {}) {
  const body = o.body || '#ffd84a', dark = shade(body, -0.35), light = shade(body, 0.45);
  x.save(); x.translate(cx, cy); x.scale(s * (o.flip ? -1 : 1), s);
  x.lineJoin = 'round'; x.lineCap = 'round'; x.strokeStyle = OUT; x.lineWidth = 4.5;
  x.fillStyle = 'rgba(0,0,0,.22)'; x.beginPath(); x.ellipse(4, 0, 50, 9, 0, 0, TAU); x.fill();
  // patas
  x.strokeStyle = '#e07b00'; x.lineWidth = 6;
  x.beginPath(); x.moveTo(-8, -22); x.lineTo(-10, -5); x.moveTo(14, -22); x.lineTo(14, -5); x.stroke();
  x.strokeStyle = OUT; x.lineWidth = 3.5; x.fillStyle = '#ff9f1c';
  for (const fx of [-10, 14]) { x.beginPath(); x.ellipse(fx + 6, -3, 13, 5, 0, 0, TAU); x.fill(); x.stroke(); }
  x.lineWidth = 4.5;
  // cola
  const g = x.createLinearGradient(0, -100, 0, -14); g.addColorStop(0, light); g.addColorStop(0.5, body); g.addColorStop(1, dark);
  x.fillStyle = g;
  x.beginPath(); x.moveTo(-40, -52); x.quadraticCurveTo(-66, -76, -58, -96); x.quadraticCurveTo(-44, -76, -28, -68); x.closePath(); x.fill(); x.stroke();
  // cuerpo
  x.beginPath(); x.moveTo(-48, -50); x.quadraticCurveTo(-52, -88, -12, -88); x.quadraticCurveTo(22, -98, 42, -78);
  x.quadraticCurveTo(60, -58, 52, -36); x.quadraticCurveTo(42, -14, 0, -14); x.quadraticCurveTo(-42, -14, -48, -50); x.closePath(); x.fill(); x.stroke();
  // ala
  x.save(); x.translate(-4, -56); x.rotate(-(o.flap || 0));
  x.fillStyle = o.wing || shade(body, -0.12);
  x.beginPath(); x.moveTo(-26, 0); x.quadraticCurveTo(0, -20, 26, -2); x.quadraticCurveTo(8, 24, -22, 12); x.closePath(); x.fill(); x.stroke();
  x.strokeStyle = 'rgba(58,34,8,.4)'; x.lineWidth = 2; x.beginPath(); x.moveTo(-14, 6); x.quadraticCurveTo(2, 4, 12, 8); x.stroke();
  x.restore(); x.strokeStyle = OUT; x.lineWidth = 4.5;
  if (o.hold === 'bread') {
    x.fillStyle = '#d99a4a'; x.save(); x.translate(30, -48); x.rotate(-0.4); rr(x, -6, -20, 16, 40, 8); x.fill(); x.stroke();
    x.strokeStyle = 'rgba(58,34,8,.5)'; x.lineWidth = 2; for (const k of [-10, 0, 10]) { x.beginPath(); x.moveTo(-2, k - 3); x.lineTo(6, k + 3); x.stroke(); } x.restore();
    x.strokeStyle = OUT; x.lineWidth = 4.5;
  }
  // cabeza
  const hg = x.createRadialGradient(28, -118, 4, 34, -104, 34); hg.addColorStop(0, light); hg.addColorStop(0.6, body); hg.addColorStop(1, dark);
  x.fillStyle = hg; x.beginPath(); x.arc(34, -104, 30, 0, TAU); x.fill(); x.stroke();
  // pico
  const bg = x.createLinearGradient(0, -114, 0, -88); bg.addColorStop(0, '#ffc04d'); bg.addColorStop(1, '#f07c00');
  x.fillStyle = bg; x.beginPath(); x.moveTo(58, -110); x.quadraticCurveTo(88, -114, 88, -101); x.quadraticCurveTo(80, -88, 58, -94); x.closePath(); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(62, -101); x.lineTo(84, -101); x.lineWidth = 2.5; x.stroke(); x.lineWidth = 4.5;
  // mejilla y ojo
  x.fillStyle = 'rgba(255,120,150,.55)'; x.beginPath(); x.ellipse(36, -92, 9, 5.5, 0, 0, TAU); x.fill();
  if (o.blink) { x.beginPath(); x.moveTo(38, -112); x.quadraticCurveTo(46, -106, 54, -112); x.lineWidth = 4; x.stroke(); }
  else {
    x.fillStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.arc(46, -113, 10, 0, TAU); x.fill(); x.stroke();
    x.fillStyle = '#141414'; x.beginPath(); x.arc(49, -112, 5.5, 0, TAU); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.arc(51, -115, 2, 0, TAU); x.fill();
  }
  x.lineWidth = 4.5;
  // accesorios
  switch (o.acc) {
    case 'ninja':
      x.strokeStyle = OUT; x.lineWidth = 12; x.beginPath(); x.moveTo(6, -122); x.quadraticCurveTo(34, -138, 62, -122); x.stroke();
      x.strokeStyle = '#e63946'; x.lineWidth = 7; x.stroke();
      x.strokeStyle = '#e63946'; x.lineWidth = 6;
      x.beginPath(); x.moveTo(8, -122); x.quadraticCurveTo(-8, -132, -18, -122 + Math.sin(CLOCK * 6) * 6); x.moveTo(8, -120); x.quadraticCurveTo(-6, -114, -16, -108 + Math.sin(CLOCK * 6 + 1) * 6); x.stroke();
      break;
    case 'chef':
      x.fillStyle = '#ffffff'; x.lineWidth = 4;
      rr(x, 12, -146, 44, 16, 4); x.fill(); x.stroke();
      for (const [a, b, r] of [[16, -158, 13], [34, -166, 15], [52, -158, 13]]) { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); x.stroke(); }
      x.fillRect(14, -160, 40, 18);
      break;
    case 'wizard':
      x.fillStyle = '#5b2fa8'; x.lineWidth = 4;
      x.beginPath(); x.ellipse(34, -128, 40, 9, -0.1, 0, TAU); x.fill(); x.stroke();
      x.beginPath(); x.moveTo(12, -132); x.quadraticCurveTo(30, -180, 62, -196); x.quadraticCurveTo(48, -170, 56, -134); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = '#ffd166'; star(x, 36, -150, 8, 3.5, 5);
      break;
    case 'pirate':
      x.fillStyle = '#1d1d1d'; x.lineWidth = 4;
      x.beginPath(); x.moveTo(-2, -126); x.quadraticCurveTo(34, -170, 72, -126); x.quadraticCurveTo(34, -136, -2, -126); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = '#fff'; x.beginPath(); x.arc(34, -142, 5, 0, TAU); x.fill();
      break;
  }
  x.restore();
}

/* Plaga de lodo vista de frente */
function frontSlime(x, cx, cy, r, col, angry, t) {
  const sq = 1 + Math.sin(t) * 0.06;
  x.save(); x.translate(cx, cy); x.scale(1 / sq, sq);
  x.lineWidth = 4; x.strokeStyle = shade(col, -0.6);
  const g = x.createRadialGradient(-r * 0.3, -r * 0.9, 2, 0, -r * 0.6, r * 1.3); g.addColorStop(0, shade(col, 0.5)); g.addColorStop(0.6, col); g.addColorStop(1, shade(col, -0.3));
  x.fillStyle = g;
  x.beginPath(); x.moveTo(-r, 0); x.quadraticCurveTo(-r * 1.08, -r * 1.5, 0, -r * 1.5); x.quadraticCurveTo(r * 1.08, -r * 1.5, r, 0); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(-r * 0.4, -r * 1.15, r * 0.25, r * 0.13, -0.5, 0, TAU); x.fill();
  for (const s of [-1, 1]) {
    x.fillStyle = '#fff'; x.lineWidth = 2.5; x.beginPath(); x.arc(s * r * 0.32, -r * 0.7, r * 0.22, 0, TAU); x.fill(); x.stroke();
    x.fillStyle = '#111'; x.beginPath(); x.arc(s * r * 0.28, -r * 0.66, r * 0.11, 0, TAU); x.fill();
    if (angry) { x.lineWidth = 3.5; x.beginPath(); x.moveTo(s * r * 0.55, -r * 1.0); x.lineTo(s * r * 0.12, -r * 0.86); x.stroke(); }
  }
  x.restore();
}

const MENUFX = {
  cv: null, x: null, t: 0, sky: null, scene: null, scale: 1,
  clouds: [], smoke: [], sparkles: [], flies: [], ducklings: [], peeks: [], ripples: [], parts: [], eggPop: 0,
  blinkT: 2, blink: 0,

  init() {
    this.cv = $('#menuCv'); this.x = this.cv.getContext('2d');
    this.fcv = $('#fxCv'); this.fx = this.fcv.getContext('2d');
    this.sky = this.paintSky();
    this.scene = this.paintScene();
    for (let i = 0; i < 6; i++) this.clouds.push({ x: rand(-200, MW), y: rand(30, 200), s: rand(0.6, 1.3), v: rand(6, 16) });
    for (let i = 0; i < 4; i++) this.ducklings.push({ x: rand(420, 860), y: rand(488, 520), v: rand(18, 30) * (Math.random() < 0.5 ? 1 : -1), ph: rand(0, 6) });
    this.peeks = [
      { x: 214, y: 352, col: '#b36bff', r: 22, ph: 0 },
      { x: 1086, y: 350, col: '#8a6a3d', r: 26, ph: 2.5 },
      { x: 560, y: 336, col: '#4fb3ff', r: 18, ph: 4.4 },
    ];
    const cols = ['#ffd166', '#ff8fab', '#a0e7ff', '#ffffff', '#c3a6ff'];
    for (let i = 0; i < 7; i++) this.flies.push({ x: rand(0, MW), y: rand(300, 620), a: rand(0, TAU), c: cols[i % 5], ph: rand(0, 6) });
  },
  resize(s) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.cv.width = Math.round(MW * s * dpr); this.cv.height = Math.round(MH * s * dpr);
    this.scale = this.cv.width / MW;
    this.fcv.width = this.cv.width; this.fcv.height = this.cv.height;
  },
  clearFx() { this.parts.length = 0; this.fx.setTransform(1, 0, 0, 1, 0, 0); this.fx.clearRect(0, 0, this.fcv.width, this.fcv.height); },

  paintSky() {
    const c = document.createElement('canvas'); c.width = MW; c.height = MH; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 380); g.addColorStop(0, '#5ec8f5'); g.addColorStop(0.6, '#a6e6ff'); g.addColorStop(1, '#e3f9ff');
    x.fillStyle = g; x.fillRect(0, 0, MW, MH);
    const sg = x.createRadialGradient(1060, 70, 10, 1060, 70, 260); sg.addColorStop(0, 'rgba(255,250,200,.9)'); sg.addColorStop(1, 'rgba(255,250,200,0)');
    x.fillStyle = sg; x.fillRect(0, 0, MW, 400);
    return c;
  },

  paintScene() {
    const c = document.createElement('canvas'); c.width = MW; c.height = MH; const x = c.getContext('2d');
    const rng = mulberry32(2026);
    x.lineJoin = 'round'; x.lineCap = 'round';
    // --- selva lejana (silueta verde azulada) ---
    const jungle = (y0, col, col2, n, sz) => {
      for (let i = 0; i < n; i++) {
        const px = rng() * (MW + 200) - 100, py = y0 + rng() * 40, r = sz * (0.6 + rng() * 0.8);
        x.fillStyle = i % 2 ? col : col2;
        x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill();
        for (let k = 0; k < 4; k++) { const a = -Math.PI / 2 + (k - 1.5) * 0.6; x.beginPath(); x.ellipse(px + Math.cos(a) * r, py + Math.sin(a) * r * 0.9, r * 0.45, r * 0.22, a, 0, TAU); x.fill(); }
      }
      x.fillStyle = col; x.fillRect(0, y0 + 20, MW, 400);
    };
    jungle(250, '#7cc6b8', '#8ed2c3', 26, 60);
    // palmeras lejanas
    for (const [px, py, h] of [[120, 250, 150], [300, 240, 120], [990, 235, 140], [1190, 250, 160]]) {
      x.strokeStyle = '#6ab3a5'; x.lineWidth = 10; x.beginPath(); x.moveTo(px, py + 60); x.quadraticCurveTo(px + 20, py, px + 10, py - h + 60); x.stroke();
      x.fillStyle = '#6ab3a5';
      for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; x.beginPath(); x.ellipse(px + 10 + Math.cos(a) * 34, py - h + 60 + Math.sin(a) * 14, 40, 10, a, 0, TAU); x.fill(); }
    }
    jungle(300, '#5fb39a', '#6cc0a6', 22, 54);
    // laguna detrás de la isla
    const lg = x.createLinearGradient(0, 330, 0, 400); lg.addColorStop(0, '#7fe3ef'); lg.addColorStop(1, '#46c4dc');
    x.fillStyle = lg; x.fillRect(0, 338, MW, 120);
    // --- isla de césped ---
    const ig = x.createLinearGradient(0, 340, 0, 700); ig.addColorStop(0, '#a8e35a'); ig.addColorStop(0.5, '#86cc3f'); ig.addColorStop(1, '#5fa82c');
    x.fillStyle = '#3f7a1c'; x.beginPath(); x.ellipse(640, 650, 820, 300, 0, Math.PI, TAU); x.lineTo(1460, 720); x.lineTo(-180, 720); x.closePath(); x.fill();
    x.fillStyle = ig; x.beginPath(); x.ellipse(640, 656, 812, 296, 0, Math.PI, TAU); x.lineTo(1452, 720); x.lineTo(-172, 720); x.closePath(); x.fill();
    for (let i = 0; i < 160; i++) {
      const px = rng() * MW, py = 380 + rng() * 300;
      x.globalAlpha = 0.25; x.fillStyle = rng() < 0.5 ? '#c4f07a' : '#6fb534';
      x.beginPath(); x.ellipse(px, py, 20 + rng() * 40, 6 + rng() * 10, 0, 0, TAU); x.fill();
    }
    x.globalAlpha = 1;
    // --- claro de piedras en el centro ---
    x.fillStyle = '#d9c9a0'; x.strokeStyle = '#a89468'; x.lineWidth = 4;
    x.beginPath(); x.ellipse(640, 478, 380, 96, 0, 0, TAU); x.fill(); x.stroke();
    for (let i = 0; i < 70; i++) {
      const a = rng() * TAU, k = Math.sqrt(rng()), px = 640 + Math.cos(a) * 350 * k, py = 478 + Math.sin(a) * 84 * k;
      x.fillStyle = rng() < 0.5 ? '#c4b388' : '#e8dbb8'; x.beginPath(); x.ellipse(px, py, 10 + rng() * 10, 5 + rng() * 4, 0, 0, TAU); x.fill();
    }
    // --- valla de estacas al fondo ---
    const stake = (px, py, h) => {
      x.fillStyle = '#b07a43'; x.strokeStyle = OUT; x.lineWidth = 3.5;
      x.beginPath(); x.moveTo(px - 9, py); x.lineTo(px - 9, py - h); x.lineTo(px, py - h - 14); x.lineTo(px + 9, py - h); x.lineTo(px + 9, py); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(px - 6, py - h + 2, 3, h - 6);
    };
    for (let px = 60; px < MW - 40; px += 21) {
      const k = (px - 640) / 700, py = 392 + k * k * 120;
      if (px > 470 && px < 810) continue;
      stake(px, py, 46 + rng() * 14);
    }
    x.strokeStyle = OUT; x.lineWidth = 3; x.fillStyle = '#8a5a2b';
    for (const [a, b] of [[60, 470], [810, 1240]]) {
      x.beginPath();
      for (let px = a; px <= b; px += 10) { const k = (px - 640) / 700, py = 392 + k * k * 120 - 30; px === a ? x.moveTo(px, py) : x.lineTo(px, py); }
      x.lineWidth = 8; x.strokeStyle = OUT; x.stroke(); x.lineWidth = 4; x.strokeStyle = '#8a5a2b'; x.stroke();
    }
    // --- árboles redondos detrás ---
    const tree = (px, py, r) => {
      x.fillStyle = '#7a4a22'; x.strokeStyle = OUT; x.lineWidth = 4; rr(x, px - 9, py - 30, 18, 40, 4); x.fill(); x.stroke();
      for (const [ox, oy, s] of [[0, -r * 0.9, 1], [-r * 0.6, -r * 0.55, 0.7], [r * 0.6, -r * 0.55, 0.7]]) {
        x.fillStyle = '#3f9a32'; x.beginPath(); x.arc(px + ox, py - 20 + oy, r * s, 0, TAU); x.fill(); x.stroke();
      }
      for (const [ox, oy, s] of [[0, -r * 0.9, 1], [-r * 0.6, -r * 0.55, 0.7], [r * 0.6, -r * 0.55, 0.7]]) {
        x.fillStyle = '#5cc046'; x.beginPath(); x.arc(px + ox - r * 0.15 * s, py - 24 + oy - r * 0.18 * s, r * s * 0.7, 0, TAU); x.fill();
      }
    };
    tree(500, 380, 46); tree(790, 378, 40); tree(1180, 420, 50); tree(90, 430, 54);
    // --- cabaña de los patos (izquierda) ---
    this.paintHut(x, 290, 452);
    // --- molino panadero (derecha), sin aspas ---
    this.paintMillTower(x, 975, 445);
    // --- pedestal del nido ---
    x.fillStyle = '#9aa3ab'; x.strokeStyle = OUT; x.lineWidth = 4.5;
    x.beginPath(); x.ellipse(640, 440, 120, 34, 0, 0, TAU); x.fill(); x.stroke();
    x.fillStyle = '#b9c1c8'; x.beginPath(); x.ellipse(640, 430, 112, 28, 0, 0, TAU); x.fill(); x.stroke();
    // --- arbustos y flores delante ---
    const bush = (px, py, r, col) => {
      x.strokeStyle = OUT; x.lineWidth = 4;
      for (const [ox, oy, s] of [[-r * 0.7, 0, 0.7], [r * 0.7, 0, 0.7], [0, -r * 0.3, 1]]) { x.fillStyle = col; x.beginPath(); x.arc(px + ox, py + oy, r * s, Math.PI, TAU); x.closePath(); x.fill(); x.stroke(); }
      x.fillStyle = 'rgba(255,255,255,.2)'; x.beginPath(); x.arc(px - r * 0.2, py - r * 0.6, r * 0.3, 0, TAU); x.fill();
    };
    bush(130, 500, 46, '#4fae3a'); bush(1150, 505, 50, '#4fae3a');
    for (let i = 0; i < 90; i++) {
      const px = rng() * MW, py = 430 + rng() * 250, dx = (px - 640) / 400, dy = (py - 478) / 104;
      if (dx * dx + dy * dy < 1) continue;
      const col = ['#ffffff', '#ffe066', '#ff8fab', '#ffffff'][i % 4];
      x.fillStyle = col; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; x.beginPath(); x.arc(px + Math.cos(a) * 3.6, py + Math.sin(a) * 3.6, 2.8, 0, TAU); x.fill(); }
      x.fillStyle = '#f4a261'; x.beginPath(); x.arc(px, py, 2.2, 0, TAU); x.fill();
    }
    // --- agua delantera ---
    const wg = x.createLinearGradient(0, 640, 0, 720); wg.addColorStop(0, '#6fe0f0'); wg.addColorStop(1, '#2aa9d4');
    x.fillStyle = '#e9dca6'; x.beginPath(); x.moveTo(0, 650); x.quadraticCurveTo(320, 618, 640, 640); x.quadraticCurveTo(960, 662, 1280, 630); x.lineTo(1280, 720); x.lineTo(0, 720); x.closePath(); x.fill();
    x.fillStyle = wg; x.beginPath(); x.moveTo(0, 664); x.quadraticCurveTo(320, 634, 640, 656); x.quadraticCurveTo(960, 678, 1280, 646); x.lineTo(1280, 720); x.lineTo(0, 720); x.closePath(); x.fill();
    // --- hojas grandes enmarcando las esquinas ---
    const leaf = (px, py, ang, len, wid, col) => {
      x.save(); x.translate(px, py); x.rotate(ang);
      x.fillStyle = col; x.strokeStyle = 'rgba(20,50,10,.8)'; x.lineWidth = 3;
      x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(len * 0.5, -wid, len, 0); x.quadraticCurveTo(len * 0.5, wid, 0, 0); x.fill(); x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 2; x.beginPath(); x.moveTo(4, 0); x.lineTo(len * 0.9, 0); x.stroke();
      x.restore();
    };
    const lc = ['#1f7a2a', '#2e9a36', '#3fb544', '#26883a'];
    for (let i = 0; i < 16; i++) leaf(-20 + rng() * 30, 300 + rng() * 420, -0.9 + rng() * 1.4, 90 + rng() * 80, 22 + rng() * 14, lc[i % 4]);
    for (let i = 0; i < 16; i++) leaf(MW + 20 - rng() * 30, 300 + rng() * 420, Math.PI + 0.9 - rng() * 1.4, 90 + rng() * 80, 22 + rng() * 14, lc[i % 4]);
    return c;
  },

  paintHut(x, cx, by) {
    x.strokeStyle = OUT; x.lineWidth = 4.5;
    // chimenea
    x.fillStyle = '#9aa3ab'; rr(x, cx + 50, by - 250, 34, 70, 4); x.fill(); x.stroke();
    // paredes de tablones
    x.fillStyle = '#c98a4a'; x.beginPath(); x.moveTo(cx - 110, by); x.lineTo(cx - 100, by - 150); x.lineTo(cx + 100, by - 150); x.lineTo(cx + 110, by); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = 'rgba(58,34,8,.45)'; x.lineWidth = 2.5;
    for (let y = by - 130; y < by; y += 22) { x.beginPath(); x.moveTo(cx - 106, y); x.lineTo(cx + 106, y); x.stroke(); }
    x.strokeStyle = OUT; x.lineWidth = 4.5;
    // puerta verde
    x.fillStyle = '#7ed957'; rr(x, cx - 34, by - 96, 68, 96, 30); x.fill(); x.stroke();
    x.fillStyle = '#4a8f2a'; rr(x, cx - 22, by - 82, 44, 82, 20); x.fill(); x.stroke();
    x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(cx + 12, by - 40, 5, 0, TAU); x.fill(); x.stroke();
    // escalones
    x.fillStyle = '#a8743f'; rr(x, cx - 44, by - 6, 88, 14, 4); x.fill(); x.stroke();
    // ventana redonda con emblema de huevo
    x.fillStyle = '#7fd6ff'; x.beginPath(); x.arc(cx - 70, by - 92, 20, 0, TAU); x.fill(); x.stroke();
    x.fillStyle = '#fff6e0'; x.beginPath(); x.ellipse(cx - 70, by - 92, 8, 11, 0, 0, TAU); x.fill(); x.lineWidth = 2.5; x.stroke(); x.lineWidth = 4.5;
    // tejado de paja
    const roofCol = ['#f4a340', '#ffb85c', '#e8912c'];
    for (let row = 0; row < 4; row++) {
      const y = by - 150 - row * 28, w = 150 - row * 30;
      x.fillStyle = roofCol[row % 3];
      x.beginPath(); x.moveTo(cx - w, y + 8);
      for (let k = 0; k <= 8; k++) { const px = cx - w + k * (w * 2 / 8); x.quadraticCurveTo(px - w / 8, y + 26, px, y + 8); }
      x.lineTo(cx + w * 0.8, y - 24); x.lineTo(cx - w * 0.8, y - 24); x.closePath(); x.fill(); x.stroke();
    }
    x.fillStyle = '#ffcf7a'; x.beginPath(); x.ellipse(cx, by - 262, 36, 14, 0, 0, TAU); x.fill(); x.stroke();
    // cartel
    x.fillStyle = '#e9c48a'; rr(x, cx - 60, by - 186, 120, 30, 8); x.fill(); x.stroke();
    x.fillStyle = OUT; x.font = "20px 'Lilita One', sans-serif"; x.textAlign = 'center'; x.fillText('CUARTEL', cx, by - 164);
  },

  paintMillTower(x, cx, by) {
    x.strokeStyle = OUT; x.lineWidth = 4.5;
    // torre de piedra cónica
    const g = x.createLinearGradient(cx - 70, 0, cx + 70, 0); g.addColorStop(0, '#d7dde2'); g.addColorStop(0.5, '#eef1f3'); g.addColorStop(1, '#aab3ba');
    x.fillStyle = g; x.beginPath(); x.moveTo(cx - 80, by); x.lineTo(cx - 48, by - 230); x.lineTo(cx + 48, by - 230); x.lineTo(cx + 80, by); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = 'rgba(58,34,8,.3)'; x.lineWidth = 2;
    for (let y = by - 30, i = 0; y > by - 230; y -= 26, i++) {
      const k = (by - y) / 230, hw = 80 - 32 * k;
      x.beginPath(); x.moveTo(cx - hw + 2, y); x.lineTo(cx + hw - 2, y); x.stroke();
    }
    x.strokeStyle = OUT; x.lineWidth = 4.5;
    // puerta y ventana
    x.fillStyle = '#8a5a2b'; rr(x, cx - 24, by - 70, 48, 70, 22); x.fill(); x.stroke();
    x.fillStyle = '#7fd6ff'; x.beginPath(); x.arc(cx, by - 150, 14, 0, TAU); x.fill(); x.stroke();
    // cartel de pan
    x.fillStyle = '#e9c48a'; rr(x, cx - 52, by - 112, 104, 28, 8); x.fill(); x.stroke();
    x.fillStyle = OUT; x.font = "18px 'Lilita One', sans-serif"; x.textAlign = 'center'; x.fillText('PANADERÍA', cx, by - 92);
    // tejado de paja
    x.fillStyle = '#f4a340'; x.beginPath(); x.moveTo(cx - 70, by - 224); x.quadraticCurveTo(cx - 40, by - 300, cx, by - 312); x.quadraticCurveTo(cx + 40, by - 300, cx + 70, by - 224);
    x.quadraticCurveTo(cx, by - 206, cx - 70, by - 224); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = 'rgba(58,34,8,.35)'; x.lineWidth = 2;
    for (let k = -3; k <= 3; k++) { x.beginPath(); x.moveTo(cx + k * 18, by - 218); x.quadraticCurveTo(cx + k * 9, by - 270, cx, by - 306); x.stroke(); }
  },

  /* ----- partes animadas ----- */
  drawMillSails(x, cx, cy, a) {
    x.save(); x.translate(cx, cy); x.rotate(a);
    x.strokeStyle = OUT; x.lineJoin = 'round';
    for (let i = 0; i < 4; i++) {
      x.save(); x.rotate(i * Math.PI / 2);
      x.fillStyle = '#8a5a2b'; x.lineWidth = 4; rr(x, -5, -170, 10, 170, 3); x.fill(); x.stroke();
      x.fillStyle = 'rgba(255,248,230,.95)'; x.lineWidth = 3.5; rr(x, 6, -160, 40, 120, 4); x.fill(); x.stroke();
      x.strokeStyle = 'rgba(138,90,43,.8)'; x.lineWidth = 2;
      for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(6, -150 + k * 30); x.lineTo(46, -150 + k * 30); x.stroke(); }
      x.beginPath(); x.moveTo(26, -160); x.lineTo(26, -40); x.stroke();
      x.strokeStyle = OUT; x.restore();
    }
    x.fillStyle = '#e63946'; x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 16, 0, TAU); x.fill(); x.stroke();
    x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, 6, 0, TAU); x.fill();
    x.restore();
  },
  drawNest(x, cx, cy, t) {
    x.save(); x.translate(cx, cy);
    x.lineJoin = 'round'; x.strokeStyle = OUT;
    // halo dorado
    const hg = x.createRadialGradient(0, -60, 10, 0, -60, 170); hg.addColorStop(0, `rgba(255,230,120,${0.45 + Math.sin(t * 2) * 0.1})`); hg.addColorStop(1, 'rgba(255,230,120,0)');
    x.fillStyle = hg; x.fillRect(-180, -230, 360, 260);
    // parte trasera del nido
    x.fillStyle = '#7a4a22'; x.lineWidth = 4.5; x.beginPath(); x.ellipse(0, -30, 100, 34, 0, Math.PI, TAU); x.fill(); x.stroke();
    // huevos
    const egg = (ex, ey, s, gold, wob) => {
      x.save(); x.translate(ex, ey); x.rotate(wob); x.scale(s, s);
      const g = x.createRadialGradient(-10, -40, 3, 0, -30, 48);
      if (gold) { g.addColorStop(0, '#fffbd0'); g.addColorStop(0.5, '#ffd23f'); g.addColorStop(1, '#d99a00'); }
      else { g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, '#fff3d6'); g.addColorStop(1, '#e3cfa6'); }
      x.fillStyle = g; x.lineWidth = 4.5;
      x.beginPath(); x.moveTo(0, -70); x.bezierCurveTo(30, -70, 38, -20, 34, -8); x.bezierCurveTo(30, 6, -30, 6, -34, -8); x.bezierCurveTo(-38, -20, -30, -70, 0, -70); x.closePath(); x.fill(); x.stroke();
      if (!gold) { x.fillStyle = 'rgba(160,190,140,.6)'; for (const [a, b, r] of [[-12, -40, 5], [10, -24, 4], [14, -52, 3]]) { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); } }
      else { x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.ellipse(-12, -48, 6, 12, -0.3, 0, TAU); x.fill(); }
      x.restore();
    };
    const w = Math.sin(t * 9) * 0.05 * Math.max(0, Math.sin(t * 0.8) - 0.6) * 4;
    egg(-48, -22, 0.85, false, -0.15 + w);
    egg(50, -22, 0.85, false, 0.15 - w);
    egg(0, -16, 1.15, true, w * 0.5);
    // parte delantera del nido (ramitas)
    x.fillStyle = '#9a6332'; x.lineWidth = 4.5;
    x.beginPath(); x.ellipse(0, -26, 108, 40, 0, 0, Math.PI); x.lineTo(-108, -34); x.quadraticCurveTo(0, -10, 108, -34); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = '#6b3f17'; x.lineWidth = 3;
    for (let i = 0; i < 12; i++) { const a = 0.15 + i / 12 * (Math.PI - 0.3); x.beginPath(); x.moveTo(Math.cos(a) * 100, -26 + Math.sin(a) * 34); x.lineTo(Math.cos(a + 0.25) * 70, -26 + Math.sin(a + 0.25) * 20); x.stroke(); }
    x.strokeStyle = '#c98a4a'; x.lineWidth = 2.5;
    for (let i = 0; i < 9; i++) { const a = 0.3 + i / 9 * (Math.PI - 0.6); x.beginPath(); x.arc(Math.cos(a) * 60, -14 + Math.sin(a) * 10, 22, a + 2.4, a + 3.3); x.stroke(); }
    x.restore();
  },

  burst(px, py, n = 18, big = false) {
    const cols = ['#ffd23f', '#ff6b6b', '#4fd1ff', '#7ee03a', '#ff9f1c', '#c38bff', '#ffffff'];
    for (let i = 0; i < n; i++) {
      const a = rand(0, TAU), v = rand(big ? 220 : 140, big ? 620 : 360);
      this.parts.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (big ? 260 : 140), t: 0, max: rand(0.7, 1.4),
        c: cols[i % cols.length], s: rand(5, big ? 13 : 9), rot: rand(0, TAU), vr: rand(-12, 12), star: Math.random() < 0.4 });
    }
  },
  update(dt) {
    this.t += dt; CLOCK = this.t;
    for (const p of this.parts) { p.t += dt; p.vy += 900 * dt; p.vx *= 1 - 1.2 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; }
    this.parts = this.parts.filter(p => p.t < p.max && p.y < MH + 40);
    if (this.eggPop > 0) this.eggPop = Math.max(0, this.eggPop - dt * 2.5);
    for (const c of this.clouds) { c.x += c.v * dt; if (c.x > MW + 200) { c.x = -260; c.y = rand(30, 200); } }
    if (Math.random() < dt * 3) this.smoke.push({ x: 357, y: 200, r: rand(10, 16), t: 0, max: rand(2.5, 3.5), vx: rand(6, 16) });
    for (const s of this.smoke) { s.t += dt; s.y -= 26 * dt; s.x += s.vx * dt; s.r += 6 * dt; }
    this.smoke = this.smoke.filter(s => s.t < s.max);
    if (Math.random() < dt * 4) this.sparkles.push({ x: 640 + rand(-110, 110), y: 390 + rand(-110, 10), t: 0, max: rand(0.6, 1.2) });
    for (const s of this.sparkles) s.t += dt;
    this.sparkles = this.sparkles.filter(s => s.t < s.max);
    for (const d of this.ducklings) {
      d.x += d.v * dt; d.ph += dt * 10;
      if (d.x < 400 && d.v < 0 || d.x > 880 && d.v > 0) d.v *= -1;
    }
    for (const f of this.flies) {
      f.a += rand(-3, 3) * dt; f.ph += dt * 14;
      f.x += Math.cos(f.a) * 34 * dt; f.y += Math.sin(f.a) * 34 * dt;
      if (f.x < -20) f.x = MW + 20; if (f.x > MW + 20) f.x = -20; if (f.y < 280) f.a = Math.PI / 2; if (f.y > 640) f.a = -Math.PI / 2;
    }
    this.blinkT -= dt; if (this.blinkT <= 0) { this.blink = 0.14; this.blinkT = rand(2, 4.5); }
    if (this.blink > 0) this.blink -= dt;
    if (Math.random() < dt * 2.5) this.ripples.push({ x: rand(0, MW), y: rand(672, 712), t: 0, max: 1.6 });
    for (const r of this.ripples) r.t += dt;
    this.ripples = this.ripples.filter(r => r.t < r.max);
  },

  draw() {
    const x = this.x, t = this.t;
    x.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    x.drawImage(this.sky, 0, 0);
    // nubes
    for (const c of this.clouds) {
      x.save(); x.translate(c.x, c.y); x.scale(c.s, c.s);
      x.fillStyle = 'rgba(190,225,245,.9)';
      for (const [a, b, r] of [[0, 8, 34], [40, 0, 44], [86, 8, 32], [44, 18, 36]]) { x.beginPath(); x.arc(a, b + 6, r, 0, TAU); x.fill(); }
      x.fillStyle = '#ffffff';
      for (const [a, b, r] of [[0, 8, 34], [40, 0, 44], [86, 8, 32]]) { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); }
      x.restore();
    }
    // plagas asomando detrás de la valla (antes de la escena para quedar detrás)
    for (const p of this.peeks) {
      const k = Math.max(0, Math.sin(t * 0.7 + p.ph)), up = k * k * (p.r * 1.25);
      frontSlime(x, p.x, p.y + p.r * 1.3 - up, p.r, p.col, true, t * 4 + p.ph);
    }
    x.drawImage(this.scene, 0, 0);
    // humo de la chimenea
    for (const s of this.smoke) {
      x.globalAlpha = 0.75 * (1 - s.t / s.max); x.fillStyle = '#f2f2f2'; x.strokeStyle = 'rgba(120,120,120,.4)'; x.lineWidth = 2;
      x.beginPath(); x.arc(s.x, s.y, s.r, 0, TAU); x.fill(); x.stroke();
    }
    x.globalAlpha = 1;
    // aspas del molino
    this.drawMillSails(x, 975, 210, t * 0.7);
    // el gran nido
    x.save(); const ep = this.eggPop; x.translate(640, 440); x.scale(1 + ep * 0.12, 1 - ep * 0.08); x.translate(-640, -440); this.drawNest(x, 640, 440, t); x.restore();
    for (const s of this.sparkles) {
      const k = Math.sin(s.t / s.max * Math.PI);
      x.fillStyle = `rgba(255,255,220,${k})`; x.save(); x.translate(s.x, s.y); x.rotate(t * 2); star(x, 0, 0, 9 * k, 2 * k, 4); x.restore();
    }
    // patitos paseando
    for (const d of this.ducklings) sideDuck(x, d.x, d.y + Math.abs(Math.sin(d.ph)) * -4, 0.32, { body: '#fff176', flip: d.v < 0, flap: Math.sin(d.ph) * 0.3 });
    // patos protagonistas
    const bob = s => Math.sin(t * 2.2 + s) * 4;
    sideDuck(x, 352, 505 + bob(2), 0.5, { body: '#fff3d6', acc: 'chef', hold: 'bread', blink: this.blink > 0 && Math.sin(t) > 0 });
    sideDuck(x, 935, 500 + bob(3), 0.5, { body: '#9a7ae0', acc: 'wizard', flip: true, flap: Math.sin(t * 2) * 0.1 });
    sideDuck(x, 470, 548 + bob(1), 0.78, { body: '#44445a', acc: 'ninja', blink: this.blink > 0, flap: Math.sin(t * 3) * 0.12 });
    sideDuck(x, 812, 548 + bob(0), 0.78, { body: '#ffd84a', acc: 'pirate', flip: true, blink: this.blink > 0, flap: Math.sin(t * 4) * 0.15 });
    // ondas del agua
    for (const r of this.ripples) {
      const k = r.t / r.max; x.globalAlpha = (1 - k) * 0.7; x.strokeStyle = '#fff'; x.lineWidth = 2;
      x.beginPath(); x.ellipse(r.x, r.y, 6 + k * 30, 2 + k * 6, 0, 0, TAU); x.stroke();
    }
    x.globalAlpha = 1;
    // mariposas
    for (const f of this.flies) {
      x.save(); x.translate(f.x, f.y); x.rotate(f.a);
      const w = Math.abs(Math.cos(f.ph));
      x.fillStyle = f.c; x.strokeStyle = 'rgba(0,0,0,.4)'; x.lineWidth = 1;
      x.beginPath(); x.ellipse(-1, -6 * w, 5, 7 * w + 0.4, 0, 0, TAU); x.ellipse(-1, 6 * w, 5, 7 * w + 0.4, 0, 0, TAU); x.fill(); x.stroke();
      x.fillStyle = '#333'; x.fillRect(-4, -1, 8, 2); x.restore();
    }
  },
  drawParts() {
    const x = this.fx;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, this.fcv.width, this.fcv.height);
    x.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    for (const p of this.parts) {
      x.save(); x.translate(p.x, p.y); x.rotate(p.rot); x.globalAlpha = Math.min(1, (p.max - p.t) * 3);
      x.fillStyle = p.c;
      if (p.star) star(x, 0, 0, p.s, p.s * 0.45, 5); else x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      x.restore();
    }
    x.globalAlpha = 1;
  },
  frame(dt) { this.update(Math.min(dt, 0.05)); this.draw(); this.drawParts(); if (curScreen === 'scrMenu') drawMedals(); },
};
