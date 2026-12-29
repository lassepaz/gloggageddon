/* NYTÅR – etape 2: Champagne-Gollums Sortbørs og kort, begivenheder, nyt indhold, regelbog og tutorial.
   Lægges oven på temaet fra nytaar.js. Ingen juleord her. */
window.GG = window.GG || {};
(function () {
  'use strict';
  GG.extendTheme('nytaar', {
    shopItems: [
      { id: 'dobbelt', type: 'power', ikon: '✖️2', navn: 'Doubler', pris: 1, tekst: 'Brug den før en udfordring. Klarer I den, får I dobbelt smil.' },
      { id: 'skip', type: 'power', ikon: '⏭️', navn: 'Skip', pris: 1, tekst: 'Slip for en udfordring, og træk en ny.' },
      { id: 'skjold', type: 'power', ikon: '🛡️', navn: 'Skjold', pris: 1, tekst: 'Virker af sig selv, næste gang I mister smil.' },
      { id: 'tyveri', type: 'harm', ikon: '💰', navn: 'Midnatstyveri', pris: 2, tekst: 'Tag 2 smil fra et andet hold – med det samme.' },
    ],
    events: [
      { id: 'storm', vaegt: 3, navn: 'Konfettistorm', tekst: 'En orkan af konfetti fejer hen over brættet. Ingen kan se noget.' },
      { id: 'regn', vaegt: 3, navn: 'Champagneregn', tekst: 'Det regner med bobler. Ingen ved hvorfor. Ingen klager.' },
      { id: 'stormloeb', vaegt: 2, navn: 'Zombie-stormløb', tekst: 'En flok zombie-festgæster på vej til baren blander holdene sammen.' },
      { id: 'vaagner', vaegt: 2, navn: '{boss} vågner', tekst: '{nisse} er vågnet fra sin lur på tronen og er i STRÅLENDE humør. Kortvarigt. Uret tikker næsten.' },
      { id: 'stroemsvigt', vaegt: 2, navn: 'Strømsvigt', tekst: 'Nogen satte lysslangen, karaokemaskinen og fondueen i samme stikkontakt.' },
      { id: 'gaveskred', vaegt: 3, navn: 'Godteposeskred', tekst: 'Et bjerg af festposer vælter ned over ét heldigt hold.' },
    ],
    challengeInfo: {
      grinch: { title: 'Midnatsrøveren', sub: 'stjæl eller læg en fælde',
        klar: 'Alle andre lukker øjnene. I har <b>10 sekunder</b> til i hemmelighed at stjæle 1 smil – eller lægge en usynlig fælde foran et andet hold. Ingen dom, ingen point. Kun skam.' },
      bar: { title: 'Boblebaren', sub: 'skål – og vind en power-up',
        klar: 'En lille skåleopgave i boblebaren. Klarer I den, vinder I <b>en gratis power-up</b> i stedet for smil. Uden drikke-elementer er opgaven alkoholfri.' },
    },
    medlidenhed: ['Universet har ondt af jer. Det sender konfetti.', 'Selv raketterne synes, det er pinligt.', 'Det er ikke et nytårsforsæt. Det er nødhjælp.', 'Nogen skal jo være sidst. Men ikke SÅ meget.'],

    sangBank: [
      { t: 'Happy New Year', k: 'ABBA' }, { t: 'Auld Lang Syne', k: 'den skotske klassiker' }, { t: 'The Final Countdown', k: 'Europe' },
      { t: 'Celebration', k: 'Kool & The Gang' }, { t: 'I Gotta Feeling', k: 'Black Eyed Peas' }, { t: 'Don\'t Stop Me Now', k: 'Queen' },
      { t: 'Uptown Funk', k: 'Mark Ronson & Bruno Mars' }, { t: 'September', k: 'Earth, Wind & Fire' }, { t: 'Firework', k: 'Katy Perry' },
      { t: 'Party Rock Anthem', k: 'LMFAO' },
    ],
    blindMotiver: ['Et fyrværkeri-batteri', 'En champagneflaske', 'Et ur, der slår tolv', 'En kransekage', 'En festhat', 'En raket'],
    barMed: ['Skål i bobler med {navn} og sig «godt nytår» på tre forskellige sprog. Hele holdet tager en tår.'],
    barUden: ['Skål i sodavand med {navn} og sig «godt nytår» på tre forskellige sprog.'],

    quizForkerte: {
      'Hvad hedder ABBA-sangen, der ofte spilles ved nytår?': ['Dancing Queen', 'Waterloo', 'Thank You for the Music'],
      'Hvor mange slag slår uret ved midnat?': ['10', '24', '60'],
      'Hvad hopper mange danskere ned fra ved midnat?': ['Et bord', 'En sofa', 'En trappe'],
      'Hvilken kage spises traditionelt til nytår i Danmark?': ['Lagkage', 'Æblekage', 'Brunsviger'],
      'Fra hvilket fransk område kommer ægte champagne?': ['Bordeaux', 'Bourgogne', 'Provence'],
      'Hvad hedder sangen, der begynder "Should auld acquaintance be forgot"?': ['Danny Boy', 'Amazing Grace', 'Scotland the Brave'],
      'I hvilken by falder en stor kugle på Times Square ved midnat?': ['Chicago', 'London', 'Las Vegas'],
      'Hvilket urs tolv slag sendes i radio og tv ved midnat i Danmark?': ['Big Ben', 'Domkirkens ur i Aarhus', 'Frue Kirkes ur'],
      'Hvem holder nytårstale den 1. januar i Danmark?': ['Kongen', 'Folketingets formand', 'Københavns overborgmester'],
      'Hvad hedder sketchen med Miss Sophie og butleren James?': ['Butleren og jeg', 'Te for to', 'Middag kl. 8'],
      'Hvad kalder man et løfte om at ændre sig i det nye år?': ['Et årsmål', 'En midnatsed', 'Et årsløfte'],
      'Hvilket dyr er år 2026 i den kinesiske dyrekreds?': ['Slangen', 'Dragen', 'Geden'],
      'Hvilken fisk er traditionel nytårsmad i Danmark?': ['Laks', 'Sild', 'Rødspætte'],
      'Hvad spiser man 12 af ved midnat i Spanien?': ['Oliven', 'Mandler', 'Rosiner'],
      'Hvilken ø-stat i Stillehavet er blandt de første til at gå ind i det nye år?': ['Fiji', 'Hawaii', 'Tahiti'],
      'Hvad smadrer man traditionelt mod venners døre nytårsaften?': ['Gamle tallerkener af plastik', 'Æg', 'Tomme flasker'],
    },

    sprites: {
      felt_event: { w: 24, h: 24, ops: [['C', 'q', 12, 12, 10], ['C', 'M', 12, 11, 9], ['T', 'y', 13, 3, 7, 13, 12, 13], ['T', 'y', 11, 21, 17, 11, 12, 11]] },
    },

    rulebookNew: [
      { title: 'Butik og kort', html: '<p><b>Champagne-Gollums Sortbørs</b> åbner for alle hold ved starten af hver runde (fra 2. runde). Hvert hold må købe <b>én ting pr. runde</b> og betaler med smil. Man kan ikke købe et kort, man allerede har.</p><p>✖️2 <b>Doubler</b> (1 smil) – brug den, før I går i gang med en udfordring. Klarer I den, tæller den dobbelt.</p><p>⏭️ <b>Skip</b> (1 smil) – træk en ny udfordring i stedet for den, I fik.</p><p>🛡️ <b>Skjold</b> (1 smil) – beskytter af sig selv, næste gang I ville miste smil: tyveri, duel, fælde eller et surt chancekort.</p><p>💰 <b>Midnatstyveri</b> (2 smil) – tag 2 smil fra et andet hold. Har holdet et skjold, får I ingenting.</p><p>Hver spiller vælger også <b>ét startkort</b>, når figuren laves. Holdets kort vises på smil-tavlen. Doubler og Skip bruges med knapperne på «Vi er klar»-skærmen.</p>' },
      { title: 'Begivenheder', html: '<p>Cirka hver tredje runde sker der noget ved rundens start:</p><p>🎊 <b>Konfettistorm</b> – alle 2 felter tilbage · 🥂 <b>Champagneregn</b> – +1 smil til alle · 🧟 <b>Zombie-stormløb</b> – holdene bytter plads · 🎩 <b>{boss} vågner</b> – dobbelte smil hele runden · 🔌 <b>Strømsvigt</b> – butikken lukket i den runde · 🎁 <b>Godteposeskred</b> – et tilfældigt hold får et gratis kort.</p><p><b>Medlidenhedsbonus:</b> ligger et hold alene sidst, får det +1 på terningen og +1 ekstra smil for en klaret udfordring.</p>' },
      { title: 'Gæt på hinanden', html: '<p>Lidt over halvdelen af udfordringerne handler om jer selv. Fakta om jeres eget hold bruges aldrig mod jer.</p><p><b>Hvad svarede de?</b> – 3 spørgsmål om de andre gæster med fire svar. Find det, personen selv har skrevet.</p><p><b>Hvem sagde hvad?</b> – 3–4 svar på det samme spørgsmål. Sæt de rigtige navne på (75 sek.).</p><p><b>Rummet peger</b> – «Hvem ville først fare vild i IKEA?» I gætter på én, og så peger alle andre på samme tid.</p><p><b>Over eller under</b> – er det rigtige tal højere eller lavere end det, skærmen viser?</p><p>Alle fire giver <b>+1 smil pr. rigtigt gæt</b>. Mangler der svar fra gæsterne, vælger spillet bare en anden udfordring.</p>' },
      { title: 'Flere udfordringer', html: '<p>Udfordringerne trækkes tilfældigt, og dem I har prøvet mindst, kommer først.</p><p><b>Nynne-bunkeren</b> – nyn en sang, de andre gætter · <b>Blind tegning</b> – tegn med lukkede øjne, makkeren guider · <b>Kildefeltet</b> – ægte forskning eller opdigtet? · <b>Midnatsrøveren</b> – alle lukker øjnene, ét hold stjæler eller lægger en usynlig fælde · <b>Hemmelig mission</b> – gennemfør den inden næste rundes slutning (+2) · <b>Lynrunden</b> – 30 sekunder med A–D-spørgsmål · <b>Ud af sofaen</b> – hent, byg, bevæg · <b>Boblebaren</b> – skål og vind et gratis kort (alkoholfri, hvis drikke er slået fra).</p>' },
      { title: 'Spillederpanel', html: '<p>Tryk <b>G</b> (eller den lille ⚙ nederst til højre). Spillet pauser. Panelet viser <b>aldrig</b> svar eller fakta – kun hold, tal og knapper.</p><p>Her kan spillederen: give/tage smil · flytte et hold ét felt · fortryde sidste handling · springe en udfordring over eller trække en ny · sætte på pause · afslutte akten · eksportere og importere spillet som fil.</p><p>Spillet <b>gemmer automatisk</b>. Lukker browseren, spørger spillet ved næste start: «Fortsæt fra runde X?»</p>' },
    ],
    tutorialPatch: {
      'Felterne': { sprites: ['felt_challenge', 'felt_bonus', 'felt_nisse_says', 'felt_chance', 'felt_plain'],
        text: '<b>Rødt !</b> = udfordring. <b>Gult smil</b> = gratis smil. <b>Pink festhat</b> = "{boss} siger". <b>Lilla ?</b> = CHANCEN. <b>Grå sten</b> = der sker ingenting.' },
      'De fem udfordringer': { title: 'Udfordringerne',
        text: 'Der er 17 forskellige, og over halvdelen handler om <b>jer selv</b>: fx <b>Hvem af os?</b>, <b>Hvad svarede de?</b>, <b>Hvem sagde hvad?</b> og <b>Rummet peger</b>. Resten er mime, tegning, sange og andet, I kan blive uvenner over. Før hver udfordring forklarer skærmen, hvad der skal ske. Klaret = <b>+2 smil</b>, eller +1 pr. rigtigt gæt.' },
    },
    tutorialAdd: { after: 'Papir, sko og lyn-spørgsmål', step: { title: 'Sortbørsen og jeres kort', sprites: ['bobbleGollum', '@figurer'],
      text: '<b>✖️2 Doubler</b>: dobbelt smil for næste udfordring. <b>⏭️ Skip</b>: træk en ny udfordring. <b>🛡️ Skjold</b>: beskytter jer, næste gang I ville miste smil. Hver spiller vælger ét kort fra start. Ved hver ny runde åbner <b>Sortbørsen</b>, hvor hvert hold må købe <b>én ting</b> – også et <b>tyveri</b> fra de andre.' } },

    text: {
      butikHilsen: ['Nå. Kunder. Champagne-Gollum HADER kunder. Hvem vil have hvad, min skat?', 'Kom ind, kom ind. Rør ikke ved boblerne. De er MINE.', 'Mine priser er faste. Min moral er drysset med glimmer.'],
      butikTitel: 'Champagne-Gollums Sortbørs',
      dobbeltMaerke: '×2 {boss} er vågen – alle smil tæller dobbelt!',
    },
  });
})();
