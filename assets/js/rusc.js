/* ===========================================================
   Endreça el rusc · the game on the front page

   Seven levels, one for each room of the house, in the order the
   book «Ser una abella» tidies them. Each level is a few honeycomb
   cells and three of each thing of that room. Put three of a kind
   in one cell and they fold into one tidy piece that fills the cell;
   things only move to the cell next door, and a tidy piece moves by
   trading places with what is next door. When every kind is one
   piece in its own cell the room is tidy: the tidy pieces bow,
   flowers in the room's colours open around the hive, the bee visits
   them, and a card from the book leads to the next level.

   Mounts on [data-rusc]; draws the board on one canvas, the rest is
   plain HTML. Needs rusc-engine.js (the rules), rusc-levels.js (the
   boards) and rusc-objects.js (the drawings). Plays with mouse, touch
   (drag, or tap and tap) and keyboard.

   The page says where the cards lead with data-*-href on the mount:
   order, book, newsletter, author, buy (the shop for this language)
   and data-bee (the picture of the bee).

   1. Words          6. Drawing
   2. Links          7. Play
   3. Memory         8. Tidy: bows, flowers and the bee
   4. Sound          9. The page around the board
   5. Geometry
   =========================================================== */

(() => {
"use strict";

const mount = document.querySelector("[data-rusc]");
if (!mount) return;
const E = window.RuscEngine, LEVELS = window.RuscLevels, O = window.RuscObjects;
const LANG = (document.documentElement.lang || "ca").slice(0, 2);
if (!E || !LEVELS || !O) {
  // A file of the game did not arrive: say so instead of leaving an empty frame.
  const msg = { ca: ["El joc no s'ha pogut carregar.", "Torna-ho a provar"], es: ["El juego no se ha podido cargar.", "Vuelve a intentarlo"], en: ["The game didn't load.", "Try again"] }[LANG] || ["El joc no s'ha pogut carregar.", "Torna-ho a provar"];
  mount.innerHTML = `<p class="rusc__fail">${msg[0]} <a href="">${msg[1]}</a></p>`;
  return;
}
const REDUCED = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

/* ── 1. Words ─────────────────────────────────────────────── */

const WORDS = {
  ca: {
    level: (n) => "Nivell " + n,
    levelOf: (n) => `Nivell ${n} de ${LEVELS.length}`,
    levels: "Els nivells",
    levelBtn: (n, room, state) => `Nivell ${n}: ${room}${state ? ", " + state : ""}`,
    done: "endreçat",
    locked: "encara tancat",
    moves: (n) => (n === 1 ? "1 moviment" : n + " moviments"),
    undo: "Desfés",
    restart: "Torna a començar el nivell",
    sound: "So",
    teach: [
      ["Ajunta tres coses iguals en una cel·la.", "Cada cosa només pot anar a una cel·la del costat."],
      ["Les peces endreçades també es mouen: porta'n una a la cel·la del costat i el que hi hagi passarà a la seva."],
      ["Sempre hi ha una cel·la més que coses diferents: fes-la servir de pas."],
    ],
    taught: "Endreçat! Cada peça endreçada ocupa tota la cel·la.",
    board: "Rusc per endreçar. Fletxes: canvia de cel·la. Retorn: agafa o deixa. Z: desfés.",
    cell: (n) => "cel·la " + n,
    picked: (x) => "Agafat: " + x + ".",
    bigName: (x) => x + ", endreçat",
    dropped: (x, c) => `${x}, a la cel·la ${c}.`,
    far: "Només a una cel·la del costat.",
    full: "Aquesta cel·la és plena.",
    big: "Aquí ja hi ha una peça endreçada.",
    bigTip: "Aquí ja hi ha una peça endreçada, però la pots moure: porta-la a la cel·la del costat i el que hi hagi passarà a la seva.",
    folded: (x) => `Fet! ${x}, al seu lloc.`,
    won: (n) => `Nivell endreçat en ${n} moviments.`,
    inMoves: (n) => (n === 1 ? "En 1 moviment." : `En ${n} moviments.`),
    from: "Del llibre",
    next: "Següent nivell",
    again: "Torna-hi",
    startOver: "Torna a començar",
    startOverSub: "Amb taulers nous",
    stuckTitle: "Per aquí no hi ha sortida",
    stuck: "Desfés l'últim moviment o torna a començar el nivell.",
    skip: "Toca per continuar",
    done7: ["Roba endreçada!", "Sabates i abrics, al seu lloc!", "Bany endreçat!", "Cuina endreçada!", "Papers i llibres, al seu lloc!", "Records, al seu lloc!", "Tot el rusc endreçat!"],
    cards: [
      { head: "El desordre té tres causes", text: "Les coneixes? Quan saps d'on ve el desordre, saps per on començar.", book: "Cada idea del llibre ve amb exercicis per aplicar-la a casa teva.", link: ["order", "Descobreix el mètode"] },
      { head: "L'ordre s'aguanta sobre quatre pilars", text: "Si en falla un, el desordre torna. Quins són els teus punts febles?", book: "Per a cada zona de la casa, el llibre et dona una llista d'estratègies i una plantilla de seguiment.", link: ["book", "Mira què hi ha dins"] },
      { head: "Cinc criteris per decidir què et quedes", text: "I el bany és el millor lloc per començar a practicar-los.", book: "Exercicis, fitxes i plantilles per completar: és un llibre per fer, no només per llegir.", link: ["newsletter", "Subscriu-te al butlletí"] },
      { head: "Per on es comença a endreçar una casa?", text: "No és casualitat: els nivells d'aquest joc segueixen l'ordre de les sessions del llibre.", book: "El mètode de l'abella té tres fases i sessions de dues hores, organitzades per estança i tipus d'objecte.", link: ["buy", "Compra el llibre"] },
      { head: "Objectes amb creences", text: "«Me l'han regalat.» «Em va costar molts diners.» «I si un dia ho necessito?» Et sona?", book: "El llibre t'ajuda a entendre per què et costa tant acomiadar-te d'algunes coses.", link: ["author", "Coneix la Gemma Grau"] },
      { head: "Els objectes amb valor sentimental", text: "Es pot conservar el record sense guardar-ho tot? El llibre et proposa tres maneres de fer-ho.", book: "En paper, hi tens espai per fer els exercicis i omplir les plantilles, i il·lustracions per pintar.", link: ["buy", "Compra el llibre"] },
      { head: "I ara, a fer mel", text: "Després de l'ordre vénen els hàbits per mantenir-lo i la roda de la vida per aconseguir tot allò que et proposis.", book: "Tot això, amb molts exercicis i plantilles, a «Ser una abella».", link: ["buy", "Compra el llibre"], more: ["newsletter", "Subscriu-te al butlletí"] },
    ],
  },
  es: {
    level: (n) => "Nivel " + n,
    levelOf: (n) => `Nivel ${n} de ${LEVELS.length}`,
    levels: "Los niveles",
    levelBtn: (n, room, state) => `Nivel ${n}: ${room}${state ? ", " + state : ""}`,
    done: "ordenado",
    locked: "todavía cerrado",
    moves: (n) => (n === 1 ? "1 movimiento" : n + " movimientos"),
    undo: "Deshacer",
    restart: "Empezar de nuevo el nivel",
    sound: "Sonido",
    teach: [
      ["Junta tres cosas iguales en una celda.", "Cada cosa solo puede ir a una celda de al lado."],
      ["Las piezas ordenadas también se mueven: lleva una a la celda de al lado y lo que haya pasará a la suya."],
      ["Siempre hay una celda más que cosas distintas: úsala de paso."],
    ],
    taught: "¡Ordenado! Cada pieza ordenada ocupa toda la celda.",
    board: "Colmena por ordenar. Flechas: cambia de celda. Intro: coge o deja. Z: deshacer.",
    cell: (n) => "celda " + n,
    picked: (x) => "Cogido: " + x + ".",
    bigName: (x) => x + ", ordenado",
    dropped: (x, c) => `${x}, en la celda ${c}.`,
    far: "Solo a una celda de al lado.",
    full: "Esta celda está llena.",
    big: "Aquí ya hay una pieza ordenada.",
    bigTip: "Aquí ya hay una pieza ordenada, pero puedes moverla: llévala a la celda de al lado y lo que haya pasará a la suya.",
    folded: (x) => `¡Hecho! ${x}, en su sitio.`,
    won: (n) => `Nivel ordenado en ${n} movimientos.`,
    inMoves: (n) => (n === 1 ? "En 1 movimiento." : `En ${n} movimientos.`),
    from: "Del libro",
    next: "Siguiente nivel",
    again: "Otra vez",
    startOver: "Empezar de nuevo",
    startOverSub: "Con tableros nuevos",
    stuckTitle: "Por aquí no hay salida",
    stuck: "Deshaz el último movimiento o empieza de nuevo el nivel.",
    skip: "Toca para seguir",
    done7: ["¡Ropa ordenada!", "¡Zapatos y abrigos, en su sitio!", "¡Baño ordenado!", "¡Cocina ordenada!", "¡Papeles y libros, en su sitio!", "¡Recuerdos, en su sitio!", "¡Toda la colmena ordenada!"],
    cards: [
      { head: "El desorden tiene tres causas", text: "¿Las conoces? Cuando sabes de dónde viene el desorden, sabes por dónde empezar.", book: "Cada idea del libro viene con ejercicios para aplicarla en tu casa.", link: ["order", "Descubre el método"] },
      { head: "El orden se sostiene sobre cuatro pilares", text: "Si falla uno, el desorden vuelve. ¿Cuáles son tus puntos débiles?", book: "Para cada zona de la casa, el libro te da una lista de estrategias y una plantilla de seguimiento.", link: ["book", "Mira qué hay dentro"] },
      { head: "Cinco criterios para decidir qué te quedas", text: "Y el baño es el mejor sitio para empezar a practicarlos.", book: "Ejercicios, fichas y plantillas para completar: es un libro para hacer, no solo para leer.", link: ["newsletter", "Suscríbete al boletín"] },
      { head: "¿Por dónde se empieza a ordenar una casa?", text: "No es casualidad: los niveles de este juego siguen el orden de las sesiones del libro.", book: "El método de la abeja tiene tres fases y sesiones de dos horas, organizadas por estancia y tipo de objeto.", link: ["buy", "Compra el libro"] },
      { head: "Objetos con creencias", text: "«Me lo regalaron.» «Me costó mucho dinero.» «¿Y si algún día lo necesito?» ¿Te suena?", book: "El libro te ayuda a entender por qué te cuesta tanto despedirte de algunas cosas.", link: ["author", "Conoce a Gemma Grau"] },
      { head: "Los objetos con valor sentimental", text: "¿Se puede conservar el recuerdo sin guardarlo todo? El libro te propone tres maneras de hacerlo.", book: "En papel tienes espacio para hacer los ejercicios y rellenar las plantillas, e ilustraciones para colorear.", link: ["buy", "Compra el libro"] },
      { head: "Y ahora, a hacer miel", text: "Después del orden llegan los hábitos para mantenerlo y la rueda de la vida para conseguir todo lo que te propongas.", book: "Todo esto, con muchos ejercicios y plantillas, en «Ser una abeja».", link: ["buy", "Compra el libro"], more: ["newsletter", "Suscríbete al boletín"] },
    ],
  },
  en: {
    level: (n) => "Level " + n,
    levelOf: (n) => `Level ${n} of ${LEVELS.length}`,
    levels: "Levels",
    levelBtn: (n, room, state) => `Level ${n}: ${room}${state ? ", " + state : ""}`,
    done: "tidy",
    locked: "not open yet",
    moves: (n) => (n === 1 ? "1 move" : n + " moves"),
    undo: "Undo",
    restart: "Start the level again",
    sound: "Sound",
    teach: [
      ["Put three of a kind in one cell.", "Things only move to a cell next door."],
      ["Tidy pieces move too: take one to the cell next door and whatever is there moves into its cell."],
      ["There is always one cell more than kinds of thing: use it to get past."],
    ],
    taught: "Tidy! A tidy piece fills the whole cell.",
    board: "A hive to tidy. Arrow keys: change cell. Enter: pick up or put down. Z: undo.",
    cell: (n) => "cell " + n,
    picked: (x) => "Picked up: " + x + ".",
    bigName: (x) => x + ", tidy",
    dropped: (x, c) => `${x}, in cell ${c}.`,
    far: "Only to a cell next door.",
    full: "That cell is full.",
    big: "There's a tidy piece there already.",
    bigTip: "This cell is already tidy, but you can move its piece: take it next door and whatever is there moves into its cell.",
    folded: (x) => `Done! ${x}, in its place.`,
    won: (n) => `Level tidied in ${n} moves.`,
    inMoves: (n) => (n === 1 ? "In 1 move." : `In ${n} moves.`),
    from: "From the book",
    next: "Next level",
    again: "Play again",
    startOver: "Start again",
    startOverSub: "With new boards",
    stuckTitle: "No way out from here",
    stuck: "Undo the last move or start the level again.",
    skip: "Tap to go on",
    done7: ["Clothes sorted!", "Shoes and coats in their place!", "Bathroom sorted!", "Kitchen sorted!", "Papers and books in their place!", "Keepsakes in their place!", "The whole hive is tidy!"],
    cards: [
      { head: "Clutter has three causes", text: "Do you know them? Once you know where clutter comes from, you know where to start.", book: "Every idea in the book comes with exercises to put it into practice at home.", link: ["order", "Discover the method"] },
      { head: "Order stands on four pillars", text: "If one fails, the clutter comes back. Which are your weak spots?", book: "For every area of the home, the book gives you a list of strategies and a tracking template.", link: ["book", "See what's inside"] },
      { head: "Five criteria to decide what to keep", text: "And the bathroom is the best place to start practising them.", book: "Exercises, worksheets and templates to fill in: a book to do, not just to read.", link: ["newsletter", "Subscribe to the newsletter"] },
      { head: "Where do you start tidying a home?", text: "It's no accident: the levels of this game follow the order of the sessions in the book.", book: "The bee method has three phases and two-hour sessions, organised by room and type of object.", link: ["buy", "Buy the book"] },
      { head: "Things we keep because of a belief", text: "“It was a present.” “It cost a lot of money.” “What if I need it one day?” Sound familiar?", book: "The book helps you understand why some things are so hard to let go.", link: ["author", "Meet Gemma Grau"] },
      { head: "Things with sentimental value", text: "Can you keep the memory without keeping everything? The book suggests three ways to do it.", book: "The paperback has room for the exercises and templates, and illustrations to colour in.", link: ["buy", "Buy the book"] },
      { head: "And now, make honey", text: "After order come the habits that keep it, and the wheel of life to reach whatever you set out to do.", book: "All of it, with plenty of exercises and templates, in “Be a Bee”.", link: ["buy", "Buy the book"], more: ["newsletter", "Subscribe to the newsletter"] },
    ],
  },
};
const T = WORDS[LANG] || WORDS.ca;
const L = WORDS[LANG] ? LANG : "ca";
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/* ── 2. Links ─────────────────────────────────────────────── */

const href = (k, d) => mount.getAttribute(`data-${k}-href`) || d;
const LINKS = {
  order: href("order", "#ordre"),
  book: href("book", "#llibre"),
  newsletter: href("newsletter", "#butlleti"),
  author: href("author", "#autora"),
  buy: href("buy", "#compra"),
};
const outside = (url) => /^https?:/.test(url) && !url.startsWith(location.origin);
function linkHtml([key, text], cls) {
  const url = LINKS[key] || "#";
  const ext = outside(url) ? ' target="_blank" rel="noopener"' : "";
  return `<a class="${cls}" href="${url}"${ext} data-link="${key}">${text}</a>`;
}

/* ── 3. Memory ────────────────────────────────────────────── */

const STORE_KEY = "ser-una-abella/rusc/v2";
const memory = (() => {
  let m = {};
  try { m = JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (_) { m = {}; }
  const last = LEVELS.length - 1;
  const int = (v, lo, hi) => (Number.isInteger(v) ? Math.max(lo, Math.min(hi, v)) : lo);
  m.reached = int(m.reached, 0, last);
  m.level = Math.min(int(m.level, 0, last), m.reached);
  m.tidied = Array.isArray(m.tidied) ? LEVELS.map((_, i) => int(m.tidied[i], 0, 1e6)) : LEVELS.map(() => 0);
  m.sound = m.sound !== false;
  return m;
})();
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(memory)); } catch (_) { /* private mode */ }
}

// An address can open a level: joc/?nivell=3 (1 to 7) opens it and unlocks the ones
// before it. The catalogue links each level this way. The address then drops the
// number, so a reload stays on the level being played.
{
  const query = new URLSearchParams(location.search);
  const n = Number(query.get("nivell"));
  if (Number.isInteger(n) && n >= 1 && n <= LEVELS.length) {
    memory.reached = Math.max(memory.reached, n - 1);
    memory.level = n - 1;
    save();
    query.delete("nivell");
    const rest = query.toString();
    window.history.replaceState(window.history.state, "", location.pathname + (rest ? "?" + rest : "") + location.hash);   // `history` here is the undo list
  }
}

/* ── 4. Sound ─────────────────────────────────────────────────
   Synthesised on the spot, no audio files, and soft: a wooden tock
   to put things down, a marimba chord when three fold into one, and
   a slow climb up the scale while the flowers open. */

const Sound = (() => {
  let ac = null, out = null;
  function ctx() {
    if (!memory.sound) return null;
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ac = new AC();
      out = ac.createGain();
      out.gain.value = 0.18;
      out.connect(ac.destination);
    }
    if (ac.state === "suspended") ac.resume();
    return ac;
  }
  // A sound that fails must never stop the game.
  const safe = (fn) => function () { try { fn.apply(null, arguments); } catch (_) { /* silence */ } };
  const tone = safe((f, when, dur, type, vol, f2) => {
    const a = ctx(); if (!a) return;
    const t = a.currentTime + when;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.3, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out);
    o.start(t); o.stop(t + dur + 0.02);
  });
  const buzz = safe((when, dur, vol) => {
    const a = ctx(); if (!a) return;
    const t = a.currentTime + when;
    const o = a.createOscillator(), lfo = a.createOscillator(), lg = a.createGain();
    const f = a.createBiquadFilter(), g = a.createGain();
    o.type = "sawtooth"; o.frequency.value = 190;
    lfo.frequency.value = 30; lg.gain.value = 8;
    lfo.connect(lg); lg.connect(o.frequency);
    f.type = "lowpass"; f.frequency.value = 800; f.Q.value = 1.5;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.04, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f); f.connect(g); g.connect(out);
    o.start(t); lfo.start(t); o.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
  });
  // C major pentatonic from C5.
  const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760];
  const note = (i) => SCALE[Math.max(0, Math.min(SCALE.length - 1, i | 0))];
  return {
    pick() { tone(700, 0, 0.07, "sine", 0.14, 930); },
    drop() { tone(300, 0, 0.1, "triangle", 0.3, 190); tone(1200, 0, 0.025, "square", 0.025); },
    slide() { tone(220, 0, 0.16, "triangle", 0.26, 160); tone(330, 0.07, 0.12, "triangle", 0.12, 250); },
    nope() { tone(170, 0, 0.14, "triangle", 0.22, 120); },
    fold(k) {
      const base = Math.min(k, 3);
      [0, 2, 4].forEach((s, i) => tone(note(base + s), i * 0.07, 0.6, "triangle", 0.2));
      tone(note(base + 4) * 2, 0.22, 0.5, "sine", 0.05);
    },
    bow(i) { tone(note(i) / 2, 0, 0.35, "triangle", 0.14); },
    bloom(i) { tone(note(i), 0, 0.9, "sine", 0.1); tone(note(i) * 2, 0.02, 0.5, "sine", 0.025); },
    bee() { buzz(0, 1.6, 0.035); },
    unlock() { ctx(); },
  };
})();

/* ── 5. Geometry ──────────────────────────────────────────────
   Pointy-top hexagons in doubled coordinates, as in the engine.
   A cell has three slots in a triangle. */

const SQ3 = Math.sqrt(3);
const DIRS = [[2, 0], [1, 1], [-1, 1], [-2, 0], [-1, -1], [1, -1]];
const SLOT = [[0, -0.37], [-0.385, 0.25], [0.385, 0.25]];
const ITEM = 0.62;   // a small thing, as a share of the cell's radius
const BIG = 1.0;     // a tidy piece

let W = 0, H = 0, DPR = 1;
let R = 40;                    // cell radius, css px
let centers = [];              // cell centres
let origin = { x: 0, y: 0 };   // where (0, 0) of the doubled coordinates falls
let boardTop = 56, boardBottom = 56;

const at = (x, y) => ({ x: origin.x + x * (SQ3 / 2) * R, y: origin.y + y * 1.5 * R });

function layoutBoard() {
  const shape = level.at;
  const xs = shape.map((p) => p[0]), ys = shape.map((p) => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const spanX = (maxX - minX) * (SQ3 / 2) + SQ3;   // in units of R
  const spanY = (maxY - minY) * 1.5 + 2;
  // Leave room for the line that teaches, on the levels that have one.
  const reserve = T.teach[index] ? Math.max(30, hintEl.offsetHeight + 8) : 0;
  const availW = W - 14, availH = H - boardTop - boardBottom - reserve - 6;
  R = Math.max(22, Math.min(78, availW / spanX, availH / spanY));
  const bw = spanX * R, bh = spanY * R;
  const left = (W - bw) / 2 + (SQ3 / 2) * R, top = boardTop + 3 + (availH - bh) / 2 + R;
  origin = { x: left - minX * (SQ3 / 2) * R, y: top - minY * 1.5 * R };
  centers = shape.map(([x, y]) => at(x, y));
  sprites.clear();
  bgDirty = true;
}

function slotPos(cell, slot) {
  const c = centers[cell];
  if (slot < 0) return { x: c.x, y: c.y };
  return { x: c.x + SLOT[slot][0] * R, y: c.y + SLOT[slot][1] * R };
}

function insideHex(px, py, cx, cy, r) {
  const dx = Math.abs(px - cx), dy = Math.abs(py - cy);
  return dx <= (SQ3 / 2) * r && dy <= r - dx / SQ3;
}

function cellAt(x, y) {
  for (let i = 0; i < centers.length; i++) if (insideHex(x, y, centers[i].x, centers[i].y, R * 0.99)) return i;
  return -1;
}

// What a pointer at (x, y) in this cell would pick up: the tidy piece
// (-1), the nearest small thing's slot, or null.
function pickAt(cell, x, y) {
  const c = game.cells[cell];
  if (c.big) return -1;
  let best = null, bestD = Infinity;
  c.slots.forEach((s, i) => {
    if (!s) return;
    const p = slotPos(cell, i);
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < bestD) { bestD = d; best = i; }
  });
  return bestD <= R * 0.62 ? best : null;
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

const beeImg = new Image();
beeImg.decoding = "async";
beeImg.onload = () => kick();
beeImg.src = mount.getAttribute("data-bee") || "assets/img/abella-groga.webp";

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

// The cells of the comb you can see, in doubled coordinates.
function combCells() {
  const out = [];
  const y0 = Math.floor((-origin.y - R) / (1.5 * R)) - 1, y1 = Math.ceil((H - origin.y + R) / (1.5 * R)) + 1;
  const x0 = Math.floor((-origin.x - R) / ((SQ3 / 2) * R)) - 2, x1 = Math.ceil((W - origin.x + R) / ((SQ3 / 2) * R)) + 2;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (((x + y) % 2 + 2) % 2 === 0) out.push([x, y]);
  return out;
}

function drawBackground() {
  bg.width = Math.round(W * DPR); bg.height = Math.round(H * DPR);
  const b = bg.getContext("2d");
  b.setTransform(DPR, 0, 0, DPR, 0, 0);
  const grad = b.createRadialGradient(W / 2, H * 0.45, R, W / 2, H * 0.45, Math.max(W, H) * 0.75);
  grad.addColorStop(0, "#2A2113"); grad.addColorStop(1, "#130F09");
  b.fillStyle = grad;
  b.fillRect(0, 0, W, H);

  // The comb all around, lined up with the cells you play in.
  b.lineWidth = Math.max(1, R * 0.04);
  b.strokeStyle = "rgba(242, 190, 76, 0.13)";
  for (const [x, y] of combCells()) {
    const p = at(x, y);
    hexPath(b, p.x, p.y, R * 0.93, R * 0.14);
    b.stroke();
  }

  // The cells you play in: wax with a honey rim.
  centers.forEach((c) => {
    hexPath(b, c.x, c.y + R * 0.06, R * 0.97, R * 0.15);
    b.fillStyle = "rgba(0, 0, 0, 0.45)";
    b.fill();
    hexPath(b, c.x, c.y, R * 0.97, R * 0.15);
    b.fillStyle = "#E2A12C";
    b.fill();
    hexPath(b, c.x, c.y, R * 0.88, R * 0.13);
    const wax = b.createLinearGradient(c.x, c.y - R, c.x, c.y + R);
    wax.addColorStop(0, "#FFF8E4"); wax.addColorStop(1, "#F5DFA6");
    b.fillStyle = wax;
    b.fill();
  });
  bgDirty = false;
}

/* The drawings, made once per size into little canvases. */
const sprites = new Map();
function sprite(kind, px) {
  const key = kind + ":" + Math.round(px * DPR);
  let c = sprites.get(key);
  if (!c) {
    const size = Math.ceil(px * DPR * 1.12) + 2;
    c = document.createElement("canvas");
    c.width = c.height = size;
    O.draw(c.getContext("2d"), roomIndex, kind, size / 2, size / 2, px * DPR);
    sprites.set(key, c);
  }
  return c;
}
function drawThing(kind, x, y, size, alpha) {
  if (alpha <= 0.01 || size <= 0.5) return;
  const base = ITEM * R;
  const sp = sprite(kind, base);
  const k = size / base;
  const w = (sp.width / DPR) * k;
  g.globalAlpha = Math.min(1, alpha);
  g.drawImage(sp, x - w / 2, y - w / 2, w, w);
  g.globalAlpha = 1;
}
// A tidy piece: the same thing three times, in a neat pile.
function drawPile(kind, x, y, size, alpha) {
  const sp = sprite(kind, BIG * R * 0.74);
  const k = size / (BIG * R * 0.74);
  const w = (sp.width / DPR) * k;
  const step = R * 0.1 * k;
  g.globalAlpha = Math.min(1, alpha);
  for (let i = 2; i >= 0; i--) g.drawImage(sp, x - w / 2 + step * (i - 1), y - w / 2 - step * (i - 1), w, w);
  g.globalAlpha = 1;
}

function drawShadow(x, y, size, alpha) {
  g.globalAlpha = alpha;
  g.fillStyle = "rgba(90, 52, 0, 0.22)";
  g.beginPath();
  g.ellipse(x, y + size * 0.44, size * 0.34, size * 0.085, 0, 0, Math.PI * 2);
  g.fill();
  g.globalAlpha = 1;
}

/* Flowers: six petals in a colour of the room, a honey heart. */
const flowerSprites = new Map();
function flowerSprite(colour, px) {
  const key = colour + ":" + Math.round(px * DPR);
  let c = flowerSprites.get(key);
  if (!c) {
    const r = px * DPR / 2, size = Math.ceil(r * 2.3);
    c = document.createElement("canvas");
    c.width = c.height = size;
    const x = c.getContext("2d"), t = O.tones(colour);
    x.translate(size / 2, size / 2);
    x.lineWidth = Math.max(1, r * 0.08);
    x.strokeStyle = O.INK;
    x.lineJoin = "round";
    for (let i = 0; i < 6; i++) {
      x.save();
      x.rotate((i * Math.PI) / 3);
      x.beginPath();
      x.ellipse(0, -r * 0.55, r * 0.3, r * 0.44, 0, 0, Math.PI * 2);
      x.fillStyle = t.c;
      x.fill();
      x.stroke();
      x.beginPath();
      x.moveTo(0, -r * 0.3); x.lineTo(0, -r * 0.72);
      x.strokeStyle = t.l; x.lineWidth = Math.max(1, r * 0.06);
      x.stroke();
      x.strokeStyle = O.INK; x.lineWidth = Math.max(1, r * 0.08);
      x.restore();
    }
    x.beginPath();
    x.arc(0, 0, r * 0.27, 0, Math.PI * 2);
    x.fillStyle = "#F2B94B";
    x.fill();
    x.stroke();
    x.fillStyle = O.INK;
    for (let i = 0; i < 5; i++) {
      const a = i * 1.3;
      x.beginPath();
      x.arc(Math.cos(a) * r * 0.12, Math.sin(a) * r * 0.12, Math.max(0.8, r * 0.03), 0, Math.PI * 2);
      x.fill();
    }
    flowerSprites.set(key, c);
  }
  return c;
}

/* Views: where each thing is drawn now, easing towards where the
   rules say it is. Things that fold become ghosts that gather. */

const views = new Map();
let ghosts = [], sparks = [], fills = new Map(), flashes = [];
let hintAnim = null;

function view(item, big) {
  let v = views.get(item.uid);
  if (!v) {
    v = { x: 0, y: 0, s: 0, a: 0, tx: 0, ty: 0, ts: 1, ta: 1, lift: 0, delay: 0, kind: item.kind, big: !!big, fresh: true, bow: 0 };
    views.set(item.uid, v);
  }
  return v;
}

function syncViews(instant) {
  const live = new Set();
  game.cells.forEach((cell, ci) => {
    if (cell.big) {
      const it = cell.big;
      live.add(it.uid);
      const v = view(it, true), p = slotPos(ci, -1);
      Object.assign(v, { tx: p.x, ty: p.y, ts: 1, ta: 1, cell: ci, slot: -1 });
      if (v.fresh) { v.x = p.x; v.y = p.y; v.s = instant ? 1 : 0.35; v.a = instant ? 1 : 0; v.fresh = false; }
      if (!fills.has(ci)) fills.set(ci, { kind: it.kind, t0: instant ? -1e9 : performance.now() + (v.delay || 0) * 1000 });
      else fills.get(ci).kind = it.kind;
    } else fills.delete(ci);
    cell.slots.forEach((it, si) => {
      if (!it) return;
      live.add(it.uid);
      const v = view(it, false), p = slotPos(ci, si);
      Object.assign(v, { tx: p.x, ty: p.y, ts: 1, ta: 1, cell: ci, slot: si });
      if (v.fresh) { v.x = p.x; v.y = p.y - (instant ? 0 : R * 0.25); v.s = instant ? 1 : 0.5; v.a = instant ? 1 : 0; v.fresh = false; }
    });
  });
  for (const uid of [...views.keys()]) if (!live.has(uid)) views.delete(uid);
  if (instant) views.forEach((v) => { v.x = v.tx; v.y = v.ty; v.s = v.ts; v.a = v.ta; });
}

let last = 0, running = false, visible = true;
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

function update(dt, now) {
  let busy = false;
  const k = 1 - Math.exp(-dt * (REDUCED ? 40 : 13));
  views.forEach((v) => {
    if (drag && drag.moved && v === drag.view) return;
    if (v.delay > 0) { v.delay -= dt; busy = true; return; }
    v.x += (v.tx - v.x) * k; v.y += (v.ty - v.y) * k;
    v.s += (v.ts - v.s) * k; v.a += (v.ta - v.a) * k;
    if (v.lift > 0.001) { v.lift *= Math.exp(-dt * 7); busy = true; } else v.lift = 0;
    if (Math.abs(v.tx - v.x) + Math.abs(v.ty - v.y) > 0.3 || Math.abs(v.ts - v.s) + Math.abs(v.ta - v.a) > 0.004) busy = true;
  });
  ghosts = ghosts.filter((gh) => now - gh.t0 < 460);
  sparks.forEach((p) => { p.r += p.vr * dt; p.life -= dt; });
  sparks = sparks.filter((p) => p.life > 0);
  flashes = flashes.filter((f) => now - f.t0 < f.dur);
  if (ghosts.length || sparks.length || flashes.length) busy = true;
  fills.forEach((f) => { if (now - f.t0 < 500) busy = true; });
  if (drag || selected || hintAnim || (tidy && now < tidy.until)) busy = true;
  return busy;
}

function render(now) {
  if (bgDirty) drawBackground();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, canvas.width, canvas.height);
  g.drawImage(bg, 0, 0);
  g.setTransform(DPR, 0, 0, DPR, 0, 0);

  // Cells with a tidy piece fill with its colour.
  fills.forEach((f, ci) => {
    const c = centers[ci];
    if (!c) return;
    const t = Math.max(0, Math.min(1, (now - f.t0) / 450));
    if (t <= 0) return;
    const tones = O.tones(O.ROOMS[roomIndex].colours[f.kind]);
    hexPath(g, c.x, c.y, R * 0.88 * (0.7 + 0.3 * t), R * 0.13);
    g.globalAlpha = t;
    g.fillStyle = tones.l;
    g.fill();
    g.globalAlpha = 1;
  });

  // Flowers around the hive, once it is tidy, behind everything else.
  if (tidy) drawFlowers(now);

  // Targets while you hold something.
  const holding = drag && drag.moved ? { cell: drag.from, slot: drag.slot } : selected;
  if (holding) {
    // A white rim and a little honey inside: the cells it can go to.
    const pulse = 0.7 + 0.3 * Math.sin(now / 220);
    centers.forEach((c, i) => {
      if (i === holding.cell || !E.canMove(game, holding.cell, holding.slot, i)) return;
      const over = drag && drag.over === i;
      hexPath(g, c.x, c.y, R * 0.88, R * 0.13);
      g.fillStyle = `rgba(242, 189, 78, ${over ? 0.5 : 0.22})`;
      g.fill();
      hexPath(g, c.x, c.y, R * 0.925, R * 0.14);
      g.lineWidth = R * (over ? 0.11 : 0.085);
      g.strokeStyle = over ? "#FFFBF2" : `rgba(255, 251, 242, ${pulse})`;
      g.stroke();
    });
  }

  // A cell that said no.
  flashes.forEach((f) => {
    const c = centers[f.cell];
    if (!c) return;
    const t = (now - f.t0) / f.dur;
    hexPath(g, c.x, c.y, R * 0.92, R * 0.14);
    g.lineWidth = R * 0.08;
    g.strokeStyle = `rgba(214, 72, 48, ${0.9 * (1 - t)})`;
    g.stroke();
  });

  // Tidy pieces, then small things.
  const sel = selected ? (selected.slot < 0 ? game.cells[selected.cell].big : game.cells[selected.cell].slots[selected.slot]) : null;
  const dragged = drag && drag.moved ? drag.view : null;
  views.forEach((v) => {
    if (!v.big || v === dragged) return;
    const isSel = sel && views.get(sel.uid) === v;
    let s = v.s, y = v.y;
    if (v.bow) { const b = Math.sin(Math.PI * v.bow); s *= 1 - 0.1 * b; y += R * 0.07 * b; }
    if (isSel) { y -= R * (0.06 + 0.03 * Math.sin(now / 160)); s *= 1.06; }
    drawPile(v.kind, v.x, y, BIG * R * 0.74 * s, v.a);
  });
  views.forEach((v) => {
    if (v.big || v === dragged) return;
    let y = v.y - v.lift * R * 0.4, s = v.s * (1 + v.lift * 0.15);
    const isSel = sel && views.get(sel.uid) === v;
    if (isSel) {
      y -= R * (0.11 + 0.035 * Math.sin(now / 160)); s *= 1.14;
      g.beginPath();
      g.arc(v.x, v.y, ITEM * R * 0.6, 0, Math.PI * 2);
      g.fillStyle = "rgba(255, 255, 255, 0.7)";
      g.fill();
    }
    drawShadow(v.x, v.y, ITEM * R * v.s, v.a * (isSel ? 0.5 : 1));
    drawThing(v.kind, v.x, y, ITEM * R * s, v.a);
  });

  // Three of a kind, gathering into one.
  ghosts.forEach((gh) => {
    const t = Math.max(0, (now - gh.t0) / 460);
    const c = centers[gh.cell];
    const e = 1 - Math.pow(1 - Math.min(1, t / 0.6), 3);
    const x = gh.x + (c.x - gh.x) * e, y = gh.y + (c.y - gh.y) * e;
    drawThing(gh.kind, x, y, ITEM * R * (1 + 0.15 * e), t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4);
  });

  // A soft ring of little hexagons where a piece folded.
  sparks.forEach((p) => {
    const c = p.cx, d = p.r;
    g.globalAlpha = Math.max(0, Math.min(1, p.life * 2.2));
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + p.turn;
      hexPath(g, c.x + Math.cos(a) * d, c.y + Math.sin(a) * d, R * 0.07, R * 0.02);
      g.fillStyle = p.colour;
      g.fill();
    }
    g.globalAlpha = 1;
  });

  // Keyboard focus.
  if (keyboardMode && document.activeElement === canvas && centers[focusCell]) {
    const c = centers[focusCell];
    hexPath(g, c.x, c.y, R * 1.0, R * 0.15);
    g.lineWidth = 5; g.strokeStyle = "#130F09"; g.stroke();
    hexPath(g, c.x, c.y, R * 1.0, R * 0.15);
    g.lineWidth = 2.5; g.strokeStyle = "#FFFFFF"; g.stroke();
  }

  // The thing in your hand.
  if (dragged) {
    if (dragged.big) drawPile(dragged.kind, drag.x, drag.y, BIG * R * 0.74 * 1.08, 1);
    else { drawShadow(drag.x, drag.y + R * 0.3, ITEM * R * 1.15, 0.5); drawThing(dragged.kind, drag.x, drag.y, ITEM * R * 1.22, 1); }
  }

  if (hintAnim) drawHint(now);
  if (tidy) drawBee(now);
}

function drawHint(now) {
  const h = hintAnim;
  const from = slotPos(h.from, h.slot), to = centers[h.to];
  const cycle = 2000, t = ((now - h.t0) % cycle) / cycle;
  if (t > 0.84) return;
  const p = Math.min(1, Math.max(0, (t - 0.12) / 0.55)), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  const x = from.x + (to.x - from.x) * e, y = from.y + (to.y - from.y) * e - Math.sin(Math.PI * e) * R * 0.3;
  const cell = game.cells[h.from];
  const it = h.slot < 0 ? cell.big : cell.slots[h.slot];
  if (it && p > 0) {
    if (h.slot < 0) drawPile(it.kind, x, y, BIG * R * 0.74, 0.5);
    else drawThing(it.kind, x, y, ITEM * R * 1.05, 0.55);
  }
  const fade = t < 0.08 ? t / 0.08 : t > 0.76 ? (0.84 - t) / 0.08 : 1;
  g.save();
  g.globalAlpha = Math.max(0, fade);
  g.beginPath();
  g.arc(x + R * 0.12, y + R * 0.22, R * 0.19, 0, Math.PI * 2);
  g.fillStyle = "rgba(255, 255, 255, 0.95)";
  g.shadowColor = "rgba(0, 0, 0, 0.4)"; g.shadowBlur = 10; g.shadowOffsetY = 3;
  g.fill();
  g.restore();
}

/* ── 7. Play ──────────────────────────────────────────────── */

let index = memory.level;   // which level
let level = null;           // its data
let board = null;           // which of its boards
let roomIndex = 0;          // its room, in RuscObjects.ROOMS
let game = null;            // the state
let history = [];           // for undo
let drag = null, selected = null;
let focusCell = 0, keyboardMode = false;
let finished = false, lastAction = 0;
let hintTimer = 0, outlookTimer = 0, teachStep = 0;
let tidy = null;            // the flowers and the bee, once a level is tidy

const roomOf = (i) => O.ROOMS.findIndex((r) => r.key === LEVELS[i].room);
const thingName = (kind) => O.ROOMS[roomIndex].things[kind].name[L];
const roomName = (i, short) => O.ROOMS[roomOf(i)][short ? "short" : "name"][L];

// For the page around the game (optional): what happens, as events on the
// mount that bubble up — rusc:ready, rusc:level, rusc:win.
function emit(name, detail) {
  try { mount.dispatchEvent(new CustomEvent("rusc:" + name, { bubbles: true, detail })); } catch (_) { /* old browser */ }
}

function load(i, opts) {
  index = i;
  level = LEVELS[i];
  board = level.boards[memory.tidied[i] % level.boards.length];
  roomIndex = roomOf(i);
  game = E.newGame({ shape: level.at, cells: board.cells });
  history = [];
  drag = null; selected = null; finished = false; tidy = null;
  hintAnim = null;
  views.clear(); ghosts = []; sparks = []; flashes = []; fills = new Map();
  clearTimeout(outlookTimer);
  memory.level = i;
  memory.reached = Math.max(memory.reached, i);
  save();
  teachStep = 0;
  teach();
  layoutBoard();
  syncViews(!(opts && opts.animate));
  if (opts && opts.animate && !REDUCED) {
    // Things arrive cell by cell.
    views.forEach((v) => { v.delay = 0.05 * v.cell + 0.02 * Math.max(0, v.slot); v.y -= R * 0.3; });
  }
  focusCell = Math.min(focusCell, centers.length - 1);
  hideCard();
  scheduleHint();
  updateHud();
  kick();
  emit("level", { level: i, room: level.room });
}

let tipBack = null;   // what the hint line said before a tip took it over

function teach() {
  tipBack = null;
  const lines = T.teach[index];
  hintEl.textContent = lines ? lines.join(" ") : "";
  hintEl.hidden = !lines;
}

// A tip in the hint line, for a while: the next move that works puts back what it said.
function tip(text) {
  if (!tipBack) tipBack = { text: hintEl.textContent, hidden: hintEl.hidden };
  hintEl.textContent = text;
  hintEl.hidden = false;
}
function untip() {
  if (!tipBack) return;
  hintEl.textContent = tipBack.text;
  hintEl.hidden = tipBack.hidden;
  tipBack = null;
}

// A small thing can't go into a tidy cell, but the tidy piece can come over to the
// thing's cell, and the things there go into the tidy piece's cell. When someone
// bumps into a tidy cell, say so and show that move, until they touch the board again.
function showWayThrough(from, to) {
  tip(T.bigTip);
  clearTimeout(hintTimer);
  hintAnim = { from: to, slot: -1, to: from, t0: performance.now() };
  kick();
}

function scheduleHint() {
  clearTimeout(hintTimer);
  hintAnim = null;
  if (finished) return;
  const wait = index === 0 ? (game.moves ? 9000 : 4500) : index < 3 ? 16000 : 26000;
  hintTimer = setTimeout(() => {
    if (finished || drag || selected || !game) return;
    const h = E.hint(game, 60000);
    if (h) { hintAnim = { from: h[0], slot: h[1], to: h[2], t0: performance.now() }; kick(); }
  }, wait);
}

function touched() {
  lastAction = performance.now();
  hintAnim = null;
  scheduleHint();
  Sound.unlock();
}

function nameOf(cell, slot) {
  const c = game.cells[cell];
  const it = slot < 0 ? c.big : c.slots[slot];
  if (!it) return "";
  return slot < 0 ? T.bigName(thingName(it.kind)) : thingName(it.kind);
}

// from and slot: what was being moved (slot -1 for a big piece), when known.
function refuse(reason, to, from, slot) {
  if (!reason || reason === "same" || reason === "nothing") return;
  Sound.nope();
  const wayThrough = reason === "big" && from >= 0 && slot >= 0;
  say(wayThrough ? T.bigTip : T[reason] || "");
  if (to >= 0) flashes.push({ cell: to, t0: performance.now(), dur: 520 });
  if (wayThrough) showWayThrough(from, to);
  else if (index < 2 && reason === "far") tip(T.far);
  kick();
}

function tryMove(from, slot, to, toSlot, how) {
  if (finished) return false;
  const reason = E.why(game, from, slot, to);
  if (reason) { refuse(reason, to, from, slot); return false; }
  untip();
  history.push(E.clone(game));
  const name = nameOf(from, slot);
  const it = slot < 0 ? game.cells[from].big : game.cells[from].slots[slot];
  const v = views.get(it.uid);
  const events = E.move(game, from, slot, to, toSlot);
  if (v && how === "drag" && drag) { v.x = drag.x; v.y = drag.y; v.s = slot < 0 ? 1.08 : 1.2; }
  if (v && how === "tap") v.lift = 1;
  play(events);
  if (slot < 0) Sound.slide(); else Sound.drop();
  say(T.dropped(cap(name), to + 1));
  updateHud();
  return true;
}

function play(events) {
  const now = performance.now();
  for (const ev of events) {
    if (ev.type === "fuse") {
      // The three gather in the middle, then the tidy piece appears.
      ev.items.forEach((it, si) => {
        const v = views.get(it.uid);
        const p = slotPos(ev.cell, si);
        ghosts.push({ kind: it.kind, x: v ? v.x : p.x, y: v ? v.y : p.y, cell: ev.cell, t0: now + 60 });
        views.delete(it.uid);
      });
      const bv = view(ev.big, true);
      bv.delay = REDUCED ? 0 : 0.3;
      syncViews();
      const c = centers[ev.cell];
      sparks.push({ cx: c, r: R * 0.35, vr: R * 1.4, life: 0.75, turn: Math.PI / 6, colour: O.ROOMS[roomIndex].colours[ev.kind] });
      setTimeout(() => Sound.fold(E.codesOf(game).filter((x) => E.isBigCode(x)).length), 260);
      say(T.folded(cap(thingName(ev.kind))));
      if (index === 0 && teachStep === 0) { teachStep = 1; hintEl.textContent = T.taught; hintEl.hidden = false; }
      if (!events.some((e) => e.type === "win")) checkOutlook();
    } else if (ev.type === "win") {
      win();
    }
  }
  if (!events.some((e) => e.type === "fuse")) syncViews();
  if (index === 0 && teachStep === 1 && !events.some((e) => e.type === "fuse")) { teachStep = 2; hintEl.hidden = true; }
  kick();
}

// Only folding can close the way out (every other move can be undone by
// moving back), so after a fold ask the solver, a little later.
function checkOutlook() {
  clearTimeout(outlookTimer);
  outlookTimer = setTimeout(() => {
    if (finished) return;
    if (E.outlook(game, 80000) === "no") showStuck();
  }, 700);
}

function undo() {
  if (!history.length || finished) return;
  game = history.pop();
  selected = null; drag = null;
  ghosts = [];
  hideCard();
  syncViews();
  touched();
  updateHud();
  kick();
}

function restart() {
  hideCard();
  load(index, { animate: true });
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
  if (c >= 0 && (pickAt(c, p.x, p.y) !== null || selected)) e.preventDefault();
}, { passive: false });

canvas.addEventListener("pointerdown", (e) => {
  if (e.button > 0) return;
  if (tidy) { skipTidy(); return; }
  if (finished) return;
  keyboardMode = false;
  const p = point(e);
  const c = cellAt(p.x, p.y);
  touched();
  if (c < 0) { selected = null; kick(); return; }
  const s = pickAt(c, p.x, p.y);
  if (s === null) {
    // An empty spot: put down what you hold, if you hold something.
    if (selected) { const from = selected; selected = null; tryMove(from.cell, from.slot, c, nearestFree(c, p.x, p.y), "tap"); }
    kick();
    return;
  }
  const it = s < 0 ? game.cells[c].big : game.cells[c].slots[s];
  drag = { from: c, slot: s, uid: it.uid, view: views.get(it.uid), sx: p.x, sy: p.y, x: p.x, y: p.y, moved: false, over: -1, pid: e.pointerId, touch: e.pointerType === "touch" };
  try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* fine */ }
  kick();
});

canvas.addEventListener("pointermove", (e) => {
  if (!drag || e.pointerId !== drag.pid) {
    if (!drag && e.pointerType === "mouse" && !finished) {
      const p = point(e), c = cellAt(p.x, p.y);
      canvas.style.cursor = c >= 0 && pickAt(c, p.x, p.y) !== null ? "grab" : selected && c >= 0 ? "pointer" : "default";
    }
    return;
  }
  const p = point(e);
  if (!drag.moved && Math.hypot(p.x - drag.sx, p.y - drag.sy) > 6) {
    drag.moved = true;
    selected = null;
    Sound.pick();
    say(T.picked(nameOf(drag.from, drag.slot)));
    canvas.style.cursor = "grabbing";
  }
  if (drag.moved) {
    drag.x = p.x;
    drag.y = p.y - (drag.touch ? R * 0.5 : 0);
    drag.over = cellAt(p.x, p.y);
  }
  kick();
});

function endDrag(e, cancelled) {
  if (!drag || (e && e.pointerId !== drag.pid)) return;
  const d = drag;
  drag = null;
  canvas.style.cursor = "default";
  if (!d.moved) {
    if (cancelled) return;
    // A tap on a thing: put down what you hold here if you can, else hold this.
    let through = -1;
    if (selected && selected.cell !== d.from) {
      const from = selected;
      const reason = E.why(game, from.cell, from.slot, d.from);
      if (!reason) { selected = null; tryMove(from.cell, from.slot, d.from, nearestFree(d.from, d.sx, d.sy), "tap"); kick(); return; }
      if (reason === "full" && from.slot >= 0 && E.touching(game, from.cell, d.from)) { refuse(reason, d.from, from.cell, from.slot); kick(); return; }
      // Holding a thing and touching the tidy cell next door: its piece gets picked up
      // instead, and the tip shows where it can go.
      if (reason === "big" && from.slot >= 0 && E.touching(game, from.cell, d.from)) through = from.cell;
    }
    if (selected && selected.cell === d.from && selected.slot === d.slot) selected = null;
    else {
      selected = { cell: d.from, slot: d.slot };
      Sound.pick();
      say(T.picked(nameOf(d.from, d.slot)) + (through >= 0 ? " " + T.bigTip : ""));
    }
    if (through >= 0) showWayThrough(through, d.from);
    kick();
    return;
  }
  const to = cancelled ? -1 : d.over;
  if (to >= 0 && to !== d.from && E.canMove(game, d.from, d.slot, to)) {
    drag = d; // let tryMove start the view where the finger let go
    const p = e ? point(e) : { x: d.x, y: d.y };
    tryMove(d.from, d.slot, to, nearestFree(to, p.x, p.y), "drag");
    drag = null;
  } else {
    if (to >= 0 && to !== d.from) refuse(E.why(game, d.from, d.slot, to), to, d.from, d.slot);
    if (d.view) { d.view.x = d.x; d.view.y = d.y; }
  }
  kick();
}
canvas.addEventListener("pointerup", (e) => endDrag(e, false));
canvas.addEventListener("pointercancel", (e) => endDrag(e, true));
canvas.addEventListener("lostpointercapture", (e) => { if (drag && e.pointerId === drag.pid && drag.moved) endDrag(e, false); });

canvas.addEventListener("keydown", (e) => {
  if (tidy && (e.key === "Enter" || e.key === " " || e.key === "Escape")) { e.preventDefault(); skipTidy(); return; }
  if (finished) return;
  const key = e.key;
  const dirs = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  if (dirs[key]) {
    e.preventDefault();
    keyboardMode = true;
    focusCell = neighbour(focusCell, dirs[key]);
    say(describeCell(focusCell));
    kick();
    return;
  }
  if (key === "Enter" || key === " ") {
    e.preventDefault();
    keyboardMode = true;
    touched();
    const cell = game.cells[focusCell];
    if (selected && selected.cell !== focusCell) {
      const from = selected;
      if (E.canMove(game, from.cell, from.slot, focusCell)) { selected = null; tryMove(from.cell, from.slot, focusCell, null, "tap"); }
      else refuse(E.why(game, from.cell, from.slot, focusCell), focusCell, from.cell, from.slot);
    } else {
      const choices = cell.big ? [-1] : cell.slots.map((t, i) => (t ? i : null)).filter((i) => i !== null);
      const here = selected && selected.cell === focusCell ? choices.indexOf(selected.slot) : -1;
      if (!choices.length || here === choices.length - 1) selected = null;
      else {
        const slot = choices[here + 1];
        selected = { cell: focusCell, slot };
        Sound.pick();
        say(T.picked(nameOf(focusCell, slot)));
      }
    }
    kick();
    return;
  }
  if (key === "Escape") { selected = null; kick(); return; }
  if (key === "z" || key === "Z" || key === "Backspace") { e.preventDefault(); undo(); return; }
  if (key === "r" || key === "R") restart();
});
canvas.addEventListener("focus", () => kick());
canvas.addEventListener("blur", () => kick());

function describeCell(i) {
  const c = game.cells[i];
  const what = c.big ? T.bigName(thingName(c.big.kind)) : c.slots.filter(Boolean).map((s) => thingName(s.kind)).join(", ");
  return cap(T.cell(i + 1)) + (what ? ": " + what : "") + ".";
}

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

/* ── 8. Tidy: bows, flowers and the bee ───────────────────────
   Slow and in order. The tidy pieces bow one after the other, left
   to right; then flowers in the room's colours open around the hive,
   ring after ring; they sway together while the bee visits the first
   ring, leaving a dotted trail like the bees in the book. Then the
   card. A tap skips to the card. */

function win() {
  finished = true;
  selected = null;
  clearTimeout(hintTimer); clearTimeout(outlookTimer);
  hintAnim = null;
  hintEl.hidden = true;
  const moves = game.moves;
  memory.tidied[index] += 1;
  memory.reached = Math.min(LEVELS.length - 1, Math.max(memory.reached, index + 1));
  save();
  emit("win", { level: index, room: level.room, moves, last: index === LEVELS.length - 1 });
  say(T.won(moves));
  startTidy(moves);
}

function startTidy(moves) {
  tidy = { t0: performance.now() + (REDUCED ? 0 : 520), moves, shown: false };   // after the last fold settles
  placeTidy(tidy);
  if (!REDUCED) {
    const td = tidy, wait = (t) => Math.max(0, t - performance.now());
    td.pieces.forEach((_, i) => setTimeout(() => tidy === td && Sound.bow(i), wait(td.t0 + i * td.bowStep)));
    [...new Set(td.flowers.map((f) => f.r))].forEach((r, i) => setTimeout(() => tidy === td && Sound.bloom(i + 2), wait(td.bloomStart + r * td.ringStep)));
    setTimeout(() => tidy === td && Sound.bee(), wait(td.beeStart));
  }
  kick();
}

// Where everything goes, and when, for the board as it is laid out now.
function placeTidy(td) {
  const palette = O.ROOMS[roomIndex].colours;
  // The bows, left to right.
  td.pieces = [...views.values()].filter((v) => v.big).sort((a, b) => a.tx - b.tx || a.ty - b.ty);
  td.bowStep = 170; td.bowDur = 520;
  td.bloomStart = td.t0 + (REDUCED ? 0 : td.pieces.length * td.bowStep + td.bowDur);
  // The flowers: the comb cells around the hive you can see, ring after ring.
  const ring = new Map();
  const seen = new Set(level.at.map(([x, y]) => x + "," + y));
  let frontier = level.at;
  for (let r = 1; r <= 4; r++) {
    const next = [];
    for (const [x, y] of frontier) for (const [dx, dy] of DIRS) {
      const k = x + dx + "," + (y + dy);
      if (seen.has(k)) continue;
      seen.add(k);
      next.push([x + dx, y + dy]);
      ring.set(k, r);
    }
    frontier = next;
  }
  // The empty cell of the hive blooms too, first.
  game.cells.forEach((c, i) => { if (E.isEmpty(c)) ring.set(level.at[i].join(","), 0); });
  const cx = centers.reduce((n, c) => n + c.x, 0) / centers.length, cy = centers.reduce((n, c) => n + c.y, 0) / centers.length;
  const margin = R * 0.62;
  td.flowers = [];
  ring.forEach((r, k) => {
    const [x, y] = k.split(",").map(Number);
    const p = at(x, y);
    if (p.x < margin || p.x > W - margin || p.y < boardTop + R * 0.15 || p.y > H - boardBottom - R * 0.15) return;
    const turn = (Math.atan2(p.y - cy, p.x - cx) + Math.PI * 2.5) % (Math.PI * 2);   // 0 at the top, clockwise
    td.flowers.push({ x: p.x, y: p.y, r, turn, size: R * (r === 0 ? 1.2 : 1.05 - 0.1 * Math.min(r, 3)), colour: palette[Math.floor((turn / (Math.PI * 2)) * palette.length) % palette.length] });
  });
  td.flowers.sort((a, b) => a.r - b.r || a.turn - b.turn);
  td.ringStep = 520;
  let lastBloom = td.bloomStart;
  td.flowers.forEach((f) => {
    f.t0 = td.bloomStart + (REDUCED ? 0 : f.r * td.ringStep + (f.turn / (Math.PI * 2)) * 260);
    lastBloom = Math.max(lastBloom, f.t0);
  });
  // The bee's tour: the first ring, clockwise from the top, in and out by the left.
  const stops = td.flowers.filter((f) => f.r === 1);
  td.tour = [];
  if (stops.length) {
    td.tour.push({ x: -R, y: stops[0].y - R * 0.4 });
    stops.forEach((f) => td.tour.push({ x: f.x, y: f.y - f.size * 0.4 }));
    td.tour.push({ x: -R, y: stops[stops.length - 1].y - R * 1.2 });
  }
  td.beeStart = lastBloom + 400;
  td.beeDur = REDUCED ? 0 : Math.max(2400, td.tour.length * 280);
  td.cardAt = REDUCED ? td.t0 + 900 : td.beeStart + td.beeDur * 0.7;
  td.until = td.beeStart + td.beeDur + 6000;
}

// Everything at once: no bows, every flower open, the bee gone.
function openAll(td) {
  const now = performance.now();
  td.pieces.forEach((v) => (v.bow = 0));
  td.pieces = [];
  td.flowers.forEach((f) => (f.t0 = Math.min(f.t0, now - 1100)));
  td.beeStart = Math.min(td.beeStart, now - td.beeDur * 1.6);
  td.until = now + 4000;
}

function drawFlowers(now) {
  const td = tidy;
  // Bows.
  td.pieces.forEach((v, i) => {
    const t = (now - td.t0 - i * td.bowStep) / td.bowDur;
    v.bow = t > 0 && t < 1 ? t : 0;
  });
  const sway = Math.sin(now / 900) * 0.1;
  for (const f of td.flowers) {
    const t = (now - f.t0) / 1100;
    if (t <= 0) continue;
    const e = t >= 1 ? 1 : 1 - Math.pow(1 - t, 3);
    const s = f.size * e;
    const rot = (1 - e) * -1.2 + (t >= 1 ? sway : sway * e);
    const sp = flowerSprite(f.colour, f.size);
    const w = (sp.width / DPR) * (s / f.size);
    g.save();
    g.translate(f.x, f.y);
    g.rotate(rot);
    g.globalAlpha = Math.min(1, t * 2);
    g.drawImage(sp, -w / 2, -w / 2, w, w);
    g.restore();
  }
  g.globalAlpha = 1;
  if (!td.shown && now >= td.cardAt) { td.shown = true; showWin(td.moves); }
}

// A smooth path through the stops (Catmull-Rom), and a point at u in 0..1.
function along(pts, u) {
  const n = pts.length - 1;
  const f = Math.max(0, Math.min(0.9999, u)) * n, i = Math.floor(f), t = f - i;
  const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n, i + 2)];
  const c = (a, b, c2, d) => 0.5 * (2 * b + (-a + c2) * t + (2 * a - 5 * b + 4 * c2 - d) * t * t + (-a + 3 * b - 3 * c2 + d) * t * t * t);
  return { x: c(p0.x, p1.x, p2.x, p3.x), y: c(p0.y, p1.y, p2.y, p3.y) };
}

function drawBee(now) {
  const td = tidy;
  if (REDUCED || td.tour.length < 2 || !beeImg.complete || !beeImg.naturalWidth) return;
  const u = (now - td.beeStart) / td.beeDur;
  if (u <= 0) return;
  // The dotted trail, fading behind the bee.
  const head = Math.min(1, u);
  g.fillStyle = "#FFF4D6";
  for (let k = 0; k < 120; k++) {
    const w = (k / 120) * head;
    const age = head - w;
    if (age > 0.45) continue;
    const p = along(td.tour, w);
    g.globalAlpha = Math.max(0, 0.75 * (1 - age / 0.45)) * (u > 1 ? Math.max(0, 1 - (u - 1) * 2) : 1);
    g.beginPath();
    g.arc(p.x, p.y, Math.max(1.2, R * 0.03), 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
  if (u >= 1) return;
  const p = along(td.tour, u), q = along(td.tour, Math.min(1, u + 0.01));
  const face = q.x >= p.x ? 1 : -1;
  const size = Math.max(36, Math.min(64, R * 0.9));
  g.save();
  g.translate(p.x, p.y + Math.sin(now / 90) * 1.5);
  g.scale(face, 1);
  g.rotate(Math.max(-0.3, Math.min(0.3, (q.y - p.y) * 0.05)));
  const h = size * (beeImg.naturalHeight / beeImg.naturalWidth);
  g.drawImage(beeImg, -size / 2, -h / 2, size, h);
  g.restore();
}

function skipTidy() {
  if (!tidy || tidy.shown) return;
  tidy.shown = true;
  openAll(tidy);
  showWin(tidy.moves);
  kick();
}

/* ── 9. The page around the board ─────────────────────────── */

const ICON = {
  undo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7 4 12l5 5M4.5 12H15a5 5 0 0 1 0 10h-2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  restart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path class="rusc__wave" d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path class="rusc__mute" d="m15.5 9.5 5 5m0-5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
};

mount.classList.add("rusc");
mount.innerHTML = `
  <div class="rusc__top">
    <p class="rusc__where"><span class="rusc__level"></span><span class="rusc__room"></span></p>
    <ol class="rusc__path" aria-label="${T.levels}">${LEVELS.map((_, i) => `<li><button type="button" class="rusc__step" data-level="${i}"><span>${i + 1}</span></button></li>`).join("")}</ol>
  </div>
  <div class="rusc__stage"></div>
  <p class="rusc__hint" hidden></p>
  <div class="rusc__bottom">
    <p class="rusc__moves"></p>
    <div class="rusc__tools">
      <button type="button" class="rusc__tool" data-act="undo" aria-label="${T.undo}" title="${T.undo}">${ICON.undo}</button>
      <button type="button" class="rusc__tool" data-act="restart" aria-label="${T.restart}" title="${T.restart}">${ICON.restart}</button>
      <button type="button" class="rusc__tool" data-act="sound" aria-label="${T.sound}" title="${T.sound}" aria-pressed="${memory.sound}">${ICON.sound}</button>
    </div>
  </div>
  <div class="rusc__card" role="dialog" aria-modal="false" aria-labelledby="rusc-card-title" hidden></div>
  <p class="rusc__sr" aria-live="polite"></p>`;

const stage = mount.querySelector(".rusc__stage");
stage.appendChild(canvas);
const $ = (s) => mount.querySelector(s);
const hintEl = $(".rusc__hint"), card = $(".rusc__card"), srEl = $(".rusc__sr");
const roomEl = $(".rusc__room"), levelEl = $(".rusc__level"), movesEl = $(".rusc__moves");
const toolUndo = $('[data-act="undo"]');
const steps = [...mount.querySelectorAll(".rusc__step")];

let sayTimer = 0;
function say(text) {
  clearTimeout(sayTimer);
  srEl.textContent = "";
  sayTimer = setTimeout(() => { srEl.textContent = text; }, 30);
}

function updateHud() {
  levelEl.textContent = T.levelOf(index + 1);
  roomEl.textContent = roomName(index, true);
  movesEl.innerHTML = `<b>${game.moves}</b> ${T.moves(game.moves).replace(/^\d+\s*/, "")}`;
  toolUndo.disabled = !history.length || finished;
  steps.forEach((b, i) => {
    const done = memory.tidied[i] > 0, open = i <= memory.reached;
    b.disabled = !open;
    b.classList.toggle("is-done", done);
    b.classList.toggle("is-here", i === index);
    b.setAttribute("aria-label", T.levelBtn(i + 1, roomName(i, false), done ? T.done : open ? "" : T.locked));
    if (i === index) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
  });
}

function showWin(moves) {
  const lastLevel = index === LEVELS.length - 1;
  const c = T.cards[index];
  const nextName = lastLevel ? "" : roomName(index + 1, false);
  const room = O.ROOMS[roomIndex];
  const flowers = room.colours.map((col) => `<i style="--c:${col}"></i>`).join("");
  card.innerHTML = `
    <div class="rusc__card-in">
      <p class="rusc__card-flowers" aria-hidden="true">${flowers}</p>
      <h3 class="rusc__card-title" id="rusc-card-title">${T.done7[index]}</h3>
      <p class="rusc__card-moves">${T.inMoves(moves)}</p>
      <div class="rusc__book">
        <p class="rusc__book-from">${T.from}</p>
        <p class="rusc__book-head">${c.head}</p>
        <p class="rusc__book-text">${c.text}</p>
        <p class="rusc__book-more">${c.book}</p>
        <p class="rusc__book-links">${linkHtml(c.link, "rusc__book-link" + (c.link[0] === "buy" ? " is-buy" : ""))}${c.more ? linkHtml(c.more, "rusc__book-link") : ""}</p>
      </div>
      <div class="rusc__card-actions">
        ${lastLevel
          ? `<button type="button" class="rusc__primary" data-act="start-over">${T.startOver}<small>${T.startOverSub}</small></button>`
          : `<button type="button" class="rusc__primary" data-act="next">${T.next}<small>${nextName}</small></button>
             <button type="button" class="rusc__secondary" data-act="replay">${T.again}</button>`}
      </div>
    </div>`;
  card.hidden = false;
  requestAnimationFrame(() => card.classList.add("is-open"));
  const first = card.querySelector(".rusc__primary");
  if (first && (keyboardMode || document.activeElement === canvas)) first.focus({ preventScroll: true });
  updateHud();
}

function showStuck() {
  card.innerHTML = `
    <div class="rusc__card-in">
      <h3 class="rusc__card-title" id="rusc-card-title">${T.stuckTitle}</h3>
      <p class="rusc__card-moves">${T.stuck}</p>
      <div class="rusc__card-actions">
        <button type="button" class="rusc__primary" data-act="undo">${T.undo}</button>
        <button type="button" class="rusc__secondary" data-act="restart">${T.restart}</button>
      </div>
    </div>`;
  card.hidden = false;
  requestAnimationFrame(() => card.classList.add("is-open"));
  say(T.stuckTitle + ". " + T.stuck);
}

function hideCard() {
  card.classList.remove("is-open");
  card.hidden = true;
}

mount.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act], [data-level]");
  if (!b || !mount.contains(b)) return;
  const act = b.getAttribute("data-act");
  Sound.unlock();
  if (b.hasAttribute("data-level")) {
    const n = +b.getAttribute("data-level");
    if (n <= memory.reached) { load(n, { animate: true }); canvas.focus({ preventScroll: true }); }
    return;
  }
  if (act === "undo") undo();
  else if (act === "restart") restart();
  else if (act === "next") { load(Math.min(index + 1, LEVELS.length - 1), { animate: true }); canvas.focus({ preventScroll: true }); }
  else if (act === "replay") { load(index, { animate: true }); canvas.focus({ preventScroll: true }); }
  else if (act === "start-over") { load(0, { animate: true }); canvas.focus({ preventScroll: true }); }
  else if (act === "sound") {
    memory.sound = !memory.sound;
    save();
    b.setAttribute("aria-pressed", String(memory.sound));
    if (memory.sound) Sound.pick();
  }
});

// The page can open a level: mount.dispatchEvent(new CustomEvent("rusc:play", { detail: { level: 2 } })).
mount.addEventListener("rusc:play", (e) => {
  const n = e.detail && e.detail.level;
  if (!Number.isInteger(n) || n < 0 || n > memory.reached) return;   // same rule as the path of levels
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
  boardTop = Math.max(40, top.bottom - r.top + 4);
  boardBottom = Math.max(40, r.bottom - bottom.top + 4);
  flowerSprites.clear();
  if (level) {
    layoutBoard();
    syncViews(true);
    // The flowers go where the comb is now, already open.
    if (tidy) { placeTidy(tidy); openAll(tidy); }
  }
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

resize();
load(memory.level, { animate: false });
emit("ready", { level: index, reached: memory.reached, levels: LEVELS.length });

// For tests: ?rusc-test on the page's address lets a script look inside.
if (/[?&]rusc-test\b/.test(location.search)) {
  mount.ruscTest = {
    get game() { return game; }, get index() { return index; }, get centers() { return centers; }, get R() { return R; },
    move: (a, s, b) => tryMove(a, s, b, null, "tap"), solve: () => E.solve(E.codesOf(game), game.nb), load: (i) => load(i, { animate: false }), skip: skipTidy,
  };
}
})();
