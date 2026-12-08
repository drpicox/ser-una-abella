/* «El joc, integrat» — the page follows the game.

   rusc.js tells the page what happens (rusc:ready, rusc:level,
   rusc:win, bubbling from the game's mount) and the page can ask
   it to open a board (rusc:play). Here the page keeps the rooms
   beside the board and the book's ideas in step with the player.
   Load before rusc.js so it hears rusc:ready. */
(() => {
"use strict";

const SIZE = 6;   // levels per room
const TIPS = 12;  // one idea per level, then they repeat
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

const rooms = [...document.querySelectorAll(".j-room[data-room]")];
const ideas = [...document.querySelectorAll(".j-idea")];
const counts = [...document.querySelectorAll("[data-ideas-count]")];

let mount = null;
let seen = false;
const state = { level: 0, reached: 0, bees: {} };

function take(d) {
  if (!d) return;
  if (Number.isInteger(d.reached)) state.reached = d.reached;
  if (d.bees) state.bees = d.bees;
  if (Number.isInteger(d.level)) state.level = d.level;
}

function won(i) { return Boolean(state.bees[i]); }
function ideaOpen(k) { return Object.keys(state.bees).some((i) => +i % TIPS === k); }

function render(fresh) {
  rooms.forEach((btn) => {
    const r = +btn.dataset.room;
    const first = r * SIZE;
    let done = 0;
    btn.querySelectorAll(".j-room__comb i").forEach((pip, k) => {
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
      !open ? "Encara tancada"
      : done === SIZE ? "Endreçada"
      : here ? (done ? `Hi ets ara, ${done} de 6` : "Hi ets ara")
      : done ? `${done} de 6`
      : `Nivells ${first + 1}–${first + SIZE}`;
  });

  let n = 0;
  ideas.forEach((li, k) => {
    const got = ideaOpen(k);
    if (got) n++;
    const was = li.classList.contains("is-open");
    li.classList.toggle("is-open", got);
    li.classList.toggle("is-locked", !got);
    if (fresh && got && !was) li.classList.add("is-new");
    const b = li.querySelector("[data-play]");
    if (!b) return;
    // Ideas open in order, so only the next one has a way in.
    b.hidden = got || +b.dataset.play > state.reached;
  });
  counts.forEach((c) => { c.textContent = n; });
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

document.addEventListener("rusc:ready", (e) => { mount = e.target; seen = true; take(e.detail); render(false); });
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
  if (b && !b.disabled) play(+b.dataset.play);
});
})();
