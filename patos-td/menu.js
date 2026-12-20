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
    const g = x.createLinearGradient(0, 0, 0, 360); g.addColorStop(0, '#16a9ef'); g.addColorStop(0.5, '#5fd0ff'); g.addColorStop(1, '#c9f7ff');
    x.fillStyle = g; x.fillRect(0, 0, MW, MH);
    // rayos de sol suaves
    x.save(); x.globalAlpha = 0.13; x.fillStyle = '#fffbe0';
    for (let i = 0; i < 9; i++) {
      const a = 1.75 + i * 0.2, w = 0.05 + (i % 3) * 0.02;
      x.beginPath(); x.moveTo(1040, 60); x.lineTo(1040 + Math.cos(a - w) * 1500, 60 + Math.sin(a - w) * 1500); x.lineTo(1040 + Math.cos(a + w) * 1500, 60 + Math.sin(a + w) * 1500); x.closePath(); x.fill();
    }
    x.restore();
    const sg = x.createRadialGradient(1040, 60, 10, 1040, 60, 320); sg.addColorStop(0, 'rgba(255,246,170,1)'); sg.addColorStop(0.35, 'rgba(255,246,170,.45)'); sg.addColorStop(1, 'rgba(255,246,170,0)');
    x.fillStyle = sg; x.fillRect(0, 0, MW, 420);
    // banco de nubes en el horizonte
    x.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 18; i++) { const px = i * 78 - 20, r = 34 + (i * 37 % 23); x.beginPath(); x.arc(px, 222 + (i * 53 % 17), r, 0, TAU); x.fill(); }
    return c;
  },

  paintScene() {
    const c = document.createElement('canvas'); c.width = MW; c.height = MH; const x = c.getContext('2d');
    const rng = mulberry32(2026);
    x.lineJoin = 'round'; x.lineCap = 'round';
    const ol = (w, col = OUT) => { x.lineWidth = w; x.strokeStyle = col; };

    /* --- ayudantes de dibujo --- */
    // copa de selva (silueta por capas)
    const canopy = (y0, colA, colB, n, sz) => {
      for (let i = 0; i < n; i++) {
        const px = rng() * (MW + 200) - 100, py = y0 + rng() * 36, r = sz * (0.6 + rng() * 0.8);
        x.fillStyle = i % 2 ? colA : colB;
        x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill();
        for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * 0.55; x.beginPath(); x.ellipse(px + Math.cos(a) * r, py + Math.sin(a) * r * 0.9, r * 0.5, r * 0.2, a, 0, TAU); x.fill(); }
      }
      x.fillStyle = colA; x.fillRect(0, y0 + 20, MW, 420);
    };
    // hoja de palmera curvada con nervio y dientes
    const frond = (px, py, ang, len, wid, col, dark, outline) => {
      x.save(); x.translate(px, py); x.rotate(ang);
      x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(len * 0.45, -wid, len, wid * 0.7); x.quadraticCurveTo(len * 0.5, wid * 0.9, 0, 0); x.closePath();
      x.fillStyle = col; x.fill();
      if (outline) { ol(3); x.stroke(); }
      if (dark) {
        x.strokeStyle = dark; x.lineWidth = 2.5;
        x.beginPath(); x.moveTo(2, 0); x.quadraticCurveTo(len * 0.5, -wid * 0.05, len * 0.96, wid * 0.62); x.stroke();
        x.lineWidth = 2;
        for (let k = 1; k < 7; k++) { const t = k / 7, mx = len * t, my = -wid * 0.1 * (1 - t) + wid * 0.6 * t * t; x.beginPath(); x.moveTo(mx, my); x.lineTo(mx + 9, my - wid * 0.55 * (1 - t * 0.6)); x.stroke(); }
      }
      x.restore();
    };
    // palmera de dibujo animado
    const palm = (px, py, h, lean, s = 1, flat = null) => {
      const tx = px + lean, ty = py - h;
      x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + lean * 0.1, py - h * 0.6, tx, ty);
      if (flat) { x.strokeStyle = flat; x.lineWidth = 12 * s; x.stroke(); }
      else {
        ol(17 * s); x.stroke(); x.strokeStyle = '#c4874a'; x.lineWidth = 11 * s; x.stroke();
        x.strokeStyle = '#8a5a2b'; x.lineWidth = 2.5;
        for (let k = 0.08; k < 0.95; k += 0.09) {
          const bx = (1 - k) * (1 - k) * px + 2 * (1 - k) * k * (px + lean * 0.1) + k * k * tx, by = (1 - k) * (1 - k) * py + 2 * (1 - k) * k * (py - h * 0.6) + k * k * ty;
          x.beginPath(); x.arc(bx, by + 4 * s, 6 * s, Math.PI * 1.15, Math.PI * 1.85); x.stroke();
        }
      }
      const angs = [-2.9, -2.45, -2.0, -1.45, -1.0, -0.55, -0.1];
      angs.forEach((a, i) => {
        const col = flat || (i % 2 ? '#8fd630' : '#a6e63c');
        frond(tx, ty, a + (rng() - 0.5) * 0.2, (78 + rng() * 22) * s, 22 * s, col, flat ? null : '#4f9e1f', !flat);
      });
      if (!flat) {
        x.fillStyle = '#7a4a22'; ol(3);
        for (const [ox, oy] of [[-7, 6], [6, 8], [0, 12]]) { x.beginPath(); x.arc(tx + ox * s, ty + oy * s, 7 * s, 0, TAU); x.fill(); x.stroke(); }
      }
    };
    // roca redondeada verde azulada
    const boulder = (px, py, w, h) => {
      const g = x.createLinearGradient(0, py - h, 0, py); g.addColorStop(0, '#9cc4be'); g.addColorStop(1, '#5a8a88');
      x.fillStyle = 'rgba(30,60,20,.25)'; x.beginPath(); x.ellipse(px, py + 2, w * 0.55, h * 0.18, 0, 0, TAU); x.fill();
      x.fillStyle = g; ol(4, '#2d4b4c');
      x.beginPath(); x.moveTo(px - w / 2, py); x.bezierCurveTo(px - w / 2, py - h * 0.9, px - w * 0.2, py - h, px + w * 0.05, py - h); x.bezierCurveTo(px + w * 0.4, py - h, px + w / 2, py - h * 0.6, px + w / 2, py); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.ellipse(px - w * 0.12, py - h * 0.72, w * 0.18, h * 0.1, -0.3, 0, TAU); x.fill();
    };
    // mata de hierba
    const tuft = (px, py, s, col) => {
      x.fillStyle = col;
      for (const [ox, hh, lean] of [[-6, 16, -5], [0, 22, 1], [6, 15, 6]]) { x.beginPath(); x.moveTo(px + ox * s - 4 * s, py); x.lineTo(px + (ox + lean) * s, py - hh * s); x.lineTo(px + ox * s + 4 * s, py); x.closePath(); x.fill(); }
    };
    // hibisco
    const hibiscus = (px, py, r, col) => {
      x.fillStyle = col; ol(1.5, 'rgba(90,10,30,.6)');
      for (let k = 0; k < 5; k++) { const a = k / 5 * TAU - Math.PI / 2; x.beginPath(); x.ellipse(px + Math.cos(a) * r * 0.6, py + Math.sin(a) * r * 0.6, r * 0.62, r * 0.42, a, 0, TAU); x.fill(); x.stroke(); }
      x.fillStyle = '#ffe04d'; x.beginPath(); x.arc(px, py, r * 0.28, 0, TAU); x.fill();
    };
    // arbusto tropical con flores
    const bush = (px, py, r) => {
      ol(4);
      for (const [ox, oy, s, col] of [[-r * 0.75, 0, 0.7, '#3f9e2c'], [r * 0.75, 0, 0.7, '#3f9e2c'], [0, -r * 0.3, 1, '#55b836']]) {
        x.fillStyle = col; x.beginPath(); x.arc(px + ox, py + oy, r * s, Math.PI, TAU); x.closePath(); x.fill(); x.stroke();
      }
      x.fillStyle = 'rgba(200,255,120,.35)'; x.beginPath(); x.ellipse(px - r * 0.2, py - r * 0.95, r * 0.4, r * 0.18, -0.2, 0, TAU); x.fill();
      hibiscus(px - r * 0.45, py - r * 0.55, 9, '#ff4f6d'); hibiscus(px + r * 0.4, py - r * 0.75, 8, '#ff8ab0'); hibiscus(px + r * 0.85, py - r * 0.2, 7, '#ff4f6d');
    };

    /* --- 1. ruinas lejanas: tótems con cabeza de pato --- */
    x.fillStyle = '#86d0c6';
    x.beginPath(); x.moveTo(0, 290); for (let px = 0; px <= MW; px += 40) x.lineTo(px, 250 - Math.sin(px * 0.011) * 26 - Math.sin(px * 0.031) * 10); x.lineTo(MW, 400); x.lineTo(0, 400); x.closePath(); x.fill();
    const totem = (px, base, h, col, eye) => {
      x.fillStyle = col;
      rr(x, px - 30, base - h, 60, h, 8); x.fill();
      x.beginPath(); x.arc(px, base - h - 6, 36, 0, TAU); x.fill();
      x.beginPath(); x.moveTo(px + 26, base - h - 14); x.quadraticCurveTo(px + 66, base - h - 12, px + 62, base - h + 2); x.quadraticCurveTo(px + 40, base - h + 8, px + 26, base - h + 2); x.closePath(); x.fill();
      x.fillStyle = eye; x.beginPath(); x.arc(px + 10, base - h - 14, 8, 0, TAU); x.fill();
      for (let k = 1; k < h / 30; k++) { x.fillRect(px - 30, base - h + k * 30, 60, 4); }
    };
    totem(205, 300, 110, '#6fc0b6', '#4f9f99'); totem(395, 296, 70, '#6fc0b6', '#4f9f99');
    totem(880, 296, 84, '#6fc0b6', '#4f9f99'); totem(1105, 302, 124, '#6fc0b6', '#4f9f99');
    /* --- 2. selva lejana con palmeras en silueta --- */
    canopy(262, '#47a98f', '#52b79b', 28, 58);
    for (const [px, h, l] of [[70, 150, 20], [330, 130, -18], [600, 110, 14], [1010, 140, -16], [1230, 160, 12]]) palm(px, 330, h, l, 0.85, '#3d9a80');
    /* --- 3. selva media, más viva --- */
    canopy(304, '#2e9a4d', '#3bb05a', 24, 52);
    for (let i = 0; i < 40; i++) { const px = rng() * MW, py = 312 + rng() * 30; x.fillStyle = 'rgba(190,255,120,.25)'; x.beginPath(); x.ellipse(px, py, 16 + rng() * 14, 6, -0.3, 0, TAU); x.fill(); }
    /* --- 4. laguna detrás de la isla --- */
    const lg = x.createLinearGradient(0, 336, 0, 420); lg.addColorStop(0, '#7af5f2'); lg.addColorStop(1, '#19bfd8');
    x.fillStyle = lg; x.fillRect(0, 338, MW, 120);
    x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 3;
    for (let i = 0; i < 14; i++) { const px = rng() * MW, py = 346 + rng() * 22; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 14, py - 4, px + 28, py); x.stroke(); }
    /* --- 5. isla: orilla de arena y césped lima --- */
    x.fillStyle = '#f6e0a0'; x.beginPath(); x.ellipse(640, 646, 830, 304, 0, Math.PI, TAU); x.lineTo(1470, 720); x.lineTo(-190, 720); x.closePath(); x.fill();
    x.fillStyle = '#3f8a1a'; x.beginPath(); x.ellipse(640, 654, 815, 296, 0, Math.PI, TAU); x.lineTo(1455, 720); x.lineTo(-175, 720); x.closePath(); x.fill();
    const ig = x.createLinearGradient(0, 360, 0, 700); ig.addColorStop(0, '#c2f24e'); ig.addColorStop(0.45, '#96dc2e'); ig.addColorStop(1, '#62b81e');
    x.fillStyle = ig; x.beginPath(); x.ellipse(640, 660, 808, 292, 0, Math.PI, TAU); x.lineTo(1448, 720); x.lineTo(-168, 720); x.closePath(); x.fill();
    for (let i = 0; i < 150; i++) {
      const px = rng() * MW, py = 390 + rng() * 290;
      x.globalAlpha = 0.28; x.fillStyle = rng() < 0.5 ? '#dcff8a' : '#5aa81c';
      x.beginPath(); x.ellipse(px, py, 18 + rng() * 40, 5 + rng() * 9, 0, 0, TAU); x.fill();
    }
    x.globalAlpha = 1;
    for (let i = 0; i < 120; i++) tuft(rng() * MW, 400 + rng() * 280, 0.7 + rng() * 0.5, rng() < 0.5 ? '#5cae1e' : '#b6ec4a');
    /* --- 6. plaza: arena y adoquines redondeados --- */
    x.fillStyle = '#f3d998'; ol(4, '#c9a45c'); x.beginPath(); x.ellipse(640, 480, 408, 106, 0, 0, TAU); x.fill(); x.stroke();
    x.fillStyle = '#fbe9b8'; x.beginPath(); x.ellipse(630, 470, 360, 80, 0, 0, TAU); x.fill();
    const scol = ['#b9c8c6', '#a7b8b7', '#c8d4d2', '#98abab'];
    for (let ry = -66; ry <= 66; ry += 15) {
      const hw = 318 * Math.sqrt(Math.max(0, 1 - (ry / 74) ** 2)), off = (Math.abs(ry / 15) % 2) * 13;
      for (let rx = -hw + off; rx < hw - 8; rx += 26) {
        if (rng() < 0.12) continue;
        const px = 640 + rx + (rng() - 0.5) * 4, py = 478 + ry + (rng() - 0.5) * 3, w = 20 + rng() * 5;
        x.fillStyle = '#6f8183'; rr(x, px - w / 2, py - 5, w, 12, 6); x.fill();
        x.fillStyle = scol[Math.floor(rng() * 4)]; rr(x, px - w / 2, py - 6, w, 10, 5); x.fill();
        x.fillStyle = 'rgba(255,255,255,.45)'; rr(x, px - w / 2 + 3, py - 5, w - 8, 2.5, 1.2); x.fill();
      }
    }
    for (let i = 0; i < 26; i++) { const a = rng() * TAU; tuft(640 + Math.cos(a) * 404, 480 + Math.sin(a) * 104, 0.8, '#7cc82e'); }
    /* --- 7. valla de estacas atadas con cuerda --- */
    const stake = (px, py, h) => {
      const g = x.createLinearGradient(px - 9, 0, px + 9, 0); g.addColorStop(0, '#a86c34'); g.addColorStop(0.5, '#d89a56'); g.addColorStop(1, '#94592a');
      x.fillStyle = g; ol(3.5);
      x.beginPath(); x.moveTo(px - 9, py); x.lineTo(px - 9, py - h); x.lineTo(px, py - h - 16); x.lineTo(px + 9, py - h); x.lineTo(px + 9, py); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = '#f2d39a'; x.beginPath(); x.moveTo(px - 5, py - h + 1); x.lineTo(px, py - h - 10); x.lineTo(px + 5, py - h + 1); x.closePath(); x.fill();
    };
    for (let px = 60; px < MW - 40; px += 21) {
      const k = (px - 640) / 700, py = 392 + k * k * 120;
      if (px > 470 && px < 810) continue;
      stake(px, py, 46 + rng() * 16);
    }
    for (const [a, b] of [[60, 470], [810, 1240]]) {
      x.beginPath();
      for (let px = a; px <= b; px += 10) { const k = (px - 640) / 700, py = 392 + k * k * 120 - 28; px === a ? x.moveTo(px, py) : x.lineTo(px, py); }
      x.lineWidth = 7; x.strokeStyle = OUT; x.stroke(); x.lineWidth = 3.5; x.strokeStyle = '#e8c27a'; x.stroke();
    }
    /* --- 8. palmeras y rocas del plano medio --- */
    palm(505, 392, 150, -26, 0.95); palm(780, 390, 140, 22, 0.9);
    palm(90, 448, 190, 18, 1.05); palm(1192, 452, 200, -20, 1.1);
    boulder(440, 402, 64, 40); boulder(838, 402, 56, 34); boulder(1080, 470, 70, 46); boulder(196, 472, 62, 40);
    /* --- 9. edificios --- */
    this.paintHut(x, 290, 452);
    this.paintMillTower(x, 975, 445);
    /* --- 10. pedestal del nido: anillo de bloques de piedra --- */
    x.fillStyle = '#5f7476'; ol(4.5); x.beginPath(); x.ellipse(640, 444, 124, 36, 0, 0, TAU); x.fill(); x.stroke();
    for (let k = 0; k < 14; k++) {
      const a0 = k / 14 * TAU, a1 = (k + 0.9) / 14 * TAU;
      x.fillStyle = scol[k % 4]; ol(2.5, '#4d6163');
      x.beginPath(); x.ellipse(640, 436, 120, 32, 0, a0, a1); x.ellipse(640, 436, 86, 20, 0, a1, a0, true); x.closePath(); x.fill(); x.stroke();
    }
    x.fillStyle = '#d9e3e1'; x.beginPath(); x.ellipse(640, 436, 84, 19, 0, 0, TAU); x.fill();
    /* --- 11. arbustos con hibiscos y flores --- */
    bush(130, 500, 46); bush(1150, 505, 50); bush(420, 470, 24); bush(860, 468, 24);
    for (let i = 0; i < 90; i++) {
      const px = rng() * MW, py = 430 + rng() * 250, dx = (px - 640) / 412, dy = (py - 480) / 110;
      if (dx * dx + dy * dy < 1) continue;
      if (rng() < 0.3) { hibiscus(px, py, 5, rng() < 0.5 ? '#ff5d7a' : '#ffb13b'); continue; }
      const col = ['#ffffff', '#ffe066', '#ff8fab', '#ffffff'][i % 4];
      x.fillStyle = col; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; x.beginPath(); x.arc(px + Math.cos(a) * 3.6, py + Math.sin(a) * 3.6, 2.8, 0, TAU); x.fill(); }
      x.fillStyle = '#f4a261'; x.beginPath(); x.arc(px, py, 2.2, 0, TAU); x.fill();
    }
    /* --- 12. playa y agua turquesa delante --- */
    x.fillStyle = '#f8e3a6'; x.beginPath(); x.moveTo(0, 642); x.quadraticCurveTo(320, 612, 640, 634); x.quadraticCurveTo(960, 656, 1280, 624); x.lineTo(1280, 720); x.lineTo(0, 720); x.closePath(); x.fill();
    x.fillStyle = '#e6c983'; x.beginPath(); x.moveTo(0, 656); x.quadraticCurveTo(320, 626, 640, 648); x.quadraticCurveTo(960, 670, 1280, 638); x.lineTo(1280, 720); x.lineTo(0, 720); x.closePath(); x.fill();
    const wg = x.createLinearGradient(0, 650, 0, 720); wg.addColorStop(0, '#5ff0ee'); wg.addColorStop(1, '#0fa3d0');
    x.fillStyle = wg; x.beginPath(); x.moveTo(0, 666); x.quadraticCurveTo(320, 636, 640, 658); x.quadraticCurveTo(960, 680, 1280, 648); x.lineTo(1280, 720); x.lineTo(0, 720); x.closePath(); x.fill();
    x.strokeStyle = '#ffffff'; x.lineWidth = 5;
    x.beginPath(); x.moveTo(0, 666); x.quadraticCurveTo(320, 636, 640, 658); x.quadraticCurveTo(960, 680, 1280, 648); x.stroke();
    x.fillStyle = 'rgba(255,255,255,.75)';
    for (let i = 0; i < 26; i++) { const px = rng() * MW, py = 676 + rng() * 40; x.beginPath(); x.ellipse(px, py, 8 + rng() * 14, 2, 0, 0, TAU); x.fill(); }
    /* --- 13. marco de hojas grandes --- */
    const lc = [['#1f8a2a', '#145c1c'], ['#2fa83a', '#1a6e24'], ['#48c04a', '#257a2c'], ['#2a9a3a', '#176322']];
    for (let i = 0; i < 16; i++) { const [cA, cB] = lc[i % 4]; frond(-20 + rng() * 30, 300 + rng() * 420, -0.9 + rng() * 1.4, 110 + rng() * 80, 26 + rng() * 12, cA, cB, true); }
    for (let i = 0; i < 16; i++) { const [cA, cB] = lc[i % 4]; x.save(); x.translate(MW, 0); x.scale(-1, 1); frond(-20 + rng() * 30, 300 + rng() * 420, -0.9 + rng() * 1.4, 110 + rng() * 80, 26 + rng() * 12, cA, cB, true); x.restore(); }
    // luz cálida general
    const lt = x.createRadialGradient(1040, 60, 50, 1040, 60, 1100); lt.addColorStop(0, 'rgba(255,240,170,.18)'); lt.addColorStop(1, 'rgba(255,240,170,0)');
    x.fillStyle = lt; x.fillRect(0, 0, MW, MH);
    return c;
  },

  /* tejado de hojas de palma: capas con flecos en punta */
  frondRoof(x, cx, yTop, yBot, wTop, wBot, tiers, cols) {
    for (let t = 0; t < tiers; t++) {
      const k0 = t / tiers, k1 = (t + 1) / tiers;
      const y0 = yTop + (yBot - yTop) * k0, y1 = yTop + (yBot - yTop) * k1, w0 = wTop + (wBot - wTop) * k0, w1 = wBot === wTop ? w0 : wTop + (wBot - wTop) * k1;
      const g = x.createLinearGradient(0, y0, 0, y1 + 16); g.addColorStop(0, cols[t % cols.length][0]); g.addColorStop(1, cols[t % cols.length][1]);
      x.fillStyle = g; x.strokeStyle = OUT; x.lineWidth = 4;
      x.beginPath(); x.moveTo(cx - w0 * 0.8, y0 - 6); x.lineTo(cx + w0 * 0.8, y0 - 6); x.lineTo(cx + w1, y1);
      const n = Math.max(5, Math.round(w1 / 14));
      for (let i = n; i >= 0; i--) { const px = cx - w1 + i * (w1 * 2 / n); x.lineTo(px + w1 / n, y1 + 4); x.lineTo(px, y1 + 18 + ((i * 7) % 3) * 3); }
      x.closePath(); x.fill(); x.stroke();
      x.strokeStyle = 'rgba(120,50,0,.35)'; x.lineWidth = 2;
      for (let i = 1; i < n; i++) { const px = cx - w1 + i * (w1 * 2 / n); x.beginPath(); x.moveTo(px * 0.85 + cx * 0.15, y0); x.lineTo(px, y1 + 10); x.stroke(); }
    }
  },

  paintHut(x, cx, by) {
    x.lineJoin = 'round';
    // chimenea de piedras
    x.fillStyle = '#b8c4c4'; x.strokeStyle = OUT; x.lineWidth = 4.5; rr(x, cx + 50, by - 250, 34, 76, 5); x.fill(); x.stroke();
    x.fillStyle = '#93a3a4'; for (let k = 0; k < 4; k++) { rr(x, cx + 54 + (k % 2) * 12, by - 242 + k * 16, 14, 9, 4); x.fill(); }
    x.fillStyle = '#d4dcdc'; x.strokeStyle = OUT; rr(x, cx + 46, by - 256, 42, 12, 4); x.fill(); x.stroke();
    // plataforma de tablones sobre pilotes
    x.fillStyle = '#7a4a22'; for (const px of [-110, -40, 40, 110]) { rr(x, cx + px - 7, by - 4, 14, 18, 3); x.fill(); x.stroke(); }
    x.fillStyle = '#b97c3e'; rr(x, cx - 128, by - 14, 256, 16, 5); x.fill(); x.stroke();
    // paredes de bambú
    const wg = x.createLinearGradient(0, by - 150, 0, by); wg.addColorStop(0, '#f2c27a'); wg.addColorStop(1, '#cf8c45');
    x.fillStyle = wg; x.beginPath(); x.moveTo(cx - 110, by - 12); x.lineTo(cx - 100, by - 150); x.lineTo(cx + 100, by - 150); x.lineTo(cx + 110, by - 12); x.closePath(); x.fill(); x.stroke();
    x.save(); x.clip();
    x.strokeStyle = 'rgba(120,60,10,.45)'; x.lineWidth = 2.5;
    for (let px = cx - 104; px < cx + 110; px += 16) { x.beginPath(); x.moveTo(px, by - 150); x.lineTo(px, by); x.stroke(); }
    x.strokeStyle = 'rgba(255,240,200,.45)'; x.lineWidth = 2;
    for (let px = cx - 100; px < cx + 110; px += 16) { x.beginPath(); x.moveTo(px, by - 150); x.lineTo(px, by); x.stroke(); }
    x.fillStyle = 'rgba(120,60,10,.25)'; for (let px = cx - 104; px < cx + 110; px += 16) for (let y = by - 120; y < by; y += 38) x.fillRect(px - 1, y, 16, 3);
    x.restore();
    x.strokeStyle = OUT; x.lineWidth = 4.5;
    // postes de esquina
    x.fillStyle = '#8a5a2b'; rr(x, cx - 116, by - 152, 16, 142, 5); x.fill(); x.stroke(); rr(x, cx + 100, by - 152, 16, 142, 5); x.fill(); x.stroke();
    // puerta verde arqueada
    x.fillStyle = '#86e05a'; rr(x, cx - 34, by - 104, 68, 92, 30); x.fill(); x.stroke();
    x.fillStyle = '#3f9a22'; rr(x, cx - 22, by - 90, 44, 78, 20); x.fill(); x.stroke();
    x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(cx + 12, by - 48, 5, 0, TAU); x.fill(); x.stroke();
    // escalones
    x.fillStyle = '#c98a4a'; rr(x, cx - 46, by - 16, 92, 12, 4); x.fill(); x.stroke();
    x.fillStyle = '#b07a43'; rr(x, cx - 54, by - 4, 108, 12, 4); x.fill(); x.stroke();
    // ventana redonda con huevo
    x.fillStyle = '#7fe0ff'; x.beginPath(); x.arc(cx - 66, by - 92, 20, 0, TAU); x.fill(); x.stroke();
    x.fillStyle = '#fff6e0'; x.beginPath(); x.ellipse(cx - 66, by - 92, 8, 11, 0, 0, TAU); x.fill(); x.lineWidth = 2.5; x.stroke(); x.lineWidth = 4.5;
    // jardinera con flores
    x.fillStyle = '#8a5a2b'; rr(x, cx - 92, by - 66, 52, 12, 4); x.fill(); x.stroke();
    for (const [ox, col] of [[-84, '#ff4f6d'], [-72, '#ffd23f'], [-60, '#ff8ab0'], [-48, '#ff4f6d']]) {
      x.fillStyle = '#3f9e2c'; x.beginPath(); x.arc(cx + ox, by - 68, 6, 0, TAU); x.fill();
      x.fillStyle = col; x.beginPath(); x.arc(cx + ox, by - 72, 4.5, 0, TAU); x.fill();
    }
    // tejado de hojas de palma (naranja con remate verde)
    this.frondRoof(x, cx, by - 250, by - 150, 44, 150, 3, [['#ffc35c', '#f0901c'], ['#ffb347', '#e8791a'], ['#ffa63a', '#d96a12']]);
    this.frondRoof(x, cx, by - 268, by - 236, 30, 58, 1, [['#a6e63c', '#5fb51f']]);
    x.fillStyle = '#8fd630'; x.strokeStyle = OUT; x.lineWidth = 3.5;
    for (const a of [-2.4, -1.9, -1.57, -1.25, -0.75]) { x.beginPath(); x.moveTo(cx, by - 262); x.quadraticCurveTo(cx + Math.cos(a) * 20 - 6, by - 262 + Math.sin(a) * 20, cx + Math.cos(a) * 36, by - 262 + Math.sin(a) * 34); x.quadraticCurveTo(cx + Math.cos(a) * 18 + 6, by - 262 + Math.sin(a) * 16, cx, by - 262); x.fill(); x.stroke(); }
    // cartel
    x.fillStyle = '#f6dca0'; x.strokeStyle = OUT; x.lineWidth = 4.5; rr(x, cx - 62, by - 188, 124, 32, 8); x.fill(); x.stroke();
    x.fillStyle = '#7a4a22'; x.beginPath(); x.arc(cx - 52, by - 172, 3, 0, TAU); x.arc(cx + 52, by - 172, 3, 0, TAU); x.fill();
    x.fillStyle = OUT; x.font = "20px 'Lilita One', sans-serif"; x.textAlign = 'center'; x.fillText('CUARTEL', cx, by - 165);
  },

  paintMillTower(x, cx, by) {
    x.lineJoin = 'round'; x.strokeStyle = OUT; x.lineWidth = 4.5;
    // zócalo de rocas
    x.fillStyle = '#8fa9a8'; x.beginPath(); x.ellipse(cx, by - 2, 96, 18, 0, 0, TAU); x.fill(); x.stroke();
    // torre de piedra cálida
    const g = x.createLinearGradient(cx - 80, 0, cx + 80, 0); g.addColorStop(0, '#f2e2bf'); g.addColorStop(0.45, '#fff6e2'); g.addColorStop(1, '#d6bf92');
    x.fillStyle = g; x.beginPath(); x.moveTo(cx - 80, by - 6); x.lineTo(cx - 48, by - 230); x.lineTo(cx + 48, by - 230); x.lineTo(cx + 80, by - 6); x.closePath(); x.fill(); x.stroke();
    x.save(); x.clip();
    for (let y = by - 30, row = 0; y > by - 236; y -= 22, row++) {
      const k = (by - y) / 230, hw = 80 - 32 * k;
      for (let px = cx - hw + (row % 2) * 14; px < cx + hw; px += 28) {
        x.fillStyle = 'rgba(150,110,60,.25)'; rr(x, px, y, 26, 20, 6); x.fill();
        x.strokeStyle = 'rgba(120,80,30,.45)'; x.lineWidth = 2; rr(x, px, y, 26, 20, 6); x.stroke();
      }
    }
    x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(cx + 30, by - 240, 60, 240);
    x.restore();
    x.strokeStyle = OUT; x.lineWidth = 4.5;
    // balconcillo de madera
    x.fillStyle = '#b97c3e'; rr(x, cx - 66, by - 132, 132, 12, 4); x.fill(); x.stroke();
    x.strokeStyle = '#8a5a2b'; x.lineWidth = 3; for (let px = cx - 58; px <= cx + 58; px += 14) { x.beginPath(); x.moveTo(px, by - 132); x.lineTo(px, by - 150); x.stroke(); }
    x.strokeStyle = OUT; x.lineWidth = 4; x.beginPath(); x.moveTo(cx - 62, by - 150); x.lineTo(cx + 62, by - 150); x.stroke();
    x.lineWidth = 4.5;
    // puerta, ventana y cartel
    x.fillStyle = '#9a6332'; rr(x, cx - 24, by - 76, 48, 70, 22); x.fill(); x.stroke();
    x.strokeStyle = 'rgba(58,34,8,.5)'; x.lineWidth = 2; x.beginPath(); x.moveTo(cx, by - 70); x.lineTo(cx, by - 8); x.stroke();
    x.strokeStyle = OUT; x.lineWidth = 4.5;
    x.fillStyle = '#7fe0ff'; x.beginPath(); x.arc(cx, by - 176, 14, 0, TAU); x.fill(); x.stroke();
    x.fillStyle = '#f6dca0'; rr(x, cx - 54, by - 114, 108, 28, 8); x.fill(); x.stroke();
    x.fillStyle = OUT; x.font = "18px 'Lilita One', sans-serif"; x.textAlign = 'center'; x.fillText('PANADERÍA', cx, by - 94);
    // sacos de harina
    for (const [ox, s] of [[-62, 1], [-44, 0.8]]) {
      x.fillStyle = '#fff3d6'; x.beginPath(); x.ellipse(cx + ox, by - 18 * s, 13 * s, 17 * s, 0, 0, TAU); x.fill(); x.stroke();
      x.fillStyle = '#e8c27a'; x.fillRect(cx + ox - 6 * s, by - 34 * s, 12 * s, 4);
    }
    // tejado cónico de hojas de palma
    this.frondRoof(x, cx, by - 300, by - 222, 22, 76, 3, [['#ffc35c', '#f0901c'], ['#ffb347', '#e8791a'], ['#ffa63a', '#d96a12']]);
    x.fillStyle = '#8fd630'; x.strokeStyle = OUT; x.lineWidth = 3.5;
    for (const a of [-2.5, -2.0, -1.57, -1.15, -0.65]) { x.beginPath(); x.moveTo(cx, by - 304); x.quadraticCurveTo(cx + Math.cos(a) * 18 - 5, by - 304 + Math.sin(a) * 18, cx + Math.cos(a) * 32, by - 304 + Math.sin(a) * 30); x.quadraticCurveTo(cx + Math.cos(a) * 16 + 5, by - 304 + Math.sin(a) * 14, cx, by - 304); x.fill(); x.stroke(); }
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
    if (typeof SETTINGS !== 'undefined' && !SETTINGS.confetti) return;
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
