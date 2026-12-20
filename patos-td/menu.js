'use strict';
/* =========================================================
   PATOS EN GUARDIA — fondo animado del menú
   Estanque con patos nadando y una mini batalla en el camino.
   ========================================================= */
const MW = 1280, MH = 720;
const MENUFX = {
  cv: null, x: null, t: 0, bg: null, scale: 1,
  pond: { x: 640, y: 330, rx: 560, ry: 205 },
  path: [[-40, 668], [260, 650], [520, 676], [780, 648], [1040, 672], [1320, 654]],
  swimmers: [], ripples: [], pads: [], sparkles: [], slimes: [], shots: [], parts: [], defenders: [], flies: [],
  spawnT: 0,

  init() {
    this.cv = $('#menuCv'); this.x = this.cv.getContext('2d');
    this.P = buildPath(this.path);
    this.bg = this.paintBg();
    const looks = TOWERS.filter(d => !d.water);
    for (let i = 0; i < 6; i++) {
      this.swimmers.push({ a: rand(0, TAU), v: rand(0.12, 0.22) * (i % 2 ? 1 : -1), k: rand(0.45, 0.85), def: looks[i % looks.length], wake: 0, bob: rand(0, 6) });
    }
    for (let i = 0; i < 14; i++) {
      const a = rand(0, TAU), k = Math.sqrt(rand(0.1, 0.9));
      this.pads.push({ x: this.pond.x + Math.cos(a) * this.pond.rx * k, y: this.pond.y + Math.sin(a) * this.pond.ry * k, r: rand(12, 22), rot: rand(0, TAU), flower: Math.random() < 0.35, ph: rand(0, 6) });
    }
    for (let i = 0; i < 18; i++) this.sparkles.push(this.newSparkle());
    this.defenders = [
      { x: 230, y: 610, def: TOWERS[0], cd: 0, ang: Math.PI / 2, anim: 0 },
      { x: 640, y: 616, def: TOWERS[1], cd: 0.3, ang: Math.PI / 2, anim: 0 },
      { x: 1010, y: 612, def: TOWERS[4], cd: 0.6, ang: Math.PI / 2, anim: 0 },
    ];
    const cols = ['#ffd166', '#ff8fab', '#a0e7ff', '#ffffff', '#c3a6ff'];
    for (let i = 0; i < 6; i++) this.flies.push({ x: rand(0, MW), y: rand(0, MH), a: rand(0, TAU), c: cols[i % 5], ph: rand(0, 6) });
  },
  newSparkle() {
    const a = rand(0, TAU), k = Math.sqrt(Math.random()) * 0.92;
    return { x: this.pond.x + Math.cos(a) * this.pond.rx * k, y: this.pond.y + Math.sin(a) * this.pond.ry * k, t: rand(-2, 0), max: rand(0.8, 1.6) };
  },
  resize(s) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.cv.width = Math.round(MW * s * dpr); this.cv.height = Math.round(MH * s * dpr);
    this.scale = this.cv.width / MW;
  },

  paintBg() {
    const c = document.createElement('canvas'); c.width = MW; c.height = MH;
    const x = c.getContext('2d'), rng = mulberry32(99), P = this.pond;
    const g = x.createLinearGradient(0, 0, 0, MH); g.addColorStop(0, '#8fd65f'); g.addColorStop(1, '#5cb43c');
    x.fillStyle = g; x.fillRect(0, 0, MW, MH);
    for (let i = 0; i < 320; i++) {
      x.globalAlpha = 0.3; x.fillStyle = i % 2 ? '#6fc24a' : '#a6e070';
      x.beginPath(); x.ellipse(rng() * MW, rng() * MH, 14 + rng() * 50, 8 + rng() * 22, rng() * 3, 0, TAU); x.fill();
    }
    x.globalAlpha = 0.55; x.strokeStyle = '#4e9e30'; x.lineWidth = 1.6;
    for (let i = 0; i < 500; i++) { const a = rng() * MW, b = rng() * MH; x.beginPath(); x.moveTo(a, b); x.lineTo(a - 2, b - 6); x.moveTo(a, b); x.lineTo(a + 2, b - 7); x.stroke(); }
    x.globalAlpha = 1;
    // estanque
    x.fillStyle = '#efdca4'; x.beginPath(); x.ellipse(P.x, P.y, P.rx + 14, P.ry + 14, 0, 0, TAU); x.fill();
    x.fillStyle = '#d9c084'; x.beginPath(); x.ellipse(P.x, P.y + 4, P.rx + 4, P.ry + 4, 0, 0, TAU); x.fill();
    const wg = x.createRadialGradient(P.x, P.y - 40, 20, P.x, P.y, P.rx);
    wg.addColorStop(0, '#8ff0ff'); wg.addColorStop(0.5, '#45c4ec'); wg.addColorStop(1, '#1d82c0');
    x.fillStyle = wg; x.beginPath(); x.ellipse(P.x, P.y, P.rx, P.ry, 0, 0, TAU); x.fill();
    x.strokeStyle = 'rgba(255,255,255,.45)'; x.lineWidth = 3; x.beginPath(); x.ellipse(P.x, P.y, P.rx - 8, P.ry - 8, 0, 0, TAU); x.stroke();
    // juncos
    for (let i = 0; i < 40; i++) {
      const a = rng() * TAU, px = P.x + Math.cos(a) * (P.rx + 8), py = P.y + Math.sin(a) * (P.ry + 8);
      for (let k = 0; k < 3; k++) {
        const bx = px + (k - 1) * 4, h = 16 + rng() * 14;
        x.strokeStyle = '#3d8a28'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(bx, py); x.lineTo(bx + (k - 1) * 3, py - h); x.stroke();
        if (k === 1 && rng() < 0.7) { x.fillStyle = '#7a4a25'; x.beginPath(); x.ellipse(bx, py - h, 3, 6, 0, 0, TAU); x.fill(); }
      }
    }
    // camino inferior
    const tr = () => { x.beginPath(); this.path.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); };
    x.lineJoin = 'round'; x.lineCap = 'round';
    x.save(); x.translate(0, 4); tr(); x.strokeStyle = 'rgba(30,60,10,.28)'; x.lineWidth = 62; x.stroke(); x.restore();
    tr(); x.strokeStyle = '#6f777e'; x.lineWidth = 58; x.stroke();
    tr(); x.strokeStyle = '#8e969d'; x.lineWidth = 50; x.stroke();
    const PP = this.P, cols = ['#c9ced3', '#bfc5cb', '#d5d9dd', '#b6bcc2'];
    for (let d = 0, row = 0; d < PP.total; d += 15, row++) {
      const s = PP.segs.find(g => d <= g.start + g.len) || PP.segs[PP.segs.length - 1];
      const t = (d - s.start) / s.len, bx = s.x1 + (s.x2 - s.x1) * t, by = s.y1 + (s.y2 - s.y1) * t;
      for (const off of (row % 2 ? [-12, 12] : [-17, 0, 17])) {
        const px = bx - Math.sin(s.ang) * off, py = by + Math.cos(s.ang) * off, sh = row % 2 ? 22 : 14, sw = 12 + rng() * 2;
        x.save(); x.translate(px, py); x.rotate(s.ang + (rng() - 0.5) * 0.25);
        x.fillStyle = '#7c848b'; rr(x, -sw / 2, -sh / 2 + 1.5, sw, sh, 4); x.fill();
        x.fillStyle = cols[Math.floor(rng() * cols.length)]; rr(x, -sw / 2, -sh / 2, sw, sh - 1.5, 4); x.fill();
        x.fillStyle = 'rgba(255,255,255,.35)'; rr(x, -sw / 2 + 2, -sh / 2 + 1.5, sw - 5, 3, 1.5); x.fill();
        x.restore();
      }
    }
    // flores
    for (let i = 0; i < 120; i++) {
      const px = rng() * MW, py = rng() * MH, dx = (px - P.x) / (P.rx + 30), dy = (py - P.y) / (P.ry + 30);
      if (dx * dx + dy * dy < 1 || Math.abs(py - 662) < 34) continue;
      const col = ['#ffffff', '#ffe066', '#ff8fab', '#bdb2ff', '#ff9f1c'][i % 5];
      x.fillStyle = col; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; x.beginPath(); x.arc(px + Math.cos(a) * 3.4, py + Math.sin(a) * 3.4, 2.6, 0, TAU); x.fill(); }
      x.fillStyle = '#f4a261'; x.beginPath(); x.arc(px, py, 2, 0, TAU); x.fill();
    }
    // árboles en las esquinas
    for (const [tx, ty, r] of [[40, 60, 60], [130, 20, 44], [1240, 70, 62], [1150, 18, 42], [30, 560, 46], [1255, 560, 50], [-10, 330, 58], [1290, 330, 60]]) {
      x.fillStyle = 'rgba(0,0,0,.2)'; x.beginPath(); x.ellipse(tx + 8, ty + 10, r, r * 0.8, 0, 0, TAU); x.fill();
      for (const [ox, oy, s] of [[0, 0, 1], [-0.45, -0.2, 0.65], [0.45, -0.25, 0.6], [0.1, 0.4, 0.6]]) { x.fillStyle = '#2f7d32'; x.beginPath(); x.arc(tx + ox * r, ty + oy * r, r * s, 0, TAU); x.fill(); }
      for (const [ox, oy, s] of [[0, 0, 1], [-0.45, -0.2, 0.65], [0.45, -0.25, 0.6], [0.1, 0.4, 0.6]]) { x.fillStyle = '#4caf50'; x.beginPath(); x.arc(tx + ox * r - 3, ty + oy * r - 4, r * s * 0.72, 0, TAU); x.fill(); }
    }
    // viñeta suave
    const vg = x.createRadialGradient(MW / 2, MH / 2, MH * 0.4, MW / 2, MH / 2, MW * 0.75);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,40,10,.35)');
    x.fillStyle = vg; x.fillRect(0, 0, MW, MH);
    return c;
  },

  update(dt) {
    this.t += dt; CLOCK = this.t;
    const P = this.pond;
    for (const s of this.swimmers) {
      s.a += s.v * dt;
      s.x = P.x + Math.cos(s.a) * P.rx * s.k; s.y = P.y + Math.sin(s.a) * P.ry * s.k;
      const dx = -Math.sin(s.a) * P.rx * s.k * Math.sign(s.v), dy = Math.cos(s.a) * P.ry * s.k * Math.sign(s.v);
      s.ang = Math.atan2(dy, dx);
      s.wake -= dt; if (s.wake <= 0) { s.wake = 0.35; this.ripples.push({ x: s.x - Math.cos(s.ang) * 18, y: s.y - Math.sin(s.ang) * 18, t: 0, max: 1.6 }); }
    }
    for (const r of this.ripples) r.t += dt;
    this.ripples = this.ripples.filter(r => r.t < r.max);
    for (const s of this.sparkles) { s.t += dt; if (s.t > s.max) Object.assign(s, this.newSparkle()); }
    for (const f of this.flies) {
      f.a += rand(-3, 3) * dt; f.ph += dt * 14;
      f.x += Math.cos(f.a) * 34 * dt; f.y += Math.sin(f.a) * 34 * dt;
      if (f.x < -20) f.x = MW + 20; if (f.x > MW + 20) f.x = -20; if (f.y < -20) f.y = MH + 20; if (f.y > MH + 20) f.y = -20;
    }
    // mini batalla
    this.spawnT -= dt;
    if (this.spawnT <= 0) {
      this.spawnT = rand(0.7, 1.4);
      const type = ['b', 'm', 'q', 'L', 'b', 'm'][Math.floor(rand(0, 6))];
      this.slimes.push(this.mkSlime(type, 0));
    }
    for (const e of this.slimes) {
      e.dist += e.T.spd * 0.8 * dt;
      if (e.flash > 0) e.flash -= dt;
      const p = this.posAt(e.dist); e.x = p.x; e.y = p.y; e.ang = p.ang;
      if (e.dist > this.P.total) e.dead = true;
    }
    for (const d of this.defenders) {
      d.cd -= dt; d.anim = Math.max(0, d.anim - dt * 5);
      if (d.cd > 0) continue;
      let best = null, bd = 260;
      for (const e of this.slimes) { if (e.dead) continue; const dd = Math.hypot(e.x - d.x, e.y - d.y); if (dd < bd) { bd = dd; best = e; } }
      if (!best) continue;
      const lead = this.posAt(best.dist + best.T.spd * 0.8 * (bd / 520));
      d.ang = Math.atan2(lead.y - d.y, lead.x - d.x); d.cd = 0.55; d.anim = 1;
      const kind = d.def.base.proj;
      this.shots.push({ x: d.x, y: d.y, vx: Math.cos(d.ang) * 520, vy: Math.sin(d.ang) * 520, life: 0.7, kind, r: 7 });
    }
    for (const s of this.shots) {
      s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
      for (const e of this.slimes) {
        if (e.dead || Math.hypot(e.x - s.x, e.y - s.y) > e.T.r + s.r) continue;
        s.life = 0; this.popSlime(e); break;
      }
    }
    this.shots = this.shots.filter(s => s.life > 0);
    this.slimes = this.slimes.filter(e => !e.dead);
    for (const p of this.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.93; p.vy *= 0.93; p.life -= dt; }
    this.parts = this.parts.filter(p => p.life > 0);
  },
  posAt(d) {
    const s = this.P.segs; let i = 0;
    while (i < s.length - 1 && d > s[i].start + s[i].len) i++;
    const g = s[i], t = clamp((d - g.start) / g.len, 0, 1);
    return { x: g.x1 + (g.x2 - g.x1) * t, y: g.y1 + (g.y2 - g.y1) * t, ang: g.ang };
  },
  mkSlime(type, dist) {
    const T = ENEMIES[type];
    return { type, T, dist, x: -40, y: 660, ang: 0, wob: rand(0, 6), camo: false, frozen: 0, slowT: 0, permaT: 0, burnT: 0, flash: 0, dead: false };
  },
  popSlime(e) {
    e.dead = true;
    for (let i = 0; i < 9; i++) { const a = rand(0, TAU), v = rand(60, 200); this.parts.push({ x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.45, max: 0.45, color: e.T.color, size: rand(2.5, 5), star: i % 3 === 0 }); }
    this.ripples.push({ x: e.x, y: e.y, t: 0, max: 0.25, pop: true, r: e.T.r });
    for (const [i, k] of e.T.kids.entries()) { const c = this.mkSlime(k, e.dist - i * 12); c.flash = 0.08; const p = this.posAt(c.dist); c.x = p.x; c.y = p.y; this.slimes.push(c); }
    SFX.play('pop');
  },

  draw() {
    const x = this.x, P = this.pond, t = this.t;
    x.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    x.drawImage(this.bg, 0, 0);
    // agua animada
    x.save(); x.beginPath(); x.ellipse(P.x, P.y, P.rx, P.ry, 0, 0, TAU); x.clip();
    x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 2;
    for (let i = 0; i < 22; i++) {
      const bx = ((i * 137 + t * 22) % (P.rx * 2 + 100)) + P.x - P.rx - 50, by = P.y - P.ry + 20 + (i * 53) % (P.ry * 2 - 30);
      x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(bx + 12, by - 4 + Math.sin(t * 2 + i) * 2, bx + 24, by); x.stroke();
    }
    // reflejo del sol
    const sg = x.createRadialGradient(P.x - 180, P.y - 90, 5, P.x - 180, P.y - 90, 200);
    sg.addColorStop(0, `rgba(255,255,255,${0.28 + Math.sin(t) * 0.05})`); sg.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = sg; x.fillRect(P.x - P.rx, P.y - P.ry, P.rx * 2, P.ry * 2);
    x.restore();
    for (const r of this.ripples) {
      const k = r.t / r.max;
      if (r.pop) { x.globalAlpha = 1 - k; x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.arc(r.x, r.y, r.r * (0.6 + k * 1.2), 0, TAU); x.stroke(); continue; }
      x.globalAlpha = (1 - k) * 0.6; x.strokeStyle = '#ffffff'; x.lineWidth = 2;
      x.beginPath(); x.ellipse(r.x, r.y, 6 + k * 30, 3 + k * 14, 0, 0, TAU); x.stroke();
    }
    x.globalAlpha = 1;
    for (const p of this.pads) {
      const bob = Math.sin(t * 1.2 + p.ph) * 2;
      x.fillStyle = 'rgba(0,40,60,.2)'; x.beginPath(); x.ellipse(p.x + 3, p.y + 4 + bob, p.r, p.r * 0.85, 0, 0, TAU); x.fill();
      x.fillStyle = '#56c25a'; x.strokeStyle = '#2e7d32'; x.lineWidth = 2;
      x.beginPath(); x.moveTo(p.x, p.y + bob); x.arc(p.x, p.y + bob, p.r, p.rot + 0.35 + t * 0.05, p.rot + TAU - 0.35 + t * 0.05); x.closePath(); x.fill(); x.stroke();
      if (p.flower) {
        x.fillStyle = '#ff8fb1'; for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + t * 0.2; x.beginPath(); x.ellipse(p.x + Math.cos(a) * 5, p.y + bob + Math.sin(a) * 5, 5, 3, a, 0, TAU); x.fill(); }
        x.fillStyle = '#ffe066'; x.beginPath(); x.arc(p.x, p.y + bob, 3.5, 0, TAU); x.fill();
      }
    }
    for (const s of this.sparkles) {
      if (s.t < 0) continue;
      const k = Math.sin(s.t / s.max * Math.PI);
      x.fillStyle = `rgba(255,255,255,${k * 0.9})`; x.save(); x.translate(s.x, s.y); x.rotate(t);
      star(x, 0, 0, 7 * k, 1.5 * k, 4); x.restore();
    }
    for (const s of this.swimmers) drawDuck(x, s.x, s.y + Math.sin(t * 3 + s.bob) * 1.5, s.ang, s.def, 1.7);
    for (const e of this.slimes) drawEnemy(x, e);
    for (const d of this.defenders) drawDuck(x, d.x, d.y, d.ang, d.def, 1.45 + d.anim * 0.15);
    for (const s of this.shots) drawProj(x, s);
    for (const p of this.parts) {
      x.globalAlpha = Math.max(0, p.life / p.max); x.fillStyle = p.color;
      if (p.star) { x.save(); x.translate(p.x, p.y); x.rotate(p.life * 8); star(x, 0, 0, p.size * 1.5, p.size * 0.6, 5); x.restore(); }
      else { x.beginPath(); x.arc(p.x, p.y, p.size, 0, TAU); x.fill(); }
    }
    x.globalAlpha = 1;
    for (const f of this.flies) {
      x.save(); x.translate(f.x, f.y); x.rotate(f.a);
      const w = Math.abs(Math.cos(f.ph));
      x.fillStyle = f.c; x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 1;
      x.beginPath(); x.ellipse(-1, -5 * w, 4.5, 6 * w + 0.4, 0, 0, TAU); x.ellipse(-1, 5 * w, 4.5, 6 * w + 0.4, 0, 0, TAU); x.fill(); x.stroke();
      x.fillStyle = '#333'; x.fillRect(-4, -1, 8, 2); x.restore();
    }
  },
  frame(dt) { this.update(Math.min(dt, 0.05)); this.draw(); },
};
