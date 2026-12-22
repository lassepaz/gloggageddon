/* Superkræfter. Hver spiller vælger én ved figur-oprettelsen (navne og tekster i temaet: superpowers).
   Hver kraft kan bruges én gang pr. akt, via en lille knap, når den er relevant:
   feltraab      – resultat "ikke klaret": holdet prøver udfordringen igen
   foerstehjaelp – turskærmen, hvis holdet har tabt smil: +1 tilbage
   salgstale     – turskærmen: 20 sek. pitch, rummet stemmer 0–2 bonus-smil
   kildekritik   – i duellen: rummet dømmer et svar igen
   fikser        – klar-skærmen: træk en anden udfordring eller spring over
   kenderen      – klar-skærm, duel-spørgsmål og lyn-spørgsmål: spørg en vilkårlig spiller om hjælp */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const U = GG.util;
  const S = () => GG.state;
  const pw = (GG.powers = {});

  pw.CTX = {
    tur: ['foerstehjaelp', 'salgstale'],
    fail: ['feltraab'],
    prepare: ['fikser', 'kenderen'],
    duelJudge: ['kildekritik'],
    duelQ: ['kenderen'],
    lyn: ['kenderen'],
  };
  const PASSIVE = ['kenderen']; // påvirker ikke forløbet – klik bruger den bare

  pw.list = () => GG.data('superpowers') || [];
  pw.get = (id) => pw.list().find((p) => p.id === id) || { id, navn: id, ikon: '✨', tekst: '' };
  pw.available = (p) => !!(p && p.power && p.powerAct !== S().act);

  /* Knapper til de spillere (på teams), der kan bruge en kraft i denne kontekst. */
  pw.buttons = function (teams, ctx, onlyPids) {
    teams = Array.isArray(teams) ? teams : [teams];
    const ids = pw.CTX[ctx] || [];
    const out = [];
    teams.forEach((team) => GG.teamPlayers(team).forEach((p) => {
      if (onlyPids && !onlyPids.includes(p.id)) return;
      if (!pw.available(p) || !ids.includes(p.power)) return;
      if (p.power === 'foerstehjaelp' && !(team.lastLoss > 0)) return;
      const k = pw.get(p.power);
      const v = { ikon: k.ikon, kraft: k.navn, navn: p.name };
      if (PASSIVE.includes(p.power)) out.push(`<button class="btn ghost small pw" data-pw="${p.id}">${GG.t('pwBrug', v)}</button>`);
      else if (p.power === 'fikser') {
        out.push(`<button class="btn ghost small pw" data-choice="pw:${p.id}:ny">${GG.t('pwFikserNy', v)}</button>`);
        out.push(`<button class="btn ghost small pw" data-choice="pw:${p.id}:spring">${GG.t('pwFikserSpring', v)}</button>`);
      } else out.push(`<button class="btn ghost small pw" data-choice="pw:${p.id}">${GG.t('pwBrug', v)}</button>`);
    }));
    return out.length ? `<div class="pw-row"><span class="pw-lbl">${GG.t('pwOverskrift')}:</span>${out.join('')}</div>` : '';
  };

  pw.consume = function (p) {
    p.powerAct = S().act;
    if (GG.stats) GG.stats.power(p.id, p.power);
    GG.save();
  };
  pw.isChoice = (c) => typeof c === 'string' && c.startsWith('pw:');

  /* Bruger en kraft fra et data-choice "pw:pid[:variant]". Returnerer evt. et signal til forløbet:
     'redraw' | 'skip' (fikser), 'retry' (feltråb), 'rejudge' (kildekritik) */
  pw.use = async function (choice, team) {
    const [, pid, variant] = choice.split(':');
    const p = GG.player(pid);
    if (!pw.available(p)) return null;
    const k = pw.get(p.power);
    const v = { ikon: k.ikon, kraft: k.navn, navn: p.name, hold: team ? team.name : '' };
    pw.consume(p);
    const fig = GG.roast.figure('kraft', team, { kraft: k.navn, navn: p.name });
    GG.toast(GG.t('pwBrugt', v) + (fig ? GG.roast.figureHtml(fig) : ''), fig ? 6000 : 3000);
    GG.fx.burst(240, 100, GG.data('burstColors'), 40);
    switch (p.power) {
      case 'foerstehjaelp':
        GG.addScore(team, 1);
        team.lastLoss = 0;
        return null;
      case 'salgstale': return pw.salgstale(p, team);
      case 'fikser': return variant === 'spring' ? 'skip' : 'redraw';
      case 'feltraab': return 'retry';
      case 'kildekritik': return 'rejudge';
      default: return null;
    }
  };

  pw.salgstale = async function (p, team) {
    const k = pw.get('salgstale');
    const head = `<h2>${k.ikon} ${U.esc(k.navn)}</h2>`;
    const c = GG.scroll.open(`${head}<div class="fact-card prep">${GG.t('salgTekst', { navn: p.name, hold: team.name })}</div><div class="timer">20</div>
      <div class="row-btns"><button class="btn gold" data-choice="stop" data-space>${GG.t('salgFaerdig')} <span class="key">␣</span></button></div>`, { size: 'wide' });
    await GG.raceChoice(GG.clock.countdown(20, c.querySelector('.timer')));
    GG.scroll.set(`${head}<div class="sub">${GG.t('salgStem', { hold: team.name })}</div>
      <div class="row-btns">${[0, 1, 2].map((n) => `<button class="btn ${n ? 'good' : 'ghost'}" data-choice="${n}">${GG.t('plusSmil', { n })}</button>`).join('')}</div>`);
    const n = +(await GG.waitChoice());
    if (n) { GG.addScore(team, n); GG.fx.burst(240, 120, GG.data('burstColors'), 60); }
    await GG.scroll.close();
    return null;
  };

  /* Passive krafter (Kender en): klik bruger den og viser en besked */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-pw]');
    if (!b || GG.book.open || (GG.gm && GG.gm.open)) return;
    const p = GG.player(b.dataset.pw);
    if (!pw.available(p)) return;
    const k = pw.get(p.power);
    pw.consume(p);
    b.closest('.pw-row') && b.remove();
    GG.toast(GG.t('kenderToast', { navn: p.name, kraft: k.navn, ikon: k.ikon }), 6000);
  });

  /* Tilfældig kraft til spillere, der ikke har valgt (fx ved genoptag) */
  pw.ensure = function () {
    const ids = pw.list().map((k) => k.id);
    S().players.forEach((p) => { if (!p.power || !ids.includes(p.power)) p.power = U.pick(ids); });
  };
})(window.GG);
