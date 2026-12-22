/* Lydeffekter – genereres med Web Audio API (ingen lydfiler).
   GG.sfx('navn') kaldes rundt omkring i spillet. Lyd starter først efter første klik/tastetryk (browser-regel).
   Til/fra og lydstyrke styres i spillederpanelet (settings.lyd, settings.lydStyrke).
   GG.sfx.nej() råber "NEJ!" med talesyntese (da-DK) og falder tilbage til en tone. */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  let ctx = null, master = null, unlocked = false;

  function settings() { return (GG.state && GG.state.settings) || {}; }
  function on() { return settings().lyd !== false; }
  function vol() { const v = settings().lydStyrke; return typeof v === 'number' ? Math.max(0, Math.min(1, v)) : 0.7; }

  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = vol() * 0.5;
      master.connect(ctx.destination);
    } catch (e) { ctx = null; }
    return ctx;
  }
  /* Første brugerhandling låser lyden op */
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    const c = ensure();
    if (c && c.state === 'suspended') c.resume().catch(() => {});
    if (window.speechSynthesis && window.speechSynthesis.getVoices) window.speechSynthesis.getVoices();
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => window.addEventListener(ev, unlock, { capture: true }));

  function ready() {
    if (!unlocked || !on()) return null;
    const c = ensure();
    if (!c) return null;
    if (c.state === 'suspended') c.resume().catch(() => {});
    master.gain.setTargetAtTime(vol() * 0.5, c.currentTime, 0.02);
    return c;
  }

  /* ---------- Byggeklodser ---------- */
  function tone(c, o) {
    const t0 = c.currentTime + (o.at || 0);
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.f, t0);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t0 + o.d);
    const v = o.v == null ? 0.4 : o.v;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(v, t0 + (o.a || 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.d);
    osc.connect(g); g.connect(master);
    osc.start(t0); osc.stop(t0 + o.d + 0.05);
  }
  let noiseBuf = null;
  function noise(c, o) {
    if (!noiseBuf) {
      noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const t0 = c.currentTime + (o.at || 0);
    const src = c.createBufferSource();
    src.buffer = noiseBuf;
    const f = c.createBiquadFilter();
    f.type = o.filter || 'bandpass';
    f.frequency.setValueAtTime(o.f || 1200, t0);
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t0 + o.d);
    f.Q.value = o.q || 1;
    const g = c.createGain();
    const v = o.v == null ? 0.3 : o.v;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(v, t0 + (o.a || 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.d);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t0); src.stop(t0 + o.d + 0.05);
  }
  const arp = (c, notes, step, type, v, d) => notes.forEach((f, i) => tone(c, { f, d: d || 0.18, at: i * step, type: type || 'triangle', v: v || 0.3 }));

  /* ---------- Lydene ---------- */
  const SOUNDS = {
    terning(c) { for (let i = 0; i < 7; i++) noise(c, { at: i * 0.07 + Math.random() * 0.02, d: 0.05, f: 2500 + Math.random() * 1500, q: 4, v: 0.25 }); },
    land(c) { tone(c, { f: 160, to: 70, d: 0.18, type: 'sine', v: 0.5 }); noise(c, { d: 0.08, f: 600, v: 0.2 }); },
    rulle(c) { noise(c, { d: 0.35, f: 500, to: 3000, q: 0.8, v: 0.18 }); tone(c, { f: 300, to: 600, d: 0.25, type: 'triangle', v: 0.08 }); },
    rulleLuk(c) { noise(c, { d: 0.3, f: 3000, to: 400, q: 0.8, v: 0.16 }); tone(c, { f: 500, to: 250, d: 0.22, type: 'triangle', v: 0.07 }); },
    smilPlus(c) { arp(c, [660, 880, 1320], 0.06, 'triangle', 0.22, 0.16); },
    smilMinus(c) { arp(c, [520, 390, 260], 0.08, 'sawtooth', 0.12, 0.2); },
    butik(c) { tone(c, { f: 1568, d: 0.5, type: 'sine', v: 0.25 }); tone(c, { f: 2093, d: 0.6, at: 0.08, type: 'sine', v: 0.2 }); tone(c, { f: 3136, d: 0.3, at: 0.08, type: 'sine', v: 0.06 }); },
    ulempe(c) { tone(c, { f: 110, to: 70, d: 0.5, type: 'sawtooth', v: 0.18 }); noise(c, { d: 0.3, f: 300, v: 0.15 }); },
    buzzer(c) { tone(c, { f: 196, d: 0.45, type: 'square', v: 0.22 }); tone(c, { f: 392, d: 0.45, type: 'square', v: 0.08 }); },
    frys(c) { for (let i = 0; i < 6; i++) tone(c, { f: 2400 - i * 280, d: 0.25, at: i * 0.06, type: 'sine', v: 0.12 }); noise(c, { d: 0.6, f: 6000, filter: 'highpass', v: 0.08 }); },
    fanfare(c) {
      [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.42]].forEach(([f, at]) => { tone(c, { f, d: at > 0.4 ? 0.8 : 0.16, at, type: 'sawtooth', v: 0.14 }); tone(c, { f: f * 2, d: at > 0.4 ? 0.8 : 0.16, at, type: 'square', v: 0.04 }); });
    },
    begivenhed(c) { tone(c, { f: 98, d: 1.6, type: 'sine', v: 0.45, a: 0.005 }); tone(c, { f: 147, d: 1.2, type: 'triangle', v: 0.15 }); tone(c, { f: 233, d: 0.9, type: 'sine', v: 0.08 }); },
    tick(c) { tone(c, { f: 1800, d: 0.04, type: 'square', v: 0.12 }); },
    klaret(c) { arp(c, [523, 659, 784, 1047], 0.08, 'triangle', 0.25, 0.22); },
    ikkeKlaret(c) { [392, 370, 349, 311].forEach((f, i) => tone(c, { f, to: i === 3 ? 240 : null, d: i === 3 ? 0.7 : 0.28, at: i * 0.3, type: 'sawtooth', v: 0.12 })); },
    banner(c) { arp(c, [392, 523, 659], 0.09, 'square', 0.1, 0.2); },
    side(c) { noise(c, { d: 0.12, f: 2500, q: 0.6, v: 0.12 }); },
    skridt(c) { tone(c, { f: 420 + Math.random() * 80, d: 0.06, type: 'triangle', v: 0.12 }); },
    felt(c) { tone(c, { f: 880, d: 0.12, type: 'sine', v: 0.15 }); },
    chance(c) { for (let i = 0; i < 12; i++) noise(c, { at: i * 0.06, d: 0.05, f: 180, q: 1, v: 0.2 + i * 0.01 }); },
    duel(c) { tone(c, { f: 2600, to: 1800, d: 0.4, type: 'sawtooth', v: 0.08 }); tone(c, { f: 3200, to: 2400, d: 0.35, at: 0.15, type: 'sawtooth', v: 0.06 }); },
    lyn(c) { noise(c, { d: 0.35, f: 4000, to: 300, q: 2, v: 0.25 }); tone(c, { f: 1200, to: 80, d: 0.3, type: 'sawtooth', v: 0.1 }); },
    mission(c) { arp(c, [330, 0, 330, 494], 0.12, 'square', 0.08, 0.1); },
    nat(c) { tone(c, { f: 220, to: 110, d: 1.2, type: 'sine', v: 0.2 }); },
    afsloer(c) { arp(c, [784, 988, 1175], 0.05, 'sine', 0.2, 0.25); },
    tid(c) { for (let i = 0; i < 3; i++) tone(c, { f: 880, d: 0.15, at: i * 0.22, type: 'square', v: 0.15 }); },
    udfordring(c) { arp(c, [262, 330, 392], 0.07, 'square', 0.08, 0.14); },
    faelde(c) { tone(c, { f: 300, to: 60, d: 0.5, type: 'square', v: 0.2 }); noise(c, { d: 0.25, f: 800, v: 0.25 }); },
    underkend(c) { tone(c, { f: 600, to: 300, d: 0.2, type: 'triangle', v: 0.2 }); tone(c, { f: 300, to: 600, d: 0.2, at: 0.2, type: 'triangle', v: 0.2 }); },
    flyer(c) { noise(c, { d: 1.4, f: 300, to: 1600, q: 0.7, v: 0.08, a: 0.5 }); },
    hint(c) { arp(c, [1047, 1319, 1568, 2093], 0.07, 'sine', 0.16, 0.35); },
    sejr(c) { SOUNDS.fanfare(c); arp(c, [784, 988, 1175, 1568], 0.12, 'triangle', 0.12, 0.3); },
    nejTone(c) { tone(c, { f: 220, to: 140, d: 0.25, type: 'square', v: 0.3 }); tone(c, { f: 180, to: 110, d: 0.4, at: 0.25, type: 'square', v: 0.3 }); },
  };
  SOUNDS.bonus = SOUNDS.smilPlus;
  SOUNDS.kane = SOUNDS.flyer;

  GG.sfx = function sfx(name) {
    const c = ready();
    if (!c) return;
    const fn = SOUNDS[name];
    if (fn) { try { fn(c); } catch (e) { /* lyd må aldrig vælte spillet */ } }
  };
  GG.sfx.names = () => Object.keys(SOUNDS);
  GG.sfx.unlocked = () => unlocked;

  /* "NEJ!" med talesyntese (da-DK) – ellers en tone */
  GG.sfx.nej = function (text) {
    if (!unlocked || !on()) return;
    const ss = window.speechSynthesis;
    let spoke = false;
    try {
      if (ss && window.SpeechSynthesisUtterance) {
        const u = new SpeechSynthesisUtterance(text || 'NEJ!');
        u.lang = 'da-DK';
        const voices = ss.getVoices ? ss.getVoices() : [];
        const da = voices.find((v) => /^da/i.test(v.lang));
        if (da) u.voice = da;
        u.volume = vol();
        u.rate = 0.9;
        u.pitch = 1.4;
        u.onerror = () => GG.sfx('nejTone');
        ss.cancel();
        ss.speak(u);
        spoke = !!(da || voices.length);
      }
    } catch (e) { spoke = false; }
    if (!spoke) GG.sfx('nejTone');
  };
})(window.GG);
