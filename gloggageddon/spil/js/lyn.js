/* Lyn-spørgsmål: en fortæller popper tilfældigt op på brættet (efter en tur) og stiller ét hurtigt
   paratvidens-spørgsmål til en navngiven deltager. 10 sekunder. Rigtigt = +1 smil til deltagerens hold. */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const U = GG.util;
  const lyn = (GG.lyn = { forced: false, chance: 0.3 });
  const SEK = 10;

  function pool() {
    const cats = GG.duel ? GG.duel.categories() : [];
    return cats.reduce((a, k) => a.concat(k.q), []);
  }
  function question() {
    const all = pool();
    let left = all.filter((q) => !GG.state.usedQuiz.includes(q.q));
    if (!left.length) left = all;
    const q = U.pick(left);
    GG.state.usedQuiz.push(q.q);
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
    const q = question();
    const qp = GG.quiz.prep(q);
    const v = { fortaeller: n.name || '', navn: p.name, hold: pt.name };
    const box = document.createElement('div');
    box.className = 'lyn';
    box.innerHTML = `<div class="lyn-who">${n.sprite ? GG.pixel.img(n.sprite, 9, null, 'bob') : ''}<div class="lyn-name">${U.esc(n.name || '')}</div></div>
      <div class="lyn-panel paper-tex"><div class="lyn-title">${GG.t('lynTitel')}</div>
        <div class="lyn-intro">${GG.t('lynTil', v)}</div>
        <div class="lyn-q">${U.esc(q.q)}</div>${GG.quiz.html(qp, true)}
        <div class="lyn-rule small dim">${GG.t(qp.opts ? 'lynRegelMC' : 'lynRegel', v)}</div>
        <div class="timer">${SEK}</div>
        <div class="row-btns">${qp.opts ? '' : `<button class="btn gold" data-choice="vis" data-space>${GG.t('visSvar')} <span class="key">␣</span></button>`}${GG.quiz.kildeButtons([pt])}</div>
        ${GG.powers.buttons(pt, 'lyn', [p.id])}</div>`;
    document.getElementById('ui').appendChild(box);
    GG.sfx('lyn');
    if (GG.fx) GG.fx.burst(1500, 300, GG.data('burstColors'), 30);
    requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add('in')));
    GG.quiz.setActive(box, qp);
    const r = await GG.raceChoice(GG.clock.countdown(SEK, box.querySelector('.timer')));
    GG.quiz.setActive(null);
    box.querySelectorAll('.pw-row').forEach((x) => x.remove());
    let ok;
    if (qp.opts) {
      const chosen = typeof r === 'string' && r[0] === 'o' ? +r.slice(1) : -1;
      ok = chosen === qp.right;
      GG.quiz.reveal(box, qp, chosen);
      box.querySelector('.timer').outerHTML = `<div class="answer">${GG.t('svaret', { v: GG.quiz.LETTERS[qp.right] + ': ' + q.a })}</div>`;
      await GG.wait(1200);
    } else {
      box.querySelector('.timer').outerHTML = `<div class="answer">${GG.t('svaret', { v: q.a })}</div>`;
      box.querySelector('.row-btns').innerHTML = `<button class="btn good" data-choice="ja" data-space>${GG.t('lynRigtigt')} <span class="key">␣</span></button><button class="btn bad" data-choice="nej">${GG.t('lynForkert')}</button>`;
      ok = (await GG.waitChoice()) === 'ja';
    }
    if (ok) { GG.addScore(pt, 1); GG.sfx('klaret'); if (GG.fx) GG.fx.burst(1500, 300, GG.data('burstColors'), 50); }
    box.querySelector('.row-btns').outerHTML = `<div class="result-big ${ok ? 'good' : 'bad'} small">${ok ? GG.t('lynGodt', v) : GG.t('lynDaarligt')}</div>`;
    if (GG.hud) GG.hud.update();
    await GG.wait(1800);
    box.classList.remove('in');
    await GG.wait(450);
    box.remove();
  };
})(window.GG);
