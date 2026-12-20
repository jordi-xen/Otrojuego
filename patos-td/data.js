'use strict';
/* =========================================================
   PATOS EN GUARDIA — datos del juego
   ========================================================= */

/* ---------- Enemigos (plagas del estanque) ----------
   hp: golpes para destruir esta capa · kids: en qué se divide al morir */
const ENEMIES = {
  g: { name: 'Gotita de lodo', hp: 1, spd: 55, r: 11, color: '#7ed957', kids: [], kind: 'slime' },
  b: { name: 'Burbuja de lodo', hp: 1, spd: 72, r: 12, color: '#4fb3ff', kids: ['g'], kind: 'slime' },
  m: { name: 'Medusa de charca', hp: 1, spd: 92, r: 13, color: '#b36bff', kids: ['b'], kind: 'slime' },
  q: { name: 'Mosquito', hp: 1, spd: 150, r: 11, color: '#ff7a45', kids: ['m'], kind: 'mosq' },
  L: { name: 'Lodo gordo', hp: 3, spd: 50, r: 18, color: '#8a6a3d', kids: ['b', 'b'], kind: 'slime' },
  C: { name: 'Caracol acorazado', hp: 3, spd: 40, r: 18, color: '#9aa3ad', kids: ['L', 'L'], kind: 'snail', armored: true },
  S: { name: 'Rey Sapo', hp: 170, spd: 30, r: 30, color: '#3c9a3c', kids: ['C', 'C', 'C', 'C'], kind: 'frog', boss: true, reward: 40 },
  G: { name: 'Gran Garza', hp: 1400, spd: 22, r: 40, color: '#9aa6b8', kids: ['S', 'S'], kind: 'heron', boss: true, reward: 150 },
};

/* ---------- Mapas ---------- */
const MAPS = [
  {
    id: 'pantano', name: 'Pantano Esmeralda', level: 'Principiante', seed: 37,
    grass: '#74bd55', grass2: '#64ab48', grass3: '#86cc62',
    pathCol: '#d4a96a', pathEdge: '#9a7040', sand: '#e6d39a', water1: '#5fe0cf', water2: '#1d8f8a',
    path: [[-30, 320], [200, 320], [200, 80], [760, 80], [760, 560], [200, 560], [200, 420], [600, 420], [600, 220], [380, 220], [380, 330]],
    water: [{ t: 'e', x: 490, y: 320, rx: 55, ry: 45 }, { t: 'e', x: 90, y: 480, rx: 55, ry: 50 }, { t: 'e', x: 880, y: 320, rx: 58, ry: 150 }],
  },
  {
    id: 'estanque', name: 'Estanque Tranquilo', level: 'Intermedio', seed: 11,
    grass: '#86c95f', grass2: '#79bb53', grass3: '#97d66d',
    pathCol: '#dcbb84', pathEdge: '#b48f57', sand: '#ecdca6', water1: '#6fd0ee', water2: '#2f8fc4',
    path: [[-30, 100], [200, 100], [200, 300], [80, 300], [80, 520], [420, 520], [420, 200], [600, 200], [600, 80], [820, 80], [820, 360], [620, 360], [620, 560], [900, 560]],
    water: [{ t: 'e', x: 300, y: 410, rx: 80, ry: 58 }, { t: 'e', x: 715, y: 225, rx: 62, ry: 72 }],
  },
  {
    id: 'rio', name: 'Río Serpenteante', level: 'Experto', seed: 23,
    grass: '#7dbf58', grass2: '#6faf4c', grass3: '#8ccc66',
    pathCol: '#d6b27a', pathEdge: '#a9844e', sand: '#e4d29a', water1: '#62c3e6', water2: '#2a7fb6',
    path: [[-30, 560], [150, 560], [150, 120], [400, 120], [400, 520], [650, 520], [650, 120], [880, 120], [880, 540]],
    water: [{ t: 'r', x: -10, y: 285, w: 980, h: 80 }, { t: 'e', x: 275, y: 500, rx: 68, ry: 52 }, { t: 'e', x: 525, y: 170, rx: 70, ry: 55 }],
  },
];

/* ---------- Dificultades ---------- */
const DIFFS = [
  { name: 'Fácil', lives: 200, money: 750, price: 0.85 },
  { name: 'Normal', lives: 150, money: 650, price: 1 },
  { name: 'Difícil', lives: 100, money: 600, price: 1.1 },
];

/* ---------- Habilidades activas ---------- */
const ABILITIES = {
  plumas: { name: 'Tormenta de Plumas', cd: 30, icon: '🪶' },
  meteoro: { name: 'Huevo Meteoro', cd: 45, icon: '☄️' },
  cero: { name: 'Cero Absoluto', cd: 50, icon: '❄️' },
  fenix: { name: 'Fénix', cd: 55, icon: '🔥' },
  subasta: { name: 'Subasta de Pan', cd: 60, icon: '💰' },
  kraken: { name: 'Kraken', cd: 45, icon: '🐙' },
};

/* ---------- Patos (torres) ----------
   Cada pato tiene 2 rutas de 3 mejoras. Solo una ruta puede pasar del nivel 1. */
const TOWERS = [
  {
    id: 'pan', name: 'Patito Lanzapan', cost: 200, key: '1',
    desc: 'Lanza trozos de pan duro. Barato y fiable.',
    look: { body: '#ffd84a', head: '#ffd84a', acc: 'bread' },
    base: { kind: 'proj', range: 120, rate: 0.95, dmg: 1, pierce: 2, speed: 520, proj: 'pan', shots: 1, spread: 0.18 },
    paths: [
      [
        { n: 'Pan Duro', i: '🍞', c: 140, d: '+2 de perforación.', f: s => { s.pierce += 2; } },
        { n: 'Baguette', i: '🥖', c: 330, d: 'Baguettes enormes: +4 perforación y +1 daño.', f: s => { s.pierce += 4; s.dmg += 1; s.proj = 'baguette'; } },
        { n: 'Lluvia de Migas', i: '🌧️', c: 1300, d: 'Lanza 3 baguettes a la vez y más rápido.', f: s => { s.shots = 3; s.spread = 0.22; s.rate *= 0.75; } },
      ],
      [
        { n: 'Gafas de Sol', i: '🕶️', c: 120, d: '+30 de alcance.', f: s => { s.range += 30; } },
        { n: 'Ojo de Halcón', i: '🦅', c: 240, d: 'Detecta enemigos camuflados y +15 de alcance.', f: s => { s.camo = true; s.range += 15; } },
        { n: 'Pico Ametralladora', i: '⚡', c: 1700, d: 'Dispara casi 3 veces más rápido.', f: s => { s.rate *= 0.36; } },
      ],
    ],
  },
  {
    id: 'ninja', name: 'Pato Ninja', cost: 380, key: '2',
    desc: 'Lanza plumas afiladas muy rápido. Ve a los camuflados.',
    look: { body: '#44445a', head: '#3a3a4c', acc: 'ninja' },
    base: { kind: 'proj', range: 135, rate: 0.6, dmg: 1, pierce: 2, speed: 680, proj: 'pluma', shots: 1, spread: 0.2, camo: true },
    paths: [
      [
        { n: 'Plumas Dobles', i: '🪶', c: 300, d: 'Lanza 2 plumas.', f: s => { s.shots = 2; } },
        { n: 'Abanico de Plumas', i: '🌀', c: 700, d: 'Lanza 4 plumas con +1 de perforación.', f: s => { s.shots = 4; s.pierce += 1; } },
        { n: 'Maestro Shuriken', i: '⭐', c: 2900, d: '6 shurikens con +2 de daño, más rápido.', f: s => { s.shots = 6; s.dmg += 2; s.rate *= 0.7; s.proj = 'shuriken'; } },
      ],
      [
        { n: 'Filo Extra', i: '🗡️', c: 250, d: '+2 de perforación.', f: s => { s.pierce += 2; } },
        { n: 'Plumas Pegajosas', i: '🍯', c: 550, d: 'Las plumas ralentizan un 40% durante 1,2 s.', f: s => { s.slow = 0.6; s.slowT = 1.2; } },
        { n: 'Tormenta de Plumas', i: '🌪️', c: 2400, d: 'Habilidad: lanza 48 shurikens en todas direcciones.', f: s => { s.ability = 'plumas'; s.rate *= 0.85; } },
      ],
    ],
  },
  {
    id: 'bomba', name: 'Pato Bombardero', cost: 550, key: '3',
    desc: 'Lanza huevos explosivos. Rompe caparazones.',
    look: { body: '#8fa346', head: '#6f8a33', acc: 'helmet' },
    base: { kind: 'proj', range: 115, rate: 1.4, dmg: 1, pierce: 1, speed: 400, proj: 'huevo', splash: 42, splashMax: 18, armor: true },
    paths: [
      [
        { n: 'Huevo Grande', i: '🥚', c: 320, d: 'Explosión más grande.', f: s => { s.splash += 16; s.splashMax += 10; } },
        { n: 'Huevos Racimo', i: '💥', c: 850, d: 'Cada explosión suelta 4 mini-explosiones.', f: s => { s.cluster = true; } },
        { n: 'Huevo de Avestruz', i: '🐣', c: 3200, d: '+4 de daño, explosión enorme que aturde.', f: s => { s.dmg += 4; s.splash += 24; s.splashMax += 20; s.stun = 0.5; } },
      ],
      [
        { n: 'Mecha Corta', i: '🧨', c: 260, d: 'Lanza un 25% más rápido.', f: s => { s.rate *= 0.75; } },
        { n: 'Cáscara Dura', i: '🛡️', c: 650, d: '+2 de daño.', f: s => { s.dmg += 2; } },
        { n: 'Huevo Meteoro', i: '☄️', c: 3600, d: 'Habilidad: un huevo gigante cae sobre el enemigo más fuerte (600 de daño).', f: s => { s.ability = 'meteoro'; s.dmg += 1; } },
      ],
    ],
  },
  {
    id: 'hielo', name: 'Pato Escarcha', cost: 450, key: '4',
    desc: 'Congela a los enemigos cercanos con un graznido helado.',
    look: { body: '#bfe9ff', head: '#e8f8ff', acc: 'ice' },
    base: { kind: 'pulse', range: 85, rate: 2.2, dmg: 1, pierce: 40, freeze: 1.0, camo: true },
    paths: [
      [
        { n: 'Congelación Larga', i: '🧊', c: 220, d: 'Congela durante más tiempo.', f: s => { s.freeze = 1.6; } },
        { n: 'Hielo Cortante', i: '🔪', c: 600, d: '+1 de daño y puede dañar caparazones.', f: s => { s.dmg += 1; s.armor = true; } },
        { n: 'Cero Absoluto', i: '❄️', c: 2600, d: 'Habilidad: congela todo el mapa 5 s. Pulsos más rápidos.', f: s => { s.ability = 'cero'; s.rate *= 0.7; } },
      ],
      [
        { n: 'Aire Ártico', i: '🌬️', c: 180, d: '+25 de alcance.', f: s => { s.range += 25; } },
        { n: 'Permafrost', i: '🏔️', c: 420, d: 'Al descongelarse siguen un 40% más lentos.', f: s => { s.perma = true; } },
        { n: 'Ventisca', i: '🌨️', c: 2100, d: 'Más alcance, +1 de daño y pulsos mucho más rápidos.', f: s => { s.range += 40; s.rate *= 0.55; s.dmg += 1; } },
      ],
    ],
  },
  {
    id: 'mago', name: 'Pato Mago', cost: 500, key: '5',
    desc: 'Dispara orbes mágicos que atraviesan caparazones.',
    look: { body: '#9a7ae0', head: '#ad90ea', acc: 'wizard' },
    base: { kind: 'proj', range: 125, rate: 1.0, dmg: 1, pierce: 3, speed: 520, proj: 'magia', armor: true },
    paths: [
      [
        { n: 'Rayo Encadenado', i: '🔗', c: 420, d: 'Lanza un rayo que salta entre 4 enemigos.', f: s => { s.kind = 'chain'; s.chain = 4; } },
        { n: 'Tormenta Eléctrica', i: '🌩️', c: 950, d: 'El rayo salta entre 8 enemigos, +1 de daño.', f: s => { s.chain = 8; s.dmg += 1; } },
        { n: 'Dios del Trueno', i: '⚡', c: 4000, d: 'Salta entre 16 enemigos, +3 de daño, más rápido.', f: s => { s.chain = 16; s.dmg += 3; s.rate *= 0.6; } },
      ],
      [
        { n: 'Visión Mística', i: '🔮', c: 260, d: 'Detecta camuflados y +15 de alcance.', f: s => { s.camo = true; s.range += 15; } },
        { n: 'Bola de Fuego', i: '🔥', c: 750, d: 'Cada 3 ataques lanza una bola de fuego que quema.', f: s => { s.fireball = true; } },
        { n: 'Fénix', i: '🐦', c: 3300, d: 'Habilidad: invoca un fénix que arrasa durante 15 s.', f: s => { s.ability = 'fenix'; } },
      ],
    ],
  },
  {
    id: 'granja', name: 'Panadería Pato', cost: 1000, key: '6',
    desc: 'No ataca: hornea pan y genera monedas en cada ronda.',
    look: { body: '#fff3d6', head: '#fff6e2', acc: 'chef' },
    base: { kind: 'farm', range: 0, income: 80 },
    paths: [
      [
        { n: 'Más Trigo', i: '🌾', c: 550, d: '+40 monedas por ronda.', f: s => { s.income += 40; } },
        { n: 'Horno Grande', i: '🥐', c: 1300, d: '+90 monedas por ronda.', f: s => { s.income += 90; } },
        { n: 'Imperio del Pan', i: '👑', c: 4800, d: '+260 monedas por ronda.', f: s => { s.income += 260; } },
      ],
      [
        { n: 'Puesto en el Mercado', i: '🏪', c: 400, d: '+15% de ingresos.', f: s => { s.incomeMult = 1.15; } },
        { n: 'Banco del Estanque', i: '🏦', c: 1600, d: 'Al acabar la ronda, +3% de tu dinero (máx. 300).', f: s => { s.bank = true; } },
        { n: 'Pato Millonario', i: '💰', c: 5200, d: 'Habilidad: subasta de pan, +1500 monedas.', f: s => { s.ability = 'subasta'; } },
      ],
    ],
  },
  {
    id: 'tira', name: 'Pato Tirachinas', cost: 400, key: '7',
    desc: 'Alcance infinito: golpea a cualquier enemigo del mapa.',
    look: { body: '#7c8f52', head: '#5e7a3e', acc: 'goggles' },
    base: { kind: 'hitscan', range: 3000, rate: 1.6, dmg: 2, target: 'strong' },
    paths: [
      [
        { n: 'Piedra Pesada', i: '🪨', c: 350, d: '+2 de daño y rompe caparazones.', f: s => { s.dmg += 2; s.armor = true; } },
        { n: 'Bala de Cañón', i: '💣', c: 1400, d: '+5 de daño.', f: s => { s.dmg += 5; } },
        { n: 'Tiro Letal', i: '🎯', c: 5000, d: '+20 de daño, doble contra jefes.', f: s => { s.dmg += 20; s.bossMult = 2; } },
      ],
      [
        { n: 'Mira Telescópica', i: '🔭', c: 300, d: 'Detecta camuflados.', f: s => { s.camo = true; } },
        { n: 'Recarga Rápida', i: '⏱️', c: 850, d: 'Dispara un 40% más rápido.', f: s => { s.rate *= 0.6; } },
        { n: 'Metralla', i: '💥', c: 3500, d: 'Mucho más rápido y cada piedra estalla en metralla.', f: s => { s.rate *= 0.45; s.shrapnel = true; } },
      ],
    ],
  },
  {
    id: 'barco', name: 'Pato Capitán', cost: 600, key: '8', water: true,
    desc: 'Solo en el agua. Dispara andanadas de balas de cañón.',
    look: { body: '#ffffff', head: '#ffffff', acc: 'pirate' },
    base: { kind: 'proj', range: 140, rate: 1.0, dmg: 1, pierce: 3, speed: 520, proj: 'bala', shots: 3, spread: 0.25 },
    paths: [
      [
        { n: 'Más Cañones', i: '⚓', c: 450, d: 'Dispara 5 balas.', f: s => { s.shots = 5; } },
        { n: 'Balas Incendiarias', i: '🔥', c: 1150, d: 'Rompen caparazones y queman.', f: s => { s.armor = true; s.burn = 1; s.burnT = 3; s.proj = 'balaFuego'; } },
        { n: 'Galeón Pato', i: '⛵', c: 5500, d: '8 balas con +2 de daño, más rápido.', f: s => { s.shots = 8; s.dmg += 2; s.rate *= 0.6; s.spread = 0.18; } },
      ],
      [
        { n: 'Vigía', i: '🔭', c: 300, d: 'Detecta camuflados y +20 de alcance.', f: s => { s.camo = true; s.range += 20; } },
        { n: 'Ruta Comercial', i: '🪙', c: 950, d: '+120 monedas por ronda.', f: s => { s.income = (s.income || 0) + 120; } },
        { n: 'Kraken', i: '🐙', c: 4200, d: 'Habilidad: un kraken se traga a 30 enemigos.', f: s => { s.ability = 'kraken'; } },
      ],
    ],
  },
];
