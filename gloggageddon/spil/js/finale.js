/* FINALEN: Nissens gåde.
   Svaret er én af spillerne (med nok fakta: spm. 14 "helt dit eget", andre fakta, flertal i "Hvem i selskabet",
   historier om personen) – ellers en reserve-gåde fra temaet (et ord eller en ting).
   Gåden er 3–4 rimede, vage linjer (skabeloner i temaet). Hints er personens fakta – det vageste først, spm. 14 sidst.
   Hints efter placering: nr. 1 får 3, nr. 2 får 2, resten 1. Hver Hint-kupon giver +1. Et nyt hint hvert 45. sekund,
   de bedst placerede hold først. Buzzer: hvert hold har en tast (1–6). Forkert svar = "NEJ!" og 30 sekunders frys.
   Rigtigt svar = Den Gyldne Sut. Svaret vises ALDRIG i spillederpanelet. */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const U = GG.util;
  const S = () => GG.state;
  const fin = (GG.finale = { forceReserve: false, HINT_EVERY: 45, FREEZE: 30, HINT_SHOW: 10, LAST_CHANCE: 60 });

  const VOTE_FIELDS = ['hvemSent', 'hvemOverlever', 'hvemHemmelig', 'hvemTelefon'];
  /* Fra vagt til tydeligt. 'unik' (spm. 14) kommer altid sidst. */
  const HINT_ORDER = ['ret', 'film', 'sang', 'tal', 'god', 'daarlig', 'dumkoeb', 'apoMed', 'apoDoed', 'vane', 'job', 'sigertit', 'hemmelig', 'pinlig', 'vote', 'historie', 'linje'];
  const MIN_FACTS = 4; // ud over spm. 14

  const val = (p, f) => { const v = f === 'linje' ? p.line : p.facts && p.facts[f]; return v && String(v).trim() ? String(v).trim().replace(/\s*\.+$/, '') : null; };
  const normName = (s) => String(s || '').trim().toLowerCase();
  const sameName = (p, v) => { const a = normName(p.name), b = normName(v); return !!b && (a === b || a.split(' ')[0] === b.split(' ')[0]); };

  /* ---------- Fuzzy match ---------- */
  fin.norm = (s) => String(s || '').trim().toLowerCase()
    .replace(/^(en|et|den|det|de|the|a)\s+/, '')
    .replace(/æ/g, 'ae').replace(/ø/g, 'oe').replace(/å/g, 'aa')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
  function lev(a, b) {
    const m = a.length, n = b.length;
    if (!m) return n; if (!n) return m;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  }
  /* Ignorerer store/små bogstaver, accenter og mellemrum, tillader 1–2 tastefejl og bruger alias-listen. */
  fin.matches = function (input, answers) {
    const a = fin.norm(input);
    if (!a) return false;
    return answers.some((x) => {
      const b = fin.norm(x);
      if (!b) return false;
      const tol = b.length <= 3 ? 0 : b.length <= 6 ? 1 : 2;
      return lev(a, b) <= tol;
    });
  };

  /* ---------- Fakta om en person ---------- */
  function voteHints(p) {
    const tally = GG.roast.votes();
    const out = [];
    VOTE_FIELDS.forEach((f) => {
      const m = tally[f];
      if (!m || !m[p.id] || m[p.id] < 2) return;
      const best = Math.max.apply(null, Object.values(m));
      const tied = Object.values(m).filter((c) => c === best).length;
      if (m[p.id] === best && tied === 1) out.push(GG.data('udsagn')[f]);
    });
    return out;
  }
  function stories(p) {
    return S().players.filter((a) => a.id !== p.id && sameName(p, a.facts && a.facts.historieNavn) && val(a, 'historie')).map((a) => val(a, 'historie'));
  }
  /* Ordnet liste af hint-HTML (uden spm. 14) */
  fin.personFacts = function (p) {
    const out = [];
    HINT_ORDER.forEach((k) => {
      if (k === 'vote') voteHints(p).forEach((v) => out.push(GG.t('fh_vote', { v })));
      else if (k === 'historie') stories(p).forEach((v) => out.push(GG.t('fh_historie', { v })));
      else if (k === 'tal') { const v = val(p, 'tal'), om = val(p, 'talom'); if (v && om) out.push(GG.t('fh_tal', { v, om })); }
      else { const v = val(p, k); if (v) out.push(GG.t('fh_' + k, { v })); }
    });
    return out;
  };
  fin.candidates = () => S().players.filter((p) => val(p, 'unik') && fin.personFacts(p).length >= MIN_FACTS);

  /* Vælg n hints fra listen, jævnt fordelt (så stigningen i tydelighed bevares) */
  function spread(list, n) {
    if (list.length <= n) return list.slice();
    if (n <= 1) return list.slice(0, n);
    const idx = new Set();
    for (let i = 0; i < n; i++) idx.add(Math.round((i * (list.length - 1)) / (n - 1)));
    return Array.from(idx).sort((a, b) => a - b).map((i) => list[i]);
  }

  /* ---------- Opsætning ---------- */
  fin.placement = () => S().teams.slice().sort((a, b) => b.score - a.score || S().order.indexOf(S().teams.indexOf(a)) - S().order.indexOf(S().teams.indexOf(b)));
  fin.setup = function () {
    const s = S();
    if (s.finale && s.finale.v === 3) return s.finale;
    const place = fin.placement();
    const quota = {}, kupon = {}, given = {}, frozen = {};
    place.forEach((t, i) => {
      kupon[t.id] = (t.inv && t.inv.hint) || 0;
      if (t.inv) t.inv.hint = 0; // kuponerne indløses nu
      quota[t.id] = (i === 0 ? 3 : i === 1 ? 2 : 1) + kupon[t.id];
      given[t.id] = 0;
      frozen[t.id] = 0;
    });
    const maxQ = Math.max.apply(null, Object.values(quota));
    const queue = [];
    for (let r = 0; r < maxQ; r++) place.forEach((t) => { if (quota[t.id] > r) queue.push(t.id); });
    const keys = {};
    s.order.forEach((ti, i) => { keys[s.teams[ti].id] = String(i + 1); });

    const f = { v: 3, quota, kupon, given, frozen, queue, keys, t: 0, lastHint: 0, winner: null, done: false, introDone: false, finalStart: null };
    const cands = fin.forceReserve ? [] : fin.candidates();
    if (cands.length) {
      const p = U.pick(cands);
      const facts = fin.personFacts(p);
      let pre = spread(facts, maxQ - 1);
      if (pre.length < maxQ - 1) pre.push(GG.t('fh_bogstaver', { v: p.name.trim().split(' ')[0].length }));
      f.kind = 'person';
      f.pid = p.id;
      f.hints = pre.concat([GG.t('fh_unik', { v: val(p, 'unik') })]);
      const rim = U.shuffle(GG.data('finaleRim') || []).slice(0, 2);
      f.lines = [].concat.apply([], rim).map((l) => U.fill(l, GG.baseVars()));
    } else {
      const bank = GG.data('reserveGaader') || [];
      const used = s.usedFacts || [];
      let pool = bank.map((g, i) => i).filter((i) => !used.includes('gaade:' + i));
      if (!pool.length) pool = bank.map((g, i) => i);
      const ri = U.pick(pool);
      const g = bank[ri];
      used.push('gaade:' + ri);
      f.kind = 'reserve';
      f.rid = ri;
      const w = g.svar.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ]/g, '').length; // tæl de rigtige bogstaver (æ, ø, å tæller som ét)
      f.hints = g.hints.map((h) => U.esc(h)).concat([GG.t('fh_ordBogstaver', { v: w }), GG.t('fh_ordForbogstav', { v: g.svar.trim()[0].toUpperCase() })]);
      f.lines = g.rim.slice();
    }
    s.finale = f;
    GG.save();
    return f;
  };
  function answerOf(f) {
    if (f.kind === 'person') return GG.player(f.pid);
    return (GG.data('reserveGaader') || [])[f.rid];
  }
  const frozenLeft = (f, tid) => Math.max(0, Math.ceil((f.frozen[tid] || 0) - f.t));

  /* ---------- Skærmen ---------- */
  function boardHtml(f) {
    const s = S();
    const teams = s.order.map((i) => s.teams[i]);
    return `<div class="finale-board">
      <div class="fb-head"><div class="fb-boss">${GG.pixel.img('ludvigTrone', 7, null, 'wobble')}</div>
        <div><div class="fb-title">${GG.t('finaleNavn')}</div><div class="fb-sub">${GG.t(f.kind === 'person' ? 'finaleSubPerson' : 'finaleSubOrd')}</div></div></div>
      <div class="fb-riddle paper-tex">${f.lines.map((l) => `<div class="ln">${l}</div>`).join('')}</div>
      <div class="fb-status" id="fbStatus"></div>
      <div class="fb-teams">${teams.map((t) => `<button class="fb-team" data-buzz="${t.id}" style="--tc:${t.color}">
          <span class="key">${f.keys[t.id]}</span><span class="nm">${U.esc(t.name)}</span>
          <span class="hc" data-hc="${t.id}"></span><span class="fz" data-fz="${t.id}"></span></button>`).join('')}</div>
      <div class="fb-foot">${GG.t('finaleBuzzHint')} <button class="btn ghost small" id="fbGiveUp">${GG.t('finaleGivOp')}</button></div>
    </div>`;
  }
  function updateBoard(f) {
    const ui = document.getElementById('ui');
    const st = ui.querySelector('#fbStatus');
    if (!st) return;
    if (f.queue.length) {
      const t = GG.teamById(f.queue[0]);
      st.innerHTML = GG.t('finaleNaesteHint', { n: Math.max(0, Math.ceil(fin.HINT_EVERY - (f.t - f.lastHint))), hold: t ? t.name : '' });
    } else if (f.finalStart != null) {
      st.innerHTML = GG.t('finaleSidsteChance', { n: Math.max(0, Math.ceil(fin.LAST_CHANCE - (f.t - f.finalStart))) });
    }
    S().teams.forEach((t) => {
      const hc = ui.querySelector(`[data-hc="${t.id}"]`), fz = ui.querySelector(`[data-fz="${t.id}"]`);
      if (hc) hc.innerHTML = GG.t('finaleHintTal', { n: f.given[t.id], m: f.quota[t.id] });
      const left = frozenLeft(f, t.id);
      if (fz) fz.innerHTML = left ? GG.t('finaleFrosset', { n: left }) : '';
      const b = ui.querySelector(`[data-buzz="${t.id}"]`);
      if (b) b.classList.toggle('frozen', left > 0);
    });
  }

  /* ---------- Buzzer-input ---------- */
  let pending = null, giveUp = false, active = false;
  function onKey(e) {
    if (!active || busy) return;
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || (GG.book && GG.book.open) || (GG.gm && (GG.gm.open || GG.gm.hold))) return;
    const f = S().finale;
    if (!f) return;
    const tid = Object.keys(f.keys).find((k) => f.keys[k] === e.key);
    if (tid) { e.preventDefault(); pending = tid; }
  }
  function onClick(e) {
    if (!active || busy || (GG.gm && GG.gm.open)) return;
    const b = e.target.closest('[data-buzz]');
    if (b) { pending = b.dataset.buzz; return; }
    if (e.target.closest('#fbGiveUp')) giveUp = true;
  }
  let busy = false;

  /* ---------- Hint ---------- */
  async function showHint(f, tid) {
    const team = GG.teamById(tid);
    const i = f.given[tid];
    const html = f.hints[i] || GG.t('fhIngenFlere');
    f.given[tid]++;
    f.queue.shift();
    GG.save();
    GG.sfx('hint');
    const c = GG.scroll.open(`<div class="turn-away">${GG.t('finaleVendRyggen', { hold: team.name })}</div>
      <div class="sub">${GG.t('finaleHintTil', { i: i + 1, m: f.quota[tid], hold: team.name })}</div><div class="timer">3</div>`, { size: 'wide' });
    await GG.clock.countdown(3, c.querySelector('.timer')).done;
    const c2 = GG.scroll.set(`<div class="sub">${GG.t('finaleHintTil', { i: i + 1, m: f.quota[tid], hold: team.name })}</div>
      <div class="fact-card hint-card">${html}</div><div class="timer">${fin.HINT_SHOW}</div><div class="small dim center">${GG.t('finaleHintSkjules')}</div>`);
    await GG.clock.countdown(fin.HINT_SHOW, c2.querySelector('.timer')).done;
    await GG.scroll.close();
  }

  /* ---------- Buzz ---------- */
  async function buzz(f, tid) {
    const team = GG.teamById(tid);
    GG.sfx('buzzer');
    const head = `<div class="turn-away small">${GG.t('finaleAndreVender', { hold: team.name })}</div><h2>${GG.t('finaleSvarer', { hold: team.name })}</h2>`;
    let correct = false;
    if (f.kind === 'person') {
      const players = U.shuffle(S().players);
      GG.scroll.open(`${head}<div class="sub">${GG.t('finaleKlikPerson')}</div>
        <div class="fin-pick">${players.map((p) => `<button class="fin-p" data-choice="p:${p.id}">${GG.sprites.figureImg(p.look, 4)}<span>${U.esc(p.name)}</span></button>`).join('')}</div>
        <div class="row-btns"><button class="btn ghost" data-choice="fortryd">${GG.t('finaleFortryd')} <span class="key">Esc</span></button></div>`, { size: 'wide' });
      const c = await GG.waitChoice();
      if (c === 'fortryd') { await GG.scroll.close(); return; }
      correct = c === 'p:' + f.pid;
    } else {
      const c0 = GG.scroll.open(`${head}<div class="sub">${GG.t('finaleSkrivSvar')}</div>
        <div class="fin-answer"><input type="text" id="finAns" maxlength="40" autocomplete="off" spellcheck="false" placeholder="${GG.tt('finalePh')}"></div>
        <div class="row-btns"><button class="btn gold" data-choice="svar">${GG.t('finaleSvarKnap')} <span class="key">Enter</span></button>
        <button class="btn ghost" data-choice="fortryd">${GG.t('finaleFortryd')}</button></div>`, { size: 'wide' });
      const inp = c0.querySelector('#finAns');
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); GG.choose('svar'); }
        if (e.key === 'Escape') { e.preventDefault(); GG.choose('fortryd'); }
      });
      setTimeout(() => inp.focus(), 80);
      let typed = '';
      for (;;) {
        const c = await GG.waitChoice();
        if (c === 'fortryd') { await GG.scroll.close(); return; }
        typed = inp.value;
        if (typed.trim()) break;
        inp.focus();
      }
      const g = answerOf(f);
      correct = fin.matches(typed, [g.svar].concat(g.alias || []));
    }
    if (correct) return win(f, team);
    return wrong(f, team);
  }

  async function wrong(f, team) {
    GG.sfx.nej(GG.tt('finaleNejTale'));
    if (GG.stats) GG.stats.finaleNej(team);
    f.frozen[team.id] = f.t + fin.FREEZE;
    GG.save();
    const st = document.getElementById('stage');
    st.classList.add('shaking');
    setTimeout(() => st.classList.remove('shaking'), 600);
    const nejN = (S().stats.finaleNej || {})[team.id] || 1;
    const fig = nejN >= 2 ? GG.roast.figure('fejl', team, { fejl: nejN }) : GG.roast.figure('frys', team);
    GG.scroll.set(`<div class="center">${GG.pixel.img('ludvig', 9, null, 'wobble')}</div><div class="nej-big">${GG.t('finaleNej')}</div>
      <p class="center">${GG.t('finaleNejTekst', { hold: team.name, n: fin.FREEZE })}</p>${fig ? GG.roast.figureHtml(fig) : ''}`);
    setTimeout(() => GG.sfx('frys'), 700);
    await GG.wait(3500);
    await GG.scroll.close();
  }

  function revealHtml(f) {
    const a = answerOf(f);
    if (f.kind === 'person') return `<div class="fin-reveal">${GG.sprites.figureImg(a.look, 9, 'bob')}<div class="who">${U.esc(a.name)}</div><div class="small">${GG.t('fh_unik', { v: val(a, 'unik') })}</div></div>`;
    return `<div class="fin-reveal"><div class="who">${U.esc(a.svar)}</div></div>`;
  }

  async function win(f, team) {
    f.winner = team.id;
    f.done = true;
    const n = GG.data('finaleSutSmil') || 5;
    GG.addScore(team, n, { ignoreShield: true });
    GG.save(true);
    GG.sfx('fanfare');
    for (let i = 0; i < 4; i++) setTimeout(() => GG.fx.burst(80 + Math.random() * 320, 60 + Math.random() * 100, GG.data('burstColors'), 70), i * 350);
    GG.scroll.set(`<div class="result-big good">${GG.t('finaleRigtigt')}</div>${revealHtml(f)}
      <div class="center">${GG.pixel.img('gyldenSut', 8, null, 'sut-spin')}</div>
      <h2 class="center">${GG.t('finaleVinder', { hold: team.name, n, sutNavn: GG.tt('sutNavn') })}</h2>
      <div class="row-btns"><button class="btn gold" data-choice="ok" data-space>${GG.t('videre')} <span class="key">␣</span></button></div>`);
    await GG.waitChoice();
    await GG.scroll.close();
  }

  async function nobody(f, gaveUp) {
    f.done = true;
    f.winner = null;
    GG.save(true);
    GG.sfx('ikkeKlaret');
    GG.scroll.open(`<h2>${GG.t(gaveUp ? 'finaleOpgivet' : 'finaleIngen')}</h2><div class="sub">${GG.t('finaleSvaretVar')}</div>${revealHtml(f)}
      <p class="center">${GG.t('finaleIngenTekst')}</p>
      <div class="row-btns"><button class="btn gold" data-choice="ok" data-space>${GG.t('videre')} <span class="key">␣</span></button></div>`, { size: 'wide' });
    await GG.waitChoice();
    await GG.scroll.close();
  }

  async function confirmGiveUp() {
    GG.scroll.open(`<h2>${GG.t('finaleGivOpTitel')}</h2><p class="center">${GG.t('finaleGivOpTekst')}</p>
      <div class="row-btns"><button class="btn bad" data-choice="ja">${GG.t('finaleGivOpJa')}</button><button class="btn" data-choice="nej" data-space>${GG.t('finaleGivOpNej')} <span class="key">␣</span></button></div>`);
    const c = await GG.waitChoice();
    if (c !== 'ja') await GG.scroll.close();
    return c === 'ja';
  }

  /* ---------- Intro ---------- */
  async function intro(f) {
    await GG.banner(GG.t('finaleBanner'), GG.t('finaleNavn'), 2600);
    const story = GG.data('finaleIntro') || [];
    let shown = 1;
    const html = () => `<div class="center">${GG.pixel.img('ludvigTrone', 8, null, 'wobble')}</div><h2>${GG.t('finaleNavn')}</h2>
      ${story.slice(0, shown).map((p) => `<p>${U.fill(p, GG.baseVars())}</p>`).join('')}
      <div class="row-btns"><button class="btn" data-choice="n" data-space>${shown < story.length ? GG.t('mere') : GG.t('finaleReglerKnap')} <span class="key">␣</span></button></div>`;
    if (story.length) {
      GG.scroll.open(html(), { size: 'wide' });
      for (;;) {
        await GG.waitChoice();
        if (shown >= story.length) break;
        shown++;
        GG.scroll.set(html());
      }
    }
    const s = S();
    const rows = fin.placement().map((t) => `<tr><td><span class="swatch" style="background:${t.color}"></span> ${U.esc(t.name)}</td><td class="key-cell"><span class="key">${f.keys[t.id]}</span></td>
      <td>${GG.t('finaleHintTal', { n: f.quota[t.id], m: f.quota[t.id] })}${f.kupon[t.id] ? ` <span class="small">(${GG.t('finaleKuponer', { n: f.kupon[t.id] })})</span>` : ''}</td></tr>`).join('');
    (story.length ? GG.scroll.set : GG.scroll.open)(`<h2>${GG.t('finaleReglerTitel')}</h2><div class="fact-card prep small-left">${GG.t('finaleRegler', { n: fin.HINT_EVERY, f: fin.FREEZE, sut: GG.tt('sutNavn'), smil: GG.data('finaleSutSmil') || 5 })}</div>
      <table class="fin-table">${rows}</table>
      <div class="row-btns"><button class="btn gold" data-choice="ok" data-space>${GG.t('finaleStart')} <span class="key">␣</span></button></div>`, { size: 'wide' });
    await GG.waitChoice();
    await GG.scroll.close();
    f.introDone = true;
    GG.save();
    void s;
  }

  /* ---------- Hovedløkken ---------- */
  fin.run = async function () {
    const s = S();
    GG.hud.show(false);
    GG.world.highlight = [];
    const f = fin.setup();
    if (f.done) return GG.go('hoejdepunkter');
    if (!f.introDone) await intro(f);
    document.getElementById('ui').innerHTML = boardHtml(f);
    updateBoard(f);
    pending = null; giveUp = false; busy = false; active = true;
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);
    let last = GG.time;
    try {
      while (!f.done) {
        await GG.wait(100);
        const now = GG.time;
        f.t += Math.max(0, now - last);
        last = now;
        if (giveUp) {
          giveUp = false;
          busy = true;
          if (await confirmGiveUp()) { await nobody(f, true); break; }
          busy = false; last = GG.time;
        } else if (pending) {
          const tid = pending;
          pending = null;
          if (frozenLeft(f, tid) > 0) { GG.sfx('tick'); continue; }
          busy = true;
          await buzz(f, tid);
          busy = false; last = GG.time;
          if (f.done) break;
        } else if (f.queue.length) {
          if (f.t - f.lastHint >= fin.HINT_EVERY) {
            busy = true;
            await showHint(f, f.queue[0]);
            f.lastHint = f.t;
            busy = false; last = GG.time;
          }
        } else {
          if (f.finalStart == null) { f.finalStart = f.t; GG.toast(GG.t('finaleIngenFlereHints', { n: fin.LAST_CHANCE }), 5000); }
          else if (f.t - f.finalStart >= fin.LAST_CHANCE) { busy = true; await nobody(f, false); break; }
        }
        updateBoard(f);
        GG.save();
      }
    } finally {
      active = false;
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClick);
    }
    void s;
    GG.go('hoejdepunkter');
  };

  /* Scene */
  GG.scenes.finale = { enter() { fin.run(); } };

  /* Testkroge */
  if (GG.debug) {
    GG.debug.finaleReserve = (on) => (fin.forceReserve = on !== false);
    GG.debug.finaleFast = (sek) => { fin.HINT_EVERY = sek || 3; fin.LAST_CHANCE = sek || 3; fin.FREEZE = Math.max(2, (sek || 3)); fin.HINT_SHOW = 2; };
    GG.debug.finaleAnswer = () => { const f = S().finale; if (!f) return null; const a = answerOf(f); return f.kind === 'person' ? { kind: f.kind, pid: f.pid, name: a.name } : { kind: f.kind, svar: a.svar, alias: a.alias }; };
    GG.debug.toFinale = () => { GG.go('finale'); };
  }
})(window.GG);
