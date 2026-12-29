/* Hele spiltilstanden i ÉT serialiserbart objekt (kun JSON-data: ingen DOM, ingen funktioner).
   Autosave (save.js) gemmer det i localStorage efter hver handling; GG.loadState() læser det igen. */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  GG.STATE_VERSION = 3;
  GG.calm = true; // rolig skærm: ingen vandrende zombier, ingen flyver, ingen rysten, færre partikler (se også .calm i spil.css)
  document.documentElement.classList.toggle('calm', GG.calm);

  GG.freshStats = () => ({
    earned: {}, lost: {}, spent: {},        // smil pr. hold
    buys: [],                               // {team, item, pris, round}
    harmGiven: {}, harmTaken: {}, blocked: {}, // ulemper pr. hold
    frozen: {},                             // frosne (oversprungne) ture pr. hold
    challenges: {},                         // type → {ok, fail}
    roasts: {},                             // spiller-id → antal roasts
    fastest: null, slowest: null,           // {type, sek, team}
    events: [],
    perf: {},                               // spiller-id → type → {ok, fail} (den der mimede/tegnede)
    teamCh: {},                             // hold-id → type → {ok, fail}
    maxFail: {},                            // hold-id → flest fejl i træk
    finaleNej: {},                          // hold-id → forkerte svar i finalen
  });

  GG.createState = function () {
    return {
      v: GG.STATE_VERSION,
      scene: 'setup',
      seed: GG.util.newSeed(),
      settings: { theme: 'jul', length: 'hurtig', drinks: false, nisse: 'Ludvig', lyd: true, lydStyrke: 0.7 },
      players: [],      // {id, name, facts:{felt:værdi}, line, look:{…}, hasCode, power} – power = startkort
      teams: [],        // {id, name, color, players:[id], score, pos, lastFork, path, flags:{}, duelsLeft, streak, inv:{dobbelt,skip,skjold}, catchup}
      order: [],        // holdenes rækkefølge (indeks i teams)
      act: 0,
      acts: 1,
      maxRounds: 8,     // sikkerhedsloft pr. akt – normalt slutter akten, når første hold er i mål
      round: 0,         // runder i alt
      roundInAct: 0,    // runde i denne akt (den, der vises)
      finishers: [],    // hold-id'er i mål i denne akt, i rækkefølge
      turnIndex: 0,
      board: null,      // aktuelt kort {seed, env, nodes:[{id,x,y,type,next:[],fork}], start, goal}
      turn: null,
      usedFacts: [],    // fakta-, sang-, opgave- og udsagns-id'er der er vist
      usedQuiz: [],
      usedChallengeTypes: [],
      chanceDeck: [],
      history: [],      // {round, team, type, ok}
      gags: { pris: 499, liste: [], rosiner: 0, kedsomhed: 35, kursus: 0 },
      tutorialSeen: false,
      traps: [],        // {node, by} – usynlige fælder fra "Grinchens nat"
      missions: [],     // {pid, team, text, round} – hemmelige missioner
      ev: { double: null, shopClosedRound: null, last: 0 }, // begivenheder
      stats: GG.freshStats(),
      figLines: [],     // figur-replikker der er brugt i dette spil (ingen gentagelser)
      finale: null,     // Nissens gåde (finale.js)
      awards: null,     // højdepunkter og priser (awards.js)
    };
  };

  /* Felter, som hold og spillere skal have i etape 2 */
  GG.teamDefaults = function (t) {
    t.flags = t.flags || {};
    t.streak = t.streak || { fail: 0, win: 0 };
    t.inv = Object.assign({ dobbelt: 0, skip: 0, skjold: 0 }, t.inv || {});
    t.catchup = !!t.catchup;
    return t;
  };

  /* Version 3 har et nyt kort og nye regler – ældre gemte spil kan ikke fortsættes */
  GG.canUseSave = (v) => v >= 3 && v <= GG.STATE_VERSION;
  /* Udfylder manglende felter i et gemt spil */
  GG.migrateState = function (s) {
    const fresh = GG.createState();
    Object.keys(fresh).forEach((k) => { if (s[k] === undefined) s[k] = fresh[k]; });
    s.settings = Object.assign({}, fresh.settings, s.settings || {});
    s.ev = Object.assign({}, fresh.ev, s.ev || {});
    s.stats = Object.assign(GG.freshStats(), s.stats || {});
    (s.teams || []).forEach(GG.teamDefaults);
    (s.players || []).forEach((p) => { if (p.power === undefined) p.power = null; });
    s.v = GG.STATE_VERSION;
    return s;
  };

  GG.state = GG.createState();

  GG.saveState = () => JSON.stringify(GG.state);
  GG.loadState = function (json) {
    const s = typeof json === 'string' ? JSON.parse(json) : json;
    if (!s || !GG.canUseSave(s.v) || !Array.isArray(s.players)) throw new Error('Ukendt gemt spil');
    GG.state = GG.migrateState(s);
    return GG.state;
  };

  /* Små opslag */
  GG.player = (id) => GG.state.players.find((p) => p.id === id);
  GG.teamOf = (pid) => GG.state.teams.find((t) => t.players.includes(pid));
  GG.teamById = (id) => GG.state.teams.find((t) => t.id === id);
  GG.teamPlayers = (team) => team.players.map(GG.player).filter(Boolean);
  GG.teamNames = (team) => {
    const n = GG.teamPlayers(team).map((p) => p.name);
    if (n.length <= 1) return n.join('');
    return n.slice(0, -1).join(', ') + ' ' + GG.tt('og') + ' ' + n[n.length - 1];
  };
  GG.currentTeam = () => {
    const s = GG.state;
    if (!s.teams.length) return null;
    return s.teams[s.order[s.turnIndex % s.order.length]];
  };
  GG.nextTeam = () => {
    const s = GG.state;
    return s.teams[s.order[(s.turnIndex + 1) % s.order.length]];
  };
  GG.leader = (exceptTeam) => {
    const ts = GG.state.teams.filter((t) => t !== exceptTeam).slice().sort((a, b) => b.score - a.score);
    return ts[0] || null;
  };
  GG.inGoal = (team) => GG.state.finishers.includes(team.id);

  /* Smil-ændring. Et skjold (inv.skjold) blokerer ét tab. Kan ikke gå under 0. Returnerer faktisk ændring.
     opts.kind: 'spend' (køb i butikken), 'adjust' (rettelse). */
  GG.addScore = function (team, delta, opts) {
    opts = opts || {};
    if (delta < 0 && team.score > 0 && team.inv.skjold > 0 && !opts.ignoreShield) {
      if (GG.undo) GG.undo.push(GG.tt('undoSmil', { hold: team.name, d: 0 }));
      team.inv.skjold--;
      if (GG.toast) GG.toast(GG.t('skjoldBrugt', { hold: team.name }));
      if (GG.hud) GG.hud.update();
      return 0;
    }
    if (GG.undo && delta) GG.undo.push(GG.tt('undoSmil', { hold: team.name, d: (delta > 0 ? '+' : '') + delta }));
    const before = team.score;
    team.score = Math.max(0, team.score + delta);
    const d = team.score - before;
    if (d) {
      if (GG.stats) GG.stats.score(team, d, opts.kind);
      if (opts.kind !== 'spend' && GG.sfx) GG.sfx(d > 0 ? 'smilPlus' : 'smilMinus');
    }
    if (GG.hud) GG.hud.update();
    return d;
  };
})(window.GG);
