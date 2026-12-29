/* ================================================================
   TEMA: JUL – "GLØGGAGEDDON – Kampen om Nissens smil"
   Alt synligt for jul ligger her: farver, SVG-motiver, pixel-sprites,
   miljøer, partikler, figurdele, fortællere, roasts, kort, tutorial …
   ================================================================ */
(function () {
  'use strict';

  /* ---------- SVG-motiver (bliver til CSS-variabler --svg-*) ---------- */
  const svg = {
    paper: `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><filter id="f"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="4" seed="3"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .3  0 0 0 0 .12  0 0 0 .35 0"/></filter><rect width="300" height="300" filter="url(#f)"/><path d="M0 80 Q150 60 300 90 M0 210 Q140 230 300 200" stroke="#7a4a24" stroke-opacity=".07" stroke-width="3" fill="none"/></svg>`,
    edgeTop: `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="34"><path d="M0 0H120V10Q110 22 100 12T80 14Q72 30 62 14T40 12Q30 26 20 12T0 12Z" fill="#fff"/><path d="M0 10Q10 4 20 12T40 12" stroke="#cfe3f5" stroke-width="2" fill="none"/><circle cx="72" cy="24" r="3" fill="#fff"/><circle cx="30" cy="20" r="2" fill="#fff"/></svg>`,
    edgeBottom: `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="34"><path d="M0 34H120V22Q110 14 100 22T80 20Q70 8 60 20T40 22Q30 12 20 22T0 22Z" fill="#fff"/><circle cx="90" cy="14" r="2.5" fill="#fff"/><path d="M14 30h6M64 31h8" stroke="#c8202f" stroke-width="3"/></svg>`,
    seal: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M60 6c8 0 10 7 17 8s13-3 18 3 1 12 5 18 11 8 10 16-8 9-9 16 5 13 0 19-13 2-19 6-6 12-14 13-10-6-17-6-12 7-19 4-4-12-10-16-14-4-17-11 4-12 2-19-9-11-5-18 11-6 14-12 0-14 7-17 12 2 18-2 8-9 15-9z" fill="#a3141f"/><circle cx="60" cy="60" r="34" fill="#c8202f" stroke="#7a0d16" stroke-width="4"/><g fill="#1f7a3a" stroke="#0f4a24" stroke-width="2"><path d="M60 58c-10-14-26-12-30-4 10 0 14 4 18 10 4-4 8-6 12-6z"/><path d="M60 58c10-14 26-12 30-4-10 0-14 4-18 10-4-4-8-6-12-6z"/></g><circle cx="54" cy="66" r="6" fill="#ffd23f"/><circle cx="66" cy="66" r="6" fill="#ffd23f"/><circle cx="60" cy="58" r="6" fill="#ffd23f"/><path d="M38 34l4 4m40-4-4 4" stroke="#ffd23f" stroke-width="3"/></svg>`,
    corner: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 90"><g stroke="#0f4a24" stroke-width="2"><path d="M10 40C10 18 26 8 46 10C40 22 30 24 22 22C28 30 24 38 10 40Z" fill="#1f7a3a"/><path d="M14 46C30 50 34 64 30 80C20 74 18 66 20 58C12 62 6 56 14 46Z" fill="#2c9a4c"/></g><circle cx="22" cy="40" r="6" fill="#c8202f" stroke="#7a0d16" stroke-width="2"/><circle cx="32" cy="44" r="5" fill="#e02838" stroke="#7a0d16" stroke-width="2"/></svg>`,
  };

  /* ---------- Pixel-palet ---------- */
  const pal = {
    k: '#1a1020', w: '#f4f1ea', W: '#dfe8ef', r: '#c8202f', R: '#8e1420', g: '#1f7a3a', G: '#0f4a24', n: '#39ff6a', N: '#b4ff3e',
    y: '#ffd23f', Y: '#b8860b', b: '#7a4a24', B: '#4a2a12', a: '#e2c48e', s: '#f1c9a0', z: '#8fb36b', Z: '#5d7d45',
    p: '#ff6fb5', c: '#9fd8ff', C: '#3f86d0', o: '#ff8a1e', x: '#4a4a5a', X: '#9a9aaa', e: '#ff2d2d', m: '#7b2fa0', M: '#4d1a66',
    hl1: '#ffd23f', hl2: '#39ff6a',
  };

  /* ---------- Sprites ---------- */
  const sprites = {
    /* zombie-rensdyr, vender mod højre */
    zombieRensdyr: { ops: [
      ['L', 'a', 22, 8, 20, 2], ['L', 'a', 20, 4, 17, 3], ['L', 'a', 21, 5, 23, 1], ['L', 'a', 26, 8, 27, 2], ['L', 'a', 27, 4, 30, 3],
      ['R', 'B', 8, 22, 2, 7], ['R', 'B', 12, 23, 2, 6], ['R', 'B', 18, 23, 2, 6], ['R', 'B', 22, 22, 2, 7],
      ['P', 'k', 8, 29, 9, 29, 12, 29, 13, 29, 18, 29, 19, 29, 22, 29, 23, 29],
      ['E', 'b', 15, 19, 9, 5], ['R', 'b', 21, 12, 4, 8], ['E', 'b', 25, 11, 4, 3], ['R', 'b', 26, 11, 4, 3],
      ['R', 'z', 11, 17, 5, 3], ['P', 'Z', 12, 18, 14, 18], ['L', 'k', 17, 16, 17, 21], ['P', 'k', 16, 17, 18, 17, 16, 19, 18, 19, 16, 21, 18, 21],
      ['C', 'e', 30, 12, 1], ['P', 'n', 24, 9, 26, 11, 25, 10, 26, 9, 24, 11], ['P', 'n', 29, 14, 29, 15, 28, 16], ['P', 'w', 5, 17, 6, 16, 5, 16],
      ['P', 'b', 22, 9, 23, 8],
    ] },
    zombieNisse: { ops: [
      ['T', 'r', 10, 12, 22, 12, 19, 1], ['C', 'w', 19, 2, 2], ['R', 'w', 9, 11, 14, 3], ['P', 'n', 12, 9, 13, 10, 13, 11],
      ['R', 'z', 11, 14, 10, 7], ['P', 'e', 13, 16, 18, 16], ['P', 'n', 14, 16], ['R', 'k', 14, 19, 4, 1], ['P', 'w', 15, 19],
      ['T', 'w', 11, 20, 21, 20, 16, 26],
      ['R', 'r', 10, 21, 12, 7], ['R', 'k', 10, 24, 12, 1], ['P', 'y', 16, 24],
      ['R', 'r', 21, 21, 5, 3], ['R', 'z', 26, 21, 3, 2], ['R', 'r', 21, 24, 4, 2], ['R', 'z', 25, 24, 3, 2],
      ['R', 'G', 11, 28, 4, 3], ['R', 'G', 17, 28, 4, 3], ['P', 'n', 9, 27, 9, 28],
    ] },
    radioTrae: { ops: [
      ['R', 'b', 14, 26, 4, 5],
      ['T', 'g', 16, 3, 6, 14, 26, 14], ['T', 'g', 16, 8, 4, 21, 28, 21], ['T', 'g', 16, 13, 2, 27, 30, 27],
      ['L', 'n', 16, 4, 9, 13], ['L', 'n', 16, 9, 7, 20], ['L', 'n', 16, 14, 5, 26],
      ['L', 'N', 9, 12, 23, 10], ['L', 'N', 7, 19, 25, 16], ['L', 'N', 5, 25, 27, 22],
      ['P', 'e', 12, 10, 20, 15, 10, 23, 23, 24, 18, 19], ['P', 'y', 15, 12, 21, 20, 8, 17, 13, 24],
      ['P', 'y', 16, 0, 15, 1, 16, 1, 17, 1, 16, 2], ['P', 'n', 6, 22, 6, 23, 26, 15, 26, 16],
      ['E', 'n', 16, 31, 8, 0],
    ] },
    slim: { w: 32, h: 16, ops: [['E', 'G', 16, 11, 14, 4], ['E', 'n', 16, 10, 12, 3], ['P', 'w', 9, 8, 10, 8, 20, 9], ['O', 'N', 23, 5, 2], ['O', 'N', 10, 4, 1], ['R', 'n', 6, 12, 1, 3], ['R', 'n', 25, 12, 1, 2]] },
    gave: { w: 16, h: 16, ops: [['R', 'r', 2, 6, 12, 9], ['R', 'R', 1, 5, 14, 2], ['R', 'y', 7, 5, 2, 10], ['P', 'y', 5, 3, 6, 4, 9, 4, 10, 3, 5, 4, 10, 4]] },
    gaveGroen: { w: 16, h: 16, ops: [['R', 'g', 2, 6, 12, 9], ['R', 'G', 1, 5, 14, 2], ['R', 'w', 7, 5, 2, 10], ['P', 'w', 5, 3, 6, 4, 9, 4, 10, 3], ['P', 'n', 3, 14, 4, 15]] },
    zombieSnemand: { ops: [
      ['C', 'w', 16, 25, 7], ['C', 'w', 16, 15, 5], ['C', 'W', 16, 7, 4], ['P', 'n', 14, 6, 18, 6], ['T', 'o', 16, 8, 16, 9, 21, 8],
      ['P', 'k', 14, 10, 15, 11, 16, 11, 17, 11, 18, 10], ['L', 'b', 11, 14, 4, 9], ['L', 'b', 21, 14, 28, 10], ['P', 'b', 4, 8, 28, 9],
      ['P', 'k', 16, 14, 16, 17, 16, 22, 16, 26], ['R', 'z', 18, 24, 3, 2], ['P', 'n', 12, 28, 12, 29], ['R', 'r', 11, 11, 10, 2],
    ] },
    gloggkedel: { ops: [
      ['L', 'x', 9, 27, 6, 31], ['L', 'x', 23, 27, 26, 31], ['R', 'o', 12, 28, 8, 3], ['P', 'y', 14, 28, 17, 27],
      ['E', 'x', 16, 21, 10, 7], ['R', 'X', 6, 14, 20, 2], ['E', 'R', 16, 15, 9, 1], ['P', 'n', 12, 12, 18, 10, 15, 8, 20, 13],
      ['C', 'y', 16, 22, 3], ['P', 'k', 16, 22, 15, 20, 17, 20, 14, 23, 18, 23], ['P', 'n', 6, 16, 6, 17, 6, 18],
    ] },
    lygte: { ops: [['R', 'x', 15, 8, 2, 22], ['R', 'X', 12, 29, 8, 2], ['R', 'k', 12, 3, 8, 1], ['R', 'y', 12, 4, 8, 5], ['P', 'w', 13, 5], ['R', 'x', 12, 9, 8, 1], ['P', 'n', 17, 10, 17, 11, 18, 12], ['L', 'r', 10, 14, 22, 18]] },
    vragkane: { ops: [['R', 'r', 4, 18, 22, 7], ['R', 'R', 4, 14, 6, 5], ['L', 'y', 2, 27, 28, 24], ['P', 'y', 29, 23, 29, 22], ['R', 'k', 12, 19, 3, 3], ['R', 'b', 20, 12, 4, 6], ['P', 'n', 10, 26, 18, 25], ['C', 'B', 22, 13, 3]] },
    gaveBunke: { ops: [['R', 'r', 4, 20, 10, 10], ['R', 'y', 8, 20, 2, 10], ['R', 'g', 14, 22, 12, 8], ['R', 'w', 19, 22, 2, 8], ['R', 'C', 8, 12, 10, 8], ['R', 'y', 12, 12, 2, 8], ['P', 'y', 11, 10, 14, 10, 12, 11, 13, 11], ['P', 'n', 26, 29, 27, 29]] },
    slottaarn: { ops: [['R', 'X', 8, 8, 16, 23], ['R', 'X', 7, 4, 3, 4], ['R', 'X', 12, 4, 3, 4], ['R', 'X', 17, 4, 3, 4], ['R', 'X', 22, 4, 3, 4], ['R', 'x', 8, 14, 16, 1], ['R', 'x', 8, 21, 16, 1], ['R', 'y', 14, 15, 4, 5], ['R', 'k', 13, 25, 6, 6], ['P', 'n', 9, 9, 9, 10, 10, 11], ['R', 'r', 15, 0, 1, 4], ['R', 'r', 16, 0, 4, 2]] },
    legetoejAnd: { w: 16, h: 16, ops: [['E', 'y', 8, 11, 6, 3], ['C', 'y', 11, 6, 3], ['R', 'o', 14, 6, 2, 1], ['P', 'k', 12, 5]] },
    legetoejKlods: { w: 16, h: 16, ops: [['R', 'r', 3, 6, 10, 8], ['R', 'r', 4, 4, 2, 2], ['R', 'r', 10, 4, 2, 2], ['P', 'w', 4, 7]] },

    /* Nisse-Ludvig: lille, buttet, sur, med sut af is */
    ludvig: { ops: [
      ['T', 'r', 9, 10, 23, 10, 26, 1], ['C', 'w', 26, 2, 2], ['R', 'w', 8, 9, 16, 3],
      ['C', 's', 16, 15, 6], ['P', 'k', 13, 14, 19, 14], ['L', 'k', 12, 12, 14, 13], ['L', 'k', 20, 12, 18, 13], ['P', 'p', 11, 16, 21, 16],
      ['C', 'c', 16, 18, 2], ['P', 'C', 16, 18], ['P', 'w', 15, 17],
      ['R', 'r', 11, 21, 10, 8], ['R', 'w', 11, 21, 10, 1], ['R', 's', 8, 22, 3, 3], ['R', 's', 21, 22, 3, 3], ['R', 'k', 11, 29, 4, 2], ['R', 'k', 17, 29, 4, 2],
    ] },
    ludvigTrone: { ops: [
      ['E', 'b', 7, 26, 7, 5], ['E', 'b', 25, 26, 7, 5], ['E', 'a', 16, 27, 7, 5], ['P', 'B', 7, 22, 25, 22, 16, 23], ['P', 'y', 16, 27, 7, 26, 25, 26],
      ['T', 'r', 10, 9, 22, 9, 25, 1], ['C', 'w', 25, 2, 2], ['R', 'w', 9, 8, 14, 3],
      ['C', 's', 16, 13, 5], ['P', 'k', 14, 12, 18, 12], ['L', 'k', 13, 10, 15, 11], ['L', 'k', 19, 10, 17, 11], ['C', 'c', 16, 16, 2], ['P', 'w', 15, 15],
      ['R', 'r', 12, 18, 8, 6], ['R', 's', 9, 17, 3, 2], ['R', 's', 20, 17, 3, 2], ['P', 'y', 4, 4, 5, 3, 6, 4, 28, 6, 27, 5, 26, 6],
    ] },

    /* Zombie-julemandens kane med to zombie-rensdyr (128×32) */
    kane: { w: 128, h: 32, ops: [
      ['C', 'B', 12, 9, 6],
      ['R', 'r', 4, 8, 9, 16], ['R', 'r', 4, 16, 48, 8], ['R', 'r', 48, 12, 6, 8], ['R', 'r', 52, 10, 4, 4],
      ['L', 'y', 4, 16, 52, 16], ['L', 'y', 4, 23, 52, 23], ['L', 'y', 2, 28, 54, 28], ['P', 'y', 55, 27, 56, 26, 56, 25], ['R', 'y', 10, 24, 1, 4], ['R', 'y', 44, 24, 1, 4],
      ['R', 'r', 18, 6, 14, 10], ['C', 'z', 25, 5, 4], ['T', 'w', 20, 6, 30, 6, 25, 13], ['R', 'r', 21, 0, 9, 3], ['P', 'w', 31, 0, 32, 1], ['P', 'e', 23, 4, 27, 4], ['P', 'n', 24, 9, 24, 10],
      ['R', 'r', 31, 9, 9, 2], ['R', 'z', 40, 9, 2, 2],
      ['L', 'a', 41, 10, 70, 17], ['L', 'a', 72, 17, 100, 17],
      ['E', 'b', 78, 20, 8, 4], ['R', 'b', 84, 13, 3, 6], ['E', 'b', 88, 13, 4, 3], ['C', 'e', 92, 13, 1], ['L', 'a', 87, 10, 85, 5], ['L', 'a', 90, 10, 92, 5], ['P', 'a', 84, 6, 93, 6],
      ['L', 'B', 72, 23, 67, 27], ['L', 'B', 75, 24, 71, 28], ['L', 'B', 83, 23, 88, 27], ['L', 'B', 85, 24, 91, 26], ['R', 'z', 74, 18, 4, 2], ['P', 'n', 88, 12],
      ['E', 'b', 108, 20, 8, 4], ['R', 'b', 114, 13, 3, 6], ['E', 'b', 118, 13, 4, 3], ['C', 'e', 122, 13, 1], ['L', 'a', 117, 10, 115, 5], ['L', 'a', 120, 10, 122, 5],
      ['L', 'B', 102, 23, 97, 27], ['L', 'B', 105, 24, 101, 28], ['L', 'B', 113, 23, 118, 27], ['L', 'B', 115, 24, 121, 26], ['R', 'z', 104, 18, 4, 2], ['P', 'n', 118, 12, 121, 15],
    ] },

    /* Felter (24×24) */
    felt_challenge: { w: 24, h: 24, ops: [['C', 'R', 12, 12, 10], ['C', 'r', 12, 11, 9], ['R', 'w', 10, 5, 4, 9], ['R', 'w', 10, 16, 4, 3], ['P', 'y', 4, 6, 19, 18]] },
    felt_bonus: { w: 24, h: 24, ops: [['C', 'Y', 12, 12, 10], ['C', 'y', 12, 11, 9], ['R', 'k', 8, 8, 2, 3], ['R', 'k', 14, 8, 2, 3], ['L', 'k', 6, 13, 9, 16], ['L', 'k', 9, 16, 15, 16], ['L', 'k', 15, 16, 18, 13]] },
    felt_nisse_says: { w: 24, h: 24, ops: [['C', 'G', 12, 12, 10], ['C', 'g', 12, 11, 9], ['T', 'r', 6, 13, 18, 13, 16, 3], ['C', 'w', 16, 3, 1], ['R', 'w', 5, 13, 14, 3], ['C', 's', 12, 18, 3]] },
    felt_chance: { w: 24, h: 24, ops: [['C', 'M', 12, 12, 10], ['C', 'm', 12, 11, 9], ['E', 'n', 12, 19, 7, 2], ['G', 8, 4, ['.###.', '##.##', '...##', '..##.', '..#..', '.....', '..#..'], { '#': 'w' }], ['P', 'n', 6, 20, 6, 21, 18, 21]] },
    felt_plain: { w: 24, h: 24, ops: [['C', 'X', 12, 13, 6], ['P', 'w', 10, 10, 11, 10]] },
    felt_start: { w: 24, h: 24, ops: [['C', 'W', 12, 12, 10], ['R', 'b', 8, 4, 2, 16], ['R', 'g', 10, 4, 8, 6], ['P', 'w', 12, 6, 14, 6, 16, 8]] },
    felt_goal: { w: 24, h: 24, ops: [['C', 'Y', 12, 12, 11], ['C', 'y', 12, 11, 10], ['G', 4, 6, ['#...#...#', '##.###.##', '#########', '#########', '.#######.'], { '#': 'r' }], ['P', 'w', 8, 13, 12, 13, 16, 13]] },
    felt_shop: { w: 24, h: 24, ops: [['C', 'C', 12, 12, 10]] },
    felt_event: { w: 24, h: 24, ops: [['C', 'o', 12, 12, 10]] },

    /* Fortællere (portrætter) */
    snemandSergent: { ops: [
      ['C', 'w', 16, 19, 10], ['R', 'G', 6, 5, 20, 6], ['R', 'k', 4, 10, 24, 2], ['P', 'y', 15, 7, 16, 7, 15, 8, 16, 8],
      ['R', 'k', 11, 15, 2, 2], ['R', 'k', 19, 15, 2, 2], ['L', 'k', 10, 13, 13, 14], ['L', 'k', 22, 13, 19, 14], ['T', 'o', 16, 18, 16, 20, 25, 19],
      ['L', 'k', 12, 25, 20, 25], ['P', 'k', 11, 26, 21, 26], ['L', 'b', 26, 18, 30, 10], ['P', 'b', 31, 9],
    ] },
    professor: { ops: [
      ['R', 'k', 5, 4, 22, 3], ['R', 'k', 10, 7, 12, 3], ['L', 'y', 26, 5, 26, 12], ['P', 'y', 25, 13, 27, 13],
      ['C', 's', 16, 17, 8], ['O', 'k', 12, 16, 3], ['O', 'k', 20, 16, 3], ['L', 'k', 15, 16, 17, 16], ['P', 'c', 12, 16, 20, 16],
      ['T', 'X', 9, 21, 23, 21, 16, 31], ['R', 'k', 14, 22, 4, 1], ['P', 'X', 8, 12, 24, 12, 8, 13, 24, 13],
    ] },
    linkedinNisse: { ops: [
      ['T', 'r', 8, 10, 24, 10, 22, 0], ['C', 'w', 22, 1, 2], ['R', 'w', 7, 9, 18, 3],
      ['C', 's', 16, 16, 6], ['R', 'k', 13, 15, 2, 1], ['R', 'k', 18, 15, 2, 1], ['L', 'k', 13, 19, 19, 19], ['P', 'w', 14, 19, 16, 19, 18, 19], ['P', 'y', 21, 18],
      ['R', 'C', 7, 23, 18, 9], ['T', 'w', 13, 23, 19, 23, 16, 27], ['R', 'r', 15, 24, 2, 7],
      ['R', 'C', 1, 2, 7, 7], ['P', 'w', 2, 3, 2, 5, 2, 6, 2, 7, 4, 5, 4, 6, 4, 7, 5, 5, 6, 6, 6, 7],
    ] },
    gollum: { ops: [
      ['E', 'a', 16, 14, 10, 9], ['C', 'c', 11, 13, 4], ['C', 'c', 21, 13, 4], ['C', 'k', 11, 13, 2], ['C', 'k', 21, 13, 2], ['P', 'w', 10, 12, 20, 12],
      ['L', 'k', 13, 20, 19, 20], ['P', 'w', 14, 20, 18, 20], ['L', 'k', 14, 4, 12, 0], ['L', 'k', 18, 4, 20, 0], ['L', 'k', 16, 5, 16, 1],
      ['R', 'R', 20, 24, 7, 7], ['R', 'r', 21, 24, 5, 2], ['P', 'B', 23, 24], ['R', 'a', 17, 25, 4, 3], ['R', 'a', 10, 23, 12, 8],
    ] },
    overlaege: { ops: [
      ['R', 'X', 6, 6, 20, 1], ['O', 'X', 16, 5, 4], ['C', 'c', 16, 5, 3], ['P', 'w', 15, 4],
      ['C', 's', 16, 15, 8], ['L', 'k', 11, 11, 14, 12], ['L', 'k', 21, 11, 18, 12], ['R', 'k', 12, 13, 2, 2], ['R', 'k', 18, 13, 2, 2],
      ['R', 'c', 9, 17, 14, 7], ['P', 'X', 9, 18, 22, 18], ['R', 'w', 7, 25, 18, 7], ['L', 'x', 10, 25, 12, 31], ['L', 'x', 22, 25, 20, 31], ['C', 'X', 20, 30, 1],
    ] },
    agent: { ops: [
      ['R', 'x', 9, 2, 14, 7], ['R', 'k', 9, 7, 14, 1], ['R', 'x', 5, 8, 22, 2],
      ['C', 's', 16, 15, 6], ['R', 'k', 9, 13, 14, 3], ['P', 'w', 11, 13, 19, 13], ['L', 'k', 13, 19, 19, 19],
      ['T', 'b', 3, 31, 16, 21, 29, 31], ['T', 'w', 13, 22, 19, 22, 16, 27], ['P', 'X', 23, 15, 24, 16, 24, 17, 23, 18],
    ] },
    /* Den Hemmelige Agent "forklædt" som dekoration */
    agentForklaedt: { ops: [
      ['T', 'g', 16, 4, 7, 22, 25, 22], ['L', 'n', 16, 6, 10, 20], ['R', 'b', 14, 22, 4, 4],
      ['R', 'k', 11, 13, 10, 2], ['P', 'w', 12, 13, 18, 13], ['R', 'k', 13, 26, 2, 4], ['R', 'k', 17, 26, 2, 4], ['R', 'x', 12, 1, 8, 3], ['R', 'x', 10, 3, 12, 1],
    ] },

    /* Terningøje: rød næse med gevir */
    rensdyrOeje: { w: 7, h: 6, outline: false, ops: [['C', 'e', 3, 4, 1], ['P', 'k', 3, 4], ['P', 'B', 1, 0, 1, 1, 2, 2, 5, 0, 5, 1, 4, 2]] },
  };

  /* ---------- Figurdele ---------- */
  const characterParts = {
    colors: ['#c8202f', '#1f7a3a', '#ffd23f', '#3f86d0', '#ff6fb5', '#7b2fa0', '#ff8a1e', '#f4f1ea', '#4a4a5a', '#39ff6a'],
    skins: ['#f6d5b8', '#e8b48f', '#c98d5e', '#8d5a3b', '#5c3a26', '#8fb36b'],
    hats: [
      { id: 'nissehue', name: 'Nissehue', ops: [['T', 'r', 9, 7, 23, 7, 26, 0], ['C', 'w', 26, 1, 1], ['R', 'w', 9, 6, 14, 3]] },
      { id: 'gasmaske', name: 'Gasmaske', ops: [['R', 'x', 10, 8, 12, 8], ['C', 'c', 13, 10, 2], ['C', 'c', 19, 10, 2], ['C', 'X', 16, 15, 3], ['P', 'k', 16, 15, 15, 14, 17, 16], ['R', 'k', 9, 9, 1, 2], ['R', 'k', 22, 9, 1, 2]] },
      { id: 'gevir', name: 'Rensdyrgevir', ops: [['L', 'a', 12, 6, 8, 0], ['L', 'a', 10, 3, 7, 3], ['L', 'a', 20, 6, 24, 0], ['L', 'a', 22, 3, 25, 3], ['P', 'b', 10, 7, 22, 7], ['C', 'e', 16, 12, 1]] },
      { id: 'hjelm', name: 'Hjelm', ops: [['E', 'x', 16, 6, 8, 4], ['R', 'X', 7, 8, 18, 2], ['R', 'X', 15, 0, 2, 3], ['P', 'w', 12, 4, 13, 3]] },
      { id: 'slimkrone', name: 'Slimkrone', ops: [['G', 9, 2, ['#..#..#..#..#', '##.###.###.##', '#############', '.#.#.....#.#.'], { '#': 'n' }], ['P', 'y', 12, 4, 15, 4, 18, 4]] },
      { id: 'folie', name: 'Folieshat', ops: [['T', 'X', 9, 7, 23, 7, 16, 0], ['L', 'w', 14, 2, 11, 6], ['P', 'w', 18, 4, 19, 5], ['R', 'X', 9, 6, 14, 2]] },
      { id: 'kalenderlys', name: 'Kalenderlys', ops: [['R', 'w', 14, 0, 4, 6], ['P', 'r', 14, 2, 15, 2, 16, 2, 17, 2], ['P', 'o', 16, -1], ['R', 'g', 9, 5, 14, 2]] },
      { id: 'ingen', name: 'Intet (modigt)', ops: [] },
    ],
    outfits: [
      { id: 'sweater', name: 'Julesweater', ops: [['R', 'w', 10, 19, 12, 1], ['P', 'w', 11, 21, 13, 23, 15, 21, 17, 23, 19, 21, 21, 23, 12, 22, 14, 22, 16, 22, 18, 22, 20, 22], ['R', 'w', 10, 25, 12, 1], ['P', 'e', 16, 19]] },
      { id: 'hazmat', name: 'Hazmat-dragt', ops: [['R', 'y', 10, 17, 12, 11], ['R', 'y', 7, 18, 3, 8], ['R', 'y', 22, 18, 3, 8], ['C', 'k', 16, 22, 2], ['P', 'y', 16, 22], ['R', 'k', 10, 26, 12, 1]] },
      { id: 'nissedragt', name: 'Nissedragt', ops: [['R', 'r', 10, 17, 12, 11], ['R', 'r', 7, 18, 3, 8], ['R', 'r', 22, 18, 3, 8], ['R', 'w', 15, 17, 2, 11], ['R', 'k', 10, 24, 12, 1], ['P', 'y', 16, 24], ['R', 'w', 7, 25, 3, 1], ['R', 'w', 22, 25, 3, 1]] },
      { id: 'kaabe', name: 'Pansret morgenkåbe', ops: [['R', 'p', 10, 17, 12, 11], ['R', 'p', 7, 18, 3, 8], ['R', 'p', 22, 18, 3, 8], ['R', 'X', 10, 18, 5, 5], ['R', 'X', 17, 18, 5, 5], ['L', 'w', 16, 17, 16, 27]] },
      { id: 'lyskaede', name: 'Lyskæde-kappe', ops: [['R', 'x', 10, 17, 12, 11], ['P', 'e', 11, 19, 15, 21, 19, 19, 13, 24, 17, 25, 21, 23], ['P', 'n', 13, 18, 17, 20, 21, 20, 11, 22, 15, 24, 19, 26], ['P', 'y', 12, 21, 16, 23, 20, 25]] },
      { id: 'slimdragt', name: 'Overdænget i slim', ops: [['R', 'n', 10, 17, 12, 3], ['R', 'n', 11, 20, 2, 4], ['R', 'n', 17, 20, 2, 6], ['R', 'n', 21, 20, 1, 3], ['P', 'N', 12, 18, 18, 18]] },
    ],
  };

  /* ---------- Fortællere ---------- */
  const narrators = [
    { id: 'sergent', name: 'Sergent Snemand', sprite: 'snemandSergent' },
    { id: 'professor', name: 'Professor Peer-Review', sprite: 'professor' },
    { id: 'linkedin', name: 'LinkedIn-Nissen', sprite: 'linkedinNisse', gag: 'pris' },
    { id: 'gollum', name: 'Gløgg-Gollum', sprite: 'gollum' },
    { id: 'plaster', name: 'Overlæge Plaster', sprite: 'overlaege' },
    { id: 'agent', name: 'Den Hemmelige Agent', sprite: 'agent' },
  ];

  /* ---------- Hændelses-roasts ---------- */
  /* Kun hændelser om {boss} selv. Roasts af deltagerne og fun facts ligger i indhold-da.js og i temaet. */
  const roasts = {
    kedsomhed: [
      '{boss} KEDER SIG! Han smider med legetøj og truer med at aflyse julen. Gør noget sjovt. NU.',
      'Kedsomhed på kritisk niveau: {boss} har kastet sutten i gløggkedlen.',
    ],
    slut: [
      '{hold} vinder Kampen om Nissens smil! {boss} smiler. Julen er reddet.',
      '{hold} har samlet flest smil. {boss} smiler så bredt, at sutten falder ud. Glædelig jul!',
    ],
  };

  GG.registerTheme({
    id: 'jul',
    meta: { navn: 'Jul', knap: '🎄 JUL', spilnavn: 'GLØGGAGEDDON', undertitel: 'Kampen om Nissens smil', boss: 'Nisse-{nisse}' },

    visual: {
      css: {
        '--c-bg': '#1a2a3a', '--c-bg2': '#0b1218', '--c-paper': '#f3e6c8', '--c-paper2': '#e8cfa0', '--c-ink': '#3a2412', '--c-ink-soft': '#7a5a3a',
        '--c-accent': '#b51d2a', '--c-accent2': '#1f7a3a', '--c-gold': '#e0a91c', '--c-glow': '#39ff6a', '--c-btn': '#b51d2a', '--c-btn-ink': '#fff',
        '--c-btn2': '#1f7a3a', '--c-good': '#2f8f3e', '--c-bad': '#b51d2a', '--c-rod-a': '#8a5a2c', '--c-rod-b': '#3e2410', '--c-knob': '#e0a91c',
        '--c-paper-border': '#c9a066', '--c-light-1': '#ff3b3b', '--c-light-2': '#ffd23f', '--c-light-3': '#39ff6a', '--c-light-4': '#4fc3ff',
        '--font-display': '"Segoe Print", "Bradley Hand", "Comic Sans MS", cursive', '--font-body': 'Georgia, "Times New Roman", serif',
        '--font-pixel': '"Courier New", Consolas, monospace',
      },
      svg,
      pixel: { pal, sprites },
      die: { bg: 'w', border: 'r', pip: 'rensdyrOeje', fetcher: 'zombieRensdyr' },
      flyer: { sprite: 'kane', speed: 75, every: [22, 50], drip: '#39ff6a', drops: ['gave', 'gaveGroen', 'zombieNisse'] },
    },

    environments: [
      { name: 'Ødemarken', ground: '#dce6ee', speckles: ['#c3d3e2', '#ffffff', '#b8c9da', '#a9e8b0'], speckleDensity: 0.07,
        patches: [{ color: '#b8f0a8', count: 7, r: [4, 9] }, { color: '#c8d8e6', count: 14, r: [5, 12] }],
        pathColor: '#9b6b3e', pathEdge: '#5a3a1e', pathDot: '#f4f1ea',
        decor: [{ sprite: 'radioTrae', weight: 4, glow: '#39ff6a' }, { sprite: 'zombieSnemand', weight: 2 }, { sprite: 'vragkane', weight: 1 }, { sprite: 'gaveBunke', weight: 1 }, { sprite: 'lygte', weight: 1 }],
        decorCount: 16, walkers: ['zombieRensdyr', 'zombieNisse', 'zombieRensdyr'], walkerCount: 6,
        intro: 'Første akt: Ødemarken. Sne så langt øjet rækker – og noget af den gløder. Gå ikke tæt på de grønne træer. De nyser.' },
      { name: 'Gløgg-zonen', ground: '#4a1626', speckles: ['#6b2236', '#7a2a40', '#39ff6a', '#2e0d18'], speckleDensity: 0.06,
        patches: [{ color: '#7a1830', count: 12, r: [6, 14] }, { color: '#2fbf55', count: 5, r: [3, 7] }],
        pathColor: '#d9b07a', pathEdge: '#5a2a10', pathDot: '#ffd23f',
        decor: [{ sprite: 'gloggkedel', weight: 3, glow: '#39ff6a' }, { sprite: 'radioTrae', weight: 3, glow: '#b4ff3e' }, { sprite: 'lygte', weight: 2 }, { sprite: 'vragkane', weight: 1 }],
        decorCount: 15, walkers: ['zombieNisse', 'zombieNisse', 'zombieRensdyr'], walkerCount: 6,
        intro: 'Anden akt: Gløgg-zonen. Her gik kedlen kritisk. Luften dufter af kanel, nellike og atomaffald. Hold vejret. Eller lad være – det smager faktisk ok.' },
      { name: 'Nissens slot', ground: '#3a3a52', pattern: 'tiles', tileLine: '#2a2a3e', speckles: ['#4a4a66', '#55557a', '#ffd23f'], speckleDensity: 0.03,
        patches: [{ color: '#7a1830', count: 4, r: [8, 14] }, { color: '#2fbf55', count: 4, r: [3, 6] }],
        pathColor: '#b51d2a', pathEdge: '#5a0d14', pathDot: '#ffd23f',
        decor: [{ sprite: 'slottaarn', weight: 3 }, { sprite: 'gaveBunke', weight: 2 }, { sprite: 'lygte', weight: 2 }, { sprite: 'radioTrae', weight: 2, glow: '#39ff6a' }],
        decorCount: 14, walkers: ['zombieRensdyr', 'zombieNisse'], walkerCount: 5,
        intro: 'Tredje akt: Nissens slot. {boss} sidder på sin trone af gavesække. Han har sut i munden og magt i blikket. Vær søde. Det er en ordre.' },
    ],

    particles: [
      { type: 'snow', count: 170, colors: ['#ffffff', '#eaf4ff', '#dfeeff'] },
      { type: 'sparks', count: 26, colors: ['#39ff6a', '#b4ff3e'] },
    ],
    burstColors: ['#ffd23f', '#c8202f', '#39ff6a', '#ffffff', '#3f86d0'],
    agentDecor: 'agentForklaedt',
    legetoej: ['legetoejAnd', 'legetoejKlods', 'gave', 'legetoejAnd'],

    characterParts,
    narrators,
    roasts,

    teamNames: ['Kanelkommandoen', 'Sne-Synergi ApS', 'Brunkagebrigaden', 'De Radioaktive Risengrød', 'Pebernøddepatruljen', 'Gløggkrigerne', 'Marcipanmafiaen',
      'Team Hyggelig Undergang', 'Rensdyr-Retningslinjerne', 'Juletræets Rødder', 'Klejne-Klanen', 'Nissehuernes Nødhjælp', 'Slim & Sødt I/S', 'Risalamande-Rebellerne'],
    teamColors: ['#c8202f', '#1f7a3a', '#e0a91c', '#3f86d0', '#ff6fb5', '#7b2fa0'],
    smilNavne: ['nissesmil', 'tandløse smil', 'gløggsmil', 'smil (brugte)', 'grødsmil', 'radioaktive smil'],
    kedsomhedQuips: ['{nisse} er … næsten glad?', '{nisse} sutter roligt på sin is-sut.', '{nisse} kigger på sine tæer. Dårligt tegn.', '{nisse} sparker til en gavesæk.', '{nisse} TRUER MED AT AFLYSE JULEN!'],

    story: [
      'Det var juleaften i Gløggkøbing. Alle var glade. Alt for glade. Nogen skruede op for gløggkedlen. <b>Helt</b> op.',
      'Kedlen gik kritisk. BUM! En sky af kanel, rosiner og stråling lagde sig over verden. Sneen begyndte at lyse grønt. Rensdyrene rejste sig fra de døde. Julemanden … ja, vi taler ikke om julemanden. Han flyver stadig rundt derude. Med slim.',
      'Midt i kaos sidder <b>Den Almægtige {boss}</b> – en 2-årig nisse på en trone af gavesække, med en sut af is og magt over al jul.',
      'Problemet? Han keder sig. Og hvis {boss} keder sig for længe, bliver julen <b>AFLYST</b>. For altid.',
      'Jeres mission: få ham til at smile. Saml flest smil. Overlev fortællerne. Og hvad end I gør: rør ikke ved det grønne slim.',
    ],

    ludvigSiger: [
      '{boss} siger: <b>{navn}</b> skal stå på ét ben og synge "Højt fra træets grønne top" som en zombie.',
      '{boss} siger: hele {hold} skal lave den bedste rensdyr-imitation. Med gevir af fingre.',
      '{boss} siger: <b>{navn}</b> skal tale som Sergent Snemand i ét helt minut.',
      '{boss} siger: giv den person til venstre for dig et kompliment. Et ÆGTE et. Det er sværere, end det lyder.',
      '{boss} siger: <b>{navn}</b> skal forklare, hvordan man laver risalamande – med munden fuld af luft.',
      '{boss} siger: alle skal råbe "GLØGGAGEDDON!" så højt, at naboerne tror, det er sket igen.',
      '{boss} siger: <b>{navn}</b> skal gå som en pingvin hen til døren og tilbage. Med værdighed.',
      '{boss} siger: {hold} skal fremføre en 10-sekunders reklame for "Radioaktiv Risengrød".',
      '{boss} siger: <b>{navn}</b> skal lave sin bedste "jeg har fået bløde gaver"-ansigt.',
      '{boss} siger: hele rummet skal danse om juletræet i 10 sekunder. Også dem, der sidder fast i sofaen.',
    ],

    mimeTopics: [
      { cat: 'Jul', v: 'At pakke en cykel ind' }, { cat: 'Jul', v: 'Mandelgaven' }, { cat: 'Jul', v: 'Dans om juletræet' }, { cat: 'Jul', v: 'Juleaften i svigerfamilien' },
      { cat: 'Jul', v: 'Zombie-rensdyr' }, { cat: 'Jul', v: 'Julemanden der sidder fast i skorstenen' }, { cat: 'Jul', v: 'Brunkager der er brændt på' },
    ],
    quizExtra: [
      { q: 'Hvad hedder rensdyret med den røde næse?', a: 'Rudolf' },
      { q: 'Hvor mange låger har en traditionel julekalender?', a: '24' },
      { q: 'Hvad får den, der finder mandlen i risalamanden?', a: 'Mandelgaven' },
      { q: 'Hvad hedder julemandens kone ifølge traditionen?', a: 'Julemandens kone / Mrs. Claus' },
      { q: 'Hvilket land gav Storbritannien et juletræ hvert år til Trafalgar Square?', a: 'Norge' },
      { q: 'Hvem synger "Last Christmas"?', a: 'Wham!' },
      { q: 'Hvad hedder den grønne figur, der stjæler julen?', a: 'Grinchen' },
      { q: 'I hvilken film efterlades Kevin alene hjemme?', a: 'Alene hjemme' },
    ],

    quizKategori: { id: 'hoejtid', navn: '🎄 Julen', q: [
      { let: true, q: 'Hvad hedder rensdyret med den røde næse?', a: 'Rudolf' },
      { let: true, q: 'Hvor mange låger har en traditionel julekalender?', a: '24' },
      { let: true, q: 'Hvem synger "Last Christmas"?', a: 'Wham!' },
      { let: true, q: 'Hvad hedder den grønne figur, der stjæler julen?', a: 'Grinchen' },
      { let: true, q: 'I hvilken film bliver Kevin glemt derhjemme i julen?', a: 'Alene hjemme' },
      { q: 'Hvilket land giver hvert år London juletræet på Trafalgar Square?', a: 'Norge' },
      { q: 'Hvem skrev "Et juleeventyr" om gnieren Scrooge?', a: 'Charles Dickens' },
      { q: 'Hvilken dansk forfatter lavede det ældste kendte flettede julehjerte?', a: 'H.C. Andersen' },
      { q: 'Hvilken dato fejrer man Lucia?', a: '13. december' },
      { q: 'Hvad hedder Mariah Careys julehit fra 1994?', a: 'All I Want for Christmas Is You' },
      { q: 'Hvad kaldes dagen, hvor julebryggen kommer på værtshusene?', a: 'J-dag' },
      { let: true, q: 'Hvilken sovs hælder man over risalamande?', a: 'Kirsebærsovs' },
      { q: 'Hvor mange rensdyr trækker julemandens kane i det klassiske digt – uden Rudolf?', a: '8' },
      { let: true, q: 'Under hvilken plante må man kysse i julen?', a: 'Mistelten' },
      { q: 'Hvad hedder Tjajkovskijs berømte julebalet?', a: 'Nøddeknækkeren' },
      { q: 'Hvem opfandt julemærket i 1904?', a: 'Einar Holbøll (en postmand)' },
      { q: 'Hvem skrev "Højt fra træets grønne top"?', a: 'Peter Faber', f: ['N.F.S. Grundtvig', 'B.S. Ingemann', 'H.C. Andersen'] },
      { q: 'Hvilket land kommer "Stille Nacht" (Glade jul) fra?', a: 'Østrig', f: ['Tyskland', 'Schweiz', 'Holland'] },
      { q: 'Hvilken trio lavede "The Julekalender"?', a: 'De Nattergale', f: ['Linie 3', 'Monrad og Rislund', 'Drengene fra Angora'] },
      { q: 'Hvad spiser mange japanere traditionelt i julen?', a: 'Kylling fra KFC', f: ['Sushi', 'Ramen', 'Pandekager'] },
      { q: 'Hvilken film foregår juleaften i højhuset Nakatomi Plaza?', a: 'Die Hard', f: ['Dødbringende våben', 'Speed', 'Batman vender tilbage'] },
      { q: 'Hvilket land stammer julestjernen (planten) fra?', a: 'Mexico', f: ['Holland', 'Kina', 'Finland'] },
      { q: 'Hvad betyder ordet "advent"?', a: 'Komme', f: ['Lys', 'Fødsel', 'Fire'] },
      { q: 'Hvad fik Jesusbarnet af de vise mænd ud over guld og røgelse?', a: 'Myrra', f: ['Sølv', 'Silke', 'Honning'] },
      { q: 'Hvem spiller Kevin i "Alene hjemme"?', a: 'Macaulay Culkin', f: ['Haley Joel Osment', 'Elijah Wood', 'Daniel Radcliffe'] },
    ] },
    funFacts: [
      'Det ældste kendte flettede julehjerte blev lavet af H.C. Andersen omkring 1860.',
      'Norge har givet London et juletræ til Trafalgar Square hvert år siden 1947 – som tak for hjælpen under 2. verdenskrig.',
      '"Jingle Bells" var den første sang, der blev spillet i rummet: astronauterne på Gemini 6 spillede den på mundharmonika i 1965.',
      'Hunrensdyr beholder geviret om vinteren, mens hannerne smider deres om efteråret. Julemandens rensdyr er altså nok hunner.',
      'Julemærket blev opfundet af den danske postmand Einar Holbøll i 1904.',
      '"All I Want for Christmas Is You" blev først nr. 1 i USA i 2019 – 25 år efter, at den udkom.',
      'Risalamande kommer af det franske "riz à l\'amande" – ris med mandler.',
      'Glas-julekugler blev først lavet i den tyske by Lauscha i 1800-tallet.',
      'De første elektriske juletræslys blev lavet i 1882 af Edward Johnson, der arbejdede for Thomas Edison.',
    ],
    rygUdsagn: [
      'Hvem bruger flest penge på julegaver?',
      'Hvem pakker gaverne grimmest ind?',
      'Hvem spiser mest risalamande?',
      'Hvem falder først i søvn juleaften?',
      'Hvem synger falskest om juletræet?',
      'Hvem køber julegaverne den 23. december?',
      'Hvem ville gemme mandlen hele aftenen for at drille?',
      'Hvem bliver mest skuffet over en blød gave?',
    ],
    tutorial: [
      { title: 'Målet: få Nissen til at smile', sprites: ['ludvigTrone', '@figurer'], text: 'I spiller i hold. Hvert hold samler <b>smil</b>. Det hold med flest smil, når spillet slutter, vinder – og redder julen. De andre får stadig risalamande. Uden mandel.' },
      { title: 'Ture og terning', sprites: ['@terning', 'zombieRensdyr'], text: 'På jeres tur: tryk <b>mellemrum</b> og rul rensdyr-terningen. Brikken hopper frem. Deler vejen sig, vælger I selv sti med klik eller ← →. <b>Først til tronen: +5 smil.</b> Så spilles runden færdig, og akten er slut.' },
      { title: 'Felterne', sprites: ['felt_challenge', 'felt_bonus', 'felt_nisse_says', 'felt_chance', 'felt_plain'], text: '<b>Rødt !</b> = udfordring. <b>Gult smil</b> = gratis smil. <b>Grøn nissehue</b> = "{boss} siger" – gør det, og få et smil. <b>Lilla ?</b> = CHANCEN – rigtig godt eller rigtig øv. <b>Grå sten</b> = der sker ingenting, og {nisse} keder sig.' },
      { title: 'De fem udfordringer', sprites: ['felt_challenge', '@figurer', 'felt_challenge'], text: '<b>Hvem af os?</b> gæt hvem fakta handler om. <b>Løgnedetektoren:</b> find løgnen. <b>Mime i stormen:</b> mim uden den frosne kropsdel. <b>Tegn i stormen:</b> tegn på papir, de andre gætter. <b>Ryg mod ryg:</b> skolegen – løft samme sko. Før hver udfordring forklarer skærmen, hvad der skal ske. Klaret = <b>+2 smil</b>.' },
      { title: 'Dommeren er … rummet', sprites: ['overlaege', 'linkedinNisse'], text: 'Spillet tager tid. Bagefter trykker spillederen <b>Klaret</b> eller <b>Ikke klaret</b>. Er rummet uenigt, trykkes <b>Rummet underkender</b> – så vendes dommen. Demokrati! Næsten.' },
      { title: 'Videns-duellen', sprites: ['felt_challenge', 'zombieNisse', 'felt_challenge'], text: 'Før I ruller, kan I trykke <b>Udfordr et hold</b> (tast D). Vælg modstander, indsats (1–3 smil) og <b>kategori</b> – fx Julen, Gaming eller Aktuelt. Tre paratvidens-spørgsmål; begge hold skriver svaret på papir. <b>Taberen betaler DOBBELT indsats</b>. Uafgjort? Begge mister 1.' },
      { title: 'Papir, sko og lyn-spørgsmål', sprites: ['professor', 'agent', 'snemandSergent', 'gollum'], text: 'Hvert hold skal have <b>papir og blyant</b> – og sko, der kan tages af. Spillet siger til, når tingene skal bruges. Og pas på: fortællerne kan når som helst stille et <b>lyn-spørgsmål</b> til én af jer. Sig til, når du er klar – så trykker spillederen GO, og du har 10 sekunder. Rigtigt svar = <b>+1 smil</b>.' },
      { title: 'Taster og regelbog', sprites: ['ludvig'], text: '<b>Mellemrum</b> = næste/rul · <b>R</b> = regelbog (spillet pauser) · <b>Esc</b> = luk/fortryd · <b>F</b> = fuld skærm · <b>D</b> = udfordr et hold. Hold øje med {nisse}s <b>kedsomhedsmåler</b> nederst til højre. Kom så. Julen afhænger af det.' },
    ],

    rulebook: [
      { title: 'Ture', html: '' }, // teksten står i jul-etape3.js (rulebookPatch)
      { title: 'Udfordringer', html: '<p>Før hver udfordring kommer en <b>klar-skærm</b>, der forklarer, hvad der skal ske, og om I skal bruge papir eller sko.</p><p><b>Hvem af os?</b> – et fakta fra koderne; holdet gætter personen (60 sek.). Fakta om jer selv bruges aldrig mod jer.</p><p><b>Løgnedetektoren</b> – to sande påstande og én løgn om en person. Find løgnen (90 sek.).</p><p><b>Mime i stormen</b> – mimeren ser emnet, gætterne vender ryggen til. Undervejs fryses en kropsdel (75 sek.).</p><p><b>Tegn i stormen</b> – én tegner emnet på papir, resten gætter. Ingen bogstaver eller tal (75 sek.).</p><p><b>Ryg mod ryg</b> – skolegen: holdet sidder ryg mod ryg med én sko fra hver. 4 påstande; løft skoen fra den, der passer. Samme sko = +1 smil.</p>' },
      { title: 'Smil', html: '' }, // teksten står i jul-etape3.js (rulebookPatch)
      { title: 'Hold', html: '<p>Hold trækkes tilfældigt i par. Ved ulige antal bliver ét hold på tre. Hvert hold får et navn, de ikke har valgt, og som de skal leve med.</p>' },
      { title: 'Chancen', html: '<p>Lander I på det lilla felt, vendes et chancekort. Det er enten <b>rigtig godt</b> (smil, ekstratur, skjold, ryk frem, stjæl fra føreren …) eller <b>rigtig øv</b> (mist smil, stå over, tilbage til vejkrydset, straf-mime …). Et skjold beskytter mod ét tab.</p>' },
      { title: 'Videns-duel', html: '<p>Før terningkastet kan holdet trykke <b>Udfordr et hold</b> (D). Vælg modstander, indsats 1–3 og <b>kategori</b>. «Os selv» handler om de gæster, der ikke er med i duellen. Tre spørgsmål på 30 sekunder; begge hold <b>skriver svaret på papir</b> og vender det, når tiden er gået. Spillederen klikker, hvem der havde ret. <b>Taberen betaler dobbelt indsats</b> til vinderen. Uafgjort: begge mister 1.</p>' },
      { title: 'Lyn-spørgsmål', html: '<p>Efter en tur kan en af fortællerne dukke op med et <b>lyn-spørgsmål</b> til én navngiven deltager – paratviden eller noget om en af de andre gæster.</p><p>Først viser skærmen, <b>hvem der skal svare</b>. Uret står stille, til personen siger «klar», og spillederen trykker <b>GO</b> (mellemrum). Så tælles der ned fra 3, spørgsmålet kommer, og der er <b>10 sekunder</b>. Kun den person må svare. Rigtigt svar = <b>+1 smil</b> til holdet.</p>' },
      { title: 'Se tutorial igen', html: '<p>Glemt det hele? Det er helt normalt efter tredje kop gløgg.</p>', tutorial: true },
      { title: 'Finalen', placeholder: true, html: '<p><i>Kommer i etape 3.</i> Her bruges det, der er helt jeres eget. {boss} glæder sig. Han siger det ikke. Men han gør.</p>' },
    ],

    chanceCards: [
      { id: 'j1', good: true, effect: 'plus3', text: '{boss} fandt jeres julegave til ham under sofaen. Han elsker den. +3 smil.' },
      { id: 'j2', good: true, effect: 'plus2', text: 'Et zombie-rensdyr slikker jer i ansigtet. Det er kærlighed. Tror vi. +2 smil.' },
      { id: 'j3', good: true, effect: 'frem3', text: 'I sætter jer på en forbipasserende kælk. Ingen bremser. Ryk 3 felter frem.' },
      { id: 'j4', good: true, effect: 'ekstraTur', text: 'Julemandens kane drysser magisk slim på jer. I føler jer … hurtige. Ekstratur!' },
      { id: 'j5', good: true, effect: 'stjael', text: 'Gløgg-Gollum stjæler et smil fra føreren og giver det til jer. Han vil have det tilbage senere.' },
      { id: 'j6', good: true, effect: 'skjold', text: 'Sergent Snemand udnævner jer til korporaler. I får et skjold mod næste tab.' },
      { id: 'j7', good: true, effect: 'byt', text: 'En radioaktiv snestorm blander alting. I bytter plads med holdet foran.' },
      { id: 'j8', good: true, effect: 'plus2', text: 'I fandt mandlen! Den var godt nok radioaktiv. +2 smil.' },
      { id: 'j9', good: true, effect: 'skjold', text: 'Overlæge Plaster giver jer en vaccine mod uheld. Skjold mod næste tab.' },
      { id: 'j10', good: true, effect: 'stjael', text: 'LinkedIn-Nissen "headhunter" et smil fra føreren til jer. Han fakturerer dem.' },
      { id: 'o1', good: false, effect: 'minus3', text: 'I har solgt {boss}s sut på DBA. Han fandt ud af det. −3 smil.' },
      { id: 'o2', good: false, effect: 'minus2', text: 'I trådte i juleslim. Det var ikke slim. −2 smil.' },
      { id: 'o3', good: false, effect: 'tilbage', text: 'Et zombie-rensdyr vil kramme jer. I løber. Den forkerte vej. Tilbage til sidste vejkryds.' },
      { id: 'o4', good: false, effect: 'springOver', text: 'I faldt i søvn efter risalamanden. I står over næste tur.' },
      { id: 'o5', good: false, effect: 'giv', text: 'Julestemning! I SKAL give 1 smil til hvert andet hold. Det er ikke frivilligt. Det er jul.' },
      { id: 'o6', good: false, effect: 'lederVaelger', text: 'Det førende hold vælger jeres næste udfordring. De har set jer mime. De er ondskabsfulde.' },
      { id: 'o7', good: false, effect: 'strafMime', text: '{boss} er sur! STRAF-MIME med det samme. Klarer I den ikke: −1 smil.' },
      { id: 'o8', good: false, effect: 'minus2', text: 'Gløgg-Gollum har spist jeres smil. Han siger, de smagte af rosiner. −2 smil.' },
      { id: 'o9', good: false, effect: 'springOver', text: 'Sergent Snemand har sat jer på vagt ved gløggkedlen. I står over næste tur.' },
      { id: 'o10', good: false, effect: 'minus3', text: 'I gav {boss} bløde gaver. Han græd. Hele universet græd. −3 smil.' },
    ],

    text: {
      docTitle: 'GLØGGAGEDDON – Kampen om Nissens smil',
      felt_nisse_says: '{boss} siger',
      ludvigGjort: 'Gjort! (+1 smil)',
      ludvigNaegt: 'Vi nægter (modigt)',
      ludvigSur: 'NISSEN ER SUR',
      chanceTitel: 'CHANCEN',
      udfordrKnap: 'Udfordr et hold ({n} tilbage)',
      rulKnap: 'Rul rensdyr-terningen',
      terningVaek: 'Øh … terningen trillede væk. Ind under juletræet.',
      terningHentes: 'Et zombie-rensdyr henter den. Bevar roen.',
      kedsomhed: 'NISSENS KEDSOMHED',
      tomtFeltTitel: 'Der sker … ingenting. {nisse} gaber.',
      maalTitel: 'I nåede Nissens trone!',
      lederVaelgerTitel: '{leder} vælger jeres udfordring',
      lederVaelgerTekst: 'Chancen har talt: det førende hold bestemmer, hvad {hold} skal lide igennem.',
      holdTitel: 'HOLDENE ER TRUKKET',
      introTitel: 'Sådan gik gløggkedlen kritisk',
      slutBanner2: 'Nissens smil er talt op',
      pauseTekst: '⏸ PAUSE – Nissen venter (utålmodigt)',
      bogTitel: 'Den Gamle Julebog',
      regelbogKnap: 'Julebogen',
      smilTavle: 'Smil-tavlen',
      setupTitel: 'Opsætning af julens undergang',
    },
  });
})();
