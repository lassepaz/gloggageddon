/* JUL – etape 2: Gløgg-Gollums Sortbørs, superkræfter, begivenheder, nyt indhold, regelbog og tutorial.
   Lægges oven på temaet fra jul.js (samme tema-objekt). */
window.GG = window.GG || {};
(function () {
  'use strict';
  GG.extendTheme('jul', {
    /* ---------- Butikken ---------- */
    shopItems: [
      { id: 'turbo', type: 'power', ikon: '🦌', navn: 'Rensdyr-turbo', pris: 2, tekst: 'Slå terningen to gange på jeres næste tur.' },
      { id: 'liv', type: 'power', ikon: '❤️', navn: 'Ekstra liv', pris: 3, tekst: 'Prøv en fejlet udfordring igen.' },
      { id: 'kilde', type: 'power', ikon: '📚', navn: 'Kildehenvisning', pris: 3, tekst: 'Fjern to forkerte svar i et quizspørgsmål.' },
      { id: 'hint', type: 'power', ikon: '🎟️', navn: 'Hint-kupon', pris: 4, finale: true, tekst: 'Gemmes til finalen. Den kommer. Den er grim.' },
      { id: 'frys', type: 'harm', ikon: '❄️', navn: 'Sneboldfrys', pris: 2, tekst: 'Holdet springer sin næste tur over.' },
      { id: 'venstre', type: 'harm', ikon: '✋', navn: 'Venstrehånd', pris: 2, tekst: 'Næste tegne-udfordring med den forkerte hånd.' },
      { id: 'gas', type: 'harm', ikon: '😵', navn: 'Gløgg-gas', pris: 3, tekst: 'Holdet svarer med lukkede øjne i næste udfordring.' },
      { id: 'tyveri', type: 'harm', ikon: '💰', navn: 'Grinch-tyveri', pris: 4, tekst: 'Stjæl 2 smil fra et andet hold.' },
      { id: 'skjold', type: 'shield', ikon: '🔰', navn: 'Skjold', pris: 3, tekst: 'Blokerer den næste ulempe mod jer. Maks ét ad gangen.' },
    ],
    /* ---------- Superkræfter ---------- */
    superpowers: [
      { id: 'feltraab', ikon: '📣', navn: 'Feltråb', tekst: 'Fejlede I en udfordring? Råb op – og prøv igen.' },
      { id: 'foerstehjaelp', ikon: '🩹', navn: 'Førstehjælp', tekst: 'Mistede I smil? Få 1 tilbage.' },
      { id: 'salgstale', ikon: '🎤', navn: 'Salgstalen', tekst: '20 sekunders pitch. Rummet giver 0–2 bonus-smil.' },
      { id: 'kildekritik', ikon: '🔎', navn: 'Kildekritik', tekst: 'Få rummet til at dømme et duel-svar igen.' },
      { id: 'fikser', ikon: '🔧', navn: 'Fikser det', tekst: 'Træk en anden udfordring – eller spring den over.' },
      { id: 'kenderen', ikon: '📞', navn: 'Kender en', tekst: 'Spørg én i rummet om hjælp til et svar.' },
    ],
    /* ---------- Begivenheder ---------- */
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
      felt_shop: { w: 24, h: 24, ops: [['C', 'Y', 12, 12, 10], ['C', 'y', 12, 11, 9], ['E', 'b', 12, 15, 7, 5], ['R', 'b', 9, 7, 6, 4], ['R', 'B', 8, 9, 8, 1],
        ['G', 10, 11, ['.#.', '###', '#..', '###', '..#', '###', '.#.'], { '#': 'y' }]] },
      felt_event: { w: 24, h: 24, ops: [['C', 'C', 12, 12, 10], ['C', 'c', 12, 11, 9], ['T', 'y', 13, 3, 7, 13, 12, 13], ['T', 'y', 11, 21, 17, 11, 12, 11]] },
    },

    /* ---------- Regelbog: nye kapitler ---------- */
    rulebookNew: [
      { title: 'Butik', html: '<p><b>Gløgg-Gollums Sortbørs</b> åbner, når et hold lander på butiksfeltet (sækken med $), og for alle hold, når en akt slutter – sidste plads handler først. Man betaler med smil.</p><p><b>Power-ups:</b> 🦌 Rensdyr-turbo (2) – slå to gange · ❤️ Ekstra liv (3) – prøv en fejlet udfordring igen · 📚 Kildehenvisning (3) – fjern to forkerte svar · 🎟️ Hint-kupon (4) – gemmes til finalen.</p><p><b>🔰 Skjold (3)</b> blokerer den næste ulempe mod holdet. Maks ét ad gangen.</p><p>Det, I har købt, vises som små ikoner på smil-tavlen.</p>' },
      { title: 'Ulemper', html: '<p>Ulemper købes i Sortbørsen og gives til et andet hold – man vælger målet med musen.</p><p>❄️ <b>Sneboldfrys</b> (2) – holdet springer næste tur over · ✋ <b>Venstrehånd</b> (2) – næste tegne-udfordring med den forkerte hånd · 😵 <b>Gløgg-gas</b> (3) – lukkede øjne i næste udfordring · 💰 <b>Grinch-tyveri</b> (4) – stjæl 2 smil.</p><p>Har målet et 🔰 skjold, preller ulempen af, og skjoldet er brugt. Pengene er også brugt. Øv.</p>' },
      { title: 'Superkræfter', html: '<p>Hver spiller vælger én superkraft, når figuren laves. Den kan bruges <b>én gang pr. akt</b> – en lille knap dukker op, når den passer.</p><p>📣 <b>Feltråb</b> – prøv en fejlet udfordring igen · 🩹 <b>Førstehjælp</b> – få 1 smil tilbage efter et tab · 🎤 <b>Salgstalen</b> – 20 sekunders pitch, rummet giver 0–2 smil · 🔎 <b>Kildekritik</b> – rummet dømmer et duel-svar igen · 🔧 <b>Fikser det</b> – træk en ny udfordring eller spring over · 📞 <b>Kender en</b> – spørg én i rummet om hjælp.</p>' },
      { title: 'Begivenheder', html: '<p>Cirka hver tredje runde sker der noget ved rundens start:</p><p>🌨️ <b>Snestorm</b> – alle 2 felter tilbage · 🍷 <b>Gløggregn</b> – +1 smil til alle · 🦌 <b>Rensdyr-stormløb</b> – holdene bytter plads · 👶 <b>{boss} vågner</b> – dobbelte smil hele runden · 🔌 <b>Strømsvigt</b> – butikken lukket resten af akten · 🎁 <b>Gaveskred</b> – et tilfældigt hold får en gratis power-up.</p><p><b>Medlidenhedsbonus:</b> ligger et hold alene sidst, får det +1 på terningen og +1 ekstra smil for en klaret udfordring.</p>' },
      { title: 'Nye udfordringer', html: '<p>Udfordringerne trækkes tilfældigt, og alle kommer, før nogen gentages.</p><p><b>Nynne-bunkeren</b> – nyn en sang, de andre gætter · <b>Blind tegning</b> – tegn med lukkede øjne, makkeren guider · <b>Kildefeltet</b> – ægte forskning eller opdigtet? · <b>Grinchens nat</b> – alle lukker øjnene, ét hold stjæler eller lægger en usynlig fælde · <b>Hemmelig mission</b> – gennemfør den inden næste rundes slutning (+2) · <b>Lynrunden</b> – 30 sekunder med A–D-spørgsmål · <b>Ud af sofaen</b> – hent, byg, bevæg · <b>Gløggbaren</b> – skål og vind en power-up (alkoholfri, hvis drikke er slået fra).</p><p>Alle quizspørgsmål har nu svarmulighederne <b>A–D</b>.</p>' },
      { title: 'Spillederpanel', html: '<p>Tryk <b>G</b> (eller den lille ⚙ nederst til højre). Spillet pauser. Panelet viser <b>aldrig</b> svar eller fakta – kun hold, tal og knapper.</p><p>Her kan spillederen: give/tage smil · flytte et hold ét felt · fortryde sidste handling · springe en udfordring over eller trække en ny · sætte på pause · afslutte akten · eksportere og importere spillet som fil.</p><p>Spillet <b>gemmer automatisk</b>. Lukker browseren, spørger spillet ved næste start: «Fortsæt fra runde X?»</p>' },
    ],
    tutorialPatch: {
      'Felterne': { sprites: ['felt_challenge', 'felt_bonus', 'felt_nisse_says', 'felt_chance', 'felt_shop', 'felt_plain'],
        text: '<b>Rødt !</b> = udfordring. <b>Gult smil</b> = gratis smil. <b>Grøn nissehue</b> = "{boss} siger". <b>Lilla ?</b> = CHANCEN. <b>Guld-sæk</b> = Gløgg-Gollums Sortbørs: køb power-ups og ulemper for jeres smil. <b>Grå sten</b> = der sker ingenting.' },
      'De fem udfordringer': { title: 'Udfordringerne',
        text: 'Der er 13 forskellige: fx <b>Hvem af os?</b>, <b>Løgnedetektoren</b>, <b>Mime</b>, <b>Tegn i stormen</b>, <b>Ryg mod ryg</b>, <b>Nynne-bunkeren</b>, <b>Kildefeltet</b>, <b>Grinchens nat</b> og <b>Lynrunden</b>. Før hver udfordring forklarer skærmen, hvad der skal ske. Klaret = <b>+2 smil</b>.' },
    },
    tutorialAdd: { after: 'Papir, sko og lyn-spørgsmål', step: { title: 'Sortbørsen og superkræfter', sprites: ['gollum', 'felt_shop', '@figurer'],
      text: 'I <b>Sortbørsen</b> køber I power-ups til jer selv og <b>ulemper</b> til de andre – fx Sneboldfrys. Et skjold beskytter. Hver af jer har også en <b>superkraft</b>, der kan bruges én gang pr. akt. Og pas på: cirka hver tredje runde sker der en <b>begivenhed</b>.' } },

    text: {
      butikHilsen: ['Nå. Kunder. Gløgg-Gollum HADER kunder. Hvad skal {hold} have, min skat?', 'Kom ind, kom ind. Rør ikke ved gløggen. Den er MIN.', 'Mine priser er faste. Min moral er pyntet med glimmer.'],
      butikTitel: 'Gløgg-Gollums Sortbørs',
      butikBanner: 'GLØGG-GOLLUMS SORTBØRS',
      felt_shop: 'Sortbørsen',
      dobbeltMaerke: '×2 {boss} er vågen – alle smil tæller dobbelt!',
    },
  });
})();
