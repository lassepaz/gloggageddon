/* Spillederpanelet (tast G eller den lille ⚙-knap). Spillederen spiller selv med, så panelet viser
   ALDRIG svar, fakta eller koder – kun holdnavne, tal og knapper.
   Indeholder også fortryd-stakken (GG.undo), som alle smil-ændringer, køb, flytninger og begivenheder bruger. */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const U = GG.util;
  const S = () => GG.state;

  /* ---------- Fortryd ---------- */
  const undo = (GG.undo = { stack: [], restoring: false });
  let grouping = false;
  /* Tager et øjebliksbillede FØR en ændring. Ændringer i samme JS-tick samles til én handling. */
  undo.push = function (label) {
    const s = S();
    if (undo.restoring || s.scene !== 'spil' || !s.teams.length) return;
    if (grouping && undo.stack.length) { if (label) undo.stack[undo.stack.length - 1].labels.push(label); return; }
    grouping = true;
    setTimeout(() => (grouping = false), 0);
    undo.stack.push({
      labels: label ? [label] : [],
      teams: s.teams.map((t) => U.clone({ id: t.id, score: t.score, pos: t.pos, lastFork: t.lastFork, inv: t.inv, flags: t.flags, duelsLeft: t.duelsLeft })),
      finishers: s.finishers.slice(), traps: U.clone(s.traps), ev: U.clone(s.ev), stats: U.clone(s.stats),
    });
    if (undo.stack.length > 30) undo.stack.shift();
  };
  const replace = (obj, src) => { Object.keys(obj).forEach((k) => delete obj[k]); Object.assign(obj, src); };
  undo.pop = function () {
    const snap = undo.stack.pop();
    if (!snap) return null;
    const s = S();
    undo.restoring = true;
    snap.teams.forEach((st) => {
      const t = GG.teamById(st.id);
      if (!t) return;
      t.score = st.score; t.pos = st.pos; t.lastFork = st.lastFork; t.duelsLeft = st.duelsLeft;
      replace(t.inv, st.inv); replace(t.flags, st.flags);
    });
    s.finishers = snap.finishers.slice();
    s.traps.length = 0; snap.traps.forEach((x) => s.traps.push(x));
    replace(s.ev, snap.ev);
    replace(s.stats, snap.stats);
    undo.restoring = false;
    if (s.board) GG.world.syncPawns();
    GG.hud.update();
    GG.save(true);
    return snap.labels.join(' · ') || GG.tt('gmHandling');
  };
  undo.peek = () => { const t = undo.stack[undo.stack.length - 1]; return t ? t.labels.join(' · ') || GG.tt('gmHandling') : null; };
  undo.clear = () => (undo.stack.length = 0);

  /* ---------- Panelet ---------- */
  const gm = (GG.gm = { open: false, hold: false, el: null });
  gm.init = function () {
    gm.el = document.createElement('div');
    gm.el.id = 'gm';
    document.getElementById('stage').appendChild(gm.el);
    gm.badge = document.createElement('div');
    gm.badge.className = 'gm-badge';
    document.getElementById('stage').appendChild(gm.badge);
    gm.el.addEventListener('click', onClick);
    gm.el.addEventListener('change', onFile);
    gm.el.addEventListener('input', (e) => {
      if (!e.target.matches('[data-gm-vol]')) return;
      S().settings.lydStyrke = (+e.target.value) / 100;
      const b = e.target.parentNode.querySelector('b');
      if (b) b.textContent = e.target.value + '%';
      GG.save();
    });
    gm.el.addEventListener('change', (e) => { if (e.target.matches('[data-gm-vol]')) GG.sfx('smilPlus'); });
  };
  gm.toggle = () => (gm.open ? gm.close() : gm.show());
  gm.show = function () {
    gm.open = true;
    GG.paused = true;
    gm.render();
    gm.el.classList.add('open');
  };
  gm.close = function () {
    gm.open = false;
    gm.el.classList.remove('open');
    GG.paused = gm.hold || GG.book.open;
    gm.updateBadge();
  };
  gm.updateBadge = function () {
    gm.badge.innerHTML = gm.hold ? GG.t('gmPauseBadge') : '';
    gm.badge.classList.toggle('on', gm.hold);
  };

  function statsHtml() {
    const s = S(), st = s.stats, info = GG.challenges.info();
    const n = (o, id) => (o && o[id]) || 0;
    const rows = s.teams.map((t) => `<tr><td>${U.esc(t.name)}</td><td>${n(st.earned, t.id)}</td><td>${n(st.lost, t.id)}</td><td>${n(st.spent, t.id)}</td>
      <td>${n(st.harmGiven, t.id)}</td><td>${n(st.harmTaken, t.id)}</td><td>${n(st.frozen, t.id)}</td></tr>`).join('');
    let ok = 0, fail = 0;
    Object.values(st.challenges).forEach((c) => { ok += c.ok; fail += c.fail; });
    const rec = (r) => r ? `${info[r.type] ? info[r.type].title : r.type} · ${r.sek} s · ${U.esc((GG.teamById(r.team) || {}).name || '')}` : '–';
    const roasts = Object.entries(st.roasts).sort((a, b) => b[1] - a[1]).slice(0, 6)
      .map(([pid, c]) => `${U.esc((GG.player(pid) || {}).name || '?')} ${c}`).join(' · ') || '–';
    return `<table class="gm-stats"><tr><th></th><th>${GG.t('statTjent')}</th><th>${GG.t('statTabt')}</th><th>${GG.t('statBrugt')}</th><th>${GG.t('statGivet')}</th><th>${GG.t('statModtaget')}</th><th>${GG.t('statFrosset')}</th></tr>${rows}</table>
      <div class="gm-line">${GG.t('statKlaret')}: <b>${ok}</b> · ${GG.t('statFejlet')}: <b>${fail}</b> · ${GG.t('statKoeb')}: <b>${st.buys.length}</b></div>
      <div class="gm-line">${GG.t('statHurtigst')}: ${rec(st.fastest)}</div><div class="gm-line">${GG.t('statLangsomst')}: ${rec(st.slowest)}</div>
      <div class="gm-line">${GG.t('statRoasts')}: ${roasts}</div>`;
  }

  gm.render = function () {
    const s = S();
    const inGame = s.scene === 'spil' && s.teams.length && s.board;
    const busy = !!GG.flow.current;
    const last = undo.peek();
    const teams = inGame ? s.teams.map((t) => `<div class="gm-team"><span class="swatch" style="background:${t.color}"></span><span class="nm">${U.esc(t.name)}</span>
      <button class="btn small bad" data-gm="minus" data-t="${t.id}">−</button><b class="sc">${t.score}</b><button class="btn small good" data-gm="plus" data-t="${t.id}">+</button>
      <span class="gm-sep"></span><button class="btn small ghost" data-gm="back" data-t="${t.id}" title="${GG.tt('gmFeltTilbage')}">◀</button><span class="lbl">${GG.t('gmFelt')}</span><button class="btn small ghost" data-gm="fwd" data-t="${t.id}" title="${GG.tt('gmFeltFrem')}">▶</button></div>`).join('')
      : `<p class="dim">${GG.t('gmIkkeISpil')}</p>`;
    gm.el.innerHTML = `<div class="gm-panel paper-tex">
      <div class="gm-head"><h2>${GG.t('gmTitel')}</h2><span class="dim small">${GG.t('gmHint')}</span><button class="btn ghost" data-gm="close">${GG.t('gmLuk')} <span class="key">G</span></button></div>
      <div class="gm-cols">
        <section><h3>${GG.t('gmSmil')}</h3>${teams}</section>
        <section><h3>${GG.t('gmStyring')}</h3>
          <button class="btn" data-gm="undo" ${inGame && last ? '' : 'disabled'}>↶ ${GG.t('gmFortryd')}</button><div class="gm-undo small dim">${last ? U.esc(last) : GG.t('gmFortrydIntet')}</div>
          <button class="btn alt" data-gm="skip" ${busy ? '' : 'disabled'}>⏭ ${GG.t('gmSpring')}</button>
          <button class="btn alt" data-gm="redraw" ${busy ? '' : 'disabled'}>🔀 ${GG.t('gmNy')}</button>
          <button class="btn gold" data-gm="hold">${gm.hold ? '▶ ' + GG.t('gmFortsaet') : '⏸ ' + GG.t('gmPause')}</button>
          <button class="btn bad" data-gm="endact" ${inGame && !GG.game.endActNow ? '' : 'disabled'}>🏁 ${GG.game.endActNow ? GG.t('gmAfslutValgt') : GG.t('gmAfslut')}</button>
          <button class="btn ghost" data-gm="lyd">${s.settings.lyd === false ? '🔇' : '🔊'} ${GG.t('gmLyd', { s: s.settings.lyd === false ? GG.tt('fra') : GG.tt('til') })}</button>
          <label class="gm-vol small">${GG.t('gmLydstyrke')} <input type="range" min="0" max="100" step="5" data-gm-vol value="${Math.round((s.settings.lydStyrke == null ? 0.7 : s.settings.lydStyrke) * 100)}" ${s.settings.lyd === false ? 'disabled' : ''}><b>${Math.round((s.settings.lydStyrke == null ? 0.7 : s.settings.lydStyrke) * 100)}%</b></label>
        </section>
        <section><h3>${GG.t('gmGem')}</h3>
          <button class="btn" data-gm="export">💾 ${GG.t('gmEksport')}</button>
          <label class="btn ghost file">📂 ${GG.t('gmImport')}<input type="file" accept=".json,application/json" hidden></label>
          <div class="small dim">${GG.t('gmGemHint')}</div>
          <h3>${GG.t('gmStat')}</h3>${inGame ? statsHtml() : '–'}
        </section>
      </div></div>`;
  };

  function msg(html) { GG.toast(html, 2600); }

  async function onClick(e) {
    const b = e.target.closest('[data-gm]');
    if (!b || b.disabled) return;
    const s = S();
    const t = b.dataset.t ? GG.teamById(b.dataset.t) : null;
    switch (b.dataset.gm) {
      case 'close': gm.close(); return;
      case 'plus': GG.addScore(t, 1, { ignoreShield: true, kind: 'adjust' }); break;
      case 'minus': GG.addScore(t, -1, { ignoreShield: true, kind: 'adjust' }); break;
      case 'fwd': case 'back': {
        const node = GG.world.nodeById(t.pos);
        const to = b.dataset.gm === 'fwd' ? node.next[0] : node.prev[0];
        if (to == null) break;
        undo.push(GG.tt('undoFlyt', { hold: t.name }));
        t.pos = to;
        if (to !== s.board.goal) s.finishers = s.finishers.filter((id) => id !== t.id);
        GG.world.syncPawns();
        GG.save();
        break;
      }
      case 'undo': { const l = undo.pop(); if (l) msg(GG.t('gmFortrudt', { v: l })); break; }
      case 'skip': if (GG.flow.current) { GG.flow.current.abort({ skipped: true }); gm.close(); msg(GG.t('sprungetOver')); } return;
      case 'redraw': if (GG.flow.current) { GG.flow.current.abort({ redraw: true }); gm.close(); } return;
      case 'hold': gm.hold = !gm.hold; break;
      case 'endact': GG.game.endActNow = true; msg(GG.t('gmAfslutToast')); break;
      case 'lyd': s.settings.lyd = s.settings.lyd === false; GG.save(); if (s.settings.lyd) setTimeout(() => GG.sfx('butik'), 50); break;
      case 'export': {
        const blob = new Blob([GG.exportSave()], { type: 'application/json' });
        const a = document.createElement('a');
        const d = new Date();
        a.href = URL.createObjectURL(blob);
        a.download = `gloggageddon-gemt-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}-${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}.json`;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        msg(GG.t('gmEksportOk'));
        return;
      }
      default: return;
    }
    gm.render();
  }
  function onFile(e) {
    const inp = e.target;
    if (!inp.files || !inp.files[0]) return;
    const fr = new FileReader();
    fr.onload = () => {
      if (GG.importSave(String(fr.result))) { msg(GG.t('gmImportOk')); setTimeout(() => location.reload(), 900); }
      else msg(GG.t('gmImportFejl'));
    };
    fr.readAsText(inp.files[0]);
    inp.value = '';
  }
})(window.GG);
