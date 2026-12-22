/* Kort-generator + "verden" (det store pixel-lærred bag alt).
   Lærredet er 480×270 og skaleres 4× til 1920×1080. Temaets miljø (environments[akt]) bestemmer
   jord, sti, dekorationer og vandrende zombier – koden her kender ingen temaord. */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const U = GG.util;
  const W = 480, H = 270;
  const AREA = { x: 10, y: 34, w: 362, h: 226 }; // fri plads til kortet (HUD dækker resten)
  const COLS = 11, ROWS = 6;

  /* Felttyper. event er reserveret (begivenheder kommer ved rundestart i stedet). */
  GG.TILE_TYPES = {
    challenge: { weight: 44 },
    bonus: { weight: 14 },
    nisse_says: { weight: 14 },
    chance: { weight: 16 },
    plain: { weight: 8 },
    shop: { weight: 5 },
    event: { weight: 0, stage: 2 },
  };

  function cellPos(r, c, rnd) {
    const cw = AREA.w / COLS, ch = AREA.h / ROWS;
    return {
      x: Math.round(AREA.x + cw * c + cw / 2 + (rnd() - 0.5) * 9),
      y: Math.round(AREA.y + ch * r + ch / 2 + (rnd() - 0.5) * 9),
    };
  }

  /* Hovedsti i slangeform over 3 baner + 3 forgreninger der mødes igen. */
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

    // Forgreninger: én pr. bane, i rækken under banen.
    const branchLanes = [{ r: 0, alt: 1, forbid: COLS - 1 }, { r: 2, alt: 3, forbid: 0 }, { r: 4, alt: 5, forbid: -1 }];
    branchLanes.forEach((bl) => {
      const laneNodes = main.filter((n) => n.r === bl.r);
      for (let tries = 0; tries < 20; tries++) {
        const len = U.int(3, 5, rnd);
        const ai = U.int(1, laneNodes.length - len - 2, rnd);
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
    // mindst ét butiksfelt pr. kort – ikke lige ved start
    if (!nodes.some((n) => n.type === 'shop')) {
      const mid = main[Math.floor(main.length * (0.35 + rnd() * 0.3))];
      if (mid && mid.type !== 'goal' && mid.type !== 'start') mid.type = 'shop';
    }

    return { seed, env: envIndex, nodes: nodes.map((n) => ({ id: n.id, x: n.x, y: n.y, type: n.type, next: n.next, prev: n.prev, order: n.order, fork: !!n.fork, branch: !!n.branch })), start: main[0].id, goal: main[main.length - 1].id };
  };

  /* ---------------- Verden (tegning) ---------------- */
  const world = (GG.world = {
    canvas: null, ctx: null, staticLayer: null, envIndex: 0, board: null,
    decor: [], walkers: [], drops: [], pawns: {}, highlight: [], time: 0, agent: null,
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
    world.drops = [];
    const rnd = U.rng(seed || (board && board.seed) || 12345);
    const e = env();
    // Dekorationer uden for stien
    world.decor = [];
    const count = board ? e.decorCount || 14 : (e.decorCount || 14) + 10;
    const nodes = board ? board.nodes : [];
    const segs = [];
    nodes.forEach((n) => n.next.forEach((nid) => { const m = nodes[nid]; segs.push([(n.x + m.x) / 2, (n.y + m.y) / 2]); }));
    for (let i = 0, tries = 0; i < count && tries < 600; tries++) {
      const x = U.int(4, W - 30, rnd), y = U.int(30, H - 6, rnd);
      const cx = x + 14, cy = y - 8;
      if (board && (cx > AREA.x + AREA.w + 6)) continue;
      if (nodes.some((n) => Math.abs(n.x - cx) < 22 && Math.abs(n.y - cy) < 22)) continue;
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
    const wc = e.walkerCount || 5;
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
      const pulse = 0.25 + 0.2 * Math.sin(t * 3 + d.phase);
      c.fillStyle = d.glow; c.globalAlpha = pulse;
      c.beginPath(); c.arc(d.x + 16, d.y - 14, 17, 0, Math.PI * 2); c.fill();
      c.globalAlpha = 1;
      GG.pixel.draw(c, d.sprite, d.x, d.y - 32 + (Math.sin(t * 2 + d.phase) > 0.95 ? -1 : 0));
    } }); });
    if (world.agent) items.push({ y: world.agent.y + 1, draw: () => GG.pixel.draw(c, world.agent.sprite, world.agent.x, world.agent.y - 32 + Math.round(Math.sin(t * 0.7) * 1)) });
    world.walkers.forEach((w) => items.push({ y: w.y, draw: () => {
      const bob = w.pause > 0 ? 0 : Math.round(Math.abs(Math.sin(t * 6 + w.phase)) * 2);
      GG.pixel.draw(c, w.sprite, w.x, w.y - 32 - bob, { flip: w.vx < 0 });
    } }));
    world.drops.forEach((d) => items.push({ y: d.y, draw: () => GG.pixel.draw(c, d.sprite, d.x, d.y - 24, { alpha: Math.min(1, d.life) }) }));
    // fremhævede felter (gaffel-valg / aktuelt hold)
    world.highlight.forEach((id, i) => {
      const n = world.nodeById(id);
      if (!n) return;
      const r = 14 + Math.round(Math.sin(t * 8) * 2);
      c.strokeStyle = i === 0 ? GG.pixel.color('hl1') : GG.pixel.color('hl2');
      c.lineWidth = 2;
      c.strokeRect(n.x - r, n.y - r, r * 2, r * 2);
    });
    // brikker
    const cur = GG.currentTeam && GG.currentTeam();
    Object.entries(world.pawns).forEach(([tid, p]) => items.push({ y: p.y + 6, draw: () => {
      const team = GG.state.teams.find((x) => x.id === tid);
      const sameSpot = Object.values(world.pawns).filter((q) => Math.abs(q.x - p.x) < 2 && Math.abs(q.y - p.y) < 2);
      const k = sameSpot.indexOf(p);
      const off = sameSpot.length > 1 ? (k - (sameSpot.length - 1) / 2) * 7 : 0;
      const isCur = cur && team && cur.id === team.id;
      const bounce = isCur && !p.anim ? Math.round(Math.abs(Math.sin(t * 4)) * 3) : 0;
      GG.pixel.draw(c, 'brik', p.x - 8 + off, p.y - 20 - p.hop - bounce, { sub: { m: p.color }, key: 'brik' + p.color });
    } }));
    items.sort((a, b) => a.y - b.y).forEach((it) => it.draw());
  };

  world.W = W; world.H = H; world.AREA = AREA;
})(window.GG);
