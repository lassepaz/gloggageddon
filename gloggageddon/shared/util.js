/* GLØGGAGEDDON – fælles hjælpefunktioner.
   Alt hænger på ét globalt navnerum: window.GG */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const U = (GG.util = {});

  /* Seedet tilfældighed (mulberry32) – bruges til kort, så et kort kan genskabes fra sit seed. */
  U.rng = function (seed) {
    let s = (seed >>> 0) || 1;
    return function () {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  U.newSeed = () => (Math.random() * 4294967295) >>> 0;
  U.int = (a, b, r = Math.random) => a + Math.floor(r() * (b - a + 1));
  U.pick = (arr, r = Math.random) => arr[Math.floor(r() * arr.length)];
  U.chance = (p, r = Math.random) => r() < p;
  U.shuffle = function (arr, r = Math.random) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  U.weighted = function (items, r = Math.random) {
    const total = items.reduce((s, it) => s + (it.weight || 1), 0);
    let x = r() * total;
    for (const it of items) {
      x -= it.weight || 1;
      if (x <= 0) return it;
    }
    return items[items.length - 1];
  };
  U.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  U.uid = (p = 'id') => p + '_' + Math.random().toString(36).slice(2, 9);

  U.esc = (s) =>
    String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* Fletter {nøgle} ind. Værdier escapes (spillerdata er ikke betroet), skabelonen er betroet temaindhold. */
  /* {navn}s = dansk ejefald: "Bos", men "Lars'" og "Slim & Sødt I/S'" */
  U.fill = (tpl, vars, raw) =>
    String(tpl).replace(/\{(\w+)\}(s(?![\wæøåÆØÅ]))?/g, (m, k, gen) => {
      if (!vars || vars[k] == null) return m;
      const v = String(vars[k]);
      const suffix = gen ? (/[sxzSXZ]$/.test(v.trim()) ? '\'' : 's') : '';
      return (raw ? v : U.esc(v)) + suffix;
    });
  U.placeholders = (tpl) => (String(tpl).match(/\{(\w+)\}/g) || []).map((m) => m.slice(1, -1));

  U.$ = (sel, root = document) => root.querySelector(sel);
  U.$$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  U.sleep = (ms) => new Promise((res) => setTimeout(res, ms));
  U.clone = (o) => JSON.parse(JSON.stringify(o));
})(window.GG);
