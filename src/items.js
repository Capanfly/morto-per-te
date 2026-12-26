// Oggetti. L'ordine degli array finisce nei codici dei gruppi: aggiungere solo in fondo, mai riordinare.
const SKINS = [
  { n: 'Misto' }, { n: 'A pois' }, { n: 'Zebra' }, { n: 'Anguria' }, { n: 'Mummia' }, { n: 'Scheletro' },
  { n: 'Lava' }, { n: 'Galassia' }, { n: 'Arlecchino' }, { n: 'Oro massiccio' }];
const HATS = [
  { n: 'Niente' }, { n: 'Cono stradale' }, { n: 'Cilindro' }, { n: 'Fungo' }, { n: 'Pentola' }, { n: 'Elica' }, { n: 'Cactus' }, { n: 'Torta' }, { n: 'Lumino' },
  { n: 'Corona', q: 'min', d: 'Finisci un livello con il minimo di morti' }, { n: 'Aureola', q: 'cento', d: 'Muori 100 volte' },
  { n: 'Vichingo', q: 'tre', d: 'Gioca 3 giorni di fila' }, { n: 'Corna', q: 'modi', d: 'Muori in 7 modi diversi' }, { n: 'Papera', q: 'gruppo', d: 'Muori in un gruppo già iniziato da altri' }, { n: 'Alloro', q: 'km5', d: 'Finisci i 5 km del Solitario' }];
const TRAILS = [{ n: 'Niente' }, { n: 'Bolle' }, { n: 'Coriandoli' }, { n: 'Fuoco' }];
const SETS = { s: SKINS, h: HATS, t: TRAILS };
// Il pass: 20 livelli, un premio ciascuno.
const PASS = [['h', 1], ['s', 1], ['t', 1], ['h', 2], ['s', 2], ['h', 3], ['s', 3], ['h', 4], ['s', 4], ['t', 2], ['h', 5], ['s', 5], ['h', 6], ['s', 6], ['h', 7], ['s', 7], ['h', 8], ['t', 3], ['s', 8], ['s', 9]];
const cost = i => 40 + 8 * i;

// Motivo del corpo: disegnato dentro la sagoma, gia' ritagliata (x -11..11, y -31..-5).
function coat(g, s) {
  const R = (c, ...r) => { g.fillStyle = c; for (const q of r) g.fillRect(...q); };
  const O = (c, ...r) => { g.fillStyle = c; for (const [x, y, a] of r) { g.beginPath(); g.arc(x, y, a, 0, 7); g.fill(); } };
  if (s === 1) O('#d92d3a', [-7, -26, 2.6], [1, -29, 2.2], [9, -27, 2.4], [-8, -15, 2.8], [-1, -8, 2.6], [8, -10, 2.8]);
  if (s === 2) { R('#fff', [-12, -32, 24, 30]); g.strokeStyle = '#2d1033'; g.lineWidth = 3; g.beginPath(); for (let y = -30; y < 0; y += 7) { g.moveTo(-12, y); g.lineTo(-4, y + 3); g.moveTo(12, y + 1); g.lineTo(9, y + 3); } g.stroke(); }
  if (s === 3) { R('#ff5a5f', [-12, -32, 24, 30]); R('#fff6ee', [-12, -11, 24, 3]); R('#2f9e44', [-12, -8, 24, 6]); O('#2d1033', [-7, -27, 1.3], [-8, -15, 1.3], [1, -28, 1.3], [8, -14, 1.3]); }
  if (s === 4) { R('#efe3c4', [-12, -32, 24, 30]); g.strokeStyle = '#a58f62'; g.lineWidth = 1.6; g.beginPath(); for (const y of [-28, -25, -15, -11, -7]) { g.moveTo(-12, y); g.lineTo(12, y + 3); } g.stroke(); }
  if (s === 5) { R('#2d1033', [-12, -32, 24, 30]); O('#fff', [2, -21, 8]); R('#fff', [-1, -14, 3, 9], [-7, -12, 15, 2], [-6, -8.5, 13, 2]); }
  if (s === 6) { R('#3b1020', [-12, -32, 24, 30]); g.strokeStyle = '#ff7a1a'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-10, -30); g.lineTo(-5, -23); g.lineTo(-9, -15); g.lineTo(-2, -9); g.lineTo(-4, -4); g.moveTo(-2, -9); g.lineTo(7, -11); g.lineTo(11, -6); g.moveTo(2, -32); g.lineTo(5, -28); g.lineTo(11, -28); g.stroke(); O('#ffb400', [2, -21, 6.5]); }
  if (s === 7) { R('#3d2a9c', [-12, -32, 24, 30]); O('#b04fd0', [-6, -10, 7]); O('#5fe0d0', [8, -28, 5]); O('#fff', [-7, -26, 1], [-9, -18, .9], [0, -8, 1.1], [7, -12, 1], [1, -29, .9]); O('#d9ccff', [2, -21, 6.5]); }
  if (s === 8) for (let a = 0; a < 4; a++) for (let b = 0; b < 5; b++) { g.fillStyle = ['#d92d3a', '#ffe03d', '#5fe0d0', '#fff'][(a + b * 3) % 4]; g.beginPath(); const x = -12 + a * 8, y = -31 + b * 7; g.moveTo(x, y - 5); g.lineTo(x + 5, y); g.lineTo(x, y + 5); g.lineTo(x - 5, y); g.fill(); }
  if (s === 9) { R('#ffc21f', [-12, -32, 24, 30]); R('#ffe98a', [-9, -32, 4, 30]); R('#d18a00', [8, -32, 4, 30]); O('#fff', [-6, -27, 1.6]); }
}
const BASE = { 2: '#fff', 5: '#2d1033', 6: '#3b1020', 8: '#fff' };

function hat(g, h, t = 0) {
  if (!h) return; const ink = '#2d1033'; g.lineWidth = 2.2; g.strokeStyle = ink; g.lineJoin = 'round';
  const P = (c, ...q) => { g.fillStyle = c; g.beginPath(); q.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.stroke(); };
  const B = (c, x, y, w, k, r = 2) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, k, r); g.fill(); g.stroke(); };
  const E = (c, x, y, a, b) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); g.stroke(); };
  if (h === 1) { P('#ff7a1a', [-7, -29], [-2, -49], [2, -49], [7, -29]); g.fillStyle = '#fff'; g.fillRect(-4.5, -40, 9, 5); B('#ff7a1a', -11, -31, 22, 4); }
  if (h === 2) { B(ink, -8, -48, 16, 18); g.fillStyle = '#d92d3a'; g.fillRect(-8, -36, 16, 4); B(ink, -13, -32, 26, 4); }
  if (h === 3) { g.fillStyle = '#d92d3a'; g.beginPath(); g.ellipse(0, -28, 16, 16, 0, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; for (const [x, y, r] of [[-8, -33, 3], [1, -39, 3.6], [9, -33, 2.6]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
  if (h === 4) { B('#8f9bb0', -11, -42, 22, 15, 3); B('#5b667c', 11, -40, 13, 4); B('#c9d2e0', -13, -31, 26, 4); }
  if (h === 5) { g.fillStyle = '#0a8f8a'; g.beginPath(); g.ellipse(0, -28, 11, 9, 0, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, -37); g.lineTo(0, -44); g.stroke(); E('#ffe03d', 0, -45, 3 + 11 * Math.abs(Math.cos(t * .3)), 2.4); }
  if (h === 6) { B('#3aa655', -4, -52, 8, 24, 4); B('#3aa655', -12, -46, 5, 10, 2.5); B('#3aa655', 7, -49, 5, 10, 2.5); E('#ff9ecb', 0, -53, 4, 3); }
  if (h === 7) { B('#ffd2e3', -12, -40, 24, 12, 3); g.fillStyle = '#d92d3a'; g.fillRect(-11, -35, 22, 3); B('#fff', -1.5, -48, 3, 8, 1); E('#ffb400', 0, -51, 2, 3); }
  if (h === 8) { B('#d92d3a', -7, -44, 14, 15, 3); E('#ffe03d', 0, -48, 3, 5); }
  if (h === 9) P('#ffc21f', [-11, -28], [-13, -44], [-5, -36], [0, -47], [5, -36], [13, -44], [11, -28]);
  if (h === 10) { g.strokeStyle = ink; g.lineWidth = 6; g.beginPath(); g.ellipse(0, -41, 11, 4, 0, 0, 7); g.stroke(); g.strokeStyle = '#ffe03d'; g.lineWidth = 3; g.stroke(); }
  if (h === 11) { P('#fff6ee', [-9, -32], [-20, -36], [-20, -48], [-14, -40], [-8, -38]); P('#fff6ee', [9, -32], [20, -36], [20, -48], [14, -40], [8, -38]); g.fillStyle = '#8f9bb0'; g.beginPath(); g.ellipse(0, -28, 12, 13, 0, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); B('#ffc21f', -12, -31, 24, 4); }
  if (h === 12) { P('#d92d3a', [-10, -26], [-12, -42], [-2, -31]); P('#d92d3a', [10, -26], [12, -42], [2, -31]); }
  if (h === 14) { g.lineWidth = 1.5; for (let i = -4; i < 5; i++) { g.save(); g.translate(i * 3.1, -30 - (16 - i * i) * .28); g.rotate(i * .28 + (i % 2 ? .5 : -.5)); E(i % 2 ? '#ffc21f' : '#ffe03d', 0, -3, 2.6, 5.5); g.restore(); } }
  if (h === 13) { E('#ffe03d', -1, -34, 11, 6); E('#ffe03d', 5, -43, 6, 6); P('#ff7a1a', [10, -44], [17, -41], [10, -39]); g.fillStyle = ink; g.beginPath(); g.arc(6, -44, 1.4, 0, 7); g.fill(); }
}
