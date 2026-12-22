/* Spilmotoren: akter → runder → ture. Tur = rul → flyt → felt → smil → næste hold.
   Plus HUD (turbjælke, smil-tavle med inventar, kedsomhedsmåler).
   Etape 2: butik, begivenheder, missioner, fælder, indhentningsbonus, superkræfter og checkpoints (autosave). */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const U = GG.util;
  const game = (GG.game = { forcedRoll: null, forcedTile: null, endActNow: false });
  const S = () => GG.state;
  const env = () => GG.data('environments')[(S().act - 1) % GG.data('environments').length];
  const later = (fn, ms) => setTimeout(fn, ms || 300);

  /* ---------- HUD ---------- */
  const hud = (GG.hud = { visible: false });
  hud.init = function () {
    document.getElementById('hud').innerHTML = `
      <div class="turnbar paper-tex" id="hTurn"></div>
      <div class="scoreboard paper-tex" id="hScore"></div>
      <div class="boredom paper-tex" id="hBored"></div>
      <div class="hudbtns"><button class="btn gold" id="hBook">${GG.t('regelbogKnap')} <span class="key">R</span></button>
      <button class="btn alt" id="hFull">${GG.t('fuldSkaermKnap')} <span class="key">F</span></button>
      <button class="btn ghost gm-btn" id="hGm" title="${GG.tt('gmTitel')}">⚙ <span class="key">G</span></button></div>`;
    document.getElementById('hBook').onclick = () => GG.book.toggle();
    document.getElementById('hFull').onclick = () => GG.toggleFull();
    document.getElementById('hGm').onclick = () => GG.gm && GG.gm.toggle();
    hud.show(false);
  };
  hud.show = function (on) {
    hud.visible = on;
    ['hTurn', 'hScore', 'hBored'].forEach((id) => (document.getElementById(id).style.display = on ? '' : 'none'));
    hud.update();
  };
  hud.update = function () {
    const s = S();
    if (GG.save) GG.save();
    const bk = document.getElementById('hBook');
    if (bk) bk.innerHTML = `${GG.t('regelbogKnap')} <span class="key">R</span>`;
    const fl = document.getElementById('hFull');
    if (fl) fl.innerHTML = `${GG.t('fuldSkaermKnap')} <span class="key">F</span>`;
    if (GG.gm && GG.gm.open) GG.gm.render();
    if (!hud.visible || !s.teams.length) return;
    const cur = GG.currentTeam(), nxt = GG.nextTeam();
    const badges = [s.ev.double === s.round ? `<span class="hb dbl">${GG.t('dobbeltKort')}</span>` : '', s.ev.shopClosedAct === s.act ? `<span class="hb off">${GG.t('butikLukketKort')}</span>` : ''].join('');
    document.getElementById('hTurn').innerHTML = `<div class="figs">${GG.teamPlayers(cur).map((p) => GG.sprites.figureImg(p.look, 2)).join('')}</div>
      <div class="now">${GG.t('turNu', { hold: cur.name })}</div><div class="next">${GG.t('turNaeste', { hold: nxt.name })}</div>${badges}
      <div class="round">${GG.t('hudRunde', { n: s.round, total: GG.totalRounds(), akt: s.act })}</div>`;
    const smil = GG.data('smilNavne');
    document.getElementById('hScore').innerHTML = `<h3>${GG.t('smilTavle')}</h3>` + s.teams.map((t) => {
      const f = [t.flags.shield ? '🛡️' : '', t.flags.extraTurn ? '⏩' : '', t.flags.leaderPicks ? '🎯' : '', t.duelsLeft > 0 ? '⚔️'.repeat(t.duelsLeft) : ''].join('');
      const inv = GG.items ? GG.items.icons(t) : '';
      return `<div class="row ${t === cur ? 'active' : ''}"><span class="swatch" style="background:${t.color}"></span><span class="tname">${U.esc(t.name)}</span><span class="flags">${f}</span><span class="pts">${t.score}</span></div>
        ${inv ? `<div class="invrow">${inv}</div>` : ''}`;
    }).join('') + `<div class="foot">${GG.t('smilFod', { smil: smil[s.round % smil.length], rosiner: s.gags.rosiner })}</div>`;
    const b = s.gags.kedsomhed;
    const quips = GG.data('kedsomhedQuips');
    const qi = Math.min(quips.length - 1, Math.floor((b / 101) * quips.length));
    const el = document.getElementById('hBored');
    el.classList.toggle('mad', b >= 75);
    el.innerHTML = `<div>${GG.pixel.img('ludvig', 4)}</div><div style="flex:1"><div class="lbl">${GG.t('kedsomhed')}</div>
      <div class="bar"><div class="fill" style="width:${b}%"></div></div><div class="quip">${U.fill(quips[qi], GG.baseVars())}</div></div>`;
  };

  /* Smil fra felter og udfordringer tæller dobbelt i "{boss} vågner"-runden */
  game.boost = (n) => (n > 0 && S().ev.double === S().round ? n * 2 : n);
  /* Indhentningsbonus: holdet ligger alene sidst */
  game.isCatchup = function (team) {
    const sc = S().teams.map((t) => t.score);
    const min = Math.min.apply(null, sc);
    return sc.length > 1 && team.score === min && sc.filter((x) => x === min).length === 1;
  };

  /* ---------- Akter og runder ---------- */
  game.begin = async function () {
    const s = S();
    s.acts = s.settings.length === 'fuld' ? 3 : 1;
    s.roundsPerAct = 4;
    s.round = 0;
    s.act = 0;
    s.scene = 'spil';
    if (GG.powers) GG.powers.ensure();
    GG.checkpoint('act');
    // Papir og blyant (og sko) skal ligge klar, før vi går i gang
    GG.scroll.open(`<h2>${GG.t('papirTitel')}</h2><div class="gear big">📝 ✏️ 👟</div><div class="fact-card prep">${GG.t('papirTekst')}</div>
      <div class="row-btns"><button class="btn gold" data-choice="ok" data-space>${GG.t('papirKnap')} <span class="key">␣</span></button></div>`, { size: 'wide' });
    await GG.waitChoice();
    await GG.scroll.close();
    await game.startAct(1);
  };

  game.startAct = async function (act) {
    const s = S();
    s.act = act;
    s.roundInAct = 0;
    s.traps = [];
    s.board = GG.generateBoard(U.newSeed(), act - 1);
    s.teams.forEach((t) => { t.pos = s.board.start; t.lastFork = null; t.duelsLeft = GG.duel.perAct(); });
    GG.world.setScene(act - 1, s.board);
    GG.world.syncPawns();
    hud.show(true);
    await GG.banner(GG.t('aktBanner', { n: act }), env().name, 2800);
    if (env().intro) {
      GG.scroll.open(`<h2>${env().name}</h2><p class="center">${GG.util.fill(env().intro, GG.baseVars())}</p><div class="row-btns"><button class="btn" data-choice="ok" data-space>${GG.t('videre')} <span class="key">␣</span></button></div>`);
      await GG.waitChoice();
      await GG.scroll.close();
    }
    await game.startRound();
  };

  game.startRound = async function () {
    const s = S();
    s.round++;
    s.roundInAct++;
    s.turnIndex = 0;
    hud.update();
    await GG.banner(GG.t('rundeBanner', { n: s.round, total: GG.totalRounds() }), GG.t('rundeBanner2', { akt: s.act, navn: env().name.toUpperCase() }));
    // fører/bundprop-gag efter første runde
    if (s.round > 1 && Math.random() < 0.7) {
      const sorted = s.teams.slice().sort((a, b) => b.score - a.score);
      const top = sorted[0], bottom = sorted[sorted.length - 1];
      const r = GG.roast.playerRoast(Math.random() < 0.5 && top.score > bottom.score ? top : bottom);
      if (r) GG.toast(GG.roast.html(r), 6500);
    }
    if (Math.random() < 0.3) { GG.state.gags.rosiner++; if (Math.random() < 0.5) GG.toast(GG.t('rosinGag', { n: GG.state.gags.rosiner }), 4000); }
    if (GG.events) await GG.events.maybe();
    game.turn();
  };

  /* Genoptag fra et checkpoint (save.js) */
  game.resume = async function (next) {
    const s = S();
    s.scene = 'spil';
    GG.currentScene = null;
    document.getElementById('ui').innerHTML = '';
    if (GG.powers) GG.powers.ensure();
    if (s.board) { GG.world.setScene(Math.max(0, s.act - 1), s.board); GG.world.syncPawns(); }
    if (next !== 'act' || s.act > 0) hud.show(true);
    const info = GG.resumeInfo({ live: s, cp: { next, state: s } });
    await GG.banner(GG.t('genoptagBanner'), GG.t('genoptagBanner2', { n: info.n, akt: info.akt }), 2200);
    switch (next) {
      case 'turn': return game.turn();
      case 'round': return game.startRound();
      case 'actShop': return game.actEnd();
      case 'slut': return GG.go('finale');
      default: return game.startAct(s.act + 1);
    }
  };

  /* ---------- Turen ---------- */
  function heroHtml(team) {
    return `<div class="turn-hero">${GG.teamPlayers(team).map((p, i) => `<div class="fig"><div class="${i % 2 ? 'bob2' : 'bob'}">${GG.sprites.figureImg(p.look, 9)}</div>${U.esc(p.name)}</div>`).join('')}</div>`;
  }

  game.turn = async function () {
    const s = S();
    const team = GG.currentTeam();
    GG.checkpoint('turn');
    hud.update();
    GG.world.highlight = [team.pos];
    if (team.flags.skip) {
      team.flags.skip = false;
      if (GG.stats) GG.stats.frozen(team);
      const fig = GG.roast.figure('frys', team);
      GG.sfx('frys');
      GG.scroll.open(`<h2>${GG.t('springerOverTitel', { hold: team.name })}</h2>${heroHtml(team)}${fig ? GG.roast.figureHtml(fig) : GG.roast.block('springOver', team)}
        <div class="row-btns"><button class="btn" data-choice="ok" data-space>${GG.t('videre')} <span class="key">␣</span></button></div>`, { size: 'wide' });
      await GG.waitChoice();
      await GG.scroll.close();
      return game.endTurn(team);
    }
    team.catchup = game.isCatchup(team);
    const pity = team.catchup ? U.pick(GG.data('medlidenhed') || ['']) : '';
    let first = true, dueled = false, turbo = false;
    const r = GG.roast.turnStart(team);
    for (;;) {
      const duelBtn = !dueled && GG.duel.canDuel(team) ? `<button class="btn alt" data-choice="duel">${GG.t('udfordrKnap', { n: team.duelsLeft })} <span class="key">D</span></button>` : '';
      const tb = GG.items.get('turbo');
      const turboBtn = !turbo && team.inv.turbo > 0 ? `<button class="btn gold" data-choice="turbo">${GG.t('brugTurbo', { ikon: tb.ikon, navn: tb.navn })}</button>` : '';
      const badges = [
        team.catchup ? `<div class="badge catchup">${GG.t('medlidenhedMaerke')}<span>${pity}</span></div>` : '',
        s.ev.double === s.round ? `<div class="badge dbl">${GG.t('dobbeltMaerke')}</div>` : '',
        turbo ? `<div class="badge">${GG.t('turboKlar', { ikon: tb.ikon, navn: tb.navn })}</div>` : '',
      ].join('');
      GG.scroll.open(`<h2>${GG.t('turTitel', { hold: team.name })}</h2>${heroHtml(team)}${badges}
        ${first ? GG.roast.html(r) : `<p class="center">${GG.t('nuRul')}</p>`}
        <div class="row-btns"><button class="btn" data-choice="rul" data-space>${GG.t('rulKnap')} <span class="key">␣</span></button>${duelBtn}${turboBtn}</div>
        ${GG.powers.buttons(team, 'tur')}`, { size: 'wide' });
      const c = await GG.waitChoice();
      if (c === 'duel' && !dueled) { await GG.scroll.close(); dueled = await GG.duel.run(team); first = false; continue; }
      if (c === 'turbo' && !turbo && team.inv.turbo > 0) { team.inv.turbo--; turbo = true; first = false; hud.update(); continue; }
      if (GG.powers.isChoice(c)) { await GG.powers.use(c, team); first = false; continue; }
      break;
    }
    await GG.scroll.close();
    GG.world.highlight = [];
    let n = await GG.rollDice(game.forcedRoll);
    game.forcedRoll = null;
    if (turbo) {
      const n2 = await GG.rollDice();
      GG.toast(GG.t('turboToast', { a: n, b: n2, n: n + n2 }), 3000);
      n += n2;
    }
    if (team.catchup) { n += 1; GG.toast(GG.t('medlidenhedToast', { n }), 3500); }
    await game.moveSteps(team, n);
    await game.checkTrap(team);
    await game.resolveTile(team);
    if (GG.lyn) await GG.lyn.maybe(team);
    game.endTurn(team);
  };

  /* Flyt n felter. Ved forgrening vælger spillederen (eller tilfældigt hvis auto). */
  game.moveSteps = async function (team, n, auto) {
    for (let i = 0; i < n; i++) {
      const node = GG.world.nodeById(team.pos);
      if (!node.next.length) break; // står på målet
      let nextId = node.next[0];
      if (node.next.length > 1) {
        team.lastFork = node.id;
        nextId = auto ? U.pick(node.next) : await game.askFork(node);
      }
      team.pos = nextId;
      GG.sfx('skridt');
      await GG.world.moveTeamTo(team, nextId);
      if (nextId === S().board.goal) break;
    }
    GG.save();
  };

  game.askFork = async function (node) {
    const ui = document.getElementById('ui');
    GG.world.highlight = node.next.slice();
    const box = document.createElement('div');
    box.className = 'fork-box panel paper-tex';
    box.innerHTML = `<div>${GG.t('gaffelTitel')}</div><div class="row-btns">${node.next.map((id, i) => {
      const t = GG.world.nodeById(id).type;
      return `<button class="btn ${i ? 'alt' : ''}" data-fork="${id}" data-choice="${id}">${i ? '→' : '←'} ${GG.t('sti' + (i ? 'B' : 'A'))}: ${GG.t('felt_' + t)}</button>`;
    }).join('')}</div><div class="small dim">${GG.t('gaffelHint')}</div>`;
    ui.appendChild(box);
    const c = await GG.waitChoice();
    box.remove();
    GG.world.highlight = [];
    return +c;
  };

  /* Usynlige fælder fra "Grinchens nat" udløses, når et hold lander på feltet */
  game.checkTrap = async function (team) {
    const s = S();
    const i = s.traps.findIndex((t) => t.node === team.pos);
    if (i < 0) return;
    s.traps.splice(i, 1);
    GG.sfx('faelde');
    const st = document.getElementById('stage');
    st.classList.add('shaking');
    setTimeout(() => st.classList.remove('shaking'), 600);
    const blocked = GG.items.blocked(team);
    if (GG.stats) GG.stats.harm(null, team, 'faelde', blocked);
    const d = blocked ? 0 : GG.addScore(team, -1, { ignoreShield: true });
    GG.scroll.open(`<h2>${GG.t('faeldeTitel')}</h2><p class="center">${GG.t('faeldeTekst', { hold: team.name })}</p>
      <div class="result-big bad small">${blocked ? GG.t('faeldeSkjold', { ikon: GG.items.get('skjold').ikon }) : d ? GG.t('faeldeMinus') : GG.t('effIntetTab')}</div>
      <div class="row-btns"><button class="btn" data-choice="ok" data-space>${GG.t('videre')} <span class="key">␣</span></button></div>`);
    await GG.waitChoice();
    await GG.scroll.close();
  };

  /* ---------- Felter ---------- */
  game.resolveTile = async function (team) {
    const s = S();
    const node = GG.world.nodeById(team.pos);
    let type = game.forcedTile || node.type;
    game.forcedTile = null;
    GG.sfx('felt');
    if (node.id === s.board.goal) type = 'goal';
    switch (type) {
      case 'challenge': {
        let ctype = null;
        if (team.flags.leaderPicks) {
          team.flags.leaderPicks = false;
          ctype = await game.leaderChooses(team);
        }
        const res = await GG.challenges.run(team, ctype);
        await game.judgeResult(team, res);
        break;
      }
      case 'shop': await GG.shop.open(team, 'felt'); break;
      case 'bonus': {
        const n = game.boost(U.int(1, 2));
        GG.addScore(team, n);
        GG.roast.boredom(-5);
        GG.fx.burst(240, 120, GG.data('burstColors'), 50);
        GG.scroll.open(`<h2>${GG.t('felt_bonus')}</h2>${GG.pixel.img('felt_bonus', 8, null, 'bob')}<div class="result-big good">${GG.t('plusSmil', { n })}</div>
          ${GG.roast.block('bonus', team, { n })}<div class="row-btns"><button class="btn" data-choice="ok" data-space>${GG.t('videre')} <span class="key">␣</span></button></div>`);
        GG.scroll.content().querySelector('img').style.display = 'block';
        GG.scroll.content().querySelector('img').style.margin = '0 auto';
        await GG.waitChoice();
        break;
      }
      case 'nisse_says': await game.nisseSays(team); break;
      case 'chance': await GG.chance.draw(team); break;
      case 'goal': {
        const n = game.boost(3);
        GG.addScore(team, n);
        GG.fx.burst(240, 120, GG.data('burstColors'), 120);
        GG.scroll.open(`<h2>${GG.t('maalTitel')}</h2><div class="result-big good">${GG.t('plusSmil', { n })}</div>${GG.roast.block('maal', team)}
          <p class="center">${GG.t('maalTilbage')}</p><div class="row-btns"><button class="btn" data-choice="ok" data-space>${GG.t('videre')} <span class="key">␣</span></button></div>`);
        await GG.waitChoice();
        await GG.scroll.close();
        team.pos = s.board.start;
        team.lastFork = null;
        await GG.world.moveTeamTo(team, s.board.start, 1.2);
        return;
      }
      default: {
        GG.roast.boredom(8);
        GG.scroll.open(`<h2>${GG.t('tomtFeltTitel')}</h2>${GG.roast.block('tomtFelt', team)}
          <div class="row-btns"><button class="btn" data-choice="ok" data-space>${GG.t('videre')} <span class="key">␣</span></button></div>`);
        await GG.waitChoice();
      }
    }
    await GG.scroll.close();
  };

  game.leaderChooses = async function (team) {
    const lead = GG.leader(team) || team;
    const types = GG.challenges.feasibleTypes(team);
    if (types.length < 2) return types[0];
    const info = GG.challenges.info();
    GG.scroll.open(`<h2>${GG.t('lederVaelgerTitel', { leder: lead.name })}</h2><p class="center">${GG.t('lederVaelgerTekst', { hold: team.name })}</p>
      <div class="row-btns">${types.map((t) => `<button class="btn" data-choice="${t}">${info[t].title}</button>`).join('')}</div>`, { size: 'wide' });
    const c = await GG.waitChoice();
    await GG.scroll.close();
    return c;
  };

  game.nisseSays = async function (team) {
    const list = GG.data('ludvigSiger');
    const cmd = U.pick(list);
    const p = U.pick(GG.teamPlayers(team));
    GG.scroll.open(`<h2>${GG.t('felt_nisse_says')}</h2><div class="center">${GG.pixel.img('ludvig', 9, null, 'wobble')}</div>
      <div class="fact-card">${U.fill(cmd, Object.assign({ navn: p.name, hold: team.name }, GG.baseVars()))}</div>
      <div class="row-btns"><button class="btn good" data-choice="ok" data-space>${GG.t('ludvigGjort')} <span class="key">␣</span></button><button class="btn bad" data-choice="nej">${GG.t('ludvigNaegt')}</button></div>`, { size: 'wide' });
    const c = await GG.waitChoice();
    const ok = c === 'ok';
    const n = game.boost(1);
    if (ok) { GG.addScore(team, n); GG.roast.boredom(-10); GG.fx.burst(240, 120, GG.data('burstColors'), 40); }
    else GG.roast.boredom(15);
    GG.scroll.set(`<h2>${GG.t('felt_nisse_says')}</h2><div class="result-big ${ok ? 'good' : 'bad'}">${ok ? GG.t('plusSmil', { n }) : GG.t('ludvigSur')}</div>
      ${GG.roast.block(ok ? 'ludvigGlad' : 'ludvigVred', team)}<div class="row-btns"><button class="btn" data-choice="ok" data-space>${GG.t('videre')} <span class="key">␣</span></button></div>`);
    await GG.waitChoice();
  };

  /* Bedømmelse + "Rummet underkender" + Ekstra liv / Feltråb + indhentningsbonus + dobbelte smil + præmie */
  game.judgeResult = async function (team, res) {
    if (!res || res.skipped) return;
    const s = S();
    if (GG.stats) GG.stats.challenge(team, res);
    const entry = { round: s.round, team: team.id, type: res.type, ok: res.ok };
    s.history.push(entry);
    if (res.noJudge) return;
    const info = GG.challenges.info()[res.type] || { title: '' };
    const pointsMode = res.points != null;
    let ok = res.ok;
    let given = 0;
    const want = (k) => {
      let n = pointsMode ? res.points : k && !res.prize ? 2 : 0;
      if (k && team.catchup) n += 1;
      return game.boost(n);
    };
    const apply = (k) => { const d = want(k) - given; if (d) GG.addScore(team, d, { ignoreShield: true, kind: d < 0 ? 'adjust' : undefined }); given = want(k); };
    const mood = (k) => {
      if (k) { team.streak.win++; team.streak.fail = 0; GG.roast.boredom(-12); GG.fx.burst(240, 110, GG.data('burstColors'), 90); GG.sfx('klaret'); }
      else { team.streak.fail++; team.streak.win = 0; GG.roast.noteFail(team); GG.roast.boredom(10); GG.sfx('ikkeKlaret'); }
      if (GG.stats) GG.stats.streak(team);
    };
    apply(ok);
    mood(ok);
    // To eller flere fejl i træk: en af figurerne tager ordet
    const fig = !ok && team.streak.fail >= 2 ? GG.roast.figure('fejl', team, { fejl: team.streak.fail }) : null;
    const quip = fig ? GG.roast.figureHtml(fig) : GG.roast.block(team);
    let overruled = false;
    const show = () => {
      const extra = [
        res.label && !pointsMode ? `<div class="sub">${res.label}</div>` : '',
        ok && team.catchup ? `<div class="gear small">${GG.t('medlidenhedSmil')}</div>` : '',
        given > 0 && s.ev.double === s.round ? `<div class="gear small">${GG.t('dobbeltLinje')}</div>` : '',
        res.prize ? `<div class="gear small">${ok ? GG.t('praemieVundet') : GG.t('praemieLinje')}</div>` : '',
      ].join('');
      const liv = GG.items.get('liv');
      const retry = !ok ? [
        team.inv.liv > 0 ? `<button class="btn gold" data-choice="liv">${GG.t('brugLiv', { ikon: liv.ikon, navn: liv.navn })}</button>` : '',
      ].join('') : '';
      GG.scroll.set(`<h2>${info.title}</h2>
        <div class="result-big ${ok ? 'good' : 'bad'}${pointsMode ? ' small' : ''}">${pointsMode ? res.label || GG.t('rygResultat', { n: res.points, m: res.of }) : ok ? GG.t('klaretStor') : GG.t('ikkeKlaretStor')}</div>
        <div class="answer">${given ? GG.t('plusSmil', { n: given }) : GG.t('nulSmil')}</div>${extra}${quip}
        <div class="row-btns"><button class="btn" data-choice="ok" data-space>${GG.t('videre')} <span class="key">␣</span></button>
        ${!pointsMode && !overruled ? `<button class="btn ghost" data-choice="underkend">${GG.t('underkendKnap')}</button>` : ''}${retry}</div>
        ${!ok ? GG.powers.buttons(team, 'fail') : ''}`);
    };
    for (;;) {
      show();
      const c = await GG.waitChoice();
      if (c === 'underkend' && !overruled) {
        overruled = true;
        ok = !ok;
        entry.ok = ok;
        entry.overruled = true;
        if (GG.stats) GG.stats.flip(res.type, ok, team, res.subject);
        apply(ok);
        if (ok) { team.streak.fail = 0; team.streak.win++; } else { team.streak.win = 0; team.streak.fail++; }
        if (GG.stats) GG.stats.streak(team);
        GG.sfx('underkend');
        continue;
      }
      let again = false;
      if (c === 'liv' && !ok && team.inv.liv > 0) { team.inv.liv--; hud.update(); again = true; }
      if (GG.powers.isChoice(c) && !ok) again = (await GG.powers.use(c, team)) === 'retry';
      if (again) {
        const type = GG.challenges[res.type] && GG.challenges[res.type].feasible(team) ? res.type : null;
        const r2 = await GG.challenges.run(team, type, { retry: true });
        return game.judgeResult(team, r2);
      }
      break;
    }
    if (ok && res.prize) {
      const it = GG.items.giveRandomPower(team);
      GG.toast(GG.t('praemieFik', { hold: team.name, ikon: it.ikon, navn: it.navn }), 4000);
    }
  };

  /* ---------- Hemmelige missioner tjekkes, når "næste runde" er slut ---------- */
  game.roundEnd = async function (final) {
    const s = S();
    const due = s.missions.filter((m) => final || m.round < s.round);
    for (const m of due) {
      const p = GG.player(m.pid);
      const team = GG.teamById(m.team);
      s.missions.splice(s.missions.indexOf(m), 1);
      if (!p || !team) continue;
      GG.sfx('mission');
      GG.scroll.open(`<div class="sub">${GG.t('missionTitel')}</div><h2>${GG.t('missionTjek')}</h2>
        <p class="center">${GG.t('missionTjekTekst', { navn: p.name, hold: team.name })}</p><div class="fact-card">${m.text}</div>
        <div class="sub">${GG.t('missionSpm')}</div>
        <div class="row-btns"><button class="btn good" data-choice="ja">${GG.t('missionJa')}</button><button class="btn bad" data-choice="nej">${GG.t('missionNej')}</button></div>`, { size: 'wide' });
      const c = await GG.waitChoice();
      if (c === 'ja') { GG.addScore(team, 2); GG.fx.burst(240, 120, GG.data('burstColors'), 70); GG.sfx('klaret'); }
      if (GG.stats) GG.stats.challenge(team, { type: 'missionTjek', ok: c === 'ja' });
    }
    if (due.length) await GG.scroll.close();
  };

  /* ---------- Turskift ---------- */
  game.endTurn = async function (team) {
    const s = S();
    if (team && team.flags.extraTurn && !game.endActNow) {
      team.flags.extraTurn = false;
      GG.toast(GG.t('ekstraTurToast', { hold: team.name }));
      return later(() => game.turn(), 400);
    }
    s.turnIndex++;
    const actOver = game.endActNow || (s.turnIndex >= s.order.length && s.roundInAct >= s.roundsPerAct);
    if (!actOver && s.turnIndex < s.order.length) { GG.checkpoint('turn'); return later(() => game.turn()); }
    // Runden (eller akten) er slut
    await game.roundEnd(actOver && s.act >= s.acts);
    if (!actOver) { GG.checkpoint('round'); return later(() => game.startRound()); }
    game.endActNow = false;
    GG.checkpoint('actShop');
    later(() => game.actEnd());
  };
  /* Aktens slutning: Sortbørsen åbner for alle hold (sidste plads først) */
  game.actEnd = async function () {
    const s = S();
    hud.show(true);
    await GG.shop.actEnd();
    if (s.act < s.acts) { GG.checkpoint('act'); return later(() => game.startAct(s.act + 1)); }
    // Efter sidste akt: Nissens gåde → højdepunkter → prisuddeling → vinder og slutrulle
    later(() => GG.go('finale'));
  };

  /* Kedsomheds-raserianfald (ren komik) */
  let tantrumBusy = false;
  game.tantrum = async function () {
    if (tantrumBusy) return;
    tantrumBusy = true;
    const st = document.getElementById('stage');
    st.classList.add('shaking');
    setTimeout(() => st.classList.remove('shaking'), 600);
    (GG.data('legetoej') || []).forEach((sp, i) => setTimeout(() => GG.world.addDrop(sp, U.int(20, 340)), i * 250));
    const r = GG.roast.event('kedsomhed', null);
    if (r) GG.toast(r.html, 6000);
    GG.state.gags.kedsomhed = 55;
    hud.update();
    await GG.wait(3000);
    tantrumBusy = false;
  };

  /* ---------- Testkroge (bruges kun ved test i konsollen) ---------- */
  GG.debug = {
    tile: (t) => (game.forcedTile = t),
    roll: (n) => (game.forcedRoll = n),
    challenge: (t) => (GG.challenges.forced = t),
    chance: (e) => (GG.chance.forced = e),
    flyer: () => GG.fx.forceFlyer(),
    lyn: () => (GG.lyn.forced = true),
    event: (id) => (GG.events.forced = id),
    item: (teamIdx, id, n) => { const t = S().teams[teamIdx]; if (id === 'skjold') t.fx.skjold = true; else t.inv[id] = (t.inv[id] || 0) + (n || 1); hud.update(); },
    harm: (teamIdx, id) => GG.items.harm(null, S().teams[teamIdx], id),
    score: (teamIdx, n) => GG.addScore(S().teams[teamIdx], n),
  };
})(window.GG);
