/* Roasts og fun facts.
   Vinduerne viser højst én kort "replik": enten en roast af en deltager (bygget på deres egne svar,
   stemmer eller anonyme historier) eller en sand fun fact. Fortællerne bor nu på brættet (lyn.js).
   Hver fakta bruges højst én gang i hele spillet (state.usedFacts). */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const U = GG.util;
  const ROAST_FIELDS = ['vane', 'job', 'apoMed', 'apoDoed', 'linje', 'sigertit'];
  const VOTE_FIELDS = ['hvemSent', 'hvemOverlever', 'hvemHemmelig', 'hvemTelefon'];

  const roast = (GG.roast = {});

  function used(id) { return GG.state.usedFacts.includes(id); }
  function markUsed(id) { if (!used(id)) GG.state.usedFacts.push(id); }

  function playerVars(p) {
    const v = { navn: p.name }, ids = {};
    ROAST_FIELDS.forEach((f) => {
      const val = f === 'linje' ? p.line : p.facts && p.facts[f];
      const id = p.id + ':' + f;
      if (val && String(val).trim() && !used(id)) { v[f] = String(val).trim().replace(/\s*\.+$/, ''); ids[f] = id; } // skabelonerne sætter selv punktum
    });
    return { v, ids };
  }

  /* Nyligt brugte skabeloner prøves sidst, så replikker ikke gentages tæt efter hinanden. */
  const recent = [];
  function remember(text) { recent.push(text); if (recent.length > 40) recent.shift(); }

  /* Vælger og fletter en skabelon, der kan udfyldes. Returnerer {html, player} eller null. */
  roast.pick = function (templates, team, extra) {
    if (!templates || !templates.length) return null;
    const players = team ? U.shuffle(GG.teamPlayers(team)) : [null];
    const base = Object.assign({ hold: team ? team.name : '' }, GG.baseVars(), extra || {});
    const ordered = U.shuffle(templates).sort((a, b) => recent.lastIndexOf(a) - recent.lastIndexOf(b));
    for (const tpl of ordered) {
      const need = U.placeholders(tpl);
      for (const p of players) {
        const pv = p ? playerVars(p) : { v: {}, ids: {} };
        const vars = Object.assign({}, base, pv.v);
        if (need.every((k) => vars[k] != null && vars[k] !== '')) {
          need.forEach((k) => pv.ids[k] && markUsed(pv.ids[k]));
          remember(tpl);
          return { html: U.fill(tpl, vars), player: p };
        }
      }
    }
    return null;
  };

  /* ---------- Roasts af deltagerne ---------- */
  roast.playerRoast = function (team) {
    const r = Math.random();
    let res = null;
    if (r < 0.3) res = roast.voteRoast(team);
    if (!res && r < 0.55) res = roast.storyRoast(team);
    if (!res) res = roast.pick(GG.dataAll('deltagerRoasts'), team);
    if (!res) res = roast.voteRoast(team) || roast.storyRoast(team);
    if (res && res.player && GG.stats) GG.stats.roast(res.player.id);
    return res ? { kind: 'roast', html: res.html } : null;
  };

  /* ---------- Fun facts (sande) ---------- */
  roast.funFact = function () {
    const all = GG.dataAll('funFacts');
    if (!all.length) return null;
    let pool = all.filter((f) => !used('ff:' + f));
    if (!pool.length) { GG.state.usedFacts = GG.state.usedFacts.filter((id) => !id.startsWith('ff:')); pool = all; }
    const f = U.pick(pool);
    markUsed('ff:' + f);
    return { kind: 'fact', html: f };
  };

  /* Én replik: roast (helst) eller fun fact */
  roast.quip = function (team, roastChance) {
    const want = Math.random() < (roastChance == null ? 0.5 : roastChance);
    return (want && team && roast.playerRoast(team)) || roast.funFact();
  };
  roast.turnStart = function (team) {
    // en gang imellem tager en af figurerne ordet med en personlig replik
    if (Math.random() < 0.3) {
      const f = roast.figure(Math.random() < 0.4 ? 'linje' : 'fakta', team);
      if (f) return { kind: 'figur', html: f.html, fig: f };
    }
    return roast.quip(team, 0.65);
  };

  /* ---------- Figurernes replikker ----------
     Temaet har figurReplikker: { fortæller-id: [{ k: 'fejl'|'ulempe'|'frys'|'kraft'|'fakta'|'linje'|'alt', t: 'tekst' }] }.
     Replikkerne fletter fakta, spillederens linje og spil-hændelser ind ({fejl}, {vare}, {maal}, {kraft} …).
     Hver replik bruges højst én gang pr. spil (state.figLines). */
  const FIG_FIELDS = ['vane', 'job', 'apoMed', 'apoDoed', 'linje', 'sigertit', 'dumkoeb', 'daarlig', 'god', 'ret', 'film'];
  const FALLBACK = { fejl: ['alt'], ulempe: ['alt'], frys: ['alt'], kraft: ['alt'], fakta: ['linje', 'alt'], linje: ['fakta', 'alt'], alt: ['fakta'] };
  function figVars(p) {
    const v = { navn: p.name }, ids = {};
    FIG_FIELDS.forEach((f) => {
      const val = f === 'linje' ? p.line : p.facts && p.facts[f];
      const id = p.id + ':' + f;
      if (val && String(val).trim() && !used(id)) { v[f] = String(val).trim().replace(/\s*\.+$/, ''); ids[f] = id; }
    });
    return { v, ids };
  }
  roast.figure = function (kind, team, extra) {
    const all = GG.data('figurReplikker') || {};
    const narr = (GG.data('narrators') || []).filter((n) => all[n.id] && all[n.id].length);
    if (!narr.length) return null;
    const s = GG.state;
    s.figLines = s.figLines || [];
    const players = team ? U.shuffle(GG.teamPlayers(team)) : [null];
    const base = Object.assign({ hold: team ? team.name : '' }, GG.baseVars(), extra || {});
    const kinds = [kind].concat(FALLBACK[kind] || []);
    for (const k of kinds) {
      for (const n of U.shuffle(narr)) {
        const lines = all[n.id].map((l, i) => ({ l, key: n.id + ':' + i })).filter((x) => x.l.k === k && !s.figLines.includes(x.key));
        for (const x of U.shuffle(lines)) {
          const need = U.placeholders(x.l.t);
          for (const p of players) {
            const pv = p ? figVars(p) : { v: {}, ids: {} };
            const vars = Object.assign({}, base, pv.v, extra || {}); // hændelsens egne værdier (fx navn på superhelten) vinder
            if (need.every((q) => vars[q] != null && vars[q] !== '')) {
              need.forEach((q) => pv.ids[q] && markUsed(pv.ids[q]));
              s.figLines.push(x.key);
              if (p && need.some((q) => pv.ids[q]) && GG.stats) GG.stats.roast(p.id);
              return { html: U.fill(x.l.t, vars), narrator: n, player: p };
            }
          }
        }
      }
    }
    return null;
  };
  roast.figureHtml = function (f) {
    if (!f) return '';
    const n = f.narrator || {};
    return `<div class="figquip">${n.sprite ? `<span class="fq-pic">${GG.pixel.img(n.sprite, 4)}</span>` : ''}<span class="fq-txt"><b>${U.esc(n.name || '')}:</b> ${f.html}</span></div>`;
  };

  /* Hændelsestekst fra temaet (kedsomhed, slut). Ingen fortæller. */
  roast.event = function (cat, team, extra) {
    const r = roast.pick((GG.data('roasts') || {})[cat], team, extra);
    return r ? { kind: 'event', html: r.html } : null;
  };

  /* "Hvem i selskabet…"-stemmer (spm. 12) */
  roast.votes = function () {
    const tally = {};
    const players = GG.state.players;
    const norm = (s) => String(s || '').trim().toLowerCase();
    players.forEach((voter) => VOTE_FIELDS.forEach((f) => {
      const v = norm(voter.facts && voter.facts[f]);
      if (!v) return;
      const target = players.find((p) => norm(p.name) === v || norm(p.name).split(' ')[0] === v.split(' ')[0]);
      if (!target) return;
      tally[f] = tally[f] || {};
      tally[f][target.id] = (tally[f][target.id] || 0) + 1;
    }));
    return tally;
  };
  roast.voteRoast = function (team) {
    const tally = roast.votes();
    const opts = [];
    Object.entries(tally).forEach(([f, m]) => Object.entries(m).forEach(([pid, cnt]) => {
      if (team.players.includes(pid) && !used('vote:' + f + ':' + pid)) opts.push({ f, pid, cnt });
    }));
    if (!opts.length) return null;
    const o = U.pick(opts);
    markUsed('vote:' + o.f + ':' + o.pid);
    const p = GG.player(o.pid);
    const udsagn = GG.data('udsagn')[o.f];
    const res = roast.pick(GG.data('stemmeRoasts'), null, { navn: p.name, stemmer: o.cnt === 1 ? '1 stemme' : o.cnt + ' stemmer', udsagn, hold: team.name });
    if (res) res.player = p;
    return res;
  };
  /* Historier om andre (spm. 13) – fortælles anonymt når "offeret" er på holdet */
  roast.storyRoast = function (team) {
    const norm = (s) => String(s || '').trim().toLowerCase();
    const cands = [];
    GG.state.players.forEach((author) => {
      const om = norm(author.facts && author.facts.historieNavn), h = author.facts && author.facts.historie;
      if (!om || !h || used(author.id + ':historie')) return;
      const subject = GG.teamPlayers(team).find((p) => norm(p.name) === om || norm(p.name).split(' ')[0] === om.split(' ')[0]);
      if (subject && subject.id !== author.id) cands.push({ author, subject, h });
    });
    if (!cands.length) return null;
    const c = U.pick(cands);
    markUsed(c.author.id + ':historie');
    const res = roast.pick(GG.data('historieRoasts'), null, { navn: c.subject.name, historie: c.h, hold: team.name });
    if (res) res.player = c.subject;
    return res;
  };

  /* HTML for en replik – diskret, uden fortællerportræt */
  roast.html = function (r) {
    if (!r) return '';
    if (r.kind === 'figur' && r.fig) return roast.figureHtml(r.fig);
    const tag = r.kind === 'fact' ? `💡 ${GG.t('funFact')}` : r.kind === 'roast' ? `🔥 ${GG.t('roastMaerke')}` : '';
    return `<div class="quip ${r.kind || ''}">${tag ? `<span class="tag">${tag}</span>` : ''}<span class="txt">${r.html}</span></div>`;
  };
  /* Bagudkompatibel: block(team) eller block('kategori', team) → én replik */
  roast.block = function (a, b) {
    const team = typeof a === 'string' ? b : a;
    return roast.html(roast.quip(team));
  };

  /* Løbende gags */
  roast.noteFail = function (team) {
    const names = GG.teamPlayers(team).map((p) => p.name);
    const g = GG.state.gags;
    names.forEach((n) => { if (!g.liste.includes(n)) g.liste.push(n); });
  };
  roast.boredom = function (delta) {
    const g = GG.state.gags;
    g.kedsomhed = U.clamp(g.kedsomhed + delta, 0, 100);
    if (GG.hud) GG.hud.update();
    if (g.kedsomhed >= 90 && GG.game && GG.game.tantrum) GG.game.tantrum();
  };
})(window.GG);
