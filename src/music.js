// Colonna sonora generata dal vivo. Un solo tema di quattro note, "Mor-to per te", riarrangiato in ogni mondo.
// Piu' caduti ci sono, piu' voci si aggiungono: alla fine cantano tutti in coro.
const MUSIC = (() => {
  // Tema: 8 battute, [sedicesimo, nota MIDI, durata in sedicesimi]. Mi-Do-Re-La = Mor-to per te.
  const HOOK = [
    [[0, 76, 3], [3, 72, 3], [6, 74, 2], [8, 69, 4], [12, 69, 2], [14, 71, 2]], [[0, 72, 3], [3, 69, 3], [6, 71, 2], [8, 65, 4], [12, 72, 2], [14, 74, 2]],
    [[0, 76, 3], [3, 72, 3], [6, 74, 2], [8, 79, 4], [12, 76, 2], [14, 74, 2]], [[0, 76, 3], [3, 74, 3], [6, 71, 2], [8, 68, 6]],
    [[0, 81, 3], [3, 79, 3], [6, 77, 2], [8, 72, 4], [12, 77, 2], [14, 76, 2]], [[0, 79, 3], [3, 77, 3], [6, 74, 2], [8, 71, 4], [12, 74, 2], [14, 71, 2]],
    [[0, 76, 3], [3, 72, 3], [6, 74, 2], [8, 69, 6]], [[0, 71, 3], [3, 74, 3], [6, 80, 2], [8, 83, 6]]];
  const CH = [[45, 60, 64, 69], [41, 60, 65, 69], [48, 60, 64, 67], [40, 59, 64, 68], [41, 60, 65, 69], [43, 59, 62, 67], [45, 60, 64, 69], [40, 59, 64, 68]];
  const S = s => [...s].map(c => c === '.' ? 0 : c === 'x' ? 1 : .5); // x forte, o piano
  const W = {
    cimitero: { bpm: 122, key: 0, swing: .2, lead: 'organ', k: S('x.....o.x.......'), s: S('....x.......x..o'), h: S('..x...x...x...x.'), b: S('x..x..x.x..x..o.'), bass: 'round', chord: S('..x...x...x...x.'), pad: 0 },
    fabbrica: { bpm: 128, key: -2, swing: 0, lead: 'square', k: S('x...x...x...x...'), s: S('....x.......x...'), h: S('x.ox.ox.x.ox.oxo'), b: S('x.xxx.xxx.xxx.xx'), bass: 'saw', chord: S('......x.......x.'), clang: S('...x......x..o..') },
    luna: { bpm: 104, key: 3, swing: 0, lead: 'bell', k: S('x.........x.....'), s: S('........x.......'), h: S('....o.......o...'), b: S('x.......o.......'), bass: 'round', chord: S('................'), arp: 1, pad: 1 },
    inferno: { bpm: 152, key: -5, swing: 0, lead: 'saw', k: S('x...x...x...x.x.'), s: S('....x.......x...'), h: S('x.x.x.x.x.x.x.x.'), b: S('x.xxx.xxx.xxx.xx'), bass: 'dist', chord: S('x......x........') },
    grotta: { bpm: 96, key: -4, swing: 0, lead: 'bell', k: S('x..o............'), s: S('................'), h: S('.......o......o.'), b: S('x...............'), bass: 'round', chord: S('................'), drip: 1, pad: 1 },
    circo: { bpm: 142, key: 2, swing: .12, lead: 'glock', k: S('x.......x.......'), s: S('....o..o....o.oo'), h: S('..o...o...o...o.'), b: S('x.......x.......'), bass: 'tuba', chord: S('....x.......x...') }
  };
  const hz = m => 440 * 2 ** ((m - 69) / 12);

  function create(ctx, dest, fxDest = dest) {
    const G = v => { const g = ctx.createGain(); g.gain.value = v; return g; };
    const bus = G(.68), lp = ctx.createBiquadFilter(), vol = G(1), wet = G(.32), send = G(1), echo = ctx.createDelay(1), fb = G(.34), rev = ctx.createConvolver();
    lp.type = 'lowpass'; lp.frequency.value = 18000; bus.connect(lp).connect(vol).connect(dest);
    const n = Math.floor(ctx.sampleRate * 1.7), ir = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; }
    rev.buffer = ir; send.connect(rev).connect(wet).connect(bus); echo.delayTime.value = .3; send.connect(echo); echo.connect(fb).connect(echo); fb.connect(wet);
    const nz = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), nd = nz.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const curve = new Float32Array(257).map((_, i) => Math.tanh((i / 128 - 1) * 4));
    // Le note finite vanno scollegate, altrimenti il carico cresce col tempo.
    const trash = [], sweep = now => { while (trash.length && trash[0][0] < now) trash.shift()[1].disconnect(); }, keep = (t, g) => { trash.push([t, g]); return g; };
    const amp = (t, d, v, a = .005, wetness = 0) => { const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, t + Math.max(a, d * .55)); g.gain.exponentialRampToValueAtTime(.0001, t + d); g.connect(bus); if (wetness) { const s = G(wetness); g.connect(s).connect(send); keep(t + d + .3, s); } return keep(t + d + .3, g); };
    const decay = (t, d, v, wetness = 0) => { const g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); g.connect(bus); if (wetness) { const s = G(wetness); g.connect(s).connect(send); keep(t + d + .3, s); } return keep(t + d + .3, g); };
    const osc = (type, f, t, d, to, det = 0) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = det; o.connect(to); o.start(t); o.stop(t + d + .03); return o; };
    const noise = (t, d, v, type, f, q = 1, w = 0) => { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(); s.buffer = nz; b.type = type; b.frequency.value = f; b.Q.value = q; s.connect(b).connect(decay(t, d, v, w)); s.start(t, Math.random() * .5, d + .03); };
    const filt = (type, f, q, to) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; };

    const kick = (t, v) => { const g = decay(t, .26, .75 * v); const o = osc('sine', 150, t, .26, g); o.frequency.exponentialRampToValueAtTime(46, t + .09); noise(t, .02, .12 * v, 'highpass', 3000); };
    const snare = (t, v) => { noise(t, .16, .34 * v, 'bandpass', 2100, .7, .25); const o = osc('triangle', 220, t, .1, decay(t, .1, .22 * v)); o.frequency.exponentialRampToValueAtTime(140, t + .08); };
    const hat = (t, v) => noise(t, .045, .11 * v, 'highpass', 8200);
    const clang = (t, v) => { for (const f of [587, 831, 1245]) osc('square', f, t, .2, decay(t, .2, .022 * v, .5)); };
    const BASS = {
      round(t, m, d) { const g = amp(t, d, .3); osc('triangle', hz(m), t, d, g); osc('sawtooth', hz(m), t, d, filt('lowpass', 650, 2, g)); },
      saw(t, m, d) { const f = filt('lowpass', 900, 5, amp(t, d, .17)); f.frequency.setValueAtTime(1300, t); f.frequency.exponentialRampToValueAtTime(260, t + d); osc('sawtooth', hz(m), t, d, f); osc('square', hz(m - 12), t, d, f); },
      dist(t, m, d) { const w = ctx.createWaveShaper(); w.curve = curve; w.connect(filt('lowpass', 1500, 1, amp(t, d, .13))); osc('sawtooth', hz(m), t, d, w); osc('sawtooth', hz(m - 12), t, d, w, 9); },
      tuba(t, m, d) { const f = filt('lowpass', 520, 2, amp(t, d, .36, .02)); osc('sawtooth', hz(m), t, d, f); osc('sine', hz(m), t, d, f); }
    };
    const LEAD = {
      organ(t, m, d, v) { const g = amp(t, d, .062 * v, .008, .45); [[0, 'sine', 1], [12, 'sine', 1], [19, 'sine', 1], [0, 'square', 0]].forEach(([k, ty, a]) => { osc(ty, hz(m + k), t, d, a ? g : filt('lowpass', 1600, 1, g), k ? 4 : 0); }); },
      square(t, m, d, v) { const f = filt('lowpass', 2600, 3, amp(t, d, .062 * v, .004, .35)); osc('square', hz(m), t, d, f); osc('square', hz(m), t, d, f, 11); },
      saw(t, m, d, v) { const f = filt('lowpass', 3400, 2, amp(t, d, .052 * v, .004, .35)); for (const c of [-12, 0, 12]) osc('sawtooth', hz(m), t, d, f, c); osc('square', hz(m - 12), t, d, f); },
      bell(t, m, d, v) { const l = Math.max(.9, d * 1.6), g = decay(t, l, .17 * v, .9), o = osc('sine', hz(m), t, l, g), k = G(hz(m) * 1.6), q = osc('sine', hz(m) * 3.01, t, l, k); k.gain.setValueAtTime(hz(m) * 1.6, t); k.gain.exponentialRampToValueAtTime(1, t + .35); k.connect(o.frequency); },
      glock(t, m, d, v) { osc('sine', hz(m + 12), t, .5, decay(t, .5, .12 * v, .5)); osc('sine', hz(m + 12) * 2.76, t, .18, decay(t, .18, .05 * v)); const f = filt('lowpass', 2400, 1, amp(t, d, .045 * v, .01, .2)); osc('square', hz(m), t, d, f, 6); }
    };
    // Coro: due seghe con vibrato attraverso le risonanze di una "o"
    function choir(t, m, d, v) {
      const out = amp(t, d, .3 * v, Math.min(.09, d * .3), .8); const lfo = ctx.createOscillator(), dep = G(9); lfo.frequency.value = 5.2; lfo.connect(dep); lfo.start(t); lfo.stop(t + d + .05);
      const src = G(.5); for (const c of [-8, 8]) { const o = osc('sawtooth', hz(m), t, d, src, c); dep.connect(o.detune); }
      for (const [f, q, a] of [[480, 7, 1], [850, 8, .8], [2600, 9, .2]]) { const g = G(a); g.connect(out); src.connect(filt('bandpass', f, q, g)); }
    }
    const stab = (t, c, k, d, v) => { const f = filt('lowpass', 1900, 1, amp(t, d, .034 * v, .005, .3)); for (const m of c.slice(1)) osc('sawtooth', hz(m + k), t, d, f, 5); };

    // Suoni del salto: note dell'accordo che sta suonando, quindi sempre intonate. Un timbro per mondo.
    const PATH = [0, 2, 1, 3, 2, 4, 3, 5]; let jumps = 0;
    const fxAmp = (t, d, v, w = .3) => { const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + d); g.connect(fxDest); const s = G(w); g.connect(s).connect(send); keep(t + d + .3, s); return keep(t + d + .3, g); };
    const glide = (o, a, b, t, d) => { o.frequency.cancelScheduledValues(t); o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + d); return o; };
    const JUMP = {
      cimitero(t, f) { osc('sine', f, t, .32, fxAmp(t, .32, .26)); osc('sine', f * 4, t, .07, fxAmp(t, .07, .09, 0)); glide(osc('triangle', f, t, .1, fxAmp(t, .1, .06, 0)), f * .5, f, t, .05); }, // marimba
      fabbrica(t, f) { osc('triangle', f, t, .26, fxAmp(t, .26, .22)); osc('sine', f * 2.76, t, .16, fxAmp(t, .16, .07)); osc('sine', f * 5.4, t, .05, fxAmp(t, .05, .04, 0)); }, // tubo metallico
      luna(t, f) { osc('sine', f, t, .9, fxAmp(t, .9, .19, .9)); osc('sine', f * 2, t, .6, fxAmp(t, .6, .08, .9)); osc('sine', f * 3.01, t, .25, fxAmp(t, .25, .04, .9)); }, // vetro
      inferno(t, f) { glide(osc('triangle', f, t, .22, fxAmp(t, .22, .24)), f * .5, f, t, .045); osc('sine', f / 2, t, .2, fxAmp(t, .2, .2, .1)); }, // schiocco caldo
      grotta(t, f) { glide(osc('sine', f, t, .3, fxAmp(t, .3, .27, 1)), f * .62, f * 1.02, t, .07); glide(osc('sine', f, t + .09, .18, fxAmp(t + .09, .18, .1, 1)), f * 1.5, f * 2, t + .09, .05); }, // goccia
      circo(t, f) { const o = osc('triangle', f, t, .34, fxAmp(t, .34, .22)); for (let i = 0; i < 7; i++) o.frequency.linearRampToValueAtTime(f * (1 + (i % 2 ? -.09 : .11) * (1 - i / 7)), t + .03 + i * .04); osc('sine', f * 2, t, .1, fxAmp(t, .1, .08, 0)); } // molla
    };
    let step = 0, at = 0, w = W.cimitero, next = null, level = 1, fin = 0, speed = 1, timer = 0, on = false;
    function play(t) {
      const i = step % 16; if (!(i % 4) && next) { w = next; next = null; echo.delayTime.setValueAtTime(60 / w.bpm * .75, t); }
      const bar = Math.floor(step / 16) % 8, sx = 60 / w.bpm / 4 / speed, c = CH[bar], k = w.key, full = level >= 3 || fin > 0; if (i % 2) t += sx * w.swing;
      if (w.k[i]) kick(t, w.k[i]); if (w.s[i]) snare(t, w.s[i]); if (level >= 1 && w.h[i]) hat(t, w.h[i]); if (w.clang && w.clang[i]) clang(t, w.clang[i]);
      if (bar === 7 && i >= 12 && w.bpm > 110) snare(t, .3 + (i - 12) * .15);
      if (w.b[i]) { const alt = w.bass === 'tuba' && i === 8 ? 7 : w.bass === 'round' && i === 6 ? 12 : 0; BASS[w.bass](t, c[0] + k + alt - (c[0] + k > 46 ? 12 : 0), sx * (w.bpm < 110 ? 6 : 1.8)); }
      if (level >= 1 && w.chord[i]) stab(t, c, k, sx * 1.7, 1);
      if (w.arp && i % 2 === 0) LEAD.bell(t, c[1 + (i / 2) % 3] + 12 + k, sx, .22);
      if (w.drip && (i === 5 || i === 11) && bar % 2) { const o = osc('sine', 1500 + bar * 90, t, .12, decay(t, .12, .06, 1)); o.frequency.exponentialRampToValueAtTime(2600, t + .06); }
      for (const [s, m, d] of HOOK[bar]) if (s === i) {
        const len = d * sx * .92; LEAD[w.lead](t, m + k, len, 1);
        if (level >= 2 || fin) LEAD[w.lead](t, c.slice(1).filter(x => x < m - 2).pop() + k, len, .5); // seconda voce
        if (fin) choir(t, m + k - 12, len * 1.05, .7);
      }
      if (i === 0 && (w.pad || full)) c.slice(1).forEach(m => choir(t, m + k - (w.pad ? 0 : 0), sx * 16, full ? .3 : .17));
      if (fin) fin--; step++; at += sx;
    }
    const api = {
      W, get playing() { return on; }, get step() { return step; },
      schedule(until) { sweep(until - 3); while (at < until) play(at); },
      start() { if (on) return; on = true; at = Math.max(at, ctx.currentTime + .06); timer = setInterval(() => { if (ctx.state !== 'running') return; if (at < ctx.currentTime - .2) at = ctx.currentTime + .05; api.schedule(ctx.currentTime + .14); }, 30); },
      stop() { on = false; clearInterval(timer); },
      world(k) { if (W[k] !== w) next = W[k]; else next = null; }, set level(v) { level = v; }, set rate(v) { speed = v; },
      finale(bars = 4) { fin = bars * 16; step = 0; },
      // morte: la musica sprofonda sott'acqua e poi riemerge
      sink(t = ctx.currentTime) { const f = lp.frequency; f.cancelScheduledValues(t); f.setValueAtTime(18000, t); f.exponentialRampToValueAtTime(320, t + .12); },
      rise(t = ctx.currentTime) { const f = lp.frequency; f.cancelScheduledValues(t); f.setValueAtTime(320, t); f.exponentialRampToValueAtTime(18000, t + .5); },
      volume(v, t = ctx.currentTime) { vol.gain.setTargetAtTime(v, t, .05); },
      jump(k) { const t = ctx.currentTime, i = PATH[jumps++ % 8]; JUMP[k](t, api.chord(i) * (k === 'luna' ? 2 : 1)); },
      // salto tenuto fino in cima: una scintilla un'ottava sopra
      apex() { const t = ctx.currentTime, f = api.chord(PATH[(jumps + 7) % 8]) * 2; osc('sine', f, t, .28, fxAmp(t, .28, .07, .8)); osc('sine', f * 1.5, t + .05, .25, fxAmp(t + .05, .25, .045, .8)); },
      land(v) { const t = ctx.currentTime; glide(osc('sine', 120, t, .09, fxAmp(t, .09, Math.min(.2, .05 + v * .012), 0)), 150, 70, t, .07); },
      tap() { const t = ctx.currentTime; osc('sine', api.chord(3), t, .09, fxAmp(t, .09, .1, .1)); },
      back() { const t = ctx.currentTime; osc('sine', api.chord(4), t, .12, fxAmp(t, .12, .13, .3)); osc('sine', api.chord(2), t + .07, .2, fxAmp(t + .07, .2, .13, .3)); },
      chord(i) { const c = CH[Math.floor(step / 16) % 8], a = c.slice(1); return hz(a[i % 3] + 12 * Math.min(2, Math.floor(i / 3)) + w.key); }
    };
    return api;
  }
  return { create, worlds: Object.keys(W) };
})();
