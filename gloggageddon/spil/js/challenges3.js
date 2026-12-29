/* Gæt på hinanden: fire udfordringer, hvor gæsternes egne svar (eller gæsterne selv) er det, der skal gættes.
     svar   – Hvad svarede …?     personens eget svar blandt tre andre
     par    – Hvem sagde hvad?    par svarene med de rigtige personer
     peger  – Rummet peger        hvem peger de andre på? (kræver ingen koder)
     over   – Over eller under    er personens tal højere eller lavere end det viste?
   Hvert rigtigt gæt = 1 smil. Fakta bruges kun én gang pr. spil (state.usedFacts, samme id'er som i "Hvem af os?"). */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const U = GG.util;
  const ch = GG.challenges;
  const { header, timed, used, mark, val, others } = ch.util;
  const S = () => GG.state;
  const next = () => `<div class="row-btns"><button class="btn" data-choice="ok" data-space>${GG.t('videre')} <span class="key">␣</span></button></div>`;
  const nameBtns = (ps, pre) => `<div class="row-btns names-row">${ps.map((p) => `<button class="btn" data-choice="${pre}:${p.id}">${U.esc(p.name)}</button>`).join('')}</div>`;
  const figure = (p) => (p.look ? GG.sprites.figureImg(p.look, 8) : '');
  function feedback(ok) {
    GG.sfx(ok ? 'klaret' : 'ikkeKlaret');
    if (ok) GG.fx.burst(240, 120, GG.data('burstColors'), 30);
  }
  const result = (type, hits, of) => ({ ok: hits >= of / 2, type, points: hits, of, label: GG.t('gaetResultat', { n: hits, m: of }) });

  /* ---------- Hvad svarede …? ---------- */
  const SVAR_N = 3;
  const svarQs = (team) => GG.quiz.pickPersonQuestions((p) => !team.players.includes(p.id), SVAR_N);
  ch.svar = {
    feasible: (team) => svarQs(team).length === SVAR_N,
    async run(team) {
      const qs = svarQs(team);
      let hits = 0;
      for (let i = 0; i < qs.length; i++) {
        const q = qs[i];
        GG.quiz.mark(q);
        const p = GG.quiz.prep(q);
        const c = GG.scroll[i ? 'set' : 'open'](`${header('svar', team)}<div class="sub">${GG.t('gaetNr', { i: i + 1, n: qs.length, r: hits })}</div>
          <div class="with-figure"><div>${figure(q.p)}</div><div class="fact-card">${GG.quiz.personLine(q.p, q.felt)}</div></div>
          ${GG.quiz.html(p, true)}<div class="timer">30</div>`, { size: 'wide' });
        const chosen = GG.quiz.chosen(await timed(30));
        const ok = chosen === p.right;
        if (ok) hits++;
        feedback(ok);
        GG.quiz.reveal(c, p, chosen);
        c.querySelector('.timer').outerHTML = `<div class="answer">${GG.t(ok ? 'gaetRigtigt' : 'gaetForkert')}</div>${next()}`;
        await GG.waitChoice();
      }
      return result('svar', hits, qs.length);
    },
  };

  /* ---------- Hvem sagde hvad? ---------- */
  function parSet(team) {
    const norm = (v) => v.toLowerCase().replace(/[^a-z0-9æøå]/g, '');
    for (const f of U.shuffle(GG.quiz.PERSON_FIELDS)) {
      const seen = [];
      const list = U.shuffle(others(team)).filter((p) => {
        const v = val(p, f);
        if (!v || used(p.id + ':' + f) || seen.includes(norm(v))) return false;
        seen.push(norm(v));
        return true;
      }).slice(0, 4);
      if (list.length >= 3) return { f, list };
    }
    return null;
  }
  ch.par = {
    feasible: (team) => !!parSet(team),
    async run(team) {
      const { f, list } = parSet(team);
      list.forEach((p) => mark(p.id + ':' + f));
      const rows = U.shuffle(list);
      const pool = U.shuffle(list);
      let picks = [];
      const top = `${header('par', team)}<div class="answer">${GG.t('par_' + f)}</div>`;
      const listHtml = (now, reveal) => `<div class="par-list">${rows.map((p, i) => `<div class="par ${reveal ? (picks[i] === p ? 'right' : 'wrong') : i === now ? 'now' : ''}"><b>${GG.quiz.LETTERS[i]}</b><span>${U.esc(val(p, f))}</span>
        <span class="nv">${reveal ? U.esc(p.name) : picks[i] ? U.esc(picks[i].name) : ''}</span></div>`).join('')}</div>`;
      GG.scroll.open(`${top}${listHtml(-1)}<div class="suspects">${pool.map((p) => `<span>${U.esc(p.name)}</span>`).join('')}</div>
        <div class="timer">75</div><div class="row-btns"><button class="btn gold" data-choice="klar" data-space>${GG.t('parKlar')} <span class="key">␣</span></button></div>`, { size: 'wide' });
      await timed(75);
      // Holdet siger navnene, spillederen klikker – ét svar ad gangen
      for (;;) {
        const i = picks.length;
        const left = pool.filter((p) => !picks.includes(p));
        const again = i ? `<div class="row-btns"><button class="btn ghost" data-choice="forfra">${GG.t('parForfra')}</button></div>` : '';
        if (i < rows.length) GG.scroll.set(`${top}${listHtml(i)}<div class="sub">${GG.t('parHvem', { v: GG.quiz.LETTERS[i] })}</div>${nameBtns(left, 'p')}${again}`);
        else GG.scroll.set(`${top}${listHtml(-1)}<div class="row-btns"><button class="btn gold" data-choice="vis" data-space>${GG.t('afsloer')} <span class="key">␣</span></button><button class="btn ghost" data-choice="forfra">${GG.t('parForfra')}</button></div>`);
        const c = await GG.waitChoice();
        if (c === 'forfra') { picks = []; continue; }
        if (c === 'vis') break;
        const p = left.find((x) => 'p:' + x.id === c);
        if (p) picks.push(p);
      }
      const hits = rows.filter((p, i) => picks[i] === p).length;
      GG.scroll.set(`${top}${listHtml(-1, true)}<div class="answer">${GG.t('gaetResultat', { n: hits, m: rows.length })}</div>${next()}`);
      GG.sfx('afsloer');
      feedback(hits >= rows.length / 2);
      await GG.waitChoice();
      return result('par', hits, rows.length);
    },
  };

  /* ---------- Rummet peger ---------- */
  const PEG_N = 3;
  ch.peger = {
    feasible: (team) => others(team).length >= 2 && S().players.length >= 4 && GG.dataAll('pegerUdsagn').length >= PEG_N,
    async run(team) {
      const all = GG.dataAll('pegerUdsagn');
      let pool = all.filter((x) => !used('peg:' + x));
      if (pool.length < PEG_N) pool = all.slice();
      const qs = U.shuffle(pool).slice(0, PEG_N);
      qs.forEach((x) => mark('peg:' + x));
      const everyone = S().players;
      const by = (c) => everyone.find((p) => c === 'p:' + p.id);
      let hits = 0;
      for (let i = 0; i < qs.length; i++) {
        const top = `${header('peger', team)}<div class="sub">${GG.t('gaetNr', { i: i + 1, n: qs.length, r: hits })}</div><div class="fact-card">${U.esc(qs[i])}</div>`;
        GG.scroll[i ? 'set' : 'open'](`${top}<div class="answer">${GG.t('pegerGaet', { hold: team.name })}</div>${nameBtns(everyone, 'p')}`, { size: 'wide' });
        const guess = by(await GG.waitChoice());
        GG.scroll.set(`${top}<div class="answer">${GG.t('pegerKlar', { navn: guess.name })}</div><div class="timer">3</div>`);
        await GG.clock.countdown(3, GG.scroll.content().querySelector('.timer')).done;
        GG.sfx('frys');
        GG.scroll.set(`${top}<div class="result-big good">${GG.t('pegerPeg')}</div><div class="sub">${GG.t('pegerFlest', { navn: guess.name })}</div>${nameBtns(everyone, 'p')}`);
        const most = by(await GG.waitChoice());
        const ok = most === guess;
        if (ok) hits++;
        feedback(ok);
        GG.scroll.set(`${top}<div class="with-figure"><div>${figure(most)}</div><div class="fact-card">${GG.t('pegerBlev', { navn: most.name })}</div></div>
          <div class="answer">${GG.t(ok ? 'gaetRigtigt' : 'gaetForkert')}</div>${next()}`);
        await GG.waitChoice();
      }
      return result('peger', hits, qs.length);
    },
  };

  /* ---------- Over eller under ---------- */
  const OVER_N = 3;
  const num = (v) => (/^\s*-?\d+([.,]\d+)?\s*$/.test(String(v || '')) ? parseFloat(String(v).replace(',', '.')) : null);
  const overPool = (team) => others(team).filter((p) => num(val(p, 'tal')) != null && val(p, 'talom') && !used(p.id + ':tal'));
  /* Et tal, der ligger tydeligt over eller under det rigtige (årstal flyttes få år, små tal nogle få stykker) */
  ch.fakeNumber = function (n) {
    const up = n <= 1 || Math.random() < 0.5;
    let d;
    if (Number.isInteger(n) && n >= 1900 && n <= 2100) d = U.int(3, 15);
    else if (n < 10) d = Math.min(U.int(1, 4), up ? 9 : Math.max(1, Math.ceil(n) - 1));
    else d = Math.max(2, Math.round(n * (up ? 0.3 + Math.random() * 0.7 : 0.25 + Math.random() * 0.4)));
    return up ? n + d : n - d;
  };
  ch.over = {
    feasible: (team) => overPool(team).length >= 2,
    async run(team) {
      const ps = U.shuffle(overPool(team)).slice(0, OVER_N);
      let hits = 0;
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        mark(p.id + ':tal');
        const real = num(val(p, 'tal')), shown = Math.round(ch.fakeNumber(real) * 10) / 10;
        const dk = (n) => String(n).replace('.', ',');
        const top = `${header('over', team)}<div class="sub">${GG.t('gaetNr', { i: i + 1, n: ps.length, r: hits })}</div>
          <div class="with-figure"><div>${figure(p)}</div><div class="fact-card"><b>${U.esc(p.name)}</b><br>${U.esc(val(p, 'talom'))}</div></div>`;
        GG.scroll[i ? 'set' : 'open'](`${top}<div class="answer">${GG.t('overSpm', { v: dk(shown) })}</div><div class="timer">20</div>
          <div class="row-btns"><button class="btn gold" data-choice="over">⬆ ${GG.t('overOver')}</button><button class="btn alt" data-choice="under">⬇ ${GG.t('overUnder')}</button></div>`, { size: 'wide' });
        const r = await timed(20);
        const ok = r === (real > shown ? 'over' : 'under');
        if (ok) hits++;
        feedback(ok);
        GG.scroll.set(`${top}<div class="result-big ${ok ? 'good' : 'bad'} small">${GG.t('overVar', { v: dk(real) })}</div><div class="answer">${GG.t(ok ? 'gaetRigtigt' : 'gaetForkert')}</div>${next()}`);
        await GG.waitChoice();
      }
      return result('over', hits, ps.length);
    },
  };

  ch.TYPES.push('svar', 'par', 'peger', 'over');
  ch.PERSONAL.push('svar', 'par', 'peger', 'over');
})(window.GG);
