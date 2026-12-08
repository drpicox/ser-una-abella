/* «El joc, integrat» — the page follows the game.

   rusc.js tells the page what happens (rusc:ready, rusc:level,
   rusc:win, bubbling from the game's mount) and the page can ask
   it to open a board (rusc:play). Here the page keeps the rooms
   beside the board and opens the book's ideas as the player wins.
   Load before rusc.js so it hears rusc:ready. If the game never
   starts, every idea is shown open: nothing stays hidden for good. */
(() => {
"use strict";

const SIZE = 6;   // levels per room
const TIPS = 12;  // one idea per level, then they repeat
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

const root = document.documentElement;
const rooms = [...document.querySelectorAll(".j-room[data-room]")];
const ideas = [...document.querySelectorAll(".j-idea[data-idea]")];
const counts = [...document.querySelectorAll("[data-ideas-count]")];
const pips = [...document.querySelectorAll(".j-progress__pips i")];

let mount = null;
let seen = false;
const state = { level: 0, reached: 0, bees: {} };

const fallback = setTimeout(() => { if (!seen) root.classList.remove("j-js"); }, 6000);

function take(d) {
  if (!d) return;
  if (Number.isInteger(d.reached)) state.reached = d.reached;
  if (d.bees) state.bees = d.bees;
  if (Number.isInteger(d.level)) state.level = d.level;
}

const won = (i) => i in state.bees;
const ideaOpen = (k) => Object.keys(state.bees).some((i) => +i % TIPS === k);

function render(fresh) {
  rooms.forEach((btn) => {
    const first = +btn.dataset.room * SIZE;
    let done = 0;
    btn.querySelectorAll(".j-pips i").forEach((pip, k) => {
      const i = first + k;
      if (won(i)) done++;
      pip.className = won(i) ? "is-done" : i === state.level ? "is-here" : "";
    });
    const open = first <= state.reached;
    const here = state.level >= first && state.level < first + SIZE;
    btn.disabled = !open;
    btn.classList.toggle("is-here", here);
    if (here) btn.setAttribute("aria-current", "step"); else btn.removeAttribute("aria-current");
    btn.querySelector(".j-room__state").textContent =
      !open ? "Tancada"
      : done === SIZE ? "Endreçada"
      : here ? "Hi ets ara"
      : done ? `${done} de 6`
      : `Nivells ${first + 1}–${first + SIZE}`;
  });

  let n = 0;
  let next = -1; // the first closed idea whose level can be played now
  ideas.forEach((li) => {
    const k = +li.dataset.idea;
    const got = ideaOpen(k);
    if (got) n++;
    const was = li.classList.contains("is-open");
    li.classList.toggle("is-open", got);
    li.classList.toggle("is-locked", !got);
    if (fresh && got && !was && !REDUCED) {
      li.classList.add("is-new");
      li.addEventListener("animationend", () => li.classList.remove("is-new"), { once: true });
    }
    if (!got && next < 0 && k <= state.reached) next = k;
  });
  ideas.forEach((li) => li.classList.toggle("is-next", +li.dataset.idea === next));
  counts.forEach((c) => { c.textContent = n; });
  pips.forEach((p, k) => p.classList.toggle("is-done", k < n));
}

function play(level) {
  mount = mount || document.querySelector("[data-rusc]");
  if (!mount) return;
  mount.dispatchEvent(new CustomEvent("rusc:play", { detail: { level } }));
  const frame = mount.closest(".frame") || mount;
  const box = frame.getBoundingClientRect();
  if (box.top < 0 || box.bottom > innerHeight) {
    frame.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: box.height > innerHeight ? "start" : "center" });
  }
  const canvas = mount.querySelector("canvas");
  if (canvas) canvas.focus({ preventScroll: true });
}

document.addEventListener("rusc:ready", (e) => { mount = e.target; seen = true; clearTimeout(fallback); root.classList.add("j-js"); take(e.detail); render(false); });
document.addEventListener("rusc:level", (e) => { mount = e.target; state.level = e.detail.level; if (seen) render(false); });
document.addEventListener("rusc:win", (e) => { take(e.detail); render(true); });

rooms.forEach((btn) => btn.addEventListener("click", () => {
  const first = +btn.dataset.room * SIZE;
  let level = first;
  for (let i = first; i < first + SIZE && i <= state.reached; i++) {
    if (!won(i)) { level = i; break; }
  }
  play(level);
}));

document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("[data-play]");
  if (b) play(+b.dataset.play);
});

render(false); // closed until the game says how far you got
})();
