/* Udfordringerne fra etape 2. Registreres i GG.challenges og trækkes tilfældigt sammen med etape 1's,
   uden gentagelser (ch.choose vælger blandt de mindst brugte typer). Indhold (sange, udsagn, opgaver …)
   ligger i temaerne og i themes/indhold-da.js; brugt indhold huskes i state.usedFacts med et præfiks. */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const U = GG.util;
  const ch = GG.challenges;
  const { header, judgeButtons, judge, timed, used, mark, val, others } = ch.util;
  const S = () => GG.state;

  /* Ubrugt element fra en liste (starter forfra, når alt er brugt) */
  function fresh(list, idOf) {
    let pool = list.filter((x) => !used(idOf(x)));
    if (!pool.length) {
      S().usedFacts = S().usedFacts.filter((id) => !list.some((x) => idOf(x) === id));
      pool = list.slice();
    }
    return pool.length ? U.pick(pool) : null;
  }
  const names = (ps) => ps.map((p) => p.name).join(' & ');
  const okBtns = (okKey, failKey) => `<div class="row-btns"><button class="btn good" data-choice="ok" data-space>${GG.t(okKey || 'gaettet')} <span class="key">␣</span></button><button class="btn bad" data-choice="fail">${GG.t(failKey || 'opgiv')}</button></div>`;
  async function untilDone(seconds) {
    const r = await timed(seconds);
    if (r === 'ok') return true;
    if (r === 'fail') return false;
    GG.scroll.content().querySelector('.row-btns').outerHTML = judgeButtons();
    return judge();
  }

  /* ---------- Nynne-bunkeren ---------- */
  function songs(team) {
    const favs = [];
    S().players.forEach((p) => {
      const v = val(p, 'sang');
      if (v && !used(p.id + ':sang') && !used('sang:' + v.toLowerCase())) favs.push({ id: p.id + ':sang', t: v, fav: true });
    });
    const bank = GG.dataAll('sangBank').filter((x) => !used('sang:' + x.t.toLowerCase())).map((x) => ({ id: 'sang:' + x.t.toLowerCase(), t: x.t, k: x.k }));
    return { favs, bank };
  }
  ch.nynne = {
    feasible: (team) => GG.teamPlayers(team).length >= 2 && (songs(team).favs.length + songs(team).bank.length > 0),
    async run(team) {
      const { favs, bank } = songs(team);
      const song = favs.length && (Math.random() < 0.4 || !bank.length) ? U.pick(favs) : U.pick(bank);
      mark(song.id); mark('sang:' + song.t.toLowerCase());
      const ps = GG.teamPlayers(team);
      const nynner = U.pick(ps);
      const gaettere = names(ps.filter((p) => p !== nynner));
      GG.scroll.open(`${header('nynne', team)}<div class="fact-card">${GG.t('nynneInstruks', { nynner: nynner.name, gaettere })}</div>
        <div class="row-btns"><button class="btn gold" data-choice="go" data-space>${GG.t('nynneKlar', { nynner: nynner.name })} <span class="key">␣</span></button></div>`, { size: 'wide' });
      await GG.waitChoice();
      const title = `${U.esc(song.t)}${song.k ? `<br><span class="dim small">${U.esc(song.k)}</span>` : ''}`;
      GG.scroll.set(`${header('nynne', team)}<div class="sub">${GG.t('nynneKun', { nynner: nynner.name })}</div>
        <div class="fact-card">${title}${song.fav ? `<div class="small dim">${GG.t('nynneFav')}</div>` : ''}</div><div class="timer">3</div>`);
      await GG.clock.countdown(3, GG.scroll.content().querySelector('.timer')).done;
      GG.scroll.set(`${header('nynne', team)}<div class="answer">${GG.t('nynneVendOm', { gaettere })}</div><div class="timer">60</div>${okBtns()}`);
      const r = await timed(60);
      const c = GG.scroll.content();
      c.querySelector('.timer').outerHTML = `<div class="answer">${GG.t('nynneVar', { v: song.t })}</div>`;
      GG.sfx('afsloer');
      if (r === 'ok' || r === 'fail') { await GG.wait(1400); return { ok: r === 'ok', type: 'nynne', subject: nynner }; }
      c.querySelector('.row-btns').outerHTML = judgeButtons();
      return { ok: await judge(), type: 'nynne', subject: nynner };
    },
  };

  /* ---------- Blind tegning ---------- */
  ch.blind = {
    feasible: (team) => GG.teamPlayers(team).length >= 2 && GG.dataAll('blindMotiver').length > 0,
    async run(team) {
      const m = fresh(GG.dataAll('blindMotiver'), (x) => 'blind:' + x);
      mark('blind:' + m);
      const ps = U.shuffle(GG.teamPlayers(team));
      const tegner = ps[0];
      const guides = ps.slice(1);
      const v = { tegner: tegner.name, guide: names(guides) };
      const venstre = ch.useVenstre(team);
      GG.scroll.open(`${header('blind', team)}<div class="fact-card prep">${GG.t('blindInstruks', v)}</div>${venstre}
        <div class="row-btns"><button class="btn gold" data-choice="go" data-space>${GG.t('blindKlar', v)} <span class="key">␣</span></button></div>`, { size: 'wide' });
      await GG.waitChoice();
      GG.scroll.set(`${header('blind', team)}<div class="sub">${GG.t('blindKun', v)}</div><div class="fact-card">${U.esc(m)}</div><div class="timer">5</div>`);
      await GG.clock.countdown(5, GG.scroll.content().querySelector('.timer')).done;
      GG.scroll.set(`${header('blind', team)}<div class="answer">${GG.t('blindTegn', v)}</div><div class="timer">75</div>
        <div class="row-btns"><button class="btn gold" data-choice="stop" data-space>${GG.t('blindStop')} <span class="key">␣</span></button></div>`);
      await timed(75);
      const c = GG.scroll.content();
      c.querySelector('.timer').outerHTML = `<div class="sub">${GG.t('blindGaet', v)}</div><div class="answer">${GG.t('blindVar', { v: m })}</div>`;
      c.querySelector('.row-btns').outerHTML = judgeButtons();
      GG.sfx('afsloer');
      return { ok: await judge(), type: 'blind', subject: tegner };
    },
  };

  /* ---------- Kildefeltet (Professor Peer-Review) ---------- */
  const KILDE_N = 3;
  ch.kilde = {
    feasible: () => GG.dataAll('kildeUdsagn').length >= KILDE_N,
    async run(team) {
      const all = GG.dataAll('kildeUdsagn');
      let pool = all.filter((x) => !used('kilde:' + x.t));
      if (pool.length < KILDE_N) pool = all.slice();
      const qs = U.shuffle(pool).slice(0, KILDE_N);
      qs.forEach((x) => mark('kilde:' + x.t));
      const prof = (GG.data('narrators') || []).find((n) => n.id === 'professor') || {};
      const side = `<div class="presenter">${prof.sprite ? GG.pixel.img(prof.sprite, 7, null, 'bob') : ''}<div class="kname">${U.esc(prof.name || '')}</div></div>`;
      let hits = 0;
      for (let i = 0; i < qs.length; i++) {
        const q = qs[i];
        const top = `${header('kilde', team)}<div class="sub">${GG.t('kildeNr', { i: i + 1, n: qs.length, r: hits })}</div>
          <div class="with-presenter">${side}<div class="fact-card"><span class="dim small">${GG.t('kildeUndersoegelse')}</span><br>${U.esc(q.t)}</div></div>`;
        (i === 0 ? GG.scroll.open : GG.scroll.set)(`${top}<div class="timer">20</div>
          <div class="row-btns"><button class="btn good" data-choice="aegte">${GG.t('kildeAegte')}</button><button class="btn bad" data-choice="falsk">${GG.t('kildeOpdigtet')}</button></div>`, { size: 'wide' });
        const r = await timed(20);
        const right = (r === 'aegte' && q.ok) || (r === 'falsk' && !q.ok);
        if (right) { hits++; GG.sfx('klaret'); GG.fx.burst(240, 120, GG.data('burstColors'), 25); } else GG.sfx('ikkeKlaret');
        GG.scroll.set(`${top}<div class="result-big ${q.ok ? 'good' : 'bad'} small">${q.ok ? GG.t('kildeVarAegte') : GG.t('kildeVarOpdigtet')}</div>
          <div class="answer">${right ? GG.t('kildeRigtigt') : GG.t('kildeForkert')}</div>
          <div class="row-btns"><button class="btn" data-choice="ok" data-space>${GG.t('videre')} <span class="key">␣</span></button></div>`);
        await GG.waitChoice();
      }
      return { ok: hits >= 2, type: 'kilde', points: null, label: GG.t('kildeResultat', { n: hits, m: qs.length }) };
    },
  };

  /* ---------- Grinchens nat: ét hold vælger i hemmelighed – stjæl et smil eller læg en fælde ---------- */
  function aheadOf(team) {
    const s = S();
    let id = team.pos;
    const steps = U.int(2, 3);
    for (let k = 0; k < steps; k++) {
      const n = GG.world.nodeById(id);
      if (!n || !n.next.length) break;
      const nid = U.pick(n.next);
      if (nid === s.board.goal) break;
      id = nid;
    }
    return id === team.pos ? null : id;
  }
  ch.grinch = {
    feasible: () => S().teams.length >= 2,
    async run(team) {
      const s = S();
      const opps = s.teams.filter((t) => t !== team);
      GG.scroll.open(`${header('grinch', team)}<div class="fact-card">${GG.t('grinchLuk', { hold: team.name })}</div>
        <div class="row-btns"><button class="btn gold" data-choice="go" data-space>${GG.t('grinchLukKnap')} <span class="key">␣</span></button></div>`, { size: 'wide' });
      await GG.waitChoice();
      GG.sfx('nat');
      GG.scroll.set(`<div class="night">${header('grinch', team)}<div class="sub">${GG.t('grinchValg', { hold: team.name })}</div>
        <div class="shop-label">${GG.t('grinchStjael')}</div><div class="row-btns">${opps.map((t) => `<button class="btn bad" data-choice="s:${t.id}" ${t.score ? '' : 'disabled'}>${U.esc(t.name)} <span class="small">(${t.score})</span></button>`).join('')}</div>
        <div class="shop-label">${GG.t('grinchFaelde')}</div><div class="row-btns">${opps.map((t) => `<button class="btn alt" data-choice="f:${t.id}">${U.esc(t.name)}</button>`).join('')}</div>
        <div class="timer">10</div><div class="row-btns"><button class="btn ghost" data-choice="none">${GG.t('grinchIntet')}</button></div></div>`);
      const c = await timed(10);
      let stolenFrom = null;
      if (typeof c === 'string' && c.startsWith('s:')) {
        const t = GG.teamById(c.slice(2));
        if (!GG.items.blocked(t)) {
          const n = -GG.addScore(t, -1, { ignoreShield: true });
          if (n) GG.addScore(team, n);
          if (GG.stats) GG.stats.harm(team, t, 'nat', false);
          stolenFrom = { t, n };
        } else {
          if (GG.stats) GG.stats.harm(team, t, 'nat', true);
          stolenFrom = { t, n: 0, blocked: true };
        }
      } else if (typeof c === 'string' && c.startsWith('f:')) {
        const t = GG.teamById(c.slice(2));
        const node = aheadOf(t);
        if (node != null) s.traps.push({ node, by: team.id });
      }
      GG.scroll.set(`<div class="night"><h2>${GG.t('grinchAabn')}</h2><p class="center">${GG.t('grinchAabnTekst')}</p>
        <div class="row-btns"><button class="btn" data-choice="ok" data-space>${GG.t('grinchAabnKnap')} <span class="key">␣</span></button></div></div>`);
      await GG.waitChoice();
      if (stolenFrom) GG.toast(stolenFrom.blocked ? GG.t('grinchToastSkjold', { hold: stolenFrom.t.name }) : GG.t('grinchToast', { hold: stolenFrom.t.name }), 5000);
      return { ok: true, type: 'grinch', noJudge: true };
    },
  };

  /* ---------- Hemmelig mission ---------- */
  ch.mission = {
    feasible: (team) => others(team).length >= 1 && GG.dataAll('missioner').length > 0,
    async run(team) {
      const agent = U.pick(GG.teamPlayers(team));
      const target = U.pick(others(team));
      const tpl = fresh(GG.dataAll('missioner'), (x) => 'mis:' + x);
      mark('mis:' + tpl);
      const ord = fresh(GG.dataAll('missionOrd'), (x) => 'ord:' + x) || '…';
      mark('ord:' + ord);
      const text = U.fill(tpl, { navn: target.name, ord });
      GG.scroll.open(`${header('mission', team)}<div class="fact-card">${GG.t('missionVend', { navn: agent.name })}</div>
        <div class="row-btns"><button class="btn gold" data-choice="go" data-space>${GG.t('missionKlarKnap', { navn: agent.name })} <span class="key">␣</span></button></div>`, { size: 'wide' });
      await GG.waitChoice();
      GG.sfx('mission');
      GG.scroll.set(`${header('mission', team)}<div class="sub">${GG.t('missionVis', { navn: agent.name })}</div><div class="fact-card">${text}</div>
        <div class="small center dim">${GG.t('missionFrist')}</div><div class="timer">5</div>`);
      await GG.clock.countdown(5, GG.scroll.content().querySelector('.timer')).done;
      S().missions.push({ pid: agent.id, team: team.id, text, round: S().round });
      GG.scroll.set(`${header('mission', team)}<div class="answer">${GG.t('missionGemt')}</div>
        <div class="row-btns"><button class="btn" data-choice="ok" data-space>${GG.t('videre')} <span class="key">␣</span></button></div>`);
      await GG.waitChoice();
      return { ok: true, type: 'mission', noJudge: true };
    },
  };

  /* ---------- Lynrunden: 30 sek., så mange spørgsmål som muligt ---------- */
  const LR_FACTS = { sigertit: 'lrSigerTit', dumkoeb: 'lrDumKoeb', god: 'lrGod', daarlig: 'lrDaarlig' };
  function factQuestions(team, max) {
    const out = [];
    const everyone = S().players;
    U.shuffle(others(team)).forEach((p) => Object.keys(LR_FACTS).forEach((f) => {
      const v = val(p, f);
      if (v && !used(p.id + ':' + f)) out.push({ id: p.id + ':' + f, p, f, v });
    }));
    return U.shuffle(out).slice(0, max).map((x) => {
      const wrong = U.shuffle(everyone.filter((p) => p !== x.p)).slice(0, 3).map((p) => p.name);
      return { id: x.id, q: GG.tt(LR_FACTS[x.f], { v: x.v }), a: x.p.name, f: wrong };
    });
  }
  function quizPool() {
    const cats = GG.duel.categories();
    return cats.reduce((a, k) => a.concat(k.q), []).filter((q) => GG.quiz.wrong(q) && !S().usedQuiz.includes(q.q));
  }
  ch.lynrunde = {
    feasible: () => quizPool().length >= 6,
    async run(team) {
      const facts = factQuestions(team, 2);
      const qs = U.shuffle(quizPool()).slice(0, 14);
      facts.forEach((f, i) => qs.splice(2 + i * 4, 0, f));
      GG.scroll.open(`${header('lynrunde', team)}<div class="fact-card prep">${GG.t('lrInstruks')}</div>
        <div class="row-btns"><button class="btn gold" data-choice="go" data-space>${GG.t('lrStart')} <span class="key">␣</span></button></div>`, { size: 'wide' });
      await GG.waitChoice();
      const c = GG.scroll.set(`${header('lynrunde', team)}<div class="lr-top"><div class="timer">30</div></div><div class="lr-q"></div>`);
      const clock = GG.clock.countdown(30, c.querySelector('.timer'));
      let over = false;
      clock.done.then(() => (over = true));
      let right = 0, answered = 0;
      for (let i = 0; i < qs.length && !over; i++) {
        const q = qs[i];
        if (q.id) mark(q.id); else S().usedQuiz.push(q.q);
        const p = GG.quiz.prep(q);
        const box = c.querySelector('.lr-q');
        box.innerHTML = `<div class="sub">${GG.t('lrNr', { i: i + 1, r: right })}</div><div class="fact-card prep">${U.esc(q.q)}</div>${GG.quiz.html(p, true)}
          <div class="row-btns">${GG.quiz.kildeButtons([team])}<button class="btn ghost small" data-choice="spring">${GG.t('lrSpring')}</button></div>`;
        GG.quiz.setActive(box, p);
        const w = GG.waitChoice();
        const r = await Promise.race([w, clock.done.then(() => 'tid')]);
        GG.quiz.setActive(null);
        if (r === 'tid') { w.cancel(); break; }
        if (r === 'spring') continue;
        answered++;
        const chosen = +String(r).slice(1);
        const ok = chosen === p.right;
        if (ok) { right++; GG.sfx('klaret'); } else GG.sfx('ikkeKlaret');
        GG.quiz.reveal(box, p, chosen);
        await GG.wait(ok ? 450 : 900);
      }
      clock.stop();
      GG.sfx('tid');
      const points = Math.min(4, Math.floor(right / 2));
      return { ok: points >= 2, type: 'lynrunde', points, of: 4, label: GG.t('lrResultat', { n: right, m: answered }) };
    },
  };

  /* ---------- Fysiske opgaver ---------- */
  ch.fysisk = {
    feasible: () => GG.dataAll('fysiskeOpgaver').length > 0,
    async run(team) {
      const o = fresh(GG.dataAll('fysiskeOpgaver'), (x) => 'opg:' + x.t);
      mark('opg:' + o.t);
      const navn = (U.pick(others(team)) || U.pick(S().players)).name;
      const sek = o.sek || 45;
      GG.scroll.open(`${header('fysisk', team)}<div class="sub">${GG.t('fysKat_' + (o.kat || 'bevaeg'))}</div>
        <div class="fact-card">${U.fill(o.t, Object.assign({ navn, hold: team.name }, GG.baseVars()))}</div>
        <div class="timer">${sek}</div>${okBtns('fysKlaret', 'opgiv')}`, { size: 'wide' });
      return { ok: await untilDone(sek), type: 'fysisk' };
    },
  };

  /* ---------- Gløggbaren (alkoholfri, hvis drikke-elementer er slået fra) ---------- */
  ch.bar = {
    feasible: () => GG.dataAll(S().settings.drinks ? 'barMed' : 'barUden').length > 0,
    async run(team) {
      const med = !!S().settings.drinks;
      const o = fresh(GG.dataAll(med ? 'barMed' : 'barUden'), (x) => 'bar:' + x);
      mark('bar:' + o);
      const navn = (U.pick(others(team)) || U.pick(S().players)).name;
      GG.scroll.open(`${header('bar', team)}<div class="sub">${GG.t(med ? 'barMedSub' : 'barUdenSub')}</div>
        <div class="fact-card">${U.fill(o, Object.assign({ navn, hold: team.name }, GG.baseVars()))}</div>
        <div class="gear small">${GG.t('praemieLinje')}</div><div class="timer">45</div>${okBtns('fysKlaret', 'opgiv')}`, { size: 'wide' });
      return { ok: await untilDone(45), type: 'bar', prize: true };
    },
  };

  ch.TYPES.push('nynne', 'blind', 'kilde', 'grinch', 'mission', 'lynrunde', 'fysisk', 'bar');
})(window.GG);
