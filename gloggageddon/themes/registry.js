/* Temaregister.
   Et tema er ÉN fil, der kalder GG.registerTheme({...}). Alt synligt kommer derfra:
   tekst, farver (CSS-variabler), SVG-motiver (papir, rulle-kanter, segl …), pixel-sprites,
   kort-miljøer, partikler, figurdele, fortællere og roasts.
   GG.lang (themes/sprog-da.js) indeholder kun temaneutral dansk standardtekst; et tema kan overskrive alt. */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  GG.THEMES = GG.THEMES || {};
  GG.lang = GG.lang || { text: {} };

  GG.registerTheme = function (theme) {
    GG.THEMES[theme.id] = theme;
  };

  GG.themeIds = () => Object.keys(GG.THEMES);

  /* Udvider et registreret tema (fx etape 2-indhold i egen fil):
     text og sprites flettes ind, rulebookNew erstatter pladsholder-kapitler (før «Finalen»),
     tutorialPatch retter trin efter titel, tutorialAdd indsætter et trin. Resten sættes direkte. */
  GG.extendTheme = function (id, ext) {
    const th = GG.THEMES[id];
    if (!th) return;
    const e = Object.assign({}, ext);
    if (e.text) { th.text = Object.assign({}, th.text || {}, e.text); delete e.text; }
    if (e.sprites) { Object.assign(th.visual.pixel.sprites, e.sprites); delete e.sprites; }
    if (e.rulebookNew) {
      const titles = e.rulebookNew.map((c) => c.title);
      const book = (th.rulebook || []).filter((c) => !(c.placeholder && titles.includes(c.title)));
      const fin = book.findIndex((c) => c.placeholder);
      book.splice(fin < 0 ? book.length : fin, 0, ...e.rulebookNew);
      th.rulebook = book;
      delete e.rulebookNew;
    }
    /* rulebookPatch: { 'Kapiteltitel': { html } } retter et eksisterende kapitel (fx efter etape 3) */
    if (e.rulebookPatch) {
      (th.rulebook || []).forEach((c, i) => { const p = e.rulebookPatch[c.title]; if (p) th.rulebook[i] = Object.assign({}, c, p); });
      delete e.rulebookPatch;
    }
    if (e.tutorialPatch) {
      (th.tutorial || []).forEach((st, i) => { const p = e.tutorialPatch[st.title]; if (p) th.tutorial[i] = Object.assign({}, st, p); });
      delete e.tutorialPatch;
    }
    if (e.tutorialAdd) {
      const i = (th.tutorial || []).findIndex((st) => st.title === e.tutorialAdd.after);
      th.tutorial.splice(i < 0 ? th.tutorial.length - 1 : i + 1, 0, e.tutorialAdd.step);
      delete e.tutorialAdd;
    }
    Object.assign(th, e);
  };

  /* Slår data op: først temaet, så sprogfilen. */
  GG.data = function (key) {
    const th = GG.theme || {};
    if (th[key] !== undefined) return th[key];
    return GG.lang[key];
  };
  /* Lister fra både temaet og det fælles sprog (fx funFacts, rygUdsagn). */
  GG.dataAll = function (key) {
    const th = GG.theme || {};
    return [].concat(th[key] || [], GG.lang[key] || []);
  };

  /* Objekter fra sproget, hvor temaet kan overskrive enkelte nøgler (fx challengeInfo.grinch). */
  GG.dataMerge = function (key) {
    const th = GG.theme || {};
    return Object.assign({}, GG.lang[key] || {}, th[key] || {});
  };

  function rawText(key) {
    const th = GG.theme || {};
    if (th.text && th.text[key] !== undefined) return th.text[key];
    if (GG.lang.text && GG.lang.text[key] !== undefined) return GG.lang.text[key];
    return undefined;
  }
  GG.hasText = (key) => rawText(key) !== undefined;

  /* GG.t('nøgle', {vars}) → HTML-sikker streng. Lister giver et tilfældigt element. */
  GG.t = function (key, vars, opts) {
    let v = rawText(key);
    if (v === undefined) {
      console.warn('[GG] mangler tekst:', key);
      return key;
    }
    if (Array.isArray(v)) v = v[Math.floor(Math.random() * v.length)];
    const all = Object.assign({}, GG.baseVars ? GG.baseVars() : {}, vars || {});
    return GG.util.fill(v, all, opts && opts.raw);
  };
  /* Ren tekst (til title, prompt osv.) */
  GG.tt = function (key, vars) {
    const d = document.createElement('div');
    d.innerHTML = GG.t(key, vars);
    return d.textContent;
  };

  /* Basisvariabler der altid kan flettes ind, fx {nisse}. Spillet overskriver denne. */
  GG.baseVars = function () {
    const name = (GG.state && GG.state.settings && GG.state.settings.nisse) || 'Ludvig';
    const bossTpl = (GG.theme && GG.theme.meta && GG.theme.meta.boss) || '{nisse}';
    return { nisse: name, boss: GG.util.fill(bossTpl, { nisse: name }) };
  };

  function svgUrl(svg) {
    return 'url("data:image/svg+xml,' + encodeURIComponent(svg.trim()) + '")';
  }

  GG.applyTheme = function (id) {
    const th = GG.THEMES[id] || GG.THEMES[Object.keys(GG.THEMES)[0]];
    GG.theme = th;
    const root = document.documentElement;
    const vis = th.visual || {};
    Object.entries(vis.css || {}).forEach(([k, v]) => root.style.setProperty(k, v));
    Object.entries(vis.svg || {}).forEach(([k, v]) => root.style.setProperty('--svg-' + k, svgUrl(v)));
    root.dataset.theme = th.id;
    if (GG.pixel && GG.pixel.clearCache) GG.pixel.clearCache();
    document.title = GG.tt('docTitle');
    if (GG.onThemeChange) GG.onThemeChange(th);
    return th;
  };

  /* Læser tema fra ?tema=… eller localStorage */
  GG.pickThemeFromUrl = function () {
    const p = new URLSearchParams(location.search).get('tema');
    let saved = null;
    try { saved = localStorage.getItem('gg-tema'); } catch (e) {}
    const id = (p && GG.THEMES[p] && p) || (saved && GG.THEMES[saved] && saved) || 'jul';
    return id;
  };
  GG.saveThemeChoice = function (id) {
    try { localStorage.setItem('gg-tema', id); } catch (e) {}
  };
})(window.GG);
