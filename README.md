# Ser una abella — web del llibre

Web del llibre **«Ser una abella. Estratègies i exercicis per endreçar el teu rusc»**, de Gemma Grau, amb il·lustracions de Mariona Grau. En català, castellà i anglès, amb un joc a la portada: **Endreça el rusc**.

- Previsualització: <https://david-rodenas.com/ser-una-abella/>
- Domini definitiu (quan funcioni): <https://www.ser-una-abella.cat/>

És una web estàtica (HTML, CSS i JavaScript, sense dependències) pensada per a GitHub Pages.

## Què hi ha

| Camí | Què és |
|---|---|
| `index.html`, `es/`, `en/` | La pàgina del llibre en català, castellà i anglès, amb el joc a dalt |
| `joc/`, `es/juego/`, `en/game/` | El joc sol, a pantalla completa (millor al mòbil) |
| `404.html` | La pàgina per a adreces que no existeixen |
| `vella/` | La web anterior, tal com era abans d'aquests canvis, per comparar-la amb la nova (vegeu més avall) |
| `v2/`, `v3/` | Dues propostes anteriors de portada, congelades: fan servir els fitxers de `vella/` |
| `cataleg/` | Una pàgina per a la Gemma amb tot el que pot provar: la web nova i la vella, els set nivells, les variants i les portades del llibre |
| `portades/` | Les propostes de portada del llibre (es generen al seu propi projecte, fora d'aquest repo) |
| `assets/css/site.css` | Tots els estils |
| `assets/js/rusc-engine.js` | Les regles del joc i el solucionador |
| `assets/js/rusc-levels.js` | Els set nivells, amb tres taulers cadascun (generat, no s'edita a mà) |
| `assets/js/rusc-objects.js` | Els objectes del joc, dibuixats en vectors, i els colors de cada nivell |
| `assets/js/rusc.js` | El joc a la pàgina: dibuix, so, tacte, teclat, textos en tres idiomes i missatges del llibre |
| `assets/img/` | Portades, l'abella, les il·lustracions de la Mariona (`il/`) i les imatges per compartir |
| `assets/fonts/` | Fira Sans Extra Condensed (la lletra de la portada) i Literata |
| `tools/` | Els scripts que generen les pàgines, els taulers i les imatges |

La web és a franges negres i grogues, com una abella, i fa servir els textos de la Gemma per a Amazon (A+). Els hexàgons només hi són on porten informació: les 3 causes, els 4 pilars, els 5 criteris i les 6 creences del llibre, les quatre habilitats numerades, les onze sessions en ordre i les cel·les del joc. Les úniques imatges són les il·lustracions de la Mariona.

## Com canviar textos

Els textos de les pàgines són a `tools/build.mjs`, a l'objecte `W` (un bloc per idioma). Després de canviar-los:

```sh
node tools/build.mjs
```

Això torna a escriure les sis pàgines, el `404.html`, el `sitemap.xml` i el `robots.txt`. Les pàgines no s'editen a mà: es tornarien a sobreescriure.

Les adreces dels estils, del joc, de les icones i de les imatges per compartir porten una empremta del contingut (`site.css?v=…`). GitHub Pages deixa que el navegador guardi cada fitxer deu minuts, i sense l'empremta una pàgina nova podria sortir amb els estils o el joc d'abans. Per això, després de canviar `site.css` o algun `.js`, cal tornar a executar `node tools/build.mjs`, encara que no hagis tocat cap text.

Els textos del joc són a `assets/js/rusc.js`, a l'objecte `WORDS`: els noms dels nivells, les explicacions i, a `cards`, el missatge del llibre que surt després de cada nivell.

Per veure-ho a l'ordinador:

```sh
python3 -m http.server 8000
```

i obre <http://localhost:8000/>.

## El joc: Endreça el rusc

Set nivells, un per estança, en l'ordre en què el llibre endreça la casa: roba; abrics, sabates i complements; bany; cuina; documents i llibres; objectes personals; i decoració. Cada nivell té la seva gamma de colors, i el tauler té la forma d'una cosa de l'estança: una calaixera, un barret, un mirall, una paella, un llibre, un cor i una flor.

Les regles són la variant que va proposar la Gemma:

- Cada cel·la té tres llocs. Tres coses iguals a la mateixa cel·la s'endrecen: es fonen en una peça gran que ocupa tota la cel·la.
- Sempre hi ha una cel·la més que tipus de coses.
- Les coses només es mouen a una cel·la del costat.
- Les peces endreçades també es mouen a una cel·la del costat, si no n'hi ha cap altra: hi canvien de lloc amb les coses que hi ha. Així es poden moure les petites.
- Has guanyat quan totes les coses estan endreçades.

Sobre l'última regla: la proposta deia que la peça gran es pot moure per poder moure les petites. Si només pogués anar a una cel·la buida, el joc s'encallaria molt sovint (en proves, unes nou partides de cada deu). Si canvia de lloc amb les coses de la cel·la del costat, no s'encalla.

Amb aquesta regla no s'ha trobat cap manera d'encallar el joc. Una peça endreçada no tanca el pas a res, perquè sempre pot anar a la cel·la de la cosa que vol passar. S'ha buscat de tres maneres:

- Cada tauler el juguen 300 vegades un jugador maldestre i un que endreça primer el mig.
- `node tools/dead-ends.mjs` prova totes les posicions possibles amb poques cel·les sense peça gran, en cada forma de tauler (361.336 posicions, uns 20 segons), i en cap no queda sense sortida.
- Una mostra de 3,6 milions de posicions a l'atzar tampoc no en té cap.

Si tot i així algú arribés a un carreró sense sortida, el joc ho detectaria i li proposaria desfer l'últim moviment o tornar a començar el nivell.

La dificultat puja a poc a poc: el mínim de moviments va de 7 o 8 al primer nivell fins a 19 al darrer, uns dos més per nivell. Cada nivell ensenya una cosa:

- **Nivell 1:** a ajuntar tres coses.
- **Nivell 2:** que les peces endreçades també es mouen. La manera més curta de resoldre el primer tauler en mou alguna.
- **Nivell 3:** que la cel·la de més serveix de pas.

Qui intenta deixar una cosa en una cel·la endreçada del costat, arrossegant-la o tocant-la, veu un text que diu que la peça es pot moure, i una animació amb la jugada que el deixa passar.

En guanyar, les peces fan una reverència, al voltant del rusc surten flors dels colors del nivell i una abella hi passa volant, tot a poc a poc. Després surt una targeta amb una idea del llibre: les tres causes del desordre, els quatre pilars, els cinc criteris, l'ordre de les sessions… Només el titular, sense explicar-ne el contingut, amb un detall del llibre (els exercicis, les plantilles) i un enllaç: comprar el llibre, apuntar-se al butlletí o anar a una secció de la web. Sempre hi ha el botó «Següent nivell», i al final «Torna a començar», amb taulers nous.

Es juga amb el ratolí (arrossegant), amb el dit (tocant la cosa i després la cel·la) i amb el teclat (fletxes, Retorn, Esc, Z per desfer i R per tornar a començar). El progrés es desa al navegador.

Una adreça pot obrir un nivell: `joc/?nivell=3` obre el tercer i desbloqueja els d'abans. El catàleg ho fa servir per anar directament a cada nivell.

Per tornar a fer els taulers (triga uns segons):

```sh
node tools/levels.mjs            # escriu assets/js/rusc-levels.js
node tools/levels.mjs --report   # només diu com han sortit, sense escriure res
node tools/dead-ends.mjs         # si es canvia la forma d'algun tauler: comprova que no s'encalli
```

Després, `node tools/build.mjs`, perquè les pàgines demanin els taulers nous.

Per tornar a fer les icones i les imatges per compartir: `sh tools/images.sh` (necessita Google Chrome i ImageMagick).

## La web anterior, per comparar

La carpeta `vella/` és una còpia de la web tal com era abans de fer-la nova (el commit `38b3e46`), perquè la Gemma pugui comparar-les:

- La nova: <https://david-rodenas.com/ser-una-abella/>
- La vella: <https://david-rodenas.com/ser-una-abella/vella/> (i `vella/es/`, `vella/en/`, `vella/joc/`)

És una còpia congelada: les pàgines, els estils, el joc antic i les seves imatges, tot a dins de `vella/`. No es genera amb cap script (les eines que la feien són a la història de git, al mateix commit) i no surt al `sitemap.xml`. Les propostes `v2/` i `v3/` també en fan servir els fitxers. Quan ja no calgui comparar, es pot esborrar `vella/` juntament amb `v2/`, `v3/` i `cataleg/`.

El catàleg, <https://david-rodenas.com/ser-una-abella/cataleg/>, recull en una pàgina tot el que la Gemma pot provar: la web nova i la vella en els tres idiomes, cada nivell del joc, les variants `v2/` i `v3/` i les portades del llibre. Porta els estils a dins, perquè cap canvi del CSS de la web l'espatlli. Les imatges de `cataleg/img/` són captures del 8 de desembre de 2026: si la web canvia molt, cal tornar-les a fer.

## El butlletí

El formulari del butlletí encara no està connectat a cap servei: ara obre un correu adreçat a `hola@ser-una-abella.cat` per demanar l'alta, i aquesta adreça no funcionarà fins que no s'arregli el domini (vegeu més avall). Quan hi hagi un servei de butlletins (MailerLite, Brevo, Buttondown…), cal l'adreça on el seu formulari envia les dades i el nom del camp del correu:

```sh
NEWSLETTER_URL=https://… NEWSLETTER_FIELD=email node tools/build.mjs
```

## Passar al domini propi

Quan el domini funcioni (vegeu la secció següent):

1. Esborra les carpetes de prova que ja no calguin: `cataleg/`, `vella/`, `v2/`, `v3/` i `portades/`.
2. Crea un fitxer `CNAME` a l'arrel amb una sola línia: `www.ser-una-abella.cat`
3. Genera les pàgines per al domini definitiu, que ja es poden indexar als cercadors (si ja hi ha servei de butlletins, afegeix-hi també `NEWSLETTER_URL` i `NEWSLETTER_FIELD`):
   ```sh
   SITE_URL=https://www.ser-una-abella.cat/ PREVIEW=0 node tools/build.mjs
   ```
4. Puja els canvis. A GitHub, a **Settings → Pages → Custom domain**, escriu `www.ser-una-abella.cat`, desa i, quan GitHub hagi comprovat el domini, marca **Enforce HTTPS**.

Mentre `PREVIEW` no sigui `0`, les pàgines demanen als cercadors que no les indexin, perquè la previsualització no competeixi amb el domini bo.

## El domini: què li passa i com arreglar-ho

**El domini bo és `ser-una-abella.cat`.** El `.com` no està registrat per ningú (es pot comprar si es vol protegir el nom, però no cal).

- Registrat a **SW Hosting** (swhosting.com) el 27/07/2026. **Caduca el 27/07/2027**: cal renovar-lo o activar-ne la renovació automàtica al SWPanel.
- **Per què no funciona:** el domini apunta als servidors de noms `dns1.swregistrar.com` i `dns2.swregistrar.com`, que no existeixen. Ningú no respon per al domini, i per això ni la web ni el correu funcionen. No és culpa de Google Sites ni de GitHub: falta la zona DNS.

### Opció recomanada (gratis): Cloudflare per al DNS i el correu, GitHub Pages per a la web

**1. Cloudflare.** Crea un compte gratuït a cloudflare.com, tria *Add a domain*, escriu `ser-una-abella.cat` i tria el pla *Free*. Cloudflare et donarà dos servidors de noms (del tipus `nom.ns.cloudflare.com`).

**2. SW Hosting.** Al SWPanel: *Dominios y SSL → Cartera de dominios →* el botó `[...]` del domini *→ Datos de DNS*. Canvia DNS1 i DNS2 pels dos de Cloudflare, accepta l'avís i desa. Pot trigar fins a 24–48 hores.

**3. Registres per a la web.** A Cloudflare, a *DNS → Records*, afegeix aquests registres, tots amb el núvol gris (*DNS only*):

| Tipus | Nom | Valor |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| AAAA | `@` | `2606:50c0:8000::153` |
| AAAA | `@` | `2606:50c0:8001::153` |
| AAAA | `@` | `2606:50c0:8002::153` |
| AAAA | `@` | `2606:50c0:8003::153` |
| CNAME | `www` | `drpicox.github.io` (o `usuari.github.io` si el repositori passa al compte de la Gemma) |

Després, segueix els passos de «Passar al domini propi». Recomanat: a la configuració del compte de GitHub (no la del repositori), a *Settings → Pages → Add a domain*, verifica el domini (et demana un registre TXT) perquè ningú més el pugui fer servir a GitHub Pages.

**4. Correu `hola@ser-una-abella.cat`.**

- *Rebre'l:* a Cloudflare, *Email → Email Routing →* activa-ho, crea l'adreça `hola` i posa com a destí el Gmail de la Gemma (Gmail rebrà un correu per confirmar-ho). Cloudflare afegeix sol els registres MX i SPF.
- *Enviar-ne des de Gmail:* a Gmail, *Configuració → Comptes i importació →* «Envia correus com a» *→ Afegeix una altra adreça*: `hola@ser-una-abella.cat`. Servidor SMTP `smtp.gmail.com`, port 587, usuari: l'adreça de Gmail, contrasenya: una *contrasenya d'aplicació* de Google (cal tenir activada la verificació en dos passos). Confirma amb el codi que arriba.
- Perquè aquests correus no vagin a correu brossa, deixa el registre TXT de `@` que comença per `v=spf1` així:
  `v=spf1 include:_spf.mx.cloudflare.net include:_spf.google.com ~all`
  i afegeix un TXT `_dmarc` amb `v=DMARC1; p=none;`.

### Alternatives

- **Pla d'allotjament de SW Hosting**, des de 3,44 €/mes + IVA (123,75 € per 36 mesos; la renovació és més cara). Inclou bústies de correu pròpies i la gestió del DNS al mateix lloc. La web pot continuar a GitHub Pages amb els registres de dalt.
- **Bústia de correu de veritat:** Zoho Mail (té un pla gratuït) o Google Workspace (de pagament), en lloc de reenviar a Gmail.
- **Continuar amb Google Sites:** també es pot connectar el domini a Google Sites, però cal el DNS igualment (el pas 1 i 2) i un CNAME `www` cap a `ghs.googlehosted.com`.

## Crèdits i llicències

- Text i portades: © Gemma Grau.
- Il·lustracions: Mariona Grau, del llibre. L'abella groga és una de les seves, acolorida per a la web.
- Objectes del joc: dibuixats per a aquesta web (`assets/js/rusc-objects.js`).
- Objectes del joc antic (`vella/`, `v2/` i `v3/`): [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) de Microsoft, llicència MIT (`vella/assets/img/LLICENCIA-FLUENT-EMOJI.txt`).
- Lletres: Fira Sans Extra Condensed i Literata, llicència SIL Open Font License (`assets/fonts/OFL-*.txt`).
