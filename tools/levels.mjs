// Makes assets/js/rusc-levels.js: the seven levels of "Endreça el rusc",
// one per room of the house in the order the book tidies them, three
// boards each. Every board is solved here by assets/js/rusc-engine.js
// (its fewest moves is its par) and played a few hundred times by a
// clumsy player and by one who tidies the middle of the honeycomb first,
// to be sure no way of playing it gets stuck.
//
// Usage: node tools/levels.mjs            (writes the file)
//        node tools/levels.mjs --report   (only prints how the boards came out)

import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const E = require(join(here, "../assets/js/rusc-engine.js"));
const O = require(join(here, "../assets/js/rusc-objects.js"));

/* The shape of each level's honeycomb, in doubled coordinates (see the
   engine), and how many moves its boards should take at best: about two
   more each level, so none is a jump. Each shape is a thing of its room;
   at most four cells across and four rows down, so the board fits a phone. */
const LEVELS = [
  // A chest of drawers, three and three. The first board folds a piece in one move.
  { room: "roba", shape: "calaixera", at: [[0, 0], [2, 0], [4, 0], [1, 1], [3, 1], [5, 1]], moves: [7, 9], first: 1, emptyOk: true },
  // A hat: crown, band and brim. This level teaches that tidy pieces move too:
  // the shortest way through its first board moves one.
  { room: "complements", shape: "barret", at: [[2, 0], [4, 0], [1, 1], [3, 1], [5, 1], [0, 2], [6, 2]], moves: [9, 10], bigFirst: true },
  // A round mirror: a ring with nothing in the middle.
  { room: "bany", shape: "mirall", at: [[1, 0], [3, 0], [4, 1], [3, 2], [1, 2], [0, 1]], moves: [11, 12] },
  // A frying pan: the ring again, with a handle.
  { room: "cuina", shape: "paella", at: [[1, 0], [3, 0], [4, 1], [3, 2], [1, 2], [0, 1], [6, 1]], moves: [13, 14] },
  // An open book.
  { room: "documents", shape: "llibre", at: [[0, 0], [6, 0], [1, 1], [3, 1], [5, 1], [2, 2], [4, 2]], moves: [15, 16] },
  // A heart: the things we keep because we love them.
  { room: "personals", shape: "cor", at: [[1, 0], [5, 0], [0, 1], [2, 1], [4, 1], [6, 1], [3, 2]], moves: [17, 18] },
  // A flower on its stem.
  { room: "decoracio", shape: "flor", at: [[2, 1], [1, 0], [3, 0], [0, 1], [4, 1], [1, 2], [3, 2], [2, 3]], moves: [19, 20] },
];
const BOARDS = 3;
const PLAYOUTS = 200;

const won = (codes) => codes.every((c) => c === "" || E.isBigCode(c));
const bigs = (codes) => codes.filter((c) => E.isBigCode(c)).length;

// The fewest moves to fold the first big piece.
function firstFold(codes, nb, limit = 4) {
  let layer = [codes];
  const seen = new Set([E.keyOf(codes)]);
  for (let depth = 1; depth <= limit; depth++) {
    const next = [];
    for (const c of layer) {
      for (const m of E.successors(c, nb)) {
        const n = E.apply(c, m);
        if (bigs(n) > bigs(c)) return depth;
        const k = E.keyOf(n);
        if (!seen.has(k)) { seen.add(k); next.push(n); }
      }
    }
    layer = next;
  }
  return Infinity;
}

// A player who mostly does the obvious thing and sometimes anything at
// all; with `middle`, one who would rather fold in the cells with the most
// neighbours, walling in the middle first. After every fold (the only move
// that can't be undone) we ask the solver whether the board can still be tidied.
function playout(codes, nb, r, eps, maxMoves, middle) {
  let cur = codes;
  for (let i = 0; i < maxMoves; i++) {
    if (won(cur)) return "won";
    const list = E.successors(cur, nb);
    if (!list.length) return "stuck";
    let m;
    if (r() < eps) m = list[Math.floor(r() * list.length)];
    else {
      let best = -Infinity;
      for (const mv of list) {
        const [a, k, b] = mv;
        const nx = E.apply(cur, mv);
        let s = r() * 10;
        if (k === -1) s -= 5;
        else if (E.isBigCode(nx[b])) s += 100 + (middle ? nb[b].length * 20 : 0);
        else {
          const same = nx[b].split("").filter((x) => x === k).length;
          if (same === 2) s += nx[b].length === 2 ? 30 : 15;
          if (cur[a].split("").filter((x) => x === k).length >= 2) s -= 25;
        }
        if (s > best) { best = s; m = mv; }
      }
    }
    const next = E.apply(cur, m);
    const folded = bigs(next) > bigs(cur);
    cur = next;
    if (folded) {
      const res = E.solve(cur, nb, { weight: 3, budget: 400000 });
      if (!res.solved) return res.exhausted ? "stuck" : "unsure";
    }
  }
  return "long";
}

function measure(level, cells) {
  const nb = E.links(level.at);
  const codes = E.codesOfLevel({ cells });
  const res = E.solve(codes, nb, { weight: 1, budget: 4e6 });
  if (!res.solved) return null;
  return {
    par: res.moves.length,
    first: firstFold(codes, nb),
    bigMoves: res.moves.filter((m) => m[1] === -1).length,
    empty: codes.some((c) => c === ""),
    nb, codes,
  };
}

function stress(m, seed) {
  const tally = {};
  for (let p = 0; p < PLAYOUTS * 1.5; p++) {
    const out = playout(m.codes, m.nb, E.rng(seed * 7919 + p * 104729), 0.3, 500, p >= PLAYOUTS);
    tally[out] = (tally[out] || 0) + 1;
  }
  return tally;
}

const report = process.argv.includes("--report");
const levels = [];
for (const [li, level] of LEVELS.entries()) {
  const room = O.ROOMS.findIndex((r) => r.key === level.room);
  const n = O.ROOMS[room].things.length;
  if (level.at.length !== n + 1) throw new Error(`${level.shape}: ${level.at.length} cells for ${n} kinds of thing`);
  const d = E.distances(E.links(level.at));
  if (!d[0].every((x) => x < Infinity)) throw new Error(`${level.shape}: not all one piece`);

  const boards = [];
  const seen = new Set();
  for (let seed = 1; boards.length < BOARDS && seed < 4000; seed++) {
    const r = E.rng(seed * 7717 + li * 131);
    const cells = E.deal(n, r, { emptyCell: level.emptyOk ? undefined : false });
    if (!cells) continue;
    const key = E.keyOf(E.codesOfLevel({ cells }));
    if (seen.has(key)) continue;
    seen.add(key);
    const m = measure(level, cells);
    if (!m || m.par < level.moves[0] || m.par > level.moves[1]) continue;
    // The very first board teaches: a piece folds in one move, and no big piece needs to move.
    if (level.first && boards.length === 0 && (m.first > level.first || m.bigMoves > 0)) continue;
    // And the first board of the level that teaches moving tidy pieces needs one moved.
    if (level.bigFirst && boards.length === 0 && m.bigMoves === 0) continue;
    if (m.first > 3) continue;
    const t = stress(m, seed);
    if (t.stuck || t.unsure) {
      if (report) console.log(`  ${level.shape} seed ${seed}: rejected`, t);
      continue;
    }
    boards.push({ cells, par: m.par, first: m.first, bigMoves: m.bigMoves, tally: t, seed });
  }
  if (boards.length < BOARDS) throw new Error(`${level.shape}: only ${boards.length} boards`);
  levels.push({ room: level.room, shape: level.shape, at: level.at, boards });
  if (report) {
    console.log(`${li + 1}. ${level.room.padEnd(12)} ${level.shape.padEnd(10)} n=${n}`);
    for (const b of boards) console.log(`     par ${b.par}  first fold ${b.first}  big moves ${b.bigMoves}  ${b.cells.join(" ")}  playouts ${JSON.stringify(b.tally)}  (seed ${b.seed})`);
  }
}

if (!report) {
  const rows = levels.map((l) =>
    `  {\n    room: ${JSON.stringify(l.room)},\n    shape: ${JSON.stringify(l.shape)},\n    at: ${JSON.stringify(l.at)},\n    boards: [\n` +
    l.boards.map((b) => `      { cells: ${JSON.stringify(b.cells)}, par: ${b.par} },`).join("\n") +
    `\n    ],\n  },`).join("\n");
  const out = `/* Endreça el rusc · the seven levels, one per room of the house.
   Made by tools/levels.mjs, which solved every board: don't edit by hand.
   room is a key of RuscObjects.ROOMS, at the cells of the honeycomb in
   doubled coordinates, and each board's cells what each cell holds
   ("a" is the room's first thing, "." an empty slot). par is the fewest
   moves that tidy the board. */
(function (root, levels) {
  if (typeof module === "object" && module.exports) module.exports = levels;
  else root.RuscLevels = levels;
})(typeof globalThis !== "undefined" ? globalThis : this, [
${rows}
]);
`;
  writeFileSync(join(here, "../assets/js/rusc-levels.js"), out);
  console.log("assets/js/rusc-levels.js:", levels.map((l) => `${l.shape} ${l.boards.map((b) => b.par).join("/")}`).join(", "));
}
