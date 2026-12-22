/* Videns-duel: holdet på tur udfordrer et andet hold og vælger en kategori. 3 paratvidens-spørgsmål,
   begge hold skriver svaret på papir. Taberen betaler DOBBELT indsats til vinderen. Uafgjort: begge mister 1. */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const U = GG.util;
  const duel = (GG.duel = {});
  const SEK = 30;

  duel.perAct = () => (GG.state.acts === 1 ? 2 : 1);
  duel.canDuel = (team) => team && team.duelsLeft > 0 && GG.state.teams.length >= 2;

  function figs(team, scale) {
    return GG.teamPlayers(team).map((p) => GG.sprites.figureImg(p.look, scale || 6, 'bob')).join('');
  }

  /* Alle kategorier: temaets højtidskategori først, så de fælles. */
  duel.categories = function () {
    const own = GG.data('quizKategori');
    return (own ? [own] : []).concat(GG.lang.quizKategorier || []);
  };
  /* Trækker n ubrugte spørgsmål fra kategorien (starter forfra, hvis den er tømt). */
  duel.draw = function (cat, n) {
    let pool = cat.q.filter((q) => !GG.state.usedQuiz.includes(q.q));
    if (pool.length < n) pool = cat.q.slice();
    const qs = U.shuffle(pool).slice(0, n);
    qs.forEach((q) => GG.state.usedQuiz.push(q.q));
    return qs;
  };
  duel.run = async function (challenger) {
    const s = GG.state;
    const opps = s.teams.filter((t) => t !== challenger);
    GG.sfx('duel');
    // 1) vælg modstander
    GG.scroll.open(`<h2>${GG.t('duelTitel')}</h2><div class="sub">${GG.t('duelVaelg', { hold: challenger.name })}</div>
      <div class="row-btns">${opps.map((t) => `<button class="btn" data-choice="${t.id}">${U.esc(t.name)} <span class="small">(${t.score})</span></button>`).join('')}</div>
      <div class="row-btns"><button class="btn ghost" data-choice="fortryd">${GG.t('fortryd')} <span class="key">Esc</span></button></div>`, { size: 'wide' });
    const oid = await GG.waitChoice();
    if (oid === 'fortryd') { await GG.scroll.close(); return false; }
    const opp = s.teams.find((t) => t.id === oid);
    // 2) indsats
    GG.scroll.set(`<h2>${GG.t('duelTitel')}</h2><div class="sub">${GG.t('duelIndsats')}</div>
      <div class="stake">${[1, 2, 3].map((n) => `<button class="btn ${n === 3 ? 'bad' : n === 2 ? 'gold' : 'alt'}" data-choice="${n}">${GG.t('duelInds', { n, n2: n * 2 })}</button>`).join('')}</div>
      <p class="center dim">${GG.t('duelAccept', { hold: opp.name })}</p>`);
    const stake = +(await GG.waitChoice());
    // 3) kategori
    const cats = duel.categories();
    GG.scroll.set(`<h2>${GG.t('duelTitel')}</h2><div class="sub">${GG.t('duelKategori', { hold: challenger.name, modstander: opp.name })}</div>
      <div class="row-btns cats">${cats.map((k, i) => `<button class="btn ${i % 3 === 1 ? 'alt' : i % 3 === 2 ? 'gold' : ''}" data-choice="${k.id}">${U.esc(k.navn)}</button>`).join('')}</div>
      <div class="gear">${GG.t('udstyr_papir')}</div>`);
    const kid = await GG.waitChoice();
    const cat = cats.find((k) => k.id === kid) || cats[0];
    challenger.duelsLeft--;
    // 3) dramatisk DUEL-skærm
    await GG.scroll.close();
    if (GG.fx) GG.fx.forceFlyer();
    await GG.banner(GG.t('duelBanner'), `${U.esc(challenger.name)} ${GG.t('mod')} ${U.esc(opp.name)}`, 2400);
    const qs = duel.draw(cat, 3);
    let sa = 0, sb = 0;
    const head = () => `<div class="duel-head"><div class="side">${figs(challenger, 5)}<h3>${U.esc(challenger.name)}</h3><div class="duel-score">${sa}</div></div>
      <div class="vs">VS</div><div class="side">${figs(opp, 5)}<h3>${U.esc(opp.name)}</h3><div class="duel-score">${sb}</div></div></div>`;
    const both = [challenger, opp];
    const judgeRow = `<div class="row-btns judge-row"><button class="btn" data-choice="a">${U.esc(challenger.name)}</button><button class="btn alt" data-choice="b">${U.esc(opp.name)}</button>
        <button class="btn gold" data-choice="begge">${GG.t('begge')}</button><button class="btn ghost" data-choice="ingen">${GG.t('ingen')}</button></div><p class="center dim small">${GG.t('hvemHavdeRet')}</p>`;
    for (let i = 0; i < qs.length; i++) {
      const q = qs[i];
      const p = GG.quiz.prep(q);
      const c = (i === 0 ? GG.scroll.open : GG.scroll.set)(`${head()}<div class="sub">${GG.t('duelSpm', { i: i + 1, n: qs.length, kat: cat.navn })}</div>
        <div class="fact-card">${U.esc(q.q)}</div>${GG.quiz.html(p, false)}<div class="gear small">${GG.t(p.opts ? 'duelSkrivBogstav' : 'duelSkriv')}</div><div class="timer">${SEK}</div>
        <div class="row-btns"><button class="btn gold" data-choice="vis" data-space>${GG.t('visSvar')} <span class="key">␣</span></button>${GG.quiz.kildeButtons(both)}</div>
        ${GG.powers.buttons(both, 'duelQ')}`, { size: 'wide' });
      GG.quiz.setActive(c, p);
      await GG.raceChoice(GG.clock.countdown(SEK, c.querySelector('.timer')));
      GG.quiz.setActive(null);
      const c2 = GG.scroll.content();
      if (p.opts) GG.quiz.reveal(c2, p, -1);
      c2.querySelectorAll('.pw-row').forEach((x) => x.remove());
      c2.querySelector('.gear').outerHTML = `<div class="gear small">${GG.t('duelVend')}</div>`;
      c2.querySelector('.timer').outerHTML = `<div class="answer">${GG.t('svaret', { v: (p.opts ? GG.quiz.LETTERS[p.right] + ': ' : '') + q.a })}</div>`;
      c2.querySelector('.row-btns').outerHTML = judgeRow;
      let w = await GG.waitChoice();
      // Kildekritik: rummet dømmer svaret igen (én gang pr. akt)
      const pwHtml = GG.powers.buttons(both, 'duelJudge');
      if (pwHtml) {
        const c3 = GG.scroll.content();
        c3.querySelectorAll('.judge-row + p').forEach((x) => x.remove());
        c3.querySelector('.judge-row').outerHTML = `<div class="answer small">${GG.t('duelDom', { v: w === 'a' ? challenger.name : w === 'b' ? opp.name : GG.tt(w === 'begge' ? 'begge' : 'ingen') })}</div>
          <div class="row-btns judge-row"><button class="btn" data-choice="ok" data-space>${GG.t('videre')} <span class="key">␣</span></button></div>${pwHtml}`;
        const k = await GG.waitChoice();
        if (GG.powers.isChoice(k) && (await GG.powers.use(k, challenger)) === 'rejudge') {
          c3.querySelectorAll('.pw-row, .answer.small').forEach((x) => x.remove());
          c3.querySelector('.judge-row').outerHTML = judgeRow;
          w = await GG.waitChoice();
        }
      }
      if (w === 'a' || w === 'begge') sa++;
      if (w === 'b' || w === 'begge') sb++;
    }
    // 4) afregning
    let html, winner = null, loser = null;
    if (sa === sb) {
      GG.addScore(challenger, -1); GG.addScore(opp, -1);
      html = `<div class="result-big bad">${GG.t('duelUafgjortTitel')}</div>${GG.roast.block(challenger)}`;
    } else {
      winner = sa > sb ? challenger : opp; loser = winner === challenger ? opp : challenger;
      const hadShield = !!loser.flags.shield;
      const paid = -GG.addScore(loser, -stake * 2);
      // Kan taberen ikke betale (0 smil), betaler {boss} indsatsen af lommepengene, så duellen altid er værd at vinde.
      const won = hadShield ? paid : Math.max(paid, stake);
      if (won) GG.addScore(winner, won);
      GG.roast.noteFail(loser);
      GG.fx.burst(240, 120, GG.data('burstColors'), 90);
      html = `<div class="result-big good">${GG.t('duelVinder', { hold: winner.name })}</div>
        <div class="answer">${paid ? GG.t('duelBetaler', { taber: loser.name, n: paid }) : hadShield ? GG.t('duelSkjold', { taber: loser.name }) : GG.t('duelFattig', { taber: loser.name, hold: winner.name, n: won })}</div>
        ${GG.roast.block(loser)}`;
    }
    GG.roast.boredom(-15);
    GG.scroll.set(`${head()}${html}<div class="row-btns"><button class="btn" data-choice="ok" data-space>${GG.t('videre')} <span class="key">␣</span></button></div>`);
    await GG.waitChoice();
    await GG.scroll.close();
    GG.state.history.push({ round: s.round, team: challenger.id, type: 'duel', ok: winner === challenger });
    return true;
  };
})(window.GG);
