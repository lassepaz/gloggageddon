/* Etape 3 – temaneutral dansk tekst: finalen (gåden), højdepunkter, prisuddeling, slutrulle og lyd.
   INGEN højtidsord her. Temaerne (jul-etape3.js, nytaar-etape3.js) lægger navne, gåder, rim, priser,
   højdepunkts-kort, figur-replikker og slutrulle oveni. */
window.GG = window.GG || {};
(function (L) {
  'use strict';

  /* Den Gyldne Sut er værd så mange smil */
  L.finaleSutSmil = 5;

  Object.assign(L.text, {
    /* --- Finalen --- */
    finaleBanner: 'FINALEN',
    finaleNavn: 'Gåden',
    sutNavn: 'Den Gyldne Sut',
    finaleSubPerson: 'Svaret er én af jer',
    finaleSubOrd: 'Svaret er et ord eller en ting',
    finaleReglerKnap: 'Hvordan virker det?',
    finaleReglerTitel: 'Sådan løser I gåden',
    finaleRegler: '• Gåden står på skærmen. Svaret er enten <b>én af jer</b> eller <b>et ord</b>.<br>• Hvert {n}. sekund får ét hold et <b>hint</b>, mens de andre vender ryggen til. Det bedst placerede hold får først.<br>• Ved I svaret? Tryk holdets <b>tast</b> (eller klik på holdet). Tiden stopper, og I svarer.<br>• Forkert svar = <b>NEJ!</b> og holdet er frosset i {f} sekunder.<br>• Rigtigt svar = <b>{sut}</b> og <b>+{smil} smil</b>.',
    finaleStart: 'Vis gåden!',
    finaleBuzzHint: 'Tryk holdets tast (1–6) for at buzze.',
    finaleGivOp: 'Afslør svaret',
    finaleNaesteHint: 'Næste hint om <b>{n}</b> sek. → <b>{hold}</b>',
    finaleSidsteChance: 'Ikke flere hints. Sidste chance: <b>{n}</b> sek.',
    finaleIngenFlereHints: 'Alle hints er brugt. I har {n} sekunder til at buzze!',
    finaleHintTal: 'hints: {n}/{m}',
    finaleFrosset: '❄ {n}',
    finaleVendRyggen: 'ALLE UNDTAGEN {hold} VENDER RYGGEN TIL',
    finaleHintTil: 'Hint {i} af {m} til {hold}',
    finaleHintSkjules: 'Hintet forsvinder om lidt. Husk det.',
    finaleAndreVender: 'Alle andre hold vender ryggen til!',
    finaleSvarer: '{hold} svarer!',
    finaleKlikPerson: 'Klik på den person, gåden handler om.',
    finaleSkrivSvar: 'Skriv svaret og tryk Enter.',
    finalePh: 'Jeres svar …',
    finaleSvarKnap: 'Svar',
    finaleFortryd: 'Fortryd (ingen straf)',
    finaleNej: 'NEJ!',
    finaleNejTale: 'NEJ!',
    finaleNejTekst: '{hold} er frosset i <b>{n} sekunder</b>. Tænk over, hvad I har gjort.',
    finaleRigtigt: 'RIGTIGT!',
    finaleVinder: '{hold} vinder {sutNavn}! (+{n} smil)',
    finaleIngen: 'Ingen løste gåden',
    finaleOpgivet: 'I gav op',
    finaleSvaretVar: 'Svaret var:',
    finaleIngenTekst: 'Ingen får Den Gyldne Sut i år. Den bliver i skabet. Den er ikke sur. Jo, den er.',
    finaleGivOpTitel: 'Give op?',
    finaleGivOpTekst: 'Svaret bliver afsløret, og ingen vinder Den Gyldne Sut.',
    finaleGivOpJa: 'Ja, afslør svaret',
    finaleGivOpNej: 'Nej, vi prøver videre',

    /* Hints (værdier er spillernes egne svar) */
    fh_ret: 'Personens yndlingsret er <b>{v}</b>.',
    fh_million: 'Ville bruge en million på: <b>{v}</b>',
    fh_barndom: 'Ville som barn være: <b>{v}</b>',
    fh_irriterer: 'Bliver irriteret over: <b>{v}</b>',
    fh_elevator: 'Vil helst sidde fast i en elevator med: <b>{v}</b>',
    fh_film: 'Personens yndlingsfilm er <b>{v}</b>.',
    fh_sang: 'Personens yndlingssang i højtiden er <b>{v}</b>.',
    fh_tal: 'Tallet <b>{v}</b> siger noget om personen: {om}.',
    fh_god: 'Personen er overraskende god til <b>{v}</b>.',
    fh_daarlig: 'Personen er elendig til <b>{v}</b>.',
    fh_dumkoeb: 'Personen har engang købt <b>{v}</b>.',
    fh_apoMed: 'Til apokalypsen tager personen <b>{v}</b> med.',
    fh_apoDoed: 'I apokalypsen dør personen først sådan her: <b>{v}</b>.',
    fh_vane: 'Personens værste vane: <b>{v}</b>.',
    fh_job: 'Personen forklarer sit job sådan: <b>«{v}»</b>.',
    fh_sigertit: 'Personen siger alt for tit <b>{v}</b>.',
    fh_hemmelig: 'En lille hemmelighed: <b>«{v}»</b>',
    fh_pinlig: 'Personens mest pinlige øjeblik: <b>«{v}»</b>',
    fh_vote: 'Flest i selskabet mener, at personen <b>{v}</b>.',
    fh_historie: 'En anonym kilde fortæller: <b>«{v}»</b>',
    fh_linje: 'Spillederen siger om personen: <b>«{v}»</b>',
    fh_bogstaver: 'Personens fornavn har <b>{v}</b> bogstaver.',
    fh_unik: 'Det, der er helt personens eget: <b>«{v}»</b>',
    fh_ordBogstaver: 'Svaret har <b>{v}</b> bogstaver.',
    fh_ordForbogstav: 'Svaret begynder med <b>{v}</b>.',
    fhIngenFlere: 'Der er ikke flere hints. Brug hovedet. Eller hinanden.',

    /* --- Højdepunkter --- */
    hlBanner: 'AFTENENS HØJDEPUNKTER',
    hlBanner2: 'tallene lyver ikke (det gør I)',
    hlTaeller: 'Højdepunkt {i} af {n}',
    hlNaeste: 'Næste højdepunkt',
    hlVidere: 'Videre til prisuddelingen',

    /* --- Prisuddeling --- */
    prisBanner: 'PRISUDDELINGEN',
    prisBanner2: 'alle vinder noget. Desværre.',
    prisTaeller: 'Pris {i} af {n}',
    prisFor: 'Prisen for …',
    prisTrommer: 'Og prisen går til …',
    prisNaeste: 'Næste pris',
    prisVidere: 'Og vinderen er …',
    prisReserve: 'Æresprisen for at være {navn}',

    /* --- Slut og slutrulle --- */
    slutSutLinje: '{sut} gik til <b>{hold}</b>, som løste gåden.',
    slutIngenSut: 'Ingen løste gåden. {sut} bliver i skabet til næste år.',
    slutrulleKnap: 'Slutrulle',
    slutrulleMedvirkende: 'Medvirkende',
    slutrulleFigurer: 'Figurerne',
    slutrulleBoss: 'og {boss} som sig selv',
    slutrulleSlut: 'SLUT',

    /* --- Lyd (spillederpanelet) --- */
    gmLydstyrke: 'Lydstyrke',
  });
})(GG.lang);
