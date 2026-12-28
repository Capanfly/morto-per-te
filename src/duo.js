// Legati: da due a quattro giocatori in cordata. Motore puro a passi fissi di 1/60 s, y verso il basso.
const DUO = (() => {
  const V = 3.2, JUMP = -10.8, HEAD = 30, H = 28, GAP = 46;
  // --- Livelli: pezzi con un punto di ripartenza ciascuno. I giocatori sono 0..N-1: giallo, blu, rosa, verde.
  function make(def, N) {
    const L = { N, n: def.n, k: def.k, G: def.G || .6, R: def.R || 150, segs: [], spikes: [], gates: [], bridges: [], saws: [], balls: [], pads: [], ceils: [], signs: [], cps: [], need: [], len: 0 };
    const tall = (Math.min(N, 3) - 2) * HEAD; let x = 0, y = 0; // in tre o quattro i muri e le campane alte chiedono una persona in piu' nella torre
    const gate = (bells, together) => { b.flat(150); L.gates.push({ x, y, together: !!together, bells: bells.map(([c, h], i) => ({ c, x: x - 24 - i * 34, y: y - h })) }); b.flat(60); };
    const b = {
      N, flat(w) { const s = L.segs[L.segs.length - 1]; if (s && s.y === y && s.b === x) s.b += w; else L.segs.push({ a: x, b: x + w, y }); x += w; },
      say(s) { L.signs.push({ x: x + 190, y, s }); },
      cp(need) { L.cps.push({ x: x + 20, y }); L.need.push(!!need); b.flat(150 + N * 46); },
      spike(w) { L.spikes.push({ a: x, b: x + w, y }); b.flat(w); }, pit(w) { x += w; },
      up(h) { b.flat(N * 24); y -= h + tall; L.tops = (L.tops || 0) + 1; b.flat(230); }, down() { y = 0; b.flat(140); },
      each(h) { gate([...Array(N).keys()].map(c => [c, h])); }, all(h) { gate([...Array(N).keys()].map(c => [c, h]), 1); }, // ognuno la sua / tutti insieme
      high(c, h) { gate([[c % N, h + tall]]); },
      // Il ponte regge solo certi colori: gli altri si fanno portare. In quattro portano in due.
      ride(c, w, h) { const on = N < 3 ? [c] : [c, (c + 1) % N], off = [...Array(N).keys()].filter(i => !on.includes(i)); gate(off.map(i => [i, h])); L.bridges.push({ a: x, b: x + w, y, on }); x += w; b.flat(160); },
      saw(h, r, ax, ay, per, ph = 0) { L.saws.push({ x, y: y - h, r, ax, ay, per, ph }); },
      ball(r) { L.balls.push({ x: x + 440, y: y - r, r, at: x }); },
      pad() { L.pads.push({ a: x, b: x + 40, y }); b.flat(40); }, ceil(d, w, h) { L.ceils.push({ a: x + d, b: x + d + w, y: y - h }); }
    };
    def.f(b); b.flat(260); L.len = x - 60; b.flat(900); return L;
  }
  const LEVELS = [
    { n: 'Guinzaglio', k: 'cimitero', f(b) {
      b.cp(); b.say('Tocca per saltare. Siete legati: passate tutti o nessuno.'); b.flat(200); b.spike(36); b.flat(220); b.spike(36); b.flat(120);
      b.cp(); b.say('Se cadi e chi ti è legato è a terra, la corda ti salva.'); b.flat(120); b.pit(80); b.flat(260); b.pit(90); b.flat(100);
      b.cp(); b.say('Troppo alto. Salite uno sulla testa dell’altro.'); b.flat(120); b.up(112); b.flat(150); b.down();
      b.cp(); b.spike(36); b.flat(200); b.pit(90); b.flat(160); } },
    { n: 'Scala umana', k: 'cimitero', f(b) {
      b.cp(); b.flat(60); b.up(112); b.flat(60); b.spike(36); b.flat(80);
      b.cp(); b.up(-30); b.pit(80); b.flat(200); b.down();
      b.cp(); b.pit(90); b.flat(200); b.spike(44); b.flat(200); b.pit(95); b.flat(120);
      b.cp(); b.up(115); b.flat(50); b.down(); b.flat(80); } },
    { n: 'Suona e apri', k: 'fabbrica', f(b) {
      b.cp(1); b.say('Ogni campana sente solo il suo colore.'); b.flat(120); b.each(95); b.flat(60);
      b.cp(); b.flat(60); b.saw(0, 22, 0, 0, 120); b.flat(220); b.saw(0, 22, 0, 0, 120); b.flat(150);
      b.cp(); b.say('Questa è in alto. Fate la torre.'); b.flat(80); b.high(1, 160); b.flat(80);
      b.cp(); b.high(0, 160); b.pit(85); b.flat(160); } },
    { n: 'Al tre', k: 'fabbrica', f(b) {
      b.cp(1); b.say('Tutte insieme, un colpo solo. Contate fino a tre.'); b.flat(120); b.all(100); b.flat(80);
      b.cp(); b.flat(80); b.saw(70, 18, 0, 62, 130); b.flat(280); b.saw(70, 18, 0, 62, 130, .5); b.flat(180);
      b.cp(1); b.up(112); b.all(100); b.down(); b.flat(60);
      b.cp(1); b.spike(40); b.flat(180); b.high(0, 160); b.flat(60); b.high(1, 160); b.flat(60); } },
    { n: 'A cavalluccio', k: 'inferno', f(b) {
      b.cp(1); b.say('Il ponte regge solo i suoi colori. Gli altri si fanno portare.'); b.flat(100); b.ride(0, 330, 160);
      b.cp(); b.say('Arriva qualcosa.'); b.flat(160); b.ball(20); b.flat(460);
      b.cp(1); b.say('Adesso il contrario.'); b.flat(60); b.ride(1, 330, 160);
      b.cp(); b.ball(20); b.flat(340); b.pit(90); b.flat(200); } },
    { n: 'Testa bassa', k: 'grotta', f(b) {
      b.cp(); b.say('Soffitto basso: salti piccoli.'); b.flat(100); b.ceil(-60, 200, 104); b.spike(30); b.flat(260); b.ceil(-60, 200, 104); b.spike(30); b.flat(180);
      b.cp(); b.flat(60); b.up(112); b.pit(85); b.flat(200); b.down();
      b.cp(1); b.ride(0, 260, 160); b.flat(40);
      b.cp(1); b.all(100); b.flat(60); b.saw(0, 22, 0, 0, 120); b.flat(200); } },
    { n: 'Passi leggeri', k: 'luna', G: .42, R: 190, f(b) {
      b.cp(); b.say('Qui si pesa poco. I salti durano di più.'); b.flat(120); b.pit(130); b.flat(300); b.pit(130); b.flat(160);
      b.cp(); b.flat(60); b.up(155); b.flat(80); b.down(); b.flat(60);
      b.cp(1); b.ride(1, 420, 205); b.flat(60);
      b.cp(1); b.all(140); b.pit(130); b.flat(240); b.up(155); b.down(); } },
    { n: 'Numero da circo', k: 'circo', f(b) {
      b.cp(); b.say('Il trampolino lancia uno alla volta.'); b.flat(130); b.pad(); b.pit(150); b.flat(280);
      b.cp(1); b.say('Porta chi hai in testa, salta, e fallo saltare da lassù.'); b.flat(120); b.high(1, 222); b.flat(80);
      b.cp(1); b.high(0, 222); b.flat(80); b.ball(22); b.flat(460);
      b.cp(); b.up(112); b.flat(60); b.pad(); b.pit(150); b.flat(260); b.down(); } },
    { n: 'Fiducia', k: 'inferno', f(b) {
      b.cp(1); b.ride(1, 300, 160); b.flat(100); b.spike(44); b.flat(140);
      b.cp(1); b.up(112); b.pit(90); b.flat(220); b.all(100); b.down();
      b.cp(); b.ball(20); b.flat(340); b.pit(90); b.flat(260); b.saw(70, 18, 0, 62, 120); b.flat(200);
      b.cp(1); b.ride(0, 380, 160); b.flat(40); } },
    { n: 'Finché morte', k: 'circo', f(b) {
      b.cp(); b.up(112); b.cp(1); b.ride(0, 300, 160); b.flat(60); b.down();
      b.cp(1); b.spike(40); b.flat(220); b.pit(90); b.flat(220); b.all(100); b.flat(60);
      b.cp(); b.saw(70, 18, 0, 62, 110); b.flat(260); b.ball(20); b.flat(460); b.pad(); b.pit(150); b.flat(280);
      b.cp(1); b.ride(1, 420, 160); b.flat(60); b.up(112); b.flat(100); b.down(); } }
  ];
  const cache = {}, level = (i, N) => cache[i + '.' + N] || (cache[i + '.' + N] = make(LEVELS[i], N));

  const who = (x, y) => ({ x, y, vy: 0, vx: V, g: true, buf: 0, co: 0, held: false, cut: false, on: -1, haul: -1, back: 0, free: false, wall: false, ly: y });
  function start(L, cp = 0) {
    const c = L.cps[cp]; return { t: 0, cp, falls: 0, dead: null, won: false, P: Array.from({ length: L.N }, (_, i) => who(c.x + GAP * (L.N - 1 - i), c.y)), open: L.gates.map(g => g.x < c.x), rung: L.gates.map(g => g.bells.map(() => -1e6)), balls: L.balls.map(z => z.at < c.x - 100 ? -1e6 : null), save: Array(L.N).fill(0) };
  }
  const copy = s => ({ ...s, dead: s.dead && { ...s.dead }, P: s.P.map(p => ({ ...p })), open: [...s.open], rung: s.rung.map(r => [...r]), balls: [...s.balls], save: [...s.save] });
  function ground(L, x, i) {
    for (const s of L.segs) if (x >= s.a && x < s.b) return s; for (const s of L.bridges) if (s.on.includes(i) && x >= s.a && x < s.b) return s; return null;
  }
  const sawAt = (z, t) => { const a = (t / z.per + z.ph) * 6.2832; return { x: z.x + z.ax * Math.sin(a), y: z.y + z.ay * Math.sin(a) }; };
  const links = (N, i) => i === 0 ? [1] : i === N - 1 ? [i - 1] : [i - 1, i + 1];

  // Un passo. hold[i] = il giocatore i preme. ev raccoglie cio' che si deve sentire e vedere. Cadute e ripartenze fanno parte dello stato.
  function step(s, hold, L, ev = []) {
    const P = s.P, N = P.length; s.t++; if (s.won) return ev;
    if (s.dead) { if (s.t - s.dead.t > 55) { const n = start(L, s.cp); n.t = s.t; n.falls = s.falls; n.save = s.save; P.forEach((p, i) => n.P[i].held = !!hold[i]); Object.assign(s, n); ev.push(['back']); } return ev; }
    let dead = null; const dist = (i, j) => Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y);
    const firm = i => { const p = P[i], f = ground(L, p.x, i); return p.g && p.on < 0 && p.haul < 0 && f && !f.on; }; // a terra dove regge tutti
    const inPit = i => { const p = P[i]; return p.haul < 0 && !p.g && p.y > p.ly + 24 && !ground(L, p.x, i); };
    // corda: chi e' appeso o bloccato sotto un muro viene tirato dal compagno di cordata che ha i piedi a terra
    for (let i = 0; i < N; i++) { const p = P[i]; if (p.haul >= 0) continue; const pit = inPit(i); if (!pit && !p.wall) continue;
      for (const j of links(N, i)) { const a = P[j]; if (!firm(j)) continue;
        if (pit ? p.y > a.y + 12 : dist(i, j) > L.R - 4 && a.y < p.y - 20) { p.haul = j; p.back = p.x > a.x ? 110 : 0; p.vy = 0; p.g = false; p.on = -1; ev.push(['haul', i, pit]); if (pit) s.save[j]++; break; } } }
    const pulls = i => P.some((p, k) => k !== i && p.haul === i);
    // appesi in catena: finche' in cordata c'e' un appiglio nessuno precipita
    const held = new Set(), by = {}; for (let i = 0; i < N; i++) if (firm(i) || P[i].haul >= 0) held.add(i); for (let k = 0; k < N; k++) for (let i = 0; i < N; i++) if (!held.has(i) && inPit(i)) { const j = links(N, i).find(j => held.has(j)); if (j !== undefined) { held.add(i); by[i] = j; } } // by: chi mi tiene, dalla parte dell'appiglio
    const depth = i => { let d = 0, k = i; while (P[k].on >= 0 && d < N) { k = P[k].on; d++; } return d; };
    const order = [...Array(N).keys()].map(i => [depth(i), i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(a => a[1]); // chi porta si muove prima
    for (const i of order) {
      const p = P[i], h = !!hold[i]; if (h && !p.held) p.buf = 7; p.held = h;
      if (p.haul >= 0) {
        const a = P[p.haul]; p.wall = false; /* prima su, poi di lato: mollarlo in basso lo lascerebbe dentro la roccia */ const tx = p.back ? a.x + 14 : a.x - 20;
        if (p.y > a.y - 34) p.y = Math.max(a.y - 34, p.y - 5);
        else { p.x += Math.max(-4.5, Math.min(4.5, tx - p.x)); if (Math.abs(p.x - tx) < 5) { if (!ground(L, p.x, i)) p.x = a.x; p.haul = -1; p.free = true; p.vy = 0; p.ly = a.y; } }
        continue;
      }
      if (pulls(i)) { // fa forza: fermo, e se serve arretra per lasciare la rincorsa
        p.buf = 0; p.vx = 0; const q = P.find(k => k.haul === i && k.back > 0); if (q) { const f = ground(L, p.x - 14, i); if (f && f.y === p.y && !L.spikes.some(z => p.x - 12 > z.a - 20 && p.x - 12 < z.b + 10)) { p.x -= 2.5; p.vx = -2.5; q.back = Math.max(1e-9, q.back - 2.5); } } continue;
      }
      if (p.buf > 0 && (p.g || p.co > 0)) { p.vy = JUMP; p.g = false; p.on = -1; p.co = p.buf = 0; p.cut = false; ev.push(['jump', i]); }
      if (p.buf) p.buf--; if (p.co) p.co--;
      if (!h && !p.cut && p.vy < -4) { p.vy = -4; p.cut = true; }
      p.vy = Math.min(p.vy + L.G, 13);
      let v = V, ah = -1; for (let j = 0; j < N; j++) if (j !== i && P[j].haul < 0 && (P[j].x > p.x || P[j].x === p.x && j < i) && (ah < 0 || P[j].x < P[ah].x)) ah = j; // chi ho subito davanti
      if (p.on >= 0) v = P[p.on].vx;
      else {
        if (ah >= 0) { const a = P[ah], gap = a.x - p.x; if (gap > GAP + 12) v = V * 1.14; if (p.g && a.g && a.on < 0 && Math.abs(a.y - p.y) < 2 && gap < 24) v = a.vx < .1 ? 0 : Math.min(V * .45, Math.max(0, a.vx)); if (a.vx < 0 && gap < 40 && p.g) { const f = ground(L, p.x - 14, i); if (f && f.y <= p.y + 1 && f.y >= p.y - 1) v = a.vx; } } // si arretra solo sul piano, mai dentro una parete
        for (const j of links(N, i)) if (P[j].x < p.x && dist(i, j) >= L.R) v = 0; // corda tesa: aspetta
      }
      if (inPit(i)) v = 0;
      let nx = p.x + v; p.wall = false; const f = ground(L, nx + 9, i);
      if (v > 0 && f && f.y < p.y - 7 && !f.on) { nx = Math.max(Math.min(nx, f.a - 9.01), p.x); p.wall = true; }
      else if (v === 0) { const w = ground(L, p.x + 9 + V, i); if (w && w.y < p.y - 7 && !w.on) p.wall = true; }
      L.gates.forEach((g, k) => { if (!s.open[k] && p.x < g.x && nx + 10 > g.x) nx = Math.max(p.x, g.x - 10); });
      if (p.on >= 0 && P[p.on].x === nx) p.vx = P[p.on].vx; else p.vx = nx - p.x; p.x = nx;
      const was = p.g; let ny = p.y + p.vy, top = 1e9, on = -1;
      if (p.vy >= 0) {
        for (const e of [-7, 7]) { const q = ground(L, p.x + e, i); if (q && q.y < top && p.y <= q.y + 8) top = q.y; }
        if (!p.free) for (let j = 0; j < N; j++) { const a = P[j], hd = a.y - HEAD; if (j === i || a.haul >= 0 || Math.abs(p.x - a.x) >= 19 || hd >= top) continue; let k = j, loop = false; while (P[k].on >= 0) { k = P[k].on; if (k === i) { loop = true; break; } } if (loop) continue; if (p.on !== j && P.some((q, m) => m !== i && q.on === j)) continue; if (p.y <= hd + 9 + Math.max(0, -a.vy)) { top = hd; on = j; if (p.on === j) ny = Math.max(ny, hd); } }
      }
      if (ny >= top) { if (!was) ev.push(['land', i, p.vy, on]); ny = top; p.vy = 0; p.g = true; p.on = on; p.free = false; if (on < 0) p.ly = top;
        if (on < 0) for (const z of L.pads) if (p.x > z.a && p.x < z.b && p.y === z.y) { p.vy = -15.5; p.g = false; p.cut = true; ev.push(['pad', i]); } }
      else { p.g = false; p.on = -1; if (was && p.vy >= 0) p.co = 5; }
      p.y = ny;
      if (inPit(i)) { if (held.has(i)) { const m = by[i] === undefined ? p.y : P[by[i]].y + 95; if (p.y > m) { p.y = m; p.vy = 0; } } else if (p.y > p.ly + 420) dead = { c: 'fosso', i }; }
      else if (!p.g && p.y > p.ly + 420) dead = { c: 'fosso', i }; // rete di sicurezza: nessuno cade per sempre
      for (const z of L.spikes) if (p.g && p.on < 0 && p.y === z.y && p.x > z.a && p.x < z.b) dead = { c: 'spine', i };
      for (const z of L.ceils) if (p.x + 7 > z.a && p.x - 7 < z.b && p.y - H < z.y + 12) dead = { c: 'soffitto', i };
      const hit = (x, y, r) => (p.x - x) ** 2 + (p.y - 14 - y) ** 2 < (r + 8) ** 2;
      for (const z of L.saws) { const o = sawAt(z, s.t); if (hit(o.x, o.y, z.r)) dead = { c: 'sega', i }; }
      L.balls.forEach((z, k) => { if (s.balls[k] != null && hit(s.balls[k], z.y, z.r)) dead = { c: 'masso', i }; });
      L.gates.forEach((g, k) => { if (s.open[k]) return; g.bells.forEach((q, j) => { if (q.c === i && Math.abs(p.x - g.x) < 130 && Math.abs(p.y - 14 - q.y) < 24) { if (s.t - s.rung[k][j] > 40) ev.push(['bell', i, j]); s.rung[k][j] = s.t; } }); });
    }
    const xs = P.map(p => p.x), max = Math.max(...xs), min = Math.min(...xs);
    L.balls.forEach((z, k) => { if (s.balls[k] == null) { if (max > z.at) { s.balls[k] = z.x; ev.push(['ball']); } } else s.balls[k] -= 2.2; });
    L.gates.forEach((g, k) => { if (!s.open[k] && g.bells.every((q, j) => s.rung[k][j] > 0 && (!g.together || s.t - s.rung[k][j] < 28))) { s.open[k] = true; ev.push(['open', k]); } });
    if (dead) { s.dead = { ...dead, t: s.t }; s.falls++; ev.push(['dead', dead.i, dead.c]); return ev; }
    const nx = L.cps[s.cp + 1]; if (nx && min >= nx.x && P.every(p => p.haul < 0) && P.some((p, i) => firm(i) && p.y === nx.y)) { s.cp++; ev.push(['cp']); }
    if (min >= L.len) { s.won = true; ev.push(['win']); } return ev;
  }

  // Ognuno simula tutto sul proprio telefono: il proprio salto e' immediato, quelli degli altri arrivano con l'ora in cui sono avvenuti
  // e il gioco ricalcola da li'. Chi ospita manda ogni tanto lo stato definitivo, che corregge ogni differenza.
  const KEEP = 180;
  class Roll {
    constructor(L, boss = false) { this.boss = boss; this.push = {}; this.seen = Array.from({ length: L.N }, () => new Map()); this.L = L; this.s = start(L); this.t = 0; this.h = new Map([[0, copy(this.s)]]); this.inp = Array.from({ length: L.N }, () => [[-1, 0]]); this.dirty = Infinity; this.floor = 0; }
    at(i, t) { const a = this.inp[i]; for (let k = a.length - 1; k >= 0; k--) if (a[k][0] <= t) return a[k][1]; return 0; }
    // eventi [istante, premuto]. Chi ospita sposta avanti quelli arrivati oltre `min`, cosi' cio' che ha gia' dichiarato definitivo non cambia.
    add(i, evs, min = this.floor) {
      const a = this.inp[i], seen = this.seen[i]; for (const e of evs) { let [t, v] = e; if (!Number.isInteger(t) || t < 0 || seen.get(t) === v) continue; seen.set(t, v); const w = this.push[i] ?? -9; if (this.boss && (t <= min || t <= w)) this.push[i] = t = Math.max(min + 1, w + 6); // in ritardo: prima si preme, poi si lascia, mai nello stesso istante
        const k = a.findIndex(x => x[0] === t); if (k >= 0) a[k][1] = v; else { a.push([t, v]); a.sort((x, y) => x[0] - y[0]); } if (t <= this.t) this.dirty = Math.min(this.dirty, Math.max(t, this.floor + 1)); }
      while (a.length > 60 && a[1][0] < this.t - KEEP) a.shift(); if (seen.size > 300) for (const t of seen.keys()) if (t < this.t - 900) seen.delete(t);
    }
    recent(i, n = 14) { return this.inp[i].slice(-n).filter(e => e[0] >= 0); }
    fix() { if (this.dirty > this.t) { this.dirty = Infinity; return null; } const t0 = this.h.get(this.dirty - 1); if (!t0) { this.dirty = Infinity; return null; } const to = this.t, ev = []; this.s = copy(t0); this.t = this.dirty - 1; this.dirty = Infinity; while (this.t < to) ev.push(...this.next().map(e => [this.t, ...e])); return ev; }
    next() { this.t++; const ev = step(this.s, this.inp.map((_, i) => this.at(i, this.t)), this.L); this.h.set(this.t, copy(this.s)); this.h.delete(this.t - KEEP); return ev; }
    snap(t) { return this.h.get(t); }
    adopt(t, s) { // stato definitivo di chi ospita
      if (t <= this.floor) return false; this.floor = t; const m = this.h.get(t), near = (a, b) => Math.abs(a - b) < .01;
      if (m && m.cp === s.cp && m.falls === s.falls && !!m.dead === !!s.dead && m.won === s.won && m.P.every((p, i) => near(p.x, s.P[i].x) && near(p.y, s.P[i].y) && near(p.vy, s.P[i].vy) && p.haul === s.P[i].haul && p.on === s.P[i].on) && m.open.every((o, i) => o === s.open[i])) return false;
      this.h.set(t, copy(s)); if (t >= this.t) { this.s = copy(s); this.t = t; this.dirty = Infinity; } else this.dirty = Math.min(this.dirty, t + 1); return true;
    }
  }
  return { LEVELS, level, start, step, copy, ground, sawAt, links, Roll, HEAD, count: LEVELS.length };
})();
