/* ===========================================================
   Endreça el rusc · the rules, with no drawing

   A board of honeycomb cells. Each cell holds up to three things
   at the front and may hide more layers behind them. Put three
   identical things in the same cell and they turn into honey; when
   a cell's front is empty, the layer behind it comes forward. Clear
   every cell to tidy the hive.

   Used by the game in the browser (window.RuscEngine) and by
   tools/levels.mjs in Node (module.exports), so the levels the
   page plays are the ones the solver checked.

   A level is plain data:
     { room, items: [atlas indices], shape: [[x, y], …],
       cells: [{ f: "ab.", l: ["abc", "a"] }, …] }
   Letters are kinds (a = items[0], b = items[1] …), "." is an
   empty slot. shape uses doubled coordinates: cells in a row are
   2 apart, and every row is offset by 1.
   =========================================================== */

(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.RuscEngine = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const CAP = 3;

  /* ── Dice ─────────────────────────────────────────────────── */

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffle(list, r) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      const t = list[i]; list[i] = list[j]; list[j] = t;
    }
    return list;
  }

  const kindOf = (ch) => (ch === "." ? null : ch.charCodeAt(0) - 97);
  const letter = (k) => (k == null ? "." : String.fromCharCode(97 + k));

  /* ── The game, as the page plays it ───────────────────────── */

  function newGame(level) {
    let uid = 0;
    const item = (k) => ({ uid: ++uid, kind: k });
    const cells = level.cells.map((c) => ({
      slots: [...c.f.padEnd(CAP, ".")].slice(0, CAP).map((ch) => (kindOf(ch) == null ? null : item(kindOf(ch)))),
      layers: (c.l || []).map((s) => [...s].map((ch) => item(kindOf(ch)))),
    }));
    return { cells, moves: 0, honey: 0 };
  }

  function clone(game) {
    return {
      cells: game.cells.map((c) => ({ slots: c.slots.slice(), layers: c.layers.map((l) => l.slice()) })),
      moves: game.moves,
      honey: game.honey,
    };
  }

  const free = (cell) => cell.slots.reduce((n, s) => n + (s ? 0 : 1), 0);
  const isEmpty = (cell) => cell.slots.every((s) => !s);

  function canMove(game, from, slot, to) {
    if (from === to) return false;
    const a = game.cells[from], b = game.cells[to];
    return !!(a && b && a.slots[slot] && free(b) > 0);
  }

  // Moves the thing in cells[from].slots[slot] into cells[to], at slot
  // `toSlot` when it is free (else the first free one). Returns what
  // happened, in order, so the page can animate it; null if not allowed.
  function move(game, from, slot, to, toSlot) {
    if (!canMove(game, from, slot, to)) return null;
    const a = game.cells[from], b = game.cells[to];
    const thing = a.slots[slot];
    a.slots[slot] = null;
    if (toSlot == null || b.slots[toSlot]) toSlot = b.slots.indexOf(null);
    b.slots[toSlot] = thing;
    game.moves++;
    const events = [{ type: "move", item: thing, from, slot, to, toSlot }];
    settle(game, to, events);
    settle(game, from, events);
    if (isWon(game)) events.push({ type: "win" });
    else if (isStuck(game)) events.push({ type: "stuck" });
    return events;
  }

  function settle(game, index, events) {
    const cell = game.cells[index];
    for (;;) {
      const s = cell.slots;
      if (s[0] && s[1] && s[2] && s[0].kind === s[1].kind && s[1].kind === s[2].kind) {
        events.push({ type: "match", cell: index, kind: s[0].kind, items: s.slice() });
        cell.slots = [null, null, null];
        game.honey++;
      }
      if (isEmpty(cell) && cell.layers.length) {
        const layer = cell.layers.shift();
        cell.slots = [layer[0] || null, layer[1] || null, layer[2] || null];
        events.push({ type: "reveal", cell: index, items: cell.slots.filter(Boolean) });
        continue; // what came forward could be three of a kind too
      }
      return;
    }
  }

  const isWon = (game) => game.cells.every((c) => isEmpty(c) && !c.layers.length);
  const isStuck = (game) => !isWon(game) && game.cells.every((c) => free(c) === 0);

  // The game as level data again (for the hint solver).
  function toLevel(game, level) {
    return {
      room: level.room, items: level.items, shape: level.shape,
      cells: game.cells.map((c) => ({
        f: c.slots.map((s) => letter(s && s.kind)).join(""),
        l: c.layers.map((l) => l.map((s) => letter(s.kind)).join("")),
      })),
    };
  }

  /* ── The solver ───────────────────────────────────────────────
     Depth-first search over a compact state (each cell's front as a
     list of kinds, plus how many of its layers have come forward),
     trying the most promising moves first and never visiting the
     same state twice. Moves are [fromCell, kind, toCell]. */

  function compact(level) {
    return {
      layers: level.cells.map((c) => (c.l || []).map((s) => [...s].map(kindOf))),
      start: {
        f: level.cells.map((c) => [...c.f].map(kindOf).filter((k) => k != null)),
        p: level.cells.map(() => 0),
      },
    };
  }

  function settleS(f, p, layers, i) {
    for (;;) {
      const x = f[i];
      if (x.length === CAP && x[0] === x[1] && x[1] === x[2]) f[i] = [];
      if (!f[i].length && p[i] < layers[i].length) { f[i] = layers[i][p[i]].slice(); p[i]++; continue; }
      return;
    }
  }

  function applyS(state, layers, m) {
    const f = state.f.slice(), p = state.p.slice();
    const [a, k, b] = m;
    f[a] = f[a].slice(); f[a].splice(f[a].indexOf(k), 1);
    f[b] = f[b].concat(k);
    settleS(f, p, layers, b);
    settleS(f, p, layers, a);
    return { f, p };
  }

  const wonS = (state, layers) => state.f.every((x, i) => !x.length && state.p[i] >= layers[i].length);

  function keyS(state) {
    let s = "";
    for (let i = 0; i < state.f.length; i++) s += state.f[i].slice().sort().join("") + ":" + state.p[i] + "|";
    return s;
  }

  const count = (list, k) => list.reduce((n, x) => n + (x === k ? 1 : 0), 0);

  function score(state, layers, a, k, b) {
    const fa = state.f[a], fb = state.f[b];
    const nb = fb.length, kb = count(fb, k), na = fa.length;
    let s = 0;
    if (nb === 2 && kb === 2) s += 1000;          // makes three of a kind
    else if (nb === 1 && kb === 1) s += 300;      // makes a clean pair
    else if (nb === 0) s += 40;                   // starts a clean cell
    else s -= 120 * (nb - kb);                    // mixes kinds
    const pureA = fa.every((x) => x === k);
    if (pureA && na >= 2) s -= 400;               // breaks a clean group
    if (na === 1 && state.p[a] < layers[a].length) s += 120; // brings a layer forward
    const rest = fa.filter((x, i) => i !== fa.indexOf(k));
    if (rest.length && rest.every((x) => x === rest[0])) s += 60; // leaves a cleaner cell
    return s;
  }

  function movesS(state, layers) {
    const out = [];
    const n = state.f.length;
    let firstEmpty = -1;
    for (let b = 0; b < n; b++) if (!state.f[b].length) { firstEmpty = b; break; }
    for (let a = 0; a < n; a++) {
      const fa = state.f[a];
      if (!fa.length) continue;
      const kinds = [...new Set(fa)];
      for (const k of kinds) {
        const pure = fa.every((x) => x === k);
        for (let b = 0; b < n; b++) {
          if (b === a || state.f[b].length >= CAP) continue;
          if (!state.f[b].length) {
            if (b !== firstEmpty) continue;                         // all empty cells are alike
            if (pure && state.p[a] >= layers[a].length) continue;   // pointless shuffle
          }
          out.push({ m: [a, k, b], s: score(state, layers, a, k, b) });
        }
      }
    }
    out.sort((x, y) => y.s - x.s);
    return out.map((x) => x.m);
  }

  function solve(level, opts) {
    const budget = (opts && opts.budget) || 200000;
    const greedy = !!(opts && opts.greedy);
    const { layers, start } = compact(level);
    const seen = new Set();
    const path = [];
    let nodes = 0;

    function dfs(state) {
      if (++nodes > budget) return false;
      if (wonS(state, layers)) return true;
      const key = keyS(state);
      if (seen.has(key)) return false;
      seen.add(key);
      const moves = movesS(state, layers);
      for (let i = 0; i < moves.length; i++) {
        path.push(moves[i]);
        if (dfs(applyS(state, layers, moves[i]))) return true;
        path.pop();
        if (greedy || nodes > budget) return false;
      }
      return false;
    }

    const solved = dfs(start);
    return { solved, moves: solved ? path.slice() : null, nodes };
  }

  // One good next move for the current game, as [fromCell, slot, toCell].
  function hint(game, level, budget) {
    const lv = toLevel(game, level);
    const res = solve(lv, { budget: budget || 30000 });
    let m = res.solved && res.moves.length ? res.moves[0] : null;
    if (!m) {
      const { layers, start } = compact(lv);
      const list = movesS(start, layers);
      m = list.length ? list[0] : null;
    }
    if (!m) return null;
    const [a, k, b] = m;
    const slot = game.cells[a].slots.findIndex((s) => s && s.kind === k);
    return slot < 0 ? null : [a, slot, b];
  }

  /* ── The level maker ──────────────────────────────────────────
     Deals a shuffled bag of things into fronts and layers, with
     `free` empty slots at the front, never three of a kind in one
     place, and keeps only boards the solver can tidy. */

  function generate(p, seed) {
    const r = rng(seed);
    const n = p.shape.length;
    const triples = p.items / 3;
    for (let attempt = 0; attempt < 600; attempt++) {
      const counts = new Array(p.kinds).fill(1);
      for (let t = p.kinds; t < triples; t++) counts[Math.floor(r() * p.kinds)]++;
      if (Math.max(...counts) > 3) continue; // keep the kinds balanced
      const bag = [];
      counts.forEach((c, k) => { for (let i = 0; i < c * CAP; i++) bag.push(k); });
      shuffle(bag, r);

      const frontCount = Math.min(n * CAP - p.free, bag.length);
      const rest = bag.length - frontCount;
      const layerSizes = [];
      for (let left = rest; left > 0; left -= CAP) layerSizes.push(Math.min(CAP, left));

      // Which cells hide layers.
      const layerCount = new Array(n).fill(0);
      const order = shuffle([...Array(n).keys()], r);
      let ok = true;
      for (let i = 0; i < layerSizes.length; i++) {
        const options = order.filter((c) => layerCount[c] < (p.maxLayers || 2));
        if (!options.length) { ok = false; break; }
        layerCount[options[Math.floor(r() * options.length)]]++;
      }
      if (!ok) continue;

      // Where the empty front slots go: never leave a cell with layers empty.
      const empties = new Array(n).fill(0);
      for (let e = 0; e < n * CAP - frontCount; e++) {
        const options = [...Array(n).keys()].filter((c) => empties[c] < (layerCount[c] ? CAP - 1 : CAP));
        if (!options.length) { ok = false; break; }
        empties[options[Math.floor(r() * options.length)]]++;
      }
      if (!ok) continue;

      let cursor = 0;
      const take = (m) => { const x = bag.slice(cursor, cursor + m); cursor += m; return x; };
      const cells = [];
      for (let c = 0; c < n; c++) {
        const kinds = take(CAP - empties[c]);
        const slots = kinds.concat(new Array(empties[c]).fill(null));
        shuffle(slots, r);
        cells.push({ f: slots.map(letter).join(""), l: [] });
      }
      let li = 0;
      for (let c = 0; c < n; c++) for (let j = 0; j < layerCount[c]; j++) cells[c].l.push(take(layerSizes[li++]).map(letter).join(""));

      const triple = (s) => s.length === CAP && s[0] === s[1] && s[1] === s[2] && s[0] !== ".";
      if (cells.some((c) => triple(c.f) || c.l.some(triple))) continue;

      const level = { room: p.room, items: p.itemsList, shape: p.shape, cells };
      const res = solve(level, { budget: p.budget || 120000 });
      if (!res.solved) continue;
      const greedy = solve(level, { greedy: true, budget: 5000 }).solved;
      if (p.needGreedy === true && !greedy) continue;
      if (p.needGreedy === false && greedy) continue;
      return { level, solution: res.moves, nodes: res.nodes, greedy, attempt };
    }
    return null;
  }

  return { CAP, rng, shuffle, newGame, clone, canMove, move, free, isWon, isStuck, toLevel, solve, hint, generate };
});
