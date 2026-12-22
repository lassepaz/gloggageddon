/* Pergamentruller (overlay), banner, toast og regelbog. Udseendet styres af temaets CSS-variabler/SVG'er. */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const U = GG.util;

  /* ---------- Rulle ---------- */
  const scroll = (GG.scroll = { el: null, opts: null });

  /* opts: { html, size:'wide'|'narrow', closable, onClose } – returnerer content-elementet */
  scroll.open = function (html, opts) {
    opts = opts || {};
    const ov = document.getElementById('overlay');
    const was = scroll.el;
    const wrap = document.createElement('div');
    wrap.className = 'scroll-wrap ' + (opts.size || '');
    wrap.innerHTML =
      '<div class="scroll"><div class="rod top"></div><div class="paper paper-tex"><div class="edge top"></div>' +
      '<div class="deco-corner tl"></div><div class="deco-corner tr"></div>' +
      '<div class="content"></div><div class="edge bottom"></div></div><div class="rod bottom"></div>' +
      (opts.seal === false ? '' : '<div class="seal"></div>') + '</div>';
    wrap.querySelector('.content').innerHTML = html;
    watch(wrap.querySelector('.content'));
    if (was) was.remove();
    ov.appendChild(wrap);
    ov.classList.add('active');
    scroll.el = wrap;
    scroll.opts = opts;
    // tving reflow før animation
    void wrap.offsetWidth;
    requestAnimationFrame(() => wrap.querySelector('.scroll').classList.add('open'));
    GG.sfx('rulle');
    return wrap.querySelector('.content');
  };
  /* Skift indhold uden at rulle sammen */
  scroll.set = function (html) {
    if (!scroll.el) return scroll.open(html);
    const c = scroll.el.querySelector('.content');
    c.innerHTML = html;
    scroll.fit();
    return c;
  };

  /* Alt indhold skal kunne ses på 1080 px – inkl. knapperne. Bliver indholdet for højt, skaleres det ned. */
  const MAX_H = 910;
  scroll.fit = function () {
    const c = scroll.content();
    if (!c) return;
    c.style.zoom = '';
    const h = c.scrollHeight;
    if (h > MAX_H) c.style.zoom = Math.max(0.55, MAX_H / h).toFixed(3);
  };
  let fitQueued = false;
  function watch(el) {
    const mo = new MutationObserver(() => {
      if (fitQueued) return;
      fitQueued = true;
      requestAnimationFrame(() => { fitQueued = false; scroll.fit(); });
    });
    mo.observe(el, { childList: true, subtree: true, characterData: true });
    requestAnimationFrame(() => scroll.fit());
  }
  scroll.content = () => scroll.el && scroll.el.querySelector('.content');
  scroll.close = function () {
    return new Promise((res) => {
      const el = scroll.el;
      if (!el) return res();
      scroll.el = null;
      GG.sfx('rulleLuk');
      const s = el.querySelector('.scroll');
      s.classList.remove('open');
      setTimeout(() => {
        el.remove();
        if (!scroll.el) document.getElementById('overlay').classList.remove('active');
        res();
      }, 520);
    });
  };
  scroll.isOpen = () => !!scroll.el;

  /* ---------- Banner ---------- */
  GG.banner = function (l1, l2, ms) {
    return new Promise((res) => {
      const host = document.getElementById('banner');
      const lights = '<i></i>'.repeat(22);
      host.innerHTML = `<div class="banner"><div class="lights top">${lights}</div><div class="l1">${l1}</div>${l2 ? `<div class="l2">${l2}</div>` : ''}<div class="lights bottom">${lights}</div></div>`;
      const b = host.firstChild;
      GG.sfx('banner');
      requestAnimationFrame(() => requestAnimationFrame(() => b.classList.add('in')));
      if (GG.fx) GG.fx.burst(240, 120, null, 60);
      GG.wait(ms || 2600).then(() => {
        b.classList.add('out');
        setTimeout(() => { host.innerHTML = ''; res(); }, 320);
      });
    });
  };

  /* ---------- Toast ---------- */
  let toastTimer = null;
  GG.toast = function (html, ms) {
    let el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast paper-tex';
      document.getElementById('stage').appendChild(el);
    }
    el.innerHTML = html;
    requestAnimationFrame(() => el.classList.add('in'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('in'), ms || 4200);
  };

  /* ---------- Regelbog ---------- */
  const book = (GG.book = { open: false, chapter: 0 });
  book.toggle = () => (book.open ? book.close() : book.show());
  book.show = function (ch) {
    const host = document.getElementById('book');
    const chapters = GG.data('rulebook');
    if (typeof ch === 'number') book.chapter = ch;
    const c = chapters[book.chapter] || chapters[0];
    const v = GG.baseVars();
    host.innerHTML = `<div class="book"><div class="toc paper-tex"><h2>${GG.t('bogTitel')}</h2>${chapters
      .map((x, i) => `<button data-book="${i}" class="${i === book.chapter ? 'on' : ''} ${x.placeholder ? 'ph' : ''}">${U.fill(x.title, v)}</button>`)
      .join('')}</div><div class="page paper-tex"><h2>${U.fill(c.title, v)}</h2>${U.fill(c.html, v)}${
      c.tutorial ? `<div class="row-btns"><button class="btn" data-book-tut>${GG.t('seTutorial')}</button></div>` : ''
    }</div><button class="btn ghost close" data-book-close>${GG.t('lukBog')} <span class="key">Esc</span></button><div class="paused">${GG.t('pauseTekst')}</div></div>`;
    host.classList.add('open');
    if (!book.open) GG.sfx('side');
    book.open = true;
    GG.paused = true;
  };
  book.close = function () {
    document.getElementById('book').classList.remove('open');
    book.open = false;
    GG.paused = !!(GG.gm && (GG.gm.open || GG.gm.hold));
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-book]');
    if (b) { GG.sfx('side'); book.show(+b.dataset.book); return; }
    if (e.target.closest('[data-book-close]')) book.close();
    if (e.target.closest('[data-book-tut]')) { book.close(); GG.tutorial.replay(); }
  });
})(window.GG);
