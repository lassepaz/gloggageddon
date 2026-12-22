/* De fire udfordringstyper i etape 1.
   Regler: fakta om spillere på det aktive hold bruges aldrig i "Hvem af os?" / "Løgnedetektoren" for det hold,
   og ingen fakta vises to gange i samme spil (state.usedFacts). Alt vælges tilfældigt. */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const U = GG.util;
  const ch = (GG.challenges = {});

  /* Spm. 14 ("helt dit eget", felt 'unik') gemmes til finalen (finale.js) og bruges ikke her. */
  const WHO_FIELDS = ['hemmelig', 'pinlig', 'sigertit', 'dumkoeb', 'god', 'daarlig', 'tal', 'film', 'sang', 'ret'];
  const LIE_FIELDS = ['hemmelig', 'pinlig', 'god', 'dumkoeb', 'daarlig'];
  const FAV_FIELDS = ['film', 'sang', 'ret'];

  const used = (id) => GG.state.usedFacts.includes(id);
  const mark = (id) => { if (!used(id)) GG.state.usedFacts.push(id); };
  const val = (p, f) => { const v = p.facts && p.facts[f]; return v && String(v).trim() ? String(v).trim() : null; };
  const others = (team) => GG.state.players.filter((p) => !team.players.includes(p.id));

  function factPool(team, fields) {
    const out = [];
    others(team).forEach((p) => fields.forEach((f) => {
      const v = val(p, f);
      if (v && !used(p.id + ':' + f)) out.push({ id: p.id + ':' + f, p, f, v });
    }));
    return out;
  }
  function storyPool(team) {
    const norm = (s) => String(s || '').trim().toLowerCase();
    const out = [];
    GG.state.players.forEach((a) => {
      const om = norm(val(a, 'historieNavn')), h = val(a, 'historie');
      if (!om || !h || used(a.id + ':historie') || team.players.includes(a.id)) return;
      const subj = GG.state.players.find((p) => norm(p.name) === om || norm(p.name).split(' ')[0] === om.split(' ')[0]);
      if (!subj || team.players.includes(subj.id)) return;
      out.push({ id: a.id + ':historie', p: subj, f: 'historie', v: h });
    });
    return out;
  }

  /* ---------- fælles byggeklodser ---------- */
  ch.info = () => GG.dataMerge('challengeInfo');
  function header(type, team) {
    const info = ch.info()[type];
    return `<h2>${info.title}</h2><div class="sub">${GG.t('forHold', { hold: team.name })} · ${info.sub}</div>`;
  }
  function judgeButtons() {
    return `<div class="row-btns"><button class="btn good" data-choice="ok" data-space>${GG.t('klaret')} <span class="key">␣</span></button><button class="btn bad" data-choice="fail">${GG.t('ikkeKlaret')}</button></div>`;
  }
  async function judge() {
    const c = await GG.waitChoice();
    return c === 'ok';
  }
  /* Nedtælling der kan stoppes af en knap. Returnerer 'tid' eller knappens valg. */
  async function timed(seconds, timerSel) {
    const el = GG.scroll.content().querySelector(timerSel || '.timer');
    const r = await GG.raceChoice(GG.clock.countdown(seconds, el));
    if (r === 'tid') GG.sfx('tid');
    return r;
  }

  /* ---------- Hvem af os? ---------- */
  ch.hvem = {
    feasible: (team) => factPool(team, WHO_FIELDS).length + storyPool(team).length > 0 && others(team).length >= 2,
    async run(team) {
      const pool = factPool(team, WHO_FIELDS).concat(storyPool(team));
      const f = U.pick(pool);
      mark(f.id);
      const line = GG.t('fakta_' + f.f, { v: f.v, om: val(f.p, 'talom') || '?' });
      const suspects = U.shuffle(others(team));
      const sus = () => suspects.map((p) => `<span data-pid="${p.id}">${U.esc(p.name)}</span>`).join('');
      GG.scroll.open(`${header('hvem', team)}<div class="fact-card">${line}</div><div class="suspects">${sus()}</div>
        <div class="timer">60</div><div class="row-btns"><button class="btn gold" data-choice="vis" data-space>${GG.t('afsloer')} <span class="key">␣</span></button></div>`, { size: 'wide' });
      await timed(60);
      const c = GG.scroll.content();
      c.querySelector('.timer').outerHTML = `<div class="answer">${GG.t('detVar', { navn: f.p.name })}</div>`;
      c.querySelector(`.suspects [data-pid="${f.p.id}"]`).classList.add('hit');
      c.querySelector('.row-btns').outerHTML = judgeButtons();
      GG.sfx('afsloer');
      return { ok: await judge(), type: 'hvem', subject: f.p };
    },
  };

  /* ---------- Løgnedetektoren ---------- */
  function liePerson(team) {
    return U.shuffle(others(team)).find((p) => val(p, 'loegn') && !used(p.id + ':loegn') && LIE_FIELDS.filter((f) => val(p, f) && !used(p.id + ':' + f)).length >= 2);
  }
  ch.loegn = {
    feasible: (team) => !!liePerson(team),
    async run(team) {
      const p = liePerson(team);
      const truths = U.shuffle(LIE_FIELDS.filter((f) => val(p, f) && !used(p.id + ':' + f))).slice(0, 2);
      truths.forEach((f) => mark(p.id + ':' + f));
      mark(p.id + ':loegn');
      const items = U.shuffle([{ lie: true, html: GG.t('loegn_loegn', { v: val(p, 'loegn') }) }].concat(truths.map((f) => ({ lie: false, html: GG.t('loegn_' + f, { v: val(p, f) }) }))));
      const letters = ['A', 'B', 'C'];
      GG.scroll.open(`${header('loegn', team)}<div class="answer">${GG.t('loegnOm', { navn: p.name })}</div>
        <div class="statements">${items.map((it, i) => `<div data-i="${i}"><b>${letters[i]}</b>${it.html}</div>`).join('')}</div>
        <div class="timer">90</div><div class="row-btns"><button class="btn gold" data-choice="vis" data-space>${GG.t('afsloerLoegn')} <span class="key">␣</span></button></div>`, { size: 'wide' });
      await timed(90);
      const c = GG.scroll.content();
      items.forEach((it, i) => c.querySelector(`[data-i="${i}"]`).classList.add(it.lie ? 'lie' : 'truth'));
      c.querySelector('.timer').outerHTML = `<div class="answer">${GG.t('loegnenVar', { bogstav: letters[items.findIndex((x) => x.lie)] })}</div>`;
      c.querySelector('.row-btns').outerHTML = judgeButtons();
      GG.sfx('afsloer');
      return { ok: await judge(), type: 'loegn', subject: p };
    },
  };

  /* ---------- Mime i stormen ---------- */
  function mimeTopic(team) {
    const favs = [];
    GG.state.players.forEach((p) => FAV_FIELDS.forEach((f) => {
      const v = val(p, f);
      if (v && !used(p.id + ':' + f) && !team.players.includes(p.id)) favs.push({ id: p.id + ':' + f, cat: GG.tt('kat_' + f), v });
    }));
    const gen = (GG.data('mimeTopics') || []).concat(GG.lang.mimeTopics || []).filter((t) => !used('mime:' + t.v)).map((t) => ({ id: 'mime:' + t.v, cat: t.cat, v: t.v }));
    const useFav = favs.length && Math.random() < 0.45;
    return useFav ? U.pick(favs) : U.pick(gen.length ? gen : favs);
  }
  ch.mime = {
    feasible: (team) => !!mimeTopic(team),
    async run(team, opts) {
      opts = opts || {};
      const topic = mimeTopic(team);
      mark(topic.id);
      const ps = GG.teamPlayers(team);
      const mimer = U.pick(ps);
      const guessers = ps.filter((p) => p !== mimer).map((p) => p.name).join(' & ');
      const parts = U.shuffle(GG.data('kropsdele'));
      // 1) instruktion
      GG.scroll.open(`${header('mime', team)}
        <div class="fact-card">${GG.t('mimeInstruks', { mimer: mimer.name, gaettere: guessers })}</div>
        <div class="row-btns"><button class="btn gold" data-choice="go" data-space>${GG.t('mimeKlar')} <span class="key">␣</span></button></div>`, { size: 'wide' });
      await GG.waitChoice();
      // 2) emnet vises kun 3 sek. for mimeren
      GG.scroll.set(`${header('mime', team)}<div class="sub">${GG.t('mimeKunMimer', { mimer: mimer.name })}</div>
        <div class="fact-card"><span class="dim small">${topic.cat}</span><br>${U.esc(topic.v)}</div><div class="timer">3</div>`);
      await GG.clock.countdown(3, GG.scroll.content().querySelector('.timer')).done;
      // 3) mim! frys en kropsdel – skifter undervejs
      let pi = 0;
      GG.scroll.set(`${header('mime', team)}<div class="answer">${GG.t('mimeVendOm', { gaettere: guessers })}</div>
        <div class="freeze flash">${GG.t('frossen', { del: parts[0] })}</div><div class="timer">75</div>
        <div class="row-btns"><button class="btn good" data-choice="gaettet" data-space>${GG.t('gaettet')} <span class="key">␣</span></button><button class="btn bad" data-choice="opgiv">${GG.t('opgiv')}</button></div>`);
      GG.sfx('frys');
      const c = GG.scroll.content();
      let lastLeft = -1;
      const t = GG.clock.countdown(75, c.querySelector('.timer'), (left) => {
        if (left > 0 && left < 75 && left % 15 === 0 && left !== lastLeft) {
          lastLeft = left;
          pi = (pi + 1) % parts.length;
          const fz = c.querySelector('.freeze');
          fz.classList.remove('flash'); void fz.offsetWidth; fz.classList.add('flash');
          fz.innerHTML = GG.t('frossen', { del: parts[pi] });
          GG.sfx('frys');
          if (GG.fx) GG.fx.burst(240, 135, GG.data('burstColors'), 30);
        }
      });
      const r = await GG.raceChoice(t);
      c.querySelector('.freeze').outerHTML = `<div class="answer">${GG.t('emnetVar', { v: topic.v })}</div>`;
      if (r === 'gaettet') return { ok: true, type: 'mime', subject: mimer };
      if (r === 'opgiv') return { ok: false, type: 'mime', subject: mimer };
      c.querySelector('.row-btns').outerHTML = judgeButtons();
      return { ok: await judge(), type: 'mime', subject: mimer };
    },
  };

  /* ---------- Ryg mod ryg: skolegen ----------
     Holdet sidder ryg mod ryg, hver med én sko fra hver. 4 påstande; samme sko løftet = +1 smil. */
  const RYG_N = 4;
  ch.ryg = {
    feasible: (team) => GG.teamPlayers(team).length >= 2,
    async run(team) {
      const all = GG.dataAll('rygUdsagn');
      let pool = all.filter((u) => !used('ryg:' + u));
      if (pool.length < RYG_N) pool = all.slice(); // alle brugt: start forfra
      const qs = U.shuffle(pool).slice(0, RYG_N);
      qs.forEach((u) => mark('ryg:' + u));
      const navne = GG.teamPlayers(team).map((p) => p.name).join(' & ');
      GG.scroll.open(`${header('ryg', team)}<div class="fact-card">${GG.t('rygInstruks', { navne })}</div>
        <div class="row-btns"><button class="btn gold" data-choice="go" data-space>${GG.t('rygKlar')} <span class="key">␣</span></button></div>`, { size: 'wide' });
      await GG.waitChoice();
      let hits = 0;
      for (let i = 0; i < qs.length; i++) {
        const top = `${header('ryg', team)}<div class="sub">${GG.t('rygUdsagnNr', { i: i + 1, n: qs.length })} · ${GG.t('rygStilling', { n: hits })}</div>
          <div class="fact-card">${U.esc(qs[i])}</div>`;
        GG.scroll.set(`${top}<div class="timer">5</div>`);
        await GG.clock.countdown(5, GG.scroll.content().querySelector('.timer')).done;
        GG.sfx('frys');
        GG.scroll.set(`${top}<div class="result-big good">${GG.t('rygLoeft')}</div>
          <div class="row-btns"><button class="btn good" data-choice="ja" data-space>${GG.t('rygEnige')} <span class="key">␣</span></button><button class="btn bad" data-choice="nej">${GG.t('rygUenige')}</button></div>`);
        if ((await GG.waitChoice()) === 'ja') { hits++; GG.sfx('klaret'); if (GG.fx) GG.fx.burst(240, 120, GG.data('burstColors'), 25); }
      }
      return { ok: hits >= RYG_N / 2, type: 'ryg', points: hits, of: qs.length };
    },
  };

  /* ---------- Tegn i stormen (papir og blyant) ---------- */
  ch.tegn = {
    feasible: (team) => GG.teamPlayers(team).length >= 2 && !!mimeTopic(team),
    async run(team) {
      const topic = mimeTopic(team);
      mark(topic.id);
      const ps = GG.teamPlayers(team);
      const tegner = U.pick(ps);
      const gaettere = ps.filter((p) => p !== tegner).map((p) => p.name).join(' & ');
      const venstre = ch.useVenstre(team);
      const twist = !venstre && Math.random() < 0.35;
      GG.scroll.open(`${header('tegn', team)}<div class="fact-card">${GG.t('tegnInstruks', { tegner: tegner.name, gaettere })}</div>
        ${venstre}${twist ? `<div class="freeze">${GG.t('tegnTwist')}</div>` : ''}
        <div class="row-btns"><button class="btn gold" data-choice="go" data-space>${GG.t('tegnKlar')} <span class="key">␣</span></button></div>`, { size: 'wide' });
      await GG.waitChoice();
      GG.scroll.set(`${header('tegn', team)}<div class="sub">${GG.t('tegnKunTegner', { tegner: tegner.name })}</div>
        <div class="fact-card"><span class="dim small">${topic.cat}</span><br>${U.esc(topic.v)}</div><div class="timer">5</div>`);
      await GG.clock.countdown(5, GG.scroll.content().querySelector('.timer')).done;
      const c = GG.scroll.set(`${header('tegn', team)}<div class="answer">${GG.t('tegnVendOm', { gaettere })}</div><div class="timer">75</div>
        <div class="row-btns"><button class="btn good" data-choice="gaettet" data-space>${GG.t('gaettet')} <span class="key">␣</span></button><button class="btn bad" data-choice="opgiv">${GG.t('opgiv')}</button></div>`);
      const r = await timed(75);
      c.querySelector('.timer').outerHTML = `<div class="answer">${GG.t('emnetVar', { v: topic.v })}</div>`;
      if (r === 'gaettet') return { ok: true, type: 'tegn', subject: tegner };
      if (r === 'opgiv') return { ok: false, type: 'tegn', subject: tegner };
      c.querySelector('.row-btns').outerHTML = judgeButtons();
      return { ok: await judge(), type: 'tegn', subject: tegner };
    },
  };

  /* Venstrehånd (ulempe fra butikken) bruges ved næste tegne-udfordring. Returnerer HTML-banner eller ''. */
  ch.useVenstre = function (team) {
    if (!team.fx || !team.fx.venstre) return '';
    team.fx.venstre = false;
    GG.hud.update();
    const it = GG.items.get('venstre');
    return `<div class="freeze">${GG.t('venstreAktiv', { ikon: it.ikon, navn: it.navn })}</div>`;
  };

  /* ---------- Mellemfase: "Gør klar" – hvad skal der ske, og hvad skal I bruge? ----------
     Returnerer null (klar) eller 'redraw' / 'skip' (superkraften Fikser det). */
  ch.prepare = async function (team, type, opts) {
    const info = ch.info()[type];
    const udstyr = info.udstyr ? `<div class="gear">${GG.t('udstyr_' + info.udstyr)}</div>` : '';
    let gas = '';
    if (team.fx && team.fx.gas) {
      team.fx.gas = false;
      GG.hud.update();
      const it = GG.items.get('gas');
      gas = `<div class="freeze">${GG.t('gasAktiv', { ikon: it.ikon, navn: it.navn })}</div>`;
    }
    const noPower = opts && (opts.straf || opts.retry);
    GG.scroll.open(`<div class="sub">${GG.t('klarOmLidt')}</div><h2>${info.title}</h2>
      <div class="sub">${GG.t('klarFor', { hold: team.name })}</div>
      ${opts && opts.straf ? `<div class="answer">${GG.t('strafMime')}</div>` : ''}
      <div class="fact-card prep">${info.klar}</div>${udstyr}${gas}
      <div class="row-btns"><button class="btn gold" data-choice="klar" data-space>${GG.t('klarKnap')} <span class="key">␣</span></button></div>
      ${noPower ? '' : GG.powers.buttons(team, 'prepare')}`, { size: 'wide' });
    for (;;) {
      const c = await GG.waitChoice();
      if (GG.powers.isChoice(c)) { const r = await GG.powers.use(c, team); if (r) return r; continue; }
      return null;
    }
  };

  ch.TYPES = ['hvem', 'loegn', 'mime', 'ryg', 'tegn'];
  ch.forced = null; // testkrog

  /* Vælger en mulig type. Alle typer skal komme, før en type gentages: vælg blandt de mindst brugte.
     except: typer der ikke må vælges (fx den, der lige blev sprunget over). */
  ch.choose = function (team, except) {
    if (ch.forced && ch[ch.forced] && ch[ch.forced].feasible(team)) { const f = ch.forced; ch.forced = null; return f; }
    ch.forced = null;
    const usedList = GG.state.usedChallengeTypes;
    const last = usedList[usedList.length - 1];
    let types = U.shuffle(ch.TYPES).filter((t) => ch[t].feasible(team) && !(except || []).includes(t));
    if (!types.length) types = ch.TYPES.filter((t) => ch[t].feasible(team));
    if (types.length > 1) types = types.filter((t) => t !== last);
    // Venstrehånd: en tegne-udfordring er oplagt
    if (team.fx && team.fx.venstre && Math.random() < 0.5) {
      const draw = types.filter((t) => t === 'tegn' || t === 'blind');
      if (draw.length) return U.pick(draw);
    }
    const count = (t) => usedList.filter((x) => x === t).length;
    const min = Math.min.apply(null, types.map(count));
    return types.filter((t) => count(t) === min)[0] || 'mime';
  };
  ch.feasibleTypes = (team) => ch.TYPES.filter((t) => ch[t].feasible(team));

  /* Kører en udfordring (klar-fase + selve udfordringen) som et afbrydeligt forløb.
     Spillederpanelet kan springe over ({skipped}) eller trække en ny ({redraw}); det samme kan Fikser det. */
  ch.run = async function (team, type, opts) {
    const except = [];
    for (;;) {
      type = type || ch.choose(team, except);
      GG.state.usedChallengeTypes.push(type);
      GG.sfx('udfordring');
      const t0 = GG.time;
      const t = type;
      const res = await GG.flow.run(async () => {
        const sig = await ch.prepare(team, t, opts);
        if (sig === 'redraw') return { redraw: true };
        if (sig === 'skip') return { skipped: true };
        const r = await ch[t].run(team, opts);
        return Object.assign(r || { ok: false }, { type: (r && r.type) || t });
      });
      document.querySelectorAll('.gm-temp').forEach((el) => el.remove());
      if (res && res.redraw) { except.push(type); type = null; continue; }
      if (res && res.skipped) {
        await GG.scroll.close();
        GG.toast(GG.t('sprungetOver'), 2500);
        return { skipped: true, ok: false, type };
      }
      res.dur = GG.time - t0;
      GG.save();
      return res;
    }
  };

  /* Til udfordringerne i challenges2.js */
  ch.util = { header, judgeButtons, judge, timed, used, mark, val, others, mimeTopic };
})(window.GG);
