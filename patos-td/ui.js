'use strict';
/* =========================================================
   PATOS EN GUARDIA — interfaz, pantallas y entrada
   ========================================================= */
const UI = {};
const SCREENS = ['scrMenu', 'scrMaps', 'scrGame', 'scrInfo', 'scrSettings'];
let curScreen = 'scrMenu', menuMap = 0, infoKey = '', abKey = '', tipKey = '', toastTimer = null, bannerTimer = null, dragDef = null, wasPlacing = null;
const PREVIEWS = {};

/* ---------- Pantallas ---------- */
function showScreen(id) {
  const instant = id === 'scrMenu';
  if (curScreen !== id && !instant) { const w = document.getElementById('wipe'); if (w && w.classList) { w.classList.remove('go'); void w.offsetWidth; w.classList.add('go'); } }
  if (instant) { const r = $('#root'); if (r && r.classList) { r.classList.add('instant'); requestAnimationFrame(() => requestAnimationFrame(() => r.classList.remove('instant'))); } }
  curScreen = id;
  if (id === 'scrGame' && MENUFX.fx) MENUFX.clearFx();
  for (const s of SCREENS) $('#' + s).classList.toggle('on', s === id);
  $('#menuCv').style.visibility = id === 'scrGame' ? 'hidden' : 'visible';
  if (id !== 'scrMaps') eggMode = false;
  if (id === 'scrMaps') renderMaps();
  if (id === 'scrMenu') renderProg();
  if (id === 'scrSettings') renderSettings();
  if (typeof MUSIC !== 'undefined') MUSIC.update();
}
function preview(m) { return PREVIEWS[m.id] || (PREVIEWS[m.id] = renderBg(m, 672, 448).canvas); }
function renderMaps() {
  const g = $('#mapGrid'); g.innerHTML = '';
  $('#scrMaps').classList.toggle('eggmode', eggMode);
  MAPS.forEach((m, i) => {
    const b = document.createElement('button'); b.className = 'mapcard'; b.style.animationDelay = i * 0.08 + 's';
    const c = document.createElement('canvas'); c.width = 672; c.height = 448; c.className = 'prev';
    c.getContext('2d').drawImage(preview(m), 0, 0);
    const best = getBest(m.id, m.diff), open = mapUnlocked(i), won = mapWon(i);
    if (!open) b.classList.add('locked');
    b.append(c);
    b.insertAdjacentHTML('beforeend', `<div class="mname">${m.name}</div>` +
      (open ? (won ? '<div class="mstate won">🏆 ¡COMPLETADO!</div>' : `<div class="mstate">${best ? `Mejor ronda: ${best} / ${WIN_ROUND}` : '¡Nuevo!'}</div>`)
        : `<div class="lockov"><span>🔒</span></div><div class="mstate lock">Gana en ${MAPS[i - 1].name}</div>`) +
      `<div class="medal d${m.diff}">${DIFFS[m.diff].name}</div>` +
      (eggMap() === m.id ? '<div class="eggbadge">🪙 +1000</div>' : ''));
    b.addEventListener('click', () => {
      if (eggMode) { SFX.play('buy'); eggConfirm(i); return; }
      if (!mapUnlocked(i)) { SFX.play('error'); b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); return; }
      menuMap = i; SFX.play('quack'); newGame(i, m.diff);
    });
    g.append(b);
  });
}

/* ---------- Partida ---------- */
function onNewGame() {
  if (eggMap() === G.map.id) { G.money += 1000; setEgg('used'); setTimeout(() => { toast('🥚 ¡+1000 monedas del huevo dorado!', 4); if (typeof flyCoins === 'function') flyCoins(540, 360, 14); }, 600); }
  infoKey = ''; abKey = ''; tipKey = '';
  if (SETTINGS.autoStart) G.auto = true;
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
  if (G.paused) showPanel('PAUSA', `Ronda ${G.round} · ${G.map.name} · ${G.diff.name}`, [['▶ Continuar', togglePause], ['↻ Reiniciar', () => { hidePanel(); newGame(G.mapIdx, G.diffIdx); }], ['🏠 Menú', showMenu]], 'pause');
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
function toggleSound() { SETTINGS.muteAll = !SETTINGS.muteAll; saveSettings(); applyAudio(); if (curScreen === 'scrSettings') renderSettings(); }
$('#mute').addEventListener('click', toggleSound);
$('#pause').addEventListener('click', togglePause);
$('#btnPlay').addEventListener('click', () => { SFX.init(); SFX.play('quack'); showScreen('scrMaps'); });
/* confeti en cada clic del menú y huevo dorado pulsable */
function rootPos(ev) { const r = $('#root').getBoundingClientRect(); return { x: (ev.clientX - r.left) / r.width * 1280, y: (ev.clientY - r.top) / r.height * 720 }; }
$('#root').addEventListener('pointerdown', ev => {
  if (curScreen === 'scrGame') return;
  const p = rootPos(ev);
  if (curScreen === 'scrMenu' && ev.target.id === 'scrMenu' && Math.hypot(p.x - 640, p.y - 388) < 70) {
    SFX.init(); SFX.play('quack'); MENUFX.eggPop = 1; MENUFX.burst(640, 380, 60, true);
    if (eggState() === 'none') setTimeout(eggPrize, 450);
    return;
  }
  const btn = ev.target.closest && ev.target.closest('button');
  MENUFX.burst(p.x, p.y, btn ? 22 : 8, !!btn);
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

/* ---------- Progreso: nivel, experiencia y huevos dorados ---------- */
function loadProg() { try { return JSON.parse(localStorage.getItem('patosTD_prog')) || { xp: 0, eggs: 0 }; } catch (e) { return { xp: 0, eggs: 0 }; } }
function saveProg(p) { try { localStorage.setItem('patosTD_prog', JSON.stringify(p)); } catch (e) { /* sin almacenamiento */ } }
function lvlInfo(xp) { let lvl = 1, need = 100, left = xp; while (left >= need) { left -= need; lvl++; need = 100 + (lvl - 1) * 60; } return { lvl, cur: left, need }; }
function addXP(n) { const p = loadProg(); p.xp += n; saveProg(p); }
function addEggs(n) { const p = loadProg(); p.eggs += n; saveProg(p); }
function renderProg() { /* el menú ya no muestra nivel ni contador de huevos */ }

/* ---------- Huevo dorado: 1000 monedas extra para una partida (una sola vez) ---------- */
// estado guardado: nada = sin canjear · 'map:<id>' = pendiente en ese mapa · 'used' = ya gastado
function eggState() { try { const v = localStorage.getItem('patosTD_egg2'); return !v ? 'none' : v === 'used' ? 'used' : 'pending'; } catch (e) { return 'used'; } }
function eggMap() { try { const v = localStorage.getItem('patosTD_egg2') || ''; return v.startsWith('map:') ? v.slice(4) : null; } catch (e) { return null; } }
function setEgg(v) { try { localStorage.setItem('patosTD_egg2', v); } catch (e) { /* nada */ } }
let eggMode = false;
// al pulsar el huevo: directamente a los 3 pantanos para elegir dónde va el extra
function eggPrize() { SFX.play('win'); eggChooseMap(); }
// lleva a la pantalla de mapas para elegir dónde canjearlas
function eggChooseMap() { hidePanel(); eggMode = true; showScreen('scrMaps'); }
function eggConfirm(i) {
  const m = MAPS[i];
  showPanel('¡VIGILA!', `Solo se puede canjear una vez. Las 1000 monedas extra serán para tu próxima partida en ${m.name} (${DIFFS[m.diff].name}).`,
    [['🪙 Canjear', () => {
      setEgg('map:' + m.id); hidePanel(); eggMode = false; renderMaps(); SFX.play('coin');
      const card = document.querySelectorAll('#mapGrid .mapcard')[i]; if (card) card.classList.add('gotegg');
      MENUFX.burst(260 + i * 380, 250, 80, true);
    }], ['◀ Volver', hidePanel]], 'egg');
}

/* ---------- Medallones del menú (dibujos animados en canvas) ---------- */
function drawMedals() {
  document.querySelectorAll('.mcv').forEach(c => {
    const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height);
    if (c.dataset.draw === 'duck') {
      sideDuck(x, 96, 200 + Math.sin(CLOCK * 3) * 3, 1.25, { body: '#ffd84a', acc: 'ninja', flap: Math.sin(CLOCK * 5) * 0.15 });
    } else {
      frontSlime(x, 74, 196, 46, '#b36bff', true, CLOCK * 5);
      frontSlime(x, 150, 206, 40, '#4fb3ff', true, CLOCK * 5 + 2);
    }
  });
}

/* ---------- Fichas: patos, plagas, récords, ayuda ---------- */
const ENEMY_INFO = {
  g: 'La plaga más débil. Un solo golpe y adiós.',
  b: 'Al explotar suelta una gotita.',
  m: 'Rápida y escurridiza. Se convierte en burbuja.',
  q: 'Muy veloz. Al caer suelta una medusa.',
  L: 'Aguanta varios golpes y se divide en dos burbujas.',
  C: 'Su caparazón solo se rompe con explosiones o magia.',
  S: 'JEFE · Ronda 20. Duro como una piedra y suelta caracoles.',
  G: 'JEFE FINAL · Ronda 40. La pesadilla del estanque.',
};
function renderInfo(kind, from) {
  $('#scrInfo .back').dataset.go = from || 'scrMenu';
  const body = $('#infoBody'), title = $('#infoTitle'); body.innerHTML = '';
  if (kind === 'patos') {
    title.textContent = 'LOS PATOS';
    const g = document.createElement('div'); g.className = 'dex'; body.append(g);
    TOWERS.forEach((d, i) => {
      const card = document.createElement('div'); card.className = 'dexcard'; card.style.setProperty('--i', i);
      const c = document.createElement('canvas'); c.width = 300; c.height = 224;
      const x = c.getContext('2d'); x.scale(2, 2); drawDuck(x, 75, 60, -Math.PI / 2 + 0.4, d, d.water ? 1.6 : 2.3);
      card.append(c);
      const b = d.base, chips = [`<span class="chip">🪙 ${price(d.cost)}</span>`];
      if (b.camo) chips.push('<span class="chip g">👁️ Camuflados</span>');
      if (b.armor) chips.push('<span class="chip r">🛡️ Caparazones</span>');
      if (d.water) chips.push('<span class="chip b">🌊 Agua</span>');
      card.insertAdjacentHTML('beforeend', `<h4>${d.name}</h4><p>${d.desc}</p><div class="chips">${chips.join('')}</div>`);
      g.append(card);
    });
  } else if (kind === 'plagas') {
    title.textContent = 'LAS PLAGAS';
    const g = document.createElement('div'); g.className = 'dex'; body.append(g);
    Object.entries(ENEMIES).forEach(([k, T], i) => {
      const card = document.createElement('div'); card.className = 'dexcard'; card.style.setProperty('--i', i);
      const c = document.createElement('canvas'); c.width = 300; c.height = 224;
      const x = c.getContext('2d'); x.scale(2, 2);
      const sc = Math.min(2.2, 40 / T.r);
      x.translate(75, 58); x.scale(sc, sc);
      drawEnemy(x, { T, type: k, x: 0, y: 0, wob: i, frozen: 0, camo: false, ang: 0, hp: T.hp, maxHp: T.hp, slowT: 0, permaT: 0, burnT: 0, flash: 0 });
      card.append(c);
      const chips = [`<span class="chip">❤️ ${RBE[k]}</span>`, `<span class="chip b">💨 ${T.spd}</span>`];
      if (T.armored) chips.push('<span class="chip r">🛡️ Acorazado</span>');
      if (T.boss) chips.push('<span class="chip p">👑 Jefe</span>');
      card.insertAdjacentHTML('beforeend', `<h4>${T.name}</h4><p>${ENEMY_INFO[k] || ''}</p><div class="chips">${chips.join('')}</div>`);
      g.append(card);
    });
  } else if (kind === 'records') {
    title.textContent = 'RÉCORDS';
    let h = '<table class="rectab"><tr><th></th><th>MEJOR RONDA</th><th>ESTADO</th></tr>';
    let wins = 0;
    MAPS.forEach((m, i) => {
      const b = getBest(m.id, m.diff), won = mapWon(i), open = mapUnlocked(i); if (won) wins++;
      h += `<tr><td>${m.name}</td><td class="${won ? 'won' : ''}">${open ? (b || '—') : '🔒'}</td><td class="${won ? 'won' : ''}">${won ? '🏆 Completado' : open ? 'Disponible' : '🔒 Bloqueado'}</td></tr>`;
    });
    h += `</table><div class="recsum">Mapas completados: ${wins} / ${MAPS.length} · Supera la ronda ${WIN_ROUND} para completar un mapa y desbloquear el siguiente</div>`;
    body.innerHTML = h;
  } else {
    title.textContent = 'CÓMO JUGAR';
    const cards = [
      ['🥚 El objetivo', 'Las plagas recorren el camino para robar los huevos del nido. Cada una que llega te quita huevos. ¡Aguanta 40 rondas!'],
      ['🦆 Coloca patos', 'Pulsa un pato de la tienda (o arrástralo) y suéltalo junto al camino. El círculo blanco indica que puedes ponerlo ahí.'],
      ['⬆️ Mejora', 'Pulsa un pato colocado para mejorarlo. Tiene 2 rutas, pero solo una puede pasar del nivel 1.'],
      ['⌨️ Atajos', '<kbd>1</kbd>-<kbd>8</kbd> elegir pato · <kbd>Espacio</kbd> ronda · <kbd>F</kbd> velocidad · <kbd>Z</kbd>/<kbd>X</kbd> mejorar · <kbd>P</kbd> pausa · <kbd>Esc</kbd> cancelar'],
      ['🐌 Plagas especiales', 'Los caracoles acorazados solo caen con explosiones o magia. Las camufladas solo las ven ciertos patos.'],
      ];
    const g = document.createElement('div'); g.className = 'help'; body.append(g);
    cards.forEach(([t, d], i) => g.insertAdjacentHTML('beforeend', `<div class="helpcard" style="--i:${i}"><h4>${t}</h4>${d}</div>`));
  }
  showScreen('scrInfo');
}
document.querySelectorAll('[data-info]').forEach(b => b.addEventListener('click', () => { SFX.init(); SFX.play('buy'); renderInfo(b.dataset.info); }));

/* ---------- Ajustes (se guardan en el navegador) ---------- */
const SETTINGS = Object.assign({ muteAll: false, master: 0.8, music: true, musicVol: 0.6, sfxVol: 0.8, gameMusic: true, tips: true, confetti: true, autoStart: false }, loadSettings());
function loadSettings() { try { return JSON.parse(localStorage.getItem('patosTD_settings')) || {}; } catch (e) { return {}; } }
function saveSettings() { try { localStorage.setItem('patosTD_settings', JSON.stringify(SETTINGS)); } catch (e) { /* sin almacenamiento */ } }
function applyAudio() {
  if (SFX.ac && SFX.master) {
    const t = SFX.ac.currentTime;
    SFX.master.gain.setTargetAtTime(SETTINGS.muteAll ? 0 : SETTINGS.master * 0.6, t, 0.04);
    if (SFX.bus) SFX.bus.gain.setTargetAtTime(SETTINGS.sfxVol, t, 0.04);
  }
  MUSIC.update();
  const ic = SETTINGS.muteAll ? '🔇' : '🔊';
  $('#mute').textContent = ic;
}
function onAudioReady() { applyAudio(); }
function setSetting(k, v) { SETTINGS[k] = v; saveSettings(); applyAudio(); }
function renderSettings() {
  const pct = v => Math.round(v * 100) + '%';
  const sw = (k, inv) => { const on = inv ? !SETTINGS[k] : SETTINGS[k]; return `<button class="switch ${on ? 'on' : ''}" data-sw="${k}" data-inv="${inv ? 1 : 0}"><i></i></button>`; };
  const sl = k => `<div class="slider"><input type="range" min="0" max="100" value="${Math.round(SETTINGS[k] * 100)}" data-sl="${k}" style="--p:${pct(SETTINGS[k])}"><b>${pct(SETTINGS[k])}</b></div>`;
  const row = (ico, lab, ctrl, dis) => `<div class="setrow ${dis ? 'dis' : ''}"><span class="ico">${ico}</span><span class="lab">${lab}</span>${ctrl}</div>`;
  const m = SETTINGS.muteAll;
  $('#setBody').innerHTML = `
    <div class="setcard" style="--i:0"><h3>🔊 SONIDO</h3>
      ${row(m ? '🔇' : '🔊', 'Sonido general', sw('muteAll', true))}
      ${row('🎚️', 'Volumen general', sl('master'), m)}
      ${row('🎵', 'Música del menú', sw('music'), m)}
      ${row('🥁', 'Música en partida', sw('gameMusic'), m)}
      ${row('🎶', 'Volumen de la música', sl('musicVol'), m || (!SETTINGS.music && !SETTINGS.gameMusic))}
      ${row('💥', 'Volumen de efectos', sl('sfxVol'), m)}
    </div>
    <div class="setcard" style="--i:1"><h3>🎮 JUEGO</h3>
      ${row('💡', 'Consejos en partida', sw('tips'))}
      ${row('🎉', 'Confeti al pulsar', sw('confetti'))}
      ${row('⏩', 'Rondas automáticas al empezar', sw('autoStart'))}
      ${row('⛶', 'Pantalla completa', `<button class="minibtn" data-act="full">${document.fullscreenElement ? 'SALIR' : 'ACTIVAR'}</button>`)}
    </div>
    <div class="setbtns">
      <button class="btn btn-blue" data-act="help">📖 CÓMO JUGAR</button>
      <button class="btn btn-red" data-act="reset">🗑️ BORRAR PROGRESO</button>
    </div>`;
}
$('#setBody').addEventListener('click', ev => {
  const s = ev.target.closest('[data-sw]');
  if (s) { const k = s.dataset.sw, inv = s.dataset.inv === '1'; SETTINGS[k] = !SETTINGS[k]; saveSettings(); applyAudio(); SFX.play('buy'); renderSettings(); return; }
  const a = ev.target.closest('[data-act]'); if (!a) return;
  if (a.dataset.act === 'help') { SFX.play('buy'); renderInfo('ayuda', 'scrSettings'); }
  else if (a.dataset.act === 'full') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {}); setTimeout(renderSettings, 300); }
  else if (a.dataset.act === 'reset') {
    showPanel('¿BORRAR PROGRESO?', 'Se borrarán los mapas desbloqueados y todos los récords. No se puede deshacer.', [
      ['Cancelar', hidePanel],
      ['Borrar', () => { try { Object.keys(localStorage).filter(k => k.startsWith('patosTD_') && k !== 'patosTD_settings').forEach(k => localStorage.removeItem(k)); } catch (e) { /* nada */ } hidePanel(); toast('Progreso borrado', 2); }],
    ]);
  }
});
$('#setBody').addEventListener('input', ev => {
  const i = ev.target.closest('[data-sl]'); if (!i) return;
  const v = i.value / 100; SETTINGS[i.dataset.sl] = v; saveSettings(); applyAudio();
  i.style.setProperty('--p', i.value + '%'); i.nextElementSibling.textContent = i.value + '%';
});
$('#setBody').addEventListener('change', ev => { if (ev.target.dataset && ev.target.dataset.sl === 'sfxVol') SFX.play('coin'); });
$('#btnSettings').addEventListener('click', () => { SFX.init(); SFX.play('buy'); showScreen('scrSettings'); });
// el audio solo puede arrancar tras el primer toque o tecla (norma de los navegadores)
const wakeAudio = () => { SFX.init(); applyAudio(); };
window.addEventListener('pointerdown', wakeAudio, true);
window.addEventListener('keydown', wakeAudio, true);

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
document.fonts?.ready.then(() => { infoKey = ''; MENUFX.scene = MENUFX.paintScene(); });
requestAnimationFrame(frame);
