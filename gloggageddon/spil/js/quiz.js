/* Multiple choice til alle quizspørgsmål (duel, lyn-spørgsmål, Lynrunden).
   Et spørgsmål er {q, a, f:[3 forkerte svar]}. Uden f vises det som fritekst (som i etape 1).
   Kildehenvisning (butikken) fjerner to forkerte svarmuligheder. */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const U = GG.util;
  const quiz = (GG.quiz = { active: null });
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
  quiz.reveal = function (root, p, chosen) {
    root.querySelectorAll('.mc .opt').forEach((el) => {
      const i = +el.dataset.o;
      el.classList.add(i === p.right ? 'right' : i === chosen ? 'wrong' : 'dim');
      if (el.tagName === 'BUTTON') el.disabled = true;
    });
  };
  /* Fjerner to forkerte (Kildehenvisning) */
  quiz.cut = function (root, p) {
    const wrong = U.shuffle([0, 1, 2, 3].filter((i) => i !== p.right && !root.querySelector(`.mc .opt[data-o="${i}"].gone`))).slice(0, 2);
    wrong.forEach((i) => { const el = root.querySelector(`.mc .opt[data-o="${i}"]`); if (el) { el.classList.add('gone'); if (el.tagName === 'BUTTON') el.disabled = true; } });
  };

  /* Knapper til Kildehenvisning for de hold, der har en (klik bruger den – påvirker ikke forløbet) */
  quiz.kildeButtons = function (teams) {
    const it = GG.items.get('kilde');
    return teams.filter((t) => t.inv && t.inv.kilde > 0)
      .map((t) => `<button class="btn ghost small kilde" data-kilde="${t.id}">${it.ikon} ${GG.t('kildeKnap', { navn: it.navn, hold: t.name })}</button>`).join('');
  };
  /* Gør et spørgsmål "aktivt", så Kildehenvisning ved, hvor den skal virke */
  quiz.setActive = (root, p) => (quiz.active = p && p.opts ? { root, p } : null);

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-kilde]');
    if (!b || !quiz.active || GG.book.open || (GG.gm && GG.gm.open)) return;
    const t = GG.teamById(b.dataset.kilde);
    if (!t || !(t.inv.kilde > 0)) return;
    t.inv.kilde--;
    quiz.cut(quiz.active.root, quiz.active.p);
    document.querySelectorAll('[data-kilde]').forEach((x) => x.remove());
    GG.toast(GG.t('kildeBrugt', { hold: t.name, navn: GG.items.get('kilde').navn }), 2500);
    GG.hud.update();
  });
})(window.GG);
