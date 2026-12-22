/* Telefonsiden: ét spørgsmål pr. skærm, gemmer lokalt, laver en kode til sidst. */
(function () {
  'use strict';
  const U = GG.util;
  const KEY = 'gg-svar';
  const $ = (id) => document.getElementById(id);
  const app = $('app');

  let data = load();
  function load() {
    try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.answers) return d; } catch (e) {}
    return { step: -1, answers: {} };
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  }

  const Q = () => GG.data('questions');
  const phone = () => GG.data('phone');

  function header() {
    const th = GG.theme;
    $('brand').textContent = th.meta.spilnavn;
    $('themes').innerHTML = GG.themeIds().map((id) => `<button data-t="${id}" class="${id === th.id ? 'on' : ''}">${GG.THEMES[id].meta.knap}</button>`).join('');
    $('themes').querySelectorAll('button').forEach((b) => (b.onclick = () => { GG.saveThemeChoice(b.dataset.t); GG.applyTheme(b.dataset.t); setupFx(); render(); }));
    const n = Q().length;
    const i = Math.max(0, Math.min(n, data.step + 1));
    $('fill').style.width = (data.step < 0 ? 0 : (i / n) * 100) + '%';
    if (data.step < 0) $('status').textContent = '';
    else if (data.step >= n) $('status').textContent = '✓';
    else {
      const quips = phone().quips;
      const q = quips[Math.min(quips.length - 1, Math.floor((data.step / n) * quips.length))];
      $('status').innerHTML = GG.t('tlfStatus', { i, n }) + ' · ' + U.fill(q, GG.baseVars());
    }
  }

  function render() {
    header();
    const n = Q().length;
    if (data.step < 0) return renderIntro();
    if (data.step >= n) return renderDone();
    renderQuestion(Q()[data.step]);
  }

  function renderIntro() {
    const started = Object.keys(data.answers).length > 0;
    app.innerHTML = `<div class="card paper-tex intro">
      <div class="sprite">${GG.pixel.img('ludvigTrone', 5)}</div>
      <h1>${U.esc(GG.theme.meta.spilnavn)}<br><span style="font-size:.6em">${U.esc(GG.theme.meta.undertitel)}</span></h1>
      <p>${GG.t('tlfIntro')}</p><p class="small">${GG.t('tlfIntro2')} ${GG.t('tlfValgfri')}</p>
      <div class="stack"><button class="btn" id="go">${started ? GG.t('tlfFortsaet') : GG.t('tlfStart')}</button></div></div>
      ${started ? `<div class="restart"><button id="reset">${GG.t('tlfStartForfra')}</button></div>` : ''}`;
    $('go').onclick = () => { data.step = started ? Math.max(0, Math.min(Q().length - 1, data.lastStep || 0)) : 0; save(); render(); };
    if ($('reset')) $('reset').onclick = reset;
  }

  function fieldHtml(f) {
    const v = U.esc(data.answers[f.id] || '');
    const common = `id="f_${f.id}" data-f="${f.id}" placeholder="${U.esc(f.ph || '')}" autocomplete="off"`;
    const input = f.type === 'long'
      ? `<textarea ${common} maxlength="240">${v}</textarea>`
      : `<input ${common} type="text" ${f.type === 'number' ? 'inputmode="numeric"' : ''} maxlength="${f.type === 'number' ? 12 : 120}" value="${v}">`;
    return `<label for="f_${f.id}">${U.esc(f.label)}</label>${input}`;
  }

  function renderQuestion(q) {
    const sec = phone().sections[q.section] || '';
    const last = data.step === Q().length - 1;
    app.innerHTML = `<div class="card paper-tex">
      <div class="section">${U.esc(sec)}</div>
      <h1>${data.step > 0 ? data.step + '. ' : ''}${U.esc(q.title)}</h1>
      ${q.fields.map(fieldHtml).join('')}
      <div class="err" id="err"></div>
      <div class="guide"><p>${U.esc(q.guide)}</p>
        ${q.example ? `<p><b>${GG.t('tlfEksempel')}:</b> ${U.esc(q.example)}</p>` : ''}
        <p><b>${GG.t('tlfTip')}:</b> ${U.esc(q.tip || phone().defaultTip)}</p></div>
      <div class="nav"><button class="btn ghost" id="back">← ${GG.t('tlfTilbage')}</button>
      <button class="btn" id="next">${last ? GG.t('tlfFaerdig') : GG.t('tlfNaeste') + ' →'}</button></div></div>`;
    app.querySelectorAll('[data-f]').forEach((el) => {
      el.oninput = () => { data.answers[el.dataset.f] = el.value; save(); };
      el.onkeydown = (e) => { if (e.key === 'Enter' && el.tagName === 'INPUT') { e.preventDefault(); next(); } };
    });
    $('back').onclick = () => { data.step--; data.lastStep = Math.max(0, data.step); save(); render(); window.scrollTo(0, 0); };
    $('next').onclick = next;
    const first = app.querySelector('[data-f]');
    if (first && !first.value && window.innerWidth > 700) first.focus();
    function next() {
      if (q.required && !q.fields.every((f) => (data.answers[f.id] || '').trim())) { $('err').textContent = GG.tt('tlfNavnKraevet'); return; }
      data.step++;
      data.lastStep = Math.min(data.step, Q().length - 1);
      save(); render(); window.scrollTo(0, 0);
    }
  }

  async function renderDone() {
    app.innerHTML = `<div class="card paper-tex"><div class="big">${GG.t('tlfLaver')}</div></div>`;
    let code;
    try {
      const f = {};
      Object.entries(data.answers).forEach(([k, v]) => { if (k !== 'navn' && String(v).trim()) f[k] = String(v).trim(); });
      code = await GG.codec.encode({ v: 1, n: (data.answers.navn || '').trim(), f });
    } catch (e) {
      app.innerHTML = `<div class="card paper-tex"><p class="err">${GG.t('tlfFejl')}</p></div>`;
      return;
    }
    const canShare = !!navigator.share;
    app.innerHTML = `<div class="card paper-tex">
      <div class="center">${GG.pixel.img('ludvig', 4)}</div>
      <div class="big">${GG.t('tlfKodeTitel')}</div>
      <p class="center">${GG.t('tlfKodeRoast')}</p>
      <div class="code" id="code">${U.esc(code)}</div>
      <p class="center"><b>${GG.t('tlfKodeTekst')}</b></p>
      <div class="stack">${canShare ? `<button class="btn" id="share">${GG.t('tlfDel')}</button>` : ''}
        <button class="btn alt" id="copy">${GG.t('tlfKopier')}</button></div>
      <p class="center small" id="msg"></p>
      <div class="nav"><button class="btn ghost" id="edit">← ${GG.t('tlfRet')}</button></div></div>
      <div class="restart"><button id="reset">${GG.t('tlfStartForfra')}</button></div>`;
    if (canShare) $('share').onclick = () => navigator.share({ text: GG.tt('tlfDelTekst') + '\n' + code }).catch(() => {});
    $('copy').onclick = async () => {
      try {
        await navigator.clipboard.writeText(code);
        $('msg').innerHTML = GG.t('tlfKopieret');
      } catch (e) {
        const r = document.createRange(); r.selectNodeContents($('code'));
        const s = getSelection(); s.removeAllRanges(); s.addRange(r);
        let ok = false;
        try { ok = document.execCommand('copy'); } catch (e2) {}
        $('msg').innerHTML = ok ? GG.t('tlfKopieret') : GG.t('tlfKopierFejl');
      }
    };
    $('edit').onclick = () => { data.step = Q().length - 1; save(); render(); };
    $('reset').onclick = reset;
  }

  function reset() {
    if (!confirm(GG.tt('tlfStartForfraSpm'))) return;
    data = { step: -1, answers: {} };
    save();
    render();
  }

  /* Lidt partikler i baggrunden (temaets) */
  let parts = [];
  function setupFx() {
    parts = [];
    (GG.theme.particles || []).filter((p) => p.type === 'snow' || p.type === 'confetti' || p.type === 'bubbles').forEach((p) => {
      for (let i = 0; i < (p.count || 60) / 3; i++) parts.push({ x: Math.random() * 120, y: Math.random() * 240, v: (p.type === 'bubbles' ? -1 : 1) * (5 + Math.random() * 10), c: p.colors[i % p.colors.length] });
    });
  }
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    const c = $('fx').getContext('2d');
    c.clearRect(0, 0, 120, 240);
    parts.forEach((p) => { p.y += p.v * dt; if (p.y > 241) p.y = -1; if (p.y < -1) p.y = 241; c.fillStyle = p.c; c.fillRect(p.x | 0, p.y | 0, 1, 1); });
    requestAnimationFrame(loop);
  }

  GG.applyTheme(GG.pickThemeFromUrl());
  document.title = GG.tt('forsideUdfyld') + ' – ' + GG.theme.meta.spilnavn;
  setupFx();
  render();
  requestAnimationFrame(loop);
})();
