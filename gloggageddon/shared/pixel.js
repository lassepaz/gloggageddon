/* Pixel-motor: tegner sprites ud fra en lille tegne-DSL i temafilen.
   En sprite er { w, h, ops:[...], outline:'k' | false }.
   Ops (farve = palettenøgle fra temaet, '#hex' eller '$m'/'$s' der udskiftes pr. figur):
     ['R', c, x, y, w, h]          rektangel
     ['P', c, x1, y1, x2, y2, …]   enkelte pixels
     ['L', c, x1, y1, x2, y2]      linje
     ['C', c, cx, cy, r]           fyldt cirkel
     ['O', c, cx, cy, r]           ring
     ['E', c, cx, cy, rx, ry]      fyldt ellipse
     ['T', c, x1,y1, x2,y2, x3,y3] fyldt trekant
     ['G', x, y, [rækker], {tegn: farve}]  pixel-gitter ('.' = gennemsigtig)
     ['X', x, y, w, h]             visk ud
     ['S', 'andenSprite']          tegn en anden sprite ind (samme størrelse)
   Alt tegnes på et lille lærred og skaleres skarpt op (image-rendering: pixelated). */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const cache = new Map();
  const urlCache = new Map();

  function pal() {
    return (GG.theme && GG.theme.visual && GG.theme.visual.pixel && GG.theme.visual.pixel.pal) || {};
  }
  function col(c, sub) {
    if (!c) return 'rgba(0,0,0,0)';
    if (c[0] === '#' || c.startsWith('rgb')) return c;
    if (c[0] === '$') {
      const v = sub && sub[c.slice(1)];
      return v ? col(v, null) : '#ff00ff';
    }
    return pal()[c] || c;
  }
  function def(name) {
    const th = GG.theme && GG.theme.visual && GG.theme.visual.pixel;
    if (th && th.sprites && th.sprites[name]) return th.sprites[name];
    if (GG.sprites && GG.sprites.defaults[name]) return GG.sprites.defaults[name];
    return null;
  }

  function line(ctx, x0, y0, x1, y1) {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      ctx.fillRect(x0, y0, 1, 1);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function tri(ctx, x1, y1, x2, y2, x3, y3) {
    const minX = Math.floor(Math.min(x1, x2, x3)), maxX = Math.ceil(Math.max(x1, x2, x3));
    const minY = Math.floor(Math.min(y1, y2, y3)), maxY = Math.ceil(Math.max(y1, y2, y3));
    const area = (x2 - x1) * (y3 - y1) - (x3 - x1) * (y2 - y1);
    if (!area) return line(ctx, x1, y1, x3, y3);
    for (let y = minY; y <= maxY; y++)
      for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5, py = y + 0.5;
        const w1 = ((x2 - px) * (y3 - py) - (x3 - px) * (y2 - py)) / area;
        const w2 = ((x3 - px) * (y1 - py) - (x1 - px) * (y3 - py)) / area;
        const w3 = 1 - w1 - w2;
        if (w1 >= -0.02 && w2 >= -0.02 && w3 >= -0.02) ctx.fillRect(x, y, 1, 1);
      }
  }

  /* f = HD-faktor. Koordinaterne i DSL'en er altid "logiske" pixels; ved f > 1 tegnes alt i f× opløsning,
     så kurver bliver runde og streger glatte, mens rektangler og enkeltpixels bevarer pixel-looket. */
  function blk(ctx, x, y, f) { ctx.fillRect(x * f, y * f, f, f); }
  function hiLine(ctx, x0, y0, x1, y1, f) {
    if (f === 1) return line(ctx, x0, y0, x1, y1);
    const o = Math.floor(f / 2), b = Math.max(1, Math.round(f * 0.8));
    let ax = (x0 | 0) * f + o, ay = (y0 | 0) * f + o;
    const bx = (x1 | 0) * f + o, by = (y1 | 0) * f + o;
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1, dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      ctx.fillRect(ax - Math.floor(b / 2), ay - Math.floor(b / 2), b, b);
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function hiEllipse(ctx, cx, cy, rx, ry, f, ring) {
    const mx = (cx + 0.5) * f, my = (cy + 0.5) * f, Rx = (rx + 0.5) * f, Ry = (ry + 0.5) * f;
    for (let y = Math.floor(my - Ry - f); y <= Math.ceil(my + Ry + f); y++)
      for (let x = Math.floor(mx - Rx - f); x <= Math.ceil(mx + Rx + f); x++) {
        const px = x + 0.5 - mx, py = y + 0.5 - my;
        if (ring) {
          const d = Math.sqrt(px * px + py * py);
          if (d > (rx - 0.5) * f && d <= (rx + 0.5) * f) ctx.fillRect(x, y, 1, 1);
        } else if ((px * px) / (Rx * Rx) + (py * py) / (Ry * Ry) <= 1.0) ctx.fillRect(x, y, 1, 1);
      }
  }

  function runOps(ctx, ops, sub, depth, f) {
    f = f || 1;
    for (const op of ops) {
      const k = op[0];
      if (k === 'S') {
        const d = def(op[1]);
        if (d && depth < 4) runOps(ctx, d.ops, sub, depth + 1, f);
        continue;
      }
      if (k === 'G') {
        const [, gx, gy, rows, map] = op;
        rows.forEach((row, ry) => {
          for (let rx = 0; rx < row.length; rx++) {
            const ch = row[rx];
            if (ch === '.' || ch === ' ') continue;
            ctx.fillStyle = col(map[ch] || ch, sub);
            blk(ctx, gx + rx, gy + ry, f);
          }
        });
        continue;
      }
      if (k === 'X') {
        ctx.clearRect(op[1] * f, op[2] * f, op[3] * f, op[4] * f);
        continue;
      }
      ctx.fillStyle = col(op[1], sub);
      const a = op.slice(2);
      switch (k) {
        case 'R': ctx.fillRect(a[0] * f, a[1] * f, a[2] * f, a[3] * f); break;
        case 'P': for (let i = 0; i + 1 < a.length; i += 2) blk(ctx, a[i], a[i + 1], f); break;
        case 'L': hiLine(ctx, a[0], a[1], a[2], a[3], f); break;
        case 'C': {
          const [cx, cy, r] = a;
          if (f > 1) { hiEllipse(ctx, cx, cy, r, r, f); break; }
          for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.8) ctx.fillRect(cx + x, cy + y, 1, 1);
          break;
        }
        case 'O': {
          const [cx, cy, r] = a;
          if (f > 1) { hiEllipse(ctx, cx, cy, r, r, f, true); break; }
          for (let y = -r - 1; y <= r + 1; y++)
            for (let x = -r - 1; x <= r + 1; x++) {
              const d = Math.sqrt(x * x + y * y);
              if (d > r - 0.6 && d < r + 0.5) ctx.fillRect(cx + x, cy + y, 1, 1);
            }
          break;
        }
        case 'E': {
          const [cx, cy, rx, ry] = a;
          if (f > 1) { hiEllipse(ctx, cx, cy, rx, ry, f); break; }
          for (let y = -ry; y <= ry; y++)
            for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx + 0.3) + (y * y) / (ry * ry + 0.3) <= 1.0) ctx.fillRect(cx + x, cy + y, 1, 1);
          break;
        }
        case 'T': {
          if (f === 1) { tri(ctx, a[0], a[1], a[2], a[3], a[4], a[5]); break; }
          const h = f / 2;
          tri(ctx, a[0] * f + h, a[1] * f + h, a[2] * f + h, a[3] * f + h, a[4] * f + h, a[5] * f + h);
          break;
        }
      }
    }
  }

  /* HD: lys på kanter mod øverst/venstre, skygge mod nederst/højre – giver volumen. */
  function shade(ctx, w, h, f) {
    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;
    const a = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 40;
    const same = (i, j) => Math.abs(d[i] - d[j]) + Math.abs(d[i + 1] - d[j + 1]) + Math.abs(d[i + 2] - d[j + 2]) < 24;
    const out = new Uint8ClampedArray(d);
    const band = Math.max(1, Math.floor(f / 2));
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (d[i + 3] <= 40) continue;
        let light = false, dark = false;
        for (let s = 1; s <= band; s++) {
          const up = a(x, y - s) ? (y - s) * w * 4 + x * 4 : -1, lf = a(x - s, y) ? y * w * 4 + (x - s) * 4 : -1;
          const dn = a(x, y + s) ? (y + s) * w * 4 + x * 4 : -1, rt = a(x + s, y) ? y * w * 4 + (x + s) * 4 : -1;
          if (up < 0 || !same(i, up) || lf < 0 || !same(i, lf)) light = true;
          if (dn < 0 || !same(i, dn) || rt < 0 || !same(i, rt)) dark = true;
        }
        if (dark) { out[i] = d[i] * 0.72; out[i + 1] = d[i + 1] * 0.72; out[i + 2] = d[i + 2] * 0.76; }
        else if (light) { out[i] = d[i] + (255 - d[i]) * 0.28; out[i + 1] = d[i + 1] + (255 - d[i + 1]) * 0.28; out[i + 2] = d[i + 2] + (255 - d[i + 2]) * 0.28; }
      }
    img.data.set(out);
    ctx.putImageData(img, 0, 0);
  }

  function outline(ctx, w, h, color) {
    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;
    const marks = [];
    const op = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 40;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        if (op(x, y)) continue;
        if (op(x - 1, y) || op(x + 1, y) || op(x, y - 1) || op(x, y + 1)) marks.push(x, y);
      }
    ctx.fillStyle = color;
    for (let i = 0; i < marks.length; i += 2) ctx.fillRect(marks[i], marks[i + 1], 1, 1);
  }

  function build(sprite, sub, f) {
    f = f || 1;
    const w = sprite.w || 32, h = sprite.h || 32;
    const pad = f > 1 ? 1 : 0; // plads til den fine kontur
    const cv = document.createElement('canvas');
    cv.width = w * f + pad * 2; cv.height = h * f + pad * 2;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    if (pad) ctx.translate(pad, pad);
    runOps(ctx, sprite.ops || [], sub, 0, f);
    if (pad) ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (f > 1 && sprite.shade !== false) shade(ctx, cv.width, cv.height, f);
    // hdOps: små detaljer (fx glimt i øjnene), som kun findes i HD. [x, y, w, h, farve] i logiske pixels
    if (f > 1 && sprite.hdOps) sprite.hdOps.forEach((o) => { ctx.fillStyle = col(o[4], sub); ctx.fillRect(pad + Math.round(o[0] * f), pad + Math.round(o[1] * f), Math.max(1, Math.round(o[2] * f)), Math.max(1, Math.round(o[3] * f))); });
    if (sprite.outline !== false) {
      const oc = col(sprite.outline || 'k', sub);
      outline(ctx, cv.width, cv.height, oc);
      if (f >= 3) outline(ctx, cv.width, cv.height, oc); // tykkere kontur, så den kan ses på afstand
    }
    cv._f = f; cv._w = w; cv._h = h;
    return cv;
  }
  const P = (GG.pixel = {});
  P.clearCache = () => { cache.clear(); urlCache.clear(); };
  P.has = (name) => !!def(name);
  P.color = col;

  /* Henter (og cacher) et lærred for en navngivet sprite eller et sprite-objekt. hd = opløsningsfaktor (1–3). */
  P.get = function (nameOrSprite, sub, key, hd) {
    const sprite = typeof nameOrSprite === 'string' ? def(nameOrSprite) : nameOrSprite;
    if (!sprite) return null;
    const f = hd && sprite.hd !== false ? hd : 1;
    const ck = (key || (typeof nameOrSprite === 'string' ? nameOrSprite : JSON.stringify(sprite.ops).slice(0, 200))) + '|' + (sub ? JSON.stringify(sub) : '') + '|' + f;
    if (!cache.has(ck)) cache.set(ck, build(sprite, sub, f));
    return cache.get(ck);
  };

  /* Tegner på et lærred (heltals-pixels, altid lav opløsning). opts: flip, sub, alpha, scale (heltal) */
  P.draw = function (ctx, name, x, y, opts) {
    opts = opts || {};
    const cv = P.get(name, opts.sub, opts.key);
    if (!cv) return null;
    const s = opts.scale || 1;
    ctx.save();
    if (opts.alpha != null) ctx.globalAlpha = opts.alpha;
    if (opts.flip) {
      ctx.translate(Math.round(x) + cv.width * s, Math.round(y));
      ctx.scale(-1, 1);
      ctx.drawImage(cv, 0, 0, cv.width * s, cv.height * s);
    } else ctx.drawImage(cv, Math.round(x), Math.round(y), cv.width * s, cv.height * s);
    ctx.restore();
    return cv;
  };

  /* HD-faktor ud fra visningsskala: store figurer får flere detaljer */
  P.hdFor = (scale) => (scale >= 6 ? 3 : scale >= 4 ? 2 : 1);

  /* Data-URL til <img> i DOM'en */
  P.url = function (name, sub, key, hd) {
    const ck = (key || (typeof name === 'string' ? name : JSON.stringify(name.ops).slice(0, 300))) + '|' + (sub ? JSON.stringify(sub) : '') + '|' + (hd || 1);
    if (urlCache.has(ck)) return urlCache.get(ck);
    const cv = P.get(name, sub, key, hd);
    const u = cv ? cv.toDataURL() : '';
    urlCache.set(ck, u);
    return u;
  };
  /* <img>-HTML i en given visningsstørrelse (px pr. logisk sprite-pixel) */
  P.img = function (name, scale, sub, cls, key) {
    const s = scale || 4;
    const hd = P.hdFor(s);
    const cv = P.get(name, sub, key, hd);
    if (!cv) return '';
    const f = cv._f || 1, px = s / f; // skærm-pixels pr. HD-pixel
    return `<img class="px ${cls || ''}" alt="" src="${P.url(name, sub, key, hd)}" width="${Math.round(cv.width * px)}" height="${Math.round(cv.height * px)}">`;
  };
})(window.GG);