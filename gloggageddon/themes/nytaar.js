/* ================================================================
   TEMA: NYTÅR – "CHAMPAGEDDON – Kampen om Midnatsbaronens smil"
   Samme nøgler som jul.js – men alt er nytår: natteblå/sort med guld og
   champagne, guldkantede invitationskort, prop-segl, konfetti, fyrværkeri.
   Historien: champagnereaktoren eksploderede ved nedtællingen, og tiden står
   stille kl. 23:59. Nissen (navnet vælges i opsætningen) er nu Den Almægtige
   Midnatsbaron.
   ================================================================ */
(function () {
  'use strict';

  const svg = {
    paper: `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><filter id="f"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 .55  0 0 0 0 .45  0 0 0 0 .2  0 0 0 .18 0"/></filter><rect width="300" height="300" filter="url(#f)"/><g fill="#c9a227" fill-opacity=".35"><circle cx="40" cy="60" r="2"/><circle cx="210" cy="30" r="1.5"/><circle cx="260" cy="190" r="2"/><circle cx="120" cy="250" r="1.5"/><path d="M150 140l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/></g></svg>`,
    edgeTop: `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="34"><rect width="120" height="8" fill="#c9a227"/><rect y="10" width="120" height="2" fill="#c9a227"/><g><rect x="8" y="16" width="6" height="3" fill="#ff4fa3" transform="rotate(25 11 17)"/><rect x="30" y="20" width="5" height="3" fill="#4fd1ff" transform="rotate(-30 32 21)"/><rect x="52" y="15" width="6" height="3" fill="#ffd700"/><circle cx="74" cy="22" r="2.5" fill="#b388ff"/><rect x="92" y="18" width="6" height="3" fill="#7dff9a" transform="rotate(40 95 19)"/><circle cx="112" cy="16" r="2" fill="#ffd700"/></g></svg>`,
    edgeBottom: `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="34"><rect y="26" width="120" height="8" fill="#c9a227"/><rect y="22" width="120" height="2" fill="#c9a227"/><g><rect x="14" y="12" width="6" height="3" fill="#ffd700" transform="rotate(-20 17 13)"/><circle cx="40" cy="14" r="2.5" fill="#ff4fa3"/><rect x="62" y="10" width="5" height="3" fill="#4fd1ff" transform="rotate(35 64 11)"/><rect x="86" y="14" width="6" height="3" fill="#b388ff"/><circle cx="106" cy="10" r="2" fill="#7dff9a"/></g></svg>`,
    seal: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><g transform="rotate(-20 60 60)"><path d="M38 30h44l-6 56H44z" fill="#c8955a" stroke="#6b4a24" stroke-width="4"/><path d="M42 44h36M41 58h38M43 72h34" stroke="#8a6034" stroke-width="3"/><ellipse cx="60" cy="30" rx="22" ry="8" fill="#d9a86a" stroke="#6b4a24" stroke-width="4"/><path d="M40 86q20 14 40 0" fill="#c9a227" stroke="#7a5a10" stroke-width="4"/><path d="M36 92l48-6M38 100l44-8" stroke="#c9a227" stroke-width="4"/></g><g fill="#ffd700"><path d="M96 18l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/><path d="M18 84l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></g></svg>`,
    corner: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 90"><path d="M6 6h50M6 6v50" stroke="#c9a227" stroke-width="5"/><path d="M14 14h30M14 14v30" stroke="#c9a227" stroke-width="2"/><path d="M30 30l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="#ffd700"/><circle cx="56" cy="16" r="4" fill="#ff4fa3"/><circle cx="16" cy="56" r="4" fill="#4fd1ff"/></svg>`,
  };

  const pal = {
    k: '#0a0a14', w: '#f8f4e8', W: '#c9c4d8', r: '#e0304a', R: '#8a1426', g: '#1c4a32', G: '#0e2a1c', n: '#7dffb0', N: '#e9ff6a',
    y: '#ffd700', Y: '#b8860b', b: '#8a5a2c', B: '#4a2a12', a: '#f0d9a0', s: '#f1c9a0', z: '#9cc48a', Z: '#5d7d45',
    p: '#ff4fa3', P: '#a02a6a', c: '#bfe9ff', C: '#4fd1ff', o: '#ff9a2e', x: '#2a2a3a', X: '#8a8aa0', e: '#ff3b3b', m: '#b388ff', M: '#5a2a9a',
    q: '#1a1f4a', hl1: '#ffd700', hl2: '#ff4fa3',
  };

  const sprites = {
    zombieGaest: { ops: [
      ['T', 'p', 12, 7, 20, 7, 17, 0], ['P', 'y', 14, 5, 16, 3, 18, 6], ['C', 'y', 17, 0, 1],
      ['R', 'z', 11, 8, 10, 8], ['P', 'e', 13, 11, 18, 11], ['P', 'k', 14, 11], ['R', 'k', 14, 14, 4, 1], ['P', 'w', 15, 14], ['P', 'n', 19, 15, 19, 16],
      ['R', 'k', 10, 16, 12, 11], ['T', 'w', 13, 16, 19, 16, 16, 22], ['P', 'r', 15, 17, 16, 17, 17, 17, 14, 16, 18, 16],
      ['R', 'k', 21, 17, 5, 3], ['R', 'z', 26, 17, 3, 2], ['R', 'k', 21, 21, 4, 2], ['R', 'z', 25, 21, 3, 2],
      ['R', 'x', 11, 27, 4, 4], ['R', 'x', 17, 27, 4, 4], ['P', 'y', 12, 20, 12, 23],
    ] },
    kanonslag: { ops: [
      ['L', 'b', 16, 6, 19, 1], ['P', 'y', 19, 0, 20, 1, 18, 0, 20, 0], ['P', 'o', 21, 1],
      ['R', 'r', 10, 7, 12, 20], ['R', 'y', 10, 9, 12, 2], ['R', 'y', 10, 22, 12, 2], ['R', 'R', 20, 7, 2, 20],
      ['R', 'k', 12, 13, 2, 2], ['R', 'k', 17, 13, 2, 2], ['P', 'w', 12, 13, 17, 13], ['L', 'k', 13, 18, 18, 18], ['P', 'k', 12, 17, 19, 17],
      ['R', 'k', 11, 27, 3, 4], ['R', 'k', 18, 27, 3, 4], ['P', 'n', 9, 15, 23, 19],
    ] },
    zombieUr: { ops: [
      ['C', 'Y', 16, 13, 11], ['C', 'w', 16, 13, 9], ['L', 'k', 16, 13, 16, 6], ['L', 'k', 16, 13, 14, 7], ['P', 'k', 16, 4, 16, 22, 7, 13, 25, 13],
      ['P', 'e', 12, 11, 20, 11], ['L', 'k', 12, 17, 20, 17], ['P', 'n', 20, 18, 20, 19], ['R', 'k', 11, 24, 3, 7], ['R', 'k', 18, 24, 3, 7], ['P', 'y', 6, 2, 26, 2],
    ] },
    radioChampagne: { ops: [
      ['R', 'g', 11, 12, 10, 19], ['R', 'g', 13, 6, 6, 6], ['R', 'y', 13, 2, 6, 5], ['R', 'Y', 13, 6, 6, 1], ['R', 'w', 11, 18, 10, 6], ['P', 'k', 13, 20, 15, 20, 17, 20, 13, 22, 18, 22],
      ['R', 'n', 12, 25, 8, 5], ['P', 'w', 14, 26, 17, 28, 15, 29], ['P', 'n', 16, 0, 15, 1, 17, 1, 14, 0, 18, 0], ['L', 'N', 12, 13, 12, 17],
    ] },
    glitterslim: { w: 32, h: 16, ops: [['E', 'P', 16, 11, 14, 4], ['E', 'p', 16, 10, 12, 3], ['P', 'y', 8, 9, 12, 8, 19, 10, 23, 9, 15, 11], ['P', 'w', 10, 8, 21, 9], ['O', 'y', 24, 5, 2], ['R', 'p', 6, 12, 1, 3]] },
    champagneglas: { w: 16, h: 16, ops: [['T', 'c', 3, 1, 13, 1, 8, 8], ['T', 'y', 4, 3, 12, 3, 8, 7], ['P', 'w', 6, 4, 9, 5], ['R', 'X', 7, 8, 2, 5], ['R', 'X', 5, 13, 6, 1]] },
    champagneprop: { w: 16, h: 16, ops: [['R', 'b', 5, 4, 6, 8], ['E', 'a', 8, 4, 4, 2], ['R', 'y', 4, 11, 8, 2], ['P', 'B', 6, 7, 9, 9]] },
    ballon: { w: 16, h: 16, ops: [['E', 'p', 8, 6, 5, 6], ['P', 'w', 6, 3, 6, 4], ['L', 'X', 8, 12, 9, 15]] },
    raketStativ: { ops: [
      ['R', 'b', 9, 22, 14, 9], ['R', 'B', 9, 22, 14, 2], ['L', 'B', 9, 26, 22, 26],
      ['R', 'r', 10, 6, 3, 16], ['T', 'y', 9, 6, 14, 6, 11, 2], ['R', 'C', 15, 9, 3, 13], ['T', 'w', 14, 9, 19, 9, 16, 5], ['R', 'p', 20, 4, 3, 18], ['T', 'y', 19, 4, 24, 4, 21, 0],
      ['P', 'y', 11, 10, 16, 13, 21, 8], ['P', 'n', 12, 23, 13, 24],
    ] },
    konfettikanon: { ops: [
      ['C', 'x', 12, 25, 5], ['C', 'X', 12, 25, 2], ['R', 'x', 10, 15, 16, 7], ['R', 'y', 10, 15, 2, 7], ['R', 'X', 24, 14, 3, 9],
      ['P', 'p', 27, 9, 29, 6, 30, 11, 25, 5], ['P', 'C', 28, 3, 31, 8, 26, 8], ['P', 'y', 29, 1, 30, 4, 24, 7], ['P', 'n', 31, 13],
    ] },
    kransekage: { ops: [
      ['E', 'b', 16, 28, 13, 3], ['E', 'b', 16, 24, 11, 3], ['E', 'b', 16, 20, 9, 3], ['E', 'b', 16, 16, 7, 3], ['E', 'b', 16, 12, 5, 2], ['E', 'b', 16, 9, 3, 2],
      ['L', 'w', 5, 27, 27, 27], ['L', 'w', 7, 23, 25, 23], ['L', 'w', 9, 19, 23, 19], ['L', 'w', 11, 15, 21, 15], ['L', 'w', 13, 11, 19, 11],
      ['R', 'X', 16, 1, 1, 7], ['R', 'r', 17, 1, 4, 2], ['R', 'w', 17, 3, 4, 1], ['P', 'p', 8, 25, 24, 21, 12, 17],
    ] },
    lanterne: { ops: [['R', 'Y', 15, 8, 2, 22], ['R', 'y', 12, 29, 8, 2], ['R', 'Y', 11, 2, 10, 1], ['R', 'y', 12, 3, 8, 6], ['P', 'w', 14, 5, 15, 4], ['R', 'Y', 11, 9, 10, 1], ['L', 'p', 9, 13, 23, 16], ['P', 'C', 12, 14, 18, 15]] },
    champagnekasse: { ops: [['R', 'b', 5, 16, 22, 14], ['R', 'B', 5, 16, 22, 2], ['L', 'B', 5, 23, 26, 23], ['R', 'g', 9, 9, 3, 7], ['R', 'y', 9, 7, 3, 2], ['R', 'g', 15, 10, 3, 6], ['R', 'y', 15, 8, 3, 2], ['R', 'g', 21, 9, 3, 7], ['R', 'y', 21, 7, 3, 2], ['P', 'n', 26, 29, 27, 30]] },
    legetoejAnd: { w: 16, h: 16, ops: [['E', 'y', 8, 11, 6, 3], ['C', 'y', 11, 6, 3], ['R', 'o', 14, 6, 2, 1], ['P', 'k', 12, 5], ['T', 'p', 9, 3, 13, 3, 11, 0]] },

    /* Den Almægtige Midnatsbaron: høj hat med guldbånd, monokel, overskæg, kappe og et lommeur, der står på 23:59 */
    ludvig: { ops: [
      ['R', 'k', 11, 0, 10, 7], ['R', 'y', 11, 5, 10, 1], ['R', 'k', 8, 7, 16, 2], ['P', 'w', 12, 1],
      ['C', 's', 16, 14, 5], ['P', 'k', 14, 13], ['O', 'y', 18, 13, 2], ['P', 'k', 18, 13], ['L', 'y', 20, 14, 21, 19],
      ['L', 'k', 12, 17, 20, 17], ['P', 'k', 11, 18, 21, 18],
      ['T', 'M', 5, 31, 16, 19, 27, 31], ['R', 'k', 12, 20, 8, 9], ['T', 'w', 14, 20, 18, 20, 16, 24], ['P', 'r', 15, 20, 17, 20, 16, 21],
      ['C', 'y', 13, 26, 2], ['P', 'k', 13, 26, 13, 25, 12, 26], ['R', 's', 8, 22, 3, 3], ['R', 's', 21, 22, 3, 3], ['R', 'x', 12, 29, 3, 2], ['R', 'x', 17, 29, 3, 2],
    ] },
    ludvigTrone: { ops: [
      ['R', 'b', 1, 22, 13, 9], ['R', 'b', 18, 22, 13, 9], ['R', 'b', 9, 18, 14, 6], ['L', 'B', 1, 26, 13, 26], ['L', 'B', 18, 26, 30, 26], ['P', 'y', 5, 21, 25, 21, 15, 17],
      ['R', 'k', 12, 0, 8, 6], ['R', 'y', 12, 4, 8, 1], ['R', 'k', 10, 6, 12, 2],
      ['C', 's', 16, 11, 4], ['P', 'k', 14, 10], ['O', 'y', 18, 10, 2], ['P', 'k', 18, 10], ['L', 'k', 13, 14, 19, 14],
      ['R', 'M', 9, 15, 3, 7], ['R', 'M', 20, 15, 3, 7], ['R', 'k', 12, 16, 8, 6], ['T', 'w', 14, 16, 18, 16, 16, 19], ['P', 'r', 15, 16, 17, 16],
      ['R', 'g', 26, 10, 3, 8], ['R', 'y', 26, 8, 3, 2], ['P', 'n', 27, 6, 28, 5],
    ] },
    /* Kransekage-Kongen: en kransekage med krone, ansigt og flag */
    kransekageKonge: { ops: [
      ['E', 'b', 16, 28, 13, 3], ['E', 'b', 16, 23, 11, 3], ['E', 'b', 16, 18, 9, 3], ['E', 'b', 16, 13, 7, 3],
      ['L', 'w', 5, 27, 27, 27], ['L', 'w', 7, 22, 25, 22], ['L', 'w', 9, 17, 23, 17],
      ['P', 'k', 13, 12, 19, 12], ['L', 'k', 14, 15, 18, 15],
      ['R', 'y', 10, 7, 12, 3], ['P', 'y', 10, 6, 13, 5, 16, 4, 19, 5, 22, 6], ['P', 'r', 13, 8, 19, 8], ['P', 'C', 16, 8],
      ['L', 'X', 4, 24, 4, 16], ['R', 'r', 5, 16, 4, 2], ['R', 'w', 5, 18, 4, 1], ['P', 'p', 8, 25, 24, 21, 12, 20],
    ] },

    /* Raket med zombie-band (128×32), flammer bagved */
    raketBand: { w: 128, h: 32, ops: [
      ['T', 'o', 0, 16, 22, 9, 22, 23], ['T', 'y', 6, 16, 22, 12, 22, 20], ['P', 'w', 12, 16, 16, 15, 18, 17],
      ['R', 'w', 22, 10, 74, 13], ['R', 'r', 22, 10, 74, 2], ['R', 'r', 22, 21, 74, 2], ['R', 'r', 40, 10, 4, 13], ['R', 'r', 70, 10, 4, 13],
      ['T', 'r', 96, 10, 96, 22, 116, 16], ['P', 'y', 114, 16, 115, 16], ['T', 'C', 22, 10, 30, 2, 34, 10], ['T', 'C', 22, 23, 30, 30, 34, 23],
      ['C', 'C', 84, 16, 3], ['P', 'w', 83, 15],
      ['R', 'k', 46, 4, 8, 6], ['C', 'z', 50, 2, 3], ['P', 'e', 49, 2, 51, 2], ['R', 'y', 54, 5, 5, 2], ['P', 'y', 59, 4, 59, 7],
      ['R', 'k', 60, 4, 7, 6], ['C', 'z', 63, 2, 3], ['T', 'p', 61, 0, 65, 0, 63, -4], ['P', 'n', 62, 2, 64, 2], ['R', 'X', 66, 3, 1, 6], ['C', 'X', 66, 9, 1],
      ['R', 'k', 32, 4, 7, 6], ['C', 'z', 35, 2, 3], ['P', 'e', 34, 2], ['L', 'X', 29, 6, 31, 9], ['C', 'y', 30, 6, 2],
      ['P', 'y', 100, 4, 106, 2, 110, 6, 104, 8, 120, 4, 124, 9],
    ] },

    felt_challenge: { w: 24, h: 24, ops: [['C', 'R', 12, 12, 10], ['C', 'r', 12, 11, 9], ['R', 'w', 10, 5, 4, 9], ['R', 'w', 10, 16, 4, 3], ['P', 'y', 4, 6, 19, 18, 18, 4]] },
    felt_bonus: { w: 24, h: 24, ops: [['C', 'Y', 12, 12, 10], ['C', 'y', 12, 11, 9], ['R', 'k', 8, 8, 2, 3], ['R', 'k', 14, 8, 2, 3], ['L', 'k', 6, 13, 9, 16], ['L', 'k', 9, 16, 15, 16], ['L', 'k', 15, 16, 18, 13]] },
    felt_nisse_says: { w: 24, h: 24, ops: [['C', 'P', 12, 12, 10], ['C', 'p', 12, 11, 9], ['T', 'y', 7, 16, 17, 16, 12, 3], ['P', 'p', 10, 12, 13, 9, 14, 13], ['C', 'w', 12, 3, 1]] },
    felt_chance: { w: 24, h: 24, ops: [['C', 'M', 12, 12, 10], ['C', 'm', 12, 11, 9], ['E', 'p', 12, 19, 7, 2], ['G', 8, 4, ['.###.', '##.##', '...##', '..##.', '..#..', '.....', '..#..'], { '#': 'y' }], ['P', 'y', 6, 20, 18, 21]] },
    felt_plain: { w: 24, h: 24, ops: [['C', 'X', 12, 13, 6], ['P', 'w', 10, 10, 11, 10], ['P', 'y', 14, 14]] },
    felt_start: { w: 24, h: 24, ops: [['C', 'W', 12, 12, 10], ['R', 'Y', 8, 4, 2, 16], ['R', 'p', 10, 4, 8, 6], ['P', 'y', 12, 6, 14, 6, 16, 8]] },
    felt_goal: { w: 24, h: 24, ops: [['C', 'Y', 12, 12, 11], ['C', 'y', 12, 11, 10], ['G', 4, 6, ['#...#...#', '##.###.##', '#########', '#########', '.#######.'], { '#': 'p' }], ['P', 'w', 8, 13, 12, 13, 16, 13]] },
    felt_shop: { w: 24, h: 24, ops: [['C', 'C', 12, 12, 10]] },
    felt_event: { w: 24, h: 24, ops: [['C', 'o', 12, 12, 10]] },

    sergentKanonslag: { ops: [
      ['R', 'G', 8, 2, 16, 5], ['R', 'k', 6, 7, 20, 2], ['P', 'y', 15, 4, 16, 4],
      ['R', 'r', 9, 9, 14, 21], ['R', 'y', 9, 11, 14, 1], ['R', 'y', 9, 27, 14, 1],
      ['R', 'k', 11, 14, 3, 2], ['R', 'k', 18, 14, 3, 2], ['L', 'k', 10, 12, 14, 13], ['L', 'k', 22, 12, 18, 13], ['L', 'k', 12, 21, 20, 21], ['P', 'k', 11, 22, 21, 22],
      ['L', 'b', 23, 9, 27, 4], ['P', 'y', 28, 3, 28, 2, 29, 3, 27, 2], ['L', 'r', 23, 16, 29, 12],
    ] },
    professorFest: { ops: [
      ['T', 'p', 10, 8, 22, 8, 16, 0], ['P', 'y', 13, 5, 18, 3, 19, 6], ['C', 'y', 16, 0, 1],
      ['C', 's', 16, 17, 8], ['O', 'k', 12, 16, 3], ['O', 'k', 20, 16, 3], ['L', 'k', 15, 16, 17, 16], ['P', 'c', 12, 16, 20, 16],
      ['T', 'X', 9, 21, 23, 21, 16, 31], ['R', 'k', 14, 22, 4, 1], ['P', 'X', 8, 12, 24, 12, 8, 13, 24, 13],
    ] },
    festfixer: { ops: [
      ['R', 'y', 9, 4, 14, 5], ['P', 'k', 11, 6, 13, 6, 18, 6, 20, 6], ['C', 's', 16, 15, 6], ['R', 'k', 13, 14, 2, 1], ['R', 'k', 18, 14, 2, 1],
      ['L', 'k', 13, 18, 19, 18], ['P', 'w', 14, 18, 16, 18, 18, 18], ['P', 'y', 21, 17],
      ['R', 'm', 7, 22, 18, 10], ['P', 'y', 9, 24, 12, 27, 20, 25, 23, 29, 15, 30], ['T', 'w', 13, 22, 19, 22, 16, 26], ['P', 'p', 15, 23, 17, 23, 16, 24],
      ['R', 'C', 1, 2, 7, 7], ['P', 'w', 2, 3, 2, 5, 2, 6, 2, 7, 4, 5, 4, 6, 4, 7, 5, 5, 6, 6, 6, 7],
    ] },
    bobbleGollum: { ops: [
      ['E', 'a', 16, 14, 10, 9], ['C', 'c', 11, 13, 4], ['C', 'c', 21, 13, 4], ['C', 'k', 11, 13, 2], ['C', 'k', 21, 13, 2], ['P', 'w', 10, 12, 20, 12],
      ['L', 'k', 13, 20, 19, 20], ['P', 'w', 14, 20, 18, 20], ['L', 'k', 14, 4, 12, 0], ['L', 'k', 18, 4, 20, 0],
      ['T', 'c', 20, 21, 30, 21, 25, 27], ['T', 'y', 21, 22, 29, 22, 25, 26], ['R', 'X', 24, 27, 2, 4], ['P', 'w', 23, 19, 26, 18, 28, 20], ['R', 'a', 10, 23, 10, 8],
    ] },
    overlaegeFest: { ops: [
      ['T', 'C', 11, 8, 21, 8, 16, 0], ['P', 'y', 13, 5, 18, 3], ['C', 'p', 16, 0, 1],
      ['C', 's', 16, 15, 8], ['L', 'k', 11, 11, 14, 12], ['L', 'k', 21, 11, 18, 12], ['R', 'k', 12, 13, 2, 2], ['R', 'k', 18, 13, 2, 2],
      ['R', 'c', 9, 17, 14, 7], ['P', 'X', 9, 18, 22, 18], ['R', 'w', 7, 25, 18, 7], ['L', 'x', 10, 25, 12, 31], ['L', 'x', 22, 25, 20, 31], ['C', 'X', 20, 30, 1],
    ] },
    agentMaske: { ops: [
      ['R', 'x', 9, 2, 14, 7], ['R', 'y', 9, 7, 14, 1], ['R', 'x', 5, 8, 22, 2],
      ['C', 's', 16, 15, 6], ['G', 8, 12, ['#..####..#', '##########', '.###..###.'], { '#': 'p' }], ['P', 'k', 11, 13, 20, 13], ['L', 'k', 13, 19, 19, 19],
      ['T', 'k', 3, 31, 16, 21, 29, 31], ['T', 'w', 13, 22, 19, 22, 16, 27], ['P', 'p', 16, 23],
    ] },
    agentForklaedt: { ops: [
      ['R', 'b', 9, 22, 14, 9], ['R', 'r', 10, 6, 3, 16], ['R', 'C', 15, 9, 3, 13], ['R', 'p', 20, 4, 3, 18],
      ['R', 'k', 9, 14, 14, 2], ['P', 'w', 10, 14, 17, 14], ['R', 'k', 12, 27, 2, 4], ['R', 'k', 18, 27, 2, 4],
    ] },
    propOeje: { w: 6, h: 6, outline: false, ops: [['C', 'y', 3, 3, 2], ['P', 'w', 2, 2]] },
  };

  const characterParts = {
    colors: ['#ffd700', '#e0304a', '#ff4fa3', '#4fd1ff', '#b388ff', '#7dffb0', '#f8f4e8', '#2a2a3a', '#c0c0d0', '#ff9a2e'],
    skins: ['#f6d5b8', '#e8b48f', '#c98d5e', '#8d5a3b', '#5c3a26', '#9cc48a'],
    hats: [
      { id: 'festhat', name: 'Festhat', ops: [['T', '$m', 11, 7, 21, 7, 16, 0], ['P', 'w', 13, 5, 15, 3, 18, 5, 17, 2], ['C', 'y', 16, 0, 1]] },
      { id: 'pailletkrone', name: 'Pailletkrone', ops: [['G', 9, 2, ['#..#..#..#..#', '##.###.###.##', '#############'], { '#': 'y' }], ['P', 'p', 12, 4, 18, 4, 15, 3], ['P', 'C', 21, 4]] },
      { id: 'svejsebriller', name: 'Svejsebriller', ops: [['R', 'x', 9, 6, 14, 2], ['C', 'x', 13, 10, 3], ['C', 'x', 19, 10, 3], ['C', 'o', 13, 10, 2], ['C', 'o', 19, 10, 2], ['P', 'w', 12, 9, 18, 9]] },
      { id: 'glitterhjelm', name: 'Glitterhjelm', ops: [['E', 'X', 16, 6, 8, 4], ['R', 'y', 7, 8, 18, 2], ['P', 'w', 11, 4, 14, 3, 18, 5, 21, 4, 16, 2], ['P', 'p', 13, 6, 19, 3]] },
      { id: 'prop', name: 'Champagneprop', ops: [['R', 'b', 12, 1, 8, 6], ['E', 'a', 16, 1, 4, 1], ['R', 'y', 11, 6, 10, 2]] },
      { id: 'briller2027', name: 'Nytårsbriller', ops: [['R', 'y', 9, 9, 14, 1], ['O', 'y', 12, 11, 2], ['O', 'y', 20, 11, 2], ['P', 'p', 12, 11, 20, 11], ['L', 'y', 16, 9, 16, 4], ['C', 'y', 16, 3, 1]] },
      { id: 'ingen', name: 'Intet (modigt)', ops: [] },
    ],
    outfits: [
      { id: 'smoking', name: 'Smoking', ops: [['R', 'k', 10, 17, 12, 11], ['R', 'k', 7, 18, 3, 8], ['R', 'k', 22, 18, 3, 8], ['T', 'w', 13, 17, 19, 17, 16, 24], ['P', '$m', 15, 18, 17, 18, 14, 17, 18, 17, 16, 18], ['P', 'y', 16, 21, 16, 23]] },
      { id: 'paillet', name: 'Pailletkjole', ops: [['R', '$m', 10, 17, 12, 11], ['T', '$m', 8, 28, 24, 28, 16, 18], ['P', 'w', 11, 19, 14, 22, 18, 20, 20, 24, 12, 25, 16, 26, 21, 27, 13, 27], ['P', 'y', 15, 19, 19, 22, 11, 23, 17, 24]] },
      { id: 'hazmatslips', name: 'Hazmat med slips', ops: [['R', 'y', 10, 17, 12, 11], ['R', 'y', 7, 18, 3, 8], ['R', 'y', 22, 18, 3, 8], ['R', '$m', 15, 17, 2, 7], ['P', '$m', 14, 17, 17, 17], ['R', 'k', 10, 26, 12, 1]] },
      { id: 'guldjakke', name: 'Guldjakkesæt', ops: [['R', 'y', 10, 17, 12, 11], ['R', 'y', 7, 18, 3, 8], ['R', 'y', 22, 18, 3, 8], ['L', 'Y', 16, 17, 16, 27], ['P', 'w', 12, 19, 20, 21, 13, 24], ['P', 'k', 15, 21, 15, 24]] },
      { id: 'pyjamas', name: 'Pyjamas (gav op kl. 22)', ops: [['R', 'c', 10, 17, 12, 11], ['R', 'c', 7, 18, 3, 8], ['R', 'c', 22, 18, 3, 8], ['P', 'C', 11, 19, 14, 19, 17, 19, 20, 19, 12, 23, 15, 23, 18, 23, 21, 23, 11, 26, 14, 26, 17, 26, 20, 26]] },
      { id: 'konfettidragt', name: 'Dækket af konfetti', ops: [['R', '$m', 10, 17, 12, 11], ['P', 'p', 11, 18, 15, 20, 19, 18, 13, 23, 17, 25, 21, 22], ['P', 'C', 12, 21, 16, 18, 20, 25, 11, 26], ['P', 'y', 14, 19, 18, 22, 12, 24, 20, 20]] },
    ],
  };

  const narrators = [
    /* id'erne er de samme som i jul (koden finder fx 'gollum' til butikken og 'professor' til Kildefeltet) */
    { id: 'sergent', name: 'Raket-Generalen', sprite: 'sergentKanonslag' },
    { id: 'professor', name: 'Professor Peer-Review med festhat', sprite: 'professorFest' },
    { id: 'gollum', name: 'Champagne-Gollum', sprite: 'bobbleGollum' },
    { id: 'krudt', name: 'Krudt-Kurt', sprite: 'kanonslag' },
    { id: 'konge', name: 'Kransekage-Kongen', sprite: 'kransekageKonge' },
    { id: 'linkedin', name: 'LinkedIn-Festfixeren', sprite: 'festfixer', gag: 'pris' },
    { id: 'agent', name: 'Den Hemmelige Agent', sprite: 'agentMaske' },
  ];

  /* Kun hændelser om {boss} selv. Roasts af deltagerne og fun facts ligger i indhold-da.js og i temaet. */
  const roasts = {
    kedsomhed: [
      '{boss} KEDER SIG! Han banker sin stok i gulvet og truer med at aflyse midnat for altid. Gør noget sjovt. NU.',
      'Kedsomhed på kritisk niveau: {boss} har tabt sin monokel i champagnereaktoren. Med vilje.',
    ],
    slut: [
      '{hold} vinder Kampen om Midnatsbaronens smil! {boss} smiler. Uret tikker igen. Tolv slag. Godt nytår!',
      '{hold} har samlet flest smil. {boss} smiler så bredt, at monoklen falder ud. Klokken bliver 00:00. Godt nytår!',
    ],
  };

  GG.registerTheme({
    id: 'nytaar',
    meta: { navn: 'Nytår', knap: '🥂 NYTÅR', spilnavn: 'CHAMPAGEDDON', undertitel: 'Kampen om Midnatsbaronens smil', boss: 'Midnatsbaron {nisse}' },

    visual: {
      css: {
        '--c-bg': '#0b0f24', '--c-bg2': '#05060f', '--c-paper': '#fbf6e9', '--c-paper2': '#efe2c0', '--c-ink': '#1a1530', '--c-ink-soft': '#5a5070',
        '--c-accent': '#b8860b', '--c-accent2': '#a02a6a', '--c-gold': '#ffd700', '--c-glow': '#ffd700', '--c-btn': '#1a1f4a', '--c-btn-ink': '#ffd700',
        '--c-btn2': '#a02a6a', '--c-good': '#1f8a5a', '--c-bad': '#c0304a', '--c-rod-a': '#ffe27a', '--c-rod-b': '#9a7410', '--c-knob': '#fff4c0',
        '--c-paper-border': '#c9a227', '--c-light-1': '#ffd700', '--c-light-2': '#ff4fa3', '--c-light-3': '#4fd1ff', '--c-light-4': '#ffffff',
        '--font-display': '"Bodoni MT", Didot, "Palatino Linotype", Georgia, serif', '--font-body': 'Georgia, "Times New Roman", serif',
        '--font-pixel': '"Courier New", Consolas, monospace',
      },
      svg,
      pixel: { pal, sprites },
      die: { bg: 'k', border: 'y', pip: 'propOeje', fetcher: 'zombieGaest' },
      flyer: { sprite: 'raketBand', speed: 95, every: [20, 45], drip: '#ffd700', drops: ['champagneglas', 'champagneprop', 'ballon', 'zombieGaest'] },
    },

    environments: [
      { name: 'Raketmarken', ground: '#141a3a', speckles: ['#1e2650', '#2a3366', '#ffd700', '#0c1028'], speckleDensity: 0.07,
        patches: [{ color: '#22285a', count: 12, r: [5, 12] }, { color: '#2a1a1a', count: 8, r: [3, 7] }],
        pathColor: '#c9a227', pathEdge: '#5a4410', pathDot: '#fff4c0',
        decor: [{ sprite: 'raketStativ', weight: 3 }, { sprite: 'radioChampagne', weight: 3, glow: '#7dffb0' }, { sprite: 'konfettikanon', weight: 2 }, { sprite: 'lanterne', weight: 1 }],
        decorCount: 16, walkers: ['zombieGaest', 'kanonslag', 'zombieGaest'], walkerCount: 6,
        intro: 'Første akt: Raketmarken. Overalt står raketter, der ikke er gået af endnu. Endnu. Gå stille.' },
      { name: 'Bobleboblen', ground: '#2a1a3d', speckles: ['#3a2650', '#ffd700', '#ff4fa3', '#1a0f28'], speckleDensity: 0.06,
        patches: [{ color: '#4a2a1a', count: 6, r: [6, 12] }, { color: '#c9a227', count: 7, r: [3, 8] }],
        pathColor: '#fff4c0', pathEdge: '#7a5a10', pathDot: '#ff4fa3',
        decor: [{ sprite: 'radioChampagne', weight: 3, glow: '#e9ff6a' }, { sprite: 'kransekage', weight: 2 }, { sprite: 'champagnekasse', weight: 2 }, { sprite: 'lanterne', weight: 1 }],
        decorCount: 15, walkers: ['zombieGaest', 'zombieUr', 'kanonslag'], walkerCount: 6,
        intro: 'Anden akt: Bobleboblen. Her væltede champagnetårnet. Luften bobler. Gulvet klistrer. Det dufter af dårlige beslutninger.' },
      { name: 'Midnatsslottet', ground: '#0b0f24', pattern: 'tiles', tileLine: '#1a2048', speckles: ['#1e2650', '#ffd700', '#2a3366'], speckleDensity: 0.03,
        patches: [{ color: '#2a1a3d', count: 5, r: [8, 14] }, { color: '#c9a227', count: 4, r: [3, 6] }],
        pathColor: '#a02a6a', pathEdge: '#3a0a24', pathDot: '#ffd700',
        decor: [{ sprite: 'zombieUr', weight: 2 }, { sprite: 'kransekage', weight: 2 }, { sprite: 'lanterne', weight: 2 }, { sprite: 'radioChampagne', weight: 2, glow: '#7dffb0' }],
        decorCount: 14, walkers: ['zombieGaest', 'zombieUr'], walkerCount: 5,
        intro: 'Tredje akt: Midnatsslottet. {boss} sidder på sin trone af champagnekasser med monokel i øjet og magt i blikket. Uret står på 23:59. Det har stået der længe.' },
    ],

    particles: [
      { type: 'confetti', count: 110, colors: ['#ffd700', '#ff4fa3', '#4fd1ff', '#b388ff', '#7dffb0', '#ffffff'] },
      { type: 'bubbles', count: 45, colors: ['#fff4c0', '#ffe27a', '#ffffff'] },
      { type: 'fireworks', rate: 0.55, colors: ['#ffd700', '#ff4fa3', '#4fd1ff', '#7dffb0', '#ffffff', '#ff3b3b'] },
    ],
    burstColors: ['#ffd700', '#ff4fa3', '#4fd1ff', '#ffffff', '#b388ff'],
    agentDecor: 'agentForklaedt',
    legetoej: ['champagneprop', 'ballon', 'champagneglas', 'legetoejAnd'],

    characterParts,
    narrators,
    roasts,

    teamNames: ['Boble-Brigaden', 'Kransekage-Kartellet', 'Team Tolv Slag', 'Krudt & Konfetti ApS', 'De Radioaktive Raketter', 'Champagne-Kommandoen', 'Forsæt-Forbryderne',
      'Lunte-Lauget', 'Midnats-Mafiaen', 'Pailletpatruljen', 'Team Tømmermænd I/S', 'Bordbomberne', 'Glitter & Gru', 'Nedtællings-Nørderne'],
    teamColors: ['#ffd700', '#ff4fa3', '#4fd1ff', '#b388ff', '#7dffb0', '#ff9a2e'],
    smilNavne: ['baronsmil', 'boblesmil', 'midnatssmil', 'kransekagesmil', 'smil (brugte)', 'monokelsmil'],
    kedsomhedQuips: ['{nisse} er … næsten glad?', '{nisse} pudser sin monokel. Roligt.', '{nisse} kigger på uret. Det står stadig på 23:59. Dårligt tegn.', '{nisse} sparker til en champagnekasse.', '{nisse} TRUER MED AT AFLYSE MIDNAT FOR ALTID!'],

    story: [
      'Det var nytårsaften. Alle var glade. Alt for glade. Nogen havde bygget en <b>champagnereaktor</b> i kælderen – «for at få flere bobler».',
      'Ved nedtællingen gik reaktoren kritisk. 10 … 9 … 8 … BUM! En sky af bobler, konfetti og stråling lagde sig over verden. Uret stoppede på <b>23:59</b>. Festgæsterne rejste sig fra … sofaen. Som zombier. En raket med et helt zombie-orkester flyver stadig rundt derude.',
      'Midt i kaos sidder <b>Den Almægtige {boss}</b> på en trone af champagnekasser – med høj hat, monokel og magt over al tid. Han var engang en ganske almindelig festgæst. Det er han ikke længere.',
      'Problemet? Han keder sig. Og så længe {boss} keder sig, bliver det <b>ALDRIG</b> midnat. Uret bliver stående på 23:59. For evigt.',
      'Jeres mission: få ham til at smile. Saml flest smil. Overlev fortællerne. Og hvad end I gør: rør ikke ved det glimtende slim.',
    ],

    ludvigSiger: [
      '{boss} siger: <b>{navn}</b> skal tælle ned fra 10 som en raket – og så "eksplodere".',
      '{boss} siger: hele {hold} skal lave en skål-tale på 10 sekunder. Til en sofa.',
      '{boss} siger: <b>{navn}</b> skal tale som Raket-Generalen i ét helt minut.',
      '{boss} siger: giv den person til venstre for dig et nytårsforsæt. Et ÆRLIGT et.',
      '{boss} siger: <b>{navn}</b> skal vise, hvordan man spiser kransekage elegant. Det kan ikke lade sig gøre.',
      '{boss} siger: alle skal råbe "CHAMPAGEDDON!" så højt, at naboerne tror, det er sket igen.',
      '{boss} siger: <b>{navn}</b> skal hoppe ned fra en stol som var det midnat. Uden stol.',
      '{boss} siger: {hold} skal fremføre en 10-sekunders reklame for "Radioaktiv Kransekage".',
      '{boss} siger: <b>{navn}</b> skal lave sit bedste "det er 2. januar og jeg har allerede brudt mit forsæt"-ansigt.',
      '{boss} siger: hele rummet skal danse som til årets sidste sang i 10 sekunder.',
    ],

    mimeTopics: [
      { cat: 'Nytår', v: 'At hoppe ind i det nye år fra en stol' }, { cat: 'Nytår', v: 'En raket der fuser' }, { cat: 'Nytår', v: 'Nytårstalen' },
      { cat: 'Nytår', v: 'Champagneprop der ikke vil op' }, { cat: 'Nytår', v: 'Tømmermænd 1. januar' }, { cat: 'Nytår', v: 'Nytårsforsæt: gå i fitness' }, { cat: 'Nytår', v: 'Zombie i smoking' },
    ],
    quizExtra: [
      { q: 'Hvilken dato er nytårsaften?', a: '31. december' },
      { q: 'Hvad hedder ABBA-sangen, der ofte spilles ved nytår?', a: 'Happy New Year' },
      { q: 'Hvor mange slag slår uret ved midnat?', a: '12' },
      { q: 'Hvad hopper mange danskere ned fra ved midnat?', a: 'En stol' },
      { q: 'Hvilken kage spises traditionelt til nytår i Danmark?', a: 'Kransekage' },
      { q: 'Fra hvilket fransk område kommer ægte champagne?', a: 'Champagne' },
      { q: 'Hvilket land fejrer nytår først af alle (blandt de første)?', a: 'Kiribati (eller Tonga/Samoa)' },
      { q: 'Hvad kaldes den sang, man synger "Should auld acquaintance be forgot" til?', a: 'Auld Lang Syne' },
    ],

    quizKategori: { id: 'hoejtid', navn: '🥂 Nytår', q: [
      { let: true, q: 'Hvad hedder ABBA-sangen, der ofte spilles ved nytår?', a: 'Happy New Year' },
      { let: true, q: 'Hvor mange slag slår uret ved midnat?', a: '12' },
      { let: true, q: 'Hvad hopper mange danskere ned fra ved midnat?', a: 'En stol' },
      { let: true, q: 'Hvilken kage spises traditionelt til nytår i Danmark?', a: 'Kransekage' },
      { let: true, q: 'Fra hvilket fransk område kommer ægte champagne?', a: 'Champagne' },
      { q: 'Hvad hedder sangen, der begynder "Should auld acquaintance be forgot"?', a: 'Auld Lang Syne' },
      { let: true, q: 'I hvilken by falder en stor kugle på Times Square ved midnat?', a: 'New York' },
      { q: 'Hvilket urs tolv slag sendes i radio og tv ved midnat i Danmark?', a: 'Rådhusuret i København' },
      { let: true, q: 'Hvem holder nytårstale den 1. januar i Danmark?', a: 'Statsministeren' },
      { q: 'Hvad hedder sketchen med Miss Sophie og butleren James?', a: '90 års fødselsdag (Dinner for One)' },
      { let: true, q: 'Hvad kalder man et løfte om at ændre sig i det nye år?', a: 'Et nytårsforsæt' },
      { q: 'Hvilket dyr er år 2026 i den kinesiske dyrekreds?', a: 'Hesten' },
      { q: 'Hvilken fisk er traditionel nytårsmad i Danmark?', a: 'Torsk' },
      { q: 'Hvad spiser man 12 af ved midnat i Spanien?', a: 'Vindruer' },
      { q: 'Hvilken ø-stat i Stillehavet er blandt de første til at gå ind i det nye år?', a: 'Kiribati' },
      { q: 'Hvad smadrer man traditionelt mod venners døre nytårsaften?', a: 'Gammelt porcelæn' },
      { q: 'Hvem spiller butleren James i "90 års fødselsdagen"?', a: 'Freddie Frinton', f: ['Rowan Atkinson', 'John Cleese', 'Peter Sellers'] },
      { q: 'Hvad betyder "Auld Lang Syne" cirka?', a: 'De gamle dage', f: ['Godt nytår', 'Skål for vennerne', 'Farvel og tak'] },
      { q: 'Hvad kalder skotterne nytårsaften?', a: 'Hogmanay', f: ['Burns Night', 'Samhain', 'Ceilidh'] },
      { q: 'Hvilket grundstof farver fyrværkeri grønt?', a: 'Barium', f: ['Natrium', 'Strontium', 'Kalium'] },
      { q: 'Hvilket grundstof farver fyrværkeri rødt?', a: 'Strontium', f: ['Barium', 'Natrium', 'Kobber'] },
      { q: 'Hvad hedder den spanske mousserende vin, der laves ligesom champagne?', a: 'Cava', f: ['Prosecco', 'Sekt', 'Rioja'] },
      { q: 'Hvor meget er der i en magnumflaske?', a: '1,5 liter', f: ['1 liter', '2 liter', '3 liter'] },
      { q: 'Hvilket land opfandt fyrværkeriet?', a: 'Kina', f: ['Indien', 'Italien', 'Japan'] },
      { q: 'I hvilket års nytårstale fortalte dronning Margrethe, at hun gik af?', a: '2023', f: ['2021', '2022', '2024'] },
    ] },
    funFacts: [
      'Kongens nytårstale sendes 31. december kl. 18, mens statsministeren holder sin tale 1. januar.',
      '"Dinner for One" blev optaget i Hamborg i 1963 og vises hvert nytår i flere lande – men næsten aldrig i Storbritannien.',
      'Trykket i en champagneflaske er omkring 6 bar – cirka tre gange så meget som i et bildæk.',
      'Kuglen på Times Square faldt første gang ved nytår 1907-08.',
      'I Spanien spiser man 12 vindruer ved midnat – én for hvert slag.',
      'Kinesisk nytår følger månekalenderen og falder derfor på en ny dato hvert år, mellem 21. januar og 20. februar.',
      'Den gamle tradition med at smadre porcelæn mod venners døre siger: jo flere skår, jo flere venner.',
      'Kiribati er blandt de allerførste steder i verden, der går ind i det nye år.',
    ],
    rygUdsagn: [
      'Hvem bryder sit nytårsforsæt først?',
      'Hvem falder i søvn før midnat?',
      'Hvem hopper højest ned fra stolen?',
      'Hvem har de værste tømmermænd 1. januar?',
      'Hvem holder den bedste skåltale?',
      'Hvem er mest bange for raketter?',
      'Hvem bruger flest penge på fyrværkeri?',
      'Hvem danser først på bordet?',
    ],
    tutorial: [
      { title: 'Målet: få Baronen til at smile', sprites: ['ludvigTrone', '@figurer'], text: 'I spiller i hold. Hvert hold samler <b>smil</b>. Det hold med flest smil, når spillet slutter, vinder – og får uret til at slå tolv. De andre får stadig kransekage. Den tørre ende.' },
      { title: 'Ture og terning', sprites: ['@terning', 'kanonslag'], text: 'På jeres tur: tryk <b>mellemrum</b> og rul terningen. Brikken hopper frem. Deler vejen sig, vælger I selv sti med klik eller ← →. <b>Først til tronen: +5 smil.</b> Så spilles runden færdig, og akten er slut.' },
      { title: 'Felterne', sprites: ['felt_challenge', 'felt_bonus', 'felt_nisse_says', 'felt_chance', 'felt_plain'], text: '<b>Rødt !</b> = udfordring. <b>Gult smil</b> = gratis smil. <b>Pink festhat</b> = "{boss} siger" – gør det, og få et smil. <b>Lilla ?</b> = CHANCEN – rigtig godt eller rigtig øv. <b>Grå sten</b> = der sker ingenting, og {nisse} keder sig.' },
      { title: 'De fem udfordringer', sprites: ['felt_challenge', '@figurer', 'felt_challenge'], text: '<b>Hvem af os?</b> gæt hvem fakta handler om. <b>Løgnedetektoren:</b> find løgnen. <b>Mime i stormen:</b> mim uden den frosne kropsdel. <b>Tegn i stormen:</b> tegn på papir, de andre gætter. <b>Ryg mod ryg:</b> skolegen – løft samme sko. Før hver udfordring forklarer skærmen, hvad der skal ske. Klaret = <b>+2 smil</b>.' },
      { title: 'Dommeren er … rummet', sprites: ['overlaegeFest', 'festfixer'], text: 'Spillet tager tid. Bagefter trykker spillederen <b>Klaret</b> eller <b>Ikke klaret</b>. Er rummet uenigt, trykkes <b>Rummet underkender</b> – så vendes dommen. Demokrati! Næsten.' },
      { title: 'Videns-duellen', sprites: ['felt_challenge', 'zombieGaest', 'felt_challenge'], text: 'Før I ruller, kan I trykke <b>Udfordr et hold</b> (tast D). Vælg modstander, indsats (1–3 smil) og <b>kategori</b> – fx Nytår, Gaming eller Aktuelt. Tre paratvidens-spørgsmål; begge hold skriver svaret på papir. <b>Taberen betaler DOBBELT indsats</b>. Uafgjort? Begge mister 1.' },
      { title: 'Papir, sko og lyn-spørgsmål', sprites: ['professorFest', 'agentMaske', 'sergentKanonslag', 'bobbleGollum'], text: 'Hvert hold skal have <b>papir og blyant</b> – og sko, der kan tages af. Spillet siger til, når tingene skal bruges. Og pas på: fortællerne kan når som helst stille et <b>lyn-spørgsmål</b> til én af jer. Sig til, når du er klar – så trykker spillederen GO, og du har 10 sekunder. Rigtigt svar = <b>+1 smil</b>.' },
      { title: 'Taster og regelbog', sprites: ['ludvig'], text: '<b>Mellemrum</b> = næste/rul · <b>R</b> = regelbog (spillet pauser) · <b>Esc</b> = luk/fortryd · <b>F</b> = fuld skærm · <b>D</b> = udfordr et hold. Hold øje med {nisse}s <b>kedsomhedsmåler</b> nederst til højre. Uret tikker.' },
    ],

    rulebook: [
      { title: 'Ture', html: '' }, // teksten står i nytaar-etape3.js (rulebookPatch)
      { title: 'Udfordringer', html: '<p>Før hver udfordring kommer en <b>klar-skærm</b>, der forklarer, hvad der skal ske, og om I skal bruge papir eller sko.</p><p><b>Hvem af os?</b> – et fakta fra koderne; holdet gætter personen (60 sek.). Fakta om jer selv bruges aldrig mod jer.</p><p><b>Løgnedetektoren</b> – to sande påstande og én løgn om en person. Find løgnen (90 sek.).</p><p><b>Mime i stormen</b> – mimeren ser emnet, gætterne vender ryggen til. Undervejs fryses en kropsdel (75 sek.).</p><p><b>Tegn i stormen</b> – én tegner emnet på papir, resten gætter. Ingen bogstaver eller tal (75 sek.).</p><p><b>Ryg mod ryg</b> – skolegen: holdet sidder ryg mod ryg med én sko fra hver. 4 påstande; løft skoen fra den, der passer. Samme sko = +1 smil.</p>' },
      { title: 'Smil', html: '' }, // teksten står i nytaar-etape3.js (rulebookPatch)
      { title: 'Hold', html: '<p>Hold trækkes tilfældigt i par. Ved ulige antal bliver ét hold på tre. Hvert hold får et navn, de ikke har valgt, og som de skal leve med resten af året.</p>' },
      { title: 'Chancen', html: '<p>Lander I på det lilla felt, vendes et chancekort. Det er enten <b>rigtig godt</b> (smil, ekstratur, skjold, ryk frem, stjæl fra føreren …) eller <b>rigtig øv</b> (mist smil, stå over, tilbage til vejkrydset, straf-mime …). Et skjold beskytter mod ét tab.</p>' },
      { title: 'Videns-duel', html: '<p>Før terningkastet kan holdet trykke <b>Udfordr et hold</b> (D). Vælg modstander, indsats 1–3 og <b>kategori</b>. «Os selv» handler om de gæster, der ikke er med i duellen. Tre spørgsmål på 30 sekunder; begge hold <b>skriver svaret på papir</b> og vender det, når tiden er gået. Spillederen klikker, hvem der havde ret. <b>Taberen betaler dobbelt indsats</b> til vinderen. Uafgjort: begge mister 1.</p>' },
      { title: 'Lyn-spørgsmål', html: '<p>Efter en tur kan en af fortællerne dukke op med et <b>lyn-spørgsmål</b> til én navngiven deltager – paratviden eller noget om en af de andre gæster.</p><p>Først viser skærmen, <b>hvem der skal svare</b>. Uret står stille, til personen siger «klar», og spillederen trykker <b>GO</b> (mellemrum). Så tælles der ned fra 3, spørgsmålet kommer, og der er <b>10 sekunder</b>. Kun den person må svare. Rigtigt svar = <b>+1 smil</b> til holdet.</p>' },
      { title: 'Se tutorial igen', html: '<p>Glemt det hele? Helt normalt efter tredje glas bobler.</p>', tutorial: true },
      { title: 'Finalen', placeholder: true, html: '<p><i>Kommer i etape 3.</i> Her bruges det, der er helt jeres eget. {boss} glæder sig. Han siger det ikke. Men han gør.</p>' },
    ],

    chanceCards: [
      { id: 'n1', good: true, effect: 'plus3', text: '{boss} fik den bedste plads til fyrværkeriet takket være jer. +3 smil.' },
      { id: 'n2', good: true, effect: 'plus2', text: 'En zombiegæst i smoking skåler med jer. Han mener det. +2 smil.' },
      { id: 'n3', good: true, effect: 'frem3', text: 'I sætter jer på en raket, der faktisk virker. Ryk 3 felter frem.' },
      { id: 'n4', good: true, effect: 'ekstraTur', text: 'Raket-bandet spiller jeres sang. I danser frem. Ekstratur!' },
      { id: 'n5', good: true, effect: 'stjael', text: 'Champagne-Gollum stjæler et smil fra føreren og giver det til jer. Han vil have det tilbage næste år.' },
      { id: 'n6', good: true, effect: 'skjold', text: 'Raket-Generalen udnævner jer til korporaler. I får et skjold mod næste tab.' },
      { id: 'n7', good: true, effect: 'byt', text: 'En konfettistorm blander alting. I bytter plads med holdet foran.' },
      { id: 'n8', good: true, effect: 'plus2', text: 'I fik det sidste stykke kransekage med flag. +2 smil.' },
      { id: 'n9', good: true, effect: 'skjold', text: 'Krudt-Kurt giver jer ørepropper og en spand vand. Skjold mod næste tab.' },
      { id: 'n10', good: true, effect: 'stjael', text: 'LinkedIn-Festfixeren "headhunter" et smil fra føreren til jer. Han fakturerer dem.' },
      { id: 'p1', good: false, effect: 'minus3', text: 'I har solgt {boss}s monokel på DBA. Han fandt ud af det. −3 smil.' },
      { id: 'p2', good: false, effect: 'minus2', text: 'I trådte i glitterslim. Det var ikke glitter. −2 smil.' },
      { id: 'p3', good: false, effect: 'tilbage', text: 'Et kanonslag vil kramme jer. I løber. Den forkerte vej. Tilbage til sidste vejkryds.' },
      { id: 'p4', good: false, effect: 'springOver', text: 'I faldt i søvn kl. 23:15. I står over næste tur.' },
      { id: 'p5', good: false, effect: 'giv', text: 'Godt nytår! I SKAL give 1 smil til hvert andet hold. Det er ikke frivilligt. Det er tradition.' },
      { id: 'p6', good: false, effect: 'lederVaelger', text: 'Det førende hold vælger jeres næste udfordring. De har set jer mime. De er ondskabsfulde.' },
      { id: 'p7', good: false, effect: 'strafMime', text: '{boss} er sur! STRAF-MIME med det samme. Klarer I den ikke: −1 smil.' },
      { id: 'p8', good: false, effect: 'minus2', text: 'Champagne-Gollum har drukket jeres smil. Han siger, de boblede. −2 smil.' },
      { id: 'p9', good: false, effect: 'springOver', text: 'Raket-Generalen har sat jer til at holde vagt ved raketterne. I står over næste tur.' },
      { id: 'p11', good: false, effect: 'minus2', text: 'Kransekage-Kongen har udnævnt jer til hofnarre. Han tager 2 smil i kongeskat. −2 smil.' },
      { id: 'p10', good: false, effect: 'minus3', text: 'I sang "Happy New Year" falsk. Midt i nytårstalen. −3 smil.' },
    ],

    text: {
      docTitle: 'CHAMPAGEDDON – Kampen om Midnatsbaronens smil',
      nisseLabel: 'Navn på Den Almægtige Midnatsbaron',
      felt_nisse_says: '{boss} siger',
      ludvigGjort: 'Gjort! (+1 smil)',
      ludvigNaegt: 'Vi nægter (modigt)',
      ludvigSur: 'BARONEN ER SUR',
      rulKnap: 'Rul terningen',
      terningVaek: 'Øh … terningen trillede væk. Ind under champagnebordet.',
      terningHentes: 'En zombiegæst i smoking henter den. Bevar roen.',
      kedsomhed: 'BARONENS KEDSOMHED',
      tomtFeltTitel: 'Der sker … ingenting. {nisse} gaber bag sin monokel.',
      maalTitel: 'I nåede Baronens trone!',
      lederVaelgerTitel: '{leder} vælger jeres udfordring',
      lederVaelgerTekst: 'Chancen har talt: det førende hold bestemmer, hvad {hold} skal lide igennem.',
      introTitel: 'Sådan eksploderede champagnereaktoren',
      slutBanner2: 'Baronens smil er talt op',
      pauseTekst: '⏸ PAUSE – uret står stille (det plejer det at gøre)',
      bogTitel: 'Den Gyldne Gæstebog',
      regelbogKnap: 'Gæstebogen',
      setupTitel: 'Opsætning af nytårets undergang',
      smilFod: 'Valuta: {smil} · stjålne bobler: {rosiner}',
      rosinGag: 'Der mangler en boble på smil-tavlen. Nu {n} i alt. Ingen ved noget. Én ved noget.',
    },
  });
})();
