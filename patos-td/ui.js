'use strict';
/* =========================================================
   PATOS EN GUARDIA — interfaz, pantallas y entrada
   ========================================================= */
const UI = {};
const SCREENS = ['scrMenu', 'scrMaps', 'scrDiff', 'scrGame'];
const LEVEL_COL = { Principiante: '#57c214', Intermedio: '#f5a300', Experto: '#ef3b2c' };
let curScreen = 'scrMenu', menuMap = 0, infoKey = '', abKey = '', tipKey = '', toastTimer = null, bannerTimer = null, dragDef = null, wasPlacing = null;
const PREVIEWS = {};

/* ---------- Pantallas ---------- */
function showScreen(id) {
  curScreen = id;
  for (const s of SCREENS) $('#' + s).classList.toggle('on', s === id);
  $('#menuCv').style.visibility = id === 'scrGame' ? 'hidden' : 'visible';
  if (id === 'scrMaps') renderMaps();
  if (id === 'scrDiff') renderDiff();
}
function preview(m) { return PREVIEWS[m.id] || (PREVIEWS[m.id] = renderBg(m, 672, 448).canvas); }
function renderMaps() {
  const g = $('#mapGrid'); g.innerHTML = '';
  MAPS.forEach((m, i) => {
    const b = document.createElement('button'); b.className = 'mapcard'; b.style.animationDelay = i * 0.08 + 's';
    const c = document.createElement('canvas'); c.width = 672; c.height = 448; c.className = 'prev';
    c.getContext('2d').drawImage(preview(m), 0, 0);
    const best = Math.max(...DIFFS.map((_, d) => getBest(m.id, d)));
    b.append(c);
    b.insertAdjacentHTML('beforeend', `<div class="mname">${m.name}</div><div class="lvl" style="--lc:${LEVEL_COL[m.level]}">${m.level}</div>${best ? `<div class="medal">🏅 ${best}</div>` : ''}`);
    b.addEventListener('click', () => { menuMap = i; SFX.play('buy'); showScreen('scrDiff'); });
    g.append(b);
  });
}
function renderDiff() {
  const m = MAPS[menuMap];
  $('#diffTitle').textContent = m.name.toUpperCase();
  $('#bigPrev').getContext('2d').drawImage(preview(m), 0, 0);
  const box = $('#diffBtns'); box.innerHTML = '';
  DIFFS.forEach((d, i) => {
    const b = document.createElement('button'); b.className = 'btn diffbtn ' + ['btn-green', 'btn-yellow', 'btn-red'][i];
    const best = getBest(m.id, i);
    b.innerHTML = `<span class="dn">${d.name.toUpperCase()}</span><span class="ds">🥚 ${d.lives} · 🪙 ${d.money}${best ? ` · 🏅 ronda ${best}` : ''}</span>`;
    b.addEventListener('click', () => { SFX.play('quack'); newGame(menuMap, i); });
    box.append(b);
  });
}

/* ---------- Partida ---------- */
function onNewGame() {
  infoKey = ''; abKey = ''; tipKey = '';
  buildShop(); hidePanel(); showScreen('scrGame'); updateControls();
  $('#upg').className = '';
  toast('👉 Elige un pato de la derecha y colócalo junto al camino', 4);
}
function buildShop() {
  const shop = $('#shop'); shop.innerHTML = '';
  TOWERS.forEach(d => {
    const b = document.createElement('button'); b.className = 'card'; b.dataset.id = d.id;
    b.style.setProperty('--c', d.look.body === '#ffffff' ? '#7ec8e3' : d.look.body);
    const c = document.createElement('canvas'); c.width = 176; c.height = 152;
    const x = c.getContext('2d'); x.scale(2, 2); drawDuck(x, 44, 38, -Math.PI / 2 + 0.4, d, d.water ? 1.25 : 1.8);
    b.append(c);
    b.insertAdjacentHTML('beforeend', `<span class="key">${d.key}</span><span class="pr">🪙 ${price(d.cost)}</span>`);
    b.addEventListener('pointerdown', ev => {
      SFX.init(); if (!G || G.over) return;
      wasPlacing = G.placing;
      if (G.placing !== d) selectPlacing(d);
      dragDef = d;
    });
    b.addEventListener('click', () => { if (wasPlacing === d) { G.placing = null; } wasPlacing = null; });
    b.addEventListener('mouseenter', () => { if (G) G.hoverDef = d; });
    b.addEventListener('mouseleave', () => { if (G) G.hoverDef = null; });
    shop.append(b);
  });
}
function updateShopPrices() { if (G) buildShop(); }
function selectPlacing(d) {
  if (!G || G.over) return;
  if (G.placing === d) { G.placing = null; return; }
  G.placing = d; G.sel = null; SFX.play('buy');
}
function toast(msg, secs = 3) {
  const el = $('#toast'); el.hidden = true; void el.offsetWidth; el.textContent = msg; el.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, secs * 1000);
}
function banner(main, sub, kind) {
  const b = $('#banner'); b.className = ''; void b.offsetWidth;
  b.querySelector('.b-main').textContent = main; b.querySelector('.b-sub').textContent = sub || '';
  b.className = 'show ' + kind;
  clearTimeout(bannerTimer); bannerTimer = setTimeout(() => { b.className = ''; }, 1950);
}
function bumpEl(id, cls) { const p = document.getElementById(id); if (!p) return; p.classList.remove(cls); void p.offsetWidth; p.classList.add(cls); }
function bumpCash() { bumpEl('cashPill', 'bump'); }
let lastLives = 0;

function syncUI() {
  setText('#lives', Math.max(0, Math.ceil(G.lives)));
  if (G.lives < lastLives) bumpEl('livesPill', 'hurt');
  lastLives = G.lives;
  setText('#money', Math.floor(G.money));
  setText('#round', G.freeplay || G.round > WIN_ROUND ? `${G.round}` : `${G.round}/${WIN_ROUND}`);
  document.querySelectorAll('#shop .card').forEach(b => {
    const d = TOWERS.find(t => t.id === b.dataset.id);
    b.classList.toggle('poor', G.money < price(d.cost));
    b.classList.toggle('active', G.placing === d);
  });
  // ficha de ayuda
  const d = G.hoverDef || G.placing;
  const tk = d ? d.id + (G.placing === d) : 'none';
  if (tk !== tipKey) {
    tipKey = tk;
    $('#tip').innerHTML = d
      ? `<h4>${d.name}</h4><p>${d.desc}</p><div class="tp">🪙 ${price(d.cost)}${d.water ? ' · 🌊 en el agua' : ''}</div>${G.placing === d ? '<p class="hint">👆 Clic en el mapa · Esc cancela</p>' : ''}`
      : `<h4>¡Defiende el nido!</h4><p>Las plagas quieren los huevos. Coloca patos junto al camino y pulsa el botón verde.</p><p class="hint">1-8 patos · Espacio ronda · F velocidad · Z/X mejorar</p>`;
  }
  // panel de mejoras
  const k = currentInfoKey();
  if (k !== infoKey) { infoKey = k; renderUpg(); }
  if (G.sel) { const el = document.getElementById('pops'); if (el && el.textContent !== String(G.sel.pops)) el.textContent = G.sel.pops; }
  // habilidades
  const list = G.towers.filter(t => t.stats.ability);
  const key = list.map(t => t.id + t.stats.ability).join(',');
  const bar = $('#abilities');
  if (key !== abKey) {
    abKey = key; bar.innerHTML = '';
    list.forEach(t => {
      const ab = ABILITIES[t.stats.ability];
      const b = document.createElement('button'); b.className = 'ab'; b.dataset.id = t.id; b.title = ab.name;
      b.innerHTML = `<span>${ab.icon}</span><i></i>`;
      b.addEventListener('click', () => useAbility(t));
      bar.append(b);
    });
  }
  bar.querySelectorAll('.ab').forEach(b => {
    const t = G.towers.find(o => o.id === +b.dataset.id); if (!t) return;
    const ab = ABILITIES[t.stats.ability];
    b.querySelector('i').style.height = (t.abCd > 0 ? t.abCd / ab.cd * 100 : 0) + '%';
    b.classList.toggle('ready', t.abCd <= 0);
  });
}
function setText(sel, v) { const el = UI[sel] || (UI[sel] = $(sel)); const s = String(v); if (el.textContent !== s) el.textContent = s; }
function currentInfoKey() {
  const t = G.sel; if (!t) return 'none';
  const ups = [0, 1].map(p => { const st = canUpgrade(t, p); return st === 'ok' ? (G.money >= price(t.def.paths[p][t.tiers[p]].c) ? 'y' : 'n') : st; }).join('');
  return [t.id, t.tiers.join(), t.mode, ups, sellValue(t), upgSideLeft(t)].join('|');
}
function upgSideLeft(t) { return t.x > W * 0.58; }
function renderUpg() {
  const el = $('#upg'), t = G.sel;
  $('#board').classList.toggle('upgl', !!t && upgSideLeft(t));
  if (!t) { el.classList.remove('show'); return; }
  el.classList.toggle('left', upgSideLeft(t));
  const s = t.stats;
  let h = `<div class="portrait"><canvas id="portrait" width="480" height="280"></canvas><div class="pops">💥 <b id="pops">${t.pops}</b></div>
    <button class="x" data-act="close" title="Cerrar (Esc)">✕</button><div class="upg-name">${t.def.name}</div></div>`;
  if (s.kind !== 'farm' && s.kind !== 'pulse') {
    const label = MODES.find(m => m[0] === t.mode)[1];
    h += `<div class="target"><button data-act="tprev">◀</button><b>${label.toUpperCase()}</b><button data-act="tnext">▶</button></div>`;
  } else {
    h += `<div class="target"><b>${s.income ? `🪙 ${Math.round(s.income * (s.incomeMult || 1))} POR RONDA` : '❄️ CONGELA A SU ALREDEDOR'}</b></div>`;
  }
  const tip = u => `<div class="tipbox"><b>${u.n}</b><span>${u.d}</span></div>`;
  for (let p = 0; p < 2; p++) {
    const st = canUpgrade(t, p), path = t.def.paths[p], tier = t.tiers[p];
    if (st === 'lock') { h += '<div class="prow locked"><span class="lk">🔒</span><b>RUTA<br>CERRADA</b></div>'; continue; }
    h += `<div class="prow"><div class="pips">${[0, 1, 2].map(i => `<i class="${i < tier ? 'on' : ''}"></i>`).join('')}</div>`;
    if (tier > 0) { const o = path[tier - 1]; h += `<div class="owned"><div class="oname">${o.n}</div><div class="oic">${o.i}</div><div class="have">YA LO TIENES</div>${tip(o)}</div>`; }
    else h += `<div class="owned empty"><div class="oname">RUTA ${p + 1}</div></div>`;
    if (st === 'ok') {
      const u = path[tier], c = price(u.c);
      h += `<button class="next ${G.money < c ? 'poor' : ''}" data-act="up" data-p="${p}"><div class="oname">${u.n}</div><div class="oic">${u.i}</div><div class="price">🪙${c}</div>${tip(u)}</button>`;
    } else h += '<div class="next max"><div class="oic">⭐</div><b>¡MÁXIMO!</b></div>';
    h += '</div>';
  }
  h += `<div class="upg-foot"><div class="cashbox"><small>${s.ability ? ABILITIES[s.ability].icon + ' ' + ABILITIES[s.ability].name : s.camo ? '👁️ Ve camuflados' : s.armor ? '🛡️ Rompe caparazones' : 'Valor del pato'}</small><b>🪙 ${t.spent}</b></div>
    <button class="sell" data-act="sell">VENDER<small>🪙 ${sellValue(t)}</small></button></div>`;
  el.innerHTML = h;
  const pc = $('#portrait').getContext('2d'); pc.scale(2, 2); drawDuck(pc, 120, 72, -Math.PI / 2 + 0.35, t.def, 2.9, t.tiers);
  el.classList.add('show');
}
function updateControls() {
  if (!G) return;
  const go = $('#go'), spd = $('#spd');
  go.classList.toggle('idle', !G.roundActive && !G.over);
  go.disabled = G.roundActive || G.over;
  $('#goTxt').textContent = G.roundActive ? `RONDA ${G.round}` : `RONDA ${G.round + 1}`;
  spd.classList.toggle('s2', G.speed === 2); spd.classList.toggle('s3', G.speed === 3);
  $('#spdTxt').textContent = `${G.speed}×`;
  $('#auto').classList.toggle('on', G.auto);
  $('#pause').textContent = G.paused ? '▶' : '⏸';
}
function goPressed() {
  if (!G || G.over) return;
  SFX.init();
  if (!G.roundActive) startRound();
}
function cycleSpeed() { if (!G || G.over) return; G.speed = G.speed % 3 + 1; SFX.play('buy'); updateControls(); }
function togglePause() {
  if (!G || G.over) return;
  G.paused = !G.paused; updateControls();
  if (G.paused) showPanel('PAUSA', 'El estanque espera tranquilo...', [['Continuar', togglePause], ['Menú', showMenu]]);
  else hidePanel();
}

/* ---------- Modal ---------- */
function showPanel(title, text, buttons, kind = '') {
  const m = $('#modal'); m.className = kind; m.hidden = false;
  $('#mTitle').textContent = title; $('#mText').textContent = text;
  const row = $('#mBtns'); row.innerHTML = '';
  buttons.forEach(([label, fn], i) => { const b = document.createElement('button'); b.className = 'btn ' + (i ? 'btn-blue' : 'btn-green'); b.textContent = label; b.addEventListener('click', () => { SFX.play('buy'); fn(); }); row.append(b); });
}
function hidePanel() { $('#modal').hidden = true; }
function showMenu() {
  if (G) { G.paused = false; G.over = true; G.sel = null; G.placing = null; }
  hidePanel(); showScreen('scrMenu');
}

/* ---------- Entrada ---------- */
function toLogical(ev) {
  const r = cv.getBoundingClientRect();
  return { x: (ev.clientX - r.left) / r.width * W, y: (ev.clientY - r.top) / r.height * H };
}
function overCanvas(ev) {
  const r = cv.getBoundingClientRect();
  return ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom;
}
window.addEventListener('pointermove', ev => {
  if (curScreen !== 'scrGame') return;
  const p = toLogical(ev); MOUSE.x = p.x; MOUSE.y = p.y;
  if (ev.pointerType === 'mouse' || dragDef) MOUSE.in = overCanvas(ev);
});
window.addEventListener('pointerup', ev => {
  if (dragDef && G && !G.over && overCanvas(ev) && G.placing === dragDef) {
    const p = toLogical(ev);
    const t = placeTower(dragDef, p.x, p.y);
    if (t) { G.placing = null; G.sel = t; wasPlacing = dragDef; }
  }
  dragDef = null;
});
cv.addEventListener('pointerdown', ev => {
  if (!G || G.over || G.paused) return;
  SFX.init();
  const p = toLogical(ev);
  if (ev.button === 2) { G.placing = null; G.sel = null; return; }
  if (G.placing) {
    if (ev.pointerType !== 'mouse' && (!MOUSE.in || Math.hypot(MOUSE.x - p.x, MOUSE.y - p.y) > 24)) { MOUSE.x = p.x; MOUSE.y = p.y; MOUSE.in = true; return; }
    MOUSE.x = p.x; MOUSE.y = p.y;
    const t = placeTower(G.placing, p.x, p.y);
    if (t && !ev.shiftKey) { G.placing = null; G.sel = t; }
    return;
  }
  let hit = null, hd = 32;
  for (const t of G.towers) { const d = Math.hypot(t.x - p.x, t.y - p.y); if (d < hd) { hd = d; hit = t; } }
  if (hit && hit !== G.sel) SFX.play('quack');
  G.sel = hit;
});
cv.addEventListener('contextmenu', ev => ev.preventDefault());
$('#upg').addEventListener('click', ev => {
  const b = ev.target.closest('[data-act]'); if (!b || !G || !G.sel) return;
  const t = G.sel, a = b.dataset.act;
  if (a === 'up') upgrade(t, +b.dataset.p);
  else if (a === 'close') { G.sel = null; }
  else if (a === 'tprev' || a === 'tnext') {
    const i = MODES.findIndex(m => m[0] === t.mode), n = MODES.length;
    t.mode = MODES[(i + (a === 'tnext' ? 1 : n - 1)) % n][0]; SFX.play('buy');
  } else if (a === 'sell') sellTower(t);
});
$('#go').addEventListener('click', goPressed);
$('#spd').addEventListener('click', cycleSpeed);
$('#auto').addEventListener('click', () => { if (!G) return; G.auto = !G.auto; if (G.auto && !G.roundActive && G.round > 0) G.autoT = 0.5; updateControls(); });
function toggleSound() { SFX.on = !SFX.on; const ic = SFX.on ? '🔊' : '🔇'; $('#mute').textContent = ic; $('#btnSound').textContent = ic; }
$('#mute').addEventListener('click', toggleSound);
$('#btnSound').addEventListener('click', () => { SFX.init(); toggleSound(); });
$('#pause').addEventListener('click', togglePause);
$('#btnPlay').addEventListener('click', () => { SFX.init(); SFX.play('quack'); showScreen('scrMaps'); });
$('#btnFull').addEventListener('click', () => {
  if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {});
});
document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { SFX.play('sell'); showScreen(b.dataset.go); }));
window.addEventListener('keydown', ev => {
  if (curScreen !== 'scrGame' || !G || G.over) return;
  if (ev.key === 'p' || ev.key === 'P') { togglePause(); return; }
  if (G.paused || !$('#modal').hidden) return;
  const d = TOWERS.find(t => t.key === ev.key);
  if (d) { selectPlacing(d); return; }
  if (ev.code === 'Space') { ev.preventDefault(); goPressed(); }
  else if (ev.key === 'f' || ev.key === 'F') cycleSpeed();
  else if (ev.key === 'Escape') { G.placing = null; G.sel = null; }
  else if ((ev.key === 'z' || ev.key === 'Z') && G.sel) upgrade(G.sel, 0);
  else if ((ev.key === 'x' || ev.key === 'X') && G.sel) upgrade(G.sel, 1);
});

/* ---------- Escalado: todo cabe en la ventana, sin scroll ---------- */
function fit() {
  const s = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  document.documentElement.style.setProperty('--s', s);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(1080 * s * dpr); cv.height = Math.round(720 * s * dpr);
  VIEW.scale = cv.width / W;
  MENUFX.resize(s);
}
window.addEventListener('resize', fit);

/* ---------- Arranque ---------- */
MENUFX.init();
fit();
showScreen('scrMenu');
document.fonts?.ready.then(() => { infoKey = ''; });
requestAnimationFrame(frame);
