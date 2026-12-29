/* Temaneutrale standard-sprites + figur-sammensætning.
   Et tema kan overskrive enhver af dem ved at definere samme navn i visual.pixel.sprites.
   Figurer bygges af lag: krop ($m = valgt farve, $s = hudfarve) → tøj → ansigt → hovedbeklædning. */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const D = {};

  /* Grundkrop 32×32 */
  D.krop = {
    ops: [
      ['R', 'k', 11, 27, 4, 4], ['R', 'k', 17, 27, 4, 4],
      ['R', '$m', 10, 17, 12, 11],
      ['R', '$m', 7, 18, 3, 8], ['R', '$m', 22, 18, 3, 8],
      ['R', '$s', 7, 26, 3, 2], ['R', '$s', 22, 26, 3, 2],
      ['C', '$s', 16, 11, 6],
      ['P', '$s', 9, 11, 23, 11],
    ],
  };

  /* Ansigter (øjne ca. y=10, mund y=14) */
  D.faces = {
    glad: { ops: [['R', 'k', 13, 10, 2, 2], ['R', 'k', 18, 10, 2, 2], ['P', 'k', 13, 14, 14, 15, 15, 15, 16, 15, 17, 15, 18, 15, 19, 14], ['P', '#ff8fa0', 12, 13, 20, 13]] },
    sur: { ops: [['L', 'k', 12, 8, 15, 9], ['L', 'k', 20, 8, 17, 9], ['R', 'k', 13, 10, 2, 2], ['R', 'k', 18, 10, 2, 2], ['P', 'k', 14, 15, 15, 14, 16, 14, 17, 14, 18, 15]] },
    chok: { ops: [['O', 'k', 13, 10, 2], ['O', 'k', 19, 10, 2], ['P', 'k', 13, 10, 19, 10], ['C', 'k', 16, 15, 1]] },
    zombie: { ops: [['P', '#39ff6a', 12, 9, 14, 11, 13, 10, 14, 9, 12, 11], ['R', '#ff2d2d', 18, 10, 2, 2], ['R', 'k', 13, 14, 6, 1], ['P', '#ffffff', 14, 14, 17, 14], ['P', '#39ff6a', 18, 15, 18, 16, 19, 17]] },
    forelsket: { ops: [['P', '#e0203a', 12, 9, 14, 9, 12, 10, 13, 10, 14, 10, 13, 11], ['P', '#e0203a', 18, 9, 20, 9, 18, 10, 19, 10, 20, 10, 19, 11], ['P', 'k', 14, 14, 15, 15, 16, 15, 17, 15, 18, 14]] },
    skeloejet: { ops: [['R', '#ffffff', 12, 9, 3, 3], ['R', '#ffffff', 18, 9, 3, 3], ['P', 'k', 14, 10, 18, 10], ['L', 'k', 13, 14, 19, 15], ['P', '#e0203a', 18, 16]] },
    soevnig: { ops: [['L', 'k', 12, 11, 14, 11], ['L', 'k', 18, 11, 20, 11], ['O', 'k', 16, 15, 1], ['P', '#9fd8ff', 22, 6, 23, 6, 24, 6, 23, 5, 22, 4, 23, 4, 24, 4]] },
    pokerface: { ops: [['R', 'k', 13, 10, 2, 1], ['R', 'k', 18, 10, 2, 1], ['L', 'k', 13, 14, 19, 14]] },
  };

  /* Brikke på kortet: 16×20, $m = holdfarve */
  D.brik = {
    w: 16, h: 20,
    ops: [['T', '$m', 8, 6, 2, 17, 14, 17], ['R', '$m', 2, 16, 12, 3], ['C', '$m', 8, 6, 4], ['P', 'k', 6, 6, 9, 6, 6, 5, 9, 5], ['R', '#ffffff', 5, 14, 6, 1], ['R', 'k', 2, 18, 12, 1]],
  };
  /* Terningøje-standard */
  D.terningoeje = { w: 6, h: 6, outline: false, ops: [['C', 'k', 3, 3, 2]] };
  D.spoergsmaal = {
    w: 16, h: 16,
    ops: [['G', 4, 2, ['.####.', '##..##', '....##', '...##.', '..##..', '..##..', '......', '..##..', '..##..'], { '#': '#ffffff' }]],
  };

  /* HD-glimt i øjnene (kun synlige når figuren vises stort) */
  const GLINT = {
    glad: [[13, 10, 0.67, 0.67, '#ffffff'], [18, 10, 0.67, 0.67, '#ffffff']],
    sur: [[13, 10, 0.67, 0.67, '#ffffff'], [18, 10, 0.67, 0.67, '#ffffff']],
    chok: [[13, 10, 0.67, 0.67, '#ffffff'], [19, 10, 0.67, 0.67, '#ffffff']],
    pokerface: [[13, 10, 0.67, 0.34, '#ffffff'], [18, 10, 0.67, 0.34, '#ffffff']],
  };

  GG.sprites = {
    defaults: D,

    /* Figurdele fra temaet (characterParts) */
    parts() {
      return GG.data('characterParts');
    },

    /* Bygger figur-sprite ud fra look {color, skin, hat, outfit, face} */
    figure(look) {
      const parts = this.parts();
      if (!look) look = { color: (parts.colors && parts.colors[0]) || '#c0392b', skin: (parts.skins && parts.skins[0]) || '#f1c27d' };
      const outfit = (parts.outfits.find((o) => o.id === look.outfit) || parts.outfits[0]);
      const hat = (parts.hats.find((o) => o.id === look.hat) || parts.hats[0]);
      const faceId = look.face || 'glad';
      const face = (parts.faces && parts.faces[faceId]) || D.faces[faceId] || D.faces.glad;
      const body = (GG.theme.visual.pixel.sprites && GG.theme.visual.pixel.sprites.krop) || D.krop;
      return {
        sprite: { w: 32, h: 32, ops: [].concat(body.ops, outfit.ops || [], face.ops || [], hat.ops || []), hdOps: GLINT[faceId] || [] },
        sub: { m: look.color, s: look.skin },
        key: 'fig:' + [look.color, look.skin, outfit.id, hat.id, faceId].join(','),
      };
    },
    figureImg(look, scale, cls) {
      const f = this.figure(look);
      return GG.pixel.img(f.sprite, scale, f.sub, cls, f.key);
    },
    drawFigure(ctx, look, x, y, opts) {
      const f = this.figure(look);
      return GG.pixel.draw(ctx, f.sprite, x, y, Object.assign({ sub: f.sub, key: f.key }, opts || {}));
    },
  };
})(window.GG);
