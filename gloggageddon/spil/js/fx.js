/* Partikler og flyvende ting på et gennemsigtigt pixel-lærred (480×270) øverst.
   Temaet vælger partikeltyper i `particles` og flyveren i `visual.flyer`.
   Typer: snow, sparks, confetti, bubbles, fireworks (+ drip og burst bruges af spillet). */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const W = 480, H = 270;
  const fx = (GG.fx = { ctx: null, parts: [], emitters: [], flyer: null, nextFlyer: 12, rockets: [], time: 0 });
  const R = Math.random;
  const PARTY = ['hoejdepunkter', 'priser']; // finalens fest beholder al konfettien

  fx.init = function (canvas) {
    canvas.width = W; canvas.height = H;
    fx.ctx = canvas.getContext('2d');
    fx.ctx.imageSmoothingEnabled = false;
  };

  /* Nulstil efter temaet */
  fx.setup = function () {
    fx.parts = [];
    fx.rockets = [];
    fx.emitters = (GG.data('particles') || []).map((e) => Object.assign({ acc: 0 }, e));
    fx.emitters.forEach((e) => {
      const n = e.type === 'fireworks' ? 0 : Math.round((e.count || 50) * (GG.calm ? 0.25 : 1));
      for (let i = 0; i < n; i++) fx.parts.push(spawn(e, true));
    });
    fx.flyer = null;
    fx.nextFlyer = 6 + R() * 10;
  };

  function spawn(e, anywhere) {
    const p = make(e, anywhere);
    if (p && GG.calm) { p.vy *= 0.5; if (p.vx) p.vx *= 0.5; }
    return p;
  }
  function make(e, anywhere) {
    const c = e.colors[(R() * e.colors.length) | 0];
    switch (e.type) {
      case 'snow': {
        const layer = (R() * 3) | 0;
        return { k: 'snow', e, x: R() * W, y: anywhere ? R() * H : -4, vy: 6 + layer * 7 + R() * 4, s: layer === 2 ? 2 : 1, ph: R() * 6, c };
      }
      case 'sparks':
        return { k: 'spark', e, x: R() * W, y: anywhere ? R() * H : H + 2, vy: -(4 + R() * 10), life: 2 + R() * 4, ph: R() * 6, c };
      case 'confetti':
        return { k: 'conf', e, x: R() * W, y: anywhere ? R() * H : -4, vy: 10 + R() * 14, vx: (R() - 0.5) * 8, ph: R() * 6, c };
      case 'bubbles':
        return { k: 'bub', e, x: R() * W, y: anywhere ? R() * H : H + 4, vy: -(8 + R() * 14), r: 1 + ((R() * 2) | 0), ph: R() * 6, c };
    }
    return null;
  }

  fx.burst = function (x, y, colors, n) {
    colors = colors || GG.data('burstColors') || ['#fff'];
    n = n || 40;
    if (GG.calm && !PARTY.includes(GG.state.scene)) n = Math.ceil(n / 3);
    for (let i = 0; i < n; i++) {
      const a = R() * Math.PI * 2, sp = 20 + R() * 70;
      fx.parts.push({ k: 'burst', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 20, life: 1 + R() * 1.2, c: colors[(R() * colors.length) | 0] });
    }
  };
  fx.drip = function (x, y, c) {
    fx.parts.push({ k: 'drip', x, y, vy: 10, life: 3, c });
  };

  function launchFlyer() {
    const f = GG.theme.visual.flyer;
    if (!f) return;
    const dir = R() < 0.5 ? 1 : -1;
    fx.flyer = { f, dir, x: dir > 0 ? -140 : W + 10, y: 30 + R() * 70, t: 0, dropped: false };
    GG.sfx('flyer');
    if (GG.onFlyer) GG.onFlyer();
  }

  fx.update = function (dt) {
    fx.time += dt;
    fx.emitters.forEach((e) => {
      if (e.type === 'fireworks') {
        e.acc += dt * (e.rate || 0.5) * (GG.calm && !PARTY.includes(GG.state.scene) ? 0.25 : 1);
        if (e.acc >= 1) {
          e.acc = 0;
          fx.rockets.push({ x: 20 + R() * (W - 40), y: H, vy: -(110 + R() * 60), tgt: 30 + R() * 110, c: e.colors[(R() * e.colors.length) | 0], e });
        }
      }
    });
    fx.rockets.forEach((r) => {
      r.y += r.vy * dt;
      if (R() < 0.6) fx.parts.push({ k: 'burst', x: r.x, y: r.y, vx: 0, vy: 10, life: 0.4, c: '#ffd' });
      if (r.y <= r.tgt) {
        r.done = true;
        const n = 26 + ((R() * 20) | 0);
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2, sp = 30 + R() * 30;
          fx.parts.push({ k: 'burst', x: r.x, y: r.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1 + R() * 0.8, c: R() < 0.7 ? r.c : r.e.colors[(R() * r.e.colors.length) | 0], g: 30 });
        }
      }
    });
    fx.rockets = fx.rockets.filter((r) => !r.done);

    fx.parts.forEach((p) => {
      switch (p.k) {
        case 'snow':
          p.y += p.vy * dt; p.x += Math.sin(fx.time * 1.3 + p.ph) * 6 * dt;
          if (p.y > H + 2) Object.assign(p, spawn(p.e, false));
          break;
        case 'spark':
          p.y += p.vy * dt; p.life -= dt;
          if (p.life <= 0 || p.y < -2) Object.assign(p, spawn(p.e, false));
          break;
        case 'conf':
          p.y += p.vy * dt; p.x += (p.vx + Math.sin(fx.time * 2 + p.ph) * 6) * dt;
          if (p.y > H + 2) Object.assign(p, spawn(p.e, false));
          break;
        case 'bub':
          p.y += p.vy * dt; p.x += Math.sin(fx.time * 2 + p.ph) * 5 * dt;
          if (p.y < -4) Object.assign(p, spawn(p.e, false));
          break;
        case 'burst':
          p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 80) * dt; p.vx *= 0.98; p.life -= dt;
          break;
        case 'drip':
          p.vy += 140 * dt; p.y += p.vy * dt; p.life -= dt;
          break;
      }
    });
    fx.parts = fx.parts.filter((p) => !(p.life !== undefined && p.life <= 0 && (p.k === 'burst' || p.k === 'drip')));

    // flyveren (kane / raket …) kommer forbi en gang imellem
    if (!fx.flyer) {
      if (!GG.calm) fx.nextFlyer -= dt;
      if (fx.nextFlyer <= 0) launchFlyer();
    } else {
      const fl = fx.flyer;
      fl.t += dt;
      fl.x += fl.dir * (fl.f.speed || 70) * dt;
      const yy = fl.y + Math.sin(fl.t * 2.2) * 10;
      if (R() < dt * 14) fx.drip(fl.x + 30 + R() * 30, yy + 28, fl.f.drip || '#39ff6a');
      if (!fl.dropped && fl.x > 120 && fl.x < 300 && R() < dt * 0.8) {
        fl.dropped = true;
        if (fl.f.drops && fl.f.drops.length && GG.world) GG.world.addDrop(fl.f.drops[(R() * fl.f.drops.length) | 0], fl.x + 40);
      }
      if ((fl.dir > 0 && fl.x > W + 20) || (fl.dir < 0 && fl.x < -150)) {
        fx.flyer = null;
        fx.nextFlyer = (fl.f.every ? fl.f.every[0] + R() * (fl.f.every[1] - fl.f.every[0]) : 30);
      }
    }
  };

  fx.render = function () {
    const c = fx.ctx;
    if (!c) return;
    c.clearRect(0, 0, W, H);
    fx.rockets.forEach((r) => { c.fillStyle = r.c; c.fillRect(r.x | 0, r.y | 0, 1, 3); });
    fx.parts.forEach((p) => {
      c.fillStyle = p.c;
      switch (p.k) {
        case 'snow': c.fillRect(p.x | 0, p.y | 0, p.s, p.s); break;
        case 'spark': c.globalAlpha = Math.max(0, Math.min(1, p.life)) * (GG.calm ? 0.7 : 0.5 + 0.5 * Math.sin(fx.time * 10 + p.ph)); c.fillRect(p.x | 0, p.y | 0, 1, 1); c.globalAlpha = 1; break;
        case 'conf': { const flip = Math.sin(fx.time * (GG.calm ? 1.5 : 6) + p.ph) > 0; c.fillRect(p.x | 0, p.y | 0, flip ? 2 : 1, flip ? 1 : 2); break; }
        case 'bub': {
          const x = p.x | 0, y = p.y | 0;
          if (p.r === 1) { c.fillRect(x, y - 1, 1, 1); c.fillRect(x - 1, y, 1, 1); c.fillRect(x + 1, y, 1, 1); c.fillRect(x, y + 1, 1, 1); }
          else { c.fillRect(x - 1, y - 2, 3, 1); c.fillRect(x - 1, y + 2, 3, 1); c.fillRect(x - 2, y - 1, 1, 3); c.fillRect(x + 2, y - 1, 1, 3); c.fillStyle = '#fff'; c.fillRect(x - 1, y - 1, 1, 1); }
          break;
        }
        case 'burst': c.globalAlpha = Math.max(0, Math.min(1, p.life)); c.fillRect(p.x | 0, p.y | 0, 1, 1); c.globalAlpha = 1; break;
        case 'drip': c.fillRect(p.x | 0, p.y | 0, 1, 2); break;
      }
    });
    if (fx.flyer) {
      const fl = fx.flyer;
      GG.pixel.draw(c, fl.f.sprite, fl.x, fl.y + Math.sin(fl.t * 2.2) * 10, { flip: fl.dir < 0 });
    }
  };
  fx.forceFlyer = () => { fx.nextFlyer = 0; };
})(window.GG);
