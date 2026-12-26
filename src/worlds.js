// Aspetto dei mondi: colori, sfondi e disegno delle trappole. g = contesto del canvas.
const LOOK = {
  cimitero: { sky: ['#12b5b0', '#b9efc9'], sun: '#fff3a8', far: '#7fd8c0', mid: '#2f9a9c', gr: '#3a1441', lip: '#7a2c66', deep: '#2d1033' },
  fabbrica: { sky: ['#ffae2b', '#ffeaa8'], sun: '#fff8dc', far: '#ffcb5c', mid: '#dd8236', gr: '#3b2230', lip: '#93503d', deep: '#2c1823' },
  luna: { sky: ['#1c2a66', '#8095dc'], sun: '#a5ecff', far: '#5c70bd', mid: '#3d4e99', gr: '#484d7d', lip: '#d3d8f4', deep: '#393d68', night: 1 },
  inferno: { sky: ['#a30f2a', '#ff8d42'], sun: '#ffd24a', far: '#e2532f', mid: '#8a1530', gr: '#2b0d18', lip: '#ff5a2c', deep: '#1c070f', night: 1 },
  grotta: { sky: ['#0f3836', '#2f7a6b'], sun: '#3f9480', far: '#22594f', mid: '#17443f', gr: '#0e2527', lip: '#3fae8c', deep: '#081a1b', night: 1 },
  circo: { sky: ['#ff7fae', '#ffe3cc'], sun: '#fff3dc', far: '#ffa9bd', mid: '#e0608f', gr: '#5a1745', lip: '#ffe03d', deep: '#470f36' }
};
const hexes = new Map(), rgb = h => { if (!hexes.has(h)) hexes.set(h, [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))); return hexes.get(h); };
const mix = (a, b, t) => { if (t <= 0 || a === b) return a; if (t >= 1) return b; const x = rgb(a), y = rgb(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join()})`; };
// Passando da un mondo all'altro i colori sfumano.
function blend(L, x) {
  const i = ENG.actAt(L, x), a = LOOK[L.acts[i].k], n = L.acts[i + 1], t = n ? Math.max(0, 1 - (n.x - x) / 160) : 0, b = n ? LOOK[n.k] : a, o = { night: t > .5 ? b.night : a.night };
  for (const k of ['sun', 'far', 'mid', 'gr', 'lip', 'deep']) o[k] = mix(a[k], b[k], t); o.sky = [0, 1].map(k => mix(a.sky[k], b.sky[k], t));
  o.dark = (ENG.ACTS[L.acts[i].k].z === 'dark' ? 1 - t : 0) + (n && ENG.ACTS[n.k].z === 'dark' ? t : 0); return o;
}
// Oggetti di scena appoggiati a terra, dietro chi corre.
function scenery(L) {
  const o = []; L.segs.forEach((s, i) => { if (s.s || s.y !== 0 || s.b - s.a < 90) return; for (let x = Math.max(s.a, 0) + 46; x < s.b - 40; x += 150) o.push({ x, k: L.acts[ENG.actAt(L, x)].k, v: (i * 7 + Math.floor(x)) % 3 }); }); return o;
}
function prop(g, d, c, clock) {
  g.save(); g.translate(d.x, 0); g.fillStyle = c; const R = (...a) => g.fillRect(...a), A = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  if (d.k === 'cimitero') { if (d.v === 1) { R(-4, -46, 8, 46); R(-15, -36, 30, 8); } else { g.beginPath(); g.roundRect(-15, -34 - d.v * 5, 30, 44 + d.v * 5, 14); g.fill(); } }
  if (d.k === 'fabbrica') { R(-14, -90 - d.v * 22, 20, 90 + d.v * 22); R(-18, -94 - d.v * 22, 28, 8); g.globalAlpha = .35; for (let i = 0; i < 3; i++) { const t = (clock * .008 + i / 3) % 1; A(-4 + t * 26, -104 - d.v * 22 - t * 60, 7 + t * 12); } }
  if (d.k === 'luna') { g.beginPath(); g.ellipse(0, 2, 30 + d.v * 8, 13, 0, Math.PI, 0); g.fill(); if (d.v === 1) { R(-2, -62, 4, 62); R(0, -62, 28, 18); } }
  if (d.k === 'inferno') { const f = Math.sin(clock * .15 + d.x) * 6; g.beginPath(); g.moveTo(-16, 0); g.quadraticCurveTo(-20, -26, -4, -50 - d.v * 12 - f); g.quadraticCurveTo(-2, -30, 6, -34 + f); g.quadraticCurveTo(20, -18, 15, 0); g.fill(); }
  if (d.k === 'grotta') { g.beginPath(); g.moveTo(-14, 0); g.lineTo(-4, -44 - d.v * 14); g.lineTo(5, -14); g.lineTo(12, -28); g.lineTo(18, 0); g.fill(); }
  if (d.k === 'circo') { if (d.v === 1) { R(-2, -96, 4, 96); g.beginPath(); g.moveTo(2, -96); g.lineTo(28, -86); g.lineTo(2, -76); g.fill(); } else { g.beginPath(); g.moveTo(-34, 0); g.lineTo(-28, -38); g.lineTo(0, -72); g.lineTo(28, -38); g.lineTo(34, 0); g.fill(); } }
  g.restore();
}
function rock(g, r, a, c) {
  g.save(); g.rotate(a); g.beginPath(); for (let i = 0; i < 11; i++) { const t = i / 11 * 6.283, q = r * (i % 3 ? 1.05 : .92); g.lineTo(Math.cos(t) * q, Math.sin(t) * q); } g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = 3; g.strokeStyle = '#2d1033'; g.stroke();
  g.fillStyle = '#2d103355'; for (const [x, y, q] of [[-.4, -.35, .2], [.35, .1, .26], [-.2, .5, .15]]) { g.beginPath(); g.arc(x * r, y * r, q * r, 0, 7); g.fill(); } g.restore();
}
function ball(g, r, a) { g.save(); g.rotate(a); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fff6ee' : '#d92d3a'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, i * .7854, (i + 1) * .7854 + .02); g.fill(); } g.fillStyle = '#ffe03d'; g.beginPath(); g.arc(0, 0, r * .24, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = '#2d1033'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.restore(); }
function batty(g, t) {
  const f = Math.sin(t * .5) * 9; g.fillStyle = '#2d1033'; g.strokeStyle = '#ffe03d'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -3); g.quadraticCurveTo(-14, -16 - f, -27, -4 - f); g.quadraticCurveTo(-18, -2, -14, 5); g.quadraticCurveTo(-7, 1, 0, 8); g.quadraticCurveTo(7, 1, 14, 5); g.quadraticCurveTo(18, -2, 27, -4 - f); g.quadraticCurveTo(14, -16 - f, 0, -3); g.fill(); g.stroke();
  g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); g.fillStyle = '#ffe03d'; g.beginPath(); g.arc(-3.5, -1, 2, 0, 7); g.arc(3.5, -1, 2, 0, 7); g.fill();
}
function icicle(g, c) { g.fillStyle = c; g.strokeStyle = '#2d1033'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-15, -26); g.lineTo(15, -26); g.lineTo(3, 14); g.lineTo(-3, 14); g.closePath(); g.fill(); g.stroke(); }
