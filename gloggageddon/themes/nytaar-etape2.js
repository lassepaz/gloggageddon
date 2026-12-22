/* NYTÅR – etape 2: Champagne-Gollums Sortbørs, superkræfter, begivenheder, nyt indhold, regelbog og tutorial.
   Lægges oven på temaet fra nytaar.js. Ingen juleord her. */
window.GG = window.GG || {};
(function () {
  'use strict';
  GG.extendTheme('nytaar', {
    shopItems: [
      { id: 'turbo', type: 'power', ikon: '🚀', navn: 'Raket-turbo', pris: 2, tekst: 'Slå terningen to gange på jeres næste tur.' },
      { id: 'liv', type: 'power', ikon: '❤️', navn: 'Ekstra liv', pris: 3, tekst: 'Prøv en fejlet udfordring igen.' },
      { id: 'kilde', type: 'power', ikon: '📚', navn: 'Kildehenvisning', pris: 3, tekst: 'Fjern to forkerte svar i et quizspørgsmål.' },
      { id: 'hint', type: 'power', ikon: '🎟️', navn: 'Hint-kupon', pris: 4, finale: true, tekst: 'Gemmes til finalen. Den kommer. Den er grim.' },
      { id: 'frys', type: 'harm', ikon: '💥', navn: 'Kanonslag-chok', pris: 2, tekst: 'Holdet er så chokeret, at det springer næste tur over.' },
      { id: 'venstre', type: 'harm', ikon: '✋', navn: 'Venstrehånd', pris: 2, tekst: 'Næste tegne-udfordring med den forkerte hånd.' },
      { id: 'gas', type: 'harm', ikon: '🍾', navn: 'Boble-gas', pris: 3, tekst: 'Holdet svarer med lukkede øjne i næste udfordring.' },
      { id: 'tyveri', type: 'harm', ikon: '💰', navn: 'Midnatstyveri', pris: 4, tekst: 'Stjæl 2 smil fra et andet hold.' },
      { id: 'skjold', type: 'shield', ikon: '🔰', navn: 'Skjold', pris: 3, tekst: 'Blokerer den næste ulempe mod jer. Maks ét ad gangen.' },
    ],
    superpowers: [
      { id: 'feltraab', ikon: '📣', navn: 'Feltråb', tekst: 'Fejlede I en udfordring? Råb op – og prøv igen.' },
      { id: 'foerstehjaelp', ikon: '🩹', navn: 'Førstehjælp', tekst: 'Mistede I smil? Få 1 tilbage.' },
      { id: 'salgstale', ikon: '🎤', navn: 'Salgstalen', tekst: '20 sekunders pitch. Rummet giver 0–2 bonus-smil.' },
      { id: 'kildekritik', ikon: '🔎', navn: 'Kildekritik', tekst: 'Få rummet til at dømme et duel-svar igen.' },
      { id: 'fikser', ikon: '🔧', navn: 'Fikser det', tekst: 'Træk en anden udfordring – eller spring den over.' },
      { id: 'kenderen', ikon: '📞', navn: 'Kender en', tekst: 'Spørg én i rummet om hjælp til et svar.' },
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
      felt_shop: { w: 24, h: 24, ops: [['C', 'Y', 12, 12, 10], ['C', 'y', 12, 11, 9], ['E', 'm', 12, 15, 7, 5], ['R', 'm', 9, 7, 6, 4], ['R', 'M', 8, 9, 8, 1],
        ['G', 10, 11, ['.#.', '###', '#..', '###', '..#', '###', '.#.'], { '#': 'y' }]] },
      felt_event: { w: 24, h: 24, ops: [['C', 'q', 12, 12, 10], ['C', 'M', 12, 11, 9], ['T', 'y', 13, 3, 7, 13, 12, 13], ['T', 'y', 11, 21, 17, 11, 12, 11]] },
    },

    rulebookNew: [
      { title: 'Butik', html: '<p><b>Champagne-Gollums Sortbørs</b> åbner, når et hold lander på butiksfeltet (sækken med $), og for alle hold, når en akt slutter – sidste plads handler først. Man betaler med smil.</p><p><b>Power-ups:</b> 🚀 Raket-turbo (2) – slå to gange · ❤️ Ekstra liv (3) – prøv en fejlet udfordring igen · 📚 Kildehenvisning (3) – fjern to forkerte svar · 🎟️ Hint-kupon (4) – gemmes til finalen.</p><p><b>🔰 Skjold (3)</b> blokerer den næste ulempe mod holdet. Maks ét ad gangen.</p><p>Det, I har købt, vises som små ikoner på smil-tavlen.</p>' },
      { title: 'Ulemper', html: '<p>Ulemper købes i Sortbørsen og gives til et andet hold – man vælger målet med musen.</p><p>💥 <b>Kanonslag-chok</b> (2) – holdet springer næste tur over · ✋ <b>Venstrehånd</b> (2) – næste tegne-udfordring med den forkerte hånd · 🍾 <b>Boble-gas</b> (3) – lukkede øjne i næste udfordring · 💰 <b>Midnatstyveri</b> (4) – stjæl 2 smil.</p><p>Har målet et 🔰 skjold, preller ulempen af, og skjoldet er brugt. Pengene er også brugt. Øv.</p>' },
      { title: 'Superkræfter', html: '<p>Hver spiller vælger én superkraft, når figuren laves. Den kan bruges <b>én gang pr. akt</b> – en lille knap dukker op, når den passer.</p><p>📣 <b>Feltråb</b> – prøv en fejlet udfordring igen · 🩹 <b>Førstehjælp</b> – få 1 smil tilbage efter et tab · 🎤 <b>Salgstalen</b> – 20 sekunders pitch, rummet giver 0–2 smil · 🔎 <b>Kildekritik</b> – rummet dømmer et duel-svar igen · 🔧 <b>Fikser det</b> – træk en ny udfordring eller spring over · 📞 <b>Kender en</b> – spørg én i rummet om hjælp.</p>' },
      { title: 'Begivenheder', html: '<p>Cirka hver tredje runde sker der noget ved rundens start:</p><p>🎊 <b>Konfettistorm</b> – alle 2 felter tilbage · 🥂 <b>Champagneregn</b> – +1 smil til alle · 🧟 <b>Zombie-stormløb</b> – holdene bytter plads · 🎩 <b>{boss} vågner</b> – dobbelte smil hele runden · 🔌 <b>Strømsvigt</b> – butikken lukket resten af akten · 🎁 <b>Godteposeskred</b> – et tilfældigt hold får en gratis power-up.</p><p><b>Medlidenhedsbonus:</b> ligger et hold alene sidst, får det +1 på terningen og +1 ekstra smil for en klaret udfordring.</p>' },
      { title: 'Nye udfordringer', html: '<p>Udfordringerne trækkes tilfældigt, og alle kommer, før nogen gentages.</p><p><b>Nynne-bunkeren</b> – nyn en sang, de andre gætter · <b>Blind tegning</b> – tegn med lukkede øjne, makkeren guider · <b>Kildefeltet</b> – ægte forskning eller opdigtet? · <b>Midnatsrøveren</b> – alle lukker øjnene, ét hold stjæler eller lægger en usynlig fælde · <b>Hemmelig mission</b> – gennemfør den inden næste rundes slutning (+2) · <b>Lynrunden</b> – 30 sekunder med A–D-spørgsmål · <b>Ud af sofaen</b> – hent, byg, bevæg · <b>Boblebaren</b> – skål og vind en power-up (alkoholfri, hvis drikke er slået fra).</p><p>Alle quizspørgsmål har nu svarmulighederne <b>A–D</b>.</p>' },
      { title: 'Spillederpanel', html: '<p>Tryk <b>G</b> (eller den lille ⚙ nederst til højre). Spillet pauser. Panelet viser <b>aldrig</b> svar eller fakta – kun hold, tal og knapper.</p><p>Her kan spillederen: give/tage smil · flytte et hold ét felt · fortryde sidste handling · springe en udfordring over eller trække en ny · sætte på pause · afslutte akten · eksportere og importere spillet som fil.</p><p>Spillet <b>gemmer automatisk</b>. Lukker browseren, spørger spillet ved næste start: «Fortsæt fra runde X?»</p>' },
    ],
    tutorialPatch: {
      'Felterne': { sprites: ['felt_challenge', 'felt_bonus', 'felt_nisse_says', 'felt_chance', 'felt_shop', 'felt_plain'],
        text: '<b>Rødt !</b> = udfordring. <b>Gult smil</b> = gratis smil. <b>Pink festhat</b> = "{boss} siger". <b>Lilla ?</b> = CHANCEN. <b>Guld-sæk</b> = Champagne-Gollums Sortbørs: køb power-ups og ulemper for jeres smil. <b>Grå sten</b> = der sker ingenting.' },
      'De fem udfordringer': { title: 'Udfordringerne',
        text: 'Der er 13 forskellige: fx <b>Hvem af os?</b>, <b>Løgnedetektoren</b>, <b>Mime</b>, <b>Tegn i stormen</b>, <b>Ryg mod ryg</b>, <b>Nynne-bunkeren</b>, <b>Kildefeltet</b>, <b>Midnatsrøveren</b> og <b>Lynrunden</b>. Før hver udfordring forklarer skærmen, hvad der skal ske. Klaret = <b>+2 smil</b>.' },
    },
    tutorialAdd: { after: 'Papir, sko og lyn-spørgsmål', step: { title: 'Sortbørsen og superkræfter', sprites: ['bobbleGollum', 'felt_shop', '@figurer'],
      text: 'I <b>Sortbørsen</b> køber I power-ups til jer selv og <b>ulemper</b> til de andre – fx Kanonslag-chok. Et skjold beskytter. Hver af jer har også en <b>superkraft</b>, der kan bruges én gang pr. akt. Og pas på: cirka hver tredje runde sker der en <b>begivenhed</b>.' } },

    text: {
      butikHilsen: ['Nå. Kunder. Champagne-Gollum HADER kunder. Hvad skal {hold} have, min skat?', 'Kom ind, kom ind. Rør ikke ved boblerne. De er MINE.', 'Mine priser er faste. Min moral er drysset med glimmer.'],
      butikTitel: 'Champagne-Gollums Sortbørs',
      butikBanner: 'CHAMPAGNE-GOLLUMS SORTBØRS',
      felt_shop: 'Sortbørsen',
      dobbeltMaerke: '×2 {boss} er vågen – alle smil tæller dobbelt!',
    },
  });
})();
