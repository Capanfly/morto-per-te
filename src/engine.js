// Motore puro: niente DOM. Tutto a passi fissi di 1/60 s, y verso il basso, pavimento a y=0.
const ENG = (() => {
  const SPEED = 4, FAST = 5.5, PAD = -15.5, G = 0.6, JUMP = -10.8, H = 28, CW = 20, CH = 16, STEP = 26, BOUNCE = 70;
  const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  // Atti: ognuno ha regole e trappole sue. t = morti minime necessarie (verificate da test.js).
  // Ogni movimento dipende dalla posizione di chi corre, non dal tempo: cosi' una trappola si comporta uguale ovunque.
  const ACTS = {
    cimitero: { n: 'Cimitero', lib: {
      spine: [0, b => b.spike(44)], spineDoppie: [0, b => { b.spike(40); b.flat(150); b.spike(40); }], fosso: [0, b => b.pit(110)],
      scala: [0, b => { b.flat(120, -50); b.flat(130, -100); }], bloccoSpine: [0, b => { b.flat(150, -48); b.spike(40, -48); b.flat(110, -48); }],
      burrone: [1, b => b.pit(250)], distesa: [1, b => b.spike(240)], muro: [1, b => b.flat(150, -104)], muraglia: [2, b => b.flat(150, -120)], abisso: [2, b => b.pit(410)] } },
    fabbrica: { n: 'Fabbrica', lib: {
      sega: [0, b => { b.flat(30); b.saw(24); b.flat(30); }], segaMobile: [0, b => { b.flat(60); b.saw(20, 70); b.flat(60); }], basso: [0, b => { b.ceil(-20, 130, -100); b.flat(40); b.spike(40); b.flat(40); }],
      montacarichi: [0, b => { b.plat(0, 190, 0, -130, 190); b.pit(190); b.flat(150, -130); }], nastri: [0, b => { b.plat(70, 90, -20, -40, 90); b.plat(230, 90, -30, 50, 90); b.pit(400); }],
      pressa: [1, b => { b.crush(64); b.flat(64); }], doppiaPressa: [2, b => { b.crush(64); b.flat(170); b.crush(64); b.flat(64); }], porta: [1, b => { b.flat(130); b.door(); b.flat(30); }], segaGigante: [1, b => { b.flat(70); b.saw(74); b.flat(70); }] } },
    luna: { n: 'Luna', d: 'Gravità bassa', z: 'moon', lib: {
      cratere: [0, b => b.pit(230)], scalino: [0, b => b.flat(150, -150)], isole: [0, b => { b.plat(170, 90, -40, 0, 1); b.plat(430, 90, -80, 0, 1); b.pit(700); }],
      satellite: [0, b => { b.flat(110); b.saw(26, 120); b.flat(110); }], asteroidi: [0, b => { b.flat(60); b.boulder(30); b.flat(60); }],
      mare: [1, b => b.pit(430)], campo: [1, b => b.spike(400)], maree: [2, b => b.pit(720)], mareAlto: [1, b => { b.pit(400); b.flat(150, -70); }] } },
    inferno: { n: 'Inferno', d: 'Si corre', z: 'fast', lib: {
      braci: [0, b => b.spike(100)], crepa: [0, b => b.pit(160)], massi: [0, b => { b.flat(60); b.boulder(22); b.flat(60); }], massiDoppi: [0, b => { b.flat(60); b.boulder(22); b.flat(330); b.boulder(24); b.flat(60); }],
      zattera: [0, b => { b.plat(130, 120, -10, 30, 120); b.pit(400); }],
      geyser: [1, b => { b.flat(60); b.geyser(); b.flat(60); }], fiume: [1, b => b.pit(330)], macigno: [1, b => { b.flat(90); b.boulder(70); b.flat(90); }], geyserDoppio: [2, b => { b.flat(60); b.geyser(); b.flat(190); b.geyser(); b.flat(60); }] } },
    grotta: { n: 'Grotta', d: 'I caduti fanno luce', z: 'dark', lib: {
      stalattite: [0, b => { b.flat(60); b.stal(); b.flat(60); }], stalattiti: [0, b => { b.flat(60); b.stal(); b.flat(210); b.stal(); b.flat(60); }], pipistrello: [0, b => { b.flat(20); b.bat(-74); b.spike(40); b.flat(40); }],
      cunicolo: [0, b => { b.ceil(0, 260, -104); b.flat(110); b.spike(36); b.flat(114); }], fossoBuio: [0, b => b.pit(120)],
      voragine: [1, b => b.pit(260)], parete: [1, b => b.flat(150, -104)], frana: [1, b => { b.flat(90); b.boulder(74); b.flat(90); }], portaBuia: [1, b => { b.flat(130); b.door(); b.flat(30); }] } },
    circo: { n: 'Circo', d: 'Occhio ai trampolini', lib: {
      lancio: [0, b => { b.pad(40); b.flat(100); b.flat(170, -160); }], trappola: [0, b => { b.ceil(-10, 190, -178); b.flat(50); b.pad(36); b.flat(110); }], trapezio: [0, b => { b.plat(120, 90, -30, -40, 90); b.plat(290, 90, -40, 40, 90); b.pit(460); }],
      isolotto: [0, b => { b.pit(105); b.pad(70); b.pit(170); }], palla: [0, b => { b.flat(60); b.boulder(26); b.flat(60); }],
      vuoto: [1, b => { b.pad(40); b.flat(20); b.pit(320); }], tuffo: [1, b => { b.pit(210); b.flat(140, -44); }], elefante: [1, b => { b.flat(90); b.boulder(72); b.flat(90); }], gabbia: [2, b => b.flat(150, -120)] } }
  };

  function builder() {
    const L = { segs: [], haz: [], ceils: [], signs: [], pads: [], plats: [], acts: [], len: 0 };
    let x = 0;
    const seg = (w, y, s) => { L.segs.push({ a: x, b: x + w, y, s }); x += w; };
    return {
      L, get x() { return x; },
      flat: (w, y = 0) => seg(w, y, 0),
      spike: (w, y = 0) => seg(w, y, 1),
      pit: w => seg(w, 56, 1),
      ceil: (d, w, y) => L.ceils.push({ a: x + d, b: x + d + w, y }),
      saw: (r, up = 0) => L.haz.push({ k: 'saw', x, r, up }),
      boulder: r => L.haz.push({ k: 'boulder', x, r }),
      stal: () => L.haz.push({ k: 'stal', x, r: 15 }),
      bat: y => L.haz.push({ k: 'bat', x, r: 11, up: y }),
      geyser: () => L.haz.push({ k: 'geyser', x, r: 0 }),
      pad: w => { L.pads.push({ a: x, b: x + w }); seg(w, 0, 0); },
      plat: (d, w, y, dy, over) => L.plats.push({ a: x + d, b: x + d + w, y, dy, over }),
      act: k => L.acts.push({ x, k }),
      crush: w => L.haz.push({ k: 'crush', x, w }),
      door: () => L.haz.push({ k: 'door', x, plate: x - 10 - BOUNCE }),
      sign: s => L.signs.push({ x, s })
    };
  }

  function chunkLevel(act, k) { const b = builder(), [t, f] = ACTS[act].lib[k]; b.act(act); b.flat(300); f(b); b.flat(340); b.L.len = b.x - 40; b.L.toll = t; return b.L; }

  // Mondo d'apertura: in sei giorni toccano tutti e sei, mai lo stesso due giorni di fila.
  function opener(id) {
    const of = n => { const r = rng(n * 104729 + 7), a = Object.keys(ACTS); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const g = Math.floor(id / 6), a = of(g); if (g && a[0] === of(g - 1)[5]) [a[0], a[1]] = [a[1], a[0]]; return a[id % 6];
  }
  function level(id) {
    const r = rng(id * 7919 + 17), b = builder();
    const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    let toll = 0;
    const put = (act, k) => { const [t, f] = ACTS[act].lib[k]; f(b); toll += t; b.flat((ACTS[act].z === 'moon' ? 240 : ACTS[act].z === 'fast' ? 230 : 170) + Math.floor(r() * 4) * 20); };
    const free = id >= 10000; // livello a caso: niente lezione iniziale, si parte da un mondo qualsiasi
    const daily = !free && id >= 3; // dal giorno 3 ogni giorno si apre in un mondo diverso (i primi due restano com'erano)
    if (!free && !daily) {
    b.act('cimitero'); b.flat(150); b.sign('Tocca per saltare. Tieni premuto per saltare più in alto.'); b.flat(250);
    put('cimitero', 'spine'); b.sign('Troppo largo per saltarlo. Muori nel punto giusto.'); b.flat(180);
    put('cimitero', 'burrone'); b.sign('Chi viene dopo cammina su chi è caduto.'); b.flat(140);
    put('cimitero', shuffle(['spineDoppie', 'fosso', 'scala', 'bloccoSpine', 'distesa', 'muro'])[0]);
    }
    // Tre atti diversi al giorno. In ognuno si alternano abilita' e pedaggi, mai due uguali.
    const acts = daily ? [opener(id), ...shuffle(Object.keys(ACTS).filter(k => k !== opener(id))).slice(0, 3)] : shuffle(Object.keys(ACTS).filter(k => free || k !== 'cimitero')).slice(0, free ? 4 : 3);
    for (const act of acts) {
      const lib = ACTS[act].lib, names = Object.keys(lib);
      const easy = shuffle(names.filter(k => !lib[k][0])), hard = shuffle(names.filter(k => lib[k][0]));
      const first = daily && !b.x; let hint = 0; b.act(act);
      if (first) { hard.sort((p, q) => lib[p][0] - lib[q][0]); b.flat(150); b.sign('Tocca per saltare. Tieni premuto per saltare più in alto.'); b.flat(230); } else b.flat(b.x ? 230 : 380);
      const seq = r() < .5 ? [easy[0], hard[0], easy[1], hard[1], easy[2]] : [easy[0], easy[1], hard[0], easy[2], hard[1]];
      for (const k of seq) { // la lezione segue il primo pedaggio, qualunque sia il mondo
        if (first && lib[k][0] && !hint) { hint = 1; b.flat(60); b.sign('Da qui non si passa da soli. Muori nel punto giusto.'); b.flat(180); put(act, k); b.sign('Chi viene dopo cammina su chi è caduto.'); b.flat(140); } else put(act, k);
      }
    }
    b.L.len = b.x; b.flat(900); b.L.toll = toll; b.L.id = id;
    return b.L;
  }

  // Solitario: solo ostacoli superabili senza cadaveri, sempre piu' ravvicinati.
  const ROAD = 75; // la strada del Solitario, uguale per tutti: cambiarla azzera il senso della classifica
  const KM5 = 40 + 5000 * 20; // 5 km: 20 pixel al metro
  function endless(seed) {
    const r = rng(seed), b = builder(), pick = a => a[Math.floor(r() * a.length)]; let last = 'cimitero', prev = '';
    b.act('cimitero'); b.flat(150); b.sign('Qui nessuno ti aiuta. Una vita, cinque chilometri.'); b.flat(250);
    for (let i = 0; b.x < KM5 - 1900; i++) {
      const act = i ? pick(Object.keys(ACTS).filter(k => k !== last)) : 'cimitero', lib = ACTS[act].lib, z = ACTS[act].z; last = act;
      if (i) { b.act(act); b.flat(230); }
      for (let j = 0; j < 3; j++) { const k = pick(Object.keys(lib).filter(k => !lib[k][0] && k !== prev)); prev = k; lib[k][1](b); b.flat((z === 'moon' ? 240 : z === 'fast' ? 230 : 170) + Math.max(0, 90 - i * 10)); }
    }
    b.flat(KM5 - b.x); b.L.len = KM5; b.flat(900); b.L.toll = 0; b.L.id = seed; return b.L;
  }

  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const actAt = (L, x) => { let i = 0; while (i + 1 < L.acts.length && L.acts[i + 1].x <= x) i++; return i; };
  const zone = (L, x) => ACTS[L.acts[actAt(L, x)].k].z;
  const platY = (s, px) => { const t = clamp((px - s.a) / s.over); return s.y + s.dy * t * t * (3 - 2 * t); };
  // Posizione di una trappola rotonda quando chi corre e' in px.
  function round(z, px) {
    if (z.k === 'boulder') return { x: z.x + (z.x - px) * .8, y: -z.r };
    if (z.k === 'bat') return { x: z.x + (z.x - px) * .7, y: z.up };
    if (z.k === 'stal') { const t = clamp((px - z.x + 270) / 130); return { x: z.x, y: -330 + 315 * t * t }; }
    const u = Math.abs((((z.x - px) / 220 % 2) + 2) % 2 - 1); // sega: su e giu'
    return { x: z.x, y: -(z.up || 0) * (1 - u) };
  }

  const spawn = () => ({ x: 40, y: 0, vy: 0, g: true, co: 0, buf: 0, held: false, cut: true, on: -1, pl: -1, t: 0 });
  const segAt = (L, x) => { const s = L.segs; let a = 0, b = s.length - 1; while (a < b) { const m = (a + b) >> 1; if (s[m].b > x) b = m; else a = m + 1; } return s[a]; };
  const blocked = (C, i) => C.some(c => c.h === i);
  const doorOpen = (h, C) => C.some(c => c.h < 0 && Math.abs(c.x - h.plate) < 30);

  // Un fotogramma. Restituisce null oppure {c: causa, h: indice trappola}.
  function step(p, hold, L, C) {
    p.t++; p.pad = false;
    if (hold && !p.held) p.buf = 7;
    p.held = hold;
    if (p.buf > 0 && (p.g || p.co > 0)) { p.vy = JUMP; p.g = false; p.co = 0; p.buf = 0; p.cut = false; p.jumped = true; } else p.jumped = false;
    if (p.buf) p.buf--;
    if (p.co) p.co--;
    if (!hold && !p.cut && p.vy < -4) { p.vy = -4; p.cut = true; }
    const zn = zone(L, p.x), x0 = p.x;
    p.vy = Math.min(p.vy + (zn === 'moon' ? G / 2 : G), 13);
    p.x += zn === 'fast' ? FAST : SPEED;
    if (segAt(L, p.x + 9).y < p.y - 7) return { c: 'muro', h: -1 };
    const was = p.g; let ny = p.y + p.vy, top = 1e9, on = -1, pl = -1;
    if (p.vy >= 0) {
      for (const e of [p.x - 7, p.x + 7]) { const s = segAt(L, e); if (!s.s && s.y < top) top = s.y; }
      for (let i = 0; i < C.length; i++) { const c = C[i]; if (c.h >= 0 || Math.abs(c.x - p.x) > CW + 6) continue; const ct = c.y - CH; if (ct < top && p.y <= ct + STEP) { top = ct; on = i; } }
      for (let i = 0; i < L.plats.length; i++) {
        const s = L.plats[i]; if (p.x + 7 < s.a || p.x - 7 > s.b) continue; const t = platY(s, p.x);
        if (t < top && (p.pl === i || p.y <= platY(s, x0) + 8)) { top = t; on = -1; pl = i; if (p.pl === i && was) ny = Math.max(ny, t); }
      }
    }
    if (ny >= top) { ny = top; p.vy = 0; p.g = true; p.on = on; p.pl = pl;
      if (pl < 0) for (const s of L.pads) if (p.x > s.a && p.x < s.b) { p.vy = PAD; p.g = false; p.cut = true; p.pad = true; p.y = ny; return null; }
    }
    else { p.g = false; p.on = -1; p.pl = -1; if (was && p.vy >= 0) p.co = 5; }
    p.y = ny;
    const s = segAt(L, p.x);
    if (s.s && p.y >= s.y - 12 && !p.g) return { c: s.y > 0 ? 'fosso' : 'spine', h: -1 };
    for (const c of L.ceils) if (p.x + 7 > c.a && p.x - 7 < c.b && p.y - H < c.y + 12) return { c: 'soffitto', h: -1 };
    for (let i = 0; i < L.haz.length; i++) {
      const z = L.haz[i];
      if (z.x > p.x + 200 || z.x < p.x - 200) continue;
      if (z.k === 'geyser') { if (Math.abs(p.x - z.x) < 12 && !blocked(C, i)) return { c: 'geyser', h: i }; }
      else if (z.r) { const o = round(z, p.x), dx = p.x - o.x, dy = p.y - 14 - o.y, R = z.r + 8; if (dx * dx + dy * dy < R * R && !blocked(C, i)) return { c: z.k === 'saw' ? 'sega' : z.k === 'boulder' ? 'masso' : z.k, h: i }; }
      else if (z.k === 'crush') {
        if (p.x > z.x - 9 && p.x < z.x + z.w + 9) { if (!blocked(C, i)) { if (p.x >= z.x + z.w / 2) return { c: 'pressa', h: i }; } if (p.y < -16) { p.y = -16; if (p.vy < 0) p.vy = 0; } }
      } else if (p.x + 9 >= z.x && p.x - 9 < z.x && !doorOpen(z, C)) return { c: 'porta', h: -1 };
    }
    return null;
  }

  // Dove si ferma il corpo.
  function corpse(p, d, L, C) {
    if (d.h >= 0) { const z = L.haz[d.h]; return { x: Math.round(z.k === 'crush' ? z.x + z.w / 2 : z.x), y: 0, h: d.h }; }
    let x = p.x, y = p.y;
    if (d.c === 'muro' || d.c === 'porta') {
      let i = 0; while (i < BOUNCE && segAt(L, x - 1).y >= y - 10) { x--; i++; }
    }
    const s = segAt(L, x), i = L.segs.indexOf(s), l = L.segs[i - 1], n = L.segs[i + 1];
    if (l && l.y < s.y - 4) x = Math.max(x, s.a + CW);
    if (n && n.y < s.y - 4) x = Math.min(x, s.b - CW);
    // I corpi si impilano, ma con un tetto: una pila infinita renderebbe il livello impossibile.
    const base = s.s ? s.y - 8 : s.y, max = L.ceils.some(k => x > k.a - 60 && x < k.b + 60) ? 2 : 5;
    let bot = base;
    for (const c of C) if (c.h < 0 && Math.abs(c.x - x) < 30) bot = Math.min(bot, c.y - CH);
    bot = Math.max(bot, base - (max - 1) * CH);
    return { x: Math.round(x), y: Math.round(bot), h: -1 };
  }

  // Giocatore automatico per la schermata iniziale: guarda avanti e salta solo se serve.
  function bot(p, mem, L, C) {
    if (mem.hold > 0) { mem.hold--; return true; }
    if (!p.g) return false;
    const run = (h, n) => { const q = { ...p }; for (let i = 0; i < n; i++) if (step(q, i < h, L, C)) return i; return n; };
    if (run(0, 16) === 16) return false;
    let best = 0, bh = 0;
    for (const h of [3, 6, 10, 20]) { const d = run(h, 95); if (d > best) { best = d; bh = h; } }
    if (best < 95 && run(0, 5) === 5) return false;
    mem.hold = bh - 1; return true;
  }
  return { SPEED, H, CW, CH, ACTS, ROAD, endless, actAt, platY, round, level, chunkLevel, spawn, step, corpse, segAt, blocked, doorOpen, bot, rng };
})();
