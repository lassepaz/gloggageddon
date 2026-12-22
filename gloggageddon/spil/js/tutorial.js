/* Tutorial: forklarer reglerne trin for trin før første runde. Trin og tekst står i temaet (tutorial). */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const tut = (GG.tutorial = {});

  function spritesHtml(step) {
    return (step.sprites || []).map((s, i) => {
      if (s === '@figurer') {
        const ps = GG.state.players.slice(0, 4);
        return ps.map((p, j) => `<span class="${j % 2 ? 'bob2' : 'bob'}">${GG.sprites.figureImg(p.look, 5)}</span>`).join('');
      }
      if (s === '@terning') return `<canvas class="px bob" width="32" height="32" style="width:160px;height:160px" data-die></canvas>`;
      return `<span class="${i % 2 ? 'bob2' : 'bob'}">${GG.pixel.img(s, s.startsWith('felt_') ? 6 : 5)}</span>`;
    }).join('');
  }

  /* Viser alle trin. Returnerer når spilleren er færdig eller springer over. */
  tut.run = async function () {
    const steps = GG.data('tutorial');
    for (let i = 0; i < steps.length; i++) {
      const st = steps[i];
      const last = i === steps.length - 1;
      const v = GG.baseVars();
      const html = `<h2>${GG.util.fill(st.title, v)}</h2><div class="tut-sprites">${spritesHtml(st)}</div><p>${GG.util.fill(st.text, v)}</p>
        <div class="tut-steps">${steps.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</div>
        <div class="row-btns">${i > 0 ? `<button class="btn ghost" data-choice="tilbage">${GG.t('tilbage')}</button>` : ''}
        <button class="btn" data-choice="naeste" data-space>${last ? GG.t('tutStart') : GG.t('naeste')} <span class="key">␣</span></button>
        ${last ? '' : `<button class="btn ghost" data-choice="spring">${GG.t('tutSpring')}</button>`}</div>`;
      const c = i === 0 ? GG.scroll.open(html, { size: 'wide' }) : GG.scroll.set(html);
      const die = c.querySelector('[data-die]');
      let iv = null;
      if (die) { let n = 1; GG.drawDieFace(die, n); iv = setInterval(() => GG.drawDieFace(die, (n = (n % 6) + 1)), 600); }
      const r = await GG.waitChoice();
      if (iv) clearInterval(iv);
      if (r === 'spring') break;
      if (r === 'tilbage') i -= 2;
    }
    GG.state.tutorialSeen = true;
    await GG.scroll.close();
  };

  /* Fra regelbogen: genafspil uden at ødelægge en igangværende tur */
  tut.replay = async function () {
    if (tut.running || GG.clock.active() || !(GG.state.scene === 'spil' && GG.pendingChoices() > 0)) { GG.toast(GG.t('tutIkkeNu')); return; }
    tut.running = true;
    const prev = GG.scroll.isOpen() ? { html: GG.scroll.content().innerHTML, size: GG.scroll.opts && GG.scroll.opts.size } : null;
    await tut.run();
    if (prev) GG.scroll.open(prev.html, { size: prev.size });
    tut.running = false;
  };
})(window.GG);
