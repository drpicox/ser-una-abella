/* ===========================================================
   Endreça el rusc · the rules, with no drawing

   A few honeycomb cells and the things of one room of the house,
   three of each. A cell holds up to three small things. Bring three
   of a kind together in one cell and they fold into one big piece
   that fills the whole cell. Things only move to a cell next door.
   A big piece moves next door too, and whatever small things were
   there trade places with it, so a big piece never walls anything
   in. There is always one cell more than kinds of things: when every
   kind is a big piece, each in its own cell, the room is tidy.

   Used by the game in the browser (window.RuscEngine) and by
   tools/levels.mjs in Node (module.exports), so the boards the page
   plays are the ones the solver checked.

   A board is plain data:
     { shape: [[x, y], …], cells: ["ab.", "c..", …] }
   Letters are kinds of thing (a, b, c…), "." is an empty slot and an
   upper-case letter is a big piece. shape uses doubled coordinates:
   cells in a row are 2 apart and rows are offset by 1, so the six
   neighbours of (x, y) are (x ± 2, y) and (x ± 1, y ± 1).
   =========================================================== */

(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.RuscEngine = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const CAP = 3;
  const DIRS = [[2, 0], [1, 1], [-1, 1], [-2, 0], [-1, -1], [1, -1]];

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

  /* ── The board ────────────────────────────────────────────── */

  // Which cells touch which: an edge in common.
  function links(shape) {
    const at = new Map(shape.map(([x, y], i) => [x + "," + y, i]));
    return shape.map(([x, y]) => DIRS.map(([dx, dy]) => at.get(x + dx + "," + (y + dy))).filter((i) => i !== undefined));
  }

  // Steps from every cell to every other, going cell by cell.
  function distances(nb) {
    return nb.map((_, from) => {
      const d = nb.map(() => Infinity);
      d[from] = 0;
      const queue = [from];
      for (let q = 0; q < queue.length; q++) {
        const c = queue[q];
        for (const n of nb[c]) if (d[n] === Infinity) { d[n] = d[c] + 1; queue.push(n); }
      }
      return d;
    });
  }

  const kindOf = (ch) => (ch === "." ? null : ch.charCodeAt(0) - 97);
  const letter = (k) => String.fromCharCode(97 + k);
  const isBigCode = (s) => s.length === 1 && s.charCodeAt(0) < 97;

  /* ── The game, as the page plays it ───────────────────────── */

  function newGame(level) {
    let uid = 0;
    const cells = level.cells.map((s) => {
      if (isBigCode(s)) return { big: { uid: ++uid, kind: s.charCodeAt(0) - 65 }, slots: [null, null, null] };
      return {
        big: null,
        slots: [...s.padEnd(CAP, ".")].slice(0, CAP).map((ch) => (kindOf(ch) == null ? null : { uid: ++uid, kind: kindOf(ch) })),
      };
    });
    const kinds = new Set(level.cells.join("").toLowerCase().replace(/\./g, ""));
    return { cells, nb: links(level.shape), n: kinds.size, moves: 0, uid };
  }

  function clone(game) {
    return {
      cells: game.cells.map((c) => ({ big: c.big, slots: c.slots.slice() })),
      nb: game.nb, n: game.n, moves: game.moves, uid: game.uid,
    };
  }

  const free = (cell) => (cell.big ? 0 : cell.slots.reduce((n, s) => n + (s ? 0 : 1), 0));
  const isEmpty = (cell) => !cell.big && cell.slots.every((s) => !s);
  const touching = (game, a, b) => game.nb[a].indexOf(b) >= 0;

  // Why the thing in cells[from] (slots[slot], or its big piece when
  // slot is -1) can't go to cells[to]: "same", "nothing", "far", "full"
  // or "big" (that cell holds a big piece). null when it can.
  function why(game, from, slot, to) {
    if (from === to) return "same";
    const a = game.cells[from], b = game.cells[to];
    if (!a || !b) return "nothing";
    if (slot < 0 ? !a.big : !a.slots[slot]) return "nothing";
    if (!touching(game, from, to)) return "far";
    if (b.big) return "big";
    if (slot < 0) return null;
    return free(b) > 0 ? null : "full";
  }
  const canMove = (game, from, slot, to) => why(game, from, slot, to) === null;

  // Moves one thing (or a big piece, slot -1) to the cell next door, at
  // slot `toSlot` when it is free. Returns what happened, in order, so the
  // page can animate it; null if the move isn't allowed.
  function move(game, from, slot, to, toSlot) {
    if (!canMove(game, from, slot, to)) return null;
    const a = game.cells[from], b = game.cells[to];
    game.moves++;
    let events;
    if (slot < 0) {
      const there = b.slots;
      b.big = a.big; a.big = null;
      b.slots = [null, null, null];
      a.slots = there;
      events = [{ type: "moveBig", item: b.big, from, to, swapped: there.filter(Boolean) }];
    } else {
      const thing = a.slots[slot];
      a.slots[slot] = null;
      if (toSlot == null || toSlot < 0 || b.slots[toSlot]) toSlot = b.slots.indexOf(null);
      b.slots[toSlot] = thing;
      events = [{ type: "move", item: thing, from, slot, to, toSlot }];
      const s = b.slots;
      if (s[0] && s[1] && s[2] && s[0].kind === s[1].kind && s[1].kind === s[2].kind) {
        b.big = { uid: ++game.uid, kind: s[0].kind };
        events.push({ type: "fuse", cell: to, kind: s[0].kind, items: s.slice(), big: b.big });
        b.slots = [null, null, null];
      }
    }
    if (isWon(game)) events.push({ type: "win" });
    return events;
  }

  const bigs = (game) => game.cells.reduce((n, c) => n + (c.big ? 1 : 0), 0);
  const isWon = (game) => bigs(game) === game.n;

  /* ── Compact states, for the solver ───────────────────────────
     One string per cell: "" empty, the letters of its small things
     in order ("abb"), or one capital for a big piece ("A"). */

  const sortStr = (s) => (s.length < 2 ? s : s.split("").sort().join(""));

  function codesOf(game) {
    return game.cells.map((c) => (c.big ? String.fromCharCode(65 + c.big.kind) : sortStr(c.slots.filter(Boolean).map((s) => letter(s.kind)).join(""))));
  }

  function codesOfLevel(level) {
    return level.cells.map((s) => (isBigCode(s) ? s : sortStr(s.replace(/\./g, ""))));
  }

  const keyOf = (codes) => codes.join("|");
  const wonCodes = (codes) => codes.every((c) => c === "" || isBigCode(c));

  // Every move from here: [fromCell, letter (or -1 for the big piece), toCell].
  function successors(codes, nb) {
    const out = [];
    for (let a = 0; a < codes.length; a++) {
      const ca = codes[a];
      if (!ca) continue;
      if (isBigCode(ca)) {
        for (const b of nb[a]) if (!isBigCode(codes[b])) out.push([a, -1, b]);
        continue;
      }
      let prev = "";
      for (let i = 0; i < ca.length; i++) {
        const ch = ca[i];
        if (ch === prev) continue;
        prev = ch;
        for (const b of nb[a]) {
          const cb = codes[b];
          if (cb.length >= CAP || isBigCode(cb)) continue;
          out.push([a, ch, b]);
        }
      }
    }
    return out;
  }

  function apply(codes, m) {
    const [a, k, b] = m;
    const next = codes.slice();
    if (k === -1) { next[b] = codes[a]; next[a] = codes[b]; return next; }
    const ca = codes[a], i = ca.indexOf(k);
    next[a] = ca.slice(0, i) + ca.slice(i + 1);
    const nb2 = sortStr(codes[b] + k);
    next[b] = nb2.length === CAP && nb2[0] === nb2[CAP - 1] ? k.toUpperCase() : nb2;
    return next;
  }

  // A floor on the moves left: every loose thing has to walk, cell by
  // cell, to wherever its kind gathers. One move walks one thing one step.
  function floorMoves(codes, dist) {
    const where = {};
    for (let i = 0; i < codes.length; i++) {
      const c = codes[i];
      if (!c || isBigCode(c)) continue;
      for (let j = 0; j < c.length; j++) (where[c[j]] || (where[c[j]] = [])).push(i);
    }
    let h = 0;
    for (const k in where) {
      const at = where[k];
      let best = Infinity;
      for (let t = 0; t < codes.length; t++) {
        let s = 0;
        for (let j = 0; j < at.length; j++) s += dist[at[j]][t];
        if (s < best) best = s;
      }
      h += best;
    }
    return h;
  }

  /* A small binary heap, lowest first. */
  function Heap() { this.a = []; }
  Heap.prototype.push = function (p, v) {
    const a = this.a; a.push([p, v]);
    let i = a.length - 1;
    while (i > 0) {
      const j = (i - 1) >> 1;
      if (a[j][0] <= p) break;
      a[i] = a[j]; a[j] = [p, v]; i = j;
    }
  };
  Heap.prototype.pop = function () {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1;
        let m = i;
        if (l < a.length && a[l][0] < a[m][0]) m = l;
        if (r < a.length && a[r][0] < a[m][0]) m = r;
        if (m === i) break;
        const t = a[i]; a[i] = a[m]; a[m] = t; i = m;
      }
    }
    return top[1];
  };

  /* ── The solver ───────────────────────────────────────────────
     A* over compact states. weight 1 finds the fewest moves; a larger
     weight finds some way out much sooner. `exhausted` means every
     state reachable from the start was seen and none was tidy: the
     board can't be solved from here. */

  function solve(start, nb, opts) {
    opts = opts || {};
    const dist = opts.dist || distances(nb);
    const weight = opts.weight || 1;
    const budget = opts.budget || 2e6;
    const startKey = keyOf(start);
    const seen = new Map([[startKey, { g: 0, parent: null, move: null }]]);
    const heap = new Heap();
    // Ties go to the deeper state: it is nearer the end.
    heap.push(weight * floorMoves(start, dist) * 1024, { codes: start, key: startKey, g: 0 });
    let nodes = 0;
    while (heap.a.length) {
      const node = heap.pop();
      const rec = seen.get(node.key);
      if (node.g > rec.g) continue;
      if (wonCodes(node.codes)) {
        const path = [];
        for (let k = node.key; seen.get(k).move; k = seen.get(k).parent) path.push(seen.get(k).move);
        return { solved: true, moves: path.reverse(), nodes, exhausted: false };
      }
      if (++nodes > budget) return { solved: false, moves: null, nodes, exhausted: false };
      const list = successors(node.codes, nb);
      for (let i = 0; i < list.length; i++) {
        const next = apply(node.codes, list[i]);
        const key = keyOf(next);
        const g = node.g + 1;
        const r = seen.get(key);
        if (r && r.g <= g) continue;
        seen.set(key, { g, parent: node.key, move: list[i] });
        heap.push((g + weight * floorMoves(next, dist)) * 1024 - g, { codes: next, key, g });
      }
    }
    return { solved: false, moves: null, nodes, exhausted: true };
  }

  // One good next move for the game as it stands: [fromCell, slot, toCell],
  // slot -1 for a big piece. null if there is no way out.
  function hint(game, budget) {
    const res = solve(codesOf(game), game.nb, { weight: 2, budget: budget || 60000 });
    if (!res.solved || !res.moves.length) return null;
    const [a, k, b] = res.moves[0];
    if (k === -1) return [a, -1, b];
    const slot = game.cells[a].slots.findIndex((s) => s && letter(s.kind) === k);
    return slot < 0 ? null : [a, slot, b];
  }

  // Can this game still be tidied? "yes", "no" (every reachable state was
  // tried), or "maybe" (ran out of time looking). Only a fold could close
  // the way out: every other move can be undone by moving back.
  function outlook(game, budget) {
    const res = solve(codesOf(game), game.nb, { weight: 3, budget: budget || 150000 });
    return res.solved ? "yes" : res.exhausted ? "no" : "maybe";
  }

  /* ── Dealing a board ──────────────────────────────────────────
     Three of each of n kinds, shuffled into n + 1 cells, so three
     slots stay empty. Never three of a kind in one cell. */

  function deal(n, r, opts) {
    opts = opts || {};
    const cells = n + 1;
    for (let attempt = 0; attempt < 10000; attempt++) {
      const bag = [];
      for (let k = 0; k < n; k++) bag.push(k, k, k);
      for (let e = 0; e < CAP; e++) bag.push(null);
      shuffle(bag, r);
      const out = [];
      let ok = true, pairs = 0, empty = 0;
      for (let c = 0; c < cells; c++) {
        const part = bag.slice(c * CAP, c * CAP + CAP);
        const ks = part.filter((x) => x != null);
        if (!ks.length) empty++;
        const counts = {};
        ks.forEach((k) => (counts[k] = (counts[k] || 0) + 1));
        const most = Math.max(0, ...Object.values(counts));
        if (most >= CAP) { ok = false; break; }
        if (most === 2) pairs++;
        out.push(part.map((k) => (k == null ? "." : letter(k))).join(""));
      }
      if (!ok) continue;
      if (opts.maxPairs != null && pairs > opts.maxPairs) continue;
      if (opts.minPairs != null && pairs < opts.minPairs) continue;
      if (opts.emptyCell === true && !empty) continue;
      if (opts.emptyCell === false && empty) continue;
      return out;
    }
    return null;
  }

  return {
    CAP, rng, shuffle, links, distances,
    newGame, clone, why, canMove, move, free, isEmpty, isWon, touching,
    codesOf, codesOfLevel, keyOf, successors, apply, floorMoves, solve, hint, outlook, deal, isBigCode,
  };
});
