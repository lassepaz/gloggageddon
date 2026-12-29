/* Multiple choice til alle quizspørgsmål (duel, lyn-spørgsmål, Lynrunden og gætte-udfordringerne).
   Et spørgsmål er {q, a, f:[3 forkerte svar]}. Uden f vises det som fritekst (som i etape 1).
   `let: true` = for let til duellen (bruges kun i lyn-spørgsmål og Lynrunden). */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const U = GG.util;
  const quiz = (GG.quiz = {});
  quiz.LETTERS = ['A', 'B', 'C', 'D'];

  /* Blander svarmulighederne: {q, a, opts:[4] | null, right} */
  quiz.wrong = (q) => q.f || GG.dataMerge('quizForkerte')[q.q] || null;
  quiz.prep = function (q) {
    const f = quiz.wrong(q);
    if (!f || f.length < 3) return { q: q.q, a: q.a, opts: null, right: -1 };
    const opts = U.shuffle([q.a].concat(f.slice(0, 3)));
    return { q: q.q, a: q.a, opts, right: opts.indexOf(q.a) };
  };

  /* buttons: svarmulighederne er knapper (data-choice o0..o3), som spillederen klikker på */
  quiz.html = function (p, buttons) {
    if (!p.opts) return '';
    return `<div class="mc">${p.opts.map((o, i) => buttons
      ? `<button class="opt" data-choice="o${i}" data-o="${i}"><b>${quiz.LETTERS[i]}</b><span>${U.esc(o)}</span></button>`
      : `<div class="opt" data-o="${i}"><b>${quiz.LETTERS[i]}</b><span>${U.esc(o)}</span></div>`).join('')}</div>`;
  };
  /* Hvilken svarmulighed blev valgt? -1 = ingen */
  quiz.chosen = (r) => (typeof r === 'string' && /^o\d$/.test(r) ? +r.slice(1) : -1);
  quiz.reveal = function (root, p, chosen) {
    root.querySelectorAll('.mc .opt').forEach((el) => {
      const i = +el.dataset.o;
      el.classList.add(i === p.right ? 'right' : i === chosen ? 'wrong' : 'dim');
      if (el.tagName === 'BUTTON') el.disabled = true;
    });
  };

  /* ---------- Spørgsmål om spillerne ----------
     «Hvad er Bos værste vane?» med Bos eget svar og tre andres. Mangler der svar fra de andre gæster, fyldes
     op med svar fra de opdigtede prøvespillere. who: filter for, hvem spørgsmålene må handle om. */
  quiz.PERSON_FIELDS = ['sigertit', 'dumkoeb', 'god', 'daarlig', 'vane', 'apoMed', 'apoDoed', 'job', 'million', 'barndom', 'irriterer', 'elevator', 'film', 'sang', 'ret'];
  const clean = (v) => String(v == null ? '' : v).trim();
  const key = (v) => clean(v).toLowerCase().replace(/[^a-z0-9æøå]/g, '');
  quiz.personLine = (p, f) => GG.t('ryg_' + f, { navn: p.name });
  quiz.personQuestions = function (who) {
    const s = GG.state;
    const demo = (GG.lang.demoPlayers || []).map((d) => d.f);
    const out = [];
    s.players.filter(who || (() => true)).forEach((p) => quiz.PERSON_FIELDS.forEach((f) => {
      const a = clean(p.facts && p.facts[f]);
      const id = p.id + ':' + f;
      if (!a || s.usedFacts.includes(id)) return;
      const seen = [key(a)], wrong = [];
      const add = (list) => U.shuffle(list).forEach((v) => {
        v = clean(v);
        if (wrong.length < 3 && v && !seen.includes(key(v))) { seen.push(key(v)); wrong.push(v); }
      });
      add(s.players.filter((x) => x !== p).map((x) => x.facts && x.facts[f]));
      add(demo.map((d) => d[f]));
      if (wrong.length === 3) out.push({ id, p, felt: f, q: GG.tt('ryg_' + f, { navn: p.name }).replace(/<\/?b>/g, ''), a, f: wrong });
    }));
    return U.shuffle(out);
  };
  /* Op til n spørgsmål, helst om forskellige personer og om forskellige emner */
  quiz.pickPersonQuestions = function (who, n) {
    const all = quiz.personQuestions(who);
    const out = [];
    while (out.length < n && all.length) {
      const score = (x) => out.filter((y) => y.p === x.p).length * 2 + out.filter((y) => y.felt === x.felt).length;
      all.sort((a, b) => score(a) - score(b));
      out.push(all.shift());
    }
    return out;
  };
  /* Husk, at spørgsmålet er brugt */
  quiz.mark = function (q) {
    const list = q.id ? GG.state.usedFacts : GG.state.usedQuiz;
    const k = q.id || q.q;
    if (!list.includes(k)) list.push(k);
  };
})(window.GG);
