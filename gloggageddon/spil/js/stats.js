/* Statistik til "Aftenens højdepunkter" og prisuddelingen (awards.js).
   Logges løbende i GG.state.stats og vises også som tal i spillederpanelet. */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const st = (GG.stats = {});
  const S = () => {
    const s = GG.state.stats || (GG.state.stats = GG.freshStats());
    ['perf', 'teamCh', 'maxFail', 'finaleNej'].forEach((k) => { if (!s[k]) s[k] = {}; });
    return s;
  };
  const inc = (o, k, n) => { o[k] = (o[k] || 0) + (n == null ? 1 : n); };
  const okFail = (o, k) => (o[k] = o[k] || { ok: 0, fail: 0 });

  st.score = function (team, d, kind) {
    const s = S();
    if (kind === 'spend') inc(s.spent, team.id, -d);
    else if (d > 0) inc(s.earned, team.id, d);
    else inc(s.lost, team.id, -d);
  };
  st.buy = (team, item, pris) => S().buys.push({ team: team.id, item, pris, round: GG.state.round });
  st.harm = function (attacker, target, item, blocked) {
    const s = S();
    if (attacker) inc(s.harmGiven, attacker.id);
    if (blocked) inc(s.blocked, target.id);
    else inc(s.harmTaken, target.id);
  };
  st.frozen = (team) => inc(S().frozen, team.id);
  st.roast = (pid) => { if (pid) inc(S().roasts, pid); };
  st.event = (id) => S().events.push({ id, round: GG.state.round });
  st.power = (pid, id) => S().powers.push({ pid, id, round: GG.state.round });
  st.finaleNej = (team) => inc(S().finaleNej, team.id);
  /* Flest fejl i træk (kaldes efter hver bedømmelse) */
  st.streak = function (team) {
    const s = S();
    const n = (team.streak && team.streak.fail) || 0;
    if (n > (s.maxFail[team.id] || 0)) s.maxFail[team.id] = n;
  };

  st.challenge = function (team, res) {
    const s = S();
    const c = (s.challenges[res.type] = s.challenges[res.type] || { ok: 0, fail: 0 });
    if (res.ok) c.ok++; else c.fail++;
    const tc = okFail(s.teamCh[team.id] = s.teamCh[team.id] || {}, res.type);
    if (res.ok) tc.ok++; else tc.fail++;
    if (res.subject && res.subject.id) {
      const pc = okFail(s.perf[res.subject.id] = s.perf[res.subject.id] || {}, res.type);
      if (res.ok) pc.ok++; else pc.fail++;
    }
    if (res.dur > 0 && !res.noJudge) {
      const rec = { type: res.type, sek: Math.round(res.dur), team: team.id };
      if (!s.fastest || rec.sek < s.fastest.sek) s.fastest = rec;
      if (!s.slowest || rec.sek > s.slowest.sek) s.slowest = rec;
    }
  };
  /* "Rummet underkender" vender resultatet */
  st.flip = function (type, nowOk, team, subject) {
    const s = S();
    const flip = (c) => { if (!c) return; if (nowOk) { c.ok++; c.fail = Math.max(0, c.fail - 1); } else { c.fail++; c.ok = Math.max(0, c.ok - 1); } };
    flip(s.challenges[type]);
    if (team && s.teamCh[team.id]) flip(s.teamCh[team.id][type]);
    if (subject && subject.id && s.perf[subject.id]) flip(s.perf[subject.id][type]);
  };
})(window.GG);
