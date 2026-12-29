/* Lyn-spørgsmål: en fortæller popper tilfældigt op på brættet (efter en tur) og stiller ét hurtigt spørgsmål
   til en navngiven deltager – paratviden eller noget om en af de andre gæster.
   Først et vindue, der siger, HVEM der skal svare. Uret og spørgsmålet kommer først, når spillederen trykker GO.
   Derefter 10 sekunder. Rigtigt = +1 smil til deltagerens hold. */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const U = GG.util;
  const lyn = (GG.lyn = { forced: false, chance: 0.3, personal: 0.4 });
  const SEK = 10;

  function question(p) {
    const mine = Math.random() < lyn.personal ? GG.quiz.personQuestions((x) => x !== p) : [];
    let q = mine[0];
    if (!q) {
      const all = GG.duel.categories().reduce((a, k) => a.concat(k.q), []);
      const left = all.filter((x) => !GG.state.usedQuiz.includes(x.q));
      q = U.pick(left.length ? left : all);
    }
    GG.quiz.mark(q);
    return q;
  }

  lyn.maybe = async function (team) {
    const s = GG.state;
    const go = lyn.forced || (s.round > 0 && Math.random() < lyn.chance);
    lyn.forced = false;
    if (!go || !s.players.length) return;
    // helst en spiller, der ikke lige har haft tur
    const others = s.players.filter((p) => !team || !team.players.includes(p.id));
    const p = U.pick(others.length ? others : s.players);
    const pt = s.teams.find((t) => t.players.includes(p.id));
    if (!pt) return;
    await lyn.ask(p, pt);
  };

  lyn.ask = async function (p, pt) {
    const n = U.pick(GG.data('narrators') || [{}]);
    const v = { fortaeller: n.name || '', navn: p.name, hold: pt.name };
    // 1) Hvem skal svare? Uret står stille, til spillederen trykker GO.
    GG.sfx('lyn');
    GG.scroll.open(`<div class="lyn-title">${GG.t('lynTitel')}</div>
      <div class="lyn-ready"><div>${p.look ? GG.sprites.figureImg(p.look, 11) : ''}</div>
        <div><div class="sub">${GG.t('lynTilKort', v)}</div><div class="lyn-navn">${U.esc(p.name)}</div>
        <div class="lyn-hold"><span class="swatch" style="background:${pt.color}"></span>${U.esc(pt.name)}</div></div></div>
      <div class="fact-card prep">${GG.t('lynKlar', v)}</div>
      <div class="row-btns"><button class="btn gold go" data-choice="go" data-space>${GG.t('lynGo')} <span class="key">␣</span></button></div>`, { size: 'wide' });
    await GG.waitChoice();
    // 2) 3-2-1
    GG.scroll.set(`<div class="lyn-title">${GG.t('lynTitel')}</div><div class="lyn-navn center">${U.esc(p.name)}</div><div class="timer big">3</div>`);
    await GG.clock.countdown(3, GG.scroll.content().querySelector('.timer')).done;
    // 3) spørgsmålet
    const q = question(p);
    const qp = GG.quiz.prep(q);
    GG.scroll.set(`<div class="lyn-title">${GG.t('lynTitel')}</div>
      <div class="sub">${GG.t(qp.opts ? 'lynRegelMC' : 'lynRegel', v)}</div>
      <div class="fact-card">${U.esc(q.q)}</div>${GG.quiz.html(qp, true)}
      <div class="timer">${SEK}</div>
      <div class="row-btns">${qp.opts ? '' : `<button class="btn gold" data-choice="vis" data-space>${GG.t('visSvar')} <span class="key">␣</span></button>`}</div>`);
    const c = GG.scroll.content();
    const r = await GG.raceChoice(GG.clock.countdown(SEK, c.querySelector('.timer')));
    let ok;
    if (qp.opts) {
      const chosen = GG.quiz.chosen(r);
      ok = chosen === qp.right;
      GG.quiz.reveal(c, qp, chosen);
      c.querySelector('.timer').outerHTML = `<div class="answer">${GG.t('svaret', { v: GG.quiz.LETTERS[qp.right] + ': ' + q.a })}</div>`;
    } else {
      c.querySelector('.timer').outerHTML = `<div class="answer">${GG.t('svaret', { v: q.a })}</div>`;
      c.querySelector('.row-btns').innerHTML = `<button class="btn good" data-choice="ja" data-space>${GG.t('lynRigtigt')} <span class="key">␣</span></button><button class="btn bad" data-choice="nej">${GG.t('lynForkert')}</button>`;
      ok = (await GG.waitChoice()) === 'ja';
    }
    if (ok) { GG.addScore(pt, 1); GG.sfx('klaret'); GG.fx.burst(240, 120, GG.data('burstColors'), 50); } else GG.sfx('ikkeKlaret');
    c.querySelector('.row-btns').outerHTML = `<div class="result-big ${ok ? 'good' : 'bad'} small">${ok ? GG.t('lynGodt', v) : GG.t('lynDaarligt')}</div>
      <div class="row-btns"><button class="btn" data-choice="ok" data-space>${GG.t('videre')} <span class="key">␣</span></button></div>`;
    GG.hud.update();
    await GG.waitChoice();
    await GG.scroll.close();
  };
})(window.GG);
