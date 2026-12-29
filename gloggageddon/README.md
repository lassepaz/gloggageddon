# GLØGGAGEDDON – Kampen om Nissens smil (etape 4)

Et dansk festspil til tv. Gæsterne udfylder fakta om sig selv på mobilen og får en kode. Spillederen indsætter koderne i spillet på en computer, der er koblet til tv'et. Spillet kan skifte mellem **jul** (GLØGGAGEDDON) og **nytår** (CHAMPAGEDDON).

Ingen installation, ingen server, intet build-trin. Det er bare HTML, CSS og JavaScript.

---

## 1. Pak spillet

Kør pakke-scriptet i projektmappen. Det laver en ren udgave med kun de filer, spillet skal bruge.

**Windows** (PowerShell i projektmappen):

```powershell
powershell -ExecutionPolicy Bypass -File .\pak.ps1
```

**Mac/Linux** (Terminal i projektmappen):

```sh
sh pak.sh
```

Bagefter ligger der:

- `udgivelse/gloggageddon/` – mappen, du lægger op på GitHub
- `udgivelse/gloggageddon.zip` – det samme som zip (til at gemme eller sende videre)

Pakken indeholder kun `index.html`, `README.md`, `indsamling`, `spil`, `shared`, `themes` og en tom fil, der hedder `.nojekyll`. Ingen tests, ingen `node_modules`, ingen skjulte mapper.

---

## 2. Læg spillet på nettet med GitHub Pages (uden git)

GitHub Pages er gratis og giver jer et link, som gæsterne kan åbne på mobilen. Alt foregår på GitHubs hjemmeside – du skal ikke installere noget.

### Trin 1: Opret en GitHub-konto
1. Gå til **github.com** og klik **Sign up**.
2. Vælg brugernavn, e-mail og adgangskode, og bekræft din e-mail.

> Dit brugernavn bliver en del af linket, fx `https://ditnavn.github.io/festspil/`.

### Trin 2: Opret et nyt repository (en mappe til spillet)
1. Klik på **+** øverst til højre → **New repository**.
2. Skriv et navn, fx `festspil` (små bogstaver, ingen mellemrum).
3. Vælg **Public** (GitHub Pages kræver det på en gratis konto).
4. Klik **Create repository**.

### Trin 3: Upload filerne
1. På den nye side: klik linket **uploading an existing file** (eller **Add file → Upload files**).
2. Åbn mappen `udgivelse/gloggageddon` på din computer.
3. Markér **alt indholdet** – `index.html`, `README.md`, `.nojekyll` og mapperne `indsamling`, `spil`, `shared`, `themes` – og træk det ind i browservinduet.
   - Træk **indholdet**, ikke selve mappen `gloggageddon`, så `index.html` ligger øverst.
   - På Mac er `.nojekyll` skjult i Finder. Tryk **Cmd + Shift + .** for at se den. Glemmer du den, virker spillet som regel alligevel.
4. Vent, til alle filer er lagt op. Skriv evt. "Første version" i feltet nederst, og klik **Commit changes**.
5. Tjek, at listen viser `index.html` sammen med mapperne `indsamling`, `spil`, `shared` og `themes`.

### Trin 4: Slå GitHub Pages til
1. Klik på fanen **Settings** i dit repository.
2. Vælg **Pages** i menuen til venstre.
3. Under **Build and deployment** → **Source**: vælg **Deploy from a branch**.
4. Under **Branch**: vælg **main** og mappen **/ (root)**. Klik **Save**.

### Trin 5: Find linket
1. Vent 1–3 minutter, og genindlæs **Settings → Pages**.
2. Øverst står nu: *"Your site is live at …"* med dit link, fx `https://ditnavn.github.io/festspil/`.
3. Klik **Visit site** for at tjekke, at forsiden kommer frem.

Linkene, du skal bruge:

| Hvad | Link |
|---|---|
| Forsiden | `https://ditnavn.github.io/festspil/` |
| Telefonsiden til gæsterne (jul) | `https://ditnavn.github.io/festspil/indsamling/` |
| Telefonsiden til gæsterne (nytår) | `https://ditnavn.github.io/festspil/indsamling/?tema=nytaar` |
| Spillet (på computeren ved tv'et) | `https://ditnavn.github.io/festspil/spil/` |

### Trin 6: Opdater spillet senere
1. Kør pakke-scriptet igen (punkt 1).
2. Gå til dit repository på GitHub → **Add file → Upload files**.
3. Træk igen hele indholdet af `udgivelse/gloggageddon` ind. Filer med samme navn bliver erstattet.
4. Klik **Commit changes**. Siden er opdateret efter et minut eller to. Tryk evt. **Ctrl + F5** (Mac: **Cmd + Shift + R**) på computeren ved tv'et, så den henter den nye udgave.

> Har du slettet eller omdøbt en fil, skal den gamle slettes på GitHub: klik på filen → **⋯** → **Delete file** → **Commit changes**.

---

## 3. Før festen

- Send linket til telefonsiden på SMS i god tid. Hver gæst udfylder spørgsmålene (ca. 6 minutter) og trykker **Del koden** eller **Kopiér** – og sender koden tilbage til dig.
- Bed gæsterne svare på spørgsmål 16 («det der er helt dit eget»). Det bruges i finalen.

## 4. Spil!

1. Åbn spillet på computeren ved tv'et, og tryk **F** for fuld skærm.
2. Vælg tema (JUL/NYTÅR), spillængde og navnet på den almægtige boss (Nissen til jul, Midnatsbaronen til nytår).
3. Tilføj spillerne: skriv navn og indsæt hver persons kode. Der står **✓ kode modtaget** – indholdet vises aldrig.
4. Tryk **Mellemrum** og følg skærmen: hold → figurer → historie → tutorial → spil → finale → højdepunkter → prisuddeling.

**Taster:** Mellemrum = næste/rul · R = regelbog (pauser spillet) · G = spillederpanel · Esc = luk/fortryd · F = fuld skærm · D = udfordr et hold · ← → = vælg sti · 1–6 = buzzer i finalen

**Vil du prøve først?** Tryk **Prøvetilstand** i opsætningen – så fyldes 6 opdigtede spillere ind med rigtige koder.

---

## Nyt i etape 4 (efter den første spilaften)

- **Målet kan nås.** Kortet er 19 felter langt, og akten slutter, når første hold er i mål, og runden er spillet færdig. Først i mål = +5 smil, andre hold i samme runde = +3. Fuldt spil har 2 akter, hurtigt spil har 1. Der er et loft på 8 runder pr. akt.
- **Gæt på hinanden:** fire nye udfordringer (Hvad svarede de? · Hvem sagde hvad? · Rummet peger · Over eller under), duel-kategorien «Os selv», lyn-spørgsmål om gæsterne og fire nye spørgsmål på telefonsiden. Gamle koder virker stadig.
- **Lyn-spørgsmål:** et vindue viser, hvem der skal svare. Uret starter først, når spillederen trykker GO.
- **Tre kort i stedet for superkræfter og ni varer:** Doubler (dobbelt smil), Skip (ny udfordring) og Skjold. Hver spiller vælger et startkort. Butikken åbner ved hver rundestart, og hvert hold må købe én ting – et af kortene eller et tyveri.
- **Sværere dueller:** ca. 100 nye spørgsmål. De letteste bruges kun i lyn-spørgsmål og Lynrunden.
- **Tydeligere brikker og roligere skærm:** store brikker med holdnavn, skilte ved START og MÅL og «felter til mål» på smil-tavlen. Zombier, kane og blinkende pynt er slået fra (`GG.calm` i `state.js`).
- Et spil, der er gemt i en ældre version, kan ikke fortsættes.

## Nyt i etape 3

- **Finalen – Nissens gåde / Midnatsbaronens gåde.** Efter sidste akt (i hurtigt spil efter akt 1). Svaret er én af spillerne (ud fra deres egne svar, «Hvem i selskabet»-stemmer og historier) eller et ord fra temaets 30+ reserve-gåder. Hints efter placering (3/2/1), et nyt hint hvert 45. sekund, mens de andre vender ryggen til. Buzzer på tast 1–6. Forkert = **NEJ!** og 30 sekunders frys. Rigtigt = **Den Gyldne Sut** og +5 smil. Svaret vises aldrig i spillederpanelet.
- **Aftenens højdepunkter:** 6–8 statistik-kort med roast (flest tabte smil, mest frosset, dyreste sabotage, mest roastet, hurtigste klaring, dårligste mimer …).
- **Prisuddeling:** én pris til hver spiller – ingen pris to gange. Bagefter vinderholdet med Den Gyldne Sut og en slutrulle med alle figurer.
- **Flere roasts:** hver fortæller har mindst 15 personlige replikker, der bruger jeres fakta, spillederens linje og det, der sker i spillet (fejl i træk, tyveri, frys, kort). Ingen gentagelser i samme spil.
- **Nytår er skrevet om:** champagnereaktoren eksploderede ved nedtællingen, og tiden står stille kl. 23:59. Nissen er nu **Den Almægtige Midnatsbaron**. Nye figurer: Raket-Generalen, Champagne-Gollum, Professor Peer-Review med festhat, Krudt-Kurt og Kransekage-Kongen. Nye nytårsopgaver, sange, missioner og Kildefelt-udsagn.
- **Lyd:** alle lyde laves i browseren (ingen lydfiler). «NEJ!» bliver sagt højt med dansk stemme, hvis browseren har en. Tænd/sluk og lydstyrke i spillederpanelet. Lyden starter efter første klik.
- **Regelbogen** har nye kapitler (Finalen, Højdepunkter, Prisuddeling, Lyd) og er rettet, så den passer til det færdige spil.
- **Pakke-scripts:** `pak.ps1` og `pak.sh`.

## Spil uden internet (lokalt)

Dobbeltklik på `index.html` (eller direkte på `spil/index.html`). Alt virker fra en lokal fil, fordi data indlæses med `<script>` og ikke hentes over nettet.

*Bemærk:* Knappen **Del koden** på telefonsiden virker kun, når siden åbnes via https (GitHub Pages). Lokalt bruger man **Kopiér**.

---

## Struktur

```
index.html              forside: "Udfyld dine fakta" / "Start spillet" + temaskift
pak.ps1, pak.sh         laver udgivelse/gloggageddon/ og udgivelse/gloggageddon.zip
indsamling/             telefonsiden (ét spørgsmål pr. skærm, gemmer lokalt, laver kode)
spil/                   tv-spillet
  css/spil.css          layout (kun CSS-variabler – ingen faste farver)
  js/state.js           HELE spiltilstanden i ét JSON-objekt
  js/save.js            autosave, checkpoints, genoptag (også finale/højdepunkter/priser), eksport/import
  js/stats.js           statistik (smil, køb, ulemper, udfordringer pr. hold og spiller, fejl i træk, roasts)
  js/gm.js              spillederpanel + fortryd-stak + lyd/lydstyrke
  js/sfx.js             lydeffekter med Web Audio + «NEJ!» med talesyntese
  js/finale.js          finalen: gåden, hints, buzzer, frys, Den Gyldne Sut
  js/awards.js          højdepunkter, prisuddeling, vinder og slutrulle
  js/shop.js            Sortbørsen ved rundestart, varer, tyveri, skjold, ikoner på smil-tavlen
  js/quiz.js            multiple choice A–D + spørgsmål om gæsterne
  js/powers.js          startkort, Doubler og Skip
  js/events.js          begivenheder
  js/challenges2.js     de 8 udfordringer fra etape 2
  js/challenges3.js     gæt på hinanden: 4 udfordringer fra etape 4
  js/game.js            akter → runder → ture, HUD
  js/scenes.js          opsætning, hold, figurer, intro
  js/board.js           tilfældigt kort med forgreninger + pixel-verden
  js/challenges.js      Hvem af os? · Løgnedetektoren · Mime i stormen · Ryg mod ryg
  js/chance.js          Chancen-felt
  js/duel.js            videns-duel
  js/tutorial.js        tutorial
  js/roast.js           roast-motor + figurernes replikker
  js/fx.js, dice.js, scroll.js
shared/                 codec (koder), pixel-motor, fælles figurdele, fælles CSS
themes/
  registry.js           temaregister (registerTheme, extendTheme)
  sprog-da.js           temaneutral dansk standardtekst, spørgsmål, demo-spillere
  indhold-da.js         quizkategorier, fun facts, roasts
  quiz-da.js            forkerte svarmuligheder (A–D)
  etape2-da.js          tekst og indhold til etape 2
  etape3-da.js          temaneutral tekst til finale, højdepunkter, priser, slutrulle og lyd
  etape4-da.js          kort, lyn-vindue, gætte-udfordringer og sværere quizspørgsmål
  jul.js                ALT for jul: farver, SVG, pixel-sprites, miljøer, fortællere, roasts, kort …
  jul-etape2.js         julens butik, begivenheder, regelbog-kapitler
  jul-etape3.js         julens gåder, rim, priser, højdepunkter, figur-replikker, slutrulle
  nytaar.js             ALT for nytår (samme nøgler)
  nytaar-etape2.js      nytårets butik osv.
  nytaar-etape3.js      nytårets gåder, priser, replikker + nytårsopgaver, sange og missioner
```

**Nyt tema?** Kopiér `themes/jul.js` (og evt. `jul-etape2.js` og `jul-etape3.js`) til fx `themes/paaske.js`, ret `id`, tekster, farver, sprites osv., og tilføj `<script src="../themes/paaske.js">`-linjen i `spil/index.html`, `indsamling/index.html` og `index.html`. Temaet dukker automatisk op som valgmulighed.

**Koderne** er JSON → komprimeret (deflate-raw) → XOR → base64url. Det er *let sløring*, så koden ikke kan læses ved et hurtigt blik – ikke kryptering.
