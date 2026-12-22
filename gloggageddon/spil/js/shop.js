/* Sortbørsen (butikken). Valuta = smil. Varer, priser, navne og ikoner står i temaet (shopItems).
   Effekterne er faste id'er:
   power-ups:  turbo (slå to gange) · liv (prøv en fejlet udfordring igen) · kilde (fjern to forkerte svar) · hint (gemmes til finalen)
   ulemper:    frys (springer næste tur over) · venstre (næste tegne-udfordring med forkert hånd) · gas (lukkede øjne i næste udfordring) · tyveri (stjæl 2 smil)
   skjold:     blokerer den næste ulempe mod holdet – maks ét ad gangen */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const U = GG.util;
  const S = () => GG.state;

  /* ---------- Varer og effekter ---------- */
  const items = (GG.items = {});
  items.POWER = ['turbo', 'liv', 'kilde', 'hint'];
  items.HARM = ['frys', 'venstre', 'gas', 'tyveri'];
  items.list = () => GG.data('shopItems') || [];
  items.get = (id) => items.list().find((i) => i.id === id) || { id, navn: id, ikon: '?', pris: 0 };
  items.isHarm = (id) => items.HARM.includes(id);

  /* Butiksskjoldet tager ulempen. Returnerer true, hvis den blev blokeret. */
  items.blocked = function (target) {
    if (!target.fx.skjold) return false;
    target.fx.skjold = false;
    return true;
  };
  /* Rammer target med en ulempe fra attacker. Returnerer en HTML-linje. */
  items.harm = function (attacker, target, id) {
    const it = items.get(id);
    const v = { hold: attacker ? attacker.name : '', maal: target.name, navn: it.navn, ikon: it.ikon };
    if (GG.undo) GG.undo.push(GG.tt('undoUlempe', v));
    if (items.blocked(target)) {
      if (GG.stats) GG.stats.harm(attacker, target, id, true);
      GG.hud.update();
      return GG.t('harmBlokeret', v);
    }
    if (GG.stats) GG.stats.harm(attacker, target, id, false);
    if (id === 'frys') target.flags.skip = true;
    if (id === 'venstre') target.fx.venstre = true;
    if (id === 'gas') target.fx.gas = true;
    if (id === 'tyveri') {
      const n = -GG.addScore(target, -2, { ignoreShield: true });
      if (n && attacker) GG.addScore(attacker, n);
      GG.hud.update();
      return GG.t('harmTyveri', Object.assign(v, { n }));
    }
    GG.hud.update();
    return GG.t('harmRamt', v);
  };
  /* Gratis power-up (Gaveskred, baren). Returnerer varen. */
  items.giveRandomPower = function (team) {
    const id = U.pick(['turbo', 'liv', 'kilde']);
    team.inv[id] = (team.inv[id] || 0) + 1;
    GG.hud.update();
    return items.get(id);
  };

  /* Små ikoner til smil-tavlen: inventar (med antal) + aktive effekter */
  items.icons = function (team) {
    const out = [];
    items.POWER.forEach((id) => {
      const n = team.inv && team.inv[id];
      if (n > 0) { const it = items.get(id); out.push(`<span class="ico" title="${U.esc(it.navn)}">${it.ikon}${n > 1 ? `<sub>${n}</sub>` : ''}</span>`); }
    });
    if (team.fx && team.fx.skjold) { const it = items.get('skjold'); out.push(`<span class="ico" title="${U.esc(it.navn)}">${it.ikon}</span>`); }
    ['venstre', 'gas'].forEach((id) => { if (team.fx && team.fx[id]) { const it = items.get(id); out.push(`<span class="ico harm" title="${U.esc(it.navn)}">${it.ikon}</span>`); } });
    if (team.flags.skip) { const it = items.get('frys'); out.push(`<span class="ico harm" title="${U.esc(it.navn)}">${it.ikon}</span>`); }
    return out.join('');
  };

  /* ---------- Butikken ---------- */
  const shop = (GG.shop = {});
  shop.isClosed = () => S().ev.shopClosedAct === S().act;
  shop.cheapest = () => Math.min.apply(null, items.list().map((i) => i.pris));

  function keeperHtml() {
    const k = (GG.data('narrators') || []).find((n) => n.id === 'gollum') || {};
    return `<div class="keeper">${k.sprite ? GG.pixel.img(k.sprite, 8, null, 'bob') : ''}<div class="kname">${U.esc(k.name || '')}</div></div>`;
  }
  function itemBtn(it, team, why) {
    const tooPoor = team.score < it.pris;
    const finaleOnly = why === 'finale' && !it.finale;
    const hasShield = it.id === 'skjold' && team.fx.skjold;
    const off = tooPoor || finaleOnly || hasShield;
    return `<button class="shop-item ${it.type || ''}" data-choice="${it.id}" ${off ? 'disabled' : ''}>
      <span class="ik">${it.ikon}</span><span class="nm">${U.esc(it.navn)}</span><span class="pr">${it.pris} ${GG.t('smilKort')}</span><span class="ds">${it.tekst || ''}</span></button>`;
  }

  /* Åbner butikken for ét hold. why: 'felt' | 'akt' | 'finale' */
  shop.open = async function (team, why) {
    GG.sfx('butik');
    if (shop.isClosed()) {
      GG.scroll.open(`<h2>${GG.t('butikLukket')}</h2>${keeperHtml()}<p class="center">${GG.t('butikLukketTekst')}</p>
        <div class="row-btns"><button class="btn" data-choice="ok" data-space>${GG.t('videre')} <span class="key">␣</span></button></div>`);
      await GG.waitChoice();
      return;
    }
    const hello = GG.t('butikHilsen', { hold: team.name });
    const quip = GG.roast.playerRoast(team);
    let msg = '';
    let first = true;
    for (;;) {
      const list = items.list();
      const groups = [['power', GG.t('butikPowerups')], ['harm', GG.t('butikUlemper')], ['shield', '']];
      (first ? GG.scroll.open : GG.scroll.set)(`<div class="shop"><div class="shop-side">${keeperHtml()}<div class="hello">${hello}</div></div><div class="shop-main">
        <h2>${GG.t('butikTitel')}</h2><div class="sub">${GG.t('butikFor', { hold: team.name, n: team.score })}</div>
        ${msg ? `<div class="answer small">${msg}</div>` : GG.roast.html(quip)}
        ${why === 'finale' ? `<p class="center dim">${GG.t('butikFinale')}</p>` : ''}
        ${groups.map(([g, label]) => {
          const its = list.filter((i) => (i.type || 'power') === g);
          return its.length ? `${label ? `<div class="shop-label">${label}</div>` : ''}<div class="shop-grid">${its.map((i) => itemBtn(i, team, why)).join('')}</div>` : '';
        }).join('')}
        <div class="inv-line">${GG.t('butikInventar')}: ${items.icons(team) || GG.t('butikIntet')}</div>
        <div class="row-btns"><button class="btn" data-choice="done" data-space>${GG.t('butikFaerdig')} <span class="key">␣</span></button></div></div></div>`, { size: 'wide' });
      first = false;
      const c = await GG.waitChoice();
      if (c === 'done') break;
      const it = items.get(c);
      if (team.score < it.pris) continue;
      if (items.isHarm(it.id)) {
        const targets = S().teams.filter((t) => t !== team);
        GG.scroll.set(`<h2>${GG.t('butikTitel')}</h2><div class="sub">${GG.t('butikVaelgMaal', { ikon: it.ikon, navn: it.navn })}</div>
          <div class="row-btns">${targets.map((t) => `<button class="btn" data-choice="${t.id}">${t.fx.skjold ? items.get('skjold').ikon + ' ' : ''}${U.esc(t.name)} <span class="small">(${t.score})</span></button>`).join('')}</div>
          <div class="row-btns"><button class="btn ghost" data-choice="fortryd">${GG.t('fortryd')} <span class="key">Esc</span></button></div>`);
        const tid = await GG.waitChoice();
        if (tid === 'fortryd') continue;
        const target = GG.teamById(tid);
        if (GG.undo) GG.undo.push(GG.tt('undoKoeb', { navn: it.navn }));
        GG.addScore(team, -it.pris, { ignoreShield: true, kind: 'spend' });
        msg = items.harm(team, target, it.id);
        GG.sfx('ulempe');
        const fig = GG.roast.figure('ulempe', team, { vare: it.navn, maal: target.name });
        if (fig) setTimeout(() => GG.toast(GG.roast.figureHtml(fig), 6000), 600);
        document.getElementById('stage').classList.add('shaking');
        setTimeout(() => document.getElementById('stage').classList.remove('shaking'), 500);
      } else {
        if (it.id === 'skjold' && team.fx.skjold) continue;
        if (GG.undo) GG.undo.push(GG.tt('undoKoeb', { navn: it.navn }));
        GG.addScore(team, -it.pris, { ignoreShield: true, kind: 'spend' });
        GG.sfx('butik');
        if (it.id === 'skjold') team.fx.skjold = true;
        else team.inv[it.id] = (team.inv[it.id] || 0) + 1;
        msg = GG.t('butikKoebt', { ikon: it.ikon, navn: it.navn });
        GG.fx.burst(240, 120, GG.data('burstColors'), 30);
      }
      if (GG.stats) GG.stats.buy(team, it.id, it.pris);
      GG.hud.update();
      GG.save();
    }
  };

  /* Ved aktens slutning: alle hold handler, sidste plads først. Efter sidste akt kan kun finale-varer købes. */
  shop.actEnd = async function () {
    const s = S();
    if (shop.isClosed()) {
      GG.toast(GG.t('butikLukketToast'), 4000);
      return;
    }
    const finale = s.act >= s.acts;
    const cheapest = finale ? Math.min.apply(null, items.list().filter((i) => i.finale).map((i) => i.pris).concat([99])) : shop.cheapest();
    const order = s.teams.slice().sort((a, b) => a.score - b.score).filter((t) => t.score >= cheapest);
    if (!order.length) return;
    await GG.banner(GG.t('butikBanner'), GG.t('butikBanner2'), 2400);
    for (const t of order) {
      s.shopTurn = t.id;
      await shop.open(t, finale ? 'finale' : 'akt');
    }
    s.shopTurn = null;
    await GG.scroll.close();
  };
})(window.GG);
