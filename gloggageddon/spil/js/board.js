/* Kort-generator + "verden" (det store pixel-lærred bag alt).
   Lærredet er 480×270 og skaleres 4× til 1920×1080. Temaets miljø (environments[akt]) bestemmer
   jord, sti og dekorationer – koden her kender ingen temaord.
   Brikkerne tegnes stort på lærredet; holdnavne og skilte (START, MÅL, A/B) er HTML i #tags, så de står skarpt. */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const U = GG.util;
  const W = 480, H = 270;
  const AREA = { x: 8, y: 51, w: 346, h: 194 }; // fri plads til kortet (HUD dækker resten)
  const COLS = 6, ROWS = 5; // 3 baner à 6 felter + 2 mellemled = 20 felter = 19 skridt til målet (ca. 5 runder)

  /* Felttyper. event er reserveret (begivenheder kommer ved rundestart i stedet). */
  GG.TILE_TYPES = {
    challenge: { weight: 50 },
    bonus: { weight: 13 },
    nisse_says: { weight: 13 },
    chance: { weight: 16 },
    plain: { weight: 6 },
    event: { weight: 0, stage: 2 },
  };

  function cellPos(r, c, rnd) {
    const cw = AREA.w / COLS, ch = AREA.h / ROWS;
    return {
      x: Math.round(AREA.x + cw * c + cw / 2 + (rnd() - 0.5) * 9),
      y: Math.round(AREA.y + ch * r + ch / 2 + (rnd() - 0.5) * 9),
    };
  }

  /* Hovedsti i slangeform over 3 baner + 2 forgreninger, der mødes igen. Alle stier er lige lange. */
  GG.generateBoard = function (seed, envIndex) {
    const rnd = U.rng(seed);
    const nodes = [];
    const at = {};
    const add = (r, c) => {
      const p = cellPos(r, c, rnd);
      const n = { id: nodes.length, r, c, x: p.x, y: p.y, type: 'plain', next: [], prev: [], order: 0 };
      nodes.push(n);
      at[r + ',' + c] = n;
      return n;
    };
    const main = [];
    const lanes = [
      { r: 0, cols: [...Array(COLS).keys()] },
      { r: 1, cols: [COLS - 1] },
      { r: 2, cols: [...Array(COLS).keys()].reverse() },
      { r: 3, cols: [0] },
      { r: 4, cols: [...Array(COLS).keys()] },
    ];
    lanes.forEach((l) => l.cols.forEach((c) => main.push(add(l.r, c))));
    for (let i = 0; i < main.length - 1; i++) { main[i].next.push(main[i + 1].id); main[i + 1].prev.push(main[i].id); }
    main.forEach((n, i) => (n.order = i));

    // Forgreninger: én på hver af de to første baner, i rækken under banen.
    const branchLanes = [{ r: 0, alt: 1, forbid: COLS - 1 }, { r: 2, alt: 3, forbid: 0 }];
    branchLanes.forEach((bl) => {
      const laneNodes = main.filter((n) => n.r === bl.r);
      for (let tries = 0; tries < 40; tries++) {
        const len = U.int(3, 4, rnd);
        const ai = U.int(1, laneNodes.length - len - 1, rnd);
        const a = laneNodes[ai], b = laneNodes[ai + len];
        if (!a || !b) continue;
        const cols = laneNodes.slice(ai + 1, ai + len).map((n) => n.c);
        if (cols.includes(bl.forbid)) continue;
        const br = cols.map((c) => add(bl.alt, c));
        a.next.push(br[0].id); br[0].prev.push(a.id); a.fork = true;
        for (let i = 0; i < br.length - 1; i++) { br[i].next.push(br[i + 1].id); br[i + 1].prev.push(br[i].id); }
        br[br.length - 1].next.push(b.id); b.prev.push(br[br.length - 1].id);
        br.forEach((n, i) => { n.order = a.order + i + 1; n.branch = true; });
        break;
      }
    });

    // Felttyper
    const types = Object.entries(GG.TILE_TYPES).filter(([, v]) => v.weight > 0).map(([k, v]) => ({ id: k, weight: v.weight }));
    nodes.forEach((n) => {
      let t = U.weighted(types, rnd).id;
      if (n.branch && t === 'plain') t = rnd() < 0.5 ? 'chance' : 'bonus';
      n.type = t;
    });
    main[0].type = 'start';
    main[main.length - 1].type = 'goal';
    // ingen tomme felter lige efter start
    if (main[1].type === 'plain') main[1].type = 'challenge';
    return { seed, env: envIndex, nodes: nodes.map((n) => ({ id: n.id, x: n.x, y: n.y, type: n.type, next: n.next, prev: n.prev, order: n.order, fork: !!n.fork, branch: !!n.branch })), start: main[0].id, goal: main[main.length - 1].id };
  };

  /* ---------------- Verden (tegning) ---------------- */
  const world = (GG.world = {
    canvas: null, ctx: null, staticLayer: null, envIndex: 0, board: null,
    decor: [], walkers: [], drops: [], pawns: {}, highlight: [], forks: [], time: 0, agent: null,
  });

  function env() {
    const envs = GG.data('environments');
    return envs[world.envIndex % envs.length];
  }

  world.init = function (canvas) {
    world.canvas = canvas;
    canvas.width = W; canvas.height = H;
    world.ctx = canvas.getContext('2d');
    world.ctx.imageSmoothingEnabled = false;
  };

  /* Sæt scene: miljø + evt. kort. Uden kort fyldes skærmen med dekorationer. */
  world.setScene = function (envIndex, board, seed) {
    world.envIndex = envIndex || 0;
    world.board = board || null;
    world.highlight = [];
    world.forks = [];
    world.drops = [];
    const rnd = U.rng(seed || (board && board.seed) || 12345);
    const e = env();
    // Dekorationer uden for stien
    world.decor = [];
    const count = board ? Math.min(GG.calm ? 9 : 99, e.decorCount || 14) : (e.decorCount || 14) + 10;
    const nodes = board ? board.nodes : [];
    const segs = [];
    nodes.forEach((n) => n.next.forEach((nid) => { const m = nodes[nid]; segs.push([(n.x + m.x) / 2, (n.y + m.y) / 2]); }));
    for (let i = 0, tries = 0; i < count && tries < 600; tries++) {
      const x = U.int(4, W - 30, rnd), y = U.int(30, H - 6, rnd);
      const cx = x + 14, cy = y - 8;
      if (board && (cx > AREA.x + AREA.w + 6)) continue;
      if (nodes.some((n) => Math.abs(n.x - cx) < 28 && Math.abs(n.y - (y - 12)) < 30)) continue; // pynt må aldrig dække et felt
      if (segs.some((s) => Math.abs(s[0] - cx) < 18 && Math.abs(s[1] - cy) < 18)) continue;
      if (world.decor.some((d) => Math.abs(d.x - x) < 26 && Math.abs(d.y - y) < 22)) continue;
      const d = U.weighted(e.decor, rnd);
      world.decor.push({ x, y, sprite: d.sprite, glow: d.glow, phase: rnd() * 6 });
      i++;
    }
    // Den Hemmelige Agent gemmer sig som dekoration (løbende gag)
    world.agent = null;
    const agentSprite = GG.data('agentDecor');
    if (agentSprite && world.decor.length > 3 && rnd() < 0.85) {
      const d = world.decor[Math.floor(rnd() * world.decor.length)];
      world.agent = { x: d.x + 12, y: d.y, sprite: agentSprite };
    }
    world.decor.sort((a, b) => a.y - b.y);
    // Vandrere
    world.walkers = [];
    const wc = GG.calm ? 0 : e.walkerCount || 5;
    for (let i = 0; i < wc; i++) {
      world.walkers.push({
        sprite: U.pick(e.walkers, rnd), x: U.int(10, 360, rnd), y: U.int(60, H - 8, rnd),
        vx: (rnd() < 0.5 ? -1 : 1) * (6 + rnd() * 10), phase: rnd() * 6, pause: 0,
      });
    }
    world.buildStatic();
  };

  world.buildStatic = function () {
    const e = env();
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    const rnd = U.rng(((world.board && world.board.seed) || 99) + world.envIndex * 7);
    c.fillStyle = e.ground;
    c.fillRect(0, 0, W, H);
    if (e.pattern === 'tiles') {
      c.fillStyle = e.tileLine || 'rgba(0,0,0,.25)';
      for (let y = 0; y < H; y += 12) {
        c.fillRect(0, y, W, 1);
        for (let x = (y / 12) % 2 ? 0 : 8; x < W; x += 16) c.fillRect(x, y, 1, 12);
      }
    }
    // pletter
    (e.patches || []).forEach((p) => {
      for (let i = 0; i < p.count; i++) {
        const cx = rnd() * W, cy = rnd() * H, r = p.r[0] + rnd() * (p.r[1] - p.r[0]);
        c.fillStyle = p.color;
        for (let y = -r; y <= r; y++) for (let x = -r * 1.6; x <= r * 1.6; x++) if ((x * x) / (r * r * 2.56) + (y * y) / (r * r) <= 1 + (rnd() - 0.5) * 0.3) c.fillRect(Math.round(cx + x), Math.round(cy + y), 1, 1);
      }
    });
    // prikker
    const sp = e.speckles || [];
    const dens = e.speckleDensity || 0.05;
    for (let i = 0; i < W * H * dens; i++) {
      c.fillStyle = sp[i % sp.length];
      c.fillRect((rnd() * W) | 0, (rnd() * H) | 0, 1, 1);
    }
    // sti
    if (world.board) {
      const nodes = world.board.nodes;
      const drawSeg = (a, b, w, color) => {
        c.fillStyle = color;
        const steps = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y));
        for (let i = 0; i <= steps; i++) {
          const x = Math.round(a.x + ((b.x - a.x) * i) / steps), y = Math.round(a.y + ((b.y - a.y) * i) / steps);
          c.fillRect(x - (w >> 1), y - (w >> 1), w, w);
        }
      };
      nodes.forEach((n) => n.next.forEach((id) => drawSeg(n, nodes[id], 9, e.pathEdge)));
      nodes.forEach((n) => n.next.forEach((id) => drawSeg(n, nodes[id], 6, e.pathColor)));
      // trædesten/fodspor
      c.fillStyle = e.pathDot || e.pathEdge;
      nodes.forEach((n) => n.next.forEach((id) => {
        const m = nodes[id];
        for (let t = 0.3; t < 0.8; t += 0.2) c.fillRect(Math.round(n.x + (m.x - n.x) * t), Math.round(n.y + (m.y - n.y) * t), 2, 1);
      }));
      nodes.forEach((n) => {
        GG.pixel.draw(c, 'felt_' + n.type, n.x - 12, n.y - 12);
      });
    }
    // statiske dekorationer
    world.decor.forEach((d) => { if (!d.glow) GG.pixel.draw(c, d.sprite, d.x, d.y - 32); });
    world.staticLayer = cv;
  };

  world.nodeById = (id) => world.board && world.board.nodes[id];

  /* Brikker */
  world.syncPawns = function () {
    world.pawns = {};
    GG.state.teams.forEach((t, i) => {
      const n = world.nodeById(t.pos);
      if (n) world.pawns[t.id] = { x: n.x, y: n.y, hop: 0, idx: i, color: t.color };
    });
  };
  world.moveTeamTo = function (team, nodeId, dur) {
    const p = world.pawns[team.id];
    const n = world.nodeById(nodeId);
    if (!p || !n) return Promise.resolve();
    dur = dur || 0.32;
    return new Promise((res) => {
      p.anim = { fx: p.x, fy: p.y, tx: n.x, ty: n.y, t: 0, dur, res };
    });
  };

  world.addDrop = function (sprite, x) {
    world.drops.push({ sprite, x, y: -20, vy: 0, landY: U.int(80, 250), life: 14 });
  };

  world.update = function (dt) {
    world.time += dt;
    world.walkers.forEach((w) => {
      if (w.pause > 0) { w.pause -= dt; return; }
      w.x += w.vx * dt;
      if (w.x < -10 || w.x > 372) { w.vx *= -1; w.x = U.clamp(w.x, -10, 372); }
      if (Math.random() < dt * 0.15) w.pause = 0.6 + Math.random() * 1.5;
      if (Math.random() < dt * 0.05) w.vx *= -1;
    });
    world.drops.forEach((d) => {
      if (d.y < d.landY) { d.vy += 120 * dt; d.y = Math.min(d.landY, d.y + d.vy * dt); }
      else d.life -= dt;
    });
    world.drops = world.drops.filter((d) => d.life > 0);
    Object.values(world.pawns).forEach((p) => {
      if (!p.anim) return;
      const a = p.anim;
      a.t += dt;
      const k = Math.min(1, a.t / a.dur);
      p.x = a.fx + (a.tx - a.fx) * k;
      p.y = a.fy + (a.ty - a.fy) * k;
      p.hop = Math.sin(k * Math.PI) * 9;
      if (k >= 1) { p.anim = null; p.hop = 0; a.res(); }
    });
  };

  world.render = function () {
    const c = world.ctx;
    if (!c || !world.staticLayer) return;
    c.drawImage(world.staticLayer, 0, 0);
    const t = world.time;
    // glødende dekorationer (radioaktive)
    const items = [];
    world.decor.forEach((d) => { if (d.glow) items.push({ y: d.y, draw: () => {
      const pulse = GG.calm ? 0.3 : 0.25 + 0.2 * Math.sin(t * 3 + d.phase);
      c.fillStyle = d.glow; c.globalAlpha = pulse;
      c.beginPath(); c.arc(d.x + 16, d.y - 14, 17, 0, Math.PI * 2); c.fill();
      c.globalAlpha = 1;
      GG.pixel.draw(c, d.sprite, d.x, d.y - 32 + (!GG.calm && Math.sin(t * 2 + d.phase) > 0.95 ? -1 : 0));
    } }); });
    if (world.agent) items.push({ y: world.agent.y + 1, draw: () => GG.pixel.draw(c, world.agent.sprite, world.agent.x, world.agent.y - 32 + (GG.calm ? 0 : Math.round(Math.sin(t * 0.7)))) });
    world.walkers.forEach((w) => items.push({ y: w.y, draw: () => {
      const bob = w.pause > 0 ? 0 : Math.round(Math.abs(Math.sin(t * 6 + w.phase)) * 2);
      GG.pixel.draw(c, w.sprite, w.x, w.y - 32 - bob, { flip: w.vx < 0 });
    } }));
    world.drops.forEach((d) => items.push({ y: d.y, draw: () => GG.pixel.draw(c, d.sprite, d.x, d.y - 24, { alpha: Math.min(1, d.life) }) }));
    // fremhævede felter (gaffel-valg / aktuelt hold)
    const cur = GG.hud && GG.hud.visible && GG.currentTeam ? GG.currentTeam() : null;
    world.highlight.concat(world.forks).forEach((id) => {
      const n = world.nodeById(id);
      if (!n) return;
      c.strokeStyle = GG.pixel.color('k'); c.lineWidth = 5;
      c.strokeRect(n.x - 15, n.y - 15, 30, 30);
      c.strokeStyle = GG.pixel.color('hl1'); c.lineWidth = 3;
      c.strokeRect(n.x - 15, n.y - 15, 30, 30);
    });
    items.sort((a, b) => a.y - b.y).forEach((it) => it.draw());
    drawPawns(c, cur);
  };

  /* ---------- Brikker, navneskilte og skilte ---------- */
  const PAWN = 2; // skala: 16×20 → 32×40
  function pawnSprite(color) {
    const d = GG.sprites.defaults.brik;
    return GG.pixel.get(Object.assign({}, d, { outline: '#ffffff' }), { m: color }, 'brikHvid' + color);
  }
  /* Hold på samme felt stilles ved siden af hinanden. Holdet på tur tegnes sidst (forrest). */
  function drawPawns(c, cur) {
    const tags = {};
    const list = world.board ? Object.entries(world.pawns) : [];
    list.sort((a, b) => (cur && a[0] === cur.id ? 1 : 0) - (cur && b[0] === cur.id ? 1 : 0) || a[1].y - b[1].y);
    list.forEach(([tid, p]) => {
      const team = GG.teamById(tid);
      if (!team) return;
      const same = Object.values(world.pawns).filter((q) => !q.anim && !p.anim && Math.abs(q.x - p.x) < 2 && Math.abs(q.y - p.y) < 2);
      const k = Math.max(0, same.indexOf(p)), n = Math.max(1, same.length);
      const isCur = !!cur && cur.id === tid;
      const step = n > 4 ? 10 : 15;
      const x = Math.max(p.x, 17 + (step * (n - 1)) / 2) + (k - (n - 1) / 2) * step; // ingen brik ud over kanten
      const foot = p.y + 6 - p.hop;
      c.globalAlpha = 0.35; c.fillStyle = '#000';
      c.beginPath(); c.ellipse(x, p.y + 5, 13, 4, 0, 0, Math.PI * 2); c.fill();
      c.globalAlpha = 1;
      c.drawImage(pawnSprite(p.color), Math.round(x - 8 * PAWN), Math.round(foot - 19 * PAWN), 16 * PAWN, 20 * PAWN);
      // navneskilt over brikken – på øverste række under feltet, så det ikke gemmer sig bag turlinjen.
      // Hold på samme felt får skiltene stablet.
      // Står der brikker lige ovenover, hvis skilte hænger ned, kommer skiltene også under feltet her.
      const top = p.y < 95;
      const low = top || Object.values(world.pawns).some((q) => q.y < 95 && p.y - q.y < 95 && Math.abs(q.x - p.x) < 50);
      const atStart = world.board && Math.abs(p.x - world.nodeById(world.board.start).x) < 2 && top;
      tags['p' + tid] = { cls: 'pawn' + (isCur ? ' cur' : ''), text: team.name, color: team.color, x: n > 1 ? p.x : x, y: low ? p.y + (atStart ? 37 : 25) + k * 12.5 : foot - 19 * PAWN - 2 - (n - 1 - k) * 12.5 };
    });
    if (world.board && GG.hud && GG.hud.visible) {
      const s = world.nodeById(world.board.start), g = world.nodeById(world.board.goal);
      tags.start = { cls: 'sign', text: GG.tt('skiltStart'), x: s.x, y: s.y + 14 };
      tags.goal = { cls: 'sign goal', text: GG.tt('skiltMaal'), x: g.x, y: g.y + 14 };
      world.forks.forEach((id, i) => { const n = world.nodeById(id); if (n) tags['f' + i] = { cls: 'fork', text: i ? 'B' : 'A', x: n.x, y: n.y }; });
    }
    syncTags(GG.hud && GG.hud.visible ? tags : {});
  }
  const tagEls = {};
  function syncTags(tags) {
    const host = document.getElementById('tags');
    if (!host) return;
    Object.keys(tagEls).forEach((k) => { if (!tags[k]) { tagEls[k].el.remove(); delete tagEls[k]; } });
    Object.entries(tags).forEach(([k, t]) => {
      let o = tagEls[k];
      if (!o) { o = tagEls[k] = { el: document.createElement('div'), sig: '', pos: '' }; host.appendChild(o.el); }
      const sig = t.cls + '|' + t.text + '|' + (t.color || '');
      if (o.sig !== sig) {
        o.sig = sig;
        o.el.className = 'tag ' + t.cls;
        o.el.textContent = t.text;
        if (t.color) o.el.style.setProperty('--tc', t.color);
        o.half = o.el.offsetWidth / 2;
        o.pos = '';
      }
      const pos = Math.round(t.x * 4) + ',' + Math.round(t.y * 4);
      if (o.pos !== pos) { o.pos = pos; o.el.style.left = Math.round(Math.min(1400 - o.half, Math.max(o.half + 12, t.x * 4))) + 'px'; o.el.style.top = Math.round(t.y * 4) + 'px'; }
    });
  }

  world.W = W; world.H = H; world.AREA = AREA;
})(window.GG);
