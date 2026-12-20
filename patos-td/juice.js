'use strict';
/* =========================================================
   PATOS EN GUARDIA — «dopamina» en partida y protección gráfica
   - Recupera los gráficos si el navegador pierde los lienzos
     (lo que dejaba el mapa sin fondo y con rastros).
   - Combos, monedas que vuelan al contador, barra del jefe,
     destellos al disparar, celebración al mejorar, aviso de vidas.
   Envuelve funciones de game.js/ui.js sin cambiar las reglas.
   ========================================================= */
const JUICE = {
  combo: 0, comboLast: 0, comboShown: 0, comboBest: 0,
  shownMoney: 0, lastNow: 0, checkT: 0, coinsLive: 0, coinSfxT: 0,
  scratch: null, sx: null,
  MILESTONES: [[25, '¡GENIAL!'], [50, '¡INCREÍBLE!'], [100, '¡IMPARABLE!'], [200, '¡PATÁSTICO!'], [400, '¡LEYENDA!'], [800, '¡DIOS PATO!']],
};

/* ---------- 1. Protección: si se pierden los lienzos, se repintan ---------- */
function rebuildGfx() {
  try {
    if (G && G.map) { const keep = G.trees; BG = renderBg(G.map, W * 2, H * 2); G.trees = keep; watchCanvas(BG.canvas); }
    if (typeof PREVIEWS !== 'undefined') for (const k in PREVIEWS) delete PREVIEWS[k];
    if (typeof MENUFX !== 'undefined' && MENUFX.x) { MENUFX.sky = MENUFX.paintSky(); MENUFX.scene = MENUFX.paintScene(); watchCanvas(MENUFX.scene); }
    if (G && curScreen === 'scrGame') { buildShop(); infoKey = ''; }
  } catch (e) { /* se reintentará en la siguiente comprobación */ }
}
function watchCanvas(c) {
  if (!c || !c.addEventListener || c._watched) return;
  c._watched = true;
  c.addEventListener('contextrestored', () => rebuildGfx());
}
// un lienzo «perdido» se vuelve transparente: lo comprobamos leyendo unos píxeles
function canvasLost(c) {
  if (!c || !c.width) return false;
  try {
    const cx = c.getContext('2d');
    if (cx.isContextLost && cx.isContextLost()) return true;
    if (!JUICE.scratch) { JUICE.scratch = document.createElement('canvas'); JUICE.scratch.width = 3; JUICE.scratch.height = 1; JUICE.sx = JUICE.scratch.getContext('2d', { willReadFrequently: true }); }
    const s = JUICE.sx; s.clearRect(0, 0, 3, 1);
    s.drawImage(c, c.width * 0.13, c.height * 0.21, 1, 1, 0, 0, 1, 1);
    s.drawImage(c, c.width * 0.52, c.height * 0.63, 1, 1, 1, 0, 1, 1);
    s.drawImage(c, c.width * 0.88, c.height * 0.41, 1, 1, 2, 0, 1, 1);
    const d = s.getImageData(0, 0, 3, 1).data;
    return d && d.length === 12 && d[3] === 0 && d[7] === 0 && d[11] === 0;
  } catch (e) { return false; }
}
function checkGfx() {
  if (curScreen === 'scrGame' && BG && canvasLost(BG.canvas)) rebuildGfx();
  else if (curScreen !== 'scrGame' && typeof MENUFX !== 'undefined' && MENUFX.scene && canvasLost(MENUFX.scene)) rebuildGfx();
}
if (typeof cv !== 'undefined') watchCanvas(cv);

/* Los dibujos fijos (mapa, escenario del menú, miniaturas) se convierten en imágenes normales.
   Un lienzo puede «perderse» si el navegador anda justo de memoria gráfica; una imagen no:
   el navegador la vuelve a cargar solo. Además libera memoria de la tarjeta gráfica. */
function stabilize(obj, key) {
  const c = obj && obj[key];
  if (!c || !c.toBlob || typeof Image === 'undefined' || typeof URL === 'undefined') return;
  try {
    c.toBlob(b => {
      if (!b) return;
      const img = new Image(), url = URL.createObjectURL(b);
      img.onload = () => {
        if (obj[key] !== c) { URL.revokeObjectURL(url); return; }
        obj[key] = img; c.width = 0; c.height = 0; // libera el lienzo
      };
      img.src = url;
    });
  } catch (e) { /* si falla, se sigue usando el lienzo */ }
}
function canvasToImg(c, cls) {
  try {
    const img = new Image(); img.src = c.toDataURL(); img.className = cls; img.draggable = false; img.alt = '';
    if (c.id) img.id = c.id;
    c.replaceWith(img);
  } catch (e) { /* se queda el lienzo */ }
}
const _renderBg = renderBg;
// solo el mapa de la partida (las miniaturas de los mapas guardan su lienzo en otro sitio)
renderBg = function (map, cw, ch) { const r = _renderBg(map, cw, ch); if (cw === W * 2) stabilize(r, 'canvas'); return r; };
if (typeof MENUFX !== 'undefined') {
  const _ps = MENUFX.paintScene.bind(MENUFX), _pk = MENUFX.paintSky.bind(MENUFX);
  MENUFX.paintScene = function () { const c = _ps(); setTimeout(() => stabilize(MENUFX, 'scene'), 0); return c; };
  MENUFX.paintSky = function () { const c = _pk(); setTimeout(() => stabilize(MENUFX, 'sky'), 0); return c; };
  if (MENUFX.scene) { stabilize(MENUFX, 'scene'); stabilize(MENUFX, 'sky'); }
}
const _buildShop = buildShop;
buildShop = function () {
  _buildShop();
  if (document.querySelectorAll) document.querySelectorAll('#shop .card canvas').forEach(c => canvasToImg(c, 'cimg'));
};
const _renderUpg = renderUpg;
renderUpg = function () {
  _renderUpg();
  const c = document.getElementById && document.getElementById('portrait');
  if (c && c.tagName === 'CANVAS') canvasToImg(c, 'pimg');
};
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(checkGfx, 120); });

/* ---------- 2. Dibujo: fondo limpio cada fotograma + efectos nuevos ---------- */
const _draw = draw;
draw = function () {
  // limpia el lienzo entero: aunque el fondo fallara, nunca quedan rastros
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = (G && G.map && G.map.grass) || '#6cc04a';
  ctx.fillRect(0, 0, cv.width, cv.height);
  _draw();
};
const _drawEffect = drawEffect;
drawEffect = function (x, f) {
  const k = f.t / f.max;
  switch (f.type) {
    case 'muzzle': {
      x.globalAlpha = 1 - k; x.fillStyle = '#fff6c2';
      star(x, f.x, f.y, 9 * (1 - k * 0.4), 3.5, 6);
      x.fillStyle = 'rgba(255,210,80,.55)'; x.beginPath(); x.arc(f.x, f.y, 11 * (0.6 + k), 0, TAU); x.fill();
      x.globalAlpha = 1; return;
    }
    case 'shine': { // rayos dorados al mejorar
      x.save(); x.translate(f.x, f.y); x.rotate(k * 1.2); x.globalAlpha = (1 - k) * 0.85;
      const r = 26 + k * 70;
      x.fillStyle = '#fff2a8';
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a - 0.09) * r, Math.sin(a - 0.09) * r); x.lineTo(Math.cos(a + 0.09) * r, Math.sin(a + 0.09) * r); x.closePath(); x.fill(); }
      x.restore(); x.globalAlpha = 1; return;
    }
    case 'dust': {
      x.globalAlpha = (1 - k) * 0.8; x.fillStyle = '#f4ecd8';
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, d = 14 + k * 26; x.beginPath(); x.arc(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * 0.6 + 6, 6 * (1 - k) + 2, 0, TAU); x.fill(); }
      x.globalAlpha = 1; return;
    }
  }
  _drawEffect(x, f);
};

/* ---------- 3. Bucle: límites de partículas para que nunca se sature ---------- */
const _update = update;
update = function (dt) {
  _update(dt);
  if (!G) return;
  if (G.particles.length > 900) G.particles.splice(0, G.particles.length - 900);
  if (G.effects.length > 220) G.effects.splice(0, G.effects.length - 220);
  if (G.texts.length > 40) G.texts.splice(0, G.texts.length - 40);
};
const _confetti = confetti;
confetti = function (x, y, n = 160) {
  n = Math.min(n, Math.max(0, 750 - G.particles.length));
  if (n > 0) _confetti(x, y, n);
};

/* ---------- 4. Disparos: destello en el pico ---------- */
const _updateTower = updateTower;
updateTower = function (t, dt) {
  const shots = t.shots;
  _updateTower(t, dt);
  if (t.shots !== shots && G.effects.length < 160 && (t.stats.kind === 'proj' || t.stats.kind === 'hitscan')) {
    const d = (t.def.look.acc === 'pirate' ? 30 : 22) * DUCK_SC;
    G.effects.push({ type: 'muzzle', x: t.x + Math.cos(t.angle) * d, y: t.y + Math.sin(t.angle) * d, t: 0, max: 0.09 });
  }
};

/* ---------- 5. Colocar y mejorar: rebote, polvo, rayos y confeti ---------- */
const _placeTower = placeTower;
placeTower = function (def, x, y) {
  const t = _placeTower(def, x, y);
  if (t) {
    G.effects.push({ type: 'dust', x: t.x, y: t.y, t: 0, max: 0.45 });
    G.effects.push({ type: 'ring', x: t.x, y: t.y, r0: 8, r1: 46, t: 0, max: 0.3, color: '#ffffff' });
  }
  return t;
};
const _upgrade = upgrade;
upgrade = function (t, p) {
  const before = t ? t.tiers[p] : 0;
  _upgrade(t, p);
  if (!t || t.tiers[p] === before) return;
  const tier = t.tiers[p];
  t.born = 0; // vuelve a hacer la animación de rebote
  G.effects.push({ type: 'shine', x: t.x, y: t.y, t: 0, max: 0.6 });
  G.effects.push({ type: 'ring', x: t.x, y: t.y, r0: 12, r1: 70, t: 0, max: 0.4, color: '#ffd60a' });
  confetti(t.x, t.y, tier >= 3 ? 70 : 26);
  G.effects.push({ type: 'word', x: t.x, y: t.y - 4, txt: tier >= 3 ? '¡MÁXIMO!' : '¡MEJORA!', t: 0, max: 0.9 });
  if (tier >= 3) { G.shake = Math.max(G.shake, 0.25); SFX.play('win'); }
  bumpEl('upg', 'flashup');
};

/* ---------- 6. Combos ---------- */
const _popFx = popFx;
popFx = function (e) {
  _popFx(e);
  const now = performance.now();
  if (now - JUICE.comboLast > 1300) JUICE.combo = 0;
  JUICE.combo++; JUICE.comboLast = now;
  for (const [n, txt] of JUICE.MILESTONES) {
    if (JUICE.combo === n) {
      G.effects.push({ type: 'word', x: W / 2, y: H * 0.36, txt: `${txt} ×${n}`, t: 0, max: 1.2 });
      SFX.play('upgrade');
      bumpEl('combo', 'mile');
    }
  }
};

/* ---------- 7. Monedas que vuelan al contador ---------- */
function boardPoint(lx, ly) { return { x: lx * 1080 / W, y: ly * 720 / H }; }
function flyCoins(fromX, fromY, n) {
  const board = $('#board'), pill = $('#cashPill');
  if (!board || !pill || !board.getBoundingClientRect || !pill.getBoundingClientRect || !document.body || !document.body.animate) return;
  const br = board.getBoundingClientRect(), pr = pill.getBoundingClientRect();
  const sc = br.width / 1080 || 1;
  const tx = (pr.left - br.left) / sc + 22, ty = (pr.top - br.top) / sc + 22;
  n = Math.min(n, 14 - JUICE.coinsLive);
  for (let i = 0; i < n; i++) {
    const c = document.createElement('div'); c.className = 'flycoin'; c.textContent = '🪙';
    const sx = fromX + rand(-26, 26), sy = fromY + rand(-16, 16);
    c.style.left = sx + 'px'; c.style.top = sy + 'px';
    board.append(c); JUICE.coinsLive++;
    const midX = (sx + tx) / 2 + rand(-60, 60), midY = Math.min(sy, ty) - rand(60, 140);
    const a = c.animate([
      { transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 },
      { transform: 'translate(-50%,-50%) scale(1.25)', opacity: 1, offset: 0.12 },
      { transform: `translate(calc(${midX - sx}px - 50%), calc(${midY - sy}px - 50%)) scale(1.05) rotate(180deg)`, offset: 0.55 },
      { transform: `translate(calc(${tx - sx}px - 50%), calc(${ty - sy}px - 50%)) scale(.55) rotate(360deg)`, opacity: 1 },
    ], { duration: 650 + i * 55, delay: i * 45, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'both' });
    a.onfinish = () => {
      c.remove(); JUICE.coinsLive--; bumpCash();
      const now = performance.now(); if (now - JUICE.coinSfxT > 70) { JUICE.coinSfxT = now; SFX.play('coin'); }
    };
  }
}
const _gain = gain;
gain = function (v, x, y) {
  _gain(v, x, y);
  const p = boardPoint(x, y); flyCoins(p.x, p.y, Math.min(5, 1 + Math.floor(v / 40)));
};
const _endRound = endRound;
endRound = function () {
  _endRound();
  flyCoins(540, 300, 12);
  JUICE.combo = 0;
};

/* ---------- 8. Vidas perdidas: destello rojo ---------- */
const _leak = leak;
leak = function (e) { _leak(e); bumpEl('vig', 'hit'); };

/* ---------- 9. Interfaz: combo, barra del jefe, contador de monedas ---------- */
const _syncUI = syncUI;
syncUI = function () {
  _syncUI();
  const now = performance.now(), dt = Math.min(0.1, (now - (JUICE.lastNow || now)) / 1000); JUICE.lastNow = now;
  // el dinero «cuenta» hacia arriba; al gastar baja al instante
  const m = Math.floor(G.money);
  if (m < JUICE.shownMoney || Math.abs(m - JUICE.shownMoney) > 50000) JUICE.shownMoney = m;
  else JUICE.shownMoney += Math.ceil((m - JUICE.shownMoney) * Math.min(1, dt * 9));
  const me = $('#money'); if (me) { const s = String(JUICE.shownMoney); if (me.textContent !== s) me.textContent = s; }
  // combo
  const cb = $('#combo');
  if (cb) {
    const live = JUICE.combo >= 10 && now - JUICE.comboLast < 1300;
    cb.classList.toggle('on', live);
    if (live && JUICE.comboShown !== JUICE.combo) {
      JUICE.comboShown = JUICE.combo;
      cb.querySelector('b').textContent = '×' + JUICE.combo;
      cb.style.setProperty('--h', Math.max(0, 50 - JUICE.combo * 0.25) + 'deg');
      bumpEl('combo', 'tick');
    }
  }
  // barra del jefe
  const bb = $('#bossbar');
  if (bb) {
    let boss = null; for (const e of G.enemies) if (!e.dead && e.T.boss && (!boss || e.hp > boss.hp)) boss = e;
    bb.classList.toggle('on', !!boss);
    if (boss) {
      const k = clamp(boss.hp / boss.maxHp, 0, 1);
      if (bb.dataset.name !== boss.T.name) { bb.dataset.name = boss.T.name; bb.querySelector('.bb-name').textContent = boss.T.name.toUpperCase(); }
      bb.style.setProperty('--k', k.toFixed(4));
      if (boss.flash > 0) bumpEl('bossbar', 'hit');
    }
  }
  // pocas vidas: borde rojo que late
  const vig = $('#vig'); if (vig) vig.classList.toggle('low', !G.over && G.lives > 0 && G.lives <= G.maxLives * 0.25);
  // comprobación periódica de los gráficos
  JUICE.checkT -= dt; if (JUICE.checkT <= 0) { JUICE.checkT = 2; checkGfx(); }
};
const _onNewGame = onNewGame;
onNewGame = function () {
  JUICE.combo = 0; JUICE.shownMoney = Math.floor(G.money);
  if (BG) watchCanvas(BG.canvas);
  const bb = $('#bossbar'); if (bb) bb.classList.remove('on');
  _onNewGame();
};
// el menú también se vigila
if (typeof MENUFX !== 'undefined') {
  const _mf = MENUFX.frame.bind(MENUFX);
  MENUFX.frame = function (dt) {
    _mf(dt);
    JUICE.checkT -= dt; if (JUICE.checkT <= 0) { JUICE.checkT = 3; checkGfx(); }
  };
}
