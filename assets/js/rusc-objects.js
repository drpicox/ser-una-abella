/* ===========================================================
   Endreça el rusc · the things you tidy, drawn

   Seven rooms of the house, in the order the book tidies them, and
   the things of each one. Every thing is a few shapes on a 100 × 100
   square, filled with its colour and outlined in ink, like the book's
   drawings once they have been coloured in. Each room has its own
   range of colours, so the things of a level go well together.

   Parts are [fill, path, options]. fill is a role: c (the thing's
   colour), d (darker), l (lighter), w (white), k (ink), n (none), or
   a colour like "#F5D6A8". Options: sw (line width, 4.5 by default),
   stroke (a role, ink by default, "n" for none), rule ("evenodd"),
   rot ([degrees, x, y]).

   Used by the game (window.RuscObjects: draw on a canvas) and by
   tools/build.mjs (module.exports: the same drawings as SVG).
   =========================================================== */

(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.RuscObjects = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const INK = "#1C1710";
  const WHITE = "#FFFBF2";
  const WOOD = "#F3D3A2";  // pencils and wooden spoons

  /* ── Shapes ───────────────────────────────────────────────── */

  const r1 = (v) => Math.round(v * 10) / 10;
  const circ = (cx, cy, r) => `M${r1(cx - r)} ${r1(cy)}a${r} ${r} 0 1 0 ${r1(2 * r)} 0a${r} ${r} 0 1 0 ${r1(-2 * r)} 0Z`;
  const ell = (cx, cy, rx, ry) => `M${r1(cx - rx)} ${r1(cy)}a${rx} ${ry} 0 1 0 ${r1(2 * rx)} 0a${rx} ${ry} 0 1 0 ${r1(-2 * rx)} 0Z`;
  function rect(x, y, w, h, r) {
    if (!r) return `M${x} ${y}h${w}v${h}h${-w}Z`;
    return `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
  }
  // A pointed leaf from (x, y), `len` long, pointing at `deg` degrees.
  function leaf(x, y, len, w, deg) {
    const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
    const p = (u, v) => `${r1(x + u * c - v * s)} ${r1(y + u * s + v * c)}`;
    return `M${p(0, 0)}C${p(len * 0.3, -w)} ${p(len * 0.75, -w * 0.9)} ${p(len, 0)}C${p(len * 0.75, w * 0.9)} ${p(len * 0.3, w)} ${p(0, 0)}Z`;
  }

  /* ── Colours ──────────────────────────────────────────────── */

  function mix(a, b, t) {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const m = (s) => Math.round(((pa >> s) & 255) + (((pb >> s) & 255) - ((pa >> s) & 255)) * t);
    return "#" + [m(16), m(8), m(0)].map((v) => v.toString(16).padStart(2, "0")).join("");
  }
  function tones(base) {
    return { c: base, d: mix(base, INK, 0.34), l: mix(base, "#FFFFFF", 0.52), w: WHITE, k: INK };
  }

  /* ── The rooms and their things ───────────────────────────── */

  const ROOMS = [
    {
      key: "roba",
      name: { ca: "Roba", es: "Ropa", en: "Clothes" },
      short: { ca: "Roba", es: "Ropa", en: "Clothes" },
      colours: ["#3D6FD6", "#2B3F7E", "#4F7FAE", "#93BDF2", "#6E86E0"],
      things: [
        {
          key: "samarreta",
          name: { ca: "samarreta de màniga curta", es: "camiseta de manga corta", en: "T-shirt" },
          parts: [
            ["c", "M37 15L22 20L8 35L20 47L28 41V86Q28 88 30 88H70Q72 88 72 86V41L80 47L92 35L78 20L63 15Q57 25 50 25Q43 25 37 15Z"],
            ["n", "M37 15Q43 30 50 30Q57 30 63 15", { sw: 4 }],
            ["l", rect(55, 44, 11, 11, 1.5), { sw: 3.5 }],
          ],
        },
        {
          key: "maniga-llarga",
          name: { ca: "samarreta de màniga llarga", es: "camiseta de manga larga", en: "long-sleeved top" },
          parts: [
            ["c", "M37 15L22 19L13 29L6 76L18 78L27 46V88H73V46L82 78L94 76L87 29L78 19L63 15Q57 24 50 24Q43 24 37 15Z", { stroke: "n" }],
            ["n", "M27 52H73M27 63H73M27 74H73M10 50L22 53M90 50L78 53", { stroke: "w", sw: 4.5 }],
            ["n", "M37 15L22 19L13 29L6 76L18 78L27 46V88H73V46L82 78L94 76L87 29L78 19L63 15Q57 24 50 24Q43 24 37 15Z"],
            ["n", "M37 15Q43 29 50 29Q57 29 63 15M7 70L18.7 72M93 70L81.3 72", { sw: 3.5 }],
          ],
        },
        {
          key: "pantalons",
          name: { ca: "pantalons", es: "pantalones", en: "trousers" },
          parts: [
            ["c", "M27 12H73L77 86Q77 89 74 89H57Q54 89 54 86L50 40L46 86Q46 89 43 89H26Q23 89 23 86Z"],
            ["d", "M27 12H73L73.6 22H26.4Z"],
            ["n", "M50 22V38M29 22Q36 24 38 33M71 22Q64 24 62 33", { sw: 3.5 }],
            ["n", "M24 80H45.5M54.5 80H76", { stroke: "l", sw: 3.5 }],
          ],
        },
        {
          key: "sostenidors",
          name: { ca: "sostenidors", es: "sujetador", en: "bra" },
          parts: [
            ["n", "M27 36L32 12M73 36L68 12", { sw: 4.5 }],
            ["d", "M9 60Q50 74 91 60L91 70Q50 84 9 70Z"],
            ["c", "M11 62C10 44 20 32 31 32C42 32 48 46 50 60C38 68 22 68 11 62Z"],
            ["c", "M89 62C90 44 80 32 69 32C58 32 52 46 50 60C62 68 78 68 89 62Z"],
            ["n", "M17 50Q24 44 31 46M83 50Q76 44 69 46", { stroke: "l", sw: 3.5 }],
            ["l", circ(50, 63, 3.6), { sw: 3 }],
          ],
        },
        {
          key: "calcotets",
          name: { ca: "calçotets", es: "calzoncillos", en: "boxer shorts" },
          parts: [
            ["c", "M18 24H82L86 76Q86 79 83 79L58 80Q55 80 54 77L50 58L46 77Q45 80 42 80L17 79Q14 79 14 76Z", { stroke: "n" }],
            ["w", [circ(29, 47, 3.2), circ(41, 54, 3.2), circ(62, 46, 3.2), circ(73, 55, 3.2), circ(31, 66, 3.2), circ(69, 68, 3.2), circ(52, 44, 3.2)].join(""), { stroke: "n" }],
            ["n", "M18 24H82L86 76Q86 79 83 79L58 80Q55 80 54 77L50 58L46 77Q45 80 42 80L17 79Q14 79 14 76Z"],
            ["w", "M18 24H82L82.8 34H17.2Z"],
            ["n", "M50 34V52", { sw: 3.5 }],
          ],
        },
      ],
    },
    {
      key: "complements",
      name: { ca: "Abrics, sabates i complements", es: "Abrigos, zapatos y complementos", en: "Coats, shoes and accessories" },
      short: { ca: "Abrics i sabates", es: "Abrigos y zapatos", en: "Coats and shoes" },
      colours: ["#B8783C", "#6E3F24", "#D9A066", "#B4472C", "#8C5A2E", "#A27B52"],
      things: [
        {
          key: "abric",
          name: { ca: "abric", es: "abrigo", en: "coat" },
          parts: [
            ["c", "M38 12L24 16L14 28L10 84Q10 86 12 86H22L25 48V90H75V48L78 86H88Q90 86 90 84L86 28L76 16L62 12L50 34Z"],
            ["d", "M38 12L33 27L43 31L50 34Z"],
            ["d", "M62 12L67 27L57 31L50 34Z"],
            ["n", "M50 34V90M38 12Q50 19 62 12M30 70H41M61 70H70", { sw: 3.5 }],
            ["k", circ(56, 47, 2.8) + circ(56, 60, 2.8), { stroke: "n" }],
          ],
        },
        {
          key: "sabates",
          name: { ca: "sabates", es: "zapatos", en: "shoes" },
          parts: [
            ["d", "M10 70H93Q96 78 89 80H33V84H13Q10 84 10 81Z"],
            ["c", "M12 71C10 58 14 50 22 48C28 47 33 51 39 50L50 46C55 45 58 47 61 51C68 57 80 60 88 63C93 65 94 69 92 71Z"],
            ["n", "M44 50L50 48M46 54L53 51M70 59Q66 65 69 71", { sw: 3 }],
            ["l", "M17 56Q19 52 24 51", { stroke: "l", sw: 3 }],
          ],
        },
        {
          key: "bambes",
          name: { ca: "bambes", es: "zapatillas", en: "trainers" },
          parts: [
            ["c", "M12 68C11 54 16 44 26 42L37 40C41 46 49 50 59 52L80 56C88 58 92 63 92 68Z"],
            ["n", "M28 63Q50 52 76 59", { stroke: "l", sw: 6 }],
            ["n", "M42 46L48 44M46 50L52 48M50 53L56 51", { stroke: "w", sw: 3 }],
            ["w", "M9 66H95Q96 76 89 80H16Q9 80 9 72Z"],
            ["n", "M10 73H94M12 52L18 46", { sw: 3 }],
          ],
        },
        {
          key: "bufanda",
          name: { ca: "bufanda", es: "bufanda", en: "scarf" },
          parts: [
            ["d", "M56 34L72 30L73 76L57 78Z"],
            ["n", "M59 78V85M63 77.6V84.6M67 77.2V84.2M71 76.8V83.8", { sw: 3 }],
            ["c", "M24 31C21 12 79 12 76 31L66 35C62 24 38 24 34 35Z"],
            ["c", "M30 30L46 34L44 84L28 82Z", { stroke: "n" }],
            ["n", "M29.5 48L45.3 51M29 60L44.9 63M28.5 72L44.5 74.5", { stroke: "l", sw: 4.5 }],
            ["n", "M30 30L46 34L44 84L28 82Z"],
            ["n", "M30 82.2V90M34 82.7V90.5M38 83.2V91M42 83.7V91.5", { sw: 3 }],
          ],
        },
        {
          key: "bossa",
          name: { ca: "bossa", es: "bolso", en: "handbag" },
          parts: [
            ["n", "M32 44C32 16 68 16 68 44", { sw: 10 }],
            ["n", "M32 44C32 16 68 16 68 44", { stroke: "d", sw: 4.5 }],
            ["c", "M16 42H84L90 84Q91 90 85 90H15Q9 90 10 84Z"],
            ["d", "M16 42H84L82 58Q50 68 18 58Z"],
            ["l", circ(50, 62, 4.2), { sw: 3 }],
          ],
        },
        {
          key: "barret",
          name: { ca: "barret", es: "sombrero", en: "hat" },
          parts: [
            ["d", ell(50, 68, 42, 11)],
            ["c", "M27 68C25 48 28 30 40 27Q50 32 60 27C72 30 75 48 73 68Q50 75 27 68Z"],
            ["k", "M26.2 57Q50 63 73.8 57L73.4 65Q50 71 26.6 65Z", { stroke: "n" }],
            ["n", "M42 30Q50 40 58 30", { sw: 3.5 }],
          ],
        },
      ],
    },
    {
      key: "bany",
      name: { ca: "Bany", es: "Baño", en: "Bathroom" },
      short: { ca: "Bany", es: "Baño", en: "Bathroom" },
      colours: ["#24A39C", "#6CCFC2", "#9EE2D2", "#1E737B", "#45B9D6"],
      things: [
        {
          key: "xampu",
          name: { ca: "xampú", es: "champú", en: "shampoo" },
          parts: [
            ["d", "M38 8H62Q64 8 64 10L65 22H35L36 10Q36 8 38 8Z"],
            ["c", "M30 22H70Q78 22 78 32V82Q78 92 68 92H32Q22 92 22 82V32Q22 22 30 22Z"],
            ["w", rect(30, 42, 40, 32, 5)],
            ["l", "M50 48C56 56 58 60 58 63C58 68 54 70 50 70C46 70 42 68 42 63C42 60 44 56 50 48Z", { sw: 3 }],
            ["n", "M28 31V40", { stroke: "w", sw: 4 }],
          ],
        },
        {
          key: "assecador",
          name: { ca: "assecador de cabells", es: "secador de pelo", en: "hairdryer" },
          parts: [
            ["c", "M36 50L50 49L60 86Q61 92 55 93L49 94Q45 94 44 90Z"],
            ["d", rect(48, 60, 7, 11, 2.5), { sw: 3 }],
            ["d", "M72 24L90 26Q92 26 92 28V44Q92 46 90 46L72 48Z"],
            ["c", "M14 35C14 22 22 16 34 16L70 20Q74 20 74 24V46Q74 50 70 50L34 54C22 54 14 47 14 35Z"],
            ["l", circ(31, 35, 11)],
            ["n", circ(31, 35, 4.5) + "M31 24V30M31 40V46M20 35H26M36 35H42", { sw: 3 }],
          ],
        },
        {
          key: "tovallola",
          name: { ca: "tovallola", es: "toalla", en: "towel" },
          parts: [
            ["c", "M14 36H86V80Q86 86 80 86H20Q14 86 14 80Z", { stroke: "n" }],
            ["n", "M14 66H86", { stroke: "w", sw: 5 }],
            ["n", "M14 74H86", { stroke: "d", sw: 3.5 }],
            ["n", "M14 36H86V80Q86 86 80 86H20Q14 86 14 80Z"],
            ["l", "M14 34Q14 20 26 20H74Q86 20 86 34Q86 44 74 44H26Q14 44 14 34Z"],
            ["n", "M24 32H76", { stroke: "w", sw: 3 }],
          ],
        },
        {
          key: "maquineta",
          name: { ca: "maquineta d'afaitar", es: "maquinilla de afeitar", en: "razor" },
          parts: [
            ["c", "M45 44H55L57 88Q57 94 50 94Q43 94 43 88Z"],
            ["n", "M44.2 56H55.8M44.6 66H55.4M44.9 76H55.1", { sw: 3 }],
            ["d", "M44 33H56L54 45H46Z"],
            ["l", rect(16, 12, 68, 22, 6)],
            ["n", "M21 23H79", { sw: 3 }],
          ],
        },
        {
          key: "raspall",
          name: { ca: "raspall de dents", es: "cepillo de dientes", en: "toothbrush" },
          parts: [
            ["d", rect(45, 8, 9, 62, 4.5), { rot: [-16, 50, 60] }],
            ["w", rect(54, 8, 11, 17, 2.5), { rot: [-16, 50, 60] }],
            ["n", "M54 13H65M54 18H65", { sw: 2.5, rot: [-16, 50, 60] }],
            ["c", "M26 50H74L70 89Q69 94 63 94H37Q31 94 30 89Z"],
            ["l", "M26 50H74L73.2 58H26.8Z", { sw: 3 }],
            ["n", "M34 62L36 84", { stroke: "w", sw: 3.5 }],
          ],
        },
      ],
    },
    {
      key: "cuina",
      name: { ca: "Cuina", es: "Cocina", en: "Kitchen" },
      short: { ca: "Cuina", es: "Cocina", en: "Kitchen" },
      colours: ["#C9432E", "#E5774B", "#F0A07E", "#E25A5A", "#A6402A", "#D9603B"],
      things: [
        {
          key: "paella",
          name: { ca: "paella", es: "sartén", en: "frying pan" },
          parts: [
            ["d", "M60 38L88 12Q92 8 95 12L96 14Q98 18 95 21L68 48Z"],
            ["k", circ(89.5, 15, 2.2), { stroke: "n" }],
            ["d", circ(38, 60, 32)],
            ["c", circ(38, 60, 24)],
            ["n", "M22 54A17 17 0 0 1 34 43", { stroke: "w", sw: 4 }],
          ],
        },
        {
          key: "olla",
          name: { ca: "olla", es: "olla", en: "pot" },
          parts: [
            ["d", "M20 50H9Q6 50 6 53V58Q6 61 9 61H20Z"],
            ["d", "M80 50H91Q94 50 94 53V58Q94 61 91 61H80Z"],
            ["c", "M19 42H81V80Q81 90 71 90H29Q19 90 19 80Z"],
            ["n", "M19 56H81", { stroke: "l", sw: 4 }],
            ["n", "M19 42H81V80Q81 90 71 90H29Q19 90 19 80Z"],
            ["d", "M13 42Q13 25 50 25Q87 25 87 42Z"],
            ["l", rect(43, 15, 14, 10, 3)],
          ],
        },
        {
          key: "plat",
          name: { ca: "plat", es: "plato", en: "plate" },
          parts: [
            ["c", circ(50, 50, 40)],
            ["l", circ(50, 50, 26)],
            ["w", Array.from({ length: 10 }, (_, i) => circ(50 + 33 * Math.cos((i * Math.PI) / 5), 50 + 33 * Math.sin((i * Math.PI) / 5), 2.6)).join(""), { stroke: "n" }],
            ["n", "M38 40A15 15 0 0 1 48 35", { stroke: "w", sw: 3.5 }],
          ],
        },
        {
          key: "got",
          name: { ca: "got", es: "vaso", en: "glass" },
          parts: [
            ["n", "M60 4L54 50", { sw: 8 }],
            ["n", "M60 4L54 50", { stroke: "w", sw: 3.5 }],
            ["l", "M25 14H75L69 88Q68 92 63 92H37Q32 92 31 88Z", { stroke: "n" }],
            ["c", "M29 46H71L68.8 86Q68 89 64 89H36Q32 89 31.2 86Z", { stroke: "n" }],
            ["n", "M25 14H75L69 88Q68 92 63 92H37Q32 92 31 88Z"],
            ["n", "M29 46H71", { sw: 3 }],
            ["n", "M33 22L31.5 38", { stroke: "w", sw: 4 }],
          ],
        },
        {
          key: "estris",
          name: { ca: "estris de cuina", es: "utensilios de cocina", en: "kitchen utensils" },
          parts: [
            ["n", "M38 56L30 24", { sw: 8 }],
            ["n", "M38 56L30 24", { stroke: WOOD, sw: 3.5 }],
            [WOOD, ell(28, 16, 7, 10), { rot: [-14, 28, 16] }],
            ["n", "M50 56L52 28", { sw: 8 }],
            ["n", "M50 56L52 28", { stroke: "d", sw: 3.5 }],
            ["l", rect(45, 8, 15, 20, 3), { rot: [4, 52, 18] }],
            ["n", "M50 13V23M55 13V23", { sw: 2.5, rot: [4, 52, 18] }],
            ["n", "M63 56L68 30M68 30C58 22 62 6 70 7C78 8 78 24 68 30M68 30C64 20 67 10 70 7", { sw: 3 }],
            ["c", "M26 52H74L71 88Q70 94 64 94H36Q30 94 29 88Z"],
            ["d", rect(23, 47, 54, 9, 3)],
          ],
        },
        {
          key: "tassa",
          name: { ca: "tassa", es: "taza", en: "mug" },
          parts: [
            ["c", "M68 40C90 40 90 74 68 74V66C80 64 80 48 68 48Z"],
            ["c", "M20 32H70V80Q70 90 60 90H30Q20 90 20 80Z"],
            ["w", "M45 53C45 47 37 47 37 53C37 59 45 63 45 66C45 63 53 59 53 53C53 47 45 47 45 53Z", { sw: 3 }],
            ["n", "M36 24C32 18 40 14 36 6M54 24C50 18 58 14 54 6", { sw: 3.5 }],
          ],
        },
      ],
    },
    {
      key: "documents",
      name: { ca: "Documents i llibres", es: "Documentos y libros", en: "Papers and books" },
      short: { ca: "Documents i llibres", es: "Documentos y libros", en: "Papers and books" },
      colours: ["#2E7D4F", "#7DB860", "#3E5D3A", "#9CC63F", "#5BA88A", "#A9C98A"],
      things: [
        {
          key: "llibre",
          name: { ca: "llibre", es: "libro", en: "book" },
          parts: [
            ["w", "M26 14H80Q84 14 84 18V84Q84 88 80 88H26Z"],
            ["n", "M80 22V82", { sw: 2.5 }],
            ["c", rect(16, 10, 62, 76, 4)],
            ["d", "M20 10H28V86H20Q16 86 16 82V14Q16 10 20 10Z"],
            ["l", rect(38, 26, 30, 14, 2), { sw: 3 }],
            ["n", "M40 52H66", { stroke: "l", sw: 3.5 }],
            ["l", "M60 86V97L64.5 93L69 97V86Z", { sw: 3 }],
          ],
        },
        {
          key: "llibreta",
          name: { ca: "llibreta", es: "libreta", en: "notebook" },
          parts: [
            ["c", rect(24, 8, 58, 84, 5), { stroke: "n" }],
            ["n", "M72 8V92", { stroke: "d", sw: 5 }],
            ["n", rect(24, 8, 58, 84, 5)],
            ["w", rect(36, 24, 28, 13, 2), { sw: 3 }],
            ["k", [16, 28, 40, 52, 64, 76, 88].map((y) => circ(30, y - 2, 1.9)).join(""), { stroke: "n" }],
            ["n", [16, 28, 40, 52, 64, 76, 88].map((y) => `M31 ${y - 2}C24 ${y - 6} 17 ${y - 3} 18 ${y + 1}C19 ${y + 4} 24 ${y + 3} 26 ${y + 1}`).join(""), { sw: 3 }],
          ],
        },
        {
          key: "ordinador",
          name: { ca: "ordinador portàtil", es: "ordenador portátil", en: "laptop" },
          parts: [
            ["d", rect(15, 12, 70, 52, 5)],
            ["l", rect(21, 18, 58, 40, 2), { sw: 3 }],
            ["n", "M29 29H62M29 38H55M29 47H59", { stroke: "c", sw: 4 }],
            ["c", "M5 66H95L98 76Q99 82 93 82H7Q1 82 2 76Z"],
            ["d", rect(42, 70, 16, 6, 2), { sw: 2.5 }],
          ],
        },
        {
          key: "llapis",
          name: { ca: "llapis de colors", es: "lápices de colores", en: "colouring pencils" },
          parts: [-17, 17, 0].flatMap((deg, i) => {
            const fill = ["d", "l", "c"][i];
            const o = { rot: [deg, 50, 90] };
            return [
              [fill, "M42 30H58V86Q58 92 52 92H48Q42 92 42 86Z", o],
              [WOOD, "M42 30L50 7L58 30Z", o],
              [fill, "M46.9 16L50 7L53.1 16Z", Object.assign({ sw: 2.5 }, o)],
              ["n", "M50 30V92", Object.assign({ sw: 2 }, o)],
            ];
          }),
        },
        {
          key: "ratoli",
          name: { ca: "ratolí", es: "ratón", en: "mouse" },
          parts: [
            ["n", "M50 30C50 18 56 12 66 12C76 12 80 8 82 2", { sw: 4 }],
            ["c", "M50 30C68 30 76 42 76 60C76 80 64 92 50 92C36 92 24 80 24 60C24 42 32 30 50 30Z"],
            ["n", "M50 30V54M24.4 54Q50 60 75.6 54", { sw: 3.5 }],
            ["d", rect(46.5, 36, 7, 12, 3), { sw: 3 }],
            ["n", "M31 66Q31 78 39 85", { stroke: "w", sw: 3.5 }],
          ],
        },
        {
          key: "carpeta",
          name: { ca: "carpeta de documents", es: "carpeta de documentos", en: "folder" },
          parts: [
            ["d", "M10 26Q10 22 14 22H34Q37 22 39 25L42 30H86Q90 30 90 34V84Q90 88 86 88H14Q10 88 10 84Z"],
            ["w", rect(18, 16, 60, 50, 2)],
            ["n", "M26 26H70M26 34H64M26 42H68", { stroke: "d", sw: 3 }],
            ["c", "M8 46Q8 42 12 42H88Q92 42 92 46L88 84Q88 88 84 88H16Q12 88 12 84Z"],
          ],
        },
      ],
    },
    {
      key: "personals",
      name: { ca: "Objectes personals", es: "Objetos personales", en: "Personal things" },
      short: { ca: "Objectes personals", es: "Objetos personales", en: "Personal things" },
      colours: ["#8E5BB8", "#5A3A7C", "#D867A8", "#B89BDB", "#C2417F", "#E9A2CB"],
      things: [
        {
          key: "foto",
          name: { ca: "fotografia", es: "fotografía", en: "photo" },
          parts: [
            ["w", rect(18, 10, 64, 80, 3), { rot: [-7, 50, 50] }],
            ["l", rect(25, 17, 50, 50), { sw: 3, rot: [-7, 50, 50] }],
            ["c", "M25 67V56Q38 42 50 54Q60 45 75 56V67Z", { sw: 3, rot: [-7, 50, 50] }],
            ["d", circ(63, 31, 6), { sw: 3, rot: [-7, 50, 50] }],
            ["n", "M31 78H58", { stroke: "l", sw: 3.5, rot: [-7, 50, 50] }],
          ],
        },
        {
          key: "camera",
          name: { ca: "càmera de fotos", es: "cámara de fotos", en: "camera" },
          parts: [
            ["d", rect(19, 22, 10, 7, 2), { sw: 3 }],
            ["c", "M12 34Q12 28 18 28H30L35 20H65L70 28H82Q88 28 88 34V78Q88 84 82 84H18Q12 84 12 78Z", { stroke: "n" }],
            ["d", "M12 46H88V70H12Z", { stroke: "n" }],
            ["n", "M12 34Q12 28 18 28H30L35 20H65L70 28H82Q88 28 88 34V78Q88 84 82 84H18Q12 84 12 78Z"],
            ["w", rect(70, 33, 11, 7, 2), { sw: 3 }],
            ["l", circ(50, 57, 20)],
            ["k", circ(50, 57, 12.5), { stroke: "n" }],
            ["w", circ(45.5, 52.5, 3.6), { stroke: "n" }],
          ],
        },
        {
          key: "arracades",
          name: { ca: "arracades", es: "pendientes", en: "earrings" },
          parts: [30, 70].flatMap((x) => [
            ["n", `M${x} 12C${x - 9} 12 ${x - 9} 25 ${x} 26`, { sw: 3.5 }],
            ["l", circ(x, 31, 4.4), { sw: 3 }],
            ["c", `M${x} 38C${x + 12} 52 ${x + 14} 66 ${x} 80C${x - 14} 66 ${x - 12} 52 ${x} 38Z`],
            ["n", `M${x - 5} 55Q${x - 6} 63 ${x - 2} 69`, { stroke: "w", sw: 3 }],
          ]),
        },
        {
          key: "polsera",
          name: { ca: "polsera", es: "pulsera", en: "bracelet" },
          parts: [
            ["n", ell(50, 50, 34, 30), { stroke: "d", sw: 4 }],
            ...Array.from({ length: 12 }, (_, i) => {
              const a = (i * Math.PI) / 6 + Math.PI / 12;
              return [i % 2 ? "l" : "c", circ(50 + 34 * Math.cos(a), 50 + 30 * Math.sin(a), 7.2), { sw: 3.5 }];
            }),
            ["c", "M50 90C50 86 44 86 44 90C44 94 50 97 50 99C50 97 56 94 56 90C56 86 50 86 50 90Z", { sw: 3 }],
          ],
        },
        {
          key: "rellotge",
          name: { ca: "rellotge", es: "reloj", en: "watch" },
          parts: [
            ["d", rect(38, 4, 24, 30, 4)],
            ["d", rect(38, 66, 24, 30, 4)],
            ["k", circ(50, 80, 2) + circ(50, 88, 2), { stroke: "n" }],
            ["c", rect(72, 45, 7, 10, 2), { sw: 3 }],
            ["c", circ(50, 50, 24)],
            ["w", circ(50, 50, 17)],
            ["n", "M50 50V38M50 50L58 55", { sw: 3.5 }],
          ],
        },
        {
          key: "ulleres",
          name: { ca: "ulleres", es: "gafas", en: "glasses" },
          parts: [
            ["n", "M12 45L3 37M88 45L97 37", { sw: 4.5 }],
            ["l", circ(29, 52, 16), { stroke: "n" }],
            ["l", circ(71, 52, 16), { stroke: "n" }],
            ["c", circ(29, 52, 20) + circ(29, 52, 15), { rule: "evenodd" }],
            ["c", circ(71, 52, 20) + circ(71, 52, 15), { rule: "evenodd" }],
            ["n", "M44 47Q50 40 56 47", { sw: 9 }],
            ["n", "M44 47Q50 40 56 47", { stroke: "c", sw: 4 }],
            ["n", "M21 47Q23 42 28 41M63 47Q65 42 70 41", { stroke: "w", sw: 3 }],
          ],
        },
      ],
    },
    {
      key: "decoracio",
      name: { ca: "Decoració", es: "Decoración", en: "Decoration" },
      short: { ca: "Decoració", es: "Decoración", en: "Decoration" },
      colours: ["#F0B739", "#9E9A2C", "#C98A2E", "#E5A93A", "#C79040", "#E6B95C", "#DD9A1E"],
      things: [
        {
          key: "espelma",
          name: { ca: "espelma", es: "vela", en: "candle" },
          parts: [
            ["c", "M30 38H70V86Q70 92 64 92H36Q30 92 30 86Z"],
            ["l", "M56 40Q56 55 60 55Q64 55 64 45V40Z", { sw: 3 }],
            ["l", ell(50, 38, 20, 6)],
            ["n", "M50 33V24", { sw: 3 }],
            ["#FF9A2B", "M50 3C58 12 60 20 50 25C40 20 42 12 50 3Z", { sw: 3.5 }],
            ["#FFE7A0", "M50 12C54 17 54 21 50 23C46 21 46 17 50 12Z", { stroke: "n" }],
          ],
        },
        {
          key: "planta",
          name: { ca: "planta", es: "planta", en: "plant" },
          parts: [
            ["d", leaf(50, 52, 44, 10, -90)],
            ["c", leaf(46, 54, 40, 10, -132)],
            ["c", leaf(54, 54, 40, 10, -48)],
            ["d", leaf(44, 56, 34, 9, -170)],
            ["d", leaf(56, 56, 34, 9, -10)],
            ["n", "M50 52V16M46 54L20 25M54 54L80 25", { sw: 2.5 }],
            ["#C77B33", "M28 54H72L66 90Q65 94 60 94H40Q35 94 34 90Z"],
            ["#A9632A", rect(25, 49, 50, 10, 3)],
          ],
        },
        {
          key: "tauleta",
          name: { ca: "tauleta de nit", es: "mesita de noche", en: "bedside table" },
          parts: [
            ["d", "M22 76H30L28 92H24Z"],
            ["d", "M70 76H78L76 92H72Z"],
            ["c", rect(17, 36, 66, 41)],
            ["n", "M17 57H83", { sw: 3.5 }],
            ["k", circ(50, 47, 3.2) + circ(50, 67, 3.2), { stroke: "n" }],
            ["d", rect(11, 27, 78, 10, 3)],
          ],
        },
        {
          key: "lampada",
          name: { ca: "làmpada", es: "lámpara", en: "lamp" },
          parts: [
            ["d", rect(46, 50, 8, 28)],
            ["d", "M30 82Q30 77 35 77H65Q70 77 70 82V86Q70 91 65 91H35Q30 91 30 86Z"],
            ["c", "M32 10H68L84 50Q84 53 81 53H19Q16 53 16 50Z"],
            ["n", "M24 33H76", { stroke: "l", sw: 4 }],
            ["n", "M64 53V61", { sw: 2.5 }],
            ["k", circ(64, 63.5, 2.6), { stroke: "n" }],
          ],
        },
        {
          key: "quadre",
          name: { ca: "quadre", es: "cuadro", en: "picture" },
          parts: [
            ["n", "M30 18L50 6L70 18", { sw: 3 }],
            ["k", circ(50, 6, 2.6), { stroke: "n" }],
            ["d", rect(9, 18, 82, 68, 3)],
            ["w", rect(18, 27, 64, 50), { sw: 3 }],
            ["l", "M24 77A16 16 0 0 1 56 77Z", { sw: 3 }],
            ["c", circ(66, 42, 8), { sw: 3 }],
            ["n", "M40 77V61", { sw: 2.5 }],
          ],
        },
        {
          key: "capsa",
          name: { ca: "capsa", es: "caja", en: "box" },
          parts: [
            ["c", rect(14, 42, 72, 47, 3)],
            ["d", rect(10, 30, 80, 16, 3)],
            ["k", ell(50, 38, 9, 2.6), { stroke: "n" }],
            ["w", rect(38, 57, 24, 15, 2), { sw: 3 }],
            ["n", "M43 64.5H57", { sw: 2.5 }],
          ],
        },
        {
          key: "coixi",
          name: { ca: "coixí", es: "cojín", en: "cushion" },
          parts: [
            ["c", "M13 19Q50 29 87 19Q78 50 87 81Q50 71 13 81Q22 50 13 19Z"],
            ["l", "M50 33L64.7 41.5V58.5L50 67L35.3 58.5V41.5Z", { sw: 3 }],
            ["d", circ(50, 50, 4), { sw: 2.5 }],
            ["n", "M13 19L7 14M87 19L93 14M13 81L7 86M87 81L93 86", { sw: 3.5 }],
          ],
        },
      ],
    },
  ];

  /* ── Drawing ──────────────────────────────────────────────── */

  const cache = new Map();
  function path2d(d) {
    let p = cache.get(d);
    if (!p) { p = new Path2D(d); cache.set(d, p); }
    return p;
  }
  const colourOf = (role, t) => (role && role[0] === "#" ? role : t[role] || INK);

  // Draws a thing centred on (x, y), `size` pixels across.
  function draw(ctx, room, index, x, y, size, opts) {
    const r = ROOMS[room], thing = r.things[index];
    const t = (opts && opts.tones) || tones(r.colours[index]);
    const k = size / 100;
    ctx.save();
    ctx.translate(x - size / 2, y - size / 2);
    ctx.scale(k, k);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    for (const [fill, d, o] of thing.parts) {
      const opt = o || {};
      if (opt.rot) {
        ctx.save();
        ctx.translate(opt.rot[1], opt.rot[2]);
        ctx.rotate((opt.rot[0] * Math.PI) / 180);
        ctx.translate(-opt.rot[1], -opt.rot[2]);
      }
      const p = path2d(d);
      if (fill !== "n") { ctx.fillStyle = colourOf(fill, t); ctx.fill(p, opt.rule || "nonzero"); }
      const stroke = opt.stroke || "k";
      if (stroke !== "n") {
        ctx.lineWidth = opt.sw || 4.5;
        ctx.strokeStyle = colourOf(stroke, t);
        ctx.stroke(p);
      }
      if (opt.rot) ctx.restore();
    }
    ctx.restore();
  }

  // The same drawing as SVG markup (no <svg> around it), for pages.
  function svg(room, index) {
    const r = ROOMS[room], thing = r.things[index];
    const t = tones(r.colours[index]);
    return thing.parts.map(([fill, d, o]) => {
      const opt = o || {};
      const stroke = opt.stroke || "k";
      const attrs = [
        `d="${d}"`,
        `fill="${fill === "n" ? "none" : colourOf(fill, t)}"`,
        stroke === "n" ? "" : `stroke="${colourOf(stroke, t)}" stroke-width="${opt.sw || 4.5}"`,
        opt.rule ? `fill-rule="${opt.rule}"` : "",
        opt.rot ? `transform="rotate(${opt.rot.join(" ")})"` : "",
      ].filter(Boolean);
      return `<path ${attrs.join(" ")}/>`;
    }).join("");
  }

  return { ROOMS, INK, WHITE, tones, mix, draw, svg };
});
