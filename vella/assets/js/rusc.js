/* ===========================================================
   Endreça el rusc · the little game on the front page

   Put three identical things in the same cell of the hive and they
   turn into honey. Every room of the house is a chapter, like the
   tidying sessions in the book; the fewer moves, the more bees.

   Mounts on [data-rusc] and draws everything on one canvas; the
   counters, buttons and cards around it are plain HTML. Needs
   rusc-engine.js (the rules) and rusc-levels.js (the boards).
   Plays with mouse, touch (drag or tap-tap) and keyboard.

   1. Words        5. Board geometry
   2. Things       6. Drawing
   3. Memory       7. Play
   4. Sound        8. The page around the board
   =========================================================== */

(() => {
"use strict";

const mount = document.querySelector("[data-rusc]");
const E = window.RuscEngine;
const LEVELS = window.RUSC_LEVELS;
if (!mount) return;
if (!E || !LEVELS) {
  // A file of the game did not arrive: say so instead of leaving an empty frame.
  const l = (document.documentElement.lang || "ca").slice(0, 2);
  const msg = { ca: ["El joc no s'ha pogut carregar.", "Torna-ho a provar"], es: ["El juego no se ha podido cargar.", "Vuelve a intentarlo"], en: ["The game didn't load.", "Try again"] }[l] || ["El joc no s'ha pogut carregar.", "Torna-ho a provar"];
  mount.innerHTML = `<p class="rusc__fail">${msg[0]} <a href="">${msg[1]}</a></p>`;
  return;
}

const LANG = (document.documentElement.lang || "ca").slice(0, 2);
const REDUCED = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ── 1. Words ─────────────────────────────────────────────── */

const WORDS = {
  ca: {
    level: "Nivell {n}",
    rooms: ["L'armari", "La cuina", "El bany", "L'estudi", "Records i joguines", "Tota la casa"],
    roomDone: ["Armari endreçat!", "Cuina endreçada!", "Bany endreçat!", "Estudi endreçat!", "Records endreçats!", "Casa endreçada!"],
    wins: ["Rusc endreçat!", "Tot al seu lloc!", "Quina mel!", "Bzzz, perfecte!"],
    hintFirst: "Ajunta tres coses iguals a la mateixa cel·la",
    hintLayer: "Quan una cel·la queda buida, surt el que hi ha al darrere",
    hintBees: "Com menys moviments, més abelles",
    moves: (n) => (n === 1 ? "1 moviment" : n + " moviments"),
    best: (n) => "El teu rècord: " + n,
    next: "Següent nivell",
    again: "Torna-hi",
    levels: "Tots els nivells",
    close: "Tanca",
    undo: "Desfés",
    restart: "Torna a començar",
    sound: "So",
    honey: (n) => n + (n === 1 ? " gota de mel" : " gotes de mel"),
    stuckTitle: "No hi queda lloc",
    stuck: "Desfés un moviment o torna a començar.",
    from: "Del llibre",
    title: "Ser una abella",
    method: "Descobreix el mètode",
    buy: "Compra el llibre",
    yourHive: "El teu rusc",
    locked: "Encara tancat",
    endless: "I després, tota la casa: nivells nous cada vegada.",
    board: "Rusc per endreçar. Fletxes: canvia de cel·la. Retorn: agafa o deixa. Z: desfés.",
    picked: (x) => "Agafat: " + x + ".",
    dropped: (x, c) => x + " a la cel·la " + c + ".",
    full: "Aquesta cel·la és plena.",
    matched: (x) => "Tres iguals: " + x + ". Mel!",
    revealed: "Ha sortit el que hi havia al darrere.",
    won: (n) => "Nivell endreçat en " + n + " moviments.",
    tips: [
      "Conserva només allò que t'agrada i utilitzes.",
      "Envolta't de les coses boniques que et fan feliç.",
      "Petits canvis, amb el temps, fan una gran diferència.",
      "Ser ordenat també vol dir tenir bons hàbits i mantenir-los.",
      "Doblega la roba de forma diferent.",
      "Ordena per estances i per tipus d'objecte.",
      "Hi ha tres causes del desordre. Les coneixes?",
      "L'ordre s'aguanta sobre quatre pilars.",
      "Cinc criteris t'ajuden a decidir què et quedes.",
      "Troba el millor moment per a cada tasca de casa.",
      "Entén per què et costa acomiadar-te de les coses.",
      "Un rusc endreçat et deixa temps per fer mel.",
    ],
    items: ["mitjons", "samarreta", "texans", "bufanda", "guants", "barret", "bamba",
      "tassa", "tetera", "paella", "bol", "saler", "cistell", "cullera",
      "raspall de dents", "esponja", "paper de vàter", "mirall", "maquineta d'afaitar", "pinta", "crema",
      "llibres", "llapis", "clip", "llibreta", "ulleres", "bombeta", "tisores",
      "osset", "càmera", "carta", "regal", "peça de trencaclosques", "io-io", "quadre",
      "planta", "clau", "paraigua", "espelma", "despertador", "paquet", "cabdell", "estel", "pilota", "escombra"],
  },
  es: {
    level: "Nivel {n}",
    rooms: ["El armario", "La cocina", "El baño", "El estudio", "Recuerdos y juguetes", "Toda la casa"],
    roomDone: ["¡Armario ordenado!", "¡Cocina ordenada!", "¡Baño ordenado!", "¡Estudio ordenado!", "¡Recuerdos ordenados!", "¡Casa ordenada!"],
    wins: ["¡Colmena ordenada!", "¡Todo en su sitio!", "¡Qué miel!", "¡Bzzz, perfecto!"],
    hintFirst: "Junta tres cosas iguales en la misma celda",
    hintLayer: "Cuando una celda se vacía, sale lo que hay detrás",
    hintBees: "Cuantos menos movimientos, más abejas",
    moves: (n) => (n === 1 ? "1 movimiento" : n + " movimientos"),
    best: (n) => "Tu récord: " + n,
    next: "Siguiente nivel",
    again: "Otra vez",
    levels: "Todos los niveles",
    close: "Cerrar",
    undo: "Deshacer",
    restart: "Empezar de nuevo",
    sound: "Sonido",
    honey: (n) => n + (n === 1 ? " gota de miel" : " gotas de miel"),
    stuckTitle: "No queda sitio",
    stuck: "Deshaz un movimiento o empieza de nuevo.",
    from: "Del libro",
    title: "Ser una abeja",
    method: "Descubre el método",
    buy: "Compra el libro",
    yourHive: "Tu colmena",
    locked: "Todavía cerrado",
    endless: "Y después, toda la casa: niveles nuevos cada vez.",
    board: "Colmena por ordenar. Flechas: cambia de celda. Intro: coge o deja. Z: deshacer.",
    picked: (x) => "Cogido: " + x + ".",
    dropped: (x, c) => x + " en la celda " + c + ".",
    full: "Esta celda está llena.",
    matched: (x) => "Tres iguales: " + x + ". ¡Miel!",
    revealed: "Ha salido lo que había detrás.",
    won: (n) => "Nivel ordenado en " + n + " movimientos.",
    tips: [
      "Conserva solo lo que te gusta y utilizas.",
      "Rodéate de las cosas bonitas que te hacen feliz.",
      "Pequeños cambios, con el tiempo, marcan una gran diferencia.",
      "Ser ordenado también es tener buenos hábitos y mantenerlos.",
      "Dobla la ropa de otra manera.",
      "Ordena por estancias y por tipo de objeto.",
      "Hay tres causas del desorden. ¿Las conoces?",
      "El orden se sostiene sobre cuatro pilares.",
      "Cinco criterios te ayudan a decidir qué te quedas.",
      "Encuentra el mejor momento para cada tarea de casa.",
      "Entiende por qué te cuesta despedirte de las cosas.",
      "Una colmena ordenada te deja tiempo para hacer miel.",
    ],
    items: ["calcetines", "camiseta", "vaqueros", "bufanda", "guantes", "sombrero", "zapatilla",
      "taza", "tetera", "sartén", "cuenco", "salero", "cesta", "cuchara",
      "cepillo de dientes", "esponja", "papel higiénico", "espejo", "maquinilla de afeitar", "peine", "crema",
      "libros", "lápiz", "clip", "libreta", "gafas", "bombilla", "tijeras",
      "osito", "cámara", "carta", "regalo", "pieza de puzle", "yoyó", "cuadro",
      "planta", "llave", "paraguas", "vela", "despertador", "paquete", "ovillo", "cometa", "pelota", "escoba"],
  },
  en: {
    level: "Level {n}",
    rooms: ["The wardrobe", "The kitchen", "The bathroom", "The study", "Keepsakes and toys", "The whole house"],
    roomDone: ["Wardrobe sorted!", "Kitchen sorted!", "Bathroom sorted!", "Study sorted!", "Keepsakes sorted!", "House sorted!"],
    wins: ["Hive in order!", "Everything in its place!", "Sweet as honey!", "Bzzz, perfect!"],
    hintFirst: "Put three of a kind in the same cell",
    hintLayer: "When a cell is empty, what was behind comes forward",
    hintBees: "The fewer moves, the more bees",
    moves: (n) => (n === 1 ? "1 move" : n + " moves"),
    best: (n) => "Your best: " + n,
    next: "Next level",
    again: "Play again",
    levels: "All levels",
    close: "Close",
    undo: "Undo",
    restart: "Start again",
    sound: "Sound",
    honey: (n) => n + (n === 1 ? " drop of honey" : " drops of honey"),
    stuckTitle: "No room left",
    stuck: "Undo a move or start again.",
    from: "From the book",
    title: "Be a Bee",
    method: "Discover the method",
    buy: "Buy the book",
    yourHive: "Your hive",
    locked: "Not open yet",
    endless: "And then, the whole house: new levels every time.",
    board: "A hive to tidy. Arrow keys: change cell. Enter: pick up or put down. Z: undo.",
    picked: (x) => "Picked up: " + x + ".",
    dropped: (x, c) => x + " in cell " + c + ".",
    full: "That cell is full.",
    matched: (x) => "Three of a kind: " + x + ". Honey!",
    revealed: "What was behind has come forward.",
    won: (n) => "Level tidied in " + n + " moves.",
    tips: [
      "Keep only what you love and use.",
      "Surround yourself with the beautiful things that make you happy.",
      "Small changes add up to a big difference over time.",
      "Being organised also means building good habits and keeping them.",
      "Fold your clothes a different way.",
      "Tidy room by room, and by type of object.",
      "Clutter has three causes. Do you know them?",
      "Order stands on four pillars.",
      "Five criteria help you decide what to keep.",
      "Find the best moment for each household task.",
      "Understand why it is hard to let things go.",
      "A tidy hive leaves you time to make honey.",
    ],
    items: ["socks", "T-shirt", "jeans", "scarf", "gloves", "hat", "trainer",
      "mug", "teapot", "frying pan", "bowl", "salt shaker", "basket", "spoon",
      "toothbrush", "sponge", "toilet roll", "mirror", "razor", "comb", "lotion",
      "books", "pencil", "paperclip", "notebook", "glasses", "light bulb", "scissors",
      "teddy bear", "camera", "love letter", "present", "puzzle piece", "yo-yo", "picture",
      "plant", "key", "umbrella", "candle", "alarm clock", "parcel", "ball of yarn", "kite", "ball", "broom"],
  },
};
const T = WORDS[LANG] || WORDS.ca;
const fmt = (s, n) => s.replace("{n}", n);

/* ── 2. Things ────────────────────────────────────────────────
   One picture holds every thing: 8 columns of 160 px squares, in
   this order (tools/atlas.sh makes it). 0–44 go in the cells. */

const ATLAS_COLS = 8, ATLAS_CELL = 160;
const BEE = 45, HONEY_POT = 46, FLOWERS = [47, 48, 50, 51, 52], SPARKLES = 49;
const HOUSE = [...Array(45).keys()];
const ROOM_SIZE = 6; // levels per room

const atlasUrl = mount.getAttribute("data-atlas") || "assets/img/rusc-objectes.webp";
const atlas = new Image();
let atlasDark = null; // the same things, as shadows, for the layer behind
atlas.decoding = "async";

function sprite(i) {
  return { sx: (i % ATLAS_COLS) * ATLAS_CELL, sy: Math.floor(i / ATLAS_COLS) * ATLAS_CELL };
}

function makeDarkAtlas() {
  const c = document.createElement("canvas");
  c.width = atlas.naturalWidth; c.height = atlas.naturalHeight;
  const g = c.getContext("2d");
  g.drawImage(atlas, 0, 0);
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = "rgba(120, 72, 10, 0.72)";
  g.fillRect(0, 0, c.width, c.height);
  atlasDark = c;
}

/* ── 3. Memory ────────────────────────────────────────────── */

const STORE_KEY = "ser-una-abella/rusc/v1";
const memory = (() => {
  let m = {};
  try { m = JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (_) { m = {}; }
  m.level = Number.isInteger(m.level) ? m.level : 0;
  m.reached = Math.max(m.level, Number.isInteger(m.reached) ? m.reached : 0);
  m.honey = Number.isInteger(m.honey) ? m.honey : 0;
  m.best = m.best && typeof m.best === "object" ? m.best : {};
  m.sound = m.sound !== false;
  return m;
})();
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(memory)); } catch (_) { /* private mode */ }
}

/* ── 4. Sound ─────────────────────────────────────────────────
   Synthesised on the spot, no audio files: a wooden tock to put
   things down, a little marimba chord and a buzz for honey. */

const Sound = (() => {
  let ac = null, out = null;
  function ctx() {
    if (!memory.sound) return null;
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ac = new AC();
      out = ac.createGain();
      out.gain.value = 0.2;
      out.connect(ac.destination);
    }
    if (ac.state === "suspended") ac.resume();
    return ac;
  }
  // A sound that fails must never stop the game, so every sound is wrapped.
  const safe = (fn) => function () { try { fn.apply(null, arguments); } catch (_) { /* silence */ } };
  const tone = safe((f, when, dur, type, vol, f2) => {
    const a = ctx(); if (!a) return;
    const t = a.currentTime + when;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.3, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out);
    o.start(t); o.stop(t + dur + 0.02);
  });
  const buzz = safe((when, dur, vol) => {
    const a = ctx(); if (!a) return;
    const t = a.currentTime + when;
    const o = a.createOscillator(), lfo = a.createOscillator(), lg = a.createGain();
    const f = a.createBiquadFilter(), g = a.createGain();
    o.type = "sawtooth"; o.frequency.value = 196;
    lfo.frequency.value = 34; lg.gain.value = 9;
    lfo.connect(lg); lg.connect(o.frequency);
    f.type = "lowpass"; f.frequency.value = 900; f.Q.value = 2;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.06, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f); f.connect(g); g.connect(out);
    o.start(t); lfo.start(t); o.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
  });
  // C major pentatonic from C5; a combo climbs it.
  const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760];
  const note = (i) => SCALE[Math.max(0, Math.min(SCALE.length - 1, i | 0))];
  return {
    pick() { tone(740, 0, 0.07, "sine", 0.16, 990); },
    drop() { tone(300, 0, 0.1, "triangle", 0.32, 190); tone(1200, 0, 0.025, "square", 0.03); },
    nope() { tone(170, 0, 0.14, "triangle", 0.25, 120); },
    reveal() { tone(392, 0.02, 0.16, "sine", 0.12, 523); },
    match(combo) {
      const k = Math.min(combo || 0, 4);
      [0, 2, 4].forEach((s, i) => tone(note(s + k), i * 0.055, 0.42, "triangle", 0.24));
      tone(note(k + 4) * 2, 0.17, 0.3, "sine", 0.06);
      buzz(0.05, 0.38, 0.045);
    },
    win() {
      [0, 2, 4, 5, 7].forEach((s, i) => tone(note(s), i * 0.09, 0.55, "triangle", 0.22));
      [4, 7].forEach((s, i) => tone(note(s) * 2, 0.5 + i * 0.12, 0.5, "sine", 0.06));
      buzz(0.2, 0.7, 0.05);
    },
    unlock() { ctx(); },
  };
})();

function buzzPhone(ms) {
  if (memory.sound && navigator.vibrate) { try { navigator.vibrate(ms); } catch (_) { /* fine */ } }
}

/* ── 5. Board geometry ────────────────────────────────────────
   Pointy-top hexagons. A cell has three slots in a triangle. */

const SQ3 = Math.sqrt(3);
const SLOT = [[0, -0.36], [-0.37, 0.25], [0.37, 0.25]];
const ITEM = 0.66;  // a thing's size, as a share of the cell's radius
const PEEK = -0.15; // how far up the layer behind shows

let W = 0, H = 0, DPR = 1;
let R = 40;                 // cell radius, css px
let centers = [];           // cell centres
let lattice = { ox: 0, oy: 0 }; // where the comb pattern lines up
let boardTop = 56, boardBottom = 56;

function layoutBoard() {
  const shape = level.shape;
  const xs = shape.map((p) => p[0]), ys = shape.map((p) => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const spanX = (maxX - minX) * (SQ3 / 2) + SQ3;   // in units of R
  const spanY = (maxY - minY) * 1.5 + 2;
  const availW = W - 20, availH = H - boardTop - boardBottom - 8;
  R = Math.max(26, Math.min(84, availW / spanX, availH / spanY));
  const bw = spanX * R, bh = spanY * R;
  const left = (W - bw) / 2 + (SQ3 / 2) * R, top = boardTop + 4 + (availH - bh) / 2 + R;
  centers = shape.map(([x, y]) => ({ x: left + (x - minX) * (SQ3 / 2) * R, y: top + (y - minY) * 1.5 * R }));
  lattice = { ox: centers[0].x, oy: centers[0].y, parity: shape[0][0] & 1, row0: shape[0][1] };
  bgDirty = true;
}

function slotPos(cell, slot, peek) {
  const c = centers[cell];
  return { x: c.x + SLOT[slot][0] * R, y: c.y + (SLOT[slot][1] + (peek ? PEEK : 0)) * R };
}

function insideHex(px, py, cx, cy, r) {
  const dx = Math.abs(px - cx), dy = Math.abs(py - cy);
  return dx <= (SQ3 / 2) * r && dy <= r - dx / SQ3;
}

function cellAt(x, y) {
  for (let i = 0; i < centers.length; i++) if (insideHex(x, y, centers[i].x, centers[i].y, R * 0.98)) return i;
  return -1;
}

function itemAt(cell, x, y) {
  let best = -1, bestD = Infinity;
  game.cells[cell].slots.forEach((s, i) => {
    if (!s) return;
    const p = slotPos(cell, i);
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < bestD) { bestD = d; best = i; }
  });
  return bestD <= R * 0.6 ? best : -1;
}

function nearestFree(cell, x, y) {
  let best = -1, bestD = Infinity;
  game.cells[cell].slots.forEach((s, i) => {
    if (s) return;
    const p = slotPos(cell, i);
    const d = x == null ? i : Math.hypot(p.x - x, p.y - y);
    if (d < bestD) { bestD = d; best = i; }
  });
  return best;
}

/* ── 6. Drawing ───────────────────────────────────────────── */

const canvas = document.createElement("canvas");
canvas.className = "rusc__board";
canvas.tabIndex = 0;
canvas.setAttribute("role", "application");
canvas.setAttribute("aria-label", T.board);
const g = canvas.getContext("2d");
const bg = document.createElement("canvas");
let bgDirty = true;

function hexPath(ctx, cx, cy, r, round) {
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 180) * (60 * i - 90);
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const s = mid(pts[5], pts[0]);
  ctx.beginPath();
  ctx.moveTo(s[0], s[1]);
  for (let i = 0; i < 6; i++) {
    const p = pts[i], m = mid(pts[i], pts[(i + 1) % 6]);
    ctx.arcTo(p[0], p[1], m[0], m[1], round);
  }
  ctx.closePath();
}

function drawBackground() {
  bg.width = Math.round(W * DPR); bg.height = Math.round(H * DPR);
  const b = bg.getContext("2d");
  b.setTransform(DPR, 0, 0, DPR, 0, 0);
  const grad = b.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, "#F7C65A"); grad.addColorStop(1, "#EDAA30");
  b.fillStyle = grad;
  b.fillRect(0, 0, W, H);

  // The comb all around, lined up with the cells you play in.
  b.lineWidth = Math.max(1, R * 0.045);
  b.strokeStyle = "rgba(176, 104, 0, 0.17)";
  const dx = SQ3 * R, dy = 1.5 * R;
  const rows = Math.ceil(H / dy) + 2, cols = Math.ceil(W / dx) + 2;
  const r0 = Math.floor(-lattice.oy / dy) - 1;
  for (let rr = r0; rr < r0 + rows + 1; rr++) {
    const shift = (((rr - lattice.row0) % 2) + 2) % 2 ? dx / 2 : 0;
    const y = lattice.oy + rr * dy - (lattice.row0 ? 0 : 0);
    const c0 = Math.floor(-(lattice.ox + shift) / dx) - 1;
    for (let cc = c0; cc < c0 + cols + 1; cc++) {
      hexPath(b, lattice.ox + shift + cc * dx, y - lattice.row0 * 0, R * 0.97, R * 0.12);
      b.stroke();
    }
  }

  // The cells you play in: wax, a little sunk into the comb.
  centers.forEach((c) => {
    hexPath(b, c.x, c.y + R * 0.05, R * 0.95, R * 0.14);
    b.fillStyle = "rgba(122, 66, 0, 0.28)";
    b.fill();
    hexPath(b, c.x, c.y, R * 0.93, R * 0.14);
    const wax = b.createLinearGradient(c.x, c.y - R, c.x, c.y + R);
    wax.addColorStop(0, "#FFF8E2"); wax.addColorStop(1, "#F8DE9E");
    b.fillStyle = wax;
    b.fill();
    b.lineWidth = R * 0.055;
    b.strokeStyle = "rgba(205, 132, 18, 0.55)";
    b.stroke();
    hexPath(b, c.x, c.y + R * 0.03, R * 0.8, R * 0.12);
    b.lineWidth = R * 0.03;
    b.strokeStyle = "rgba(255, 255, 255, 0.55)";
    b.stroke();
  });
  bgDirty = false;
}

function drawThing(kind, x, y, size, alpha, dark) {
  if (!atlas.complete || !atlas.naturalWidth) return;
  const s = sprite(kind);
  g.globalAlpha = alpha;
  g.drawImage(dark && atlasDark ? atlasDark : atlas, s.sx, s.sy, ATLAS_CELL, ATLAS_CELL, x - size / 2, y - size / 2, size, size);
  g.globalAlpha = 1;
}

function drawShadow(x, y, size, alpha) {
  g.globalAlpha = alpha;
  g.fillStyle = "rgba(110, 58, 0, 0.26)";
  g.beginPath();
  g.ellipse(x, y + size * 0.42, size * 0.33, size * 0.09, 0, 0, Math.PI * 2);
  g.fill();
  g.globalAlpha = 1;
}

/* Views: where each thing is drawn now, easing towards where the
   rules say it is. Matched things become "ghosts" that fly off. */

const views = new Map();
let ghosts = [], sparks = [], drops = [], flashes = [];
let hintAnim = null;

function view(item) {
  let v = views.get(item.uid);
  if (!v) { v = { x: 0, y: 0, s: 0, a: 0, d: 1, lift: 0, delay: 0, kind: level.items[item.kind], fresh: true }; views.set(item.uid, v); }
  return v;
}

function syncViews(instant) {
  const live = new Set();
  game.cells.forEach((cell, ci) => {
    cell.slots.forEach((it, si) => {
      if (!it) return;
      live.add(it.uid);
      const v = view(it), p = slotPos(ci, si);
      Object.assign(v, { tx: p.x, ty: p.y, ts: 1, ta: 1, td: 0, cell: ci, slot: si, layer: 0 });
      if (v.fresh) { v.x = p.x; v.y = p.y - (instant ? 0 : R * 0.3); v.s = instant ? 1 : 0.4; v.a = instant ? 1 : 0; v.d = 0; v.fresh = false; }
    });
    cell.layers.forEach((layer, li) => {
      layer.forEach((it, si) => {
        live.add(it.uid);
        const v = view(it), p = slotPos(ci, si, true);
        Object.assign(v, { tx: p.x, ty: p.y, ts: 0.8, ta: li === 0 ? 0.95 : 0, td: 1, cell: ci, slot: si, layer: li + 1 });
        if (v.fresh) { v.x = p.x; v.y = p.y; v.s = 0.8; v.a = li === 0 ? 0.95 : 0; v.d = 1; v.fresh = false; }
      });
    });
  });
  for (const uid of [...views.keys()]) if (!live.has(uid)) views.delete(uid);
  if (instant) views.forEach((v) => { v.x = v.tx; v.y = v.ty; v.s = v.ts; v.a = v.ta; v.d = v.td; });
}

/* The bee: idles above the board and flies to every honey. */
const bee = { x: -40, y: 30, tx: 30, ty: 30, face: 1, home: true, t: 0 };
// The bee rests in the top bar, just left of the honey jar.
let beeSpot = null;
function measureBeeSpot() {
  const r = stage.getBoundingClientRect(), h = honeyBox.getBoundingClientRect();
  beeSpot = r.width && h.width ? { x: h.left - r.left - 28, y: h.top - r.top + h.height / 2 } : null;
}
function beeHome() { return beeSpot || { x: W - 96, y: Math.max(24, boardTop - 22) }; }

let last = 0, running = false, lastTick = 0;
function kick() {
  if (running || !visible) return;
  running = true;
  last = performance.now();
  requestAnimationFrame(frame);
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const busy = update(dt, now);
  render(now);
  if (busy && visible) requestAnimationFrame(frame);
  else running = false;
}

function approach(v, k) {
  v.x += (v.tx - v.x) * k; v.y += (v.ty - v.y) * k;
  v.s += (v.ts - v.s) * k; v.a += (v.ta - v.a) * k; v.d += (v.td - v.d) * k;
}

function update(dt, now) {
  let busy = false;
  const k = 1 - Math.exp(-dt * (REDUCED ? 40 : 15));
  views.forEach((v) => {
    if (drag && drag.moved && v === drag.view) return;
    if (v.delay > 0) { v.delay -= dt; busy = true; return; }
    approach(v, k);
    if (v.lift > 0.001) { v.lift *= Math.exp(-dt * 7); busy = true; } else v.lift = 0;
    if (Math.abs(v.tx - v.x) + Math.abs(v.ty - v.y) > 0.3 || Math.abs(v.ts - v.s) + Math.abs(v.ta - v.a) + Math.abs(v.td - v.d) > 0.004) busy = true;
  });
  ghosts = ghosts.filter((gh) => now - gh.t0 < 520);
  sparks.forEach((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.life -= dt; p.rot += p.vr * dt; });
  sparks = sparks.filter((p) => p.life > 0);
  drops = drops.filter((d) => now - d.t0 < d.dur);
  flashes = flashes.filter((f) => now - f.t0 < f.dur + (f.delay || 0));
  if (ghosts.length || sparks.length || drops.length || flashes.length) busy = true;

  // The bee.
  bee.t += dt;
  if (!REDUCED) {
    const home = beeHome();
    if (bee.home) { bee.tx = home.x + Math.sin(bee.t * 0.9) * 8; bee.ty = home.y + Math.sin(bee.t * 1.7) * 4; }
    const kb = 1 - Math.exp(-dt * (bee.home ? 2.4 : 5.5));
    const ox = bee.x;
    bee.x += (bee.tx - bee.x) * kb; bee.y += (bee.ty - bee.y) * kb;
    if (Math.abs(bee.x - ox) > 0.2) bee.face = bee.x > ox ? 1 : -1;
    if (!bee.home && Math.hypot(bee.tx - bee.x, bee.ty - bee.y) < 6 && now > bee.until) bee.home = true;
    if (Math.hypot(bee.tx - bee.x, bee.ty - bee.y) > 1.5 || now - lastAction < 2600) busy = true;
  }

  if (drag || selected || hintAnim) busy = true;
  return busy;
}

function render(now) {
  if (bgDirty) drawBackground();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, canvas.width, canvas.height);
  g.drawImage(bg, 0, 0);
  g.setTransform(DPR, 0, 0, DPR, 0, 0);

  // How many layers are still hidden in each cell.
  game.cells.forEach((cell, ci) => {
    const n = cell.layers.length;
    if (!n) return;
    const c = centers[ci];
    for (let i = 0; i < Math.min(n, 4); i++) {
      const x = c.x + (i - (Math.min(n, 4) - 1) / 2) * R * 0.17, y = c.y + R * 0.8;
      hexPath(g, x, y, R * 0.065, R * 0.02);
      g.fillStyle = "#C47F12";
      g.fill();
    }
  });

  const size = ITEM * R;
  // The layer behind, first, so the front covers it.
  views.forEach((v) => {
    if (v.layer !== 1 || v.a < 0.02) return;
    drawThing(v.kind, v.x, v.y, size * v.s, v.a * 0.9, v.d > 0.5);
  });

  // Honey filling the cells that just matched.
  flashes.forEach((f) => {
    const t = (now - f.t0 - (f.delay || 0)) / f.dur;
    if (t < 0 || t > 1) return;
    const a = Math.sin(Math.PI * t);
    const c = centers[f.cell];
    hexPath(g, c.x, c.y, R * 0.9, R * 0.13);
    const hg = g.createRadialGradient(c.x, c.y - R * 0.3, R * 0.1, c.x, c.y, R);
    hg.addColorStop(0, `rgba(255, 226, 120, ${0.95 * a})`);
    hg.addColorStop(1, `rgba(232, 146, 8, ${0.9 * a})`);
    g.fillStyle = hg;
    g.fill();
  });

  // The front.
  const sel = selected ? game.cells[selected.cell].slots[selected.slot] : null;
  views.forEach((v) => {
    if (v.layer !== 0 || (drag && drag.moved && v === drag.view)) return;
    let y = v.y - v.lift * R * 0.45, s = v.s * (1 + v.lift * 0.18);
    const isSel = sel && views.get(sel.uid) === v;
    if (isSel) { y -= R * (0.12 + 0.04 * Math.sin(now / 160)); s *= 1.14; }
    drawShadow(v.x, v.y, size * v.s, v.a * (isSel ? 0.5 : 1));
    if (isSel) {
      g.beginPath();
      g.arc(v.x, v.y, size * 0.56, 0, Math.PI * 2);
      g.fillStyle = "rgba(255, 255, 255, 0.55)";
      g.fill();
    }
    drawThing(v.kind, v.x, y, size * s, v.a, false);
  });

  // Matched things, gathering and melting into honey.
  ghosts.forEach((gh) => {
    const t = (now - gh.t0) / 520;
    const c = centers[gh.cell];
    const pull = Math.min(1, t / 0.4), e = 1 - Math.pow(1 - pull, 3);
    const x = gh.x + (c.x - gh.x) * e, y = gh.y + (c.y - gh.y) * e;
    const s = t < 0.4 ? 1 + 0.2 * e : Math.max(0, 1.2 * (1 - (t - 0.4) / 0.6));
    drawThing(gh.kind, x, y, size * s, 1, false);
  });

  // Drop targets while dragging or holding a thing.
  const holding = drag && drag.moved ? drag.from : selected ? selected.cell : -1;
  const over = drag ? drag.over : -1;
  if (holding >= 0) {
    centers.forEach((c, i) => {
      if (i === holding) return;
      const ok = E.free(game.cells[i]) > 0;
      if (!ok && i !== over) return;
      hexPath(g, c.x, c.y, R * 0.93, R * 0.14);
      g.lineWidth = i === over ? R * 0.1 : R * 0.05;
      g.strokeStyle = ok ? (i === over ? "rgba(255, 255, 255, 0.95)" : "rgba(255, 255, 255, 0.55)") : "rgba(176, 52, 26, 0.8)";
      g.stroke();
    });
  }

  // Keyboard focus.
  if (keyboardMode && document.activeElement === canvas && centers[focusCell]) {
    const c = centers[focusCell];
    hexPath(g, c.x, c.y, R * 0.99, R * 0.15);
    g.lineWidth = 4; g.strokeStyle = "#1D160C"; g.stroke();
    hexPath(g, c.x, c.y, R * 0.99, R * 0.15);
    g.lineWidth = 2; g.strokeStyle = "#FFFFFF"; g.stroke();
  }

  // Sparks.
  sparks.forEach((p) => {
    g.save();
    g.translate(p.x, p.y); g.rotate(p.rot);
    g.globalAlpha = Math.max(0, Math.min(1, p.life * 2));
    if (p.flower != null) drawThing(p.flower, 0, 0, p.size, g.globalAlpha, false);
    else { hexPath(g, 0, 0, p.size, p.size * 0.2); g.fillStyle = p.color; g.fill(); }
    g.restore();
  });

  // Honey flying to the pot.
  drops.forEach((d) => {
    const t = Math.min(1, (now - d.t0) / d.dur), e = t * t * (3 - 2 * t);
    const x = d.x + (d.tx - d.x) * e, y = d.y + (d.ty - d.y) * e - Math.sin(Math.PI * e) * R * 1.2;
    g.beginPath();
    g.fillStyle = "#E89A0C";
    g.arc(x, y, R * 0.13 * (1 - 0.4 * t), 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.fillStyle = "rgba(255,255,255,0.7)";
    g.arc(x - R * 0.04, y - R * 0.04, R * 0.04, 0, Math.PI * 2);
    g.fill();
  });

  // The thing in your hand.
  if (drag && drag.moved && drag.view) {
    const v = drag.view;
    drawShadow(drag.x, drag.y + R * 0.35, size * 1.15, 0.6);
    drawThing(v.kind, drag.x, drag.y, size * 1.22, 1, false);
  }

  // The hint: a fingertip showing a move.
  if (hintAnim) drawHint(now);

  // The bee.
  if (!REDUCED || bee.x > 0) {
    const bs = Math.max(30, Math.min(44, R * 0.62));
    g.save();
    g.translate(bee.x, bee.y + Math.sin(bee.t * 9) * 1.5);
    g.scale(-bee.face, 1);
    drawThing(BEE, 0, 0, bs, 1, false);
    g.restore();
  }
}

function drawHint(now) {
  const h = hintAnim;
  const from = slotPos(h.from, h.slot), to = centers[h.to];
  const cycle = 1900, t = ((now - h.t0) % cycle) / cycle;
  if (t > 0.82) return;
  const p = Math.min(1, Math.max(0, (t - 0.12) / 0.55)), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  const x = from.x + (to.x - from.x) * e, y = from.y + (to.y - from.y) * e - Math.sin(Math.PI * e) * R * 0.35;
  const it = game.cells[h.from].slots[h.slot];
  if (it && p > 0) drawThing(level.items[it.kind], x, y, ITEM * R * 1.05, 0.55, false);
  const fade = t < 0.08 ? t / 0.08 : t > 0.74 ? (0.82 - t) / 0.08 : 1;
  g.save();
  g.globalAlpha = Math.max(0, fade);
  g.beginPath();
  g.arc(x + R * 0.12, y + R * 0.22, R * 0.2, 0, Math.PI * 2);
  g.fillStyle = "rgba(255, 255, 255, 0.92)";
  g.shadowColor = "rgba(80, 40, 0, 0.35)"; g.shadowBlur = 10; g.shadowOffsetY = 3;
  g.fill();
  g.restore();
}

/* ── 7. Play ──────────────────────────────────────────────── */

let index = memory.level;        // which board
let level = null;                // its data
let game = null;                 // its state
let history = [];                // for undo
let drag = null, selected = null;
let focusCell = 0, keyboardMode = false;
let combo = 0, lastMatchAt = 0, lastAction = 0;
let finished = false;
let hintTimer = 0;
let visible = true;

function levelData(i) {
  if (i < LEVELS.length) return LEVELS[i];
  // After the last board, new ones every time: the whole house, mixed.
  const n = i - LEVELS.length;
  const pick = E.rng(9000 + n);
  const itemsList = E.shuffle(HOUSE.slice(), pick).slice(0, 7);
  const shapes = [
    [[1, 0], [3, 0], [0, 1], [2, 1], [4, 1], [1, 2], [3, 2], [0, 3], [2, 3], [4, 3]],
    [[0, 0], [2, 0], [4, 0], [1, 1], [3, 1], [5, 1], [0, 2], [2, 2], [4, 2], [1, 3], [3, 3], [5, 3]],
  ];
  const shape = shapes[n % 2];
  const p = { room: 5, shape, kinds: 7, items: shape.length === 12 ? 45 : 42, free: 2, maxLayers: 3, itemsList, budget: 60000 };
  for (let s = 1; s < 60; s++) {
    const out = E.generate(p, 50000 + n * 131 + s);
    if (out) { out.level.par = Math.max(4, Math.round(out.solution.length * 0.92)); return out.level; }
  }
  return LEVELS[LEVELS.length - 1];
}

function roomOf(i) { return i < LEVELS.length ? LEVELS[i].room : 5; }
function isRoomEnd(i) { return i < LEVELS.length && (i + 1) % ROOM_SIZE === 0; }

function beesFor(moves, par) {
  if (moves <= Math.ceil(par * 1.15)) return 3;
  if (moves <= Math.ceil(par * 1.6)) return 2;
  return 1;
}

// For the page around the game (optional): what happens, as events on the
// mount that bubble up — rusc:ready, rusc:level, rusc:win.
function emit(name, detail) {
  try { mount.dispatchEvent(new CustomEvent("rusc:" + name, { bubbles: true, detail })); } catch (_) { /* old browser */ }
}
function progress() {
  const bees = {};
  Object.keys(memory.best).forEach((k) => { if (+k < LEVELS.length) bees[k] = beesFor(memory.best[k], LEVELS[+k].par); });
  return { reached: memory.reached, honey: memory.honey, bees };
}

function load(i, opts) {
  index = i;
  level = levelData(i);
  game = E.newGame(level);
  history = [];
  drag = null; selected = null; finished = false; combo = 0;
  hintAnim = null;
  views.clear(); ghosts = []; sparks = []; drops = []; flashes = [];
  memory.level = i;
  memory.reached = Math.max(memory.reached, i);
  save();
  layoutBoard();
  syncViews(!(opts && opts.animate));
  if (opts && opts.animate) views.forEach((v, uid) => { v.delay = 0.02 * (uid % 12); });
  focusCell = Math.min(focusCell, centers.length - 1);
  hideCard();
  updateHud();
  showHint();
  scheduleHint();
  kick();
  emit("level", { level: i, room: roomOf(i) });
}

function showHint() {
  let text = "";
  if (index === 0) text = T.hintFirst;
  else if (index === 2) text = T.hintLayer;
  else if (index === 3) text = T.hintBees;
  hintEl.textContent = text;
  hintEl.hidden = !text;
}

function scheduleHint() {
  clearTimeout(hintTimer);
  hintAnim = null;
  if (finished) return;
  const wait = index < 2 ? 1400 : index < 6 ? 14000 : 30000;
  hintTimer = setTimeout(() => {
    if (finished || drag || selected) return;
    const h = E.hint(game, level, 20000);
    if (h) { hintAnim = { from: h[0], slot: h[1], to: h[2], t0: performance.now() }; kick(); }
  }, wait);
}

function touched() {
  lastAction = performance.now();
  if (hintAnim) { hintAnim = null; }
  scheduleHint();
  Sound.unlock();
}

function tryMove(from, slot, to, toSlot, how) {
  if (finished) return false;
  if (!E.canMove(game, from, slot, to)) {
    if (from !== to && E.free(game.cells[to]) === 0) { Sound.nope(); say(T.full); shake(to); }
    return false;
  }
  history.push(E.clone(game));
  const it = game.cells[from].slots[slot];
  const v = views.get(it.uid);
  const events = E.move(game, from, slot, to, toSlot);
  syncViews();
  if (v && how === "tap") v.lift = 1;
  if (how === "drag" && v && drag) { v.x = drag.x; v.y = drag.y; v.s = 1.2; }
  Sound.drop();
  say(T.dropped(T.items[level.items[it.kind]] || "", to + 1));
  if (hintEl.textContent && index === 0) hintEl.hidden = true;
  play(events);
  updateHud();
  return true;
}

function play(events) {
  const now = performance.now();
  let delay = 0;
  events.forEach((ev) => {
    if (ev.type === "match") {
      combo = now - lastMatchAt < 3200 ? combo + 1 : 0;
      lastMatchAt = now;
      const kindName = T.items[level.items[ev.kind]] || "";
      ev.items.forEach((it, si) => {
        const v = views.get(it.uid);
        const p = slotPos(ev.cell, si);
        ghosts.push({ kind: level.items[ev.kind], x: v ? v.x : p.x, y: v ? v.y : p.y, cell: ev.cell, t0: now + 90 });
        views.delete(it.uid);
      });
      flashes.push({ cell: ev.cell, t0: now + 120, dur: 620 });
      burst(centers[ev.cell].x, centers[ev.cell].y, 12);
      const jar = jarPoint();
      drops.push({ x: centers[ev.cell].x, y: centers[ev.cell].y, tx: jar.x, ty: jar.y, t0: now + 260, dur: 650 });
      setTimeout(bumpJar, 900);
      memory.honey++;
      save();
      Sound.match(combo);
      buzzPhone(14);
      say(T.matched(kindName));
      flyBee(centers[ev.cell].x, centers[ev.cell].y - R * 0.7, 900);
      delay = 0.32;
    } else if (ev.type === "reveal") {
      ev.items.forEach((it) => { const v = views.get(it.uid); if (v) v.delay = delay + 0.12; });
      setTimeout(() => Sound.reveal(), (delay + 0.12) * 1000);
      if (delay === 0) say(T.revealed);
    } else if (ev.type === "win") {
      win(events);
    } else if (ev.type === "stuck") {
      setTimeout(() => showStuck(), 500);
    }
  });
  kick();
}

function burst(x, y, n) {
  if (REDUCED) n = 4;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, sp = 90 + Math.random() * 170;
    sparks.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 140, life: 0.6 + Math.random() * 0.4,
      size: R * (0.06 + Math.random() * 0.07), rot: Math.random() * 3, vr: (Math.random() - 0.5) * 8,
      color: Math.random() < 0.6 ? "#FFE7A0" : "#FFFFFF",
    });
  }
}

function flyBee(x, y, ms) {
  bee.home = false;
  bee.tx = x; bee.ty = y;
  bee.until = performance.now() + ms;
}

function win(events) {
  finished = true;
  clearTimeout(hintTimer);
  hintAnim = null;
  const moves = game.moves;
  const bees = beesFor(moves, level.par);
  const prev = memory.best[index];
  memory.best[index] = prev ? Math.min(prev, moves) : moves;
  memory.reached = Math.max(memory.reached, index + 1);
  save();
  emit("win", Object.assign({ level: index, room: roomOf(index), moves, bees, roomEnd: isRoomEnd(index), tip: T.tips[index % T.tips.length] }, progress()));
  // Honey runs through the hive from the last cell you filled.
  const lastMatch = [...events].reverse().find((e) => e.type === "match");
  const from = lastMatch ? centers[lastMatch.cell] : centers[0];
  const now = performance.now();
  centers.forEach((c, i) => {
    const d = Math.hypot(c.x - from.x, c.y - from.y) / (R * 1.7);
    flashes.push({ cell: i, t0: now + 420, delay: d * 90, dur: 700 });
  });
  setTimeout(() => {
    Sound.win();
    buzzPhone(30);
    for (let i = 0; i < (REDUCED ? 3 : 14); i++) {
      const a = Math.random() * Math.PI * 2, sp = 120 + Math.random() * 220;
      sparks.push({ x: W / 2, y: H * 0.45, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 220, life: 1 + Math.random() * 0.5, size: R * (0.4 + Math.random() * 0.25), rot: Math.random() * 6, vr: (Math.random() - 0.5) * 6, flower: FLOWERS[i % FLOWERS.length] });
    }
    flyBee(W / 2, H * 0.32, 1400);
    kick();
  }, 520);
  setTimeout(() => showWin(moves, bees, prev), 1250);
  say(T.won(moves));
  kick();
}

function undo() {
  if (!history.length || finished) return;
  game = history.pop();
  selected = null; drag = null;
  ghosts = [];
  syncViews();
  touched();
  updateHud();
  kick();
}

function restart() {
  hideCard();
  load(index, { animate: true });
}

function shake(cell) {
  const c = centers[cell];
  if (!c) return;
  game.cells[cell].slots.forEach((it) => { if (it) { const v = views.get(it.uid); if (v) v.x += R * 0.12; } });
  kick();
}

/* Input: mouse and touch through pointer events, plus the keyboard. */

function point(e) {
  const r = canvas.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}

canvas.addEventListener("touchstart", (e) => {
  // Only keep the page still when a finger lands on a thing: elsewhere it scrolls.
  const t = e.touches[0];
  if (!t || finished) return;
  const p = point(t);
  const c = cellAt(p.x, p.y);
  if (c >= 0 && (itemAt(c, p.x, p.y) >= 0 || selected)) e.preventDefault();
}, { passive: false });

canvas.addEventListener("pointerdown", (e) => {
  if (finished || e.button > 0) return;
  keyboardMode = false;
  const p = point(e);
  const c = cellAt(p.x, p.y);
  touched();
  if (c < 0) { selected = null; kick(); return; }
  const s = itemAt(c, p.x, p.y);
  if (s < 0) {
    if (selected) { const from = selected; selected = null; tryMove(from.cell, from.slot, c, nearestFree(c, p.x, p.y), "tap"); }
    kick();
    return;
  }
  const it = game.cells[c].slots[s];
  drag = { from: c, slot: s, uid: it.uid, view: views.get(it.uid), sx: p.x, sy: p.y, x: p.x, y: p.y, moved: false, over: -1, pid: e.pointerId, touch: e.pointerType === "touch" };
  try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* fine */ }
  kick();
});

canvas.addEventListener("pointermove", (e) => {
  if (!drag || e.pointerId !== drag.pid) {
    if (!drag && e.pointerType === "mouse") {
      const p = point(e), c = cellAt(p.x, p.y);
      canvas.style.cursor = c >= 0 && itemAt(c, p.x, p.y) >= 0 ? "grab" : selected && c >= 0 ? "pointer" : "default";
    }
    return;
  }
  const p = point(e);
  if (!drag.moved && Math.hypot(p.x - drag.sx, p.y - drag.sy) > 6) {
    drag.moved = true;
    selected = null;
    Sound.pick();
    say(T.picked(T.items[level.items[kindIndex(drag)]] || ""));
    canvas.style.cursor = "grabbing";
  }
  if (drag.moved) {
    drag.x = p.x;
    drag.y = p.y - (drag.touch ? R * 0.55 : 0);
    drag.over = cellAt(p.x, p.y);
  }
  kick();
});

function kindIndex(d) {
  const it = game.cells[d.from].slots[d.slot];
  return it ? it.kind : 0;
}

function endDrag(e, cancelled) {
  if (!drag || (e && e.pointerId !== drag.pid)) return;
  const d = drag;
  drag = null;
  canvas.style.cursor = "default";
  if (!d.moved) {
    if (cancelled) return;
    // A tap: pick this up, swap to it, or put what you hold here.
    if (selected && selected.cell !== d.from && E.free(game.cells[d.from]) > 0) {
      const from = selected; selected = null;
      tryMove(from.cell, from.slot, d.from, nearestFree(d.from, d.sx, d.sy), "tap");
    } else if (selected && selected.cell === d.from && selected.slot === d.slot) {
      selected = null;
    } else {
      selected = { cell: d.from, slot: d.slot };
      Sound.pick();
      say(T.picked(T.items[level.items[game.cells[d.from].slots[d.slot].kind]] || ""));
    }
    kick();
    return;
  }
  const to = cancelled ? -1 : d.over;
  if (to >= 0 && to !== d.from && E.free(game.cells[to]) > 0) {
    drag = d; // let tryMove place the view where the finger let go
    const p = e ? point(e) : { x: d.x, y: d.y };
    tryMove(d.from, d.slot, to, nearestFree(to, p.x, p.y), "drag");
    drag = null;
  } else {
    if (to >= 0 && to !== d.from) { Sound.nope(); shake(to); say(T.full); }
    if (d.view) { d.view.x = d.x; d.view.y = d.y; }
  }
  kick();
}
canvas.addEventListener("pointerup", (e) => endDrag(e, false));
canvas.addEventListener("pointercancel", (e) => endDrag(e, true));
canvas.addEventListener("lostpointercapture", (e) => { if (drag && e.pointerId === drag.pid && drag.moved) endDrag(e, false); });

canvas.addEventListener("keydown", (e) => {
  if (finished) return;
  const key = e.key;
  const dirs = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  if (dirs[key]) {
    e.preventDefault();
    keyboardMode = true;
    focusCell = neighbour(focusCell, dirs[key]);
    kick();
    return;
  }
  if (key === "Enter" || key === " ") {
    e.preventDefault();
    keyboardMode = true;
    touched();
    const cell = game.cells[focusCell];
    if (selected && selected.cell !== focusCell) {
      const from = selected; selected = null;
      tryMove(from.cell, from.slot, focusCell, null, "tap");
    } else {
      const filled = cell.slots.map((s, i) => (s ? i : -1)).filter((i) => i >= 0);
      if (!filled.length) { selected = null; kick(); return; }
      const nextSlot = selected && selected.cell === focusCell ? filled[(filled.indexOf(selected.slot) + 1) % filled.length] : filled[0];
      if (selected && selected.cell === focusCell && filled.length === 1) selected = null;
      else {
        selected = { cell: focusCell, slot: nextSlot };
        Sound.pick();
        say(T.picked(T.items[level.items[cell.slots[nextSlot].kind]] || ""));
      }
    }
    kick();
    return;
  }
  if (key === "Escape") { selected = null; kick(); return; }
  if (key === "z" || key === "Z" || key === "Backspace") { e.preventDefault(); undo(); return; }
  if (key === "r" || key === "R") { restart(); }
});
canvas.addEventListener("focus", () => kick());
canvas.addEventListener("blur", () => kick());

function neighbour(from, [dx, dy]) {
  const c = centers[from];
  let best = from, bestScore = Infinity;
  centers.forEach((o, i) => {
    if (i === from) return;
    const vx = o.x - c.x, vy = o.y - c.y;
    const along = vx * dx + vy * dy;
    if (along <= R * 0.3) return;
    const across = Math.abs(vx * dy - vy * dx);
    const score = along + across * 2;
    if (score < bestScore) { bestScore = score; best = i; }
  });
  return best;
}

/* ── 8. The page around the board ─────────────────────────── */

const ICON = {
  undo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7 4 12l5 5M4.5 12H15a5 5 0 0 1 0 10h-2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  restart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path class="rusc__wave" d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path class="rusc__mute" d="m15.5 9.5 5 5m0-5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  hive: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3.5h4l2 3.5-2 3.5H8L6 7zM14 10.5h4l2 3.5-2 3.5h-4l-2-3.5zM8 13.5h4l2 3.5-2 3.5H8l-2-3.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
};

const links = {
  method: mount.getAttribute("data-method-href") || "#metode",
  buy: mount.getAttribute("data-buy-href") || "#compra",
};

mount.classList.add("rusc");
mount.innerHTML = `
  <div class="rusc__top">
    <button class="rusc__where" type="button" data-act="levels" aria-haspopup="dialog">
      <span class="rusc__hive">${ICON.hive}</span>
      <span class="rusc__where-text"><span class="rusc__room"></span><span class="rusc__level"></span></span>
    </button>
    <p class="rusc__honey"><span class="rusc__pot" aria-hidden="true"></span><span class="rusc__honey-n"></span></p>
  </div>
  <div class="rusc__stage"></div>
  <p class="rusc__hint" hidden></p>
  <div class="rusc__bottom">
    <p class="rusc__score"><span class="rusc__bees" aria-hidden="true"><i></i><i></i><i></i></span><span class="rusc__moves"></span></p>
    <div class="rusc__tools">
      <button type="button" class="rusc__tool" data-act="undo" aria-label="${T.undo}" title="${T.undo}">${ICON.undo}</button>
      <button type="button" class="rusc__tool" data-act="restart" aria-label="${T.restart}" title="${T.restart}">${ICON.restart}</button>
      <button type="button" class="rusc__tool" data-act="sound" aria-label="${T.sound}" title="${T.sound}" aria-pressed="${memory.sound}">${ICON.sound}</button>
    </div>
  </div>
  <div class="rusc__card" role="dialog" aria-modal="false" aria-labelledby="rusc-card-title" hidden></div>
  <div class="rusc__levels" role="dialog" aria-modal="false" aria-labelledby="rusc-levels-title" hidden></div>
  <p class="rusc__sr" aria-live="polite"></p>`;

const stage = mount.querySelector(".rusc__stage");
stage.appendChild(canvas);
const $ = (s) => mount.querySelector(s);
const hintEl = $(".rusc__hint"), card = $(".rusc__card"), levelsEl = $(".rusc__levels"), srEl = $(".rusc__sr");
const roomEl = $(".rusc__room"), levelEl = $(".rusc__level"), honeyEl = $(".rusc__honey-n"), movesEl = $(".rusc__moves");
const beesEl = $(".rusc__bees"), honeyBox = $(".rusc__honey");
const toolUndo = mount.querySelector('[data-act="undo"]');

let sayTimer = 0;
function say(text) {
  clearTimeout(sayTimer);
  srEl.textContent = "";
  sayTimer = setTimeout(() => { srEl.textContent = text; }, 30);
}

function updateHud() {
  roomEl.textContent = T.rooms[roomOf(index)];
  levelEl.textContent = fmt(T.level, index + 1);
  honeyEl.textContent = memory.honey;
  honeyBox.setAttribute("aria-label", T.honey(memory.honey));
  measureBeeSpot();
  movesEl.innerHTML = `<b>${game.moves}</b> <span class="rusc__moves-word">${T.moves(game.moves).replace(/^\d+\s*/, "")}</span>`;
  movesEl.parentElement.setAttribute("aria-label", T.moves(game.moves));
  const bees = beesFor(game.moves, level.par);
  [...beesEl.children].forEach((b, i) => b.classList.toggle("is-gone", i >= bees));
  toolUndo.disabled = !history.length || finished;
}

function jarPoint() {
  const r = canvas.getBoundingClientRect(), j = $(".rusc__pot").getBoundingClientRect();
  return { x: j.left + j.width / 2 - r.left, y: j.top + j.height / 2 - r.top };
}

function bumpJar() {
  honeyEl.textContent = memory.honey;
  honeyBox.classList.remove("is-bump");
  measureBeeSpot();
  void honeyBox.offsetWidth;
  honeyBox.classList.add("is-bump");
}

function beeImgs(n) {
  return [0, 1, 2].map((i) => `<i class="${i < n ? "" : "is-gone"}" style="--i:${i}"></i>`).join("");
}

function showWin(moves, bees, prevBest) {
  const room = roomOf(index);
  const roomEnd = isRoomEnd(index);
  const tip = T.tips[index % T.tips.length];
  const title = roomEnd ? T.roomDone[room] : T.wins[index % T.wins.length];
  const best = memory.best[index];
  card.innerHTML = `
    <p class="rusc__card-bees" aria-label="${bees}/3">${beeImgs(bees)}</p>
    <h3 class="rusc__card-title" id="rusc-card-title">${title}</h3>
    <p class="rusc__card-moves">${T.moves(moves)}${prevBest || best !== moves ? ". " + T.best(best) : ""}</p>
    <blockquote class="rusc__tip"><p>${tip}</p><footer>${T.from} <cite>${T.title}</cite></footer></blockquote>
    <div class="rusc__card-actions">
      <button type="button" class="rusc__primary" data-act="next">${T.next}</button>
      <button type="button" class="rusc__secondary" data-act="replay">${T.again}</button>
    </div>
    <a class="rusc__card-link${roomEnd ? " is-buy" : ""}" href="${roomEnd ? links.buy : links.method}">${roomEnd ? T.buy : T.method}</a>`;
  card.hidden = false;
  card.classList.toggle("is-room", roomEnd);
  requestAnimationFrame(() => card.classList.add("is-open"));
  const next = card.querySelector('[data-act="next"]');
  if (next && (keyboardMode || document.activeElement === canvas)) next.focus({ preventScroll: true });
  updateHud();
}

function showStuck() {
  card.innerHTML = `
    <h3 class="rusc__card-title" id="rusc-card-title">${T.stuckTitle}</h3>
    <p class="rusc__card-moves">${T.stuck}</p>
    <div class="rusc__card-actions">
      <button type="button" class="rusc__primary" data-act="undo-card">${T.undo}</button>
      <button type="button" class="rusc__secondary" data-act="restart">${T.restart}</button>
    </div>`;
  card.hidden = false;
  card.classList.remove("is-room");
  requestAnimationFrame(() => card.classList.add("is-open"));
}

function hideCard() {
  card.classList.remove("is-open");
  card.hidden = true;
}

function showLevels() {
  const rooms = T.rooms.slice(0, 5).map((name, r) => {
    const cells = [];
    for (let k = 0; k < ROOM_SIZE; k++) {
      const i = r * ROOM_SIZE + k;
      const open = i <= memory.reached;
      const best = memory.best[i];
      const bees = best ? beesFor(best, LEVELS[i].par) : 0;
      cells.push(`<button type="button" class="rusc__lv${best ? " is-done" : ""}${i === index ? " is-here" : ""}" data-level="${i}" ${open ? "" : "disabled"} aria-label="${fmt(T.level, i + 1)}${best ? ", " + bees + "/3" : open ? "" : ", " + T.locked}">
        <span class="rusc__lv-n">${i + 1}</span><span class="rusc__lv-bees">${best ? "●".repeat(bees) + "○".repeat(3 - bees) : ""}</span></button>`);
    }
    return `<li><h4>${name}</h4><div class="rusc__lv-row">${cells.join("")}</div></li>`;
  }).join("");
  const more = memory.reached >= LEVELS.length
    ? `<li><h4>${T.rooms[5]}</h4><div class="rusc__lv-row"><button type="button" class="rusc__lv is-done" data-level="${Math.max(LEVELS.length, memory.reached)}"><span class="rusc__lv-n">${Math.max(LEVELS.length, memory.reached) + 1}</span></button></div></li>`
    : `<li class="rusc__lv-more">${T.endless}</li>`;
  levelsEl.innerHTML = `
    <div class="rusc__levels-head"><h3 id="rusc-levels-title">${T.yourHive}</h3><p>${T.honey(memory.honey)}</p></div>
    <ol class="rusc__lv-rooms">${rooms}${more}</ol>
    <button type="button" class="rusc__secondary rusc__levels-close" data-act="close-levels">${T.close}</button>`;
  levelsEl.hidden = false;
  requestAnimationFrame(() => levelsEl.classList.add("is-open"));
  const here = levelsEl.querySelector(".is-here") || levelsEl.querySelector("[data-act=close-levels]");
  if (here) here.focus({ preventScroll: true });
}

function hideLevels() {
  levelsEl.classList.remove("is-open");
  levelsEl.hidden = true;
}

mount.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act], [data-level]");
  if (!b || !mount.contains(b)) return;
  const act = b.getAttribute("data-act");
  Sound.unlock();
  if (b.hasAttribute("data-level")) { hideLevels(); load(+b.getAttribute("data-level"), { animate: true }); canvas.focus({ preventScroll: true }); return; }
  if (act === "undo") undo();
  else if (act === "undo-card") { hideCard(); finished = false; undo(); }
  else if (act === "restart") restart();
  else if (act === "next") { load(index + 1, { animate: true }); canvas.focus({ preventScroll: true }); }
  else if (act === "replay") { load(index, { animate: true }); canvas.focus({ preventScroll: true }); }
  else if (act === "levels") showLevels();
  else if (act === "close-levels") { hideLevels(); canvas.focus({ preventScroll: true }); }
  else if (act === "sound") {
    memory.sound = !memory.sound;
    save();
    b.setAttribute("aria-pressed", String(memory.sound));
    if (memory.sound) Sound.pick();
  }
});

mount.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !levelsEl.hidden) { hideLevels(); canvas.focus({ preventScroll: true }); }
});

// The page can open a board: mount.dispatchEvent(new CustomEvent("rusc:play", { detail: { level: 6 } })).
mount.addEventListener("rusc:play", (e) => {
  const n = e.detail && e.detail.level;
  if (!Number.isInteger(n) || n < 0 || n > memory.reached) return; // same rule as the level picker
  hideLevels();
  load(n, { animate: true });
});

/* Size, visibility, start. */

function resize() {
  const r = stage.getBoundingClientRect();
  W = Math.max(200, r.width); H = Math.max(200, r.height);
  DPR = Math.min(2.5, window.devicePixelRatio || 1);
  canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
  canvas.style.width = W + "px"; canvas.style.height = H + "px";
  const top = $(".rusc__top").getBoundingClientRect(), bottom = $(".rusc__bottom").getBoundingClientRect();
  boardTop = Math.max(44, top.bottom - r.top + 2);
  boardBottom = Math.max(44, r.bottom - bottom.top + 2);
  measureBeeSpot();
  if (level) { layoutBoard(); syncViews(true); }
  if (bee.x < 0) { const h = beeHome(); bee.x = -30; bee.y = h.y; }
  kick();
}

if ("ResizeObserver" in window) new ResizeObserver(resize).observe(stage);
else window.addEventListener("resize", resize);

if ("IntersectionObserver" in window) {
  new IntersectionObserver((entries) => {
    visible = entries.some((en) => en.isIntersecting);
    if (visible) kick();
  }).observe(mount);
}
document.addEventListener("visibilitychange", () => { visible = !document.hidden; if (visible) kick(); });

atlas.onload = () => { makeDarkAtlas(); kick(); };
atlas.src = atlasUrl;
resize();
load(Math.min(memory.level, memory.reached), { animate: false });
const home = beeHome();
if (REDUCED) { bee.x = home.x; bee.y = home.y; } else { bee.x = W + 40; bee.y = home.y + 30; }
kick();
emit("ready", Object.assign({ level: index, room: roomOf(index), rooms: T.rooms, tips: T.tips, roomSize: ROOM_SIZE, levels: LEVELS.length }, progress()));
})();
