// Writes the pages of the site from one template and the words in three languages:
//   index.html, es/index.html, en/index.html       (the book, with the game at the top)
//   joc/index.html, es/juego/index.html, en/game/index.html   (the game on its own)
//
// Usage:
//   node tools/build.mjs
//   SITE_URL=https://www.ser-una-abella.cat/ PREVIEW=0 node tools/build.mjs   (for the real domain)
//   NEWSLETTER_URL=https://… NEWSLETTER_FIELD=email node tools/build.mjs     (the newsletter's sign-up form)
//
// While PREVIEW is on (the default), pages ask search engines not to index them,
// so the preview on david-rodenas.com never competes with the real domain.
//
// The words on the page are the book's own: the texts Gemma Grau wrote for the
// book's page on Amazon, and the headings of the book. The page tells what the
// book is about without telling what each section says.

import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = (process.env.SITE_URL || "https://david-rodenas.com/ser-una-abella/").replace(/\/?$/, "/");
const PREVIEW = process.env.PREVIEW !== "0";
const YEAR = 2026;

// A file's address with a fingerprint of what it holds: assets/css/site.css?v=1a2b3c4d5e.
// GitHub Pages lets browsers keep every file for 10 minutes, so after a change a
// reload could bring the new page with the old styles or the old game. A new
// fingerprint is a new address, and the browser has to fetch it.
const fp = (file) => `${file}?v=${createHash("sha256").update(readFileSync(join(ROOT, file))).digest("hex").slice(0, 10)}`;

const AMAZON = {
  caPaper: "https://www.amazon.es/dp/B0DRSQVJCK",
  caKindle: "https://www.amazon.es/dp/B0DRPLFBPH",
  esPaper: "https://www.amazon.es/dp/B0DRSQY62Q",
  enPaper: "https://www.amazon.es/dp/B0DRSPYVRX",
};
const MAIL = "hola@ser-una-abella.cat";

// The newsletter. Until there is a mailing-list service, the form writes an
// email to MAIL asking to join; with NEWSLETTER_URL it posts to that service's
// sign-up address instead, with the address in the field NEWSLETTER_FIELD.
const NEWSLETTER = { url: process.env.NEWSLETTER_URL || "", field: process.env.NEWSLETTER_FIELD || "email" };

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
    desc: "El llibre de Gemma Grau per endreçar casa teva i mantenir-la en ordre: les tres causes del desordre, els quatre pilars de l'ordre, els cinc criteris de selecció, sessions d'ordenació per estances, exercicis i plantilles. I un joc per endreçar el rusc.",
    gameDesc: "Ajunta tres coses iguals en una cel·la i endreça el rusc, de la roba a la decoració. Un joc del llibre Ser una abella de Gemma Grau.",
    skip: "Salta al contingut",
    langName: { ca: "Català", es: "Castellano", en: "English" },
    langLabel: "Idioma",
    nav: [["#llibre", "El llibre"], ["#ordre", "L'ordre"], ["#metode", "Les sessions"], ["#autora", "L'autora"]],
    navBuy: "Compra'l",
    navLabel: "Seccions",
    heroTitle: ["Ser", "una", "abella"],
    heroSub: "Estratègies i exercicis per endreçar el teu rusc",
    heroLead: "Hi ha persones que neixen endreçades. Jo no. Tanmateix, per fi he aconseguit mantenir l'ordre dins el meu rusc. Vols saber el meu secret?",
    heroBy: "Gemma Grau, amb il·lustracions de Mariona Grau",
    proof: "4,5 de 5 a Amazon",
    proofLabel: "Valoració mitjana: 4,5 de 5",
    ctaBuy: "Compra el llibre",
    ctaMore: "Què hi trobaràs",
    gameCaption: "Endreça el rusc com proposa el llibre: set nivells, de la roba a la decoració.",
    fullGame: "Juga a pantalla completa",
    noscript: "Per jugar a endreçar el rusc cal JavaScript.",
    beesH: "Sobre les persones i les abelles",
    beesFirst: "Jo no soc una abella i, quan acabis de llegir aquest llibre, tu tampoc ho seràs.",
    beesP: [
      "Tanmateix, m'agrada comparar les abelles, que volen de flor en flor i fan mel, amb les persones que mantenen els seus ruscs ordenats i nets. Això els permet viure amb més tranquil·litat i dedicar-se a altres activitats.",
      "L'abella és, doncs, una metàfora de ser ordenat, tenir bons hàbits i aconseguir una vida més plena.",
    ],
    skillsH: "Habilitats necessàries per ser una abella",
    skills: [
      ["Entendre l'ordre i el desordre", "Proposta d'exercicis que et faran reflexionar sobre els motius que produeixen el desordre, sobre com aconseguir l'ordre, comprendre la relació amb els teus objectes i analitzar les creences que t'impedeixen acomiadar-te d'alguns d'ells."],
      ["Crear l'ordre al teu rusc", "Proposta de diverses sessions d'ordenació, organitzades per estança i tipus d'objecte. Per facilitar-te aquestes sessions, trobaràs, per a cada zona de la casa, una llista d'estratègies i una plantilla de seguiment."],
      ["Crear nous hàbits", "Ser ordenat implica també tenir bons hàbits i mantenir-los al llarg del temps. Per aconseguir-ho, cal identificar quines són les tasques i amb quina freqüència s'han de fer al teu rusc, així com determinar el millor moment per dur-les a terme i consolidar l'hàbit."],
      ["Aprendre a fer mel", "Mitjançant l'exercici de la roda de la vida, podràs analitzar cada un dels teus àmbits vitals i definir objectius per aconseguir la vida que desitges i avançar en tot allò que et proposis."],
    ],
    keys: [["3", "causes del desordre"], ["4", "pilars de l'ordre"], ["5", "criteris de selecció"], ["6", "creences que et fan guardar coses"]],
    keysMore: "Tot això és al llibre, amb exercicis per aplicar-ho al teu rusc.",
    sessionsH: "Les sessions, en l'ordre del llibre",
    sessions: ["Roba per sortir al carrer", "Roba interior, roba d'esport i roba d'estar pel rusc", "Abrics, sabates i complements", "Bany i articles de cura i higiene", "Cuina i rebost", "Sala d'estar, menjador i altres estances", "Rebedor", "Documents, apunts i fotografies", "Arxius digitals i fotografies digitals", "Objectes personals", "Trasters, garatges i ruscs aliens"],
    phases: "Cada sessió dura unes dues hores i segueix les tres fases del mètode de l'abella: planificació, execució i tancament.",
    gameFollows: "El joc de dalt de tot segueix aquest ordre.",
    gamePlay: "Juga-hi",
    bookH: "Aquest llibre és interactiu!",
    bookP: [
      "Tot i la comoditat i la immediatesa del llibre digital, els llibres en paper adquireixen un sentit especial quan contribueixen a enriquir l'experiència de lectura. A cada secció hi ha exercicis pràctics que permeten reflexionar sobre els conceptes presentats, així com fitxes de treball per aplicar les estratègies apreses.",
      "En la versió en paper, hi ha espai lliure per fer els exercicis i completar les plantilles directament al llibre, a més d'il·lustracions per pintar. En canvi, en la versió digital és recomanable utilitzar un suport addicional per copiar els exercicis, taules i fitxes abans de completar-los.",
    ],
    flowerAlt: "La flor de l'índex del llibre, dibuixada per Mariona Grau, amb dos pètals pintats de color mel",
    facts: [["Pàgines", "205"], ["Formats", "Paper i Kindle"], ["Idiomes", "Català, castellà i anglès"], ["Il·lustracions", "Mariona Grau"]],
    bookBuy: "Compra'l en paper",
    authorQuote: "Hi ha persones que neixen endreçades. Jo no.",
    authorP: [
      "La Gemma és una gran entusiasta de la millora contínua. Fa més de quinze anys que es dedica a la gestió de projectes informàtics: analitza processos de negoci per millorar-los amb reenginyeria de processos i desenvolupament d'aplicacions.",
      "Aplicar aquesta mateixa mirada a l'ordre i a les tasques de casa l'ha portat a provar mètodes i estratègies diversos per millorar els processos domèstics i, a més, a explicar a altres persones com fer-ho.",
    ],
    illustrator: "Les il·lustracions del llibre són de <strong>Mariona Grau</strong>.",
    newsH: "Rep idees per mantenir l'ordre",
    newsP: "Apunta't al butlletí de <cite>Ser una abella</cite>: de tant en tant, idees per mantenir el rusc endreçat i les novetats del llibre.",
    newsLabel: "El teu correu electrònic",
    newsButton: "Subscriu-m'hi",
    newsSmall: "Te'n pots donar de baixa quan vulguis.",
    newsSubject: "Vull rebre el butlletí de Ser una abella",
    buyH: "Compra'l",
    buyIntro: "El trobaràs a Amazon en català, en castellà i en anglès.",
    buyLabels: { paper: "Paper", kindle: "Kindle" },
    buyLabelsOther: { es: { paper: "Papel" }, en: { paper: "Paperback" } },
    langOf: { ca: "En català", es: "En castellà", en: "En anglès" },
    write: "Escriu a la Gemma:",
    small: `© ${YEAR} Gemma Grau. Il·lustracions: Mariona Grau. Lletres: Fira Sans i Literata (llicència OFL).`,
    backToBook: "Torna al llibre",
    gameBook: "Un joc del llibre <cite>Ser una abella</cite>, de Gemma Grau.",
    gameH1: "Endreça el rusc",
  },
  es: {
    locale: "es_ES",
    title: "Ser una abeja — Cuaderno de ejercicios para ordenar tu colmena",
    gameTitle: "Ordena la colmena — el juego de Ser una abeja",
    desc: "El libro de Gemma Grau para ordenar tu casa y mantenerla en orden: las tres causas del desorden, los cuatro pilares del orden, los cinco criterios de selección, sesiones de orden por estancias, ejercicios y plantillas. Y un juego para ordenar la colmena.",
    gameDesc: "Junta tres cosas iguales en una celda y ordena la colmena, de la ropa a la decoración. Un juego del libro Ser una abeja de Gemma Grau.",
    skip: "Ir al contenido",
    langName: { ca: "Català", es: "Castellano", en: "English" },
    langLabel: "Idioma",
    nav: [["#llibre", "El libro"], ["#ordre", "El orden"], ["#metode", "Las sesiones"], ["#autora", "La autora"]],
    navBuy: "Cómpralo",
    navLabel: "Secciones",
    heroTitle: ["Ser", "una", "abeja"],
    heroSub: "Cuaderno de ejercicios para ordenar tu colmena",
    heroLead: "Hay personas que nacen ordenadas. Yo no. Sin embargo, por fin he conseguido mantener el orden en mi colmena. ¿Quieres saber mi secreto?",
    heroBy: "Gemma Grau, con ilustraciones de Mariona Grau",
    proof: "",
    ctaBuy: "Compra el libro",
    ctaMore: "Qué encontrarás",
    gameCaption: "Ordena la colmena como propone el libro: siete niveles, de la ropa a la decoración.",
    fullGame: "Juega a pantalla completa",
    noscript: "Para jugar a ordenar la colmena hace falta JavaScript.",
    beesH: "Sobre las personas y las abejas",
    beesFirst: "Yo no soy una abeja y, cuando termines de leer este libro, tú tampoco lo serás.",
    beesP: [
      "Sin embargo, me gusta comparar a las abejas, que vuelan de flor en flor y hacen miel, con las personas que mantienen sus colmenas ordenadas y limpias. Eso les permite vivir con más tranquilidad y dedicarse a otras actividades.",
      "La abeja es, pues, una metáfora de ser ordenado, tener buenos hábitos y conseguir una vida más plena.",
    ],
    skillsH: "Habilidades necesarias para ser una abeja",
    skills: [
      ["Entender el orden y el desorden", "Propuesta de ejercicios que te harán reflexionar sobre los motivos que producen el desorden, sobre cómo conseguir el orden, comprender la relación con tus objetos y analizar las creencias que te impiden despedirte de algunos de ellos."],
      ["Crear el orden en tu colmena", "Propuesta de varias sesiones de orden, organizadas por estancia y tipo de objeto. Para facilitarte estas sesiones, encontrarás, para cada zona de la casa, una lista de estrategias y una plantilla de seguimiento."],
      ["Crear nuevos hábitos", "Ser ordenado implica también tener buenos hábitos y mantenerlos a lo largo del tiempo. Para conseguirlo, hay que identificar cuáles son las tareas y con qué frecuencia deben hacerse en tu colmena, así como determinar el mejor momento para llevarlas a cabo y consolidar el hábito."],
      ["Aprender a hacer miel", "Mediante el ejercicio de la rueda de la vida, podrás analizar cada uno de tus ámbitos vitales y definir objetivos para conseguir la vida que deseas y avanzar en todo aquello que te propongas."],
    ],
    keys: [["3", "causas del desorden"], ["4", "pilares del orden"], ["5", "criterios de selección"], ["6", "creencias que te hacen guardar cosas"]],
    keysMore: "Todo esto está en el libro, con ejercicios para aplicarlo a tu colmena.",
    sessionsH: "Las sesiones, en el orden del libro",
    sessions: ["Ropa para salir a la calle", "Ropa interior, ropa de deporte y ropa de estar por la colmena", "Abrigos, zapatos y complementos", "Baño y artículos de cuidado e higiene", "Cocina y despensa", "Sala de estar, comedor y otras estancias", "Recibidor", "Documentos, apuntes y fotografías", "Archivos digitales y fotografías digitales", "Objetos personales", "Trasteros, garajes y colmenas ajenas"],
    phases: "Cada sesión dura unas dos horas y sigue las tres fases del método de la abeja: planificación, ejecución y cierre.",
    gameFollows: "El juego de arriba del todo sigue este orden.",
    gamePlay: "Juega",
    bookH: "¡Este libro es interactivo!",
    bookP: [
      "Pese a la comodidad y la inmediatez del libro digital, los libros en papel adquieren un sentido especial cuando contribuyen a enriquecer la experiencia de lectura. En cada sección hay ejercicios prácticos que permiten reflexionar sobre los conceptos presentados, así como fichas de trabajo para aplicar las estrategias aprendidas.",
      "El libro tiene espacio libre para hacer los ejercicios y completar las plantillas directamente en sus páginas, además de ilustraciones para colorear.",
    ],
    flowerAlt: "La flor del índice del libro, dibujada por Mariona Grau, con dos pétalos pintados de color miel",
    facts: [["Páginas", "205"], ["Formato", "Papel"], ["Idiomas", "Castellano, catalán e inglés"], ["Ilustraciones", "Mariona Grau"]],
    bookBuy: "Cómpralo en papel",
    authorQuote: "Hay personas que nacen ordenadas. Yo no.",
    authorP: [
      "Gemma Grau es una gran entusiasta de la mejora continua. Hace más de quince años que se dedica a la gestión de proyectos informáticos: analiza procesos de negocio para mejorarlos mediante la reingeniería de procesos y el desarrollo de aplicaciones.",
      "Aplicar esa misma mirada al orden y a las tareas domésticas la ha llevado a probar distintos métodos y estrategias para mejorar los procesos de casa y, además, a explicar a otras personas cómo hacerlo.",
    ],
    illustrator: "Las ilustraciones del libro son de <strong>Mariona Grau</strong>.",
    newsH: "Recibe ideas para mantener el orden",
    newsP: "Apúntate al boletín de <cite>Ser una abeja</cite>: de vez en cuando, ideas para mantener la colmena ordenada y las novedades del libro.",
    newsLabel: "Tu correo electrónico",
    newsButton: "Suscríbeme",
    newsSmall: "Puedes darte de baja cuando quieras.",
    newsSubject: "Quiero recibir el boletín de Ser una abeja",
    buyH: "Cómpralo",
    buyIntro: "Lo encontrarás en Amazon en castellano, en catalán y en inglés.",
    buyLabels: { paper: "Papel", kindle: "Kindle" },
    buyLabelsOther: { ca: { paper: "Papel", kindle: "Kindle" }, en: { paper: "Papel" } },
    langOf: { ca: "En catalán", es: "En castellano", en: "En inglés" },
    write: "Escribe a Gemma:",
    small: `© ${YEAR} Gemma Grau. Ilustraciones: Mariona Grau. Tipografías: Fira Sans y Literata (licencia OFL).`,
    backToBook: "Volver al libro",
    gameBook: "Un juego del libro <cite>Ser una abeja</cite>, de Gemma Grau.",
    gameH1: "Ordena la colmena",
  },
  en: {
    locale: "en_GB",
    title: "Be a Bee — Tips and Exercises to Organise your Hive",
    gameTitle: "Tidy the hive — the Be a Bee game",
    desc: "Gemma Grau's book for tidying your home and keeping it that way: the three causes of clutter, the four pillars of order, the five selection criteria, tidying sessions room by room, exercises and templates. And a game to tidy the hive.",
    gameDesc: "Put three of a kind in one cell and tidy the hive, from clothes to decoration. A game from Gemma Grau's book Be a Bee.",
    skip: "Skip to content",
    langName: { ca: "Català", es: "Castellano", en: "English" },
    langLabel: "Language",
    nav: [["#llibre", "The book"], ["#ordre", "Order"], ["#metode", "The sessions"], ["#autora", "The author"]],
    navBuy: "Buy it",
    navLabel: "Sections",
    heroTitle: ["Be", "a", "Bee"],
    heroSub: "Tips and Exercises to Organise your Hive",
    heroLead: "Some people are born tidy. I wasn't. Even so, I've finally managed to keep my hive in order. Want to know my secret?",
    heroBy: "Gemma Grau, illustrated by Mariona Grau",
    proof: "",
    ctaBuy: "Buy the book",
    ctaMore: "What's inside",
    gameCaption: "Tidy the hive the way the book suggests: seven levels, from clothes to decoration.",
    fullGame: "Play full screen",
    noscript: "Tidying the hive needs JavaScript.",
    beesH: "On people and bees",
    beesFirst: "I'm not a bee, and when you finish reading this book, you won't be one either.",
    beesP: [
      "Still, I like to compare bees, which fly from flower to flower and make honey, with people who keep their hives tidy and clean. It lets them live more calmly and give their time to other things.",
      "The bee, then, is a metaphor for being organised, having good habits and living a fuller life.",
    ],
    skillsH: "Skills you need to be a bee",
    skills: [
      ["Understand order and clutter", "Exercises that will make you think about what causes clutter and how to achieve order, understand your relationship with your belongings and look at the beliefs that stop you letting some of them go."],
      ["Create order in your hive", "A series of tidying sessions, organised by room and type of object. To make them easier, for every area of the home you'll find a list of strategies and a tracking template."],
      ["Build new habits", "Being organised also means having good habits and keeping them over time. To get there, you need to work out which tasks your hive needs and how often, and find the best moment to do them until the habit sticks."],
      ["Learn to make honey", "Through the wheel of life exercise, you'll look at each area of your life and set goals to build the life you want and move forward in everything you set out to do."],
    ],
    keys: [["3", "causes of clutter"], ["4", "pillars of order"], ["5", "selection criteria"], ["6", "beliefs that make you keep things"]],
    keysMore: "It's all in the book, with exercises to apply it to your hive.",
    sessionsH: "The sessions, in the book's order",
    sessions: ["Clothes for going out", "Underwear, sportswear and clothes for around the hive", "Coats, shoes and accessories", "Bathroom and personal care", "Kitchen and pantry", "Living room, dining room and other rooms", "Hallway", "Papers, notes and photos", "Digital files and photos", "Personal things", "Storerooms, garages and other people's hives"],
    phases: "Each session takes about two hours and follows the three phases of the bee method: planning, doing and wrapping up.",
    gameFollows: "The game at the very top follows this order.",
    gamePlay: "Play it",
    bookH: "This book is interactive!",
    bookP: [
      "Digital books are convenient and immediate, but paper books take on a special meaning when they enrich the reading experience. Every section has practical exercises to reflect on the ideas it presents, and worksheets to apply the strategies you've learnt.",
      "The book has free space to do the exercises and fill in the templates right on its pages, plus illustrations to colour in.",
    ],
    flowerAlt: "The flower from the book's contents page, drawn by Mariona Grau, with two petals coloured honey",
    facts: [["Pages", "205"], ["Format", "Paperback"], ["Languages", "English, Catalan and Spanish"], ["Illustrations", "Mariona Grau"]],
    bookBuy: "Buy the paperback",
    authorQuote: "Some people are born tidy. I wasn't.",
    authorP: [
      "Gemma Grau is a great enthusiast of continuous improvement. For more than fifteen years she has worked in IT project management, analysing business processes to improve them through process re-engineering and software development.",
      "Bringing that same eye to order and household chores led her to try out many methods and strategies to improve how a home runs, and to explain to others how to do it.",
    ],
    illustrator: "The book is illustrated by <strong>Mariona Grau</strong>.",
    newsH: "Get ideas to keep things tidy",
    newsP: "Sign up to the <cite>Be a Bee</cite> newsletter: now and then, ideas to keep your hive in order and news about the book.",
    newsLabel: "Your email address",
    newsButton: "Sign me up",
    newsSmall: "You can unsubscribe at any time.",
    newsSubject: "Please add me to the Be a Bee newsletter",
    buyH: "Buy it",
    buyIntro: "You'll find it on Amazon in English, Catalan and Spanish.",
    buyLabels: { paper: "Paperback", kindle: "Kindle" },
    buyLabelsOther: { ca: { paper: "Paperback", kindle: "Kindle" }, es: { paper: "Paperback" } },
    langOf: { ca: "In Catalan", es: "In Spanish", en: "In English" },
    write: "Write to Gemma:",
    small: `© ${YEAR} Gemma Grau. Illustrations: Mariona Grau. Typefaces: Fira Sans and Literata (OFL).`,
    backToBook: "Back to the book",
    gameBook: "A game from the book <cite>Be a Bee</cite>, by Gemma Grau.",
    gameH1: "Tidy the hive",
  },
};

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const depth = (path) => path.split("/").filter(Boolean).length;
const up = (path) => "../".repeat(depth(path));
// The shop for the page's own language: the paperback.
const shop = (lang) => EDITIONS[lang].buy[0][1];

function head(lang, kind, path, base) {
  const t = W[lang];
  const title = kind === "home" ? t.title : t.gameTitle;
  const desc = kind === "home" ? t.desc : t.gameDesc;
  const alt = (l) => SITE + PATHS[l][kind];
  const og = SITE + fp(`assets/img/og-${lang}.jpg`);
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
<meta name="theme-color" content="#F2BD4E">
<link rel="icon" href="${base}${fp("favicon.svg")}" type="image/svg+xml">
<link rel="icon" href="${base}${fp("favicon.png")}" type="image/png" sizes="64x64">
<link rel="apple-touch-icon" href="${base}${fp("apple-touch-icon.png")}">
<link rel="preload" href="${base}assets/fonts/fira-sans-extra-condensed-800.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${base}${fp("assets/css/site.css")}">${ld}
</head>`;
}

function langs(lang, kind, base) {
  const t = W[lang];
  return `<nav class="langs" aria-label="${t.langLabel}">${Object.keys(PATHS).map((l) =>
    l === lang
      ? `<span aria-current="true" lang="${l}" title="${t.langName[l]}">${l.toUpperCase()}</span>`
      : `<a href="${base}${PATHS[l][kind]}" hreflang="${l}" lang="${l}" title="${t.langName[l]}">${l.toUpperCase()}</a>`).join("")}</nav>`;
}

function brand(lang, base, home) {
  return `<a class="brand" href="${home}"><img src="${base}assets/img/abella-groga.webp" alt="" width="300" height="303"><span>${EDITIONS[lang].title}</span></a>`;
}

// The game's mount: where its cards lead, and the bee it flies.
function game(lang, base, home) {
  const t = W[lang];
  const h = (anchor) => `${home}#${anchor}`;
  return `<div data-rusc data-bee="${base}assets/img/abella-groga.webp" data-order-href="${h("ordre")}" data-book-href="${h("interactiu")}" data-newsletter-href="${h("butlleti")}" data-author-href="${h("autora")}" data-buy-href="${shop(lang)}"><noscript>${t.noscript}</noscript></div>`;
}

const scripts = (base) => ["rusc-engine.js", "rusc-levels.js", "rusc-objects.js", "rusc.js"].map((f) => `<script src="${base}${fp(`assets/js/${f}`)}" defer></script>`).join("\n");

function newsletter(lang) {
  const t = W[lang];
  const own = !NEWSLETTER.url;
  // Without a mailing-list service the form opens an email asking to join.
  const action = own ? `mailto:${MAIL}` : NEWSLETTER.url;
  const name = own ? "body" : NEWSLETTER.field;
  return `<form class="news__form" action="${esc(action)}" method="${own ? "get" : "post"}"${own ? "" : ' target="_blank"'}>
        ${own ? `<input type="hidden" name="subject" value="${esc(t.newsSubject)}">` : ""}
        <label class="news__label" for="news-mail">${t.newsLabel}</label>
        <span class="news__row"><input class="news__input" id="news-mail" type="email" name="${name}" autocomplete="email" required><button class="btn btn--ink" type="submit">${t.newsButton}</button></span>
        <small class="news__small">${t.newsSmall}</small>
      </form>`;
}

function homePage(lang) {
  const t = W[lang];
  const path = PATHS[lang].home;
  const base = up(path);
  const order = [lang, ...Object.keys(EDITIONS).filter((l) => l !== lang)];
  const buyLabel = (l, k) => (l === lang ? t.buyLabels[k] : (t.buyLabelsOther[l] || {})[k] || t.buyLabels[k]);
  const hex = (n, cls = "") => `<span class="hex${cls}" aria-hidden="true">${n}</span>`;
  const img = (file, w, h, alt, cls) => `<img class="${cls}" src="${base}assets/img/il/${file}" width="${w}" height="${h}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
  const [s1, s2, s3, s4] = t.skills;
  return `${head(lang, "home", path, base)}
<body>
<a class="skip" href="#contingut">${t.skip}</a>
<header class="top top--hero">
  <div class="wrap top__in">
    ${brand(lang, base, "./")}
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
    <div class="hero__game" id="joc">
      <div class="frame">
        ${game(lang, base, "")}
      </div>
      <p class="hero__caption">${t.gameCaption} <a class="hero__full" href="${base}${PATHS[lang].game}">${t.fullGame}</a></p>
    </div>
    <div class="hero__body">
      <p class="hero__lead">${t.heroLead}</p>
      <p class="hero__by">${t.heroBy}</p>
      <p class="hero__cta"><a class="btn btn--ink" href="#compra">${t.ctaBuy}</a> <a class="btn btn--line" href="#ordre">${t.ctaMore}</a></p>
      ${t.proof ? `<p class="hero__proof"><span class="stars" role="img" aria-label="${t.proofLabel}">★★★★★</span> <span aria-hidden="true">${t.proof}</span></p>` : ""}
    </div>
  </section>
</div>

<section class="band band--black bees" id="llibre" aria-labelledby="llibre-t">
  <div class="wrap bees__in">
    <div class="bees__text">
      <h2 id="llibre-t">${t.beesH}</h2>
      <p class="bees__first">${t.beesFirst}</p>
      ${t.beesP.map((p) => `<p>${p}</p>`).join("\n      ")}
    </div>
    ${img("abelles-volant.webp", 962, 446, "", "bees__art")}
  </div>
</section>

<section class="band band--honey order" id="ordre" aria-labelledby="ordre-t">
  <div class="wrap">
    <h2 class="skills__h" id="ordre-t">${t.skillsH}</h2>
    <div class="order__in">
      <div class="skill">
        ${hex(1, " hex--step")}
        <h3>${s1[0]}</h3>
        <p>${s1[1]}</p>
        <p class="order__more">${t.keysMore}</p>
      </div>
      <ul class="comb" role="list">${t.keys.map(([n, s]) => `
        <li class="comb__cell"><span class="comb__n" aria-hidden="true">${n}</span><span class="comb__label"><span class="visually-hidden">${n} </span>${s}</span></li>`).join("")}
      </ul>
    </div>
  </div>
</section>

<section class="band band--black method" id="metode" aria-labelledby="metode-t">
  <div class="wrap method__in">
    <div class="skill">
      ${hex(2, " hex--step")}
      <h3 id="metode-t">${s2[0]}</h3>
      <p>${s2[1]}</p>
      <p class="method__phases">${t.phases}</p>
      ${img("rusc-crema.webp", 911, 413, "", "method__art")}
    </div>
    <div class="sessions">
      <h4 class="sessions__h">${t.sessionsH}</h4>
      <ol class="sessions__list">${t.sessions.map((s, i) => `
        <li>${hex(i + 1, " hex--small")}<span>${s}</span></li>`).join("")}
      </ol>
      <p class="sessions__game">${t.gameFollows} <a href="#joc">${t.gamePlay}</a></p>
    </div>
  </div>
</section>

<section class="band band--honey habits" id="habits" aria-label="${esc(s3[0])}, ${esc(s4[0])}">
  <div class="wrap habits__in">
    <div class="skill">
      ${hex(3, " hex--step")}
      <h3>${s3[0]}</h3>
      <p>${s3[1]}</p>
    </div>
    <div class="skill">
      ${hex(4, " hex--step")}
      <h3>${s4[0]}</h3>
      <p>${s4[1]}</p>
    </div>
  </div>
  ${img("prat.webp", 1005, 470, "", "habits__art")}
</section>

<section class="band band--black interactive" id="interactiu" aria-labelledby="interactiu-t">
  <div class="wrap interactive__in">
    ${img("flor.webp", 638, 586, t.flowerAlt, "interactive__art")}
    <div class="interactive__text">
      <h2 id="interactiu-t">${t.bookH}</h2>
      ${t.bookP.map((p) => `<p>${p}</p>`).join("\n      ")}
      <dl class="facts">${t.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
      <p><a class="btn btn--honey" href="${shop(lang)}" rel="noopener">${t.bookBuy}</a></p>
    </div>
  </div>
</section>

<section class="band band--wax author" id="autora" aria-labelledby="autora-t">
  <div class="wrap author__in">
    <blockquote class="author__quote"><p>${t.authorQuote}</p><footer>Gemma Grau</footer></blockquote>
    <div class="author__text">
      <h2 id="autora-t">Gemma Grau</h2>
      ${t.authorP.map((p) => `<p>${p}</p>`).join("\n      ")}
      <p class="author__ill">${t.illustrator}</p>
    </div>
  </div>
</section>

<section class="band band--honey news" id="butlleti" aria-labelledby="butlleti-t">
  <div class="wrap news__in">
    <div>
      <h2 id="butlleti-t">${t.newsH}</h2>
      <p>${t.newsP}</p>
    </div>
    ${newsletter(lang)}
  </div>
  ${img("abella-cami.webp", 833, 131, "", "news__art")}
</section>

<section class="band band--black buy" id="compra" aria-labelledby="compra-t">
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
        <p class="edition__buy">${e.buy.map(([k, href], i) => `<a class="btn ${i ? "btn--line-light" : "btn--honey"}" href="${href}" rel="noopener" lang="${lang}">${buyLabel(l, k)}</a>`).join(" ")}</p>
      </li>`;
    }).join("")}
    </ul>
  </div>
</section>
</main>

<footer class="foot">
  <div class="wrap foot__in">
    <div>
      ${brand(lang, base, "./")}
      <p class="foot__mail">${t.write} <a href="mailto:${MAIL}">${MAIL}</a></p>
    </div>
    ${langs(lang, "home", base)}
    <p class="foot__small">${t.small}</p>
  </div>
</footer>
${scripts(base)}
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
<header class="top top--hero">
  <div class="wrap top__in">
    ${brand(lang, base, home)}
    <div class="nav">
      <a class="btn btn--ink nav__buy nav__buy--always" href="${home}#compra">${t.navBuy}</a>
      ${langs(lang, "game", base)}
    </div>
  </div>
</header>
<main class="game-page">
  <h1 class="visually-hidden">${t.gameH1}</h1>
  <div class="frame">
    ${game(lang, base, home)}
  </div>
  <aside class="game-book">
    <img src="${base}assets/img/${ed.img}" width="348" height="500" alt="">
    <div><p>${t.gameBook}</p><a class="btn btn--honey" href="${home}">${t.backToBook}</a></div>
  </aside>
</main>
${scripts(base)}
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
<link rel="icon" href="${SITE}${fp("favicon.svg")}" type="image/svg+xml">
<link rel="stylesheet" href="${SITE}${fp("assets/css/site.css")}">
</head>
<body class="page-game">
<main class="lost">
  <img src="${SITE}assets/img/abella-groga.webp" alt="" width="300" height="303">
  ${Object.keys(say).map((l) => `<section lang="${l}"><h1>${say[l][0]}</h1><p>${say[l][1]}</p><p><a class="btn btn--honey" href="${SITE + PATHS[l].home}">${say[l][2]}</a></p></section>`).join("\n  ")}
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
if (!NEWSLETTER.url) console.log(`newsletter: no mailing-list service yet, the form writes to ${MAIL}`);
