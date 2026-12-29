/* Sortbørsen (butikken). Valuta = smil. Varer, priser, navne og ikoner står i temaet (shopItems).
   Butikken åbner for alle hold på én gang ved rundestart (fra 2. runde). Hvert hold kan købe højst ÉN ting pr. runde.
   Effekterne er faste id'er:
     dobbelt  – vælges før en udfordring: klares den, giver den dobbelt smil
     skip     – træk en ny udfordring
     skjold   – virker af sig selv mod det næste tab eller drilleri
     tyveri   – tag 2 smil fra et andet hold */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const U = GG.util;
  const S = () => GG.state;

  /* ---------- Varer og effekter ---------- */
  const items = (GG.items = {});
  items.POWER = ['dobbelt', 'skip', 'skjold'];
  items.HARM = ['tyveri'];
  items.list = () => GG.data('shopItems') || [];
  items.get = (id) => items.list().find((i) => i.id === id) || { id, navn: id, ikon: '?', pris: 0 };
  items.isHarm = (id) => items.HARM.includes(id);
  items.has = (team, id) => !!(team.inv && team.inv[id] > 0);
  items.give = function (team, id, n) {
    team.inv[id] = (team.inv[id] || 0) + (n || 1);
    GG.hud.update();
    return items.get(id);
  };

  /* Skjoldet tager ulempen. Returnerer true, hvis den blev blokeret. */
  items.blocked = function (target) {
    if (!items.has(target, 'skjold')) return false;
    target.inv.skjold--;
    return true;
  };
  /* Rammer target med en ulempe fra attacker. Returnerer en HTML-linje. */
  items.harm = function (attacker, target, id) {
    const it = items.get(id);
    const v = { hold: attacker ? attacker.name : '', maal: target.name, navn: it.navn, ikon: it.ikon };
    if (GG.undo) GG.undo.push(GG.tt('undoUlempe', v));
    const blocked = items.blocked(target);
    if (GG.stats) GG.stats.harm(attacker, target, id, blocked);
    let html = GG.t('harmBlokeret', v);
    if (!blocked) {
      const n = -GG.addScore(target, -2, { ignoreShield: true });
      if (n && attacker) GG.addScore(attacker, n);
      html = GG.t('harmTyveri', Object.assign(v, { n }));
    }
    GG.hud.update();
    return html;
  };
  /* Gratis power-up (begivenhed, baren). Returnerer varen. */
  items.giveRandomPower = (team) => items.give(team, U.pick(items.POWER));

  /* Små ikoner til smil-tavlen: ét ikon pr. kort */
  items.icons = function (team) {
    const out = items.POWER.filter((id) => items.has(team, id)).map((id) => `<span class="ico" title="${U.esc(items.get(id).navn)}">${items.get(id).ikon}</span>`.repeat(team.inv[id]));
    if (team.flags.dobbelt) out.push(`<span class="ico on">${items.get('dobbelt').ikon} ${GG.t('kortAktivt')}</span>`);
    return out.join('');
  };

  /* ---------- Butikken ---------- */
  const shop = (GG.shop = {});
  shop.isClosed = () => S().ev.shopClosedRound === S().round;

  function keeperHtml() {
    const k = (GG.data('narrators') || []).find((n) => n.id === 'gollum') || {};
    return `<div class="keeper">${k.sprite ? GG.pixel.img(k.sprite, 8) : ''}<div class="kname">${U.esc(k.name || '')}</div></div>`;
  }
  /* Kan holdet købe varen lige nu? */
  shop.canBuy = function (team, it) {
    if (team.score < it.pris) return false;
    if (items.isHarm(it.id)) return S().teams.some((t) => t !== team && t.score > 0);
    return !items.has(team, it.id);
  };

  /* Ét fælles vindue: en række pr. hold (sidste plads øverst). */
  shop.round = async function () {
    const s = S();
    if (shop.isClosed()) { GG.toast(GG.t('butikLukketToast'), 4000); return; }
    const list = items.list();
    if (!s.teams.some((t) => list.some((i) => shop.canBuy(t, i)))) return;
    GG.sfx('butik');
    const order = s.teams.slice().sort((a, b) => a.score - b.score);
    const bought = {}; // hold-id → vare
    const hello = GG.t('butikHilsen');
    let msg = '';
    let first = true;
    for (;;) {
      const rows = order.map((t) => `<div class="shop-row ${bought[t.id] ? 'done' : ''}"><div class="who"><span class="swatch" style="background:${t.color}"></span><b>${U.esc(t.name)}</b>
          <span class="n">${GG.t('butikHar', { n: t.score })}</span></div>
          ${bought[t.id] ? `<div class="bought">${GG.t('butikKoebtKort', { ikon: bought[t.id].ikon, navn: bought[t.id].navn })}</div>`
            : list.map((i) => `<button class="shop-item ${i.type || ''}" data-choice="b:${t.id}:${i.id}" ${shop.canBuy(t, i) ? '' : 'disabled'}><span class="ik">${i.ikon}</span><span class="nm">${items.has(t, i.id) ? GG.t('butikHarDen') : U.esc(i.navn)}</span></button>`).join('')}</div>`).join('');
      (first ? GG.scroll.open : GG.scroll.set)(`<div class="shop"><div class="shop-side">${keeperHtml()}<div class="hello">${hello}</div></div><div class="shop-main">
        <h2>${GG.t('butikTitel')}</h2><div class="sub">${GG.t('butikRegel')}</div>
        <div class="shop-legend">${list.map((i) => `<div class="${i.type || ''}"><b>${i.ikon} ${U.esc(i.navn)}</b><span class="pr">${i.pris} ${GG.t('smilKort')}</span><span>${i.tekst}</span></div>`).join('')}</div>
        ${rows}${msg ? `<div class="answer small">${msg}</div>` : ''}
        <div class="row-btns"><button class="btn" data-choice="done" data-space>${GG.t('butikFaerdig')} <span class="key">␣</span></button></div></div></div>`, { size: 'wide' });
      first = false;
      const c = await GG.waitChoice();
      if (c === 'done') break;
      const [, tid, iid] = c.split(':');
      const team = GG.teamById(tid), it = items.get(iid);
      if (!team || bought[tid] || !shop.canBuy(team, it)) continue;
      let target = null;
      if (items.isHarm(iid)) {
        const targets = s.teams.filter((t) => t !== team);
        GG.scroll.set(`<h2>${GG.t('butikTitel')}</h2><div class="sub">${GG.t('butikVaelgMaal', { hold: team.name, ikon: it.ikon, navn: it.navn })}</div>
          <div class="row-btns">${targets.map((t) => `<button class="btn" data-choice="${t.id}" ${t.score > 0 ? '' : 'disabled'}>${items.has(t, 'skjold') ? items.get('skjold').ikon + ' ' : ''}${U.esc(t.name)} <span class="small">(${t.score})</span></button>`).join('')}</div>
          <div class="row-btns"><button class="btn ghost" data-choice="fortryd">${GG.t('fortryd')} <span class="key">Esc</span></button></div>`);
        const x = await GG.waitChoice();
        if (x === 'fortryd') continue;
        target = GG.teamById(x);
      }
      if (GG.undo) GG.undo.push(GG.tt('undoKoeb', { navn: it.navn }));
      GG.addScore(team, -it.pris, { ignoreShield: true, kind: 'spend' });
      if (target) {
        msg = items.harm(team, target, iid);
        GG.sfx('ulempe');
        const fig = GG.roast.figure('ulempe', team, { vare: it.navn, maal: target.name });
        if (fig) setTimeout(() => GG.toast(GG.roast.figureHtml(fig), 6000), 600);
      } else {
        items.give(team, iid);
        GG.sfx('butik');
        msg = '';
      }
      bought[tid] = it;
      if (GG.stats) GG.stats.buy(team, iid, it.pris);
      GG.hud.update();
    }
    await GG.scroll.close();
  };
})(window.GG);
