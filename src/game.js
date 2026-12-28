{
// iOS prima della 16 non ha roundRect: senza questo il disegno si ferma al primo fotogramma.
const CP = CanvasRenderingContext2D.prototype;
if (!CP.roundRect) CP.roundRect = function (x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };
const $ = i => document.getElementById(i), cv = $('cv'), view = cv.getContext('2d'); let g = view;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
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
const me = Object.assign({ xp: 0, dead: 0, modi: [], day: 0, streak: 0, q: [], s: 0, h: 0, t: 0, seen: 0 }, store.get('me'));
const saveMe = () => store.set('me', me);
function level() { let l = 0, x = me.xp; while (l < PASS.length && x >= cost(l)) x -= cost(l++); return { l, x, need: l < PASS.length ? cost(l) : 0 }; }
const owns = (k, i) => !i || (SETS[k][i].q ? me.q.includes(SETS[k][i].q) : PASS.findIndex(a => a[0] === k && a[1] === i) < level().l);
let news = [], gained = 0;
function earn(n) { const a = level().l; me.xp += n; gained += n; for (let i = a; i < level().l; i++) news.push(SETS[PASS[i][0]][PASS[i][1]].n); }
function quest(q, ok = true) { if (!ok || me.q.includes(q)) return; me.q.push(q); news.push(HATS.find(h => h.q === q).n); }
const flushNews = () => { const t = news.length ? 'Sbloccato: ' + news.join(', ') + '!' : ''; if (t) [0, 5, 9].forEach((s, i) => tone(520 * 2 ** (s / 12), .2, 'triangle', .1, undefined, .25 + i * .09)); news = []; return t; };
let look = { s: 0, h: 0 }, words = '';
function dress(n) { // il proprietario del telefono usa il suo guardaroba, gli ospiti pescano tra gli oggetti sbloccati
  const mine = !group || n === store.get('nome'); words = group && mine ? store.get('parole') || '' : '';
  const own = k => SETS[k].map((_, i) => i).filter(i => owns(k, i)), r = a => a[Math.floor(Math.random() * a.length)];
  look = mine ? { s: owns('s', me.s) ? me.s : 0, h: owns('h', me.h) ? me.h : 0 } : { s: r(own('s')), h: r(own('h')) };
}
const anyLook = () => ({ s: Math.floor(Math.random() * SKINS.length), h: Math.floor(Math.random() * HATS.length) });

// ---------- Stato ----------
const DAY0 = Date.UTC(2026, 11, 26);
const today = () => { const d = new Date(); return Math.max(1, Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - DAY0) / 864e5) + 1); };
const title = id => id < 10000 ? 'giorno ' + id : 'livello ' + id;
let night = null; const lc = document.createElement('canvas'), lg = lc.getContext('2d');
let W = 0, HH = 0, sc = 1, dpr = 1;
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
  mode = 'home'; group = lone = false; hidePanels(); $('home').hidden = false; $('hud').hidden = true; if (mus) { mus.rise(); mus.volume(snd ? 0 : 1); }
  load(today()); p = ENG.spawn(); q = { ...p }; name = 'Ugo'; look = anyLook(); badge(); bmem = { hold: 0 }; body = null; cam.x = p.x; demo = 0; hAct = 0;
  const b = store.get('best2.' + today()); $('rec').textContent = 'Giorno ' + today() + (b ? '. Il tuo record: ' + pl(b) + ', minimo ' + L.toll : '. Minimo possibile: ' + pl(L.toll)) + (store.get('solo2') ? '. Solitario: ' + store.get('solo2') + ' m' : '') + (store.get('chi') ? '. Giochi come ' + store.get('chi') : '');
}
let apex = false, lone = false, best1 = 0, tour = false, deco = [], acts = -1, actT = 0, hAct = 0;
let demo = 0, tap = false; // tap: un tocco piu' breve di un fotogramma conta lo stesso

function burst(x, y, col, n, s = 5) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = Math.random() * s; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, r: 2 + Math.random() * 4, col, t: 34 + Math.random() * 20 }); } }
function thank(i) {
  if (used.has(i) || !C[i]) return; used.add(i); const c = C[i]; if (mode === 'home') return;
  c.s = (c.s || 0) + 1; earn(1); tone(mus ? mus.chord(combo++) : 440, .2, 'triangle', .16); pops.push({ x: c.x, y: c.y - 46, s: c.w ? '«' + c.w + '»' : 'Grazie, ' + who[i] + '!', t: c.w ? 110 : 60 }); burst(c.x, c.y - 16, skin(who[i]), 5, 3);
}

function die(d) {
  const c = ENG.corpse(p, d, L, C); c.c = d.c; c.s = 0; c.k = [look.s, look.h]; if (words) c.w = words;
  body = { x: p.x, y: p.y, tx: c.x, ty: c.y, t: 0, c, n: name };
  burst(p.x, p.y - 14, skin(name), 22, 7); shake = calm ? 0 : 12; if (navigator.vibrate) try { navigator.vibrate(40); } catch {}
  tone(300, .28, 'sawtooth', .1, 50); tone(90, .2, 'square', .1, 35, .05);
  if (lone) { me.dead++; if (!me.modi.includes(d.c)) me.modi.push(d.c); quest('cento', me.dead >= 100); quest('modi', me.modi.length >= 7); return lost(pick(EPI[d.c])); }
  C.push(c); who.push(name); best = Math.max(best, p.x);
  if (mode !== 'home' && mus) mus.sink();
  if (mode === 'home') { tour = C.length > 9; mode = 'homeDead'; wait = 40; return; }
  me.dead++; if (!me.modi.includes(d.c)) me.modi.push(d.c); earn(Math.floor(p.x / L.len * 10)); playedToday();
  quest('cento', me.dead >= 100); quest('modi', me.modi.length >= 7); quest('gruppo', group && who.some(n => n !== name)); saveMe();
  $('dC').hidden = $('dR').hidden = true; mode = 'dead'; wait = group ? 75 : 26; hud(); save(); if (group) store.set('grp2', encode());
  $('dT').textContent = name + ', ' + Math.min(99, Math.floor(p.x / L.len * 100)) + '%'; $('dP').textContent = pick(EPI[d.c]); const nw = flushNews(); $('dS').textContent = nw || (group ? '' : 'Tocca per mandare il prossimo'); $('dS').className = nw ? 'new' : ''; $('dead').hidden = false;
}
function lost(why) { // fine di una corsa in solitario
  const m = metres(), rec = m > best1; playedToday(); earn(Math.floor(m / 40)); saveMe(); mode = 'dead'; wait = 30; $('dR').hidden = true;
  const wk = store.get('week2'); if (m > 0 && (!wk || wk.w !== ONLINE.week() || m > wk.m)) store.set('week2', { w: ONLINE.week(), m });
  if (rec) { store.set('solo2', m); if (best1) [0, 4, 7, 12].forEach((s, i) => tone(392 * 2 ** (s / 12), .2, 'triangle', .12, undefined, .2 + i * .09)); }
  $('n').textContent = m + ' m'; $('fill').style.width = m / 50 + '%'; $('dT').textContent = m === 5000 ? '5 km! Arrivo!' : m + ' metri'; $('dP').textContent = why; const nw = flushNews();
  $('dS').textContent = nw || (rec && best1 ? 'Nuovo record! Prima era ' + best1 + ' m' : 'Record: ' + Math.max(m, best1) + ' m. Tocca per riprovare'); $('dS').className = nw || (rec && best1) ? 'new' : '';
  $('dC').hidden = m < 30; $('dead').hidden = false;
  if (ONLINE.on && store.get('chi') && m > 0) { const me0 = p; enroll().then(async ok => { if (!ok) return; await ONLINE.sync(); const w = store.get('week2'); const r = await ONLINE.rank(w.w, w.m); if (mode === 'dead' && lone && p === me0) { $('dR').textContent = 'Questa settimana sei in posizione ' + r; $('dR').hidden = false; } }).catch(() => {}); }
}
// Il nome si prenota online la prima volta che c'e' rete; se e' occupato se ne sceglie un altro dalla classifica.
let taken = false;
async function enroll() { const n = store.get('chi'); if (!n) return false; if (store.get('claimed') === n) return true; const ok = await ONLINE.claim(n); taken = !ok; return ok; }
function win() {
  if (lone) { if (mus) mus.finale(8); quest('km5'); burst(p.x, p.y - 20, '#ffe03d', 60, 11); return lost('Cinque chilometri con una vita sola. E sei ancora in piedi.'); }
  if (mode === 'home') { tour = true; mode = 'homeDead'; wait = 1; return; }
  mode = 'parade'; parade = 0; if (mus) mus.finale(); burst(p.x, p.y - 20, '#ffe03d', 40, 9);
}
function playedToday() { const t = today(); if (me.day === t) return; me.streak = me.day === t - 1 ? me.streak + 1 : 1; me.day = t; earn(20); quest('tre', me.streak >= 3); }
function results() {
  playedToday(); earn(30 + (!group && C.length <= L.toll ? 50 : 0)); quest('min', !group && C.length <= L.toll); saveMe();
  const nw = flushNews(), lv = level(); $('wX').textContent = (nw ? nw + ' ' : '') + 'Pass: livello ' + lv.l + (lv.need ? ', mancano ' + (lv.need - lv.x) + ' anime al prossimo premio.' : ', completato.');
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
  const ns = [...new Set(who)], o = [L.id, ns, C.map((c, i) => [c.x, c.y, c.h, ns.indexOf(who[i]), CAUSES.indexOf(c.c), c.s || 0, ...(c.k || [0, 0]), c.w || ''])];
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
      return { x: int(a[0], 0, lv.len + 900), y: int(a[1], -900, 100), h, c: CAUSES[int(a[4], 0, CAUSES.length - 1)], s: int(a[5], 0, 1e5), k: [int(a[6] || 0, 0, SKINS.length - 1), int(a[7] || 0, 0, HATS.length - 1)], w: clean(a[8] || '', 40) };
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
function askName(next, msg = '') { mode = 'menu'; after = next; $('chi').value = store.get('chi') || ''; err('cErr', msg); $('cGo').disabled = false; show('pName'); }
$('cGo').onclick = async () => {
  const n = $('chi').value.normalize('NFC').replace(/\s+/g, ' ').trim();
  if (!/^[A-Za-z0-9À-ÖØ-öø-ÿ][A-Za-z0-9À-ÖØ-öø-ÿ _.-]{1,13}$/.test(n)) return err('cErr', 'Da 2 a 14 caratteri: lettere, numeri, spazi, punto o trattino.');
  if (ONLINE.on) { $('cGo').disabled = true; let ok = true; try { ok = await ONLINE.claim(n); } catch {} $('cGo').disabled = false; if (!ok) return err('cErr', '«' + n + '» è già preso. Prova con un altro nome.'); } // senza rete si prenota piu' tardi
  taken = false; store.set('chi', n); after();
};
$('cNo').onclick = () => { store.set('dopo', 1); after(); };
let board = 'd', ask = 0;
async function ranking() {
  mode = 'menu'; if ($('pTop').hidden) show('pTop'); const my = ++ask, name = store.get('chi'), wk = store.get('week2'), dy = store.get('day'), td = 'd' + today(), day = board === 'd', unit = m => day ? pl(m) : m + ' m', mine = day ? dy && dy.d === td ? dy.m : 0 : board === 'w' ? wk && wk.w === ONLINE.week() ? wk.m : 0 : store.get('solo2') || 0;
  for (const b of $('tT').children) b.setAttribute('aria-pressed', b.dataset.b === board);
  $('tL').replaceChildren(); $('tN').hidden = !!name; $('tD').textContent = day ? 'Livello di oggi: vince chi arriva in fondo con meno morti.' : 'Solitario: vince chi va più lontano.'; $('tGo').textContent = day ? 'Gioca il livello di oggi' : 'Gioca in solitario'; $('tMe').textContent = mine ? 'Il tuo risultato: ' + unit(mine) : day ? 'Oggi non hai ancora finito il livello.' : board === 'w' ? 'Questa settimana non hai ancora giocato in solitario.' : 'Non hai ancora giocato in solitario.';
  if (!ONLINE.on) { $('tS').textContent = 'La classifica online non è ancora attiva. Il tuo risultato è salvato su questo dispositivo.'; return; }
  $('tS').textContent = 'Carico la classifica...';
  try {
    if (name) { if (await enroll()) await ONLINE.sync(); else if (my === ask && taken) return askName(ranking, '«' + name + '» è già preso. Scegline un altro per entrare in classifica.'); }
    const b = day ? td : board === 'w' ? ONLINE.week() : 'all', l = await ONLINE.top(b), r = name && mine && !l.some(x => x.id === ONLINE.uid()) ? await ONLINE.rank(b, mine) : 0; if (my !== ask) return;
    let pos = 0; $('tL').replaceChildren(...l.map((x, i) => { if (!i || x.m !== l[i - 1].m) pos = i + 1; const e = document.createElement('li'), a = document.createElement('span'), n = document.createElement('b'), m = document.createElement('span'); a.textContent = pos; n.textContent = x.name; m.textContent = unit(x.m); if (x.id === ONLINE.uid()) { e.className = 'me'; $('tMe').textContent = 'Sei in posizione ' + pos + ' con ' + unit(x.m); } e.append(a, n, m); return e; }));
    if (r) $('tMe').textContent = 'Sei in posizione ' + r + ' con ' + unit(mine); $('tS').textContent = l.length ? '' : 'Ancora nessuno. Il primo posto è libero.';
  } catch { if (my === ask) $('tS').textContent = 'Classifica non raggiungibile. Il tuo risultato resta salvato e parte appena torna la rete.'; }
}
$('bTop').onclick = () => { audio(); ranking(); };
$('tT').onclick = e => { if (e.target.dataset.b) { board = e.target.dataset.b; ranking(); } };
$('tNo').onclick = home; $('tN').onclick = () => askName(ranking); $('tGo').onclick = () => board === 'd' ? solo(today()) : alone();
$('wTop').onclick = () => { board = 'd'; ranking(); };

// ---------- Armadio ----------
let tab = 'p';
function badge() { const l = level().l; $('bArm').textContent = l + me.q.length > me.seen ? 'Armadio, novità!' : 'Armadio'; }
function thumb(k, i, lock) {
  const c = document.createElement('canvas'); c.width = 144; c.height = 144; g = c.getContext('2d'); g.scale(2.4, 2.4);
  if (k === 't' && i) { const m = []; for (let j = 0; j < 9; j++) { const a = puff(i, 6 + j * 3.8, 40 - (j * 7) % 13); a.t = 30; a.r = 2 + j * .35; m.push(a); } m.forEach(dot); g.globalAlpha = 1; }
  bean(k === 't' && i ? 44 : 30, 57, k === 's' && !i ? '#5fe0d0' : '#ffe03d', { look: { s: k === 's' ? i : 0, h: k === 'h' ? i : 0 } });
  g = view; if (lock) c.className = 'lock'; return c;
}
function closet() {
  const lv = level(); $('aP').textContent = lv.need ? 'Livello ' + lv.l + ' di 20. Ancora ' + (lv.need - lv.x) + ' anime per: ' + SETS[PASS[lv.l][0]][PASS[lv.l][1]].n + '.' : 'Pass completato. Hai tutto.';
  $('aF').style.width = (lv.need ? lv.x / lv.need * 100 : 100) + '%';
  for (const b of $('aT').children) b.setAttribute('aria-pressed', b.dataset.t === tab);
  const list = tab === 'p' ? PASS : SETS[tab].map((_, i) => [tab, i]);
  $('aG').replaceChildren(...list.map(([k, i], j) => {
    const it = SETS[k][i], ok = owns(k, i), b = document.createElement('button'), n = document.createElement('b'), s = document.createElement('span');
    n.textContent = it.n; s.textContent = me[k] === i && ok ? 'In uso' : ok ? 'Indossa' : it.d || 'Livello ' + (PASS.findIndex(a => a[0] === k && a[1] === i) + 1);
    b.append(thumb(k, i, !ok), n, s); b.disabled = !ok; b.setAttribute('aria-pressed', me[k] === i && ok);
    b.onclick = () => { me[k] = tab === 'p' && me[k] === i ? 0 : i; saveMe(); tone(520, .1, 'triangle', .1, 700); const y = $('aG').scrollTop; closet(); $('aG').scrollTop = y; $('aG').children[j].focus({ preventScroll: true }); }; return b;
  }));
}
$('bArm').onclick = () => { audio(); mode = 'menu'; show('pArm'); closet(); me.seen = level().l + me.q.length; saveMe(); };
$('aT').onclick = e => { if (e.target.dataset.t) { tab = e.target.dataset.t; closet(); $('aG').scrollTop = 0; } };
$('aNo').onclick = home;
$('tOk').onclick = () => { if (back) show(back); else { hidePanels(); $('dead').hidden = false; } };
$('menu').onclick = goBack;
$('mGo').onclick = () => { if (mus) mus.volume(snd ? 0 : 1); hidePanels(); mode = 'play'; acc = 0; if (paused === 'dead') { mode = 'dead'; $('dead').hidden = false; } };
$('mBk').onclick = () => $('mGo').click();
$('mRe').onclick = () => { if (lone) return alone(); const n = name; load(L.id); life(group ? n : freshName()); };
const sndLabel = () => $('snd').textContent = ['Musica', 'Effetti', 'Muto'][snd];
$('snd').onclick = () => { snd = (snd + 1) % 3; store.set('snd', snd); audio(); if (mus) mus.volume(snd ? 0 : 1); sndLabel(); };
// Un solo gesto per tornare indietro: freccia, Esc, tocco fuori dal riquadro, gesto del telefono.
const BACK = { pMenu: 'mGo', pJoin: 'jNo', pPass: 'sNo', pWin: 'wHome', pArm: 'aNo', pTop: 'tNo', pName: 'cNo', pTxt: 'tOk', pApp: 'iNo' };
function goBack() {
  const o = Object.keys(BACK).find(i => !$(i).hidden); if (o) return $(BACK[o]).click();
  if (mode === 'play') return pause(); if (mode === 'dead' || mode === 'parade') home(); // qui non c'e' nulla da perdere
}
for (const i of ['pMenu', 'pArm', 'pTop', 'pApp']) $(i).addEventListener('click', e => { if (e.target === $(i)) goBack(); });
document.addEventListener('click', e => { const b = e.target.closest?.('button'); if (b) sfx(b.classList.contains('back') ? 'back' : 'tap'); });
// Gesto o tasto "indietro" del telefono: solo sul sito vero, dentro un'altra pagina non va toccato.
if (window.top === window.self) try {
  history.replaceState({ h: 1 }, ''); history.pushState({ g: 1 }, '');
  addEventListener('popstate', () => { if (mode === 'home') return history.back(); goBack(); history.pushState({ g: 1 }, ''); });
} catch {}
let paused = '';
function pause() { if (mode !== 'play') return; paused = mode; mode = 'menu'; if (mus) mus.volume(snd ? 0 : .25); $('mInfo').textContent = lone ? 'Solitario: ' + metres() + ' metri, record ' + best1 + '. Se esci adesso, contano lo stesso.' : 'Morto per te, ' + title(L.id) + '. ' + (C.length === 1 ? '1 morto' : C.length + ' morti') + ' finora, minimo possibile ' + L.toll + '.' + (group ? '' : L.id < 10000 ? ' Se esci, i caduti restano dove sono.' : ' Se esci, la prossima volta ne trovi uno nuovo.'); show('pMenu'); }
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (mode === 'play') pause(); if (ac) ac.suspend().catch(() => {}); } else if (ac) audio(); });

function press() { audio(); if (mode === 'dead' && wait <= 0 && !group) { if (lone) return alone(); life(freshName()); return; } if (mode === 'play') hold = tap = true; if (mode === 'parade' && parade > 40) parade = 1e9; }
cv.addEventListener('pointerdown', e => { e.preventDefault(); press(); });
addEventListener('pointerup', () => hold = false); addEventListener('pointercancel', () => hold = false); addEventListener('blur', () => hold = false);
// iOS: niente lente, selezione o zoom tenendo premuto; l'audio si sblocca solo al rilascio del dito.
cv.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
addEventListener('touchend', audio); addEventListener('click', audio); document.addEventListener('gesturestart', e => e.preventDefault());
cv.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA/.test(e.target.tagName) && e.key !== 'Escape') { if (e.key === 'Enter' && e.target.id === 'nome') $('jGo').click(); if (e.key === 'Enter' && e.target.id === 'next') $('sGo').click(); if (e.key === 'Enter' && e.target.id === 'chi') $('cGo').click(); return; }
  if (e.key === 'Escape') return goBack();
  if (![' ', 'ArrowUp', 'w', 'W'].includes(e.key) || !['play', 'dead', 'parade'].includes(mode)) return;
  e.preventDefault(); if (!e.repeat) press();
});
addEventListener('keyup', e => { if ([' ', 'ArrowUp', 'w', 'W'].includes(e.key)) hold = false; });

// ---------- Passo ----------
function tick() {
  clock++; if (shake > .3) shake *= .86; else shake = 0; squash *= .82;
  for (const a of parts) { a.x += a.vx; a.y += a.vy; a.vy += a.g ?? .3; a.t--; } parts = parts.filter(a => a.t > 0);
  for (const a of pops) { a.y -= .7; a.t--; } pops = pops.filter(a => a.t > 0);
  if (body) body.t = Math.min(1, body.t + 1 / 22);
  if (mode === 'play' || mode === 'home') {
    if (mode === 'home' && calm) return;
    q = { ...p }; const h = mode === 'home' ? ENG.bot(p, bmem, L, C) : hold || tap, air = !p.g, v = p.vy, d = ENG.step(p, h, L, C);
    tap = false; if (p.jumped) { squash = -.3; apex = true; if (mode === 'play') sfx('jump', L.acts[ENG.actAt(L, p.x)].k); }
    if (apex && p.vy >= 0) { apex = false; if (mode === 'play' && !p.g && !p.cut) sfx('apex'); }
    if (p.g && air && v > 3) { squash = .3; if (mode === 'play') sfx('land', v); for (let i = 0; i < 4; i++) parts.push({ x: p.x, y: p.y, vx: Math.random() * 4 - 2, vy: -Math.random() * 1.6, r: 3, col: '#ffffff', t: 14 }); }
    if (mode === 'play' && me.t && owns('t', me.t) && p.t % 3 === 0) parts.push(puff(me.t, p.x - 10, p.y - 10));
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
function puff(t, x, y) { const r = Math.random; return { x, y, vx: -r() * 1.2, vy: t === 3 ? -r() * 1.5 : r() * 2 - 1, r: 2 + r() * 3.5, t: 34, g: t === 2 ? .12 : -.04, k: t, col: pick([['#fff'], ['#ffffff'], ['#d92d3a', '#ffe03d', '#ffffff', '#5fe0d0'], ['#ff7a1a', '#ffb400', '#d92d3a']][t]) }; }
function dot(a) {
  g.globalAlpha = Math.min(1, a.t / 14); g.fillStyle = g.strokeStyle = a.col;
  if (a.k === 2) return g.fillRect(a.x - a.r, a.y - a.r / 2, a.r * 2, a.r * (1 + Math.sin(a.t * .5) * .6));
  g.beginPath(); g.arc(a.x, a.y, a.k === 3 ? a.r * a.t / 26 : a.r, 0, 7); if (a.k === 1) { g.lineWidth = 1.8; g.stroke(); } else g.fill();
}
function bean(x, y, col, o = {}) {
  g.save(); g.translate(x, y); if (o.rot) { g.translate(0, -8); g.rotate(o.rot); g.translate(0, 8); }
  const s = o.sq || 0; g.scale(1 + s, 1 - s);
  g.fillStyle = g.strokeStyle = '#2d1033'; g.lineWidth = 4; g.lineCap = 'round';
  const r = o.run; g.beginPath(); // gambe
  if (r != null) { g.moveTo(-4, -8); g.lineTo(-4 + Math.sin(r) * 7, -1 - Math.max(0, Math.cos(r)) * 4); g.moveTo(4, -8); g.lineTo(4 - Math.sin(r) * 7, -1 - Math.max(0, -Math.cos(r)) * 4); } else { g.moveTo(-5, -8); g.lineTo(-6, 0); g.moveTo(5, -8); g.lineTo(6, 0); }
  if (o.arms) { g.moveTo(-9, -16); g.lineTo(-13, -40); g.moveTo(9, -16); g.lineTo(13, -40); }
  g.stroke();
  const K = o.look || { s: 0, h: 0 }, ob = () => { g.beginPath(); g.roundRect(-11, -31, 22, 26, 11); };
  g.fillStyle = BASE[K.s] || col; ob(); g.fill(); if (K.s) { g.save(); ob(); g.clip(); coat(g, K.s); g.restore(); }
  g.strokeStyle = '#2d1033'; g.lineWidth = 2.5; ob(); g.stroke();
  g.fillStyle = '#2d1033';
  if (o.dead) { g.lineWidth = 2; g.beginPath(); for (const e of [-2, 6]) { g.moveTo(e - 2, -23); g.lineTo(e + 2, -19); g.moveTo(e + 2, -23); g.lineTo(e - 2, -19); } g.stroke(); g.beginPath(); g.arc(2, -13, 2, 0, 7); g.fill(); }
  else { g.beginPath(); g.ellipse(-1, -21, 2.2, 3.4, 0, 0, 7); g.ellipse(6, -21, 2.2, 3.4, 0, 0, 7); g.fill(); if (o.air) { g.beginPath(); g.ellipse(3, -13, 2.5, 3, 0, 0, 7); g.fill(); } }
  hat(g, K.h, clock); g.restore();
}
function lying(x, y, col, look) { bean(x + 15, y - 4, col, { rot: -Math.PI / 2, dead: true, look }); }
function hills(k, base, amp, col, seed) {
  const off = cam.x * k; g.fillStyle = col; g.beginPath(); g.moveTo(-10, 900);
  for (let x = -10; x <= W + 30; x += 14) { const u = (x + off) / 100 + seed; g.lineTo(x, base - amp * (Math.sin(u * .9) + .6 * Math.sin(u * 2.1 + 1) + .5)); }
  g.lineTo(W + 30, 900 + HH); g.lineTo(-10, 900 + HH); g.fill();
}
function sawShape(r, a) { g.save(); g.rotate(a); const n = Math.round(r / 3.2) + 5; g.beginPath(); for (let i = 0; i < n; i++) { const t = i / n * 6.283; g.lineTo(Math.cos(t) * (r + 6), Math.sin(t) * (r + 6)); g.lineTo(Math.cos(t + .26 * 12 / n) * (r - 3), Math.sin(t + .26 * 12 / n) * (r - 3)); } g.closePath(); g.fillStyle = '#fff6ee'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#2d1033'; g.stroke(); g.fillStyle = '#d92d3a'; g.beginPath(); g.arc(0, 0, r * .42, 0, 7); g.fill(); g.stroke(); g.restore(); }

const jam = i => ENG.blocked(C, i) || (lone && body && body.c.h === i); // in solitario conta solo per il disegno
function draw(al) {
  const px = q.x + (p.x - q.x) * al, py = q.y + (p.y - q.y) * al;
  let fx = px; if (mode === 'parade' || mode === 'win') { const t = Math.min(1, Math.max(0, (parade - 30) / 220)), e = t * t * (3 - 2 * t); fx = L.len * (1 - e); }
  if (mode === 'parade' || mode === 'win' || mode === 'homeDead') cam.x = fx; else cam.x = px;
  const portrait = HH > W * 1.1, ground = HH * (mode.startsWith('home') ? (portrait ? .74 : .86) : portrait ? .6 : .72);
  const ty = mode === 'parade' || mode === 'win' ? 0 : Math.min(0, py + 90) * .7; cam.y += (Math.max(ty, -HH * .5) - cam.y) * .08;
  const P = blend(L, cam.x + W * .2); if (night !== !!P.night) { night = !!P.night; document.body.classList.toggle('night', night); }
  const ox = W * .27 - cam.x, oy = ground - cam.y;
  g.setTransform(dpr * sc, 0, 0, dpr * sc, 0, 0);
  const sg = g.createLinearGradient(0, 0, 0, ground); sg.addColorStop(0, P.sky[0]); sg.addColorStop(1, P.sky[1]); g.fillStyle = sg; g.fillRect(0, 0, W, HH);
  g.fillStyle = P.sun; g.beginPath(); g.arc(W * .76, ground - 120, Math.min(120, W * .2), 0, 7); g.fill();
  const zk = L.acts[ENG.actAt(L, cam.x)].k;
  if (zk === 'luna' || zk === 'inferno' || zk === 'circo') for (let i = 0; i < 26; i++) { // stelle, scintille, coriandoli
    const u = (i * 137.5 + (zk === 'luna' ? -cam.x * .04 : Math.sin(clock * .02 + i) * 14 - cam.x * .3)) % W, v = zk === 'luna' ? (i * 61) % ground : zk === 'inferno' ? ground - (i * 47 + clock * 1.4) % ground : (i * 47 + clock * .8) % ground;
    g.fillStyle = zk === 'luna' ? '#fff' : zk === 'inferno' ? '#ffd24a' : ['#d92d3a', '#ffe03d', '#12b5b0'][i % 3]; const z = 1.5 + i % 3; g.fillRect(u < 0 ? u + W : u, v, zk === 'circo' ? z * 2 : z, z);
  }
  hills(.12, ground - 50, 34, P.far, 2); hills(.3, ground - 14, 26, P.mid, 7);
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
    g.font = '700 15px Figtree,sans-serif'; const ls = []; let l = ''; for (const w of s.s.split(' ')) { if ((l + w).length > 26) { ls.push(l.trim()); l = ''; } l += w + ' '; } ls.push(l.trim());
    const h = ls.length * 19 + 16; g.fillStyle = '#2d1033'; g.fillRect(s.x - 3, -60, 6, 60); g.fillStyle = '#fff6ee'; g.beginPath(); g.roundRect(s.x - 112, -118 - h, 224, h, 10); g.fill(); g.fillStyle = '#2d1033'; g.fillRect(s.x - 3, -118, 6, 60); ls.forEach((t, i) => g.fillText(t, s.x, -118 - h + 24 + i * 19)); }
  // traguardo
  if (vis(L.len - 60, L.len + 120)) { g.fillStyle = '#fff6ee'; g.fillRect(L.len, -150, 8, 150); for (let a = 0; a < 6; a++) for (let b = 0; b < 4; b++) { g.fillStyle = (a + b) % 2 ? '#fff6ee' : '#2d1033'; g.fillRect(L.len + 8 + a * 13, -150 + b * 13 + Math.sin(clock * .1 + a) * 3, 13, 13); } }
  // caduti
  C.forEach((c, i) => {
    if (!vis(c.x - 50, c.x + 50) || (body && body.c === c && body.t < 1)) return; const py2 = c.h < 0 ? c.y : L.haz[c.h].k === 'saw' ? -L.haz[c.h].r + 4 : L.haz[c.h].k === 'crush' ? 0 : L.haz[c.h].k === 'geyser' ? -8 : L.haz[c.h].k === 'bat' ? -6 : -2 * L.haz[c.h].r + 5, col = skin(who[i]), k = c.k ? { s: c.k[0], h: c.k[1] } : null, z = c.h >= 0 && L.haz[c.h];
    if (z && z.k === 'crush') bean(c.x, 0, col, { arms: true, dead: true, look: k }); else lying(c.x, py2, col, k);
    if (group) { g.font = '700 13px Figtree,sans-serif'; g.fillStyle = '#fff6ee'; g.strokeStyle = '#2d1033'; g.lineWidth = 4; g.lineJoin = 'round'; const ny = py2 - 24 - (z && z.k === 'crush' ? 80 : 0); g.strokeText(who[i], c.x, ny); g.fillText(who[i], c.x, ny); }
    if ((mode === 'parade' || mode === 'win') && c.x > cam.x - W * .1) { const up = Math.min(150, (c.x - cam.x + W * .1) * .5) + Math.sin(clock * .08 + i) * 6; g.globalAlpha = .85; bean(c.x + Math.sin(clock * .05 + i) * 8, c.y - 24 - up, '#ffffff', { run: clock * .2, look: k && { s: 0, h: k.h } }); g.strokeStyle = '#ffe03d'; g.lineWidth = 3; g.beginPath(); g.ellipse(c.x + Math.sin(clock * .05 + i) * 8, c.y - 62 - up, 10, 3.5, 0, 0, 7); g.stroke(); g.globalAlpha = 1; }
  });
  if (body && body.t < 1) { const t = body.t, x = body.x + (body.tx - body.x) * t, y = body.y + (body.ty - body.y) * t - Math.sin(t * Math.PI) * 46; bean(x, y, skin(body.n), { rot: -t * Math.PI * 2.5, dead: true, look: { s: body.c.k[0], h: body.c.k[1] } }); }
  if (lone && body && body.t >= 1) { const z = L.haz[body.c.h], k = { s: look.s, h: look.h }; if (z && z.k === 'crush') bean(body.tx, 0, skin(name), { arms: true, dead: true, look: k }); else lying(body.tx, z && z.k === 'saw' ? 4 - z.r : z && z.r && z.k !== 'bat' ? 5 - 2 * z.r : body.ty, skin(name), k); }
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
  if (mode !== 'menu') { acc += dt * .06 * rate(); while (acc >= 1) { acc--; tick(); } }
  draw(mode === 'play' || mode === 'home' ? acc : 1); requestAnimationFrame(frame);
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

addEventListener('resize', size); size(); sndLabel(); home(); if (!store.get('chi') && !store.get('dopo')) askName(home); requestAnimationFrame(frame);
window.__t = { get s() { return { mode, p, L, C, who, name }; }, tick, bot: () => ENG.bot(p, bmem, L, C), set hold(v) { hold = v; }, encode, decode, shareText, rate, get mus() { return mus; }, get ac() { return ac; }, me, level, earn };
}
