/* JUL – etape 2: Gløgg-Gollums Sortbørs og kort, begivenheder, nyt indhold, regelbog og tutorial.
   Lægges oven på temaet fra jul.js (samme tema-objekt). */
window.GG = window.GG || {};
(function () {
  'use strict';
  GG.extendTheme('jul', {
    /* ---------- Butikken ---------- */
    shopItems: [
      { id: 'dobbelt', type: 'power', ikon: '✖️2', navn: 'Doubler', pris: 1, tekst: 'Brug den før en udfordring. Klarer I den, får I dobbelt smil.' },
      { id: 'skip', type: 'power', ikon: '⏭️', navn: 'Skip', pris: 1, tekst: 'Slip for en udfordring, og træk en ny.' },
      { id: 'skjold', type: 'power', ikon: '🛡️', navn: 'Skjold', pris: 1, tekst: 'Virker af sig selv, næste gang I mister smil.' },
      { id: 'tyveri', type: 'harm', ikon: '💰', navn: 'Grinch-tyveri', pris: 2, tekst: 'Tag 2 smil fra et andet hold – med det samme.' },
    ],
    events: [
      { id: 'storm', vaegt: 3, navn: 'Snestorm', tekst: 'En iskold vind fejer hen over brættet. Alle mister fodfæstet.' },
      { id: 'regn', vaegt: 3, navn: 'Gløggregn', tekst: 'Det regner med varm gløgg. Ingen ved hvorfor. Ingen klager.' },
      { id: 'stormloeb', vaegt: 2, navn: 'Rensdyr-stormløb', tekst: 'En flok zombie-rensdyr tramper igennem og blander holdene sammen.' },
      { id: 'vaagner', vaegt: 2, navn: '{boss} vågner', tekst: '{nisse} er vågnet fra sin lur og er i STRÅLENDE humør. Kortvarigt.' },
      { id: 'stroemsvigt', vaegt: 2, navn: 'Strømsvigt', tekst: 'Nogen satte for mange julelys i samme stikkontakt.' },
      { id: 'gaveskred', vaegt: 3, navn: 'Gaveskred', tekst: 'Et bjerg af gaver vælter ned over ét heldigt hold.' },
    ],
    challengeInfo: {
      grinch: { title: 'Grinchens nat', sub: 'stjæl eller læg en fælde',
        klar: 'Alle andre lukker øjnene. I har <b>10 sekunder</b> til i hemmelighed at stjæle 1 smil – eller lægge en usynlig fælde foran et andet hold. Ingen dom, ingen point. Kun skam.' },
      bar: { title: 'Gløggbaren', sub: 'skål – og vind en power-up',
        klar: 'En lille skåleopgave ved gløggbaren. Klarer I den, vinder I <b>en gratis power-up</b> i stedet for smil. Uden drikke-elementer er opgaven alkoholfri.' },
    },
    medlidenhed: ['Julemandens velgørenhedsfond har ondt af jer.', 'Selv rensdyrene synes, det er pinligt.', 'Det er ikke julegave-niveau. Det er trøstepræmie-niveau.', 'Nogen skal jo være sidst. Men ikke SÅ meget.'],

    sangBank: [
      { t: 'Last Christmas', k: 'Wham!' }, { t: 'All I Want for Christmas Is You', k: 'Mariah Carey' }, { t: 'Jingle Bells', k: 'alle kender den' },
      { t: 'Højt fra træets grønne top', k: 'dansk julesalme' }, { t: 'Nu er det jul igen', k: 'rundt om træet' }, { t: 'Rudolf med den røde tud', k: 'julesang' },
      { t: 'Feliz Navidad', k: 'José Feliciano' }, { t: 'Driving Home for Christmas', k: 'Chris Rea' }, { t: 'Jingle Bell Rock', k: 'Bobby Helms' },
      { t: 'Sikken voldsom trængsel og alarm', k: 'dansk julesang' },
    ],
    blindMotiver: ['Et juletræ', 'En nissehue', 'En snemand', 'Et rensdyr', 'En pakke med sløjfe', 'En kane'],
    barMed: ['Skål i gløgg med {navn} og sig «glædelig jul» på tre forskellige sprog. Hele holdet tager en tår.'],
    barUden: ['Skål i saftevand med {navn} og sig «glædelig jul» på tre forskellige sprog.'],

    quizForkerte: {
      'Hvad hedder rensdyret med den røde næse?': ['Dasher', 'Rasmus', 'Comet'],
      'Hvor mange låger har en traditionel julekalender?': ['12', '25', '31'],
      'Hvem synger "Last Christmas"?': ['Queen', 'Duran Duran', 'Culture Club'],
      'Hvad hedder den grønne figur, der stjæler julen?': ['Shrek', 'Gremlin', 'Grumpy'],
      'I hvilken film bliver Kevin glemt derhjemme i julen?': ['Love Actually', 'Jul i Juleby', 'Elf'],
      'Hvilket land giver hvert år London juletræet på Trafalgar Square?': ['Danmark', 'Sverige', 'Finland'],
      'Hvem skrev "Et juleeventyr" om gnieren Scrooge?': ['Mark Twain', 'Oscar Wilde', 'Jane Austen'],
      'Hvilken dansk forfatter lavede det ældste kendte flettede julehjerte?': ['Karen Blixen', 'N.F.S. Grundtvig', 'Ludvig Holberg'],
      'Hvilken dato fejrer man Lucia?': ['6. december', '1. december', '21. december'],
      'Hvad hedder Mariah Careys julehit fra 1994?': ['Santa Baby', 'Last Christmas', 'Christmas Lights'],
      'Hvad kaldes dagen, hvor julebryggen kommer på værtshusene?': ['B-dag', 'Bryg-fredag', 'Julefrokostdagen'],
      'Hvilken sovs hælder man over risalamande?': ['Vaniljesovs', 'Hindbærsovs', 'Karamelsovs'],
      'Hvor mange rensdyr trækker julemandens kane i det klassiske digt – uden Rudolf?': ['6', '9', '12'],
      'Under hvilken plante må man kysse i julen?': ['Kristtorn', 'Julestjerne', 'Vedbend'],
      'Hvad hedder Tjajkovskijs berømte julebalet?': ['Svanesøen', 'Tornerose', 'Askepot'],
      'Hvem opfandt julemærket i 1904?': ['H.C. Andersen', 'Kong Christian 9.', 'En sognepræst fra Odense'],
    },

    sprites: {
      felt_event: { w: 24, h: 24, ops: [['C', 'C', 12, 12, 10], ['C', 'c', 12, 11, 9], ['T', 'y', 13, 3, 7, 13, 12, 13], ['T', 'y', 11, 21, 17, 11, 12, 11]] },
    },

    /* ---------- Regelbog: nye kapitler ---------- */
    rulebookNew: [
      { title: 'Butik og kort', html: '<p><b>Gløgg-Gollums Sortbørs</b> åbner for alle hold ved starten af hver runde (fra 2. runde). Hvert hold må købe <b>én ting pr. runde</b> og betaler med smil. Man kan ikke købe et kort, man allerede har.</p><p>✖️2 <b>Doubler</b> (1 smil) – brug den, før I går i gang med en udfordring. Klarer I den, tæller den dobbelt.</p><p>⏭️ <b>Skip</b> (1 smil) – træk en ny udfordring i stedet for den, I fik.</p><p>🛡️ <b>Skjold</b> (1 smil) – beskytter af sig selv, næste gang I ville miste smil: tyveri, duel, fælde eller et surt chancekort.</p><p>💰 <b>Grinch-tyveri</b> (2 smil) – tag 2 smil fra et andet hold. Har holdet et skjold, får I ingenting.</p><p>Hver spiller vælger også <b>ét startkort</b>, når figuren laves. Holdets kort vises på smil-tavlen. Doubler og Skip bruges med knapperne på «Vi er klar»-skærmen.</p>' },
      { title: 'Begivenheder', html: '<p>Cirka hver tredje runde sker der noget ved rundens start:</p><p>🌨️ <b>Snestorm</b> – alle 2 felter tilbage · 🍷 <b>Gløggregn</b> – +1 smil til alle · 🦌 <b>Rensdyr-stormløb</b> – holdene bytter plads · 👶 <b>{boss} vågner</b> – dobbelte smil hele runden · 🔌 <b>Strømsvigt</b> – butikken lukket i den runde · 🎁 <b>Gaveskred</b> – et tilfældigt hold får et gratis kort.</p><p><b>Medlidenhedsbonus:</b> ligger et hold alene sidst, får det +1 på terningen og +1 ekstra smil for en klaret udfordring.</p>' },
      { title: 'Gæt på hinanden', html: '<p>Lidt over halvdelen af udfordringerne handler om jer selv. Fakta om jeres eget hold bruges aldrig mod jer.</p><p><b>Hvad svarede de?</b> – 3 spørgsmål om de andre gæster med fire svar. Find det, personen selv har skrevet.</p><p><b>Hvem sagde hvad?</b> – 3–4 svar på det samme spørgsmål. Sæt de rigtige navne på (75 sek.).</p><p><b>Rummet peger</b> – «Hvem ville først fare vild i IKEA?» I gætter på én, og så peger alle andre på samme tid.</p><p><b>Over eller under</b> – er det rigtige tal højere eller lavere end det, skærmen viser?</p><p>Alle fire giver <b>+1 smil pr. rigtigt gæt</b>. Mangler der svar fra gæsterne, vælger spillet bare en anden udfordring.</p>' },
      { title: 'Flere udfordringer', html: '<p>Udfordringerne trækkes tilfældigt, og dem I har prøvet mindst, kommer først.</p><p><b>Nynne-bunkeren</b> – nyn en sang, de andre gætter · <b>Blind tegning</b> – tegn med lukkede øjne, makkeren guider · <b>Kildefeltet</b> – ægte forskning eller opdigtet? · <b>Grinchens nat</b> – alle lukker øjnene, ét hold stjæler eller lægger en usynlig fælde · <b>Hemmelig mission</b> – gennemfør den inden næste rundes slutning (+2) · <b>Lynrunden</b> – 30 sekunder med A–D-spørgsmål · <b>Ud af sofaen</b> – hent, byg, bevæg · <b>Gløggbaren</b> – skål og vind et gratis kort (alkoholfri, hvis drikke er slået fra).</p>' },
      { title: 'Spillederpanel', html: '<p>Tryk <b>G</b> (eller den lille ⚙ nederst til højre). Spillet pauser. Panelet viser <b>aldrig</b> svar eller fakta – kun hold, tal og knapper.</p><p>Her kan spillederen: give/tage smil · flytte et hold ét felt · fortryde sidste handling · springe en udfordring over eller trække en ny · sætte på pause · afslutte akten · eksportere og importere spillet som fil.</p><p>Spillet <b>gemmer automatisk</b>. Lukker browseren, spørger spillet ved næste start: «Fortsæt fra runde X?»</p>' },
    ],
    tutorialPatch: {
      'Felterne': { sprites: ['felt_challenge', 'felt_bonus', 'felt_nisse_says', 'felt_chance', 'felt_plain'],
        text: '<b>Rødt !</b> = udfordring. <b>Gult smil</b> = gratis smil. <b>Grøn nissehue</b> = "{boss} siger". <b>Lilla ?</b> = CHANCEN. <b>Grå sten</b> = der sker ingenting.' },
      'De fem udfordringer': { title: 'Udfordringerne',
        text: 'Der er 17 forskellige, og over halvdelen handler om <b>jer selv</b>: fx <b>Hvem af os?</b>, <b>Hvad svarede de?</b>, <b>Hvem sagde hvad?</b> og <b>Rummet peger</b>. Resten er mime, tegning, sange og andet, I kan blive uvenner over. Før hver udfordring forklarer skærmen, hvad der skal ske. Klaret = <b>+2 smil</b>, eller +1 pr. rigtigt gæt.' },
    },
    tutorialAdd: { after: 'Papir, sko og lyn-spørgsmål', step: { title: 'Sortbørsen og jeres kort', sprites: ['gollum', '@figurer'],
      text: '<b>✖️2 Doubler</b>: dobbelt smil for næste udfordring. <b>⏭️ Skip</b>: træk en ny udfordring. <b>🛡️ Skjold</b>: beskytter jer, næste gang I ville miste smil. Hver spiller vælger ét kort fra start. Ved hver ny runde åbner <b>Sortbørsen</b>, hvor hvert hold må købe <b>én ting</b> – også et <b>tyveri</b> fra de andre.' } },

    text: {
      butikHilsen: ['Nå. Kunder. Gløgg-Gollum HADER kunder. Hvem vil have hvad, min skat?', 'Kom ind, kom ind. Rør ikke ved gløggen. Den er MIN.', 'Mine priser er faste. Min moral er pyntet med glimmer.'],
      butikTitel: 'Gløgg-Gollums Sortbørs',
      dobbeltMaerke: '×2 {boss} er vågen – alle smil tæller dobbelt!',
    },
  });
})();
