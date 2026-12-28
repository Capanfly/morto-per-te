{
// iOS prima della 16 non ha roundRect: senza questo il disegno si ferma al primo fotogramma.
const CP = CanvasRenderingContext2D.prototype;
if (!CP.roundRect) CP.roundRect = function (x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };
const $ = i => document.getElementById(i), cv = $('cv'), view = cv.getContext('2d'); let g = view;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tick0 = () => calm ? 20 : performance.now() * .06; // tempo delle decorazioni animate
const store = { get(k) { try { return JSON.parse(localStorage.getItem('mpt.' + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem('mpt.' + k, JSON.stringify(v)); } catch {} } };

// ---------- Testi ----------
const NAMES = 'Ugo Pina Gino Carla Osvaldo Mirella Dino Ines Furio Gilda Nando Elvira Ciro Agata Piero Tina Walter Loredana Tullio Concetta Renzo Ornella Egidio Wanda Berto Fulvia Amedeo Nives Lello Assunta'.split(' ');
const EPI = {
  muro: ['Credeva che il muro si sarebbe spostato.', 'Ha incontrato una parete. Non è scattata la scintilla.', 'Finalmente qualcosa di solido nella sua vita.'],
  porta: ['Bussare era troppo difficile.', 'La porta era chiusa. Adesso lo è un po’ meno.', 'Tirare, non spingere.'],
  fosso: ['Ha guardato giù. Poi ci è andato.', 'Voleva toccare il fondo. Fatto.', 'Riposa in pace, e fa da gradino.'],
  spine: ['Agopuntura gratuita, un po’ intensa.', 'Un dettaglio appuntito gli è sfuggito.', 'Ha preso la vita di punta.'],
  soffitto: ['Puntava in alto. Troppo.', 'Troppo entusiasmo nel salto.', 'Il soffitto ha avuto l’ultima parola.'],
  sega: ['Ha dato un taglio netto a tutto.', 'La lama è ferma. Anche tutto il resto.', 'Bloccare gli ingranaggi era il suo sogno.'],
  pressa: ['Non reggeva la pressione. Adesso sì.', 'Ora tiene su tutta la baracca.', 'Un ruolo portante, finalmente.'],
  masso: ['Voleva fermare la valanga. In un certo senso, sì.', 'Vita spericolata, fine arrotondata.', 'Pensava rimbalzasse.'],
  stal: ['La grotta ha detto la sua.', 'Una goccia alla volta, poi tutto insieme.', 'Mai fidarsi di ciò che pende.'],
  bat: ['Ha disturbato chi dormiva.', 'Un saluto dal piano di sopra.', 'Non era un piccione.'],
  geyser: ['Vacanza alle terme, sola andata.', 'Ha tappato il buco. Con stile.', 'Finalmente un bagno caldo.']
};
const CAUSES = Object.keys(EPI);
const pick = a => a[Math.floor(Math.random() * a.length)];
const pl = n => n === 1 ? '1 morto' : n + ' morti';

// ---------- Colori ----------
const SKIN = ['#ffffff', '#ffe03d', '#5fe0d0', '#ff9ecb', '#a7e34b', '#8fc7ff', '#ffb04a', '#d3b5ff'];
const skin = n => { let h = 7; for (const c of n) h = (h * 31 + c.codePointAt(0)) >>> 0; return SKIN[h % SKIN.length]; };

// ---------- Suono ----------
let ac = null, fx = null, mus = null, snd = store.get('snd') ?? (store.get('mute') ? 2 : 0); // 0 tutto, 1 solo effetti, 2 muto
function audio() {
  if (!ac) try {
    ac = new (window.AudioContext || window.webkitAudioContext)(); const c = ac.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 5; c.connect(ac.destination);
    fx = ac.createGain(); fx.connect(c); mus = MUSIC.create(ac, c, fx); mus.volume(snd ? 0 : 1); mus.world(L.acts[ENG.actAt(L, p.x)].k); tune(); mus.start();
  } catch {}
  if (ac && ac.state !== 'running' && !document.hidden) ac.resume().catch(() => {});
}
const sfx = (k, a) => { if (mus && ac.state === 'running' && snd < 2) mus[k](a); };
// Ogni caduto aggiunge una voce; in solitario conta la strada fatta.
const tune = () => { if (mus) mus.rate = rate(); if (mus) mus.level = lone ? 1 + (metres() > 150) + (metres() > 400) : mode === 'home' ? 2 : C.length < 3 ? 1 : C.length < 7 ? 2 : 3; };
function tone(f, d = .1, type = 'square', v = .06, to = f, at = 0) {
  if (!ac || snd === 2) return; const t = ac.currentTime + at, o = ac.createOscillator(), a = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d);
  a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a).connect(fx); o.start(t); o.stop(t + d + .02);
}

// ---------- Progressi e guardaroba ----------
const me = Object.assign({ xp: 0, dead: 0, modi: [], day: 0, streak: 0, q: [], s: 0, h: 0, t: 0, f: 0, b: 0, seen: 0 }, store.get('me'));
const saveMe = () => store.set('me', me);
function level() { let l = 0, x = me.xp; while (l < PASS.length && x >= cost(l)) x -= cost(l++); return { l, x, need: l < PASS.length ? cost(l) : 0 }; }
const owns = (k, i) => !i || (me.x || []).includes(k + i) || (SETS[k][i].q ? me.q.includes(SETS[k][i].q) : PASS.findIndex(a => a[0] === k && a[1] === i) < level().l);
let news = [], gained = 0;
function fresh(k, i) { news.push({ k, i }); (me.nu = me.nu || []).push(k + i); }
function earn(n) { const a = level().l; me.xp += n; gained += n; for (let i = a; i < level().l; i++) if ((me.x || []).includes(PASS[i].join(''))) { me.xp += 40; gained += 40; } else fresh(PASS[i][0], PASS[i][1]); } // gia' trovato in una bara: 40 anime al suo posto
function quest(q, ok = true) { if (!ok || me.q.includes(q)) return; me.q.push(q); for (const k in SETS) { const i = SETS[k].findIndex(a => a.q === q); if (i > 0) fresh(k, i); } }
// Missioni: tre al giorno, uguali per tutti. La prima e' sempre il livello di oggi.
const MIS = { oggi: ['Finisci il livello di oggi', 1], caso: ['Finisci un livello a caso', 1], corsa: ['Fai 400 metri in una corsa del Solitario', 400], metri: ['Corri 1500 metri in tutto nel Solitario', 1500], grazie: ['Fatti aiutare da 15 caduti', 15], morti: ['Muori 12 volte', 12], modi: ['Muori in 3 modi diversi', 3], salti: ['Fai 150 salti', 150] }, PRIZE = 30;
function missions() {
  const d = today(); if (!me.m || me.m.d !== d) me.m = { d, v: {}, w: [] };
  const o = Object.keys(MIS).slice(1), a = d % o.length; return ['oggi', o[a], o[(a + 1 + d % (o.length - 1)) % o.length]];
}
let done = [];
function bump(id, n = 1, top) {
  if (!missions().includes(id)) return; const v = me.m.v, a = v[id] || 0, max = MIS[id][1]; if (a >= max) return;
  v[id] = Math.min(max, top ? Math.max(a, n) : a + n); if (v[id] < max) return;
  earn(PRIZE); done.push(MIS[id][0]); saveMe(); if (mode === 'play') { pops.push({ x: p.x, y: p.y - 74, s: 'Missione compiuta! +' + PRIZE, t: 100 }); [0, 4, 7].forEach((x, i) => tone(523 * 2 ** (x / 12), .16, 'triangle', .1, undefined, i * .08)); }
}
function died(c) { bump('morti'); missions(); if (!me.m.w.includes(c)) { me.m.w.push(c); bump('modi'); } }
const flushNews = () => { // testo per la schermata, e i premi in coda per la presentazione
  const t = [done.length ? (done.length > 1 ? 'Missioni compiute!' : 'Missione compiuta: ' + done[0] + '.') : '', news.length ? 'Sbloccato: ' + news.map(a => SETS[a.k][a.i].n).join(', ') + '!' : ''].filter(Boolean).join(' ');
  gifts.push(...news); giftAt = performance.now() + 650; news = []; done = []; return t;
};
let gifts = [], giftAt = 0;
function xpBar(el) { // la barra parte da dov'era prima della partita e si riempie
  const lv = level(), b = document.createElement('b'), s = document.createElement('span'), tr = document.createElement('div'), f = document.createElement('div');
  b.textContent = 'Pass, livello ' + lv.l; s.textContent = '+' + gained + (gained === 1 ? ' anima' : ' anime'); tr.className = 'track'; tr.append(f); el.replaceChildren(b, s, tr);
  const w = x => (lv.need ? Math.max(0, x) / lv.need * 100 : 100) + '%'; f.style.width = w(lv.x - gained); void f.offsetWidth; f.style.width = w(lv.x);
}
const unk = k => k && { s: k[0], h: k[1], f: k[2] || 0, b: k[3] || 0 };
let look = { s: 0, h: 0, f: 0, b: 0 }, words = '';
function dress(n) { // il proprietario del telefono usa il suo guardaroba, gli ospiti pescano tra gli oggetti sbloccati
  const mine = !group || n === store.get('nome'); words = group && mine ? store.get('parole') || '' : '';
  const own = k => SETS[k].map((_, i) => i).filter(i => owns(k, i)), r = a => a[Math.floor(Math.random() * a.length)];
  look = mine ? worn() : { s: r(own('s')), h: r(own('h')), f: r(own('f')), b: r(own('b')) };
}
const worn = () => { const o = {}; for (const k of 'shfb') o[k] = owns(k, me[k]) ? me[k] : 0; return o; };
const anyLook = () => { const o = {}; for (const k of 'shfb') o[k] = Math.floor(Math.random() * SETS[k].length); return o; };

// ---------- Stato ----------
const DAY0 = Date.UTC(2026, 11, 26);
const today = () => { const d = new Date(); return Math.max(1, Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - DAY0) / 864e5) + 1); };
const title = id => id < 10000 ? 'giorno ' + id : 'livello ' + id;
let night = null; const lc = document.createElement('canvas'), lg = lc.getContext('2d');
let W = 0, HH = 0, sc = 1, dpr = 1;
let co = null; // stanza di Legati
let mode = 'home', group = false, L, C = [], p, q = null, name = '', who = [], hold = false, acc = 0, last = 0, wait = 0, combo = 0, used = new Set(), parade = 0, best = 0, bmem = { hold: 0 };
let cam = { x: 0, y: 0 }, shake = 0, parts = [], pops = [], squash = 0, body = null, clock = 0;

const save = () => { if (!group && !lone && L.id < 10000 && mode !== 'home') store.set('run2', { id: L.id, C, who }); };
function load(id, corpses = [], names = []) { L = ENG.level(id); deco = scenery(L); acts = -1; C = corpses; who = names; best = 0; }
function hidePanels() { for (const e of document.querySelectorAll('.panel')) e.hidden = true; $('dead').hidden = true; }
function show(id) { hidePanels(); $(id).hidden = false; const b = $(id).querySelector('button.go'); if (b) b.focus({ preventScroll: true }); }

function hud() {
  if (lone) { $('n').textContent = '0 m'; const i = document.createElement('i'); i.style.left = best1 / 50 + '%'; $('marks').replaceChildren(...(best1 ? [i] : [])); return; }
  $('n').textContent = pl(C.length);
  $('marks').replaceChildren(...C.map(c => { const i = document.createElement('i'); i.style.left = Math.min(100, c.x / L.len * 100) + '%'; return i; }));
}
function life(n) {
  dress(n); gained = 0;
  name = n; p = ENG.spawn(); q = { ...p }; mode = 'play'; hold = tap = false; combo = 0; used = new Set(); body = null; acc = 0;
  if (document.activeElement) document.activeElement.blur(); cam.x = p.x; hidePanels(); if (mus) { mus.rise(); mus.volume(snd ? 0 : 1); } tune(); $('home').hidden = true; $('hud').hidden = false; hud(); save();
}
const freshName = () => { const f = NAMES.filter(n => !who.includes(n)); return pick(f.length ? f : NAMES); };
const metres = () => Math.min(5000, Math.max(0, Math.floor((p.x - 40) / 20)));
// Solitario: si accelera piano piano, fino al 35% in piu' ai 5 km. Scorre piu' in fretta tutto il gioco, quindi salti e distanze restano identici.
const rate = () => lone && mode === 'play' ? 1 + .35 * metres() / 5000 : 1;
let km = 0, big = null; // big: scritta grande al centro (mondo o chilometro)
function alone() { group = false; lone = true; L = ENG.endless(ENG.ROAD); deco = scenery(L); acts = -1; C = []; who = []; best1 = store.get('solo2') || 0; km = 0; life(store.get('chi') || pick(NAMES)); }
function solo(id) { group = false; lone = false; const r = store.get('run2'); const ok = r && r.id === id && Array.isArray(r.C) && Array.isArray(r.who) && r.C.length === r.who.length; load(id, ok ? r.C : [], ok ? r.who : []); life(freshName()); }
function home() {
  if (co) coLeave(); if (im) { im = null; if (mus) { mus.level = 2; mus.world(L.acts[0].k); } }
  mode = 'home'; group = lone = false; hidePanels(); $('home').hidden = false; $('hud').hidden = true; if (mus) { mus.rise(); mus.volume(snd ? 0 : 1); }
  load(today()); p = ENG.spawn(); q = { ...p }; name = 'Ugo'; look = anyLook(); badge(); bmem = { hold: 0 }; body = null; cam.x = p.x; demo = 0; hAct = 0;
  record();
}
function record() {
  const b = store.get('best2.' + today()); $('rec').textContent = 'Giorno ' + today() + (b ? '. Il tuo record: ' + pl(b) + ', minimo ' + L.toll : '. Minimo possibile: ' + pl(L.toll)) + (store.get('solo2') ? '. Solitario: ' + store.get('solo2') + ' m' : '') + (store.get('chi') ? '. Giochi come ' + store.get('chi') : '');
}
let apex = false, lone = false, best1 = 0, tour = false, deco = [], acts = -1, actT = 0, hAct = 0;
let demo = 0, tap = false; // tap: un tocco piu' breve di un fotogramma conta lo stesso

function burst(x, y, col, n, s = 5) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = Math.random() * s; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, r: 2 + Math.random() * 4, col, t: 34 + Math.random() * 20 }); } }
function thank(i) {
  if (used.has(i) || !C[i]) return; used.add(i); const c = C[i]; if (mode === 'home') return;
  c.s = (c.s || 0) + 1; earn(1); bump('grazie'); tone(mus ? mus.chord(combo++) : 440, .2, 'triangle', .16); pops.push({ x: c.x, y: c.y - 46, s: c.w ? '«' + c.w + '»' : 'Grazie, ' + who[i] + '!', t: c.w ? 110 : 60 }); burst(c.x, c.y - 16, skin(who[i]), 5, 3);
}

function die(d) {
  const c = ENG.corpse(p, d, L, C); c.c = d.c; c.s = 0; c.k = [look.s, look.h, look.f || 0, look.b || 0]; if (words) c.w = words;
  body = { x: p.x, y: p.y, tx: c.x, ty: c.y, t: 0, c, n: name };
  burst(p.x, p.y - 14, skin(name), 22, 7); shake = calm ? 0 : 12; if (navigator.vibrate) try { navigator.vibrate(40); } catch {}
  tone(300, .28, 'sawtooth', .1, 50); tone(90, .2, 'square', .1, 35, .05);
  if (lone) { me.dead++; died(d.c); if (!me.modi.includes(d.c)) me.modi.push(d.c); quest('cento', me.dead >= 100); quest('modi', me.modi.length >= 7); return lost(pick(EPI[d.c])); }
  C.push(c); who.push(name); best = Math.max(best, p.x);
  if (mode !== 'home' && mus) mus.sink();
  if (mode === 'home') { tour = C.length > 9; mode = 'homeDead'; wait = 40; return; }
  me.dead++; died(d.c); if (!me.modi.includes(d.c)) me.modi.push(d.c); earn(Math.floor(p.x / L.len * 10)); playedToday();
  quest('cento', me.dead >= 100); quest('modi', me.modi.length >= 7); quest('gruppo', group && who.some(n => n !== name)); saveMe();
  $('dC').hidden = $('dR').hidden = true; mode = 'dead'; wait = group ? 75 : 26; hud(); save(); if (group) store.set('grp2', encode());
  $('dT').textContent = name + ', ' + Math.min(99, Math.floor(p.x / L.len * 100)) + '%'; $('dP').textContent = pick(EPI[d.c]); const nw = flushNews(); $('dS').textContent = nw || (group ? '' : 'Tocca per mandare il prossimo'); $('dS').className = nw ? 'new' : ''; xpBar($('dX')); $('dead').hidden = false;
}
function lost(why) { // fine di una corsa in solitario
  const m = metres(), rec = m > best1; playedToday(); earn(Math.floor(m / 40)); bump('corsa', m, true); bump('metri', m); saveMe(); mode = 'dead'; wait = 30; $('dR').hidden = true;
  const wk = store.get('week2'); if (m > 0 && (!wk || wk.w !== ONLINE.week() || m > wk.m)) store.set('week2', { w: ONLINE.week(), m });
  if (rec) { store.set('solo2', m); if (best1) [0, 4, 7, 12].forEach((s, i) => tone(392 * 2 ** (s / 12), .2, 'triangle', .12, undefined, .2 + i * .09)); }
  $('n').textContent = m + ' m'; $('fill').style.width = m / 50 + '%'; $('dT').textContent = m === 5000 ? '5 km! Arrivo!' : m + ' metri'; $('dP').textContent = why; const nw = flushNews();
  $('dS').textContent = nw || (rec && best1 ? 'Nuovo record! Prima era ' + best1 + ' m' : 'Record: ' + Math.max(m, best1) + ' m. Tocca per riprovare'); $('dS').className = nw || (rec && best1) ? 'new' : '';
  $('dC').hidden = m < 30; xpBar($('dX')); $('dead').hidden = false;
  if (ONLINE.on && store.get('chi') && m > 0) { const me0 = p; enroll().then(async ok => { if (!ok) return; await ONLINE.sync(); const w = store.get('week2'); const r = await ONLINE.rank(w.w, w.m); if (mode === 'dead' && lone && p === me0) { $('dR').textContent = 'Questa settimana sei in posizione ' + r; $('dR').hidden = false; } }).catch(() => {}); }
}
// Il nome si prenota online la prima volta che c'e' rete; se e' occupato se ne sceglie un altro dalla classifica.
let taken = false;
// Nomi buffi: un titolo e una sciocchezza, in tutto al massimo 14 caratteri.
const TITLE = ['Nonno', 'Nonna', 'Zio', 'Zia', 'Don', 'Mago', 'Conte', 'Mister', 'Capitan', 'Dottor', 'Re', 'Lord', 'Super', 'Baby', 'Cugino', 'Agente'];
const SILLY = ['Pancetta', 'Polpetta', 'Ciabatta', 'Mutanda', 'Mutandone', 'Sgabello', 'Cotoletta', 'Gnocco', 'Rutto', 'Pisolino', 'Lasagna', 'Zucchina', 'Calzino', 'Caciotta', 'Frittella', 'Ravanello', 'Bidet', 'Tombino', 'Puzzone', 'Puzzetta', 'Broccolo', 'Cerotto', 'Salamella', 'Bernoccolo', 'Supplì', 'Fagiolo', 'Cetriolo', 'Scamorza', 'Peperone', 'Ascella', 'Ditone', 'Alluce', 'Forfora', 'Caccola', 'Starnuto', 'Singhiozzo', 'Patata', 'Cipolla', 'Provola', 'Stendino', 'Ciambella', 'Prosciutto', 'Tonno', 'Sugo', 'Pigiama', 'Canotta', 'Piccione', 'Cozza', 'Mortadella', 'Panino'];
function funny(num) { for (;;) { const n = pick(TITLE) + ' ' + pick(SILLY) + (num ? ' ' + (2 + Math.floor(Math.random() * 98)) : ''); if (n.length < 15) return n; } }
function invent(num) { store.set('chi', funny(num)); store.set('inv', 1); } // chi salta il nome ne riceve uno
let enrolling = null;
const enroll = () => enrolling = enrolling || (async () => {
  for (let i = 0; i < 6; i++) {
    const n = store.get('chi'); if (!n) return false; if (store.get('claimed') === n) return true;
    if (await ONLINE.claim(n)) { taken = false; return true; }
    if (!store.get('inv')) { taken = true; return false; } invent(i > 0); // un nome inventato gia' preso si cambia da solo
  }
  return false;
})().finally(() => enrolling = null);
// Nome prenotato e risultati in sospeso spediti appena si apre il gioco, senza aspettare una partita.
function checkIn() { if (ONLINE.on && store.get('chi')) enroll().then(ok => { if (mode === 'home') { if (!ok && taken) return askName(home, '«' + store.get('chi') + '» è già preso. Scegline un altro per entrare in classifica.'); record(); } if (ok) return ONLINE.sync().then(payday); }).catch(() => {}); }
function win() {
  if (lone) { if (mus) mus.finale(8); quest('km5'); burst(p.x, p.y - 20, '#ffe03d', 60, 11); return lost('Cinque chilometri con una vita sola. E sei ancora in piedi.'); }
  if (mode === 'home') { tour = true; mode = 'homeDead'; wait = 1; return; }
  mode = 'parade'; parade = 0; if (mus) mus.finale(); burst(p.x, p.y - 20, '#ffe03d', 40, 9);
}
function playedToday() { const t = today(); if (me.day === t) return; me.streak = me.day === t - 1 ? me.streak + 1 : 1; me.day = t; earn(20); quest('tre', me.streak >= 3); }
function results() {
  playedToday(); earn(30 + (!group && C.length <= L.toll ? 50 : 0)); quest('min', !group && C.length <= L.toll); if (!group) bump(L.id === today() ? 'oggi' : L.id >= 10000 ? 'caso' : ''); saveMe();
  $('wN').textContent = flushNews(); xpBar($('wX'));
  mode = 'win'; const n = C.length, id = L.id, tag = 'best2.' + id, old = store.get(tag), rec = !group && (!old || n < old);
  if (rec) store.set(tag, n); if (!group && L.id < 10000) store.set('run2', null);
  $('wT').textContent = group ? name + ' ce l’ha fatta' : n <= L.toll ? 'Strage minima!' : 'Missione compiuta'; $('big').textContent = n;
  $('wS').textContent = (n === 1 ? 'morto' : 'morti') + '. Minimo possibile: ' + L.toll;
  $('wP').textContent = group ? 'Chi è servito di più, passo dopo passo:' : rec && old ? 'Nuovo record: prima erano ' + old + '.' : !rec ? 'Il tuo record resta ' + old + '.' : 'I più calpestati della spedizione:';
  $('wL').replaceChildren(...rank().slice(0, group ? 20 : 3).map(r => { const l = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span'); b.textContent = r.n; s.textContent = r.s ? (r.s === 1 ? 'utile 1 volta' : 'utile ' + r.s + ' volte') : 'sacrificio inutile'; l.append(b, s); return l; }));
  $('wRe').hidden = group; $('wR').textContent = ''; show('pWin');
  if (!group && id === today()) {
    const d = 'd' + id, o = store.get('day'); if (!o || o.d !== d || n < o.m) store.set('day', { d, m: n }); const m = store.get('day').m;
    if (ONLINE.on && store.get('chi')) enroll().then(async ok => { if (!ok) return; await ONLINE.sync(); const r = await ONLINE.rank(d, m); if (mode === 'win') $('wR').textContent = 'Oggi sei in posizione ' + r; }).catch(() => {});
  }
}
function rank() { const m = new Map(); C.forEach((c, i) => m.set(who[i], (m.get(who[i]) || 0) + (c.s || 0))); return [...m].map(([n, s]) => ({ n, s })).sort((a, b) => b.s - a.s); }
function shareText() {
  const n = C.length, map = Array(10).fill('⬜'); C.forEach(c => map[Math.min(9, Math.max(0, Math.floor(c.x / L.len * 10)))] = '💀');
  const r = rank(), top = r[0], low = r[r.length - 1];
  return ['MORTO PER TE, ' + title(L.id), map.join('') + '🏁', pl(n) + ' per arrivare in fondo (minimo ' + L.toll + ')', top && top.s ? 'Più utile: ' + top.n + ', utile ' + top.s + (top.s === 1 ? ' volta' : ' volte') : '', low && !low.s ? 'Sacrificio inutile: ' + low.n : ''].filter(Boolean).join('\n');
}
async function copy(btn, s) {
  try { await navigator.clipboard.writeText(s); const o = btn.dataset.o || (btn.dataset.o = btn.textContent); btn.textContent = 'Copiato, ora incollalo in chat'; setTimeout(() => btn.textContent = o, 2200); }
  catch { back = btn.closest('.panel')?.id || ''; show('pTxt'); $('txt').value = s; $('txt').focus(); $('txt').select(); }
}
let back = '';

// ---------- Codice del gruppo ----------
const clean = (s, n = 14) => String(s).replace(/[\p{C}<>]/gu, '').trim().slice(0, n);
function encode() {
  const ns = [...new Set(who)], o = [L.id, ns, C.map((c, i) => [c.x, c.y, c.h, ns.indexOf(who[i]), CAUSES.indexOf(c.c), c.s || 0, ...(c.k || [0, 0]).slice(0, 2), c.w || '', c.k?.[2] || 0, c.k?.[3] || 0])];
  let b = ''; for (const x of new TextEncoder().encode(JSON.stringify(o))) b += String.fromCharCode(x);
  return 'MPT2.' + btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function decode(txt) {
  const m = /MPT2\.([\w-]+)/.exec(txt); if (!m) return null;
  try {
    const [id, ns, cs] = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
    const int = (v, a, b) => { if (!Number.isInteger(v) || v < a || v > b) throw 0; return v; };
    int(id, 1, 999999); if (!Array.isArray(ns) || !Array.isArray(cs) || cs.length > 200) return null;
    const lv = ENG.level(id), names = [], out = cs.map(a => {
      const h = int(a[2], -1, lv.haz.length - 1); if (h >= 0 && lv.haz[h].k === 'door') throw 0;
      names.push(clean(ns[int(a[3], 0, ns.length - 1)]) || 'Anonimo');
      return { x: int(a[0], 0, lv.len + 900), y: int(a[1], -900, 100), h, c: CAUSES[int(a[4], 0, CAUSES.length - 1)], s: int(a[5], 0, 1e5), k: [int(a[6] || 0, 0, SKINS.length - 1), int(a[7] || 0, 0, HATS.length - 1), int(a[9] || 0, 0, FACES.length - 1), int(a[10] || 0, 0, BACKS.length - 1)], w: clean(a[8] || '', 40) };
    });
    return { id, C: out, who: names };
  } catch { return null; }
}
const chat = () => name + ' ha lasciato questo mondo al ' + Math.min(99, Math.floor(p.x / L.len * 100)) + '% in Morto per te. Ora camminaci sopra.\nApri il gioco, scegli «In gruppo» e incolla tutto questo messaggio.\n' + encode();
function err(id, s) { $(id).textContent = s; $(id).hidden = !s; }
const twice = n => who.length && who[who.length - 1].toLowerCase() === n.toLowerCase();

$('bDay').onclick = () => { audio(); solo(today()); };
$('bSolo').onclick = () => { audio(); alone(); };
$('dC').onclick = () => copy($('dC'), 'MORTO PER TE, solitario\n🏃 ' + metres() + ' metri con una vita sola\nRecord: ' + (store.get('solo2') || metres()) + ' m. Fai di meglio?');
let lastWorld = '';
// Sempre un livello nuovo, e mai due volte di fila lo stesso mondo di partenza.
function random() { let id, w; do { id = 10000 + Math.floor(Math.random() * 900000); w = ENG.level(id).acts[0].k; } while (w === lastWorld); lastWorld = w; solo(id); }
$('bRnd').onclick = $('wRnd').onclick = () => { audio(); random(); };
$('bGrp').onclick = () => { audio(); mode = 'menu'; err('jErr', ''); $('nome').value = store.get('nome') || store.get('chi') || ''; $('parole').value = store.get('parole') || ''; $('code').value = ''; $('jOld').hidden = !store.get('grp2'); show('pJoin'); };
$('jNo').onclick = $('sNo').onclick = $('wHome').onclick = home;
$('mHome').onclick = () => { if (lone && paused === 'play') lost(''); home(); }; // uscendo dal solitario i metri fatti contano lo stesso
$('jOld').onclick = () => { $('code').value = store.get('grp2') || ''; };
$('jGo').onclick = () => {
  const n = clean($('nome').value), t = $('code').value.trim(); if (!n) return err('jErr', 'Scrivi il tuo nome: comparirà sul tuo cadavere.');
  let w = { id: today(), C: [], who: [] }; if (t && !(w = decode(t))) return err('jErr', /MPT1\./.test(t) ? 'Questo codice è di una versione vecchia del gioco. Iniziate un gruppo nuovo.' : 'Il codice non è completo. Incolla il messaggio intero.');
  load(w.id, w.C, w.who); if (twice(n)) return err('jErr', 'L’ultimo morto sei tu. Prima deve giocare qualcun altro.');
  store.set('nome', n); store.set('parole', clean($('parole').value, 40)); group = true; lone = false; life(n);
};
$('sGo').onclick = () => { const n = clean($('next').value); if (!n) return err('sErr', 'Scrivi il nome di chi gioca ora.'); if (twice(n)) return err('sErr', n + ' ha appena giocato. Tocca a qualcun altro.'); life(n); };
$('sCopy').onclick = () => copy($('sCopy'), chat());
$('wCopy').onclick = () => copy($('wCopy'), shareText());
$('wRe').onclick = () => { load(L.id); life(freshName()); };
// ---------- Nome e classifica ----------
let after = home;
function askName(next, msg = '') { mode = 'menu'; after = next; $('chi').value = store.get('chi') || ''; err('cErr', msg); $('cGo').disabled = false; $('cNo').textContent = store.get('chi') ? 'Annulla' : 'Salta, inventalo tu'; show('pName'); }
$('cGo').onclick = async () => {
  const n = $('chi').value.normalize('NFC').replace(/\s+/g, ' ').trim();
  if (!/^[A-Za-z0-9À-ÖØ-öø-ÿ][A-Za-z0-9À-ÖØ-öø-ÿ _.-]{1,13}$/.test(n)) return err('cErr', 'Da 2 a 14 caratteri: lettere, numeri, spazi, punto o trattino.');
  if (ONLINE.on) { $('cGo').disabled = true; let ok = true; try { ok = await ONLINE.claim(n); } catch {} $('cGo').disabled = false; if (!ok) return err('cErr', '«' + n + '» è già preso. Prova con un altro nome.'); } // senza rete si prenota piu' tardi
  taken = false; store.set('inv', null); store.set('chi', n); after(); checkIn();
};
$('cFun').onclick = () => { let n; do n = funny(); while (n === $('chi').value); $('chi').value = n; err('cErr', ''); };
$('cNo').onclick = () => { if (!store.get('chi')) invent(); after(); checkIn(); };
let board = 'd', ask = 0;
async function ranking() {
  mode = 'menu'; if ($('pTop').hidden) show('pTop'); const my = ++ask, name = store.get('chi'), wk = store.get('week2'), dy = store.get('day'), td = 'd' + today(), day = board === 'd', hard = board === 'imp', unit = m => hard ? Math.floor(m / 10000) + '% in ' + (9999 - m % 10000) : day ? pl(m) : m + ' m', mine = hard ? ONLINE.imp() : day ? dy && dy.d === td ? dy.m : 0 : board === 'w' ? wk && wk.w === ONLINE.week() ? wk.m : 0 : store.get('solo2') || 0;
  const mio = m => hard ? Math.floor(m / 10000) + '% in ' + prove(9999 - m % 10000) : unit(m); stakes();
  for (const b of $('tT').children) b.setAttribute('aria-pressed', b.dataset.b === board);
  $('tL').replaceChildren(); $('tN').hidden = !!name; $('tD').textContent = hard ? 'L’Impossibile: vince la percentuale più alta. A pari merito, chi ci è arrivato in meno tentativi.' : day ? 'Livello di oggi: vince chi arriva in fondo con meno morti.' : 'Solitario: vince chi va più lontano.'; $('tGo').textContent = hard ? 'Affronta L’Impossibile' : day ? 'Gioca il livello di oggi' : 'Gioca in solitario'; $('tMe').textContent = mine ? 'Il tuo risultato: ' + mio(mine) : hard ? 'Non l’hai ancora affrontato.' : day ? 'Oggi non hai ancora finito il livello.' : board === 'w' ? 'Questa settimana non hai ancora giocato in solitario.' : 'Non hai ancora giocato in solitario.';
  if (!ONLINE.on) { $('tS').textContent = 'La classifica online non è ancora attiva. Il tuo risultato è salvato su questo dispositivo.'; return; }
  $('tS').textContent = 'Carico la classifica...';
  try {
    if (name) { if (await enroll()) await ONLINE.sync(); else if (my === ask && taken) return askName(ranking, '«' + name + '» è già preso. Scegline un altro per entrare in classifica.'); }
    const b = hard ? 'imp' : day ? td : board === 'w' ? ONLINE.week() : 'all', l = await ONLINE.top(b), r = name && mine && !l.some(x => x.id === ONLINE.uid()) ? await ONLINE.rank(b, mine) : 0; if (my !== ask) return;
    let pos = 0; $('tL').replaceChildren(...l.map((x, i) => { if (!i || x.m !== l[i - 1].m) pos = i + 1; const e = document.createElement('li'), a = document.createElement('span'), n = document.createElement('b'), m = document.createElement('span'); a.textContent = pos; n.textContent = x.name; dressCard(e, n, x.c, x.id === ONLINE.uid()); m.textContent = unit(x.m); if (x.id === ONLINE.uid()) { e.classList.add('me'); $('tMe').textContent = 'Sei in posizione ' + pos + ' con ' + mio(x.m); } e.append(a, n, m); return e; }));
    if (r) $('tMe').textContent = 'Sei in posizione ' + r + ' con ' + mio(mine); $('tS').textContent = l.length ? '' : 'Ancora nessuno. Il primo posto è libero.';
  } catch (e) { if (my === ask) $('tS').textContent = hard && e.status === 403 ? 'Questa classifica si accende tra poco. Il tuo risultato è già salvato e parte da solo.' : 'Classifica non raggiungibile. Il tuo risultato resta salvato e parte appena torna la rete.'; }
}
$('bTop').onclick = () => { audio(); ranking(); };
$('tT').onclick = e => { if (e.target.dataset.b) { board = e.target.dataset.b; ranking(); } };
// Impostazioni
function settings() { audio(); mode = 'menu'; $('oN').textContent = store.get('chi') || 'Nessun nome'; for (const b of $('oA').children) b.setAttribute('aria-pressed', +b.dataset.a === snd); show('pSet'); }
$('bSet').onclick = settings; $('oBk').onclick = home; $('oCh').onclick = () => askName(settings);
$('oA').onclick = e => { const a = e.target.dataset.a; if (a) { setSnd(+a); settings(); } };
$('tNo').onclick = home; $('tN').onclick = () => askName(ranking); $('tGo').onclick = () => board === 'imp' ? impossible() : board === 'd' ? solo(today()) : alone();
$('wTop').onclick = () => { board = 'd'; ranking(); };

// ---------- Scheda giocatore ----------
const ownsC = (k, i) => !i || (CARD[k][i]?.q ? me.q.includes(CARD[k][i].q) : cardAt(k, i) >= 0 && cardAt(k, i) < level().l), curC = k => ownsC(k, me['c' + k]) ? me['c' + k] || 0 : 0;
const cardsMine = () => Object.keys(CARD).reduce((n, k) => n + CARD[k].filter((_, i) => i && ownsC(k, i)).length, 0);
const extra = l => { const [k, i] = CPASS[l] || []; return k ? ' Per la scheda: ' + CKIND[k].toLowerCase() + ' «' + CARD[k][i].n + '».' : ''; };
const FT = {};
function foto(i) { // i ritratti si disegnano una volta sola
  if (FT[i]) return FT[i]; const c = document.createElement('canvas'), old = g, T = 20, lk = o => bean(0, 0, '#ffe03d', { look: { s: 0, h: 0, ...o }, run: null }); c.width = c.height = 112; g = c.getContext('2d'); g.scale(2, 2); g.beginPath(); g.roundRect(0, 0, 56, 56, 13); g.clip();
  const bg = [['#12b5b0', '#b9efc9'], ['#3b2a86', '#a87bff'], ['#1b0822', '#7a4a2b'], ['#5fb4ff', '#dff5ff'], ['#8c0a26', '#ff7a5a'], ['#3a1d78', '#a45cff'], ['#1f8fd6', '#9be8ff'], ['#ffae2b', '#ffeaa8'], ['#7a1030', '#ff8d42'], ['#22594f', '#8fe0c4'], ['#0d1140', '#5c70bd'], ['#2d1033', '#d9344f'], ['#5c0f3d', '#ffb400'], ['#05010a', '#6a45a8'], ['#0d0616', '#ff2a6d']][i], q = g.createLinearGradient(0, 0, 0, 56); q.addColorStop(0, bg[0]); q.addColorStop(1, bg[1]); g.fillStyle = q; g.fillRect(0, 0, 56, 56); g.translate(28, 28);
  const big = (z, y) => { g.translate(-1, y); g.scale(z, z); };
  if (i === 0) { big(1.7, 40); lk({}); } if (i === 1) { g.scale(.95, .95); batty(g, 3); } if (i === 2) { g.translate(0, 21); g.scale(1.4, 1.4); glow(g, 0, -12, 24, '#ffd23d'); impThing(0, '#2d1033', true, T); } if (i === 3) { g.translate(0, -3); g.strokeStyle = '#2d1033'; g.lineWidth = 1.5; for (const [x, y] of [[-12, 2], [12, 2], [0, -8]]) { g.beginPath(); g.moveTo(0, 30); g.lineTo(x, y + 9); g.stroke(); } impBall(-12, 2, '#ff5a7a', 0, 0); impBall(12, 2, '#5fd0ff', 0, 0); impBall(0, -8, '#ffe03d', 0, 0); }
  if (i === 4) { g.translate(0, 32); g.scale(1.5, 1.5); impHand(0, 1, -999, 0); } if (i === 5) { g.scale(.38, .38); g.lineJoin = 'round'; g.beginPath(); for (const [x, y] of [[-20, -58], [20, -58], [40, -22], [24, 58], [-24, 58], [-40, -22]]) g.lineTo(x, y); g.closePath(); g.fillStyle = '#ffc93d'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#2d1033'; g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(0, -36); g.lineTo(0, 24); g.moveTo(-17, -16); g.lineTo(17, -16); g.stroke(); }
  if (i === 6) { big(1.35, 40); lk({ h: 13 }); } if (i === 7) sawShape(17, .3); if (i === 8) { g.translate(0, 2); impBell(1.05, .18); } if (i === 9) { g.translate(-5, 4); g.scale(.95, .95); impScythe(1); } if (i === 10) { big(1.35, 32); lk({ h: 16 }); } if (i === 11) { g.translate(0, 5); impSkull(15, 0, 0); } if (i === 12) { big(1.1, 32); lk({ b: 6 }); } if (i === 13) { big(1.3, 35); lk({ s: 17 }); } if (i === 14) { big(1.3, 25); lk({ s: 18 }); }
  g = old; return FT[i] = 'url(' + c.toDataURL() + ')';
}
function dressCard(e, name, c, mine) { // veste una riga: banner dietro, foto a sinistra, frase sotto il nome
  c = Array.isArray(c) ? c : []; if (mine) c = [curC('n'), curC('a'), curC('p')]; const [n, a, p] = ['n', 'a', 'p'].map((k, i) => CARD[k][c[i]] ? c[i] : 0), B = CARD.n[n];
  e.classList.add('tag'); if (B.m) e.classList.add(B.m); e.style.setProperty('--bn', B.c); name.style.backgroundImage = foto(a); name.dataset.p = CARD.p[p].n;
}
function bonus(j) { // il secondo premio, dentro la scheda del livello
  const [k, i] = CPASS[j], e = document.createElement('u'); e.className = 'ex ' + k; if (k === 'n') e.style.setProperty('--bn', CARD.n[i].c); if (k === 'a') e.style.backgroundImage = foto(i); e.textContent = k === 'p' ? CARD.p[i].n : ''; if (k !== 'p') e.title = CKIND[k] + ' ' + CARD[k][i].n; return e;
}
let ck = 'n';
function carta() {
  mode = 'menu'; const me0 = $('qC'), n = document.createElement('b'), l = document.createElement('span'); me0.className = ''; me0.removeAttribute('style'); n.textContent = store.get('chi') || 'Il tuo nome'; l.textContent = 'Livello ' + level().l; me0.replaceChildren(n, l); dressCard(me0, n, [], true);
  for (const b of $('qT').children) b.setAttribute('aria-pressed', b.dataset.k === ck);
  const G = $('qG'), all = CARD[ck].map((_, i) => i), own = all.filter(i => ownsC(ck, i)), off = all.filter(i => !ownsC(ck, i)); G.className = ck; $('qN').textContent = CKIND[ck] + ', ne hai ' + own.length + ' su ' + all.length;
  G.replaceChildren(...[...own.reverse(), ...off].map(i => { const x = CARD[ck][i], ok = ownsC(ck, i), b = document.createElement('button'), v = document.createElement('u'), t = document.createElement('small'); if (ck === 'n') { v.style.setProperty('--bn', x.c); v.className = x.m || ''; } if (ck === 'a') v.style.backgroundImage = foto(i); if (ck === 'p') v.textContent = x.n || 'Nessuna frase';
    t.textContent = ok ? ck === 'p' ? '' : x.n : x.q ? x.d : 'Livello ' + (cardAt(ck, i) + 1); b.append(v, t); b.setAttribute('aria-label', (x.n || 'Nessuna frase') + (ok ? '' : ', ' + t.textContent)); b.disabled = !ok; b.setAttribute('aria-pressed', curC(ck) === i); b.onclick = () => { me['c' + ck] = i; saveMe(); tone(mus ? mus.chord(3) : 520, .16, 'triangle', .12); const y = G.scrollTop; carta(); G.scrollTop = y; }; return b; }));
}
$('aCard').onclick = () => { me.cseen = cardsMine(); saveMe(); show('pCarta'); carta(); }; $('qT').onclick = e => { if (e.target.dataset.k) { ck = e.target.dataset.k; carta(); $('qG').scrollTop = 0; } };
$('qNo').onclick = () => { if (ONLINE.on && store.get('chi')) enroll().then(ok => ok && ONLINE.sync()).catch(() => {}); wardrobe(); };

// ---------- Doni: accesso di ogni giorno, premi di classifica, bare misteriose ----------
// Fino al posto n: anime e bara (0 niente, 1 misteriosa, 2 d'oro). Piu' dura la classifica, piu' vale.
const PREMI = { d: [[1, 100, 1], [3, 60, 0], [10, 40, 0], [1 / 0, 15, 0]], w: [[1, 300, 2], [3, 200, 1], [10, 120, 0], [1 / 0, 40, 0]], m: [[1, 800, 2], [3, 500, 2], [10, 250, 1], [1 / 0, 60, 0]] };
const DONI = [[15, 0], [20, 0], [25, 0], [0, 1], [35, 0], [50, 0], [0, 2]], BNOME = ['', 'Bara misteriosa', 'Bara d’oro'];
const COFFIN = t => `<svg viewBox="0 0 20 26" aria-hidden="true"><path d="M6 1h8l5 8-4 16H5L1 9z" fill="${t > 1 ? '#ffb400' : '#a45cff'}" stroke="#2d1033" stroke-width="2" stroke-linejoin="round"/><path d="M10 6v12M6.5 10h7" stroke="#2d1033" stroke-width="2.4" stroke-linecap="round"/></svg>`;
let don = null;
const anime = n => n + (n === 1 ? ' anima' : ' anime'), accessi = () => store.get('acc') || { d: 0, n: 0 }, due = () => today() > accessi().d, canOpen = () => !gift && !gifts.length && Object.keys(BACK).every(i => $(i).hidden);
const dot2 = () => { $('bDono').classList.toggle('due', due() || (me.bare || []).length > 0 || (store.get('paga') || []).length > 0); };
function treats(boot) { // la prossima sorpresa in attesa, se siamo fermi in schermata iniziale
  if (mode !== 'home' || !canOpen()) return; if (due() && (!boot || me.day) && don !== 0) return dono('day'); if ((store.get('paga') || []).length) return dono('pay'); if ((me.bare || []).length) dono('bara');
}
function dono(t) {
  audio(); mode = 'menu'; const G = $('yG'), a = accessi(); don = { t, o: 0 }; G.className = t; G.replaceChildren(); $('yS').hidden = t !== 'bara'; $('yP').hidden = false; $('yGo').disabled = false;
  if (t === 'day') {
    const can = due(), k = can ? a.n % 7 : (a.n + 6) % 7; $('yH').textContent = 'Premio di oggi'; $('yP').textContent = can ? 'Uno per ogni giorno che passi a trovarci. Se ne salti uno non perdi niente.' : 'Già ritirato. Domani ce n’è un altro.'; $('yGo').textContent = can ? 'Ritira' : 'A domani';
    G.append(...DONI.map((d, i) => { const e = document.createElement('div'); e.className = (i < k || !can && i === k ? 'had' : i === k ? 'now' : '') + (d[1] > 1 ? ' gold' : ''); e.innerHTML = '<small>Giorno ' + (i + 1) + '</small>' + (d[1] ? COFFIN(d[1]) : '<b>' + d[0] + '</b><small>anime</small>'); return e; }));
  } else if (t === 'pay') {
    $('yH').textContent = 'Premi di classifica'; $('yP').textContent = 'Classifiche chiuse. Ecco come sono finite per te:'; $('yGo').textContent = 'Ritira';
    G.append(...store.get('paga').map(x => { const e = document.createElement('div'); e.innerHTML = '<b></b><span></span>' + (x.c ? COFFIN(x.c) : ''); e.children[0].textContent = x.r + '° posto'; e.children[1].textContent = x.t + ': ' + anime(x.a) + (x.c ? ' e una ' + BNOME[x.c].toLowerCase() : ''); return e; }));
  } else { const c = me.bare[0]; don.c = c; $('yH').textContent = BNOME[c]; $('yP').textContent = c > 1 ? 'Dentro c’è di sicuro qualcosa di epico, o ancora meglio.' : 'Dentro c’è qualcosa che non hai ancora. Cosa, lo sa solo chi ci dorme.'; $('yGo').textContent = 'Apri'; }
  show('pDono');
}
function open1(c) { // un oggetto del pass che non hai: piu' e' raro, piu' e' difficile
  let l = PASS.filter(a => !owns(a[0], a[1])); if (c > 1 && l.some(a => rarity(...a) > 1)) l = l.filter(a => rarity(...a) > 1); if (!l.length) return null;
  const w = l.map(a => [45, 30, 17, 7, 1.500][rarity(...a)] / l.filter(b => rarity(...b) === rarity(...a)).length); let x = Math.random() * w.reduce((a, b) => a + b, 0), i = 0; while (i < l.length - 1 && (x -= w[i]) > 0) i++; return l[i];
}
$('yGo').onclick = () => {
  if (!don) return; const t = don.t, coin = () => [0, 4, 7, 12].forEach((x, i) => tone(523 * 2 ** (x / 12), .16, 'triangle', .11, undefined, i * .07)); gained = 0;
  if (t === 'bara') { if (!don.o) { don.o = 1; $('yGo').disabled = true; tone(90, .7, 'sawtooth', .07, 160); } return; }
  if (t === 'day') { if (!due()) return home(); const a = accessi(), d = DONI[a.n % 7]; store.set('acc', { d: today(), n: a.n + 1 }); if (d[0]) earn(d[0]); if (d[1]) (me.bare = me.bare || []).push(d[1]); }
  let best = false; if (t === 'pay') { for (const x of store.get('paga')) { best = best || x.r === 1; earn(x.a); if (x.c) (me.bare = me.bare || []).push(x.c); } store.set('paga', []); }
  if (t === 'pay' && best) quest('primo'); saveMe(); coin(); flushNews(); don = null; home(); treats();
};
$('yNo').onclick = () => { if (don && don.o) return; don = don && don.t === 'day' ? 0 : null; home(); }; $('bDono').onclick = () => { const f = due() ? 'day' : (store.get('paga') || []).length ? 'pay' : (me.bare || []).length ? 'bara' : 'day'; dono(f); };
function donoShow() {
  if (don.t !== 'bara') return; const c = $('yS'), w = c.clientWidth, h = c.clientHeight, d = Math.min(devicePixelRatio || 1, 2), T = tick0(), cw = Math.round(w * d), ch = Math.round(h * d); if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }
  if (don.o) don.o++; const o = don.o, u = Math.max(0, Math.min(1, (o - 34) / 22)), old = g, col = don.c > 1 ? '#ffb400' : '#a45cff', sh = calm ? 0 : o ? Math.sin(o * 1.300) * Math.min(7, o * .22) * (1 - u) : Math.sin(T * .9) * 3 * Math.max(0, Math.sin(T * .045) - .6);
  g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); g.save(); g.translate(w / 2, h * .52); g.save(); g.rotate(T * .006); g.globalAlpha = .28 + u * .5; g.fillStyle = col; for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(-w * .09, -w); g.lineTo(w * .09, -w); g.fill(); } g.restore(); glow(g, 0, 0, h * (.5 + u * .4), u ? '#fff6d8' : col, .7);
  const k = h / 150, box = f => { g.beginPath(); [[-20, -58], [20, -58], [40, -22], [24, 58], [-24, 58], [-40, -22]].forEach(([x, y]) => g.lineTo(x * f, y * f)); g.closePath(); }; g.scale(k, k); g.lineJoin = 'round'; g.translate(sh, 0); g.rotate(sh * .012); g.lineWidth = 5; g.strokeStyle = '#2d1033';
  g.fillStyle = '#1b0822'; box(1); g.fill(); g.stroke(); if (u) glow(g, 0, 0, 60 * u + 10, '#ffffff', u); const bl = Math.sin(T * .05) > .96 ? .15 : 1; if (!u) { g.fillStyle = '#ffe03d'; for (const x of [-34, -27]) { g.beginPath(); g.ellipse(x + 1, -20, 2.200, 3.400 * bl, 0, 0, 7); g.fill(); } }
  const aj = o ? 4 + Math.abs(sh) : 5 + 3 * Math.max(0, Math.sin(T * .045)); g.save(); g.translate(aj + u * 62, u * -26); g.rotate(.05 + u * 1.100); g.globalAlpha = 1 - u * .85; g.fillStyle = don.c > 1 ? '#ffc93d' : '#8a5a3a'; box(1); g.fill(); g.stroke(); g.lineWidth = 2.500; g.strokeStyle = don.c > 1 ? '#fff3c4' : '#b98155'; box(.82); g.stroke(); g.strokeStyle = '#2d1033'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -36); g.lineTo(0, 22); g.moveTo(-16, -17); g.lineTo(16, -17); g.stroke(); g.restore(); g.restore(); g = old;
  if (o > (calm ? 4 : 62)) { const a = open1(me.bare.shift()); don = null; if (a) { (me.x = me.x || []).push(a.join('')); (me.nu = me.nu || []).push(a.join('')); gifts.push({ k: a[0], i: a[1], m: 1 }); giftAt = 0; } else { gained = 0; earn(150); flushNews(); } saveMe(); home(); if (!a) treats(); }
}
// Le classifiche chiuse si contano alla prima apertura dopo la fine. Quelle senza fine pagano una volta al mese.
const mese = () => { const d = new Date(); return d.getFullYear() * 12 + d.getMonth(); };
let paying = false;
async function payday() {
  if (!ONLINE.on || paying) return; paying = true; try {
    const add = async (b, m, t, P) => { const r = await ONLINE.rank(b, m), x = P.find(a => r <= a[0]); store.set('paga', [...(store.get('paga') || []), { t, r, a: x[1], c: x[2] }]); };
    if (!store.get('race')) store.set('race', Object.fromEntries(Object.entries(store.get('sent') || {}).filter(([b, m]) => m && /^[dw]\d/.test(b))));
    for (const [b, m] of Object.entries(store.get('race'))) { const day = b[0] === 'd', n = +b.slice(1); if (n >= (day ? today() : +ONLINE.week().slice(1))) continue; await add(b, m, day ? n === today() - 1 ? 'Livello di ieri' : 'Livello del giorno ' + n : 'Solitario della settimana', day ? PREMI.d : PREMI.w); const q = store.get('race'); delete q[b]; store.set('race', q); }
    const old = store.get('mese'); if (!old) store.set('mese', { m: mese() }); else if (mese() > old.m) { const sent = store.get('sent') || {}; for (const [b, t] of [['all', 'Solitario di sempre, premio del mese'], ['imp', 'L’Impossibile, premio del mese']]) if (sent[b] && !old[b]) { await add(b, sent[b], t, PREMI.m); old[b] = 1; store.set('mese', old); } store.set('mese', { m: mese() }); }
  } catch {} finally { paying = false; } dot2(); treats(true);
}
function stakes() { // cosa c'e' in palio e quando si chiude
  const n = new Date(), P = board === 'd' ? PREMI.d : board === 'w' ? PREMI.w : PREMI.m, end = board === 'd' ? new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) : board === 'w' ? (Math.floor((n - 345600000) / 604800000) + 1) * 604800000 + 345600000 : new Date(n.getFullYear(), n.getMonth() + 1, 1), h = Math.ceil((end - n) / 36e5);
  $('tW').textContent = (board === 'd' ? 'Premi di oggi' : board === 'w' ? 'Premi della settimana' : 'Premi del mese') + ', tra ' + (h > 48 ? Math.ceil(h / 24) + ' giorni' : h === 1 ? 'un’ora' : h + ' ore');
  $('tP').replaceChildren(...P.map((x, i) => { const e = document.createElement('div'); e.innerHTML = '<small>' + ['1°', '2° e 3°', '4°-10°', 'Tutti'][i] + '</small><b>' + x[1] + '</b>' + (x[2] ? COFFIN(x[2]) : '<small>anime</small>'); if (x[2]) e.title = BNOME[x[2]]; return e; }));
}

// ---------- Armadio ----------
let tab = 's', pv = null, stP = [], cards = [], gift = null, giftT = 0;
const RC = ['#d9a98c', '#4aa0ff', '#a45cff', '#ffb400', '#ff3f8e', '#35bf86'];
let ads = [], adN = -1, adT = 0; // la vetrina nel tasto del Pass: prima il prossimo premio, poi quelli da sogno
function badge() {
  const lv = level(), next = PASS[lv.l]; const nw = lv.l + me.q.length > me.seen; $('bArm').classList.toggle('nu', nw); $('bArm').setAttribute('aria-label', nw ? 'Armadio, ci sono novità' : 'Armadio');
  $('hL').textContent = 'Livello ' + lv.l; $('hF').style.width = (lv.need ? lv.x / lv.need * 100 : 100) + '%';
  ads = [...(next ? [next] : []), ...PASS.filter((a, i) => i > lv.l && i >= 35).sort(() => Math.random() - .5)]; if (!ads.length) ads = PASS.slice(35); adN = -1; adT = 0;
  impBadge(); dot2(); $('bPass').setAttribute('aria-label', 'Pass, livello ' + lv.l + (next ? '. Prossimo premio: ' + SETS[next[0]][next[1]].n : ', completato'));
}
const adP = [];
function posters() { // i due tasti vivi della schermata iniziale
  const n = performance.now(); if (n > adT && (adN < 0 || !calm)) { adT = n + 2200; adN = (adN + 1) % ads.length; adP.length = 0; const [k, i] = ads[adN], l = passAt(k, i); $('hN').textContent = (l === level().l ? 'Prossimo: ' : 'Livello ' + (l + 1) + ': ') + SETS[k][i].n; $('bPass').style.setProperty('--c', RC[rarity(k, i)]); }
  const [k, i] = ads[adN], u = calm ? 1 : Math.min(1, (n - adT + 2200) / 260), lk = { s: 0, h: 0 }; if (k !== 't') lk[k] = i; puffs(adP, k === 't' ? i : 0); glowK = .8;
  podium($('hS'), 92, 72, (k === 'h' || i > 15 ? 1.05 : 1.25) * (1 + .25 * Math.sin(u * Math.PI)), { look: lk, parts: adP, run: true, floor: true, rays: true, tier: rarity(k, i), foot: .9 }); glowK = .6;
  podium($('aB'), 40, 44, .68, { look: worn(), foot: .95, y: calm ? 0 : -Math.abs(Math.sin(n * .004)) * 4 }); glowK = 1;
}
// Un personaggio che corre sul posto con l'oggetto addosso, dentro un riquadro qualsiasi.
function podium(c, w, h, z, o) {
  const d = Math.min(devicePixelRatio || 1, 2), cw = Math.round(w * d), ch = Math.round(h * d); if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }
  const t = tick0(), old = g; g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
  if (o.rays) { g.save(); g.translate(w / 2, h * .55); g.rotate(t * .006); g.globalAlpha = .3; g.fillStyle = RC[o.tier]; for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(-w * .09, -w); g.lineTo(w * .09, -w); g.fill(); } g.restore(); glow(g, w / 2, h * .55, h * .62, RC[o.tier], .8); }
  if (o.floor) { g.fillStyle = '#ffffff30'; g.beginPath(); g.ellipse(w / 2, h * .87, w * .24, h * .055, 0, 0, 7); g.fill(); }
  g.save(); g.translate(w / 2 + (o.dx || 0), h * (o.foot || .86)); g.scale(z, z); if (o.parts) for (const a of o.parts) dot(a); g.globalAlpha = 1; bean(0, o.y || 0, '#ffe03d', { look: o.look, sq: o.sq, run: calm ? null : o.run ? t * .22 : null }); g.restore(); g = old;
}
function puffs(list, t) { // la scia nel riquadro: chi corre sta fermo, il mondo scivola via
  for (const a of list) { a.x += a.vx - (list === spark ? 0 : 2.4); a.y += a.vy; a.vy += a.g; a.t--; } for (let i = list.length; i--;) if (list[i].t <= 0) list.splice(i, 1);
  if (t && !calm && (puffs.n = (puffs.n || 0) + 1) % 3 === 0) trail(t, -10, -10, list, 8);
}
const still = t => { const m = []; if (t === 6) for (let j = 0; j < 5; j++) trail(6, -10 - j * 6, -10, m, 7); else for (let j = 0; j < 7; j++) { const a = puff(t, -8 - j * 4.4, -8 - (j * 7) % 15); a.t = 30; a.r = 2 + j * .35; m.push(a); } return m; };
function paint(c) { const a = c.it, o = { look: { s: 0, h: 0, [a.k]: a.i } }; if (a.k === 't') { o.look = {}; if (a.i) { o.parts = a.m || (a.m = still(a.i)); o.dx = 16; } } glowK = .72; podium(c, 84, 84, a.k === 'h' ? 1.15 : a.k === 'b' ? 1.25 : a.k === 't' ? 1.5 : a.k === 's' && a.i > 15 ? 1.3 : 1.85, { ...o, foot: a.k === 'h' ? .95 : .9 }); glowK = 1; }
const missing = j => { let x = -me.xp; for (let i = 0; i <= j; i++) x += cost(i); return Math.max(0, x); };
function caption() {
  const a = pv, el = $('aP'); if (!a) { el.textContent = 'Tocca un oggetto per provarlo.'; $('aC').style.background = RC[0]; $('aC').hidden = true; return; }
  const it = SETS[a.k][a.i], ok = owns(a.k, a.i), l = a.i ? passAt(a.k, a.i) : -1, t = a.i ? rarity(a.k, a.i) : 0;
  el.textContent = it.n + (ok ? (me[a.k] === a.i ? ', in uso' : '') : it.q ? '. ' + it.d : '. Livello ' + (l + 1) + ', mancano ' + missing(l) + ' anime') + (l >= 0 && !it.q ? '.' + extra(l) : ''); $('aC').hidden = !a.i; $('aC').textContent = RARE[t]; $('aC').style.background = RC[t];
}
function card(k, i, sub, on, cls, xt) { // una scheda oggetto, uguale nel pass e nell'armadio
  const t = i ? rarity(k, i) : 0, b = document.createElement('button'), c = document.createElement('canvas'), n = document.createElement('b'), l = document.createElement('i'), s = document.createElement('span');
  b.className = (t >= 3 && t < 5 ? 'gold ' : '') + cls; b.style.setProperty('--c', RC[t]); n.textContent = SETS[k][i].n; l.textContent = i ? RARE[t] : ''; s.textContent = sub;
  c.it = { k, i }; paint(c); if (t >= 2 && i) cards.push(c); b.append(c, n, l, s); if (xt) b.append(xt); b.setAttribute('aria-pressed', on); return b;
}
function closet(keep) { // il pass: la strada dei premi
  const lv = level(), G = $('aG'), pos = G.scrollLeft; cards = [];
  $('aL').textContent = lv.need ? 'Livello ' + lv.l + ' di ' + PASS.length + '. Prossimo premio tra ' + (lv.need - lv.x) + ' anime' : 'Pass completato. Hai tutto.';
  $('aF').style.width = (lv.need ? lv.x / lv.need * 100 : 100) + '%';
  G.replaceChildren(...PASS.map(([k, i], j) => {
    const ok = owns(k, i), on = me[k] === i && ok, b = card(k, i, on ? 'In uso' : ok ? 'Tuo' : 'Livello ' + (j + 1), on, (ok ? '' : 'lock ') + (pv && pv.k === k && pv.i === i ? 'see' : ''), bonus(j));
    b.onclick = () => { pv = { k, i }; stP.length = 0; if (ok) { me[k] = on ? 0 : i; saveMe(); } tone(ok ? 520 : 330, .1, 'triangle', .1, ok ? 700 : 300); closet(true); G.children[j].focus({ preventScroll: true }); }; return b;
  }));
  G.scrollLeft = keep ? pos : Math.max(0, (Math.min(lv.l, PASS.length - 1) - .8) * 112);
  $('aM').replaceChildren(...missions().map(id => { const v = me.m.v[id] || 0, max = MIS[id][1], l = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span'); b.textContent = MIS[id][0]; s.textContent = v >= max ? 'Fatta' : (max > 1 ? v + '/' + max + ', ' : '') + '+' + PRIZE; l.style.setProperty('--p', v / max * 100 + '%'); l.className = v >= max ? 'ok' : ''; l.append(b, s); return l; }));
  caption();
}
// L'armadio: chi corre al centro, attorno quello che indossa, sotto le cose che hai gia'.
const SLOT = { s: 'Skin', h: 'Cappello', f: 'Viso', b: 'Schiena', t: 'Scia' }, MANY = { s: 'Skin', h: 'Cappelli', f: 'Viso', b: 'Schiena', t: 'Scie' };
let shut = false, nu = [], kick = 0, spark = [], came = null;
const mineOf = k => SETS[k].map((_, i) => i).filter(i => i && owns(k, i)).sort((a, b) => (rarity(k, b) % 5) - (rarity(k, a) % 5) || b - a);
const cur = k => owns(k, me[k]) ? me[k] : 0;
function hop(k, i) { kick = 1; stP.length = 0; const t = i ? rarity(k, i) : 0, n = calm ? 0 : 8 + (t % 5) * 7; for (let j = 0; j < n; j++) { const a = Math.random() * 6.28, v = 1 + Math.random() * 2.4; spark.push({ x: 0, y: -18, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, g: .05, r: 1 + Math.random() * 1.6, col: j % 3 ? RC[t] : '#fff', t: 34, k: 7 }); } }
function locker(keep) {
  const G = $('kG'), pos = G.scrollLeft, own = mineOf(tab), off = SETS[tab].map((_, i) => i).filter(i => i && !owns(tab, i)); cards = [];
  for (const b of document.querySelectorAll('#kV [data-t]')) { const k = b.dataset.t, i = cur(k), c = b.querySelector('canvas'); b.setAttribute('aria-pressed', k === tab); b.style.setProperty('--c', i ? RC[rarity(k, i)] : '#ffffff55'); b.classList.toggle('none', !i); b.classList.toggle('nu', nu.some(a => a[0] === k)); b.setAttribute('aria-label', SLOT[k] + ': ' + SETS[k][i].n); c.it = { k, i }; paint(c); if (i && rarity(k, i) >= 2) cards.push(c); }
  if (!off.length) shut = false; const a = pv && pv.k === tab ? pv.i : cur(tab), t = a ? rarity(tab, a) : 0;
  $('kN').textContent = a ? SETS[tab][a].n : tab === 's' ? 'Colore a sorpresa' : tab === 't' ? 'Nessuna scia' : 'Niente addosso'; $('kR').hidden = !a; $('kR').textContent = RARE[t]; $('kR').style.background = RC[t];
  $('kD').textContent = owns(tab, a) ? '' : SETS[tab][a].q ? SETS[tab][a].d : 'Si sblocca al livello ' + (passAt(tab, a) + 1) + ' del pass';
  $('kT').textContent = shut ? 'Da sbloccare' : MANY[tab] + ', ne hai ' + own.length; $('kB').hidden = !off.length; $('kB').textContent = shut ? 'Torna ai tuoi' : 'Da sbloccare: ' + off.length;
  const put = i => { const on = cur(tab) === i, ok = owns(tab, i), b = card(tab, i, on ? 'In uso' : ok ? nu.includes(tab + i) ? 'Nuovo' : 'Indossa' : SETS[tab][i].q ? 'Impresa' : 'Livello ' + (passAt(tab, i) + 1), on, (ok ? '' : 'lock ') + (nu.includes(tab + i) ? 'new ' : '') + (!ok && a === i ? 'see' : ''));
    b.onclick = () => { if (ok) { me[tab] = i; pv = null; nu = nu.filter(x => x !== tab + i); saveMe(); hop(tab, i); tone(mus ? mus.chord(3) : 520, .16, 'triangle', .12); tone(mus ? mus.chord(5) : 780, .2, 'triangle', .1, undefined, .07); } else { pv = { k: tab, i }; stP.length = 0; tone(330, .1, 'triangle', .08, 300); } locker(true); [...G.children].find(x => x.dataset.i === String(i))?.focus({ preventScroll: true }); }; b.dataset.i = i; return b; };
  const kids = (shut ? off : [...own, 0]).map(put);
  if (!shut && !own.length) { const b = document.createElement('button'), n = document.createElement('b'), l = passAt(tab, off.filter(i => !SETS[tab][i].q)[0]); b.className = 'tip'; n.textContent = 'Il primo arriva al livello ' + (l + 1) + '. Guarda il pass'; b.append(n); b.onclick = () => road('pArm'); kids.unshift(b); }
  G.className = shut ? 'deck small' : 'deck'; G.replaceChildren(...kids); G.scrollLeft = keep ? pos : 0;
  if (!keep && !shut) { const e = G.querySelector('[aria-pressed=true]'); if (e) G.scrollLeft = e.offsetLeft - G.clientWidth / 2 + 56; }
}
function wardrobe() { audio(); mode = 'menu'; pv = null; shut = false; stP.length = spark.length = 0; nu = me.nu || []; me.nu = []; me.seen = level().l + me.q.length; saveMe(); if (nu.length) tab = nu[nu.length - 1][0]; show('pArm'); $('aCard').classList.toggle('nu', cardsMine() > (me.cseen || 0)); locker(); }
function road(f) { audio(); mode = 'menu'; came = f; pv = null; stP.length = 0; show('pRoad'); closet(); }
$('bArm').onclick = wardrobe; $('bPass').onclick = () => road(null); $('vArm').onclick = wardrobe; $('vNo').onclick = () => came ? wardrobe() : home();
$('kV').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { tab = b.dataset.t; pv = null; shut = false; stP.length = 0; return locker(); } if (e.target === $('kS')) { hop('s', cur('s')); sfx('jump', 'cimitero'); } };
$('kB').onclick = () => { shut = !shut; pv = null; locker(); };
$('kMix').onclick = () => { for (const k in SETS) { const o = mineOf(k); if (o.length) me[k] = pick(o); } pv = null; saveMe(); hop('s', cur('s')); [2, 4, 6].forEach((x, i) => tone(mus ? mus.chord(x) : 440 + x * 90, .14, 'triangle', .1, undefined, i * .06)); locker(); };
for (const id of ['aG', 'kG']) $(id).addEventListener('wheel', e => { if (!e.deltaX) { $(id).scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
function showcase() { // un fotogramma delle vetrine aperte
  if (!$('home').hidden && ads.length) posters();
  const arm = !$('pArm').hidden; if (arm || !$('pRoad').hidden) {
    const lk = worn(); let t = cur('t'); if (pv) pv.k === 't' ? t = pv.i : lk[pv.k] = pv.i; const c = $(arm ? 'kS' : 'aS'), w = c.clientWidth, h = c.clientHeight; puffs(stP, t);
    if (arm) { // il riflettore prende il colore della cosa piu' rara che hai addosso
      let tier = 0; for (const k of 'shfb') if (lk[k]) tier = Math.max(tier, rarity(k, lk[k]) % 5); if (t) tier = Math.max(tier, rarity('t', t)); kick = Math.max(0, kick - .045); const u = 1 - kick, y = kick ? -Math.sin(Math.min(1, u * 1.25) * Math.PI) * 20 : 0;
      puffs(spark); podium(c, w, h, Math.min(h / 90, w / 108), { look: lk, parts: [...stP, ...spark], run: true, floor: true, rays: true, tier, foot: .87, y: calm ? 0 : y, sq: calm ? 0 : kick ? Math.sin(u * 9) * .22 * kick : 0 });
    } else { const tier = pv && pv.i ? rarity(pv.k, pv.i) : 0; podium(c, w, h, 1.75, { look: lk, parts: stP, run: true, floor: true, rays: tier > 1, tier, foot: .84 }); }
    if (!calm) { const G = $(arm ? 'kG' : 'aG'), a = G.scrollLeft - 110, b = a + G.clientWidth + 220; for (const q of cards) { const e = q.parentNode; if (e.parentNode !== G || e.offsetLeft > a && e.offsetLeft < b) paint(q); } }
  }
  if (!$('pDono').hidden && don) donoShow();
  if (!$('pImp').hidden) { const c = $('xS'); podium(c, c.clientWidth, c.clientHeight, 1.75, { look: { s: 18, h: 0 }, run: true, floor: true, rays: true, tier: 4, foot: .84 }); }
  if (gift) { const c = $('gS'), lk = worn(); if (gift.k !== 't') lk[gift.k] = gift.i; puffs(stP, gift.k === 't' ? gift.i : 0); const k = calm ? 1 : Math.min(1, ++giftT / 26), pop = k < 1 ? 1 - (1 - k) ** 3 * Math.cos(k * 9) : 1; podium(c, c.clientWidth, c.clientHeight, 2.5 * Math.max(.05, pop), { look: lk, parts: stP, run: true, floor: true, rays: true, tier: rarity(gift.k, gift.i), foot: .8 }); }
  else if (gifts.length && performance.now() > giftAt && !['play', 'parade', 'imp'].includes(mode) && !(im && !im.over) && !(co && co.roll)) unwrap();
}
function unwrap() {
  gift = gifts.shift() || null; $('gift').hidden = !gift; if (!gift) return treats(); giftT = 0; stP.length = 0; const t = rarity(gift.k, gift.i), it = SETS[gift.k][gift.i];
  $('gift').style.setProperty('--c', RC[t]); $('gR').textContent = RARE[t]; $('gN').textContent = it.n; $('gD').textContent = gift.m ? 'Era chiuso in una bara misteriosa.' : it.q ? it.d + '.' : 'Premio del livello ' + (passAt(gift.k, gift.i) + 1) + ' del pass.' + extra(passAt(gift.k, gift.i)); if (it.q === 'imp') $('gD').textContent += ' E per la tua scheda: banner, foto e frase.';
  [0, 4, 7, 12, 16, 19, 24].slice(0, 3 + Math.min(4, t)).forEach((s, i) => tone(392 * 2 ** (s / 12), .3 + t * .08, 'triangle', .12, undefined, i * .09)); if (t >= 3 && navigator.vibrate) try { navigator.vibrate([30, 40, 90]); } catch {}
  $('gOk').focus({ preventScroll: true });
}
$('gWear').onclick = () => { if (gift) { me[gift.k] = gift.i; saveMe(); } unwrap(); if (!$('pArm').hidden) locker(); }; $('gOk').onclick = () => unwrap();
$('aNo').onclick = home;
$('tOk').onclick = () => { if (back) show(back); else { hidePanels(); $('dead').hidden = false; } };
$('menu').onclick = goBack;
$('mGo').onclick = () => { if (co) return coResume(); if (im) return impResume(); if (mus) mus.volume(snd ? 0 : 1); hidePanels(); mode = 'play'; acc = 0; if (paused === 'dead') { mode = 'dead'; $('dead').hidden = false; } };
$('mBk').onclick = () => $('mGo').click();
$('mRe').onclick = () => { if (im) return impGo(im.from, im.train); if (lone) return alone(); const n = name; load(L.id); life(group ? n : freshName()); };
const sndLabel = () => $('snd').textContent = ['Musica', 'Effetti', 'Muto'][snd];
const setSnd = v => { snd = v; store.set('snd', snd); audio(); if (mus) mus.volume(snd ? 0 : 1); sndLabel(); };
$('snd').onclick = () => setSnd((snd + 1) % 3);
// Un solo gesto per tornare indietro: freccia, Esc, tocco fuori dal riquadro, gesto del telefono.
const BACK = { pMenu: 'mGo', pJoin: 'jNo', pPass: 'sNo', pWin: 'wHome', pArm: 'aNo', pRoad: 'vNo', pTop: 'tNo', pName: 'cNo', pTxt: 'tOk', pApp: 'iNo', pDuo: 'dNo', pSoon: 'oNo', pSet: 'oBk', pImp: 'xNo', pDono: 'yNo', pCarta: 'qNo', pRoom: 'rNo' };
function goBack() {
  if (gift) return unwrap();
  const o = Object.keys(BACK).find(i => !$(i).hidden); if (o) return $(BACK[o]).click();
  if (mode === 'imp') return impPause(); if (mode === 'duo') return coPause(); if (mode === 'play') return pause(); if (mode === 'dead' || mode === 'parade') home(); // qui non c'e' nulla da perdere
}
for (const i of ['pMenu', 'pRoad', 'pTop', 'pApp', 'pSoon', 'pSet', 'pImp', 'pDono', 'pCarta']) $(i).addEventListener('click', e => { if (e.target === $(i)) goBack(); });
document.addEventListener('click', e => { const b = e.target.closest?.('button'); if (b) sfx(b.classList.contains('back') ? 'back' : 'tap'); });
// Gesto o tasto "indietro" del telefono: solo sul sito vero, dentro un'altra pagina non va toccato.
if (window.top === window.self) try {
  history.replaceState({ h: 1 }, ''); history.pushState({ g: 1 }, '');
  addEventListener('popstate', () => { if (mode === 'home') return history.back(); goBack(); history.pushState({ g: 1 }, ''); });
} catch {}
let paused = '';
function pause() { if (mode !== 'play') return; paused = mode; mode = 'menu'; if (mus) mus.volume(snd ? 0 : .25); $('mInfo').textContent = lone ? 'Solitario: ' + metres() + ' metri, record ' + best1 + '. Se esci adesso, contano lo stesso.' : 'Morto per te, ' + title(L.id) + '. ' + (C.length === 1 ? '1 morto' : C.length + ' morti') + ' finora, minimo possibile ' + L.toll + '.' + (group ? '' : L.id < 10000 ? ' Se esci, i caduti restano dove sono.' : ' Se esci, la prossima volta ne trovi uno nuovo.'); show('pMenu'); }
document.addEventListener('visibilitychange', () => { if (co) coVisible(); if (document.hidden) { if (mode === 'play') pause(); if (mode === 'imp') impPause(); if (ac) ac.suspend().catch(() => {}); } else { if (ac) audio(); if (mode === 'home' && canOpen()) { dot2(); treats(true); checkIn(); } } });

function press() { audio(); if (mode === 'duo') return coPress(1); if (mode === 'imp') { im.hold = im.tap = true; return; } if (mode === 'dead' && wait <= 0 && !group) { if (lone) return alone(); life(freshName()); return; } if (mode === 'play') hold = tap = true; if (mode === 'parade' && parade > 40) parade = 1e9; }
cv.addEventListener('pointerdown', e => { e.preventDefault(); press(); });
const release = () => { hold = false; if (im) im.hold = false; if (mode === 'duo') coPress(0); };
for (const e of ['pointerup', 'pointercancel', 'blur']) addEventListener(e, release);
// iOS: niente lente, selezione o zoom tenendo premuto; l'audio si sblocca solo al rilascio del dito.
cv.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
addEventListener('touchend', audio); addEventListener('click', audio); document.addEventListener('gesturestart', e => e.preventDefault());
cv.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA/.test(e.target.tagName) && e.key !== 'Escape') { if (e.key === 'Enter' && e.target.id === 'nome') $('jGo').click(); if (e.key === 'Enter' && e.target.id === 'next') $('sGo').click(); if (e.key === 'Enter' && e.target.id === 'chi') $('cGo').click(); if (e.key === 'Enter' && e.target.id === 'dCode') $('dJoin').click(); return; }
  if (e.key === 'Escape') return goBack();
  if (gift) return;
  if (![' ', 'ArrowUp', 'w', 'W'].includes(e.key) || !['play', 'dead', 'parade', 'duo', 'imp'].includes(mode)) return;
  e.preventDefault(); if (!e.repeat) press();
});
addEventListener('keyup', e => { if ([' ', 'ArrowUp', 'w', 'W'].includes(e.key)) release(); });

// ---------- Passo ----------
function fxTick() {
  clock++; if (shake > .3) shake *= .86; else shake = 0; squash *= .82;
  for (const a of parts) { a.x += a.vx; a.y += a.vy; a.vy += a.g ?? .3; a.t--; } parts = parts.filter(a => a.t > 0);
  for (const a of pops) { a.y -= .7; a.t--; } pops = pops.filter(a => a.t > 0);
}
function tick() {
  if (mode === 'imp') return impTick();
  fxTick();
  if (body) body.t = Math.min(1, body.t + 1 / 22);
  if (mode === 'play' || mode === 'home') {
    if (mode === 'home' && calm) return;
    q = { ...p }; const h = mode === 'home' ? ENG.bot(p, bmem, L, C) : hold || tap, air = !p.g, v = p.vy, d = ENG.step(p, h, L, C);
    tap = false; if (p.jumped) { squash = -.3; apex = true; if (mode === 'play') { bump('salti'); sfx('jump', L.acts[ENG.actAt(L, p.x)].k); } }
    if (apex && p.vy >= 0) { apex = false; if (mode === 'play' && !p.g && !p.cut) sfx('apex'); }
    if (p.g && air && v > 3) { squash = .3; if (mode === 'play') sfx('land', v); for (let i = 0; i < 4; i++) parts.push({ x: p.x, y: p.y, vx: Math.random() * 4 - 2, vy: -Math.random() * 1.6, r: 3, col: '#ffffff', t: 14 }); }
    if (mode === 'play' && me.t && owns('t', me.t) && p.t % 3 === 0) trail(me.t, p.x - 10, p.y - 10, parts);
    if (p.on >= 0) thank(p.on);
    if (p.pad) { squash = -.45; burst(p.x, p.y, '#ffe03d', 8, 4); if (mode === 'play') tone(240, .3, 'sine', .14, 900); }
    const ai = ENG.actAt(L, p.x); if (ai !== acts) { acts = ai; if (mus) mus.world(L.acts[ai].k); actT = mode === 'play' && ai ? 110 : 0; big = ENG.ACTS[L.acts[ai].k]; if (actT && mus) [0, 1, 2, 3].forEach(i => tone(mus.chord(i + 3), .16, 'triangle', .09, undefined, i * .06)); } if (actT) actT--;
    if (mode === 'play') {
      L.haz.forEach((z, i) => { if (p.x > z.x && p.x < z.x + 9) { const j = C.findIndex(c => z.k === 'door' ? c.h < 0 && Math.abs(c.x - z.plate) < 30 : c.h === i); if (j >= 0) thank(j); } });
      if (lone && p.t % 30 === 0) tune();
      if (lone && Math.floor(metres() / 1000) > km) { km++; if (km < 5) { big = { n: km + ' km', d: km === 4 ? 'Manca l’ultimo. Più veloce!' : 'Ne mancano ' + (5 - km) + '. Più veloce!' }; actT = 140; burst(p.x, p.y - 20, '#ffe03d', 26, 8); for (let i = 0; i < 6; i++) if (mus) tone(mus.chord(i), .3, 'triangle', .11, undefined, i * .07); } }
    }
    if (d) die(d); else if (p.x >= (mode === 'home' && L.acts[hAct + 1] ? L.acts[hAct + 1].x : L.len)) win();
  } else if (mode === 'dead') { if (--wait === 0 && group) { $('dead').hidden = true; $('sT').textContent = 'Riposa in pace, ' + name; $('sP').textContent = (C.length === 1 ? 'È il primo caduto' : 'Siete a ' + C.length + ' caduti') + '. Il punto più lontano: ' + Math.min(99, Math.floor(Math.max(...C.map(c => c.x)) / L.len * 100)) + '%. Il corpo resta lì, a disposizione.'; $('next').value = ''; err('sErr', ''); show('pPass'); } }
  else if (mode === 'homeDead') { if (--wait <= 0) { if (tour) { tour = false; load(10000 + Math.floor(Math.random() * 89999)); hAct = 1 + Math.floor(Math.random() * 3); } p = ENG.spawn(); p.x = Math.max(40, L.acts[hAct].x + 10); cam.x = p.x; q = { ...p }; body = null; name = NAMES[++demo % NAMES.length]; look = anyLook(); mode = 'home'; bmem.hold = 0; } }
  else if (mode === 'parade') { if (++parade > 270) results(); }
}

// ---------- Disegno ----------
function size() { dpr = Math.min(devicePixelRatio || 1, 2); const w = innerWidth, h = innerHeight; cv.width = w * dpr; cv.height = h * dpr; sc = Math.max(Math.min(w / 470, h / 400), w / 1250); W = w / sc; HH = h / sc; }
function puff(t, x, y) { const r = Math.random; return { x, y, vx: -r() * 1.2, vy: t === 3 ? -r() * 1.5 : t === 8 ? -.5 - r() * .7 : r() * 2 - 1, r: 2 + r() * 3.5, t: 34, g: t === 2 ? .12 : t === 5 ? 0 : -.04, k: t, col: pick([['#fff'], ['#ffffff'], ['#d92d3a', '#ffe03d', '#ffffff', '#5fe0d0'], ['#ff7a1a', '#ffb400', '#d92d3a'], ['#ff3f6e', '#ff8fb8', '#d92d3a'], ['#ffe03d', '#fff6a8', '#7fe9ff'], ['#fff'], ['#fff3b0', '#ffd23d', '#ffffff'], ['#ffffff', '#d9fff0']][t]) }; }
const BOW = ['#ff4040', '#ff9a2e', '#ffe03d', '#4fd66a', '#3fb4ff', '#a65cff'];
function trail(t, x, y, to, w = 13) { if (t !== 6) return to.push(puff(t, x, y)); BOW.forEach((c, i) => to.push({ x: x - 2, y: y - 9 + i * 3.6, vx: 0, vy: 0, g: 0, r: w, t: 40, k: 6, col: c })); }
function dot(a) {
  g.globalAlpha = Math.min(1, a.t / 14); g.fillStyle = g.strokeStyle = a.col;
  if (a.k === 6) return g.fillRect(a.x - a.r / 2, a.y + Math.sin(a.t * .3) * 1.5, a.r, 3.8);
  if (a.k === 4) { const r = a.r * 1.5; g.beginPath(); g.moveTo(a.x, a.y + r); g.bezierCurveTo(a.x - r * 2, a.y - r * .4, a.x - r * .7, a.y - r * 1.5, a.x, a.y - r * .4); g.bezierCurveTo(a.x + r * .7, a.y - r * 1.5, a.x + r * 2, a.y - r * .4, a.x, a.y + r); return g.fill(); }
  if (a.k === 5) { const r = a.r * 1.8; g.beginPath(); g.moveTo(a.x + r * .4, a.y - r); g.lineTo(a.x - r * .7, a.y + r * .15); g.lineTo(a.x, a.y + r * .15); g.lineTo(a.x - r * .4, a.y + r); g.lineTo(a.x + r * .7, a.y - r * .2); g.lineTo(a.x, a.y - r * .2); g.closePath(); return g.fill(); }
  if (a.k === 7) { const r = a.r * (.7 + .7 * Math.abs(Math.sin(a.t * .3 + a.r * 9))) * 1.15; g.beginPath(); for (let i = 0; i < 8; i++) { const b = i * Math.PI / 4, q = i % 2 ? r * .28 : r; g.lineTo(a.x + Math.cos(b) * q, a.y + Math.sin(b) * q); } g.closePath(); return g.fill(); }
  if (a.k === 8) { const r = a.r * 1.25 + 1.5, x = a.x + Math.sin(a.t * .25) * 2; g.globalAlpha *= .85; g.beginPath(); g.arc(x, a.y, r, Math.PI, 0); g.lineTo(x + r, a.y + r * 1.3); g.lineTo(x + r / 2, a.y + r * .8); g.lineTo(x, a.y + r * 1.3); g.lineTo(x - r / 2, a.y + r * .8); g.lineTo(x - r, a.y + r * 1.3); g.closePath(); g.fill(); g.fillStyle = '#2d1033'; g.beginPath(); g.arc(x - r * .35, a.y, r * .2, 0, 7); g.arc(x + r * .35, a.y, r * .2, 0, 7); return g.fill(); }
  if (a.k === 2) return g.fillRect(a.x - a.r, a.y - a.r / 2, a.r * 2, a.r * (1 + Math.sin(a.t * .5) * .6));
  g.beginPath(); g.arc(a.x, a.y, a.k === 3 ? a.r * a.t / 26 : a.r, 0, 7); if (a.k === 1) { g.lineWidth = 1.8; g.stroke(); } else g.fill();
}
function bean(x, y, col, o = {}) {
  g.save(); g.translate(x, y); if (o.rot) { g.translate(0, -8); g.rotate(o.rot); g.translate(0, 8); }
  const s = o.sq || 0; g.scale(1 + s, 1 - s);
  const K = o.look || { s: 0, h: 0 }, T = tick0(); behind(g, K, T, col);
  g.fillStyle = g.strokeStyle = '#2d1033'; g.lineWidth = 4; g.lineCap = 'round';
  const r = o.run; g.beginPath(); // gambe
  if (r != null) { g.moveTo(-4, -8); g.lineTo(-4 + Math.sin(r) * 7, -1 - Math.max(0, Math.cos(r)) * 4); g.moveTo(4, -8); g.lineTo(4 - Math.sin(r) * 7, -1 - Math.max(0, -Math.cos(r)) * 4); } else { g.moveTo(-5, -8); g.lineTo(-6, 0); g.moveTo(5, -8); g.lineTo(6, 0); }
  if (o.arms) { g.moveTo(-9, -16); g.lineTo(-13, -40); g.moveTo(9, -16); g.lineTo(13, -40); }
  g.stroke();
  const ob = () => { g.beginPath(); g.roundRect(-11, -31, 22, 26, 11); };
  g.fillStyle = BASE[K.s] || col; ob(); g.fill(); if (K.s) { g.save(); ob(); g.clip(); coat(g, K.s, T); g.restore(); }
  g.strokeStyle = EDGE[K.s] || '#2d1033'; g.lineWidth = 2.5; ob(); g.stroke();
  g.fillStyle = g.strokeStyle = EYE[K.s] || '#2d1033';
  if (o.dead) { g.lineWidth = 2; g.beginPath(); for (const e of [-2, 6]) { g.moveTo(e - 2, -23); g.lineTo(e + 2, -19); g.moveTo(e + 2, -23); g.lineTo(e - 2, -19); } g.stroke(); g.beginPath(); g.arc(2, -13, 2, 0, 7); g.fill(); }
  else { g.beginPath(); g.ellipse(-1, -21, 2.2, 3.4, 0, 0, 7); g.ellipse(6, -21, 2.2, 3.4, 0, 0, 7); g.fill(); if (o.air) { g.beginPath(); g.ellipse(3, -13, 2.5, 3, 0, 0, 7); g.fill(); } }
  front(g, K, T, o.dead); hat(g, K.h, T); g.restore();
}
function lying(x, y, col, look) { bean(x + 15, y - 4, col, { rot: -Math.PI / 2, dead: true, look }); }
function hills(k, base, amp, col, seed) {
  const off = cam.x * k; g.fillStyle = col; g.beginPath(); g.moveTo(-10, 900);
  for (let x = -10; x <= W + 30; x += 14) { const u = (x + off) / 100 + seed; g.lineTo(x, base - amp * (Math.sin(u * .9) + .6 * Math.sin(u * 2.1 + 1) + .5)); }
  g.lineTo(W + 30, 900 + HH); g.lineTo(-10, 900 + HH); g.fill();
}
function sawShape(r, a) { g.save(); g.rotate(a); const n = Math.round(r / 3.2) + 5; g.beginPath(); for (let i = 0; i < n; i++) { const t = i / n * 6.283; g.lineTo(Math.cos(t) * (r + 6), Math.sin(t) * (r + 6)); g.lineTo(Math.cos(t + .26 * 12 / n) * (r - 3), Math.sin(t + .26 * 12 / n) * (r - 3)); } g.closePath(); g.fillStyle = '#fff6ee'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#2d1033'; g.stroke(); g.fillStyle = '#d92d3a'; g.beginPath(); g.arc(0, 0, r * .42, 0, 7); g.fill(); g.stroke(); g.restore(); }

const jam = i => ENG.blocked(C, i) || (lone && body && body.c.h === i); // in solitario conta solo per il disegno
function backdrop(P, zk, ground) {
  g.setTransform(dpr * sc, 0, 0, dpr * sc, 0, 0);
  const sg = g.createLinearGradient(0, 0, 0, ground); sg.addColorStop(0, P.sky[0]); sg.addColorStop(1, P.sky[1]); g.fillStyle = sg; g.fillRect(0, 0, W, HH);
  g.fillStyle = P.sun; g.beginPath(); g.arc(W * .76, ground - 120, Math.min(120, W * .2), 0, 7); g.fill();
  if (zk === 'luna' || zk === 'inferno' || zk === 'circo') for (let i = 0; i < 26; i++) { // stelle, scintille, coriandoli
    const u = (i * 137.5 + (zk === 'luna' ? -cam.x * .04 : Math.sin(clock * .02 + i) * 14 - cam.x * .3)) % W, v = zk === 'luna' ? (i * 61) % ground : zk === 'inferno' ? ground - (i * 47 + clock * 1.4) % ground : (i * 47 + clock * .8) % ground;
    g.fillStyle = zk === 'luna' ? '#fff' : zk === 'inferno' ? '#ffd24a' : ['#d92d3a', '#ffe03d', '#12b5b0'][i % 3]; const z = 1.5 + i % 3; g.fillRect(u < 0 ? u + W : u, v, zk === 'circo' ? z * 2 : z, z);
  }
  hills(.12, ground - 50, 34, P.far, 2); hills(.3, ground - 14, 26, P.mid, 7);
}
function signBox(s) {
    g.font = '700 15px Figtree,sans-serif'; const ls = []; let l = ''; for (const w of s.s.split(' ')) { if ((l + w).length > 26) { ls.push(l.trim()); l = ''; } l += w + ' '; } ls.push(l.trim());
    const h = ls.length * 19 + 16; g.fillStyle = '#2d1033'; g.fillRect(s.x - 3, -60, 6, 60); g.fillStyle = '#fff6ee'; g.beginPath(); g.roundRect(s.x - 112, -118 - h, 224, h, 10); g.fill(); g.fillStyle = '#2d1033'; g.fillRect(s.x - 3, -118, 6, 60); ls.forEach((t, i) => g.fillText(t, s.x, -118 - h + 24 + i * 19));
}
function draw(al) {
  const px = q.x + (p.x - q.x) * al, py = q.y + (p.y - q.y) * al;
  let fx = px; if (mode === 'parade' || mode === 'win') { const t = Math.min(1, Math.max(0, (parade - 30) / 220)), e = t * t * (3 - 2 * t); fx = L.len * (1 - e); }
  if (mode === 'parade' || mode === 'win' || mode === 'homeDead') cam.x = fx; else cam.x = px;
  const portrait = HH > W * 1.1, ground = HH * (mode.startsWith('home') ? (portrait ? .74 : .86) : portrait ? .6 : .72);
  const ty = mode === 'parade' || mode === 'win' ? 0 : Math.min(0, py + 90) * .7; cam.y += (Math.max(ty, -HH * .5) - cam.y) * .08;
  const P = blend(L, cam.x + W * .2); if (night !== !!P.night) { night = !!P.night; document.body.classList.toggle('night', night); }
  const ox = W * .27 - cam.x, oy = ground - cam.y;
  const zk = L.acts[ENG.actAt(L, cam.x)].k; backdrop(P, zk, ground);
  g.save(); g.translate(ox + (Math.random() - .5) * shake, oy + (Math.random() - .5) * shake);
  const x0 = cam.x - W * .3 - 60, x1 = cam.x + W * .8 + 60, vis = (a, b) => b > x0 && a < x1;
  for (const d of deco) if (vis(d.x - 60, d.x + 60)) prop(g, d, P.mid, clock);
  L.haz.forEach((z, i) => {
    if (z.k !== 'crush' || !vis(z.x, z.x + z.w)) return; const prop = jam(i) && !(body && body.c.h === i && body.t < 1);
    let b = -118; if (prop) b = -44; else if (body && body.c.h === i) b = -8 - 36 * body.t; else if ((mode === 'play' || mode === 'home') && p.x > z.x - 34) b = -118 + 100 * Math.min(1, ((p.x - z.x + 34) / 66) ** 2);
    g.fillStyle = '#7a2c66'; g.fillRect(z.x + z.w / 2 - 12, b - 900, 24, 880); g.fillStyle = '#d92d3a'; g.fillRect(z.x - 4, b - 34, z.w + 8, 34); g.fillStyle = '#2d1033'; g.fillRect(z.x - 4, b - 8, z.w + 8, 8);
    g.fillStyle = '#ffe03d'; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(z.x + k * 18, b - 8); g.lineTo(z.x + k * 18 + 8, b - 8); g.lineTo(z.x + k * 18 + 16, b - 34); g.lineTo(z.x + k * 18 + 8, b - 34); g.fill(); }
  });
  L.haz.forEach((z, i) => {
    const off = jam(i);
    if (z.k === 'geyser' && vis(z.x - 40, z.x + 40)) { const near = !off && (mode === 'play' || mode === 'home') ? Math.min(1, Math.max(0, (p.x - z.x + 70) / 55)) : 0, up = 26 + near * 210 + Math.sin(clock * .5) * 5; if (!off) { for (const [w, c, k] of [[17, '#ff5a2c', 1], [10, '#ffb400', .92], [4, '#fff6ee', .8]]) { g.fillStyle = c; g.beginPath(); g.moveTo(z.x - w, 0); g.quadraticCurveTo(z.x - w * .7, -up * k * .7, z.x + Math.sin(clock * .4) * 4, -up * k); g.quadraticCurveTo(z.x + w * .7, -up * k * .7, z.x + w, 0); g.fill(); } } g.fillStyle = '#2d1033'; g.beginPath(); g.moveTo(z.x - 28, 1); g.lineTo(z.x - 17, -9); g.lineTo(z.x + 17, -9); g.lineTo(z.x + 28, 1); g.fill(); return; }
    if (!z.r) return; const o = off ? { x: z.x, y: z.k === 'saw' ? 0 : -z.r } : ENG.round(z, px); if (!vis(o.x - 90, o.x + 90) || (off && z.k === 'bat')) return;
    if (z.up && z.k === 'saw') { g.strokeStyle = P.deep; g.lineWidth = 6; g.beginPath(); g.moveTo(z.x, 0); g.lineTo(z.x, -z.up); g.stroke(); }
    g.save(); g.translate(o.x, o.y); const act = L.acts[ENG.actAt(L, z.x)].k;
    if (z.k === 'saw') sawShape(z.r, off ? .3 : clock * .16); else if (z.k === 'bat') batty(g, clock); else if (z.k === 'stal') icicle(g, '#8fe0c4'); else if (act === 'circo') ball(g, z.r, o.x / z.r); else rock(g, z.r, o.x / z.r, act === 'luna' ? '#aab3e0' : act === 'inferno' ? '#d9483b' : '#5f8f86');
    g.restore();
  });
  // terreno
  const segs = L.segs.filter(s => vis(s.a, s.b)), first = !segs[0] || segs[0].a <= 0;
  if (segs.length) {
    const top = s => s.y; g.fillStyle = P.gr; g.beginPath(); g.moveTo(first ? x0 : segs[0].a, 1500); g.lineTo(first ? x0 : segs[0].a, top(segs[0])); for (const s of segs) { g.lineTo(s.a, s.y); g.lineTo(s.b, s.y); } g.lineTo(segs[segs.length - 1].b, 1500); g.fill();
    g.fillStyle = P.lip; for (const s of segs) if (!s.s) g.fillRect(s === segs[0] && first ? x0 : s.a, s.y, s.b - (s === segs[0] && first ? x0 : s.a) + .5, 9);
    g.fillStyle = P.deep; for (let k = Math.floor(x0 / 150); k * 150 < x1; k++) { const u = ((k * 7919) % 13 + 13) % 13; g.beginPath(); g.ellipse(k * 150 + u * 8, 92 + u * 13, 26 + u * 2, 12 + u, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(k * 150 + 70 - u * 3, 250 + u * 16, 40, 17, 0, 0, 7); g.fill(); }
    g.fillStyle = '#fff6ee'; for (const s of segs) if (s.s) { const n = Math.round((s.b - s.a) / 13), w = (s.b - s.a) / n; g.beginPath(); for (let k = 0; k < n; k++) { g.moveTo(s.a + k * w + 1, s.y); g.lineTo(s.a + (k + .5) * w, s.y - 17); g.lineTo(s.a + (k + 1) * w - 1, s.y); } g.fill(); }
  }
  for (const d of L.pads) if (vis(d.a, d.b)) { const k = p.x > d.a - 10 && p.x < d.b + 60 && !p.g ? 7 : 0; g.fillStyle = '#2d1033'; g.fillRect(d.a + 4, -7, 5, 9); g.fillRect(d.b - 9, -7, 5, 9); g.fillStyle = '#12b5b0'; g.strokeStyle = '#2d1033'; g.lineWidth = 2.5; g.beginPath(); g.roundRect(d.a, -10 - k, d.b - d.a, 9, 4); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); const m = (d.a + d.b) / 2, y = -24 - k - Math.abs(Math.sin(clock * .1)) * 7; g.moveTo(m - 8, y); g.lineTo(m, y - 9); g.lineTo(m + 8, y); g.fill(); }
  for (const d of L.plats) if (vis(d.a, d.b)) { const y = ENG.platY(d, px); g.fillStyle = P.gr; g.strokeStyle = '#2d1033'; g.lineWidth = 2.5; g.beginPath(); g.roundRect(d.a, y, d.b - d.a, 17, 6); g.fill(); g.stroke(); g.fillStyle = P.lip; g.fillRect(d.a + 2, y + 1, d.b - d.a - 4, 6); }
  for (const c of L.ceils) if (vis(c.a, c.b)) { g.fillStyle = P.gr; g.fillRect(c.a, c.y - 900, c.b - c.a, 900); g.fillStyle = '#fff6ee'; g.beginPath(); for (let x = c.a; x < c.b - 6; x += 13) { g.moveTo(x, c.y); g.lineTo(x + 6.5, c.y + 15); g.lineTo(x + 13, c.y); } g.fill(); }
  for (const z of L.haz) if (z.k === 'door' && vis(z.plate - 40, z.x + 20)) {
    const open = ENG.doorOpen(z, C) && !(body && body.t < 1 && body.c === C[C.length - 1] && Math.abs(body.c.x - z.plate) < 30);
    g.fillStyle = open ? '#a7e34b' : '#d92d3a'; g.fillRect(z.plate - 26, open ? -3 : -7, 52, 8); const b = open ? -150 : 0; g.fillStyle = '#7a2c66'; g.fillRect(z.x, b - 900, 16, 900); g.fillStyle = open ? '#a7e34b' : '#ffe03d'; g.fillRect(z.x, b - 26, 16, 8); g.fillRect(z.x, b - 60, 16, 8);
  }
  g.textAlign = 'center';
  if (!mode.startsWith('home')) for (const s of L.signs) if (vis(s.x - 180, s.x + 180)) { // cartelli
signBox(s); }
  // traguardo
  if (vis(L.len - 60, L.len + 120)) { g.fillStyle = '#fff6ee'; g.fillRect(L.len, -150, 8, 150); for (let a = 0; a < 6; a++) for (let b = 0; b < 4; b++) { g.fillStyle = (a + b) % 2 ? '#fff6ee' : '#2d1033'; g.fillRect(L.len + 8 + a * 13, -150 + b * 13 + Math.sin(clock * .1 + a) * 3, 13, 13); } }
  // caduti
  C.forEach((c, i) => {
    if (!vis(c.x - 50, c.x + 50) || (body && body.c === c && body.t < 1)) return; const py2 = c.h < 0 ? c.y : L.haz[c.h].k === 'saw' ? -L.haz[c.h].r + 4 : L.haz[c.h].k === 'crush' ? 0 : L.haz[c.h].k === 'geyser' ? -8 : L.haz[c.h].k === 'bat' ? -6 : -2 * L.haz[c.h].r + 5, col = skin(who[i]), k = unk(c.k), z = c.h >= 0 && L.haz[c.h];
    if (z && z.k === 'crush') bean(c.x, 0, col, { arms: true, dead: true, look: k }); else lying(c.x, py2, col, k);
    if (group) { g.font = '700 13px Figtree,sans-serif'; g.fillStyle = '#fff6ee'; g.strokeStyle = '#2d1033'; g.lineWidth = 4; g.lineJoin = 'round'; const ny = py2 - 24 - (z && z.k === 'crush' ? 80 : 0); g.strokeText(who[i], c.x, ny); g.fillText(who[i], c.x, ny); }
    if ((mode === 'parade' || mode === 'win') && c.x > cam.x - W * .1) { const up = Math.min(150, (c.x - cam.x + W * .1) * .5) + Math.sin(clock * .08 + i) * 6; g.globalAlpha = .85; bean(c.x + Math.sin(clock * .05 + i) * 8, c.y - 24 - up, '#ffffff', { run: clock * .2, look: k && { s: 0, h: k.h } }); g.strokeStyle = '#ffe03d'; g.lineWidth = 3; g.beginPath(); g.ellipse(c.x + Math.sin(clock * .05 + i) * 8, c.y - 62 - up, 10, 3.5, 0, 0, 7); g.stroke(); g.globalAlpha = 1; }
  });
  if (body && body.t < 1) { const t = body.t, x = body.x + (body.tx - body.x) * t, y = body.y + (body.ty - body.y) * t - Math.sin(t * Math.PI) * 46; bean(x, y, skin(body.n), { rot: -t * Math.PI * 2.5, dead: true, look: unk(body.c.k) }); }
  if (lone && body && body.t >= 1) { const z = L.haz[body.c.h], k = look; if (z && z.k === 'crush') bean(body.tx, 0, skin(name), { arms: true, dead: true, look: k }); else lying(body.tx, z && z.k === 'saw' ? 4 - z.r : z && z.r && z.k !== 'bat' ? 5 - 2 * z.r : body.ty, skin(name), k); }
  if (mode === 'play' || mode === 'home' || mode === 'menu' && !body || lone && !body || mode === 'parade' || mode === 'win') bean(px, py + 1, skin(name), { run: p.g ? px * .075 : 1.2, sq: squash, air: !p.g, look });
  parts.forEach(dot); g.globalAlpha = 1;
  if (P.dark > .01) { // buio: luce intorno a chi corre e ai caduti
    const q3 = 4, lw = Math.ceil(W / q3), lh = Math.ceil(HH / q3); if (lc.width !== lw || lc.height !== lh) { lc.width = lw; lc.height = lh; }
    lg.globalCompositeOperation = 'source-over'; lg.clearRect(0, 0, lw, lh); lg.fillStyle = `rgba(4,14,16,${.93 * P.dark})`; lg.fillRect(0, 0, lw, lh); lg.globalCompositeOperation = 'destination-out';
    const lamp = (x, y, r) => { x = (x + ox) / q3; y = (y + oy) / q3; r /= q3; const l = lg.createRadialGradient(x, y, r * .3, x, y, r); l.addColorStop(0, '#000'); l.addColorStop(1, '#0000'); lg.fillStyle = l; lg.fillRect(x - r, y - r, r * 2, r * 2); };
    lamp(px + 50, py - 20, 215); for (const c of C) if (vis(c.x - 130, c.x + 130)) lamp(c.x, c.y - 20, 130); L.haz.forEach((z, i) => { if (z.k === 'bat' && !jam(i)) { const o = ENG.round(z, px); lamp(o.x, o.y, 50); } });
    g.drawImage(lc, -ox, -oy, lw * q3, lh * q3);
  }
  for (const a of pops) { g.globalAlpha = Math.min(1, a.t / 16); g.font = '800 17px Figtree,sans-serif'; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = '#2d1033'; g.strokeText(a.s, a.x, a.y); g.fillStyle = '#ffe03d'; g.fillText(a.s, a.x, a.y); } g.globalAlpha = 1;
  g.restore();
  if (mode === 'play' && zk === 'inferno') { g.fillStyle = '#ffffff55'; for (let i = 0; i < 9; i++) g.fillRect(W - (clock * 17 + i * 211) % (W + 120), (i * 97) % ground, 60 + i * 7, 2); }
  if (actT && mode === 'play') { // titolo del mondo
    const a = big, e = Math.min(1, Math.max(0, (110 - actT) / 12) + (a.n.endsWith('km') ? 1 : 0)), z = portrait ? 34 : 40; g.globalAlpha = Math.min(1, actT / 20); g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = '#2d1033'; g.lineWidth = 8; const y = ground * .36 - (1 - e) * 40;
    g.font = `400 ${z}px "Bowlby One",Impact,sans-serif`; g.strokeText(a.n, W / 2, y); g.fillStyle = '#ffe03d'; g.fillText(a.n, W / 2, y);
    if (a.d) { g.font = '800 18px Figtree,sans-serif'; g.lineWidth = 5; g.strokeText(a.d, W / 2, y + 28); g.fillStyle = '#fff6ee'; g.fillText(a.d, W / 2, y + 28); } g.globalAlpha = 1; }
  if (mode === 'play') { if (lone) $('n').textContent = metres() + ' m'; $('fill').style.width = Math.min(100, lone ? metres() / 50 : p.x / L.len * 100) + '%'; }
}
function frame(t) {
  const dt = Math.min(100, t - last || 0); last = t;
  if (co) { coFrame(dt); if (co && co.roll) { drawDuo(); return requestAnimationFrame(frame); } }
  if (mode !== 'menu') { acc += dt * .06 * rate(); while (acc >= 1) { acc--; tick(); } }
  if (im) drawImp(mode === 'imp' ? acc : 1); else draw(mode === 'play' || mode === 'home' ? acc : 1); showcase(); requestAnimationFrame(frame);
}
// ---------- L'Impossibile ----------
let im = null;
const ALDILA = { gr: '#2a1550', lip: '#a87bff', deep: '#1c0d38', mid: '#6b4bb0', far: '#4a2f8c' };
const impOld = () => Object.assign({ b: 0, n: 0, w: 0, r: 0 }, store.get('imp')), impPct = s => Math.min(100, Math.floor(s.x / IMP.L.len * 100)), prove = n => n === 1 ? '1 tentativo' : n + ' tentativi', BEFFE = ['Di nuovo tu?', 'Ti aspettavo.', 'Quasi. Ma anche no.', 'Mia nonna salta meglio.', 'Vuoi una mano? Ne ho tante.', 'Posto in prima fila, fossa 12.', 'Che peccato. Per te.', 'Io ho tutta l’eternità.', 'Il dito ti trema?', 'Prendo il caffè, fai con calma.', 'Questa la racconto in giro.', 'Eri così giovane.', 'Il tasto è lo schermo. Tutto.', 'Riposa in pace. Due secondi.', 'Ti avevo avvisato dal nome.', 'La campana suonava per te.'];
function impossible(won) { // la schermata di presentazione
  audio(); mode = 'menu'; const o = impOld();
  $('xH').textContent = won ? 'L’hai battuta!' : 'L’Impossibile';
  $('xP').textContent = won === 2 ? 'Ma era un allenamento. Adesso tutto di fila, dal cimitero.' : won ? 'La Morte è caduta al tentativo ' + o.n + '. Non è da tutti.' : 'Sette prove di fila, una vita sola. Quando suona la campana la gravità si ribalta e cade tutto. In fondo c’è La Morte: battila e questa skin è tua.';
  $('xR').textContent = o.w ? 'Battuta la prima volta al tentativo ' + o.w + '.' : o.n ? 'Record ' + o.b + '%, dopo ' + prove(o.n) + '.' : 'Il nome non è uno scherzo.';
  $('xC').hidden = !o.n; $('xT').hidden = !o.n;
  $('xL').replaceChildren(...IMP.SEC.map((a, i) => { const b = document.createElement('button'); b.textContent = i + 1; b.disabled = i > o.r; b.setAttribute('aria-label', 'Allenati su: ' + (i > o.r ? 'prova ancora da raggiungere' : a.n)); b.onclick = () => impGo(i, true); return b; }));
  show('pImp');
}
// quello che cade quando suona la campana
const impStuff = () => { const o = []; for (let i = 0, x = 120; x < IMP.L.len + 600; i++, x += 74 + i * 37 % 60) o.push({ x, y: 0, vy: 0, i, k: i % 4 }); return o; };
function impGo(from = 0, train = false) {
  audio(); group = lone = false; const o = impOld(), s = IMP.start(IMP.L, from);
  if (!train) { o.n++; store.set('imp', o); }
  im = { s, q: { x: s.x, y: s.y }, from, train, o, B: impStuff(), hold: false, tap: false, ang: 0, fl: 1, punch: 0, flash: 0, end: 0, win: 0, cnt: 0, secT: 100, bell: 99, look: worn(), top: false, pal: from, palT: 1, why: '' };
  parts = []; pops = []; shake = 0; acc = 0;
  hidePanels(); mode = 'imp'; if (document.activeElement) document.activeElement.blur(); $('home').hidden = true; $('hud').hidden = false; night = true; document.body.classList.add('night');
  const m = o.b ? [document.createElement('i')] : []; if (m[0]) m[0].style.left = o.b + '%'; $('marks').replaceChildren(...m); impHud(); if (mus) { mus.volume(snd ? 0 : 1); mus.rise(); impMus(); }
}
const impMus = () => { if (mus) { mus.world(IMP.SEC[im.s.sec].w); mus.level = 2 + (im.s.sec > 2); } };
const impHud = () => { const k = impPct(im.s) + '%'; if ($('fill').style.width !== k || im.s.t < 2) { $('n').textContent = k; $('fill').style.width = k; } };
const dong = () => { [[130, 1.6, .2], [196, 1.2, .12], [311, .9, .08], [523, .5, .05]].forEach(a => tone(a[0], a[1], 'sine', a[2])); };
function impPause() { if (im.win || !im) return; mode = 'menu'; im.hold = false; if (mus) mus.volume(snd ? 0 : .25); $('mInfo').textContent = (im.train ? 'Allenamento' : 'L’Impossibile') + ': sei al ' + impPct(im.s) + '%. Record ' + im.o.b + '%, ' + prove(im.o.n) + '.'; show('pMenu'); }
function impResume() { hidePanels(); mode = 'imp'; acc = 0; im.cnt = im.end ? 0 : 75; if (mus) mus.volume(snd ? 0 : 1); }
function impFall() { // la gravita' vale per tutto
  const s = im.s, H = IMP.H, d = im.win > 60 ? -1 : s.d; for (const b of im.B) {
    const to = d > 0 ? 0 : -H; if (Math.abs(b.x - s.x) > 1100) { b.y = to; b.vy = 0; continue; } if (b.y === to && !b.vy) continue;
    b.vy += d * (.75 + b.i % 5 * .16); b.y += b.vy; if (d > 0 ? b.y >= 0 : b.y <= -H) { b.y = to; if (Math.abs(b.vy) > 5) { b.vy *= -.3; parts.push({ x: b.x, y: to - d * 6, vx: Math.random() * 3 - 1.5, vy: -d * 2, g: 0, r: 4, col: '#fff6ee', t: 14 }); } else b.vy = 0; }
  }
}
function impTick() {
  fxTick(); im.punch *= .88; im.flash *= .9; im.bell++; if (im.secT) im.secT--; const s = im.s, o = IMP.SEC[s.sec];
  const goal = o.rot && !calm && s.d < 0 ? Math.PI : 0; im.ang += (goal - im.ang) * .14; im.fl += (s.d - im.fl) * .25; impFall();
  im.q = { x: s.x, y: s.y }; if (im.cnt) { im.cnt--; im.tap = false; return; }
  if (im.win) { const w = im.win; if (w < 40) s.x += 3.4 * (1 - w / 40); if (w === 60) { im.bell = 0; im.flash = 1; shake = calm ? 0 : 20; dong(); setTimeout(dong, 180); } if (w > 60 && w % 9 === 0 && w < 190) { tone(mus ? mus.chord((w / 9 | 0) % 6) : 440, .25, 'triangle', .1); if (!calm) burst(s.x + Math.random() * 260, -40 - Math.random() * 200, pick(BOW), 14, 7); } if (++im.win > 270) impWin(); return; }
  if (im.end) { im.end++; if (im.end > 80 || im.tap && im.end > 22) impGo(im.train ? s.sec : 0, im.train); return; }
  const was = s.sec, tap = im.tap; IMP.step(s, tap, im.hold, IMP.L); im.tap = false; impHud();
  if (s.did === 'jump') { sfx('jump', o.w); squash = -.25; bump('salti'); } else if (s.did === 'land') { squash = .25; sfx('land', 8); }
  else if (s.did === 'flip' || s.did === 'portal') { im.bell = 0; dong(); if (s.did === 'flip') { sfx('jump', o.w); bump('salti'); } else { im.punch = 1; im.flash = .8; } shake = calm ? 0 : s.did === 'flip' ? 3 : 8; }
  else if (s.did === 'mode') { im.punch = 1; tone(700, .2, 'sine', .12, 1000); }
  if (s.sec !== was) { im.punch = 1.4; im.flash = 1; im.secT = 110; im.pal = was; im.palT = 0; impMus(); if (!im.train && s.sec > im.o.r) { im.o.r = s.sec; store.set('imp', im.o); } [0, 7, 12].forEach((x, i) => tone(262 * 2 ** (x / 12), .3, 'triangle', .1, undefined, i * .07)); }
  im.palT = Math.min(1, im.palT + .03);
  const t = cur('t'); if (t && s.t % 3 === 0) trail(t, s.x - 10, s.y + s.d * 5, parts);
  if (s.dead) impDie(); else if (s.won) { im.win = 1; im.flash = 1; if (mus) mus.finale(8); }
}
const impSend = () => { if (ONLINE.on && store.get('chi')) enroll().then(ok => ok && ONLINE.sync()).catch(() => {}); };
function impDie() {
  const s = im.s, k = impPct(s), o = im.o; im.end = 1; im.hold = false; shake = calm ? 0 : 13; burst(s.x, s.y, '#ffe03d', 26, 8); burst(s.x, s.y, '#fff6ee', 14, 6); tone(300, .3, 'sawtooth', .1, 45); tone(80, .25, 'square', .1, 30, .04); if (mus) mus.sink(); if (navigator.vibrate) try { navigator.vibrate(50); } catch {}
  im.why = pick(BEFFE.filter(b => b !== o.t)); o.t = im.why; im.soul = { x: s.x, y: s.y };
  if (!im.train) { im.top = k > o.b; o.b = Math.max(o.b, k); if (im.top) o.a = o.n; me.dead++; died('imp'); quest('cento', me.dead >= 100); playedToday(); gained = 0; earn(Math.floor(k / 20)); saveMe(); flushNews(); if (im.top && k > 9) [0, 4, 7, 12].forEach((x, i) => tone(392 * 2 ** (x / 12), .2, 'triangle', .11, undefined, .25 + i * .08)); }
  store.set('imp', o); if (im.top) impSend();
}
function impWin() {
  const o = im.o, t = im.train; if (!t) { const first = !o.w; o.b = 100; if (first) o.w = o.n; store.set('imp', o); gained = 0; quest('imp'); playedToday(); earn(first ? 300 : 50); saveMe(); flushNews(); if (first) impSend(); }
  im.win = 271; im.over = true; impossible(t ? 2 : 1);
}
$('bImp').onclick = () => impossible(); $('xNo').onclick = home; $('xGo').onclick = () => impGo(); $('xB').onclick = () => { im = null; board = 'imp'; ranking(); };
$('xC').onclick = () => { const o = impOld(); copy($('xC'), 'L’IMPOSSIBILE, Morto per te\n' + (o.w ? '🏆 Ho fatto cadere La Morte al tentativo ' + o.w : '💀 Arrivo al ' + o.b + '% dopo ' + prove(o.n)) + '\nLa gravità si ribalta e in fondo c’è lei. Tu dove arrivi?'); };
function impBadge() { const o = impOld(); $('hI').textContent = o.w ? 'Battuto!' : o.n ? 'Sei al ' + o.b + '%' : 'Nuovo'; }

function impHills(px, k, base, amp, col, seed, d, x0, x1) { g.fillStyle = col; g.beginPath(); const far = base + d * 900; g.moveTo(x0, far); for (let x = x0; x <= x1 + 16; x += 16) { const u = (x - px * (1 - k)) / 100 + seed; g.lineTo(x, base - d * amp * (Math.sin(u * .9) + .6 * Math.sin(u * 2.1 + 1) + .5)); } g.lineTo(x1 + 16, far); g.fill(); }
// una mano che esce da terra e cerca chi corre
function impHand(x, d, px, T) {
  const near = Math.max(0, 1 - Math.abs(px + 30 - x) / 190), w = Math.sin(T * .09 + x) * 3 - near * 5, h = 19 + near * 6 + Math.sin(T * .13 + x * 2) * 2, o = 1 + near * .25; g.save(); g.translate(x, d > 0 ? 0 : -IMP.H); g.scale(1, d); g.lineCap = g.lineJoin = 'round';
  g.beginPath(); g.moveTo(-2.5, 6); g.lineTo(w - 2, -h + 5); g.moveTo(3, 6); g.lineTo(w + 2.5, -h + 5); for (let i = 0; i < 4; i++) { const a = (i - 1.5) * 4.2 * o; g.moveTo(w + (i - 1.5) * 2.6, -h + 2); g.lineTo(w + a, -h - 6); g.lineTo(w + a * 1.25, -h - (12 - (i % 3 ? 0 : 2))); } g.moveTo(w - 4, -h + 5); g.lineTo(w - 10 * o, -h - 1);
  g.strokeStyle = '#2d1033'; g.lineWidth = 6.5; g.stroke(); g.strokeStyle = '#fff6ee'; g.lineWidth = 3; g.stroke(); g.restore();
}
function impBell(k, a) { g.save(); g.scale(k, k); g.rotate(a); g.lineWidth = 3; g.strokeStyle = '#2d1033'; g.fillStyle = '#b8741a'; g.beginPath(); g.arc(-a * 12, 17, 5.5, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#ffd23d'; g.beginPath(); g.moveTo(-20, 14); g.quadraticCurveTo(-12, 6, -12, -6); g.quadraticCurveTo(-11, -20, 0, -20); g.quadraticCurveTo(11, -20, 12, -6); g.quadraticCurveTo(12, 6, 20, 14); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff3a8'; g.beginPath(); g.ellipse(-5, -8, 2, 7, .15, 0, 7); g.fill(); g.beginPath(); g.arc(0, -23, 3.5, 0, 7); g.stroke(); g.restore(); }
function impVeil(x, c) { const H = IMP.H, v = g.createLinearGradient(x - 26, 0, x + 26, 0); v.addColorStop(0, c + '00'); v.addColorStop(.5, c + '99'); v.addColorStop(1, c + '00'); g.fillStyle = v; g.fillRect(x - 26, -H, 52, H); }
function impBall(x, y, col, T, i) { const w = Math.sin(T * .1 + i) * 2.5; g.fillStyle = col; g.strokeStyle = '#2d1033'; g.lineWidth = 2; g.beginPath(); g.ellipse(x + w, y, 9.5, 11.5, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#ffffffb0'; g.beginPath(); g.ellipse(x + w - 3.5, y - 4, 2.2, 3.4, .5, 0, 7); g.fill(); }
function impThing(k, col, lit, T) { // la roba del cimitero, appoggiata a terra: cade con te
  g.fillStyle = g.strokeStyle = col; g.lineWidth = 3; if (k === 0 || lit) { g.beginPath(); g.arc(0, -25, 5, 0, 7); g.stroke(); g.fillRect(-8, -4, 16, 4); g.fillRect(-7, -22, 14, 3); g.fillStyle = '#ffd23d'; g.fillRect(-5.5, -19, 11, 15); g.fillStyle = '#fff6d8'; g.beginPath(); g.ellipse(0, -10, 2.6, 5 + Math.sin(T * .3) * 1, 0, 0, 7); g.fill(); return; }
  if (k === 1) { g.beginPath(); g.roundRect(-10, -26, 20, 28, [10, 10, 0, 0]); g.fill(); } else if (k === 2) { g.fillRect(-11, -20, 22, 20); g.fillStyle = '#ffffff2e'; g.fillRect(-11, -14, 22, 2.5); g.fillRect(-11, -7, 22, 2.5); } else { g.beginPath(); g.moveTo(-9, -13); g.lineTo(9, -13); g.lineTo(6, 0); g.lineTo(-6, 0); g.fill(); g.fillRect(-1.5, -24, 3, 12); g.beginPath(); g.arc(0, -26, 5, 0, 7); g.fill(); } }
function impSkull(r, T, i) { g.save(); g.fillStyle = '#6fe8ff'; g.beginPath(); for (let k = 0; k <= 10; k++) { const a = Math.PI + k / 10 * Math.PI, q = r * (k % 2 ? 1.65 + .2 * Math.sin(T * .3 + k + i) : 1.1); g.lineTo(Math.cos(a) * q * .85, Math.sin(a) * q); } g.closePath(); g.globalAlpha = .75; g.fill(); g.globalAlpha = 1; const k = r / 14; g.scale(k, k); g.fillStyle = '#fff6ee'; g.strokeStyle = '#2d1033'; g.lineWidth = 3 / k; g.beginPath(); g.moveTo(-8, 14); g.lineTo(-8, 8); g.arc(0, -1, 14, 2.4, .74); g.lineTo(8, 14); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#2d1033'; g.beginPath(); g.ellipse(-6, 0, 4, 4.6, 0, 0, 7); g.ellipse(5, 0, 4, 4.6, 0, 0, 7); g.fill(); g.fillRect(-4, 9, 1.8, 5); g.fillRect(2, 9, 1.8, 5); g.fillStyle = '#ff3b5c'; g.beginPath(); g.arc(-7, 0, 1.6, 0, 7); g.arc(4, 0, 1.6, 0, 7); g.fill(); g.restore(); }
function impScythe(T) { g.save(); g.rotate(-T * .32); g.lineCap = 'round'; g.strokeStyle = '#2d1033'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 24); g.lineTo(0, -18); g.stroke(); g.strokeStyle = '#b98b4a'; g.lineWidth = 3.5; g.stroke(); g.fillStyle = '#eef6ff'; g.strokeStyle = '#2d1033'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-3, -20); g.quadraticCurveTo(20, -26, 27, -2); g.quadraticCurveTo(14, -13, -2, -11); g.closePath(); g.fill(); g.stroke(); g.restore(); }
function impTomb(x, w, y0, y1, d) { // una lapide lunga, da terra (d = 1) o dall'aldila'
  g.save(); g.translate(x + w / 2, d > 0 ? y0 : y1); g.scale(1, d); const h = y1 - y0; g.fillStyle = d > 0 ? '#8d86ad' : '#7655c4'; g.strokeStyle = '#2d1033'; g.lineWidth = 3; g.beginPath(); g.roundRect(-w / 2, 0, w, h + 12, [Math.min(w / 2, h * .8), Math.min(w / 2, h * .8), 0, 0]); g.fill(); g.stroke(); g.fillStyle = '#2d103338'; g.fillRect(w / 2 - 9, Math.min(18, h * .5), 6, h);
  if (h > 34) { g.fillStyle = '#2d1033'; g.fillRect(-2, 11, 4, 20); g.fillRect(-7, 16, 14, 4); } g.fillStyle = '#2d103355'; for (let y = 48; y < h - 6; y += 22) g.fillRect(-9 + y % 3 * 2, y, 14, 3); g.restore();
}
function drawImp(al) {
  const s = im.s, o = IMP.SEC[s.sec], H = IMP.H, px = im.q.x + (s.x - im.q.x) * al, py = im.q.y + (s.y - im.q.y) * al, T = calm ? 20 : clock, a = LOOK[IMP.SEC[im.pal].w], b = LOOK[o.w], t = im.palT, P = {}; for (const k of ['sun', 'far', 'mid', 'gr', 'lip', 'deep']) P[k] = mix(a[k], b[k], t); const sky = [0, 1].map(k => mix(a.sky[k], b.sky[k], t));
  const z = Math.min(1.12, HH / (H + 118)), cy = HH * (HH > W * 1.1 ? .47 : .54), bx = W * .27, zz = z * (1 + (calm ? 0 : im.punch * .06)), turn = Math.abs(Math.sin(im.ang)) > .02, rx = turn ? Math.hypot(W, HH) / z : W * .85 / z;
  const mx = px + (W / 2 - bx) / zz, x0 = mx - rx, x1 = mx + rx, vis = (u, v) => v > x0 && u < x1, X = x => bx + (x - px) * z;
  g.setTransform(dpr * sc, 0, 0, dpr * sc, 0, 0); g.fillStyle = P.gr; g.fillRect(0, 0, W, HH);
  g.save(); g.translate(W / 2 + (Math.random() - .5) * shake, cy + (Math.random() - .5) * shake); g.rotate(im.ang + (o.boss && !calm ? Math.sin(T * .02) * .03 : 0)); g.scale(zz, zz); g.translate(-mx, H / 2);
  // sotto il mondo dei vivi, sopra l'aldila' a testa in giu'
  const sg = g.createLinearGradient(0, -H, 0, 0); sg.addColorStop(0, '#3a1d78'); sg.addColorStop(.42, sky[0]); sg.addColorStop(1, sky[1]); g.fillStyle = sg; g.fillRect(x0, -H, x1 - x0, H);
  g.save(); g.beginPath(); g.rect(x0, -H, x1 - x0, H); g.clip(); g.fillStyle = P.sun; g.globalAlpha = .8; g.beginPath(); g.arc(mx + W * .2, -78, 62, 0, 7); g.fill(); g.globalAlpha = 1;
  impHills(px, .12, -34, 24, P.far, 2, 1, x0, x1); impHills(px, .12, -H + 30, 20, ALDILA.far, 5, -1, x0, x1); impHills(px, .3, -8, 17, P.mid, 7, 1, x0, x1); impHills(px, .3, -H + 6, 15, ALDILA.mid, 3, -1, x0, x1); g.restore();
  for (let k = Math.floor(x0 / 170); k * 170 < x1; k++) { const v = ((k * 7) % 3 + 3) % 3, pal = IMP.L.xs.findLastIndex(x => x <= k * 170); prop(g, { x: k * 170 + 40, k: IMP.SEC[Math.max(0, pal)].w, v }, P.mid, T); g.save(); g.translate(0, -H); g.scale(1, -1); prop(g, { x: k * 170 + 120, k: 'cimitero', v: (v + 1) % 3 }, ALDILA.mid, T); g.restore(); }
  for (const c of im.B) if (vis(c.x - 40, c.x + 40)) { const u = -c.y / H, lit = o.dark && c.i % 3 === 0; g.save(); g.translate(c.x, c.y); g.rotate(Math.PI * u + Math.sin(Math.PI * u) * (c.i % 2 ? 2.6 : -2.6)); if (lit || c.k === 0) glow(g, 0, -12, 30, '#ffd23d', .7); impThing(c.k, u > .5 ? ALDILA.far : P.deep, lit, T); g.restore(); }
  if (o.boss) { g.restore(); impReaper(cy, z, T); g.save(); g.translate(W / 2 + (Math.random() - .5) * shake, cy + (Math.random() - .5) * shake); g.rotate(im.ang + (!calm ? Math.sin(T * .02) * .03 : 0)); g.scale(zz, zz); g.translate(-mx, H / 2); }
  IMP.L.xs.forEach((x, i) => { if (i && vis(x - 40, x + 40)) impVeil(x, LOOK[IMP.SEC[i].w].lip); }); if (vis(IMP.L.len - 90, IMP.L.len + 360)) { glow(g, IMP.L.len + 170, -H / 2, 190, '#ffe98a', .8);  }
  for (const e of IMP.L.ev) if (vis(e[0] - 60, e[0] + 60)) {
    if (e[1] === 'd') { impVeil(e[0], '#ffd23d'); const gone = e[0] <= s.x, r = gone ? im.bell : 99; if (r < 40) for (let k = 0; k < 3; k++) { const q = 30 + (r - k * 6) * 5; if (q > 30) { g.strokeStyle = '#ffe98a'; g.globalAlpha = Math.max(0, 1 - q / 210); g.lineWidth = 5; g.beginPath(); g.arc(e[0], -H / 2, q, 0, 7); g.stroke(); } } g.globalAlpha = 1; g.save(); g.translate(e[0], -H / 2); impBell(1.7, r < 60 ? Math.sin(r * .45) * .7 * (1 - r / 60) : Math.sin(T * .06) * .08); g.restore(); }
    else { impVeil(e[0], '#ff8fc4'); g.font = '400 17px "Bowlby One",Impact,sans-serif'; g.textAlign = 'center'; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = '#2d1033'; g.fillStyle = '#ffe03d'; const w = e[1] === 'g' ? 'CADI' : 'SALTA'; g.strokeText(w, e[0], -H / 2); g.fillText(w, e[0], -H / 2); }
  }
  if (o.boss && vis(IMP.L.len - 60, IMP.L.len + 260)) { const w = im.win, r = w > 60 ? w - 60 : 0; g.save(); g.translate(IMP.L.len + 170, -H / 2 - 18); if (r) for (let k = 0; k < 4; k++) { const q = (r * 6 + k * 70) % 280; g.strokeStyle = '#ffe98a'; g.globalAlpha = Math.max(0, 1 - q / 280) * Math.max(0, 1 - r / 150); g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 60 + q, 0, 7); g.stroke(); } g.globalAlpha = 1; g.fillStyle = '#2d1033'; g.fillRect(-3, -H / 2 + 18, 6, 80); impBell(3.4, r ? Math.sin(r * .22) * .6 * Math.max(.12, 1 - r / 150) : Math.sin(T * .05) * .05); g.restore(); }
  // i due terreni
  for (const [d, q] of [[1, P], [-1, ALDILA]]) { g.save(); if (d < 0) { g.translate(0, -H); g.scale(1, -1); } g.fillStyle = q.gr; g.fillRect(x0, 0, x1 - x0, 1200); g.fillStyle = q.lip; g.fillRect(x0, 0, x1 - x0, 8); g.fillStyle = q.deep; for (let k = Math.floor(x0 / 150); k * 150 < x1; k++) { const u = ((k * 7919) % 13 + 13) % 13; g.beginPath(); g.ellipse(k * 150 + u * 8, 62 + u * 9, 26 + u * 2, 12 + u, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(k * 150 + 70 - u * 3, 200 + u * 16, 40, 17, 0, 0, 7); g.fill(); } g.restore(); }
  for (const h of IMP.L.hz) { if (h[1] > x1 + 900) break; if (h[1] < x0 - 300) continue;
    if (h[0] === 's') { const w = h[3] * 14; if (!vis(h[1] - w, h[1] + w)) continue; for (let k = 0; k < h[3]; k++) { const x = IMP.tooth(h, k); if (vis(x - 20, x + 20)) impHand(x, h[2], px, T); } }
    else if (h[0] === 'p') { if (vis(h[1], h[1] + h[2])) impTomb(h[1], h[2], h[3], h[4], h[3] <= -H ? -1 : 1); }
    else if (h[0] === 'r') { if (!vis(h[1] - 50, h[1] + 50)) continue; g.save(); g.translate(h[1], IMP.sawY(h, px)); if (h[4]) { g.scale(h[3] / 14, h[3] / 14); batty(g, T + h[1]); } else impSkull(h[3], T, h[1]); g.restore(); }
    else { const x = IMP.bladeX(h, px); if (!vis(x - 40, x + 40)) continue; g.save(); g.translate(x, h[2] > 0 ? -20 : -H + 20); glow(g, 0, 0, 40, '#a87bff', .8); impScythe(T); g.restore(); }
  }
  if (im.soul) { const e = im.end; g.save(); g.globalAlpha = Math.max(0, .9 - e / 80); g.translate(im.soul.x + Math.sin(e * .12) * 8, im.soul.y - e * 1.3 * s.d); g.scale(1 + e / 90, (1 + e / 90) * s.d); glow(g, 0, 0, 30, '#ffffff', .6); bean(0, 15, '#ffffff', { look: { s: 0, h: im.look.h }, air: true, arms: true }); g.restore(); }
  if (!im.end) { g.save(); g.translate(px, py); const fly = s.m === 'v'; if (fly) { g.strokeStyle = '#2d1033'; g.lineWidth = 1.6; [[-13, -38, '#ff5a7a'], [13, -38, '#5fd0ff'], [0, -47, '#ffe03d']].forEach((v, i) => { const dy = v[1] - (im.hold ? 5 : 0); g.beginPath(); g.moveTo((i - 1) * 4, -10); g.lineTo(v[0], dy + 11); g.stroke(); impBall(v[0], dy, v[2], T, i * 2); }); g.rotate(Math.max(-.35, Math.min(.35, s.vy * .05))); } g.scale(1, Math.abs(im.fl) < .15 ? .15 : im.fl); glow(g, 0, 0, 30, '#ffffff', .4); bean(0, 15, '#ffe03d', { look: im.look, run: s.g ? px * .075 : 1.2, air: !s.g, arms: fly, sq: squash }); if (s.m === 'g' && !im.win) { g.translate(15, -4); impBell(.5, im.bell < 30 ? Math.sin(im.bell * .7) * .8 : Math.sin(px * .08) * .15); } g.restore(); }
  for (const c of parts) dot(c); g.globalAlpha = 1; g.restore();
  if (o.dark) { // buio: fanno luce chi corre e le lanterne
    const q3 = 4, lw = Math.ceil(W / q3), lh = Math.ceil(HH / q3); if (lc.width !== lw || lc.height !== lh) { lc.width = lw; lc.height = lh; } const Y = y => cy + (y + H / 2) * z;
    lg.globalCompositeOperation = 'source-over'; lg.clearRect(0, 0, lw, lh); lg.fillStyle = `rgba(6,3,16,${.95 * t * (im.end ? .55 : 1)})`; lg.fillRect(0, 0, lw, lh); lg.globalCompositeOperation = 'destination-out'; const lamp = (x, y, r) => { x /= q3; y /= q3; r = r * z / q3; const k = lg.createRadialGradient(x, y, r * .4, x, y, r); k.addColorStop(0, '#000'); k.addColorStop(1, '#0000'); lg.fillStyle = k; lg.fillRect(x - r, y - r, r * 2, r * 2); };
    lamp(X(px + 60), Y((py - H / 2) / 2), 215); for (const c of im.B) if (c.i % 3 === 0 && vis(c.x - 130, c.x + 130)) lamp(X(c.x), Y(c.y * .9 - 14), 125 + Math.sin(T * .1 + c.i) * 8); g.drawImage(lc, 0, 0, W, HH);
  }
  if (o.boss) { const v = g.createLinearGradient(0, 0, 0, 130); v.addColorStop(0, 'rgba(28,7,15,.92)'); v.addColorStop(.6, 'rgba(28,7,15,.75)'); v.addColorStop(1, 'rgba(28,7,15,0)'); g.fillStyle = v; g.fillRect(0, 0, W, 130); }
  if (im.flash > .02 && !calm) { g.globalAlpha = im.flash * .25; g.fillStyle = '#fff6d8'; g.fillRect(0, 0, W, HH); g.globalAlpha = 1; }
  const low = cy + (H / 2 + 105) * z, ty = low < HH - 60 ? low : cy;
  if (im.cnt) big2(String(Math.ceil(im.cnt / 25)), 'Si riparte', ty);
  else if (im.win) { if (im.win < 60) big2('Suona la campana!', '', ty); else if (im.win > 85) big2('La Morte è caduta', im.win > 150 ? 'Verso l’alto.' : '', ty); }
  else if (im.end) big2(im.top ? impPct(s) + '%, record!' : impPct(s) + '%', '«' + im.why + '»', ty, im.top ? '#ffe03d' : '#fff6ee');
  else if (im.secT) { g.globalAlpha = Math.min(1, im.secT / 25); big2(o.n, o.d, ty); g.globalAlpha = 1; }
}
function impReaper(cy, z, T) { // lei, gigante, alle spalle: piu' vai avanti e piu' si avvicina. Alla fine la campana ribalta la gravita' anche per lei
  const a = IMP.L.xs[6], u = Math.min(1, Math.max(0, (im.s.x - a) / (IMP.L.len - a))), w = im.win, k = 7.5 + u * 2.5, m = Math.min(1, w / 60), f = Math.max(0, w - 72), x = W * (-.06 + u * .13 + m * .1) + Math.sin(T * .05) * 8 + (w > 60 && w < 90 && !calm ? (Math.random() - .5) * 16 : 0), y = cy + 150 * z + Math.sin(T * .08) * 10 - f * f * .07;
  if (y < -400) return; g.save(); g.globalAlpha = Math.min(1, (im.s.x - a) / 250); g.translate(x + f * .9, y); g.scale(k, k); g.translate(0, -18); g.rotate(f ? f * .035 : Math.sin(T * .045) * .07); g.translate(0, 18); bean(0, 0, '#ffe03d', { look: { s: 17, h: 0 }, air: w > 60, arms: w > 60 }); if (w < 60) for (const e of [-1, 6]) glow(g, e, -21, 6, '#ff2a4a'); g.restore(); g.globalAlpha = 1;
}

// ---------- Legati: in cordata, ognuno dal suo telefono ----------
const COL = ['#ffe03d', '#6db4ff', '#ff8fc4', '#9be24a'], LATE = 75, FAR = 25000;
const cad = n => n === 1 ? '1 caduta' : n + ' cadute', duoBest = () => store.get('duo') || {}, duoOpen = () => { let i = 0; while (duoBest()[i] !== undefined) i++; return Math.min(i, DUO.count - 1); };
$('bSoon').hidden = !!ONLINE.rt; // senza il database in tempo reale il tasto annuncia la novita'
function coOpen(code = '') {
  audio(); if (!store.get('chi')) return askName(() => store.get('chi') ? coOpen(code) : home(), 'Per giocare insieme serve un nome.');
  mode = 'menu'; err('dErr', ''); $('dCode').value = code; $('dNew').disabled = $('dJoin').disabled = false; show('pDuo'); if (code) $('dJoin').click();
}
const coLook = k => { const ok = (n, a) => n < a.length ? n : 0; return { s: 0, h: ok(k % 100, HATS), f: ok(Math.floor(k / 100) % 100, FACES), b: ok(Math.floor(k / 1e4) % 100, BACKS) }; };
async function coEnter(f) {
  $('dNew').disabled = $('dJoin').disabled = true; err('dErr', ''); let r; const off = m => { err('dErr', m); $('dNew').disabled = $('dJoin').disabled = false; };
  try { r = await f(store.get('chi'), worn().h + worn().f * 100 + worn().b * 1e4); } catch { return off('Non riesco a collegarmi. Controlla la rete e riprova.'); }
  if (!r) return off('Questa stanza non esiste più. Controlla il codice o creane una nuova.'); if ($('pDuo').hidden) return r.close();
  co = { room: r, host: r.host, me: r.me, ph: 'lobby', run: 0, lv: duoOpen(), line: [], seen: {}, away: {}, echo: {}, rtt: [], off: 0, cur: 0, roll: null, slot: -1, vis: [], prev: null, done: new Map(), sent: 0, dialed: -1e9, hush: 0, msg: '', res: null };
  r.onroom = coRoom; r.onmsg = coMsg; r.ongone = () => { if (!co || co.room !== r) return; co = null; coBye('Chi aveva creato la stanza è uscito.'); }; coRoom();
}
function coBye(m) { if (co) coLeave(); home(); mode = 'menu'; $('dCode').value = ''; $('dNew').disabled = $('dJoin').disabled = false; show('pDuo'); err('dErr', m); }
function coLeave() { const r = co.room; co = null; r.close(); if (mus) { mus.level = 2; mus.world(L.acts[0].k); } }
const coHere = u => u === co.me || performance.now() - (co.seen[u] || -1e9) < 7000;
function coRoom() { // pannello della stanza
  if (!co || co.ph === 'play') return; const m = co.room.members(), win = co.res, h = co.room.tree?.h, boss = m.find(x => x.u === h); mode = 'menu'; if ($('pRoom').hidden) show('pRoom');
  const in4 = m.filter(x => coHere(x.u)).slice(0, 4), ok = in4.length > 1;
  const sig = JSON.stringify([m, in4.length, co.lv, h, win && win.falls, co.ph]); if (sig === co.sig && !$('pRoom').hidden) return; co.sig = sig; // non ridisegnare i pulsanti sotto il dito
  $('rT').textContent = win ? (win.falls ? 'Passati!' : 'Perfetti!') : 'Stanza';
  const best = win && win.save.some(Boolean) ? win.save.indexOf(Math.max(...win.save)) : -1;
  $('rP').textContent = win ? '«' + DUO.LEVELS[win.lv].n + '» con ' + cad(win.falls) + '.' + (best >= 0 ? ' Più salvataggi: ' + win.line[best][1] + ', ' + win.save[best] + '.' : '') : co.ph === 'watch' ? 'Stanno giocando. Entri al prossimo livello.' : m.length > 4 ? 'La cordata è piena: giocano i primi quattro.' : m.length < 2 ? 'Manda l’invito. Si parte in due, tre o quattro.' : '';
  $('rP').hidden = !$('rP').textContent; $('rC').textContent = co.room.code; $('rC').hidden = !!win; $('rShare').textContent = win ? 'Vantatevi in chat' : 'Invita gli amici';
  $('rL').replaceChildren(...m.map((x, i) => { const l = document.createElement('li'), d = document.createElement('i'), s = document.createElement('small'); d.style.background = COL[i] || '#ccc'; s.textContent = !coHere(x.u) ? 'si sta collegando' : x.u === co.me ? 'tu' : x.u === h ? 'ospita' : ''; l.append(d, x.n, s); return l; }));
  const top = duoOpen(); $('rV').replaceChildren(...DUO.LEVELS.map((v, i) => { const b = document.createElement('button'); b.textContent = i + 1; b.title = v.n; b.setAttribute('aria-label', 'Livello ' + (i + 1) + ', ' + v.n); b.setAttribute('aria-pressed', i === co.lv); b.disabled = !co.host || i > top; b.onclick = () => { co.lv = i; coSend(); coRoom(); }; return b; }));
  $('rV').hidden = $('rGo').hidden = !co.host; $('rGo').disabled = !ok; $('rN').textContent = 'Livello ' + (co.lv + 1) + ': ' + DUO.LEVELS[co.lv].n + '. ' + (co.host ? duoBest()[co.lv] !== undefined ? 'Il vostro record: ' + cad(duoBest()[co.lv]) + '.' : '' : 'Fa partire ' + (boss ? boss.n : 'chi ospita') + '.');
}
$('bDuo').onclick = () => { if (ONLINE.rt) return coOpen(); audio(); mode = 'menu'; show('pSoon'); }; $('oNo').onclick = home; $('oGo').onclick = () => solo(today()); $('dNo').onclick = home; $('rNo').onclick = home;
$('dNew').onclick = () => coEnter((n, h) => NET.create(n, h));
$('dJoin').onclick = () => { const c = $('dCode').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!NET.valid(c)) return err('dErr', 'Il codice ha 5 caratteri. Controllalo.'); coEnter((n, h) => NET.join(c, n, h)); };
$('rShare').onclick = async e => {
  const b = e.currentTarget, u = location.origin + location.pathname, w = co.res, text = w ? 'Legati in ' + w.line.length + ', «' + DUO.LEVELS[w.lv].n + '» con ' + cad(w.falls) + ' 🪢💀 Fate di meglio?' : 'Vieni in cordata con me su Morto per te. Se cado mi tieni? 🪢', link = w ? u : u + '?stanza=' + co.room.code;
  if (navigator.share && /Android|iPhone|iPad|Mac/.test(navigator.userAgent) && navigator.maxTouchPoints) try { return await navigator.share({ text, url: link }); } catch (x) { if (x.name === 'AbortError') return; }
  copy(b, text + '\n' + link);
};
function coLink() { const c = new URLSearchParams(location.search).get('stanza'); if (c === null) return false; try { history.replaceState(history.state, '', location.pathname); } catch {} if (!ONLINE.rt || !NET.valid(c.toUpperCase())) return false; coOpen(c.toUpperCase()); return true; }
$('rGo').onclick = () => { const line = co.room.members().filter(x => coHere(x.u)).slice(0, 4).map(x => [x.u, x.n, x.k]); if (line.length < 2) return; coStart(co.run + 1, co.lv, line); coSend(); };
function coStart(run, lv, line) {
  const l = DUO.level(lv, line.length); Object.assign(co, { run, lv, line, ph: 'play', res: null, slot: line.findIndex(a => a[0] === co.me), cur: -170, prev: null, vis: line.map(() => ({ x: 0, y: 0 })), msg: '', rtt: co.rtt.slice(-3), said: 0, press: -1, ran: {} }); co.done.clear(); parts = []; pops = []; shake = 0;
  if (co.slot < 0) { co.ph = 'watch'; return coRoom(); }
  if (gift) { gifts.unshift(gift); gift = null; $('gift').hidden = true; } // il regalo si guarda dopo, non sopra il livello
  co.roll = new DUO.Roll(l, co.host); co.deco = scenery({ segs: l.segs.map(s => ({ ...s, s: 0 })), acts: [{ x: 0, k: l.k }] }); const n = performance.now(); for (const a of line) co.seen[a[0]] = Math.max(co.seen[a[0]] || 0, n - 1000); co.away = {};
  hidePanels(); mode = 'duo'; $('home').hidden = true; $('hud').hidden = false; $('marks').replaceChildren(); $('n').textContent = cad(0); audio(); if (mus) { mus.world(l.k); mus.level = 2; mus.volume(snd ? 0 : 1); mus.rise(); }
}
function coEnd(res) { // fine del livello, o ritorno alla stanza
  co.roll = null; co.ph = 'lobby'; co.res = res; $('hud').hidden = true;
  if (res) { const b = duoBest(); if (b[res.lv] === undefined) earn(20); if (b[res.lv] === undefined || res.falls < b[res.lv]) { b[res.lv] = res.falls; store.set('duo', b); } earn(10); saveMe(); flushNews(); if (co.host) co.lv = Math.min(res.lv + 1, DUO.count - 1); if (mus) [0, 1, 2, 3, 4, 5].forEach(i => tone(mus.chord(i), .3, 'triangle', .1, undefined, i * .08)); }
  mode = 'menu'; show('pRoom'); coRoom();
}
function coSend() {
  if (!co) return; const n = performance.now(), R = co.roll, e = {}; for (const u in co.echo) e[u] = [co.echo[u][0], n - co.echo[u][1]]; co.sent = n; const d = { ts: n, q: co.q = Math.max((co.q || 0) + 1, Date.now()), e, r: co.run, h: mode === 'menu' && co.ph === 'play' || document.hidden ? 1 : 0 };
  if (co.host) { d.ph = co.ph; d.lv = co.lv; if (co.res) d.w = co.res; if (R) { d.line = co.line; d.t = co.cur; d.pz = co.msg; d.in = co.line.map((_, i) => R.recent(i)); const T = R.t - LATE; if (T > 0) d.s = [T, R.snap(T)]; } }
  else if (R) d.in = R.recent(co.slot);
  co.room.send(d);
}
function coMsg(u, d) {
  if (!co) return; const last = co.last || (co.last = {}); if (d.q) { if (d.q <= last[u]) return; last[u] = d.q; } // doppio, o superato da uno piu' recente
  const n = performance.now(), first = !co.seen[u]; co.seen[u] = n; if (typeof d.ts === 'number') co.echo[u] = [d.ts, n]; const e = d.e && d.e[co.me]; let lag = 0;
  if (Array.isArray(e)) { lag = Math.max(0, n - e[0] - e[1]) / 2; } if (first && co.ph !== 'play') coRoom();
  const R = co.roll;
  if (co.host) { co.away[u] = d.h; const i = co.line.findIndex(a => a[0] === u); if (R && d.r === co.run && i >= 0 && i !== co.slot && Array.isArray(d.in)) { co.ran[u] = n; const k = R.seen[i].size; R.add(i, d.in, R.t - LATE); if (R.seen[i].size !== k) co.hush = 1; } return; }
  if (d.ph === 'play' && Array.isArray(d.line) && d.line.length > 1 && d.line.length < 5 && DUO.LEVELS[d.lv]) {
    if (d.r !== co.run || co.ph === 'lobby') coStart(d.r, d.lv, d.line); if (!co.roll) return; const Q = co.roll;
    if (Array.isArray(d.in)) d.in.forEach((a, i) => { if (i !== co.slot && Q.inp[i] && Array.isArray(a)) Q.add(i, a); });
    if (d.s && d.s[1] && d.s[1].P && d.s[1].P.length === co.line.length) { const old = Q.s.P.map(p => [p.x, p.y]), t = Q.t; if (Q.adopt(d.s[0], d.s[1]) && Q.t === t) coFix(old); }
    // l'orologio di chi ospita: conta il messaggio che ha viaggiato meglio
    if (d.pz !== co.pz) co.rtt = []; co.pz = d.pz; co.rtt.push([lag, d.t + lag / 16.667 - (d.pz ? 0 : n / 16.667)]); if (co.rtt.length > 12) co.rtt.shift(); co.off = co.rtt.reduce((a, b) => b[0] < a[0] ? b : a)[1]; co.msg = d.pz || '';
  } else if (d.ph === 'lobby') { co.lv = d.lv | 0; if (co.lv >= DUO.count) co.lv = 0; if (co.ph !== 'lobby') coEnd(d.w || null); else if (co.shown !== co.lv) { co.shown = co.lv; coRoom(); } }
}
function coFix(old) { const R = co.roll, ev = R.fix(); R.s.P.forEach((p, i) => { const v = co.vis[i]; v.x += old[i][0] - p.x; v.y += old[i][1] - p.y; if (Math.abs(v.x) + Math.abs(v.y) > 260) v.x = v.y = 0; }); for (const e of ev || []) if (e[0] > R.t - 40) coEvent(e[0], e.slice(1)); }
function coPress(v) {
  const R = co && co.roll; if (!R || co.slot < 0 || !v && co.press < 0) return; const t = Math.max(R.t + 1, co.press + 1); if (v) co.press = t; else co.press = -1;
  R.add(co.slot, [[t, v]]); coSend();
}
const coPause = () => { mode = 'menu'; coPress(0); $('mInfo').textContent = 'Il gioco è fermo per tutta la cordata.'; $('mRe').hidden = true; show('pMenu'); if (mus) mus.volume(snd ? 0 : .25); coSend(); };
const coResume = () => { $('mRe').hidden = false; hidePanels(); mode = 'duo'; if (mus) mus.volume(snd ? 0 : 1); coSend(); };
function coVisible() { const n = performance.now(); if (!document.hidden) { for (const u in co.seen) co.seen[u] = n; co.dials = 0; co.dialed = -1e9; co.room.wake(); } coPress(0); coSend(); }
function coFrame(dt) {
  const n = performance.now(), R = co.roll, room = co.room, h = room.tree?.h;
  if (!co.host && h && !room.direct(h) && n - co.dialed > 20000 && (co.dials = co.dials || 0) < 6) { co.dialed = n; co.dials++; room.dial(); }
  if (co.hush && n - co.sent > 25 || n - co.sent > (R ? room.slow ? 400 : 66 : room.slow ? 2500 : 1000)) { co.hush = 0; coSend(); if (!R && n - (co.drawn || 0) > 2000) { co.drawn = n; coRoom(); } }
  room.watch(h && (co.host ? room.members().some(m => m.u !== co.me && n - (co.seen[m.u] || 0) > 5000) : n - (co.seen[h] || 0) > 5000)); room.rejoin();
  if (!R) return; co.fx = (co.fx || 0) + dt * .06; while (co.fx >= 1) { co.fx--; fxTick(); }
  if (co.host) {
    const stay = co.line.filter(a => room.tree?.p?.[a[0]]); if (stay.length < co.line.length) { coEnd(null); coSend(); $('rP').hidden = false; $('rP').textContent = 'Qualcuno ha lasciato la corda. Si ricomincia dalla stanza.'; return; }
    const w = co.line.find(a => a[0] !== co.me && (n - co.seen[a[0]] > 2500 || co.cur > -120 && n - (co.ran[a[0]] || 0) > 2500)), z = co.line.find(a => a[0] !== co.me && co.away[a[0]]); co.msg = mode === 'menu' ? co.line[co.slot][1] + ' ha messo in pausa' : w ? 'Aspettiamo ' + w[1] : z ? z[1] + ' è in pausa' : '';
    if (w && n - co.seen[w[0]] > FAR) return room.kick(w[0]); if (!co.msg) co.cur += dt * .06;
  } else {
    const q = n - co.seen[h]; if (q > FAR) return coBye('Il collegamento si è perso.'); if (q > 2500) co.msg = 'Aspettiamo ' + (co.line.find(a => a[0] === h) || ['', 'la rete'])[1];
    const to = co.off + (co.pz ? 0 : n / 16.667), gap = to - co.cur; if (co.rtt.length && q < 2500) { if (Math.abs(gap) > 40) co.cur = to; else co.cur += co.pz ? gap * .1 : dt * .06 * (1 + Math.max(-.2, Math.min(.2, gap * .06))); }
  }
  const s0 = Math.ceil(-co.cur / 55); if (co.cur < 0 && s0 !== co.said && s0 < 4) { co.said = s0; tone(440, .12, 'triangle', .1); }
  const was = R.s.P.map(p => [p.x, p.y]); if (R.dirty <= R.t) coFix(was);
  const to = Math.floor(co.cur); let k = 0; while (R.t < to && k++ < 240) { co.prev = R.s.P.map(p => [p.x, p.y]); for (const e of R.next()) coEvent(R.t, e); }
  for (const v of co.vis) { v.x *= .84; v.y *= .84; }
  if (co.host) { const f = R.snap(R.t - LATE); if (f && f.won) { const res = { lv: co.lv, falls: f.falls, save: f.save, line: co.line.map(a => ['', a[1]]) }; coEnd(res); coSend(); } }
}
function coEvent(t, [k, i, a]) {
  const key = k + (k === 'bell' ? i + '.' + a : i ?? ''), o = co.done.get(key); if (o !== undefined && Math.abs(t - o) < 25) return; co.done.set(key, t); const P = co.roll.s.P, p = P[i], mine = i === co.slot, ch = j => mus ? mus.chord(j) : 440, n = co.line[i] && co.line[i][1];
  if (k === 'jump') { if (mine) sfx('jump', co.roll.L.k); else tone(ch(i + 2) , .12, 'triangle', .035); }
  if (k === 'land' && mine && a > 5) sfx('land', a);
  if (k === 'haul' && a) { tone(180, .25, 'sawtooth', .05, 420); const j = p.haul; if (j >= 0) pops.push({ x: P[j].x, y: P[j].y - 46, s: (co.line[j] || [])[1] + ' ti tiene!', t: 60 }); }
  if (k === 'bell') { tone(ch(i + 3) * 2, .5, 'sine', .14); burst(p.x, p.y - 40, COL[i], 8, 4); }
  if (k === 'open') [0, 2, 4].forEach((s, j) => tone(ch(s + 1), .25, 'triangle', .1, undefined, j * .07));
  if (k === 'pad') { burst(p.x, p.y, '#ffe03d', 8, 4); tone(240, .3, 'sine', .14, 900); }
  if (k === 'ball') tone(70, .5, 'sawtooth', .1, 50);
  if (k === 'cp') { tone(ch(4), .2, 'triangle', .08); }
  if (k === 'dead') { shake = calm ? 0 : 12; burst(p.x, Math.min(p.y, p.ly + 60) - 14, COL[i], 22, 7); tone(220, .4, 'sawtooth', .1, 60); if (navigator.vibrate) try { navigator.vibrate(40); } catch {} }
  if (k === 'win') P.forEach((z, j) => burst(z.x, z.y - 30, COL[j], 22, 9));
}
// ogni colore ha anche una forma, per chi li distingue poco
function mark(i, x, y, r) { g.beginPath(); if (i === 0) g.arc(x, y, r, 0, 7); else if (i === 1) { g.moveTo(x, y - r * 1.15); g.lineTo(x + r * 1.1, y + r * .85); g.lineTo(x - r * 1.1, y + r * .85); g.closePath(); } else if (i === 2) g.rect(x - r * .88, y - r * .88, r * 1.76, r * 1.76); else { for (let k = 0; k < 10; k++) { const a = k * .6283 - 1.5708, q = k % 2 ? r * .55 : r * 1.25; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); } }
function big2(t, d, y, c = '#ffe03d') { g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = '#2d1033'; g.lineWidth = 8; g.font = '400 32px "Bowlby One",Impact,sans-serif'; g.strokeText(t, W / 2, y, W - 24); g.fillStyle = c; g.fillText(t, W / 2, y, W - 24); if (d) { g.font = '800 18px Figtree,sans-serif'; g.lineWidth = 5; g.strokeText(d, W / 2, y + 28, W - 24); g.fillStyle = '#fff6ee'; g.fillText(d, W / 2, y + 28, W - 24); } }
const DIED = { fosso: 'Un volo nel vuoto', spine: 'Contro le spine', soffitto: 'Un salto troppo alto', sega: 'Contro la sega', masso: 'Contro il masso' };
function drawDuo() {
  const R = co.roll, l = R.L, s = R.s, al = Math.max(0, Math.min(1, co.cur - R.t)), N = l.N, pos = s.P.map((p, i) => { const q = co.prev && Math.abs(co.prev[i][0] - p.x) < 40 ? co.prev[i] : [p.x, p.y]; return { x: q[0] + (p.x - q[0]) * al + co.vis[i].x, y: q[1] + (p.y - q[1]) * al + co.vis[i].y }; });
  const xs = pos.map(p => p.x), mid = (Math.max(...xs) + Math.min(...xs)) / 2, portrait = HH > W * 1.1, ground = HH * (portrait ? .62 : .74), my = pos[co.slot]; let tx = mid + 40; tx = Math.max(my.x - W * .36, Math.min(my.x + W * .36, tx)); if (Math.abs(tx - cam.x) > 700) { cam.x = tx; cam.y = my.y; } cam.x += (tx - cam.x) * .16;
  const ly = Math.max(...pos.map((p, i) => Math.min(p.y, s.P[i].ly))); cam.y += (ly - cam.y) * .1; const P = blend({ acts: [{ x: 0, k: l.k }] }, cam.x); if (night !== !!P.night) { night = !!P.night; document.body.classList.toggle('night', night); }
  const ox = W * .5 - cam.x, oy = ground - cam.y; backdrop(P, l.k, ground);
  g.save(); g.translate(ox + (Math.random() - .5) * shake, oy + (Math.random() - .5) * shake); const x0 = cam.x - W * .5 - 60, x1 = cam.x + W * .5 + 60, vis = (a, b) => b > x0 && a < x1;
  for (const d of co.deco) if (vis(d.x - 60, d.x + 60)) prop(g, d, P.mid, clock);
  const now = s.t + al;
  for (const z of l.saws) { const o = DUO.sawAt(z, now); if (!vis(o.x - 60, o.x + 60)) continue; if (z.ay) { g.strokeStyle = P.deep; g.lineWidth = 6; g.beginPath(); g.moveTo(z.x, z.y - z.ay - 700); g.lineTo(z.x, o.y); g.stroke(); } g.save(); g.translate(o.x, o.y); sawShape(z.r, clock * .16); g.restore(); }
  for (const a of l.segs) if (vis(a.a, a.b)) { const e = a.a <= 0 ? x0 : a.a; g.fillStyle = P.gr; g.fillRect(e, a.y, a.b - e + .5, 1600); g.fillStyle = P.lip; g.fillRect(e, a.y, a.b - e + .5, 9); g.save(); g.beginPath(); g.rect(e, a.y + 20, a.b - e, 1500); g.clip(); g.fillStyle = P.deep; for (let k = Math.floor(Math.max(x0, e) / 150) - 1; k * 150 < Math.min(x1, a.b); k++) { const u = ((k * 7919) % 13 + 13) % 13; g.beginPath(); g.ellipse(k * 150 + u * 8, a.y + 92 + u * 13, 26 + u * 2, 12 + u, 0, 0, 7); g.fill(); } g.restore(); }
  g.fillStyle = '#fff6ee'; for (const z of l.spikes) if (vis(z.a, z.b)) { const n = Math.round((z.b - z.a) / 13), w = (z.b - z.a) / n; g.beginPath(); for (let k = 0; k < n; k++) { g.moveTo(z.a + k * w + 1, z.y); g.lineTo(z.a + (k + .5) * w, z.y - 17); g.lineTo(z.a + (k + 1) * w - 1, z.y); } g.fill(); }
  for (const z of l.ceils) if (vis(z.a, z.b)) { g.fillStyle = P.gr; g.fillRect(z.a, z.y - 900, z.b - z.a, 900); g.fillStyle = '#fff6ee'; g.beginPath(); for (let x = z.a; x < z.b - 6; x += 13) { g.moveTo(x, z.y); g.lineTo(x + 6.5, z.y + 15); g.lineTo(x + 13, z.y); } g.fill(); }
  g.strokeStyle = '#2d1033'; g.lineWidth = 2.5;
  for (const z of l.bridges) if (vis(z.a, z.b)) { g.fillStyle = COL[z.on[0]]; g.beginPath(); g.roundRect(z.a, z.y, z.b - z.a, 14, 5); g.fill(); if (z.on[1] !== undefined) { g.fillStyle = COL[z.on[1]]; for (let x = z.a + 40; x < z.b - 20; x += 80) g.fillRect(x, z.y + 1, 40, 12); } g.beginPath(); g.roundRect(z.a, z.y, z.b - z.a, 14, 5); g.stroke(); for (let x = z.a + 20, k = 0; x < z.b; x += 40, k++) { g.fillStyle = '#2d1033'; mark(z.on[k % 2 && z.on.length > 1 ? 1 : 0], x, z.y + 7, 4); g.fill(); } }
  for (const z of l.pads) if (vis(z.a, z.b)) { g.fillStyle = '#2d1033'; g.fillRect(z.a + 4, z.y - 7, 5, 9); g.fillRect(z.b - 9, z.y - 7, 5, 9); g.fillStyle = '#12b5b0'; g.beginPath(); g.roundRect(z.a, z.y - 10, z.b - z.a, 9, 4); g.fill(); g.stroke(); }
  l.gates.forEach((z, k) => { if (!vis(z.x - 260, z.x + 40)) return; const o = s.open[k], b = co.gate || (co.gate = {}); const u = b[l.n + N + k] = (b[l.n + N + k] || 0) + ((o ? 1 : 0) - (b[l.n + N + k] || 0)) * .12; g.fillStyle = '#7a2c66'; g.fillRect(z.x, z.y - 900 - u * 190, 16, 900); g.fillStyle = o ? '#a7e34b' : '#ffe03d'; g.fillRect(z.x, z.y - 26 - u * 190, 16, 8); g.fillRect(z.x, z.y - 60 - u * 190, 16, 8);
    z.bells.forEach((q, j) => { const on = o || (z.together ? s.t - s.rung[k][j] < 28 : s.rung[k][j] > 0), w = Math.max(0, 1 - (s.t - s.rung[k][j]) / 40) * Math.sin(clock * .7) * .5; g.fillStyle = '#2d1033'; g.fillRect(q.x - 1.5, q.y - 700, 3, 690); g.save(); g.translate(q.x, q.y - 10); g.rotate(w); g.fillStyle = on ? '#fff6ee' : COL[q.c]; g.strokeStyle = '#2d1033'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-14, 20); g.quadraticCurveTo(-10, 14, -10, 4); g.arc(0, 2, 10, Math.PI, 0); g.quadraticCurveTo(10, 14, 14, 20); g.closePath(); g.fill(); g.stroke(); g.fillStyle = on ? COL[q.c] : '#2d1033'; mark(q.c, 0, 7, 5); g.fill(); g.restore(); }); });
  l.balls.forEach((z, k) => { if (s.balls[k] == null) return; const x = s.balls[k] - 2.2 * al; if (!vis(x - 40, x + 40)) return; g.save(); g.translate(x, z.y); if (l.k === 'circo') ball(g, z.r, x / z.r); else rock(g, z.r, x / z.r, l.k === 'inferno' ? '#d9483b' : '#5f8f86'); g.restore(); });
  g.textAlign = 'center'; for (const z of l.signs) if (vis(z.x - 180, z.x + 180)) { g.save(); g.translate(0, z.y); signBox({ x: z.x, s: z.s }); g.restore(); }
  if (vis(l.len - 60, l.len + 120)) { const y = l.segs[l.segs.length - 1].y; g.fillStyle = '#fff6ee'; g.fillRect(l.len, y - 150, 8, 150); for (let a = 0; a < 6; a++) for (let b = 0; b < 4; b++) { g.fillStyle = (a + b) % 2 ? '#fff6ee' : '#2d1033'; g.fillRect(l.len + 8 + a * 13, y - 150 + b * 13 + Math.sin(clock * .1 + a) * 3, 13, 13); } }
  // corda: molle quando sono vicini, tesa quando tira
  for (let i = 0; i + 1 < N; i++) { const a = pos[i], b = pos[i + 1], d = Math.hypot(a.x - b.x, a.y - b.y), pull = s.P[i].haul === i + 1 || s.P[i + 1].haul === i, sag = pull ? 0 : Math.max(0, l.R - d) * .32; for (const [w, c] of [[7, '#2d1033'], [3.5, pull ? '#ff5a4a' : '#f3d9a4']]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(a.x, a.y - 13); const my = Math.min((a.y + b.y) / 2 - 13 + sag, Math.max(a.y, b.y) + 8); g.quadraticCurveTo((a.x + b.x) / 2, my, b.x, b.y - 13); g.stroke(); } }
  pos.forEach((p, i) => { const z = s.P[i], mine = i === co.slot, down = s.dead && s.dead.i === i; if (down && s.dead.c === 'fosso') return; bean(p.x, p.y + 1, COL[i], { run: z.g && Math.abs(z.vx) > .1 ? p.x * .075 : z.g ? null : 1.2, air: !z.g, dead: down, rot: down ? -.5 : z.haul >= 0 ? Math.sin(clock * .3) * .25 : 0, arms: z.haul >= 0, look: coLook(co.line[i][2]) }); });
  if (P.dark > .01) { const q3 = 4, lw = Math.ceil(W / q3), lh = Math.ceil(HH / q3); if (lc.width !== lw || lc.height !== lh) { lc.width = lw; lc.height = lh; } lg.globalCompositeOperation = 'source-over'; lg.clearRect(0, 0, lw, lh); lg.fillStyle = `rgba(4,14,16,${.86 * P.dark})`; lg.fillRect(0, 0, lw, lh); lg.globalCompositeOperation = 'destination-out'; for (const p of pos) { const x = (p.x + ox + 30) / q3, y = (p.y - 30 + oy) / q3, r = 230 / q3, k = lg.createRadialGradient(x, y, r * .3, x, y, r); k.addColorStop(0, '#000'); k.addColorStop(1, '#0000'); lg.fillStyle = k; lg.fillRect(x - r, y - r, r * 2, r * 2); } g.drawImage(lc, -ox, -oy, lw * q3, lh * q3); }
  // nomi: chi sta in cima alla torre ha il suo piu' in alto
  g.textAlign = 'center'; g.lineJoin = 'round'; pos.forEach((p, i) => { const mine = i === co.slot, up = pos.some((q, j) => j !== i && Math.abs(q.x - p.x) < 24 && q.y < p.y - 10 && q.y > p.y - 70); g.font = '800 13px Figtree,sans-serif'; g.lineWidth = 4; g.strokeStyle = '#2d1033'; const t = mine ? 'TU' : co.line[i][1], x = up ? p.x - 16 : p.x, y = up ? p.y - 11 : p.y - 46 - (i % 2 && pos.some((q, j) => j !== i && Math.abs(q.x - p.x) < 52 && Math.abs(q.y - p.y) < 14) ? 15 : 0); g.textAlign = up ? 'right' : 'center'; g.strokeText(t, x, y); g.fillStyle = COL[i]; g.fillText(t, x, y); if (mine && !up) { g.fillStyle = COL[i]; g.strokeStyle = '#2d1033'; g.lineWidth = 2.5; const b = y - 18 - Math.abs(Math.sin(clock * .08)) * 4; g.beginPath(); g.moveTo(p.x - 7, b - 9); g.lineTo(p.x + 7, b - 9); g.lineTo(p.x, b); g.closePath(); g.stroke(); g.fill(); } }); g.textAlign = 'center';
  for (const a of parts) dot(a); g.globalAlpha = 1;
  for (const a of pops) { g.globalAlpha = Math.min(1, a.t / 16); g.font = '800 17px Figtree,sans-serif'; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = '#2d1033'; g.strokeText(a.s, a.x, a.y); g.fillStyle = '#ffe03d'; g.fillText(a.s, a.x, a.y); } g.globalAlpha = 1; g.restore();
  const y = ground * .36; if (co.msg) big2(co.msg, 'Si riparte appena torna.', y); else if (co.cur < 0) big2(co.cur < -165 ? '3' : String(Math.max(1, Math.ceil(-co.cur / 55))), (co.lv + 1) + '. ' + DUO.LEVELS[co.lv].n, y); else if (s.dead) big2(co.line[s.dead.i][1], DIED[s.dead.c] + '. Tutti indietro.', y, COL[s.dead.i]); else if (s.won) big2('Passati!', cad(s.falls), y);
  $('n').textContent = cad(s.falls); $('fill').style.width = Math.max(0, Math.min(100, Math.min(...xs) / l.len * 100)) + '%';
}

// ---------- Icona sul telefono ----------
let from = 'home';
const appBtns = () => { $('bApp').hidden = $('wApp').hidden = !APP.can; };
async function appPanel(o) {
  if (APP.prompt) { await APP.install(); return appBtns(); }
  from = o; if (o === 'home') mode = 'menu';
  const steps = APP.embedded ? ['Copia il link qui sotto.', 'Apri ' + (APP.ios ? 'Safari' : 'Chrome') + ' e incollalo in alto.', 'Tocca di nuovo «Aggiungi alla schermata Home».']
    : APP.ios ? ['Tocca Condividi, il quadrato con la freccia in su. Se non lo vedi, tocca prima i tre puntini.', 'Scorri e scegli «Aggiungi alla schermata Home».', 'Tocca «Aggiungi».']
    : ['Tocca i tre puntini in alto a destra.', 'Scegli «Aggiungi a schermata Home» o «Installa app».', 'Conferma.'];
  $('iP').textContent = APP.embedded ? 'Da questa app non si può. Passa dal browser:' : 'Avrai l’icona tra le tue app e il gioco a tutto schermo, anche senza rete.';
  $('iL').replaceChildren(...steps.map(t => { const l = document.createElement('li'); l.textContent = t; return l; }));
  $('iN').textContent = APP.embedded ? '' : APP.ios ? 'Fallo da questa schermata: così nome, record e skin passano nella nuova icona. Non trovi la voce? Copia il link e aprilo in Safari.' : 'Nome, record e skin restano quelli.';
  $('iGo').hidden = true; show('pApp');
  if (!APP.embedded) { APP.carry(); if (ONLINE.on && store.get('chi') && !store.get('claimed')) enroll().then(() => { if (!$('pApp').hidden) APP.carry(); }).catch(() => {}); }
}
$('bApp').onclick = () => appPanel('home'); $('wApp').onclick = () => appPanel('pWin');
$('iNo').onclick = () => { APP.clean(); if (from === 'home') home(); else show(from); };
$('iCopy').onclick = e => copy(e.currentTarget, location.origin + location.pathname);
APP.onchange(appBtns); appBtns();

addEventListener('resize', size); size(); sndLabel(); home(); if (!store.get('chi') && store.get('dopo')) { invent(); record(); } if (!coLink() && !store.get('chi')) askName(home); else { checkIn(); treats(true); } requestAnimationFrame(frame);
window.__t = { gift(k, i) { gifts.push({ k, i }); giftAt = 0; }, get im() { return im; }, impGo: (...a) => impGo(...a), impWin: () => impWin(), get co() { return co; }, press: v => coPress(v), get s() { return { mode, p, L, C, who, name }; }, tick, bot: () => ENG.bot(p, bmem, L, C), set hold(v) { hold = v; }, encode, decode, shareText, rate, get mus() { return mus; }, get ac() { return ac; }, me, payday, treats, open1: t => open1(t), level, earn, flushNews, missions, bump };
}
