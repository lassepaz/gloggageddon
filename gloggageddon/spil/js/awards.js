/* Efter finalen: "Aftenens højdepunkter" (6–8 statistik-kort med roast), prisuddelingen (én pris pr. spiller,
   ingen pris to gange) og til sidst vinderholdet med Den Gyldne Sut + slutrulle med alle figurer.
   Kort, priser og roast-skabeloner ligger i temaet (hoejdepunkter, priser). Tallene kommer fra state.stats. */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const U = GG.util;
  const S = () => GG.state;
  const aw = (GG.awards = {});
  const ui = () => document.getElementById('ui');
  const n0 = (o, k) => (o && o[k]) || 0;

  /* ---------- Opslag ---------- */
  function maxBy(list, fn) {
    let best = null, bv = 0;
    U.shuffle(list).forEach((x) => { const v = fn(x); if (v > bv) { bv = v; best = x; } });
    return best ? { item: best, v: bv } : null;
  }
  const teamMax = (o) => { const r = maxBy(S().teams, (t) => n0(o, t.id)); return r && { team: r.item, v: r.v }; };
  const perfFail = (pid, type) => { const p = (S().stats.perf || {})[pid]; return (p && p[type] && p[type].fail) || 0; };
  const powerCount = (pid) => (S().stats.powers || []).filter((x) => x.pid === pid).length;
  const typeTitle = (t) => { const i = GG.challenges.info()[t]; return i ? i.title : t; };

  function votesFor(pid) {
    const tally = GG.roast.votes();
    return Object.values(tally).reduce((a, m) => a + (m[pid] || 0), 0);
  }
  function storiesFor(p) {
    const nm = (s) => String(s || '').trim().toLowerCase();
    return S().players.filter((a) => a.id !== p.id && a.facts && nm(a.facts.historieNavn) && (nm(a.facts.historieNavn) === nm(p.name) || nm(a.facts.historieNavn).split(' ')[0] === nm(p.name).split(' ')[0])).length;
  }

  /* ---------- Højdepunkter: hvad hvert kort måler ---------- */
  const CARD = {
    smilTabt: () => teamMax(S().stats.lost),
    frosset: () => teamMax(S().stats.frozen),
    dyrSabotage: () => {
      const harms = (S().stats.buys || []).filter((b) => GG.items.isHarm(b.item));
      const r = maxBy(harms, (b) => b.pris);
      return r && { team: GG.teamById(r.item.team), v: r.v, vare: GG.items.get(r.item.item).navn };
    },
    mestRoastet: () => { const r = maxBy(S().players, (p) => n0(S().stats.roasts, p.id)); return r && { player: r.item, v: r.v }; },
    hurtigst: () => { const f = S().stats.fastest; return f && { team: GG.teamById(f.team), v: f.sek, type: typeTitle(f.type) }; },
    mimeFejl: () => { const r = maxBy(S().players, (p) => perfFail(p.id, 'mime')); return r && { player: r.item, v: r.v }; },
    fejlStreak: () => { const r = teamMax(S().stats.maxFail); return r && r.v >= 2 ? r : null; },
    storForbruger: () => teamMax(S().stats.spent),
    mestRamt: () => teamMax(S().stats.harmTaken),
    skjold: () => teamMax(S().stats.blocked),
    langsomst: () => { const f = S().stats.slowest; return f && { team: GG.teamById(f.team), v: f.sek, type: typeTitle(f.type) }; },
    superkraft: () => { const r = maxBy(S().players, (p) => powerCount(p.id)); return r && { player: r.item, v: r.v }; },
    tegnFejl: () => { const r = maxBy(S().players, (p) => perfFail(p.id, 'tegn')); return r && { player: r.item, v: r.v }; },
    flestSmil: () => teamMax(S().stats.earned),
    finaleNej: () => teamMax(S().stats.finaleNej),
  };

  /* Dansk ental: «1 gange» → «1 gang» osv. */
  const ENTAL = { gange: 'gang', historier: 'historie', stemmer: 'stemme', ture: 'tur', runder: 'runde', sekunder: 'sekund', kroner: 'krone', ting: 'ting', varer: 'vare', hints: 'hint', ulemper: 'ulempe', superkræfter: 'superkraft' };
  const dk1 = (s) => String(s).replace(/(^|[^\d,.])1 ([a-zæøå]+)/gi, (m, a, w) => (ENTAL[w.toLowerCase()] ? a + '1 ' + ENTAL[w.toLowerCase()] : m));
  aw.dk1 = dk1;
  function pickTpl(list, vars) {
    const ok = U.shuffle(list || []).filter((t) => U.placeholders(t).every((k) => vars[k] != null && vars[k] !== ''));
    return ok[0] ? dk1(U.fill(ok[0], vars)) : '';
  }
  function factVars(p) {
    const v = { navn: p.name };
    Object.entries(p.facts || {}).forEach(([k, x]) => { if (x && String(x).trim()) v[k] = String(x).trim().replace(/\s*\.+$/, ''); });
    if (p.line && p.line.trim()) v.linje = p.line.trim().replace(/\s*\.+$/, '');
    return v;
  }

  aw.buildCards = function () {
    const defs = GG.data('hoejdepunkter') || {};
    const ids = Object.keys(defs).filter((id) => CARD[id]);
    const hits = [], empty = [];
    ids.forEach((id) => {
      let r = null;
      try { r = CARD[id](); } catch (e) { r = null; }
      if (r && r.v > 0 && (r.team || r.player)) hits.push({ id, r }); else if (defs[id].tom) empty.push({ id, r: null });
    });
    let chosen = U.shuffle(hits).slice(0, 8);
    if (chosen.length < 6) chosen = chosen.concat(U.shuffle(empty).slice(0, 6 - chosen.length));
    return chosen.map(({ id, r }) => {
      const d = defs[id];
      if (!r) return { id, ikon: d.ikon, titel: d.titel, big: '0', tekst: U.fill(d.tom, GG.baseVars()), roast: '', who: null };
      const team = r.team || (r.player && GG.teamOf(r.player.id));
      const vars = Object.assign({}, GG.baseVars(), r.player ? factVars(r.player) : {}, { v: r.v, hold: team ? team.name : '', vare: r.vare || '', type: r.type || '' });
      if (!r.player && team) vars.navne = GG.teamNames(team);
      return { id, ikon: d.ikon, titel: d.titel, big: dk1(String(r.v) + (d.enhed ? ' ' + d.enhed : '')), tekst: dk1(U.fill(d.tekst, vars)), roast: pickTpl(d.roasts, vars),
        who: r.player ? { pids: [r.player.id], name: r.player.name } : { pids: team.players.slice(), name: team.name, color: team.color } };
    });
  };

  /* ---------- Priser: hvad hver kategori måler (pr. spiller) ---------- */
  function metric(m, p) {
    const s = S(), st = s.stats, t = GG.teamOf(p.id);
    const tid = t ? t.id : '';
    switch (m) {
      case 'mimeFejl': return perfFail(p.id, 'mime');
      case 'tegnFejl': return perfFail(p.id, 'tegn') + perfFail(p.id, 'blind');
      case 'roastet': return n0(st.roasts, p.id);
      case 'kraft': return powerCount(p.id);
      case 'holdFrosset': return n0(st.frozen, tid);
      case 'holdSabotoer': return n0(st.harmGiven, tid);
      case 'holdOffer': return n0(st.harmTaken, tid);
      case 'holdForbrug': return n0(st.spent, tid);
      case 'holdTabt': return n0(st.lost, tid);
      case 'holdTjent': return n0(st.earned, tid);
      case 'holdFejlStreak': { const v = n0(st.maxFail, tid); return v >= 2 ? v : 0; }
      case 'stemmer': return votesFor(p.id);
      case 'historie': return storiesFor(p);
      case 'finaleNej': return n0(st.finaleNej, tid);
      case 'finaleVinder': return s.finale && s.finale.winner === tid ? 1 : 0;
      case 'gaaden': return s.finale && s.finale.kind === 'person' && s.finale.pid === p.id ? 1 : 0;
      case 'alle': return 1;
      default:
        if (m && m.startsWith('fakta:')) { const f = m.slice(6); const v = f === 'linje' ? p.line : p.facts && p.facts[f]; return v && String(v).trim() ? 1 : 0; }
        return 0;
    }
  }

  aw.assignPrizes = function () {
    const cats = (GG.data('priser') || []).slice();
    const players = S().players.slice();
    const left = new Set(players.map((p) => p.id));
    const usedCats = new Set();
    const out = {};
    const give = (p, c) => {
      left.delete(p.id); usedCats.add(c.id);
      const t = GG.teamOf(p.id);
      const vars = Object.assign({}, GG.baseVars(), factVars(p), { v: metric(c.metric, p), hold: t ? t.name : '' });
      out[p.id] = { pid: p.id, id: c.id, navn: c.navn, roast: pickTpl(c.roasts, vars) };
    };
    // 1) Statistik-priser: højeste værdi vinder (kun hvis > 0)
    cats.filter((c) => !c.metric.startsWith('fakta:') && c.metric !== 'alle').forEach((c) => {
      if (usedCats.has(c.id)) return;
      const cand = players.filter((p) => left.has(p.id));
      const r = maxBy(cand, (p) => metric(c.metric, p));
      if (r && r.v > 0) give(r.item, c);
    });
    // 2) Fakta-priser til dem, der mangler (personens egne svar)
    U.shuffle(players.filter((p) => left.has(p.id))).forEach((p) => {
      const c = U.shuffle(cats.filter((x) => x.metric.startsWith('fakta:') && !usedCats.has(x.id))).find((x) => metric(x.metric, p) > 0);
      if (c) give(p, c);
    });
    // 3) Generiske priser
    players.filter((p) => left.has(p.id)).forEach((p) => {
      const c = U.shuffle(cats.filter((x) => x.metric === 'alle' && !usedCats.has(x.id)))[0];
      if (c) give(p, c);
      else { left.delete(p.id); out[p.id] = { pid: p.id, id: 'reserve-' + p.id, navn: GG.tt('prisReserve', { navn: p.name }), roast: '' }; }
    });
    // Rækkefølge: generiske først, de sjoveste statistik-priser til sidst
    const order = (x) => { const c = cats.find((k) => k.id === x.id); return !c ? 0 : c.metric === 'alle' ? 1 : c.metric.startsWith('fakta:') ? 2 : 3; };
    return U.shuffle(Object.values(out)).sort((a, b) => order(a) - order(b));
  };

  function ensure() {
    const s = S();
    if (!s.awards || !s.awards.cards) {
      s.awards = { cards: aw.buildCards(), prizes: aw.assignPrizes(), ci: 0, pi: 0 };
      GG.save();
    }
    return s.awards;
  }
  const figs = (pids, scale, cls) => pids.map(GG.player).filter(Boolean).map((p) => GG.sprites.figureImg(p.look, scale, cls)).join('');

  /* ---------- Scene: Aftenens højdepunkter ---------- */
  GG.scenes.hoejdepunkter = {
    async enter() {
      const s = S();
      GG.hud.show(false);
      const a = ensure();
      if (a.ci === 0) await GG.banner(GG.t('hlBanner'), GG.t('hlBanner2'), 2600);
      for (; a.ci < a.cards.length; a.ci++) {
        const c = a.cards[a.ci];
        GG.sfx('afsloer');
        GG.scroll.open(`<div class="hl-count">${GG.t('hlTaeller', { i: a.ci + 1, n: a.cards.length })}</div>
          <div class="hl-card"><div class="hl-ikon">${c.ikon || '⭐'}</div><h2>${c.titel}</h2><div class="hl-big">${U.esc(c.big)}</div>
          ${c.who ? `<div class="hl-who">${figs(c.who.pids, 6, 'bob')}<div class="nm">${U.esc(c.who.name)}</div></div>` : ''}
          <p class="center">${c.tekst}</p>${c.roast ? `<div class="quip roast"><span class="tag">🔥 ${GG.t('roastMaerke')}</span><span class="txt">${c.roast}</span></div>` : ''}</div>
          <div class="row-btns"><button class="btn gold" data-choice="ok" data-space>${a.ci < a.cards.length - 1 ? GG.t('hlNaeste') : GG.t('hlVidere')} <span class="key">␣</span></button></div>`, { size: 'wide' });
        GG.fx.burst(240, 90, GG.data('burstColors'), 40);
        await GG.waitChoice();
        GG.save();
      }
      await GG.scroll.close();
      void s;
      GG.go('priser');
    },
  };

  /* ---------- Scene: Prisuddeling ---------- */
  GG.scenes.priser = {
    async enter() {
      GG.hud.show(false);
      const a = ensure();
      if (a.pi === 0) await GG.banner(GG.t('prisBanner'), GG.t('prisBanner2'), 2600);
      for (; a.pi < a.prizes.length; a.pi++) {
        const pr = a.prizes[a.pi];
        const p = GG.player(pr.pid);
        if (!p) continue;
        const t = GG.teamOf(p.id);
        const head = `<div class="hl-count">${GG.t('prisTaeller', { i: a.pi + 1, n: a.prizes.length })}</div><div class="sub">${GG.t('prisFor')}</div><h2 class="pris-navn">🏆 ${pr.navn}</h2>`;
        const c = GG.scroll.open(`${head}<div class="trommer">${GG.t('prisTrommer')}</div>`, { size: 'wide' });
        GG.sfx('chance');
        await GG.wait(1400);
        void c;
        GG.sfx('fanfare');
        GG.scroll.set(`${head}<div class="pris-vinder">${GG.sprites.figureImg(p.look, 10, 'bob')}<div><div class="who">${U.esc(p.name)}</div>${t ? `<div class="small"><span class="swatch" style="background:${t.color}"></span> ${U.esc(t.name)}</div>` : ''}</div></div>
          ${pr.roast ? `<div class="quip roast"><span class="tag">🔥 ${GG.t('roastMaerke')}</span><span class="txt">${pr.roast}</span></div>` : ''}
          <div class="row-btns"><button class="btn gold" data-choice="ok" data-space>${a.pi < a.prizes.length - 1 ? GG.t('prisNaeste') : GG.t('prisVidere')} <span class="key">␣</span></button></div>`);
        GG.fx.burst(240, 80, GG.data('burstColors'), 70);
        await GG.waitChoice();
        GG.save();
      }
      await GG.scroll.close();
      GG.go('slut');
    },
  };

  /* ---------- Scene: Vinderen med Den Gyldne Sut + slutrulle ---------- */
  GG.scenes.slut = {
    async enter() {
      const s = S();
      GG.hud.show(false);
      GG.world.highlight = [];
      await GG.banner(GG.t('slutBanner'), GG.t('slutBanner2'), 2600);
      const sorted = s.teams.slice().sort((a, b) => b.score - a.score);
      const winner = sorted[0];
      const r = GG.roast.event('slut', winner);
      const sutTeam = s.finale && s.finale.winner ? GG.teamById(s.finale.winner) : null;
      const top = sorted.slice(0, 3);
      const podiumOrder = top.length === 3 ? [top[1], top[0], top[2]] : top;
      const heights = { 0: 150, 1: 105, 2: 75 };
      ui().innerHTML = `<div class="scene-center slut-scene winner-show">
        <div class="sut-stage${sutTeam ? '' : ' no-sut'}"><div class="sut-rays"></div><div class="sut-big">${GG.pixel.img('gyldenSut', 11)}</div></div>
        <div class="big-title win-title">${GG.t('vinderTitel', { hold: winner.name })}</div>
        <div class="win-figs">${GG.teamPlayers(winner).map((p, i) => `<div class="${i % 2 ? 'bob2' : 'bob'}">${GG.sprites.figureImg(p.look, 8)}<div class="nm">${U.esc(p.name)}</div></div>`).join('')}</div>
        <div class="panel paper-tex win-panel">
          ${sutTeam ? `<div class="center">${GG.t('slutSutLinje', { hold: sutTeam.name, sut: GG.tt('sutNavn') })}</div>` : `<div class="center dim">${GG.t('slutIngenSut', { sut: GG.tt('sutNavn') })}</div>`}
          ${GG.roast.html(r)}
          <div class="podium small-podium">${podiumOrder.map((t) => { const place = sorted.indexOf(t); return `<div class="place"><div>${GG.teamPlayers(t).map((p) => GG.sprites.figureImg(p.look, 3)).join('')}</div><h3>${U.esc(t.name)}</h3><div class="block" style="height:${heights[place]}px;background:${t.color}">${t.score}</div></div>`; }).join('')}</div>
          ${sorted.slice(3).map((t, i) => `<div class="center small">${i + 4}. ${U.esc(t.name)} – ${t.score}</div>`).join('')}
          <div class="row-btns"><button class="btn gold" id="credits" data-space>${GG.t('slutrulleKnap')} <span class="key">␣</span></button></div>
        </div></div>`;
      GG.sfx('sejr');
      for (let i = 0; i < 6; i++) setTimeout(() => GG.fx.burst(60 + Math.random() * 360, 40 + Math.random() * 120, GG.data('burstColors'), 90), i * 450);
      ui().querySelector('#credits').onclick = () => GG.scenes.slut.credits();
    },

    credits() {
      const s = S();
      const prizes = (s.awards && s.awards.prizes) || [];
      const prizeOf = (pid) => (prizes.find((x) => x.pid === pid) || {}).navn || '';
      const lines = (GG.data('slutrulle') || []).map((l) => `<div class="cr-line">${U.fill(l, GG.baseVars())}</div>`).join('');
      const people = s.order.map((i) => s.teams[i]).map((t) => `<div class="cr-team" style="--tc:${t.color}"><h3>${U.esc(t.name)}</h3>
        ${GG.teamPlayers(t).map((p) => `<div class="cr-p">${GG.sprites.figureImg(p.look, 7)}<div><div class="nm">${U.esc(p.name)}</div><div class="pr">${prizeOf(p.id)}</div></div></div>`).join('')}</div>`).join('');
      const narr = (GG.data('narrators') || []).map((n) => `<div class="cr-p">${GG.pixel.img(n.sprite, 5)}<div class="nm">${U.esc(n.name)}</div></div>`).join('');
      ui().innerHTML = `<div class="credits"><div class="roll">
          <div class="cr-title">${U.esc(GG.theme.meta.spilnavn)}</div><div class="cr-sub">${U.esc(GG.theme.meta.undertitel)}</div>
          <div class="cr-head">${GG.t('slutrulleMedvirkende')}</div>${people}
          <div class="cr-head">${GG.t('slutrulleFigurer')}</div><div class="cr-narr">${narr}</div>
          <div class="cr-boss">${GG.pixel.img('ludvigTrone', 10)}<div class="nm">${GG.t('slutrulleBoss')}</div></div>
          ${lines}<div class="cr-sut">${GG.pixel.img('gyldenSut', 8)}</div><div class="cr-end">${GG.t('slutrulleSlut')}</div>
        </div>
        <div class="cr-btns row-btns"><button class="btn gold" id="again">${GG.t('igenSammeHold')}</button><button class="btn" id="newGame" data-space>${GG.t('nytSpil')} <span class="key">␣</span></button></div></div>`;
      const roll = ui().querySelector('.roll');
      requestAnimationFrame(() => {
        const h = roll.scrollHeight;
        const dur = Math.max(18, Math.round(h / 90));
        roll.style.setProperty('--h', h + 'px');
        roll.style.animationDuration = dur + 's';
        roll.classList.add('go');
      });
      GG.sfx('fanfare');
      ui().querySelector('#again').onclick = () => {
        s.players.forEach((p) => { p.powerAct = null; });
        const keep = { settings: s.settings, players: s.players };
        GG.state = GG.createState();
        Object.assign(GG.state, keep);
        GG.go('teams');
      };
      ui().querySelector('#newGame').onclick = () => {
        const settings = s.settings;
        GG.state = GG.createState();
        GG.state.settings = settings;
        GG.go('setup');
      };
    },
  };
})(window.GG);
