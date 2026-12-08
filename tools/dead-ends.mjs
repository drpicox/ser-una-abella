// Can the game ever get stuck? Only a fold can't be undone, so a dead end
// would be a position, after some fold, from which the room can't be tidied.
// This tries every position with few cells left without a big piece (where
// there is least room to move), on the shape of every level in
// assets/js/rusc-levels.js, and asks the solver about each one.
//
// Usage: node tools/dead-ends.mjs        (up to 4 such cells: about 20 seconds)
//        node tools/dead-ends.mjs 5      (up to 5: many minutes)
//
// With the rule that a big piece trades places with the small things next
// door, none has been found: 2 to 4 cells on every shape, and 5 on the
// first four (2026-12-08).

import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const E = require(join(here, "../assets/js/rusc-engine.js"));
const LEVELS = require(join(here, "../assets/js/rusc-levels.js"));
const MAX = Number(process.argv[2] || 4);

const letter = (k) => String.fromCharCode(97 + k);
const combos = (list, k) => (k === 0 ? [[]] : list.flatMap((x, i) => combos(list.slice(i + 1), k - 1).map((c) => [x, ...c])));

// Every way to put three of each of `kinds` kinds of thing into `m` cells of
// three, with no cell holding three alike (they would have folded). Things of
// a kind are alike, so each kind fills the cells in order.
function fillings(m, kinds) {
  const out = new Set(), cells = Array.from({ length: m }, () => []), left = Array(kinds).fill(3);
  (function put(placed) {
    if (placed === kinds * 3) { out.add(cells.map((c) => c.slice().sort().join("")).join("|")); return; }
    const k = left.findIndex((x) => x > 0), ch = letter(k);
    const last = cells.reduce((at, c, i) => (c.includes(ch) ? i : at), -1);
    for (let c = Math.max(0, last); c < m; c++) {
      if (cells[c].length >= 3) continue;
      cells[c].push(ch); left[k]--;
      if (cells[c].filter((x) => x === ch).length < 3) put(placed + 1);
      cells[c].pop(); left[k]++;
    }
  })(0);
  return [...out].map((s) => s.split("|"));
}

let total = 0, stuck = 0, unsure = 0;
for (const [i, level] of LEVELS.entries()) {
  const N = level.at.length, nb = E.links(level.at), all = [...Array(N).keys()];
  for (let m = 2; m <= Math.min(MAX, N - 1); m++) {
    const kinds = m - 1, fills = fillings(m, kinds);
    let count = 0, bad = 0, maybe = 0, example = "";
    for (const bigCells of combos(all, N - m)) {
      const loose = all.filter((c) => !bigCells.includes(c));
      for (const f of fills) {
        const codes = Array(N).fill("");
        bigCells.forEach((c, j) => (codes[c] = String.fromCharCode(65 + kinds + j)));
        loose.forEach((c, j) => (codes[c] = f[j]));
        const res = E.solve(codes, nb, { weight: 3, budget: 200000 });
        count++;
        if (!res.solved) {
          if (res.exhausted) { bad++; example = example || codes.join(" "); } else maybe++;
        }
      }
    }
    total += count; stuck += bad; unsure += maybe;
    console.log(`${i + 1}. ${level.shape.padEnd(10)} ${m} cells without a big piece: ${count} positions, ${bad} dead ends, ${maybe} unsure${example ? "  e.g. " + example : ""}`);
  }
}
console.log(`${total} positions, ${stuck} dead ends, ${unsure} unsure`);
process.exitCode = stuck ? 1 : 0;
