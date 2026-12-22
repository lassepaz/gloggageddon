/* Opstart: skalering, hovedløkke, pausable ure, knap-valg og tastatur. */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  GG.paused = false;

  /* ---------- Skalering 1920×1080 → vindue ---------- */
  function fit() {
    const st = document.getElementById('stage');
    const s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    st.style.transform = `translate(${(window.innerWidth - 1920 * s) / 2}px, ${(window.innerHeight - 1080 * s) / 2}px) scale(${s})`;
  }
  window.addEventListener('resize', fit);

  /* ---------- Forløb der kan afbrydes ----------
     Alle ventepunkter (knapvalg, ure, GG.wait) får et løbenummer. Spillederpanelet kan afbryde en
     igangværende udfordring: GG.flow.cancelSince(mærke) fjerner ventepunkterne uden at opfylde dem,
     så det forladte forløb aldrig vågner igen. */
  const timers = [];
  const choiceStack = [];
  GG.time = 0; // spilletid i sekunder (står stille under pause)
  const flow = (GG.flow = { seq: 1, current: null });
  flow.mark = () => flow.seq;
  flow.cancelSince = function (m) {
    for (let i = choiceStack.length - 1; i >= 0; i--) if (choiceStack[i].id >= m) choiceStack.splice(i, 1);
    for (let i = timers.length - 1; i >= 0; i--) if (timers[i].id >= m) timers.splice(i, 1);
    GG.clock.list.forEach((c) => { if (c.id >= m) c.stopped = true; });
  };
  /* Kører fn som et afbrydeligt forløb. abort(v) får run() til at returnere v med det samme. */
  flow.run = async function (fn) {
    const m = flow.seq++;
    let abortRes;
    const ab = new Promise((r) => (abortRes = r));
    const me = { mark: m, abort(v) { if (flow.current !== me) return; flow.cancelSince(m); flow.current = null; abortRes(v); } };
    const prev = flow.current;
    flow.current = me;
    try { return await Promise.race([fn(), ab]); }
    finally { if (flow.current === me) flow.current = prev; }
  };

  /* ---------- Pausable tid ---------- */
  GG.wait = function (ms) {
    return new Promise((res) => timers.push({ left: ms / 1000, res, id: flow.seq++ }));
  };
  GG.clock = {
    list: [],
    active: () => GG.clock.list.some((c) => !c.stopped),
    /* Nedtælling der vises i el. onTick(sekunderTilbage) kaldes hvert hele sekund. */
    countdown(seconds, el, onTick) {
      let res;
      const c = { id: flow.seq++, left: seconds, shown: seconds, stopped: false, el, onTick, done: new Promise((r) => (res = r)) };
      c.finish = () => { if (!c.stopped) { c.stopped = true; res(); } };
      c.stop = () => { c.stopped = true; res(); };
      if (el) el.textContent = seconds;
      GG.clock.list.push(c);
      return c;
    },
    update(dt) {
      GG.clock.list.forEach((c) => {
        if (c.stopped) return;
        c.left -= dt;
        const s = Math.max(0, Math.ceil(c.left));
        if (s !== c.shown) {
          c.shown = s;
          if (c.el) { c.el.textContent = s; c.el.classList.toggle('low', s <= 5); }
          if (s <= 5 && s > 0) GG.sfx('tick');
          if (c.onTick) c.onTick(s);
        }
        if (c.left <= 0) c.finish();
      });
      GG.clock.list = GG.clock.list.filter((c) => !c.stopped);
    },
  };

  /* ---------- Valg via knapper med data-choice (stak, så en tutorial kan lægge sig ovenpå) ---------- */
  GG.waitChoice = function () {
    let entry;
    const p = new Promise((res) => { entry = { res, id: flow.seq++ }; choiceStack.push(entry); });
    p.cancel = () => { const i = choiceStack.indexOf(entry); if (i >= 0) choiceStack.splice(i, 1); };
    return p;
  };
  /* Venter på et knapvalg ELLER at et ur løber ud ('tid'). */
  GG.raceChoice = async function (clock) {
    const p = GG.waitChoice();
    const r = await Promise.race([p, clock.done.then(() => 'tid')]);
    if (r === 'tid') p.cancel();
    clock.stop();
    return r;
  };
  GG.pendingChoices = () => choiceStack.length;
  GG.choose = function (value) {
    const r = choiceStack.pop();
    if (r) r.res(value);
  };
  const gmOpen = () => !!(GG.gm && (GG.gm.open || GG.gm.hold));
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-choice]');
    if (!b || b.disabled || GG.book.open || gmOpen()) return;
    if (!b.closest('#overlay, #ui, #hud')) return;
    GG.choose(b.dataset.choice);
  });

  /* ---------- Tastatur ---------- */
  function visible(el) {
    return el && el.offsetParent !== null && !el.disabled;
  }
  GG.pressSpace = function () {
    const layers = ['#overlay', '#ui'];
    for (const sel of layers) {
      const els = Array.from(document.querySelectorAll(sel + ' [data-space]')).filter(visible);
      if (els.length) { els[els.length - 1].click(); return true; }
      if (sel === '#overlay' && document.querySelector('#overlay .scroll')) return false;
    }
    return false;
  };
  document.addEventListener('keydown', (e) => {
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || e.target.isContentEditable) {
      if (e.key === 'Escape') e.target.blur();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 'g' && GG.gm) { e.preventDefault(); GG.gm.toggle(); return; }
    if (gmOpen()) { if (e.key === 'Escape') GG.gm.close(); return; }
    if (k === 'r') { e.preventDefault(); GG.book.toggle(); return; }
    if (k === 'f') { e.preventDefault(); toggleFull(); return; }
    if (e.key === 'Escape') {
      if (GG.book.open) { GG.book.close(); return; }
      const esc = Array.from(document.querySelectorAll('#overlay [data-choice="fortryd"]')).filter(visible)[0];
      if (esc) esc.click();
      return;
    }
    if (GG.book.open) return;
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); GG.pressSpace(); return; }
    if (k === 'd') { const b = Array.from(document.querySelectorAll('[data-choice="duel"]')).filter(visible)[0]; if (b) b.click(); return; }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      const f = Array.from(document.querySelectorAll('[data-fork]')).filter(visible);
      if (f.length) f[e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? 0 : f.length - 1].click();
    }
  });
  function toggleFull() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => {});
    else document.exitFullscreen && document.exitFullscreen();
  }
  GG.toggleFull = toggleFull;

  /* ---------- Hovedløkke ---------- */
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.1, (now - last) / 1000) * (GG.speed || 1); // GG.speed: kun til test
    last = now;
    if (!GG.paused) {
      GG.time += dt;
      for (let i = timers.length - 1; i >= 0; i--) {
        timers[i].left -= dt;
        if (timers[i].left <= 0) { const t = timers.splice(i, 1)[0]; t.res(); }
      }
      GG.clock.update(dt);
      GG.world.update(dt);
      GG.fx.update(dt);
    }
    GG.world.render();
    GG.fx.render();
    requestAnimationFrame(loop);
  }

  /* ---------- Opstart ---------- */
  GG.onThemeChange = function () {
    if (GG.world.ctx) {
      GG.world.setScene(GG.world.envIndex, GG.world.board);
      if (GG.state.teams.length && GG.state.board) GG.world.syncPawns();
    }
    if (GG.fx.ctx) GG.fx.setup();
    if (GG.hud) GG.hud.update();
  };

  window.addEventListener('DOMContentLoaded', () => {
    fit();
    GG.world.init(document.getElementById('world'));
    GG.fx.init(document.getElementById('fxc'));
    const saved = GG.readSave ? GG.readSave() : null;
    const resumable = saved && GG.canResume(saved);
    const id = resumable && saved.live.settings && GG.THEMES[saved.live.settings.theme] ? saved.live.settings.theme : GG.pickThemeFromUrl();
    GG.state.settings.theme = id;
    GG.applyTheme(id);
    GG.world.setScene(0, null, 777);
    GG.fx.setup();
    GG.hud.init();
    if (GG.gm) GG.gm.init();
    if (resumable) GG.go('resume', saved);
    else GG.go('setup');
    requestAnimationFrame(loop);
  });
})(window.GG);
