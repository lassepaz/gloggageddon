/* Autosave og genoptag.
   - GG.save() gemmer hele state i localStorage (kort forsinkelse, så mange ændringer samles).
   - GG.checkpoint(next) tager et øjebliksbillede ved hver turstart/turslut. Genindlæses siden midt i en
     tur, fortsætter spillet fra det seneste checkpoint: færdige ture, køb og smil er bevaret, og den
     halvt spillede tur spilles forfra.
   - Eksport/import (spillederpanelet) bruger det samme format som en .json-fil. */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const U = GG.util;
  const KEY = 'gg-save';
  const save = (GG.saveGame = { cp: null, timer: null });

  function payload() {
    return { app: 'gloggageddon', v: GG.STATE_VERSION, at: Date.now(), cp: save.cp, live: GG.state };
  }
  function write() {
    save.timer = null;
    try { localStorage.setItem(KEY, JSON.stringify(payload())); } catch (e) { /* fuld eller blokeret – spillet kører videre */ }
  }
  GG.save = function (now) {
    if (now) { clearTimeout(save.timer); write(); return; }
    if (!save.timer) save.timer = setTimeout(write, 250);
  };
  /* next: hvad spillet skal gøre, når det genoptages herfra: 'turn' | 'round' | 'actShop' | 'act' | 'slut' */
  GG.checkpoint = function (next) {
    save.cp = { next, state: U.clone(GG.state) };
    GG.save(true);
  };
  GG.readSave = function () {
    try {
      const o = JSON.parse(localStorage.getItem(KEY));
      return o && o.live && Array.isArray(o.live.players) ? o : null;
    } catch (e) { return null; }
  };
  GG.clearSave = function () {
    save.cp = null;
    clearTimeout(save.timer); save.timer = null;
    try { localStorage.removeItem(KEY); } catch (e) {}
  };
  GG.exportSave = function () {
    GG.save(true);
    return JSON.stringify(payload(), null, 1);
  };
  /* Kontrollerer og lægger en importeret fil på plads. Returnerer true/false. */
  GG.importSave = function (text) {
    try {
      const o = JSON.parse(text);
      if (!o || o.app !== 'gloggageddon' || !o.live || !Array.isArray(o.live.players)) return false;
      localStorage.setItem(KEY, JSON.stringify(o));
      return true;
    } catch (e) { return false; }
  };

  /* Kan et gemt spil fortsættes? */
  const END_SCENES = ['finale', 'hoejdepunkter', 'priser'];
  GG.canResume = function (o) {
    const sc = o.live.scene;
    if (sc === 'spil' || END_SCENES.includes(sc)) return true;
    if (sc === 'teams' || sc === 'chars' || sc === 'intro') return o.live.teams && o.live.teams.length > 0;
    if (sc === 'setup') return o.live.players.some((p) => (p.name && p.name.trim()) || p.hasCode);
    return false;
  };
  /* Hvilken runde/akt genoptages der fra (til teksten) */
  GG.resumeInfo = function (o) {
    if (END_SCENES.includes(o.live.scene)) return { game: true, n: o.live.round, akt: o.live.act, end: o.live.scene };
    if (o.live.scene !== 'spil') return { game: false };
    const st = o.cp ? o.cp.state : o.live;
    const next = o.cp ? o.cp.next : 'act';
    let n = st.round, akt = st.act;
    if (next === 'round' || next === 'act' || next === 'actShop') n = st.round + (next === 'actShop' ? 0 : 1);
    if (next === 'act') akt = st.act + 1;
    return { game: true, n: Math.max(1, n), akt: Math.max(1, akt) };
  };

  GG.resumeFrom = function (o) {
    const sc = o.live.scene;
    if (sc === 'spil') {
      const cp = o.cp || { next: 'act', state: Object.assign(U.clone(o.live), { act: 0 }) };
      GG.loadState(U.clone(cp.state));
      save.cp = cp;
      GG.applyTheme(GG.state.settings.theme);
      return GG.game.resume(cp.next);
    }
    GG.loadState(U.clone(o.live));
    GG.applyTheme(GG.state.settings.theme);
    if (END_SCENES.includes(sc)) {
      if (GG.state.board) { GG.world.setScene(Math.max(0, GG.state.act - 1), GG.state.board); GG.world.syncPawns(); }
      return GG.go(sc);
    }
    if (sc === 'teams') return GG.go('teams', true);
    if (sc === 'chars') return GG.go('chars', 0);
    if (sc === 'intro') return GG.go('intro');
    GG.go('setup');
  };
})(window.GG);
