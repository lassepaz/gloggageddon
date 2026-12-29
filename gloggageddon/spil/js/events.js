/* Tilfældige begivenheder ved rundestart (fra runde 2). Ca. hver 3. runde – jo længere siden sidst,
   jo større chance. Navne, tekster og vægte står i temaet (events). Effekterne er faste id'er:
   storm (alle 2 felter tilbage) · regn (+1 til alle) · stormloeb (holdene bytter plads) ·
   vaagner (dobbelte smil denne runde) · stroemsvigt (butikken lukket i denne runde) · gaveskred (gratis power-up) */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const U = GG.util;
  const S = () => GG.state;
  const ev = (GG.events = { forced: null });
  const CHANCE = [0, 0.1, 0.35, 0.7, 1]; // efter 1, 2, 3, 4+ runder uden begivenhed

  async function moveAll(list, dur) {
    await Promise.all(list.map((t) => GG.world.moveTeamTo(t, t.pos, dur || 0.8)));
  }

  ev.EFFECTS = {
    storm: async () => {
      S().teams.filter((t) => !GG.inGoal(t)).forEach((t) => {
        for (let i = 0; i < 2; i++) { const n = GG.world.nodeById(t.pos); if (n && n.prev.length) t.pos = n.prev[0]; }
        t.lastFork = null;
      });
      await moveAll(S().teams);
      return GG.t('evStorm');
    },
    regn: () => { S().teams.forEach((t) => GG.addScore(t, 1)); return GG.t('evRegn'); },
    stormloeb: async () => {
      const ts = S().teams.filter((t) => !GG.inGoal(t));
      if (ts.length < 2) return GG.t('evStormloeb');
      const pos = ts.map((t) => t.pos);
      ts.forEach((t, i) => { t.pos = pos[(i + 1) % ts.length]; t.lastFork = null; });
      await moveAll(ts, 1.1);
      return GG.t('evStormloeb');
    },
    vaagner: () => { S().ev.double = S().round; GG.hud.update(); return GG.t('evVaagner'); },
    stroemsvigt: () => { S().ev.shopClosedRound = S().round; GG.hud.update(); return GG.t('evStroem'); },
    gaveskred: () => {
      const t = U.pick(S().teams);
      const it = GG.items.giveRandomPower(t);
      return GG.t('evGave', { hold: t.name, ikon: it.ikon, navn: it.navn });
    },
  };

  ev.maybe = async function () {
    const s = S();
    const list = GG.data('events') || [];
    if (!list.length) return;
    let e = null;
    if (ev.forced) e = list.find((x) => x.id === ev.forced);
    ev.forced = null;
    if (!e) {
      if (s.round < 2) return;
      const since = s.round - (s.ev.last || 0);
      if (Math.random() >= CHANCE[Math.min(CHANCE.length - 1, since)]) return;
      e = U.weighted(list.map((x) => Object.assign({}, x, { weight: x.vaegt || 1 })));
    }
    s.ev.last = s.round;
    if (GG.undo) GG.undo.push(GG.tt('undoBegivenhed', { navn: U.fill(e.navn, GG.baseVars()) }));
    if (GG.stats) GG.stats.event(e.id);
    GG.sfx('begivenhed');
    const st = document.getElementById('stage');
    st.classList.add('shaking');
    setTimeout(() => st.classList.remove('shaking'), 700);
    for (let i = 0; i < 3; i++) setTimeout(() => GG.fx.burst(U.int(80, 400), U.int(40, 200), GG.data('burstColors'), 70), i * 260);
    await GG.banner(U.fill(e.navn, GG.baseVars()).toUpperCase(), GG.t('begivenhedBanner2'), 2600);
    const fn = ev.EFFECTS[e.id];
    const line = fn ? await fn() : '';
    const r = GG.roast.playerRoast(U.pick(s.teams));
    GG.scroll.open(`<div class="sub">${GG.t('begivenhedBanner2')}</div><h2>${U.fill(e.navn, GG.baseVars())}</h2>
      <div class="fact-card prep">${U.fill(e.tekst, GG.baseVars())}</div><div class="answer">${line}</div>${GG.roast.html(r)}
      <div class="row-btns"><button class="btn" data-choice="ok" data-space>${GG.t('videre')} <span class="key">␣</span></button></div>`, { size: 'wide' });
    await GG.waitChoice();
    await GG.scroll.close();
    GG.save();
  };
})(window.GG);
