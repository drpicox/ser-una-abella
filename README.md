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
| `assets/css/site.css` | Tots els estils |
| `assets/js/rusc-engine.js` | Les regles del joc, el solucionador i el generador de nivells |
| `assets/js/rusc-levels.js` | Els 30 nivells (generat, no s'edita a mà) |
| `assets/js/rusc.js` | El joc a la pàgina: dibuix, so, tacte, teclat, textos en tres idiomes |
| `assets/img/` | Portades, abella, objectes del joc i imatges per compartir a xarxes |
| `assets/fonts/` | Fira Sans Extra Condensed (la lletra de la portada) i Literata |
| `tools/` | Els scripts que generen les pàgines, els nivells i les imatges |

## Com canviar textos

Els textos de les pàgines són a `tools/build.mjs`, a l'objecte `W` (un bloc per idioma). Després de canviar-los:

```sh
node tools/build.mjs
```

Això torna a escriure les sis pàgines, el `404.html`, el `sitemap.xml` i el `robots.txt`. Les pàgines no s'editen a mà: es tornarien a sobreescriure.

Els textos del joc (nivells, missatges, consells del llibre) són a `assets/js/rusc.js`, a l'objecte `WORDS`.

Per veure-ho a l'ordinador:

```sh
python3 -m http.server 8000
```

i obre <http://localhost:8000/>.

## El joc

Tres coses iguals a la mateixa cel·la fan mel. Cada cel·la té tres llocs; quan una cel·la queda buida, surt el que hi havia al darrere. Com menys moviments, més abelles (d'una a tres). Els nivells van per estances, com les sessions del llibre: l'armari, la cuina, el bany, l'estudi i records i joguines. Després del nivell 30, el joc en genera de nous sense fi («Tota la casa»). Cada nivell guanyat mostra una idea del llibre.

Es juga amb el ratolí, amb el dit (arrossegant o tocant l'objecte i després la cel·la) i amb el teclat. Al mòbil, la pàgina es pot desplaçar tocant fora dels objectes. El progrés es desa al navegador.

Per tornar a fer els nivells (triga uns minuts):

```sh
node tools/levels.mjs            # escriu assets/js/rusc-levels.js
node tools/levels.mjs --report   # a més, diu quants moviments calen a cada nivell
```

Per tornar a fer la imatge dels objectes (`assets/img/rusc-objectes.webp`) a partir de Fluent Emoji: `sh tools/atlas.sh`. Per tornar a fer les icones i les imatges per compartir: `sh tools/images.sh` (necessita Google Chrome).

## Passar al domini propi

Quan el domini funcioni (vegeu la secció següent):

1. Crea un fitxer `CNAME` a l'arrel amb una sola línia: `www.ser-una-abella.cat`
2. Genera les pàgines per al domini definitiu, que ja es poden indexar als cercadors:
   ```sh
   SITE_URL=https://www.ser-una-abella.cat/ PREVIEW=0 node tools/build.mjs
   ```
3. Puja els canvis. A GitHub, a **Settings → Pages → Custom domain**, escriu `www.ser-una-abella.cat`, desa i, quan GitHub hagi comprovat el domini, marca **Enforce HTTPS**.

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

- Text i portades: © Gemma Grau. Il·lustracions del llibre: Mariona Grau.
- L'abella de la web és provisional: el millor seria fer servir les il·lustracions originals de la Mariona.
- Objectes del joc: [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) de Microsoft, llicència MIT (`assets/img/LLICENCIA-FLUENT-EMOJI.txt`).
- Lletres: Fira Sans Extra Condensed i Literata, llicència SIL Open Font License (`assets/fonts/OFL-*.txt`).
