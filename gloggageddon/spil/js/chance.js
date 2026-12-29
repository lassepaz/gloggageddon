/* Chancen-feltet: et kort vendes – rigtig godt eller rigtig øv.
   Kortene (tekst + effekt) står i temaet (chanceCards). Effekterne er generiske og defineret her. */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const U = GG.util;
  const chance = (GG.chance = { forced: null });

  /* Effekter: returnerer (evt. Promise på) en kort HTML-linje om hvad der skete */
  chance.EFFECTS = {
    plus2: (t) => { GG.addScore(t, 2); return GG.t('effPlus', { n: 2 }); },
    plus3: (t) => { GG.addScore(t, 3); return GG.t('effPlus', { n: 3 }); },
    frem3: async (t) => { await GG.game.moveSteps(t, 3, true); return GG.t('effFrem', { n: 3 }); },
    ekstraTur: (t) => { t.flags.extraTurn = true; return GG.t('effEkstraTur'); },
    stjael: (t) => {
      const lead = GG.leader(t);
      if (!lead || lead.score <= t.score || lead.score === 0) return GG.t('effStjaelIngen');
      const got = -GG.addScore(lead, -1);
      if (got) GG.addScore(t, 1);
      return got ? GG.t('effStjael', { leder: lead.name }) : GG.t('effStjaelSkjold', { leder: lead.name });
    },
    skjold: (t) => { GG.items.give(t, 'skjold'); return GG.t('effSkjold'); },
    byt: async (t) => {
      const me = GG.world.nodeById(t.pos);
      const ahead = GG.state.teams.filter((x) => x !== t && !GG.inGoal(x) && GG.world.nodeById(x.pos).order > me.order).sort((a, b) => GG.world.nodeById(a.pos).order - GG.world.nodeById(b.pos).order)[0];
      if (!ahead) return GG.t('effBytIngen');
      const p = t.pos; t.pos = ahead.pos; ahead.pos = p;
      await Promise.all([GG.world.moveTeamTo(t, t.pos, 0.8), GG.world.moveTeamTo(ahead, ahead.pos, 0.8)]);
      return GG.t('effByt', { andet: ahead.name });
    },
    minus2: (t) => { const d = GG.addScore(t, -2); return d ? GG.t('effMinus', { n: -d }) : GG.t('effIntetTab'); },
    minus3: (t) => { const d = GG.addScore(t, -3); return d ? GG.t('effMinus', { n: -d }) : GG.t('effIntetTab'); },
    tilbage: async (t) => {
      const target = t.lastFork != null ? t.lastFork : GG.state.board.start;
      t.pos = target;
      await GG.world.moveTeamTo(t, target, 0.9);
      return GG.t('effTilbage');
    },
    springOver: (t) => { t.flags.skip = true; return GG.t('effSpringOver'); },
    giv: (t) => {
      let n = 0;
      GG.state.teams.forEach((x) => { if (x !== t && t.score > 0) { if (GG.addScore(t, -1)) { GG.addScore(x, 1); n++; } } });
      return n ? GG.t('effGiv', { n }) : GG.t('effGivIngen');
    },
    lederVaelger: (t) => { t.flags.leaderPicks = true; return GG.t('effLederVaelger', { leder: (GG.leader(t) || t).name }); },
    strafMime: async (t) => {
      await GG.scroll.close();
      const res = await GG.challenges.run(t, 'mime', { straf: true });
      if (res.skipped) return GG.t('effSprunget');
      if (!res.ok) { const d = GG.addScore(t, -1); return d ? GG.t('effStrafFejl') : GG.t('effIntetTab'); }
      return GG.t('effStrafOk');
    },
  };

  function deck() {
    const s = GG.state;
    if (!s.chanceDeck.length) s.chanceDeck = U.shuffle(GG.data('chanceCards').map((c) => c.id));
    return s.chanceDeck;
  }

  chance.draw = async function (team) {
    const cards = GG.data('chanceCards');
    let id = chance.forced ? (cards.find((c) => c.effect === chance.forced || c.id === chance.forced) || {}).id : null;
    chance.forced = null;
    if (!id) id = deck().shift();
    const card = cards.find((c) => c.id === id) || cards[0];
    GG.sfx('chance');
    const c = GG.scroll.open(`<h2>${GG.t('chanceTitel')}</h2><div class="sub">${GG.t('forHold', { hold: team.name })}</div>
      <div class="card3d"><div class="inner"><div class="face back">${GG.pixel.img('felt_chance', 12, null, 'wobble')}</div>
      <div class="face front ${card.good ? 'good' : 'bad'}"><div class="tag">${card.good ? GG.t('chanceGodTag') : GG.t('chanceOevTag')}</div><div class="t">${GG.util.fill(card.text, Object.assign({ hold: team.name }, GG.baseVars()))}</div></div></div></div>
      <div class="drum"></div><div class="res"></div><div class="row-btns"></div>`, { size: 'wide' });
    const drum = c.querySelector('.drum');
    const words = GG.data('trommeOrd');
    for (let i = 0; i < 14; i++) { drum.textContent = words[i % words.length]; await GG.wait(110 + i * 12); }
    drum.textContent = '';
    c.querySelector('.card3d').classList.add('flipped');
    await GG.wait(1100);
    if (card.good) GG.fx.burst(240, 130, GG.data('burstColors'), 70);
    else document.getElementById('stage').classList.add('shaking'), setTimeout(() => document.getElementById('stage').classList.remove('shaking'), 600);
    const eff = chance.EFFECTS[card.effect];
    const line = eff ? await eff(team) : '';
    const shell = `<h2>${GG.t('chanceTitel')}</h2><div class="sub">${GG.t('forHold', { hold: team.name })}</div><div class="res"></div><div class="row-btns"></div>`;
    if (!GG.scroll.isOpen()) GG.scroll.open(shell, { size: 'wide' });
    else if (!GG.scroll.content().querySelector('.res')) GG.scroll.set(shell);
    const c2 = GG.scroll.content();
    const r = null;
    c2.querySelector('.res').innerHTML = `<div class="answer">${line}</div>${GG.roast.html(r)}`;
    c2.querySelector('.row-btns').innerHTML = `<button class="btn" data-choice="ok" data-space>${GG.t('videre')} <span class="key">␣</span></button>`;
    GG.roast.boredom(card.good ? -6 : -10); // øv er sjovt for Ludvig
    await GG.waitChoice();
    return card;
  };
})(window.GG);
