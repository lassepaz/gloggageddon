/* Startkort og kort-knapper.
   Hver spiller vælger ét startkort ved figur-oprettelsen (samme kort som i butikken: dobbelt, skip, skjold).
   Kortene lægges i holdets inventar, når spillet begynder, og bruges på "Vi er klar"-skærmen:
     dobbelt – klares udfordringen, tæller den dobbelt
     skip    – holdet trækker en ny udfordring
   Skjoldet virker af sig selv (GG.addScore og GG.items.blocked). */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const U = GG.util;
  const S = () => GG.state;
  const pw = (GG.powers = {});

  /* Udfordringer uden smil – her giver en doubler ingen mening */
  pw.NO_DOUBLE = ['grinch', 'mission', 'bar'];
  pw.list = () => GG.items.POWER.map(GG.items.get);

  /* Tilfældigt startkort til spillere, der ikke har valgt */
  pw.ensure = function () {
    S().players.forEach((p) => { if (!GG.items.POWER.includes(p.power)) p.power = U.pick(GG.items.POWER); });
  };
  /* Lægger spillernes startkort i holdenes inventar (kaldes én gang, når spillet begynder) */
  pw.grant = () => S().teams.forEach((t) => GG.teamPlayers(t).forEach((p) => { t.inv[p.power] = (t.inv[p.power] || 0) + 1; }));

  /* Knapper på "Vi er klar"-skærmen */
  pw.buttons = function (team, type) {
    const d = GG.items.get('dobbelt'), k = GG.items.get('skip');
    const out = [];
    if (GG.items.has(team, 'dobbelt') && !team.flags.dobbelt && !pw.NO_DOUBLE.includes(type)) out.push(`<button class="btn alt" data-choice="kort:dobbelt">${GG.t('kortBrug', { ikon: d.ikon, navn: d.navn })}</button>`);
    if (GG.items.has(team, 'skip')) out.push(`<button class="btn alt" data-choice="kort:skip">${GG.t('kortBrug', { ikon: k.ikon, navn: k.navn })}</button>`);
    return out.join('');
  };
  /* Bruger et kort. Returnerer 'redraw', hvis holdet skal have en ny udfordring. */
  pw.use = function (choice, team) {
    const id = String(choice).split(':')[1];
    if (!GG.items.has(team, id)) return null;
    const it = GG.items.get(id);
    if (GG.undo) GG.undo.push(GG.tt('undoKort', { hold: team.name, navn: it.navn }));
    team.inv[id]--;
    if (id === 'dobbelt') team.flags.dobbelt = true;
    GG.sfx('udfordring');
    GG.toast(GG.t(id === 'skip' ? 'kortSkip' : 'kortDobbelt', { hold: team.name, ikon: it.ikon, navn: it.navn }), 3000);
    GG.hud.update();
    return id === 'skip' ? 'redraw' : null;
  };
  pw.isChoice = (c) => typeof c === 'string' && c.startsWith('kort:');
})(window.GG);
