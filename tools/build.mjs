// Writes the pages of the site from one template and the words in three languages:
//   index.html, es/index.html, en/index.html       (the book, with the game at the top)
//   joc/index.html, es/juego/index.html, en/game/index.html   (the game on its own)
//
// Usage:
//   node tools/build.mjs
//   SITE_URL=https://www.ser-una-abella.cat/ PREVIEW=0 node tools/build.mjs   (for the real domain)
//
// While PREVIEW is on (the default), pages ask search engines not to index them,
// so the preview on david-rodenas.com never competes with the real domain.

import { writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = (process.env.SITE_URL || "https://david-rodenas.com/ser-una-abella/").replace(/\/?$/, "/");
const PREVIEW = process.env.PREVIEW !== "0";
const YEAR = 2026;

const AMAZON = {
  caPaper: "https://www.amazon.es/dp/B0DRSQVJCK",
  caKindle: "https://www.amazon.es/dp/B0DRPLFBPH",
  esPaper: "https://www.amazon.es/dp/B0DRSQY62Q",
  enPaper: "https://www.amazon.es/dp/B0DRSPYVRX",
};
const MAIL = "hola@ser-una-abella.cat";

const PATHS = {
  ca: { home: "", game: "joc/" },
  es: { home: "es/", game: "es/juego/" },
  en: { home: "en/", game: "en/game/" },
};

const EDITIONS = {
  ca: { lang: "ca", title: "Ser una abella", sub: "Estratègies i exercicis per endreçar el teu rusc", img: "llibre-ca.jpg", buy: [["paper", AMAZON.caPaper], ["kindle", AMAZON.caKindle]] },
  es: { lang: "es", title: "Ser una abeja", sub: "Cuaderno de ejercicios para ordenar tu colmena", img: "llibre-es.jpg", buy: [["paper", AMAZON.esPaper]] },
  en: { lang: "en", title: "Be a Bee", sub: "Tips and Exercises to Organise your Hive", img: "llibre-en.jpg", buy: [["paper", AMAZON.enPaper]] },
};

const W = {
  ca: {
    locale: "ca_ES",
    title: "Ser una abella — Estratègies i exercicis per endreçar el teu rusc",
    gameTitle: "Endreça el rusc — el joc de Ser una abella",
    desc: "El llibre de Gemma Grau per endreçar casa teva i mantenir-la en ordre: les tres causes del desordre, els quatre pilars de l'ordre, cinc criteris de selecció, exercicis i plantilles. I un joc per endreçar el rusc.",
    gameDesc: "Ajunta tres coses iguals a la mateixa cel·la i fes mel. Un joc per endreçar el rusc, del llibre Ser una abella de Gemma Grau.",
    skip: "Salta al contingut",
    langName: { ca: "Català", es: "Castellano", en: "English" },
    langLabel: "Idioma",
    nav: [["#llibre", "El llibre"], ["#metode", "El mètode"], ["#autora", "L'autora"], ["#compra", "Compra'l"]],
    navBuy: "Compra'l",
    navLabel: "Seccions",
    heroTitle: ["Ser", "una", "abella"],
    heroSub: "Estratègies i exercicis per endreçar el teu rusc",
    heroLead: "Hi ha persones que neixen endreçades. Jo no. Tanmateix, per fi he aconseguit mantenir l'ordre dins el meu rusc. Vols saber el meu secret?",
    heroBy: "Gemma Grau, amb il·lustracions de Mariona Grau",
    ctaBuy: "Compra el llibre",
    ctaMore: "Què hi trobaràs",
    proof: "4,5 de 5 a Amazon",
    proofLabel: "Valoració mitjana: 4,5 de 5",
    fullGame: "Obre el joc a pantalla completa",
    noscript: "Per jugar a endreçar el rusc cal JavaScript.",
    bookH: "Endreça la teva casa, endreça la teva vida",
    bookP: [
      "Aquest llibre també es podria dir així. Però la metàfora de l'abella aporta una mirada diferent a totes aquelles idees sobre l'ordre que encara et costa aplicar.",
      "A dins hi trobaràs consells de sempre, el millor de la màgia japonesa, la calidesa de les <i lang=\"en\">home-makers</i> americanes i, sobretot, l'estructura del mètode de l'abella, amb moltes estratègies, exercicis pràctics i plantilles per completar.",
    ],
    bookH3: "Un llibre per fer, no només per llegir",
    bookP2: "Cada secció té exercicis per reflexionar sobre el que has llegit i fitxes de treball per aplicar les estratègies. En paper hi tens espai per fer els exercicis i omplir les plantilles directament al llibre, i il·lustracions per pintar. En digital, et recomanem un quadern a part per copiar-hi els exercicis i les fitxes.",
    coverAlt: "Portada del llibre Ser una abella, de Gemma Grau: fons groc de bresca, el títol en lletres negres i una abella",
    facts: [["Pàgines", "205"], ["Formats", "Paper i Kindle"], ["Idiomes", "Català, castellà i anglès"], ["Il·lustracions", "Mariona Grau"]],
    keysH: "Què hi descobriràs",
    keys: [["3", "causes del desordre"], ["4", "pilars de l'ordre"], ["5", "criteris de selecció"]],
    keysMore: "I una manera diferent de doblegar la roba. Conserva només allò que t'agrada i utilitzes, envolta't de les coses boniques que et fan feliç i aplica petits canvis que, amb el temps, faran una gran diferència.",
    beesH: "Sobre les persones i les abelles",
    beesFirst: "Jo no soc una abella i, quan acabis de llegir aquest llibre, tu tampoc ho seràs.",
    beesP: [
      "Tanmateix, m'agrada comparar les abelles, que volen de flor en flor i fan mel, amb les persones que mantenen el seu rusc ordenat i net. Això els permet viure amb més tranquil·litat i dedicar-se a altres activitats.",
      "L'abella és, doncs, una metàfora de ser ordenat, de tenir bons hàbits i d'aconseguir una vida més plena.",
    ],
    methodH: "Habilitats necessàries per ser una abella",
    steps: [
      ["Entendre l'ordre i el desordre", "Exercicis per reflexionar sobre els motius del desordre i sobre com aconseguir l'ordre, entendre la teva relació amb els objectes i analitzar les creences que t'impedeixen acomiadar-te d'alguns."],
      ["Crear l'ordre al teu rusc", "Sessions d'ordenació organitzades per estança i tipus d'objecte. Per a cada zona de la casa, una llista d'estratègies i una plantilla de seguiment."],
      ["Crear nous hàbits", "Ser ordenat també vol dir tenir bons hàbits i mantenir-los. Identifica quines tasques necessita el teu rusc i cada quant, i troba el millor moment per fer-les fins que siguin un hàbit."],
      ["Aprendre a fer mel", "Amb l'exercici de la roda de la vida analitzaràs cada àmbit vital i definiràs objectius per aconseguir la vida que vols i avançar en tot el que et proposis."],
    ],
    authorQuote: "Hi ha persones que neixen endreçades. Jo no.",
    authorP: [
      "La Gemma és una gran entusiasta de la millora contínua. Fa més de quinze anys que es dedica a la gestió de projectes informàtics: analitza processos de negoci per millorar-los amb reenginyeria de processos i desenvolupament d'aplicacions.",
      "Aplicar aquesta mateixa mirada a l'ordre i a les tasques de casa l'ha portat a provar mètodes i estratègies diversos per millorar els processos domèstics i, a més, a explicar a altres persones com fer-ho.",
    ],
    illustrator: "Les il·lustracions del llibre són de <strong>Mariona Grau</strong>.",
    buyH: "Compra'l",
    buyIntro: "El trobaràs a Amazon en català, en castellà i en anglès.",
    buyLabels: { paper: "Paper", kindle: "Kindle" },
    buyLabelsOther: { es: { paper: "Papel" }, en: { paper: "Paperback" } },
    langOf: { ca: "En català", es: "En castellano", en: "In English" },
    write: "Escriu a la Gemma:",
    small: `© ${YEAR} Gemma Grau. Il·lustracions del llibre: Mariona Grau. Objectes del joc: Fluent Emoji de Microsoft (llicència MIT). Lletres: Fira Sans i Literata (llicència OFL).`,
    backToBook: "Torna al llibre",
    gameBook: "Un joc del llibre <cite>Ser una abella</cite>, de Gemma Grau.",
    gameH1: "Endreça el rusc",
  },
  es: {
    locale: "es_ES",
    title: "Ser una abeja — Cuaderno de ejercicios para ordenar tu colmena",
    gameTitle: "Ordena la colmena — el juego de Ser una abeja",
    desc: "El libro de Gemma Grau para ordenar tu casa y mantenerla en orden: las tres causas del desorden, los cuatro pilares del orden, cinco criterios de selección, ejercicios y plantillas. Y un juego para ordenar la colmena.",
    gameDesc: "Junta tres cosas iguales en la misma celda y haz miel. Un juego para ordenar la colmena, del libro Ser una abeja de Gemma Grau.",
    skip: "Ir al contenido",
    langName: { ca: "Català", es: "Castellano", en: "English" },
    langLabel: "Idioma",
    nav: [["#llibre", "El libro"], ["#metode", "El método"], ["#autora", "La autora"], ["#compra", "Cómpralo"]],
    navBuy: "Cómpralo",
    navLabel: "Secciones",
    heroTitle: ["Ser", "una", "abeja"],
    heroSub: "Cuaderno de ejercicios para ordenar tu colmena",
    heroLead: "Hay personas que nacen ordenadas. Yo no. Sin embargo, por fin he conseguido mantener el orden en mi colmena. ¿Quieres saber mi secreto?",
    heroBy: "Gemma Grau, con ilustraciones de Mariona Grau",
    ctaBuy: "Compra el libro",
    ctaMore: "Qué encontrarás",
    proof: "",
    fullGame: "Abre el juego a pantalla completa",
    noscript: "Para jugar a ordenar la colmena hace falta JavaScript.",
    bookH: "Ordena tu casa, ordena tu vida",
    bookP: [
      "Este libro también podría llamarse así. Pero la metáfora de la abeja aporta una mirada distinta a todas esas ideas sobre el orden que todavía te cuesta aplicar.",
      "Dentro encontrarás consejos de siempre, lo mejor de la magia japonesa, la calidez de las <i lang=\"en\">home-makers</i> americanas y, sobre todo, la estructura del método de la abeja, con muchas estrategias, ejercicios prácticos y plantillas para completar.",
    ],
    bookH3: "Un libro para hacer, no solo para leer",
    bookP2: "Cada sección tiene ejercicios para reflexionar sobre lo que has leído y fichas de trabajo para aplicar las estrategias. En papel tienes espacio para hacer los ejercicios y completar las plantillas en el propio libro, e ilustraciones para colorear.",
    coverAlt: "Portada del libro Ser una abeja, de Gemma Grau: fondo amarillo de panal, el título en letras negras y una abeja",
    facts: [["Páginas", "205"], ["Formato", "Papel"], ["Idiomas", "Castellano, catalán e inglés"], ["Ilustraciones", "Mariona Grau"]],
    keysH: "Qué descubrirás",
    keys: [["3", "causas del desorden"], ["4", "pilares del orden"], ["5", "criterios de selección"]],
    keysMore: "Y una forma distinta de doblar la ropa. Conserva solo lo que te gusta y utilizas, rodéate de las cosas bonitas que te hacen feliz y aplica pequeños cambios que, con el tiempo, marcarán una gran diferencia.",
    beesH: "Sobre las personas y las abejas",
    beesFirst: "Yo no soy una abeja y, cuando termines de leer este libro, tú tampoco lo serás.",
    beesP: [
      "Aun así, me gusta comparar a las abejas, que vuelan de flor en flor y hacen miel, con las personas que mantienen su colmena ordenada y limpia. Eso les permite vivir con más tranquilidad y dedicarse a otras actividades.",
      "La abeja es, pues, una metáfora de ser ordenado, de tener buenos hábitos y de conseguir una vida más plena.",
    ],
    methodH: "Habilidades necesarias para ser una abeja",
    steps: [
      ["Entender el orden y el desorden", "Ejercicios para reflexionar sobre los motivos del desorden y sobre cómo conseguir el orden, comprender tu relación con los objetos y analizar las creencias que te impiden despedirte de algunos."],
      ["Crear orden en tu colmena", "Sesiones de orden organizadas por estancia y tipo de objeto. Para cada zona de la casa, una lista de estrategias y una plantilla de seguimiento."],
      ["Crear nuevos hábitos", "Ser ordenado también es tener buenos hábitos y mantenerlos. Identifica qué tareas necesita tu colmena y cada cuánto, y encuentra el mejor momento para hacerlas hasta que sean un hábito."],
      ["Aprender a hacer miel", "Con el ejercicio de la rueda de la vida analizarás cada ámbito vital y definirás objetivos para conseguir la vida que quieres y avanzar en todo lo que te propongas."],
    ],
    authorQuote: "Hay personas que nacen ordenadas. Yo no.",
    authorP: [
      "Gemma Grau es una gran entusiasta de la mejora continua. Hace más de quince años que se dedica a la gestión de proyectos informáticos: analiza procesos de negocio para mejorarlos mediante la reingeniería de procesos y el desarrollo de aplicaciones.",
      "Aplicar esa misma mirada al orden y a las tareas domésticas la ha llevado a probar distintos métodos y estrategias para mejorar los procesos de casa y, además, a explicar a otras personas cómo hacerlo.",
    ],
    illustrator: "Las ilustraciones del libro son de <strong>Mariona Grau</strong>.",
    buyH: "Cómpralo",
    buyIntro: "Lo encontrarás en Amazon en castellano, en catalán y en inglés.",
    buyLabels: { paper: "Papel", kindle: "Kindle" },
    buyLabelsOther: { ca: { paper: "Paper", kindle: "Kindle" }, en: { paper: "Paperback" } },
    langOf: { ca: "En catalán", es: "En castellano", en: "En inglés" },
    write: "Escribe a Gemma:",
    small: `© ${YEAR} Gemma Grau. Ilustraciones del libro: Mariona Grau. Objetos del juego: Fluent Emoji de Microsoft (licencia MIT). Tipografías: Fira Sans y Literata (licencia OFL).`,
    backToBook: "Volver al libro",
    gameBook: "Un juego del libro <cite>Ser una abeja</cite>, de Gemma Grau.",
    gameH1: "Ordena la colmena",
  },
  en: {
    locale: "en_GB",
    title: "Be a Bee — Tips and Exercises to Organise your Hive",
    gameTitle: "Tidy the hive — the Be a Bee game",
    desc: "Gemma Grau's book for tidying your home and keeping it that way: the three causes of clutter, the four pillars of order, five selection criteria, exercises and templates. And a game to tidy the hive.",
    gameDesc: "Put three of a kind in the same cell and make honey. A game to tidy the hive, from Gemma Grau's book Be a Bee.",
    skip: "Skip to content",
    langName: { ca: "Català", es: "Castellano", en: "English" },
    langLabel: "Language",
    nav: [["#llibre", "The book"], ["#metode", "The method"], ["#autora", "The author"], ["#compra", "Buy it"]],
    navBuy: "Buy it",
    navLabel: "Sections",
    heroTitle: ["Be", "a", "Bee"],
    heroSub: "Tips and Exercises to Organise your Hive",
    heroLead: "Some people are born tidy. I wasn't. Even so, I've finally managed to keep my hive in order. Want to know my secret?",
    heroBy: "Gemma Grau, illustrated by Mariona Grau",
    ctaBuy: "Buy the book",
    ctaMore: "What's inside",
    proof: "",
    fullGame: "Open the game full screen",
    noscript: "Tidying the hive needs JavaScript.",
    bookH: "Tidy your home, tidy your life",
    bookP: [
      "This book could have had that title too. But the bee metaphor brings a fresh way of looking at all those ideas about order you still find hard to put into practice.",
      "Inside you'll find time-honoured tips, the best of Japanese tidying magic, the warmth of American home-makers and, above all, the structure of the bee method, with plenty of strategies, practical exercises and templates to fill in.",
    ],
    bookH3: "A book to do, not just to read",
    bookP2: "Every section has exercises to reflect on what you've read and worksheets to put the strategies into practice. The paperback has room to do the exercises and fill in the templates right in the book, and illustrations to colour in.",
    coverAlt: "Cover of Be a Bee by Gemma Grau: a yellow honeycomb background, the title in black letters and a bee",
    facts: [["Pages", "205"], ["Format", "Paperback"], ["Languages", "English, Catalan and Spanish"], ["Illustrations", "Mariona Grau"]],
    keysH: "What you'll discover",
    keys: [["3", "causes of clutter"], ["4", "pillars of order"], ["5", "selection criteria"]],
    keysMore: "And a different way to fold your clothes. Keep only what you love and use, surround yourself with the beautiful things that make you happy, and make small changes that, over time, add up to a big difference.",
    beesH: "On people and bees",
    beesFirst: "I'm not a bee, and when you finish this book you won't be one either.",
    beesP: [
      "Still, I like to compare bees, flying from flower to flower and making honey, with people who keep their hive tidy and clean. It lets them live more calmly and give their time to other things.",
      "The bee, then, is a metaphor for being organised, having good habits and living a fuller life.",
    ],
    methodH: "Skills you need to be a bee",
    steps: [
      ["Understand order and clutter", "Exercises to reflect on what causes clutter and how to achieve order, understand your relationship with your belongings and look at the beliefs that stop you letting some of them go."],
      ["Create order in your hive", "Tidying sessions organised by room and type of object. For each area of the home, a list of strategies and a tracking template."],
      ["Build new habits", "Being organised also means having good habits and keeping them. Work out which tasks your hive needs and how often, and find the best moment for them until they become habits."],
      ["Learn to make honey", "With the wheel of life exercise you'll look at each area of your life and set goals to build the life you want and move forward in everything you set out to do."],
    ],
    authorQuote: "Some people are born tidy. I wasn't.",
    authorP: [
      "Gemma Grau is a great enthusiast of continuous improvement. For more than fifteen years she has worked in IT project management, analysing business processes to improve them through process re-engineering and software development.",
      "Bringing that same eye to order and household chores led her to try out many methods and strategies to improve how a home runs, and to explain to others how to do it.",
    ],
    illustrator: "The book is illustrated by <strong>Mariona Grau</strong>.",
    buyH: "Buy it",
    buyIntro: "You'll find it on Amazon in English, Catalan and Spanish.",
    buyLabels: { paper: "Paperback", kindle: "Kindle" },
    buyLabelsOther: { ca: { paper: "Paperback", kindle: "Kindle" }, es: { paper: "Paperback" } },
    langOf: { ca: "In Catalan", es: "In Spanish", en: "In English" },
    write: "Write to Gemma:",
    small: `© ${YEAR} Gemma Grau. Book illustrations: Mariona Grau. Game objects: Microsoft Fluent Emoji (MIT licence). Typefaces: Fira Sans and Literata (OFL).`,
    backToBook: "Back to the book",
    gameBook: "A game from the book <cite>Be a Bee</cite>, by Gemma Grau.",
    gameH1: "Tidy the hive",
  },
};

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const depth = (path) => path.split("/").filter(Boolean).length;
const up = (path) => "../".repeat(depth(path));

function head(lang, kind, path, base) {
  const t = W[lang];
  const title = kind === "home" ? t.title : t.gameTitle;
  const desc = kind === "home" ? t.desc : t.gameDesc;
  const alt = (l) => SITE + PATHS[l][kind];
  const og = SITE + `assets/img/og-${lang}.jpg`;
  const ed = EDITIONS[lang];
  const ld = kind === "home" ? `
<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Book",
    name: ed.title,
    alternateName: ed.sub,
    author: { "@type": "Person", name: "Gemma Grau" },
    illustrator: { "@type": "Person", name: "Mariona Grau" },
    inLanguage: lang,
    numberOfPages: 205,
    url: SITE + path,
    image: SITE + "assets/img/" + ed.img,
    workTranslation: Object.keys(EDITIONS).filter((l) => l !== lang).map((l) => ({ "@type": "Book", name: EDITIONS[l].title, inLanguage: l })),
  })}</script>` : "";
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${PREVIEW ? '<meta name="robots" content="noindex">\n' : ""}<link rel="canonical" href="${SITE + path}">
${Object.keys(PATHS).map((l) => `<link rel="alternate" hreflang="${l}" href="${alt(l)}">`).join("\n")}
<link rel="alternate" hreflang="x-default" href="${alt("ca")}">
<meta property="og:type" content="${kind === "home" ? "book" : "website"}">
<meta property="og:site_name" content="${esc(ed.title)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE + path}">
<meta property="og:image" content="${og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="${t.locale}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F2B94B">
<link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
<link rel="icon" href="${base}favicon.png" type="image/png" sizes="64x64">
<link rel="apple-touch-icon" href="${base}apple-touch-icon.png">
<link rel="preload" href="${base}assets/fonts/fira-sans-extra-condensed-800.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${base}assets/img/rusc-objectes.webp" as="image" type="image/webp">
<link rel="stylesheet" href="${base}assets/css/site.css">${ld}
</head>`;
}

function langs(lang, kind, base) {
  const t = W[lang];
  return `<nav class="langs" aria-label="${t.langLabel}">${Object.keys(PATHS).map((l) =>
    l === lang
      ? `<span aria-current="true" lang="${l}" title="${t.langName[l]}">${l.toUpperCase()}</span>`
      : `<a href="${base}${PATHS[l][kind]}" hreflang="${l}" lang="${l}" title="${t.langName[l]}">${l.toUpperCase()}</a>`).join("")}</nav>`;
}

function homePage(lang) {
  const t = W[lang];
  const path = PATHS[lang].home;
  const base = up(path);
  const ed = EDITIONS[lang];
  const order = [lang, ...Object.keys(EDITIONS).filter((l) => l !== lang)];
  const buyLabel = (l, k) => (l === lang ? t.buyLabels[k] : (t.buyLabelsOther[l] || {})[k] || t.buyLabels[k]);
  return `${head(lang, "home", path, base)}
<body>
<a class="skip" href="#contingut">${t.skip}</a>
<header class="top top--hero">
    <div class="wrap top__in">
      <a class="brand" href="./"><img src="${base}assets/img/abella.svg" alt="" width="120" height="100"><span>${ed.title}</span></a>
      <div class="nav">
        <nav class="nav__links" aria-label="${t.navLabel}">${t.nav.map(([h, s]) => `<a href="${h}">${s}</a>`).join("")}</nav>
        <a class="btn btn--ink nav__buy" href="#compra">${t.navBuy}</a>
        ${langs(lang, "home", base)}
      </div>
    </div>
</header>
<main id="contingut">
<div class="hero">
  <section class="wrap hero__in" aria-labelledby="titol">
    <div class="hero__head">
      <h1 class="hero__title" id="titol">${t.heroTitle.map((w) => `<span>${w}</span>`).join(" ")}</h1>
      <p class="hero__sub">${t.heroSub}</p>
    </div>
    <div class="hero__game">
      <div class="frame">
        <div data-rusc data-atlas="${base}assets/img/rusc-objectes.webp" data-method-href="#metode" data-buy-href="#compra"><noscript>${t.noscript}</noscript></div>
      </div>
      <p class="hero__full"><a href="${base}${PATHS[lang].game}">${t.fullGame}</a></p>
    </div>
    <div class="hero__body">
      <p class="hero__lead">${t.heroLead}</p>
      <p class="hero__by">${t.heroBy}</p>
      <p class="hero__cta"><a class="btn btn--ink" href="#compra">${t.ctaBuy}</a> <a class="btn btn--line" href="#llibre">${t.ctaMore}</a></p>
      ${t.proof ? `<p class="hero__proof"><span class="stars" role="img" aria-label="${t.proofLabel}">★★★★★</span> <span aria-hidden="true">${t.proof}</span></p>` : ""}
    </div>
  </section>
</div>

<section class="section book" id="llibre" aria-labelledby="llibre-t">
  <div class="wrap book__in">
    <figure class="book__cover"><img src="${base}assets/img/${ed.img}" width="348" height="500" alt="${esc(t.coverAlt)}" loading="lazy"></figure>
    <div class="book__text measure">
      <h2 id="llibre-t">${t.bookH}</h2>
      ${t.bookP.map((p) => `<p>${p}</p>`).join("\n      ")}
      <h3>${t.bookH3}</h3>
      <p>${t.bookP2}</p>
      <dl class="facts">${t.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
    </div>
  </div>
</section>

<section class="section keys" aria-labelledby="keys-t">
  <div class="wrap">
    <h2 id="keys-t">${t.keysH}</h2>
    <ul class="keys__list">${t.keys.map(([n, s]) => `<li><span class="hexnum" aria-hidden="true">${n}</span><span class="keys__label"><span class="visually-hidden">${n} </span>${s}</span></li>`).join("")}</ul>
    <p class="keys__more">${t.keysMore}</p>
  </div>
</section>

<section class="section bees" aria-labelledby="bees-t">
  <div class="wrap bees__in">
    <div class="bees__art" aria-hidden="true">
      <svg class="flight" viewBox="0 0 200 120" fill="none"><path d="M4 116C30 70 62 112 88 80s6-50 38-50 46 26 70-18" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 10"/></svg>
      <img src="${base}assets/img/abella.svg" alt="" width="120" height="100" loading="lazy">
    </div>
    <div class="measure">
      <h2 id="bees-t">${t.beesH}</h2>
      <p class="bees__first">${t.beesFirst}</p>
      ${t.beesP.map((p) => `<p>${p}</p>`).join("\n      ")}
    </div>
  </div>
</section>

<section class="section method" id="metode" aria-labelledby="metode-t">
  <div class="wrap">
    <h2 id="metode-t">${t.methodH}</h2>
    <ol class="steps">${t.steps.map(([h, p], i) => `
      <li class="step"><span class="hexnum" aria-hidden="true">${i + 1}</span><h3>${h}</h3><p>${p}</p></li>`).join("")}
    </ol>
  </div>
</section>

<section class="section author" id="autora" aria-labelledby="autora-t">
  <div class="wrap author__in">
    <blockquote class="author__quote"><p>${t.authorQuote}</p><footer>Gemma Grau</footer></blockquote>
    <div class="measure">
      <h2 id="autora-t">Gemma Grau</h2>
      ${t.authorP.map((p) => `<p>${p}</p>`).join("\n      ")}
      <p class="author__ill">${t.illustrator}</p>
    </div>
  </div>
</section>

<section class="section buy" id="compra" aria-labelledby="compra-t">
  <div class="wrap">
    <h2 id="compra-t">${t.buyH}</h2>
    <p class="buy__intro">${t.buyIntro}</p>
    <ul class="editions">${order.map((l) => {
      const e = EDITIONS[l];
      return `
      <li class="edition" lang="${l}">
        <img src="${base}assets/img/${e.img}" width="348" height="500" alt="" loading="lazy">
        <h3>${e.title}</h3>
        <p class="edition__sub">${e.sub}</p>
        <p class="edition__lang" lang="${lang}">${t.langOf[l]}</p>
        <p class="edition__buy">${e.buy.map(([k, href], i) => `<a class="btn ${i ? "btn--ghost" : "btn--honey"}" href="${href}" rel="noopener" lang="${lang}">${buyLabel(l, k)}</a>`).join(" ")}</p>
      </li>`;
    }).join("")}
    </ul>
  </div>
</section>
</main>

<footer class="foot">
  <div class="wrap foot__in">
    <div>
      <a class="brand" href="./"><img src="${base}assets/img/abella.svg" alt="" width="120" height="100"><span>${ed.title}</span></a>
      <p class="foot__mail">${t.write} <a href="mailto:${MAIL}">${MAIL}</a></p>
    </div>
    ${langs(lang, "home", base)}
    <p class="foot__small">${t.small}</p>
  </div>
</footer>
<script src="${base}assets/js/rusc-engine.js" defer></script>
<script src="${base}assets/js/rusc-levels.js" defer></script>
<script src="${base}assets/js/rusc.js" defer></script>
</body>
</html>
`;
}

function gamePage(lang) {
  const t = W[lang];
  const path = PATHS[lang].game;
  const base = up(path);
  const home = base + PATHS[lang].home;
  const ed = EDITIONS[lang];
  return `${head(lang, "game", path, base)}
<body class="page-game">
<header class="top">
  <div class="wrap top__in">
    <a class="brand" href="${home}"><img src="${base}assets/img/abella.svg" alt="" width="120" height="100"><span>${ed.title}</span></a>
    <div class="nav">
      <a class="btn btn--ink nav__buy nav__buy--always" href="${home}#compra">${t.navBuy}</a>
      ${langs(lang, "game", base)}
    </div>
  </div>
</header>
<main class="game-page">
  <h1 class="visually-hidden">${t.gameH1}</h1>
  <div class="frame">
    <div data-rusc data-atlas="${base}assets/img/rusc-objectes.webp" data-method-href="${home}#metode" data-buy-href="${home}#compra"><noscript>${t.noscript}</noscript></div>
  </div>
  <aside class="game-book">
    <img src="${base}assets/img/${ed.img}" width="348" height="500" alt="">
    <div><p>${t.gameBook}</p><a class="btn btn--ink" href="${home}">${t.backToBook}</a></div>
  </aside>
</main>
<script src="${base}assets/js/rusc-engine.js" defer></script>
<script src="${base}assets/js/rusc-levels.js" defer></script>
<script src="${base}assets/js/rusc.js" defer></script>
</body>
</html>
`;
}

// GitHub Pages answers every missing address with this page, at any depth,
// so its links and files go by full address.
function notFoundPage() {
  const say = {
    ca: ["Aquí no hi ha res", "Aquesta cel·la del rusc és buida.", "Torna a l'inici"],
    es: ["Aquí no hay nada", "Esta celda de la colmena está vacía.", "Vuelve al inicio"],
    en: ["Nothing here", "This cell of the hive is empty.", "Back to the start"],
  };
  return `<!doctype html>
<html lang="ca">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ser una abella</title>
<meta name="robots" content="noindex">
<link rel="icon" href="${SITE}favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${SITE}assets/css/site.css">
</head>
<body class="page-game">
<main class="lost">
  <img src="${SITE}assets/img/abella.svg" alt="" width="120" height="100">
  ${Object.keys(say).map((l) => `<section lang="${l}"><h1>${say[l][0]}</h1><p>${say[l][1]}</p><p><a class="btn btn--ink" href="${SITE + PATHS[l].home}">${say[l][2]}</a></p></section>`).join("\n  ")}
</main>
</body>
</html>
`;
}

function sitemap() {
  const urls = [];
  for (const kind of ["home", "game"]) {
    for (const l of Object.keys(PATHS)) {
      urls.push(`  <url>\n    <loc>${SITE + PATHS[l][kind]}</loc>\n${Object.keys(PATHS).map((o) => `    <xhtml:link rel="alternate" hreflang="${o}" href="${SITE + PATHS[o][kind]}"/>`).join("\n")}\n  </url>`);
    }
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`;
}

writeFileSync(join(ROOT, "404.html"), notFoundPage());
writeFileSync(join(ROOT, "sitemap.xml"), sitemap());
writeFileSync(join(ROOT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
writeFileSync(join(ROOT, ".nojekyll"), "");
console.log("wrote 404.html, sitemap.xml, robots.txt, .nojekyll");

for (const lang of Object.keys(PATHS)) {
  for (const [kind, make] of [["home", homePage], ["game", gamePage]]) {
    const dir = join(ROOT, PATHS[lang][kind]);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "index.html"), make(lang));
    console.log("wrote", PATHS[lang][kind] + "index.html");
  }
}
console.log(PREVIEW ? `preview build for ${SITE} (noindex)` : `final build for ${SITE}`);
