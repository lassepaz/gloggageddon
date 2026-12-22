/* Scener før og efter selve spillet: opsætning → hold → figurer → intro (+ tutorial) → … → slut. */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const U = GG.util;
  const scenes = (GG.scenes = {});
  const S = () => GG.state;
  const ui = () => document.getElementById('ui');

  GG.go = function (name, arg) {
    if (name !== 'resume') S().scene = name;
    GG.currentScene = scenes[name];
    ui().innerHTML = '';
    scenes[name].enter(arg);
    if (GG.save && name !== 'resume') GG.save();
  };

  /* ================= GENOPTAG ================= */
  scenes.resume = {
    enter(saved) {
      GG.hud.show(false);
      const info = GG.resumeInfo(saved);
      const d = new Date(saved.at || Date.now());
      const tid = `${d.getDate()}/${d.getMonth() + 1} kl. ${String(d.getHours()).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}`;
      const st = saved.live.scene === 'spil' && saved.cp ? saved.cp.state : saved.live;
      const names = (st.teams || []).map((t) => `${U.esc(t.name)} <b>${t.score}</b>`).join(' · ');
      GG.scroll.open(`<div class="center">${GG.pixel.img('ludvig', 7, null, 'wobble')}</div><h2>${GG.t('genoptagTitel')}</h2>
        <p class="center">${info.game ? GG.t('genoptagSpm', { n: info.n, akt: info.akt }) : GG.t('genoptagSetup')}</p>
        ${names ? `<p class="center small">${names}</p>` : ''}<p class="center dim small">${GG.t('genoptagGemt', { tid })}</p>
        <div class="row-btns"><button class="btn gold" data-choice="ja" data-space>${GG.t('genoptagFortsaet')} <span class="key">␣</span></button>
        <button class="btn ghost" data-choice="nej">${GG.t('genoptagNyt')}</button></div>`, { size: 'wide' });
      GG.waitChoice().then(async (c) => {
        await GG.scroll.close();
        if (c === 'ja') return GG.resumeFrom(saved);
        GG.clearSave();
        const keep = saved.live.settings && saved.live.settings.theme;
        GG.state = GG.createState();
        if (keep) GG.state.settings.theme = keep;
        GG.go('setup');
      });
    },
  };

  /* ================= OPSÆTNING ================= */
  const MIN = 4, MAX = 12;
  function newPlayer() {
    return { id: U.uid('p'), name: '', code: '', line: '', facts: null, hasCode: false, look: null, status: '' };
  }
  scenes.setup = {
    enter() {
      const s = S();
      GG.hud.show(false);
      GG.world.setScene(0, null, 777);
      while (s.players.length < MIN) s.players.push(newPlayer());
      this.render();
    },
    render() {
      const s = S();
      const st = s.settings;
      const themes = GG.themeIds().map((id) => `<button data-theme="${id}" class="${st.theme === id ? 'on' : ''}">${GG.THEMES[id].meta.knap}</button>`).join('');
      const rows = s.players.map((p, i) => `<div class="prow" data-pid="${p.id}">
          <span class="num">${i + 1}</span>
          <input type="text" data-f="name" maxlength="24" placeholder="${GG.tt('phNavn')}" value="${U.esc(p.name)}">
          <div><input type="text" data-f="code" placeholder="${GG.tt('phKode')}" value="${U.esc(p.code)}" autocomplete="off" spellcheck="false">
            <span class="status ${p.hasCode ? 'ok' : p.status ? 'err' : ''}">${p.hasCode ? GG.t('kodeModtaget') : p.status || ''}</span></div>
          <input type="text" data-f="line" maxlength="140" placeholder="${GG.tt('phLinje')}" value="${U.esc(p.line)}">
          <button class="btn ghost rm" data-rm="${p.id}" title="${GG.tt('fjern')}">✕</button></div>`).join('');
      const ok = this.valid();
      ui().innerHTML = `<div class="panel setup paper-tex">
        <div>
          <h1>${GG.t('setupTitel')}</h1>
          <label>${GG.t('temaLabel')}</label><div class="seg theme">${themes}</div>
          <label>${GG.t('laengdeLabel')}</label>
          <div class="seg"><button data-len="fuld" class="${st.length === 'fuld' ? 'on' : ''}">${GG.t('laengdeFuld')}</button><button data-len="hurtig" class="${st.length === 'hurtig' ? 'on' : ''}">${GG.t('laengdeHurtig')}</button></div>
          <label>${GG.t('drikkeLabel')}</label>
          <div class="seg"><button data-drinks="1" class="${st.drinks ? 'on' : ''}">${GG.t('til')}</button><button data-drinks="0" class="${!st.drinks ? 'on' : ''}">${GG.t('fra')}</button></div>
          <div class="hint">${GG.t('drikkeHint')}</div>
          <label>${GG.t('nisseLabel')}</label><input type="text" id="nisseName" maxlength="20" value="${U.esc(st.nisse)}">
          <div class="center" style="margin-top:24px">${GG.pixel.img('ludvig', 6, null, 'wobble')}</div>
        </div>
        <div>
          <h1>${GG.t('spillereTitel')} <span class="small dim">(${s.players.length}/${MAX})</span></h1>
          <div class="hint">${GG.t('spillereHint')}</div>
          <div class="players">${rows}</div>
          <div class="foot">
            <button class="btn alt" id="addP" ${s.players.length >= MAX ? 'disabled' : ''}>${GG.t('tilfoejSpiller')}</button>
            <button class="btn gold" id="demo">${GG.t('proeve')}</button>
            <button class="btn" id="goTeams" data-space ${ok ? '' : 'disabled'}>${GG.t('videreHold')} <span class="key">␣</span></button>
          </div>
          <div class="hint" style="text-align:right">${ok ? GG.t('klarTilHold') : GG.t('mangler', { min: MIN })}</div>
        </div></div>`;
      this.bind();
    },
    valid() {
      const ps = S().players;
      return ps.length >= MIN && ps.length <= MAX && ps.every((p) => p.name.trim());
    },
    bind() {
      const s = S();
      const root = ui();
      root.querySelectorAll('[data-theme]').forEach((b) => (b.onclick = () => {
        s.settings.theme = b.dataset.theme;
        GG.saveThemeChoice(b.dataset.theme);
        GG.applyTheme(b.dataset.theme);
        this.render();
      }));
      root.querySelectorAll('[data-len]').forEach((b) => (b.onclick = () => { s.settings.length = b.dataset.len; this.render(); }));
      root.querySelectorAll('[data-drinks]').forEach((b) => (b.onclick = () => { s.settings.drinks = b.dataset.drinks === '1'; this.render(); }));
      root.querySelector('#nisseName').oninput = (e) => { s.settings.nisse = e.target.value.trim() || 'Ludvig'; };
      root.querySelector('#addP').onclick = () => { if (s.players.length < MAX) { s.players.push(newPlayer()); this.render(); } };
      root.querySelector('#demo').onclick = () => this.demo();
      root.querySelector('#goTeams').onclick = () => { if (this.valid()) GG.go('teams'); };
      root.querySelectorAll('[data-rm]').forEach((b) => (b.onclick = () => {
        s.players = s.players.filter((p) => p.id !== b.dataset.rm);
        this.render();
      }));
      root.querySelectorAll('.prow input').forEach((inp) => {
        const p = s.players.find((x) => x.id === inp.closest('.prow').dataset.pid);
        inp.oninput = () => {
          p[inp.dataset.f] = inp.value;
          if (inp.dataset.f === 'code') this.decode(p, inp.closest('.prow'));
          if (inp.dataset.f === 'name') this.refreshFoot();
        };
      });
    },
    refreshFoot() {
      const ok = this.valid();
      const b = ui().querySelector('#goTeams');
      if (b) b.disabled = !ok;
      const h = ui().querySelector('.foot + .hint');
      if (h) h.innerHTML = ok ? GG.t('klarTilHold') : GG.t('mangler', { min: MIN });
    },
    async decode(p, row) {
      const st = row.querySelector('.status');
      const code = p.code.trim();
      if (!code) { p.facts = null; p.hasCode = false; p.status = ''; st.className = 'status'; st.innerHTML = ''; return; }
      try {
        const obj = await GG.codec.decode(code);
        if (p.code.trim() !== code) return; // nyere input
        p.facts = obj.f || {};
        p.hasCode = true;
        p.status = '';
        if (!p.name.trim() && obj.n) { p.name = String(obj.n).slice(0, 24); row.querySelector('[data-f=name]').value = p.name; }
        st.className = 'status ok';
        st.innerHTML = GG.t('kodeModtaget');
      } catch (e) {
        p.facts = null; p.hasCode = false; p.status = GG.t('kodeFejl');
        st.className = 'status err';
        st.innerHTML = p.status;
      }
      this.refreshFoot();
    },
    /* Prøvetilstand: 6 opdigtede spillere med rigtige kodede koder */
    async demo() {
      const s = S();
      const demo = GG.data('demoPlayers');
      s.players = [];
      for (const d of demo) {
        const code = await GG.codec.encode({ v: 1, n: d.navn, f: d.f });
        const p = newPlayer();
        p.code = code;
        p.line = d.linje || '';
        const obj = await GG.codec.decode(code);
        p.name = obj.n;
        p.facts = obj.f;
        p.hasCode = true;
        s.players.push(p);
      }
      this.render();
      GG.toast(GG.t('proeveToast'));
    },
  };

  /* ================= HOLD ================= */
  scenes.teams = {
    enter(keep) {
      GG.hud.show(false);
      if (keep && S().teams.length) this.render();
      else this.draw();
    },
    draw() {
      const s = S();
      const ps = U.shuffle(s.players.map((p) => p.id));
      const teams = [];
      for (let i = 0; i + 1 < ps.length; i += 2) teams.push([ps[i], ps[i + 1]]);
      if (ps.length % 2) teams[teams.length - 1].push(ps[ps.length - 1]);
      const names = U.shuffle(GG.data('teamNames'));
      const colors = U.shuffle(GG.data('teamColors'));
      s.teams = teams.map((pl, i) => ({
        id: 't' + i, name: names[i % names.length], color: colors[i % colors.length], players: pl, score: 0, pos: 0, lastFork: null,
        flags: {}, duelsLeft: 0, streak: { fail: 0, win: 0 },
      }));
      s.teams.forEach(GG.teamDefaults);
      s.order = U.shuffle(s.teams.map((_, i) => i));
      s.turnIndex = 0;
      this.render();
      GG.save();
    },
    render() {
      const s = S();
      ui().innerHTML = `<div class="scene-center" style="flex-direction:column;gap:30px">
        <div class="big-title wobble">${GG.t('holdTitel')}</div>
        <div class="teams-grid">${s.order.map((i) => s.teams[i]).map((t) => `<div class="team-card paper-tex"><h2><span class="swatch" style="background:${t.color}"></span>${U.esc(t.name)}</h2>
          <div class="names">${GG.teamPlayers(t).map((p) => U.esc(p.name)).join(' + ')}</div></div>`).join('')}</div>
        <div class="row-btns"><button class="btn gold" id="redraw">${GG.t('traekIgen')}</button><button class="btn" id="goChars" data-space>${GG.t('videreFigurer')} <span class="key">␣</span></button></div>
        <div class="hint" style="color:#fff;font-size:26px;text-shadow:0 2px 0 #000">${GG.t('holdHint')}</div></div>`;
      ui().querySelector('#redraw').onclick = () => { GG.sfx('terning'); this.draw(); };
      ui().querySelector('#goChars').onclick = () => GG.go('chars', 0);
      GG.fx.burst(240, 60, GG.data('burstColors'), 40);
    },
  };

  /* ================= FIGURER ================= */
  function randomLook() {
    const parts = GG.sprites.parts();
    return {
      color: U.pick(parts.colors), skin: U.pick(parts.skins), hat: U.pick(parts.hats).id,
      outfit: U.pick(parts.outfits).id, face: U.pick(Object.keys(Object.assign({}, GG.sprites.defaults.faces, parts.faces || {}))),
    };
  }
  scenes.chars = {
    enter(i) {
      this.i = i || 0;
      const p = this.player();
      const parts = GG.sprites.parts();
      // ugyldige dele (fx efter temaskift) → tilfældig
      if (!p.look || !parts.hats.find((h) => h.id === p.look.hat) || !parts.outfits.find((o) => o.id === p.look.outfit)) p.look = randomLook();
      if (!p.power || !GG.powers.list().some((k) => k.id === p.power)) p.power = U.pick(GG.powers.list()).id;
      this.render();
    },
    ordered() {
      const s = S();
      return s.order.map((i) => s.teams[i]).flatMap((t) => t.players.map(GG.player));
    },
    player() { return this.ordered()[this.i]; },
    render() {
      const list = this.ordered();
      const p = this.player();
      const team = GG.teamOf(p.id);
      const parts = GG.sprites.parts();
      const faces = Object.assign({}, GG.sprites.defaults.faces, parts.faces || {});
      const lk = p.look;
      const opt = (kind, id, label, lookPatch) => {
        const l = Object.assign({}, lk, lookPatch);
        return `<button class="${lk[kind] === id ? 'on' : ''}" data-k="${kind}" data-v="${id}">${GG.sprites.figureImg(l, 2)}<span>${label}</span></button>`;
      };
      ui().innerHTML = `<div class="panel charmaker paper-tex">
        <div class="preview">
          <div class="dim">${GG.t('figurTaeller', { i: this.i + 1, n: list.length })} · ${U.esc(team.name)}</div>
          <div class="who">${U.esc(p.name)}</div>
          <div class="bob">${GG.sprites.figureImg(lk, 13)}</div>
          <div class="row-btns"><button class="btn gold" id="rnd">${GG.t('tilfaeldig')}</button>
          ${this.i > 0 ? `<button class="btn ghost" id="prev">${GG.t('tilbage')}</button>` : ''}
          <button class="btn" id="next" data-space>${this.i < list.length - 1 ? GG.t('naesteSpiller') : GG.t('videreIntro')} <span class="key">␣</span></button></div>
        </div>
        <div class="opts">
          <h3>${GG.t('figFarve')}</h3><div class="swatches">${parts.colors.map((c) => `<button style="background:${c}" class="${lk.color === c ? 'on' : ''}" data-k="color" data-v="${c}"></button>`).join('')}</div>
          <h3>${GG.t('figHud')}</h3><div class="swatches">${parts.skins.map((c) => `<button style="background:${c}" class="${lk.skin === c ? 'on' : ''}" data-k="skin" data-v="${c}"></button>`).join('')}</div>
          <h3>${GG.t('figHat')}</h3><div class="choices">${parts.hats.map((h) => opt('hat', h.id, h.name, { hat: h.id })).join('')}</div>
          <h3>${GG.t('figToej')}</h3><div class="choices">${parts.outfits.map((o) => opt('outfit', o.id, o.name, { outfit: o.id })).join('')}</div>
          <h3>${GG.t('figAnsigt')}</h3><div class="choices">${Object.keys(faces).map((f) => opt('face', f, GG.data('faceNames')[f] || f, { face: f })).join('')}</div>
          <h3>${GG.t('figKraft')} <span class="small dim">${GG.t('figKraftHint')}</span></h3><div class="powers">${GG.powers.list().map((k) => `<button class="${p.power === k.id ? 'on' : ''}" data-pw-pick="${k.id}"><b>${k.ikon} ${U.esc(k.navn)}</b><span>${k.tekst}</span></button>`).join('')}</div>
        </div></div>`;
      ui().querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => { lk[b.dataset.k] = b.dataset.v; this.render(); GG.save(); }));
      ui().querySelectorAll('[data-pw-pick]').forEach((b) => (b.onclick = () => { p.power = b.dataset.pwPick; this.render(); GG.save(); }));
      ui().querySelector('#rnd').onclick = () => { p.look = randomLook(); this.render(); };
      const prev = ui().querySelector('#prev');
      if (prev) prev.onclick = () => GG.go('chars', this.i - 1);
      ui().querySelector('#next').onclick = () => {
        if (this.i < list.length - 1) GG.go('chars', this.i + 1);
        else GG.go('intro');
      };
    },
  };

  /* ================= INTRO + TUTORIAL ================= */
  scenes.intro = {
    async enter() {
      S().players.forEach((p) => { if (!p.look) p.look = randomLook(); });
      const story = GG.data('story');
      let shown = 1;
      const html = () => `<div class="center">${GG.pixel.img('ludvigTrone', 8, null, 'wobble')}</div>
        ${story.slice(0, shown).map((p) => `<p>${U.fill(p, GG.baseVars())}</p>`).join('')}
        <div class="row-btns"><button class="btn" data-choice="n" data-space>${shown < story.length ? GG.t('mere') : GG.t('videreTutorial')} <span class="key">␣</span></button>
        <button class="btn ghost" data-choice="skip">${GG.t('springOverIntro')}</button></div>`;
      GG.scroll.open(`<h2>${GG.t('introTitel')}</h2>` + html(), { size: 'wide' });
      for (;;) {
        const c = await GG.waitChoice();
        if (c === 'skip' || shown >= story.length) break;
        shown++;
        GG.scroll.set(`<h2>${GG.t('introTitel')}</h2>` + html());
      }
      await GG.scroll.close();
      await GG.tutorial.run();
      GG.game.begin();
    },
  };

  /* ================= SLUT =================
     Finalen (finale.js), højdepunkter, prisuddeling og vinder + slutrulle (awards.js) ligger i egne filer. */
})(window.GG);
