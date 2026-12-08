// Makes assets/js/rusc-levels.js: the 30 boards of "Endreça el rusc",
// each one checked by the solver in assets/js/rusc-engine.js.
// Usage: node tools/levels.mjs            (writes the file)
//        node tools/levels.mjs --report   (only prints how each level came out)

import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const E = require(join(here, "../assets/js/rusc-engine.js"));

// The fewest moves we can find for a board (beam search). Three bees need about this many.
function par(level, width = 300) {
  const key = (g) => g.cells.map((c) => c.slots.filter(Boolean).map((s) => s.kind).sort().join("") + ":" + c.layers.length).join("|");
  const value = (g) => {
    let v = g.honey * 10;
    for (const c of g.cells) {
      const kinds = c.slots.filter(Boolean).map((x) => x.kind);
      const most = Math.max(0, ...Object.values(kinds.reduce((m, k) => ((m[k] = (m[k] || 0) + 1), m), {})));
      v += kinds.length && most === kinds.length ? most * 2 : -(kinds.length - most);
    }
    return v;
  };
  let frontier = [{ g: E.newGame(level), n: 0 }];
  const seen = new Set();
  for (let depth = 0; depth < 300; depth++) {
    const next = [];
    for (const { g, n } of frontier) {
      if (E.isWon(g)) return n;
      g.cells.forEach((a, ai) => {
        const tried = new Set();
        a.slots.forEach((it, si) => {
          if (!it || tried.has(it.kind)) return;
          tried.add(it.kind);
          let usedEmpty = false;
          g.cells.forEach((b, bi) => {
            if (bi === ai || E.free(b) === 0) return;
            if (b.slots.every((x) => !x)) { if (usedEmpty) return; usedEmpty = true; }
            const g2 = E.clone(g);
            E.move(g2, ai, si, bi);
            const k = key(g2);
            if (seen.has(k)) return;
            seen.add(k);
            next.push({ g: g2, n: n + 1 });
          });
        });
      });
    }
    if (!next.length) return null;
    next.sort((x, y) => value(y.g) - value(x.g));
    frontier = next.slice(0, width);
  }
  return null;
}

// Things in each room, as positions in the picture assets/img/rusc-objectes.webp.
const ROOMS = [
  [0, 1, 2, 3, 4, 5, 6],        // l'armari
  [7, 8, 9, 10, 11, 12, 13],    // la cuina
  [14, 15, 16, 17, 18, 19, 20], // el bany
  [21, 22, 23, 24, 25, 26, 27], // l'estudi
  [28, 29, 30, 31, 32, 33, 34], // records i joguines
];

// Board shapes in doubled coordinates (see the engine).
const S = {
  3: [[0, 0], [2, 0], [4, 0]],
  4: [[1, 0], [0, 1], [2, 1], [1, 2]],
  5: [[1, 0], [3, 0], [0, 1], [2, 1], [4, 1]],
  6: [[0, 0], [2, 0], [4, 0], [1, 1], [3, 1], [5, 1]],
  7: [[1, 0], [3, 0], [0, 1], [2, 1], [4, 1], [1, 2], [3, 2]],
  8: [[0, 0], [2, 0], [4, 0], [1, 1], [3, 1], [0, 2], [2, 2], [4, 2]],
  9: [[0, 0], [2, 0], [4, 0], [1, 1], [3, 1], [5, 1], [0, 2], [2, 2], [4, 2]],
  10: [[1, 0], [3, 0], [0, 1], [2, 1], [4, 1], [1, 2], [3, 2], [0, 3], [2, 3], [4, 3]],
  12: [[0, 0], [2, 0], [4, 0], [1, 1], [3, 1], [5, 1], [0, 2], [2, 2], [4, 2], [1, 3], [3, 3], [5, 3]],
};

// The first two boards are drawn by hand: they teach the game without words.
const HAND = [
  { room: 0, kinds: [0, 1], shape: S[3], cells: [{ f: "aa." }, { f: "abb" }, { f: "b.." }] },
  { room: 0, kinds: [0, 1, 2], shape: S[4], cells: [{ f: "ab." }, { f: "ca." }, { f: "bc." }, { f: "abc" }] },
];

// shape, kinds, things, empty slots at the front, layers per cell at most,
// and whether the obvious move-by-move play should be enough (true), must not be (false) or either (undefined).
const PLAN = [
  // l'armari
  null, null,
  { room: 0, shape: 4, kinds: 3, items: 12, free: 3, maxLayers: 1, needGreedy: true },
  { room: 0, shape: 5, kinds: 4, items: 15, free: 3, maxLayers: 1, needGreedy: true },
  { room: 0, shape: 6, kinds: 4, items: 18, free: 3, maxLayers: 1, needGreedy: true },
  { room: 0, shape: 7, kinds: 5, items: 21, free: 3, maxLayers: 1 },
  // la cuina
  { room: 1, shape: 6, kinds: 5, items: 21, free: 3, maxLayers: 1, needGreedy: true },
  { room: 1, shape: 7, kinds: 5, items: 24, free: 3, maxLayers: 1 },
  { room: 1, shape: 7, kinds: 6, items: 24, free: 3, maxLayers: 2 },
  { room: 1, shape: 8, kinds: 6, items: 27, free: 3, maxLayers: 2 },
  { room: 1, shape: 8, kinds: 6, items: 30, free: 3, maxLayers: 2 },
  { room: 1, shape: 9, kinds: 7, items: 30, free: 3, maxLayers: 2, needGreedy: false },
  // el bany
  { room: 2, shape: 8, kinds: 6, items: 30, free: 2, maxLayers: 2 },
  { room: 2, shape: 9, kinds: 6, items: 33, free: 3, maxLayers: 2 },
  { room: 2, shape: 9, kinds: 7, items: 33, free: 2, maxLayers: 2 },
  { room: 2, shape: 10, kinds: 7, items: 36, free: 3, maxLayers: 2 },
  { room: 2, shape: 10, kinds: 7, items: 39, free: 3, maxLayers: 2 },
  { room: 2, shape: 10, kinds: 7, items: 39, free: 2, maxLayers: 2, needGreedy: false },
  // l'estudi
  { room: 3, shape: 9, kinds: 7, items: 36, free: 2, maxLayers: 2 },
  { room: 3, shape: 10, kinds: 7, items: 39, free: 3, maxLayers: 2 },
  { room: 3, shape: 12, kinds: 7, items: 42, free: 3, maxLayers: 2 },
  { room: 3, shape: 10, kinds: 7, items: 42, free: 2, maxLayers: 3 },
  { room: 3, shape: 12, kinds: 7, items: 45, free: 3, maxLayers: 2 },
  { room: 3, shape: 12, kinds: 7, items: 45, free: 2, maxLayers: 2, needGreedy: false },
  // records i joguines
  { room: 4, shape: 10, kinds: 7, items: 42, free: 2, maxLayers: 3 },
  { room: 4, shape: 12, kinds: 7, items: 45, free: 3, maxLayers: 2 },
  { room: 4, shape: 12, kinds: 7, items: 45, free: 2, maxLayers: 3 },
  { room: 4, shape: 10, kinds: 7, items: 45, free: 2, maxLayers: 3 },
  { room: 4, shape: 12, kinds: 7, items: 48, free: 2, maxLayers: 3 },
  { room: 4, shape: 12, kinds: 7, items: 48, free: 2, maxLayers: 3, needGreedy: false },
];

const report = process.argv.includes("--report");
const levels = [];
const lines = [];

PLAN.forEach((p, i) => {
  if (!p) {
    const h = HAND[i];
    const level = { room: h.room, items: h.kinds.map((k) => ROOMS[h.room][k]), shape: h.shape, cells: h.cells.map((c) => ({ f: c.f, l: c.l || [] })) };
    const res = E.solve(level);
    if (!res.solved) throw new Error(`hand level ${i + 1} has no solution`);
    level.par = Math.min(res.moves.length, par(level) || Infinity);
    levels.push(level);
    lines.push(`${String(i + 1).padStart(2)}  hand      ${level.cells.length} cells  moves ${res.moves.length}  par ${level.par}`);
    return;
  }
  // Pick which of the room's things this board uses, then let the maker deal it.
  const pick = E.rng(1000 + i);
  const itemsList = E.shuffle(ROOMS[p.room].slice(), pick).slice(0, p.kinds);
  for (let seed = 1; seed < 400; seed++) {
    const out = E.generate({ ...p, shape: S[p.shape], itemsList }, (i + 1) * 7919 + seed);
    if (!out) continue;
    out.level.par = Math.min(out.solution.length, par(out.level) || Infinity);
    levels.push(out.level);
    const layers = out.level.cells.reduce((n, c) => n + c.l.length, 0);
    lines.push(`${String(i + 1).padStart(2)}  room ${p.room}  ${String(out.level.cells.length).padStart(2)} cells  ${p.kinds} kinds  ${String(p.items).padStart(2)} things  free ${p.free}  layers ${String(layers).padStart(2)}  moves ${String(out.solution.length).padStart(2)}  par ${String(out.level.par).padStart(2)}  search ${String(out.nodes).padStart(6)}  ${out.greedy ? "plain" : "needs thought"}`);
    return;
  }
  throw new Error(`could not make level ${i + 1}`);
});

console.log(lines.join("\n"));
if (!report) {
  const body = levels.map((l) => "  " + JSON.stringify(l)).join(",\n");
  const out = `/* Made by tools/levels.mjs — do not edit by hand. Every board here was solved by the engine. */\nwindow.RUSC_LEVELS = [\n${body}\n];\n`;
  writeFileSync(join(here, "../assets/js/rusc-levels.js"), out);
  console.log(`\nassets/js/rusc-levels.js: ${levels.length} levels, ${out.length} bytes`);
}
