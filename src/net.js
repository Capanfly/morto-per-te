// Stanze per giocare insieme, ognuno dal suo telefono. Collegamento diretto (WebRTC) quando la rete lo permette,
// altrimenti i messaggi passano dal database. Chi crea la stanza fa da centro: gli altri parlano solo con lui.
const NET = (() => {
  const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', now = () => performance.now();
  const url = async p => `${ONLINE.rt}/rooms/${p}.json?${ONLINE.ns}auth=${await ONLINE.token()}`;
  async function req(method, p, body, more) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 9000);
    try { const r = await fetch(await url(p), { method, signal: c.signal, body: body === undefined ? undefined : JSON.stringify(body), ...more }); if (r.status === 401) ONLINE.stale(); if (!r.ok) { const e = Error('http ' + r.status); e.status = r.status; throw e; } return await r.json().catch(() => null); } finally { clearTimeout(t); }
  }
  class Room {
    constructor(code, host) { this.code = code; this.host = host; this.me = ONLINE.uid(); this.tree = null; this.peers = new Map(); this.onroom = this.onmsg = this.ongone = () => {}; this.dead = false; this.busy = false; this.next = null; this.lastPut = 0; }
    async listen() {
      if (this.dead) return; const es = this.es = new EventSource(await url(this.code)); if (this.dead) return es.close();
      const on = (patch, e) => { const { path, data } = JSON.parse(e.data), k = path.split('/').filter(Boolean); if (patch) for (const [a, v] of Object.entries(data)) this.put([...k, ...a.split('/')], v); else this.put(k, data); };
      es.addEventListener('put', e => on(false, e)); es.addEventListener('patch', e => on(true, e));
      const again = () => { es.close(); if (this.es === es && !this.dead) { ONLINE.stale(); setTimeout(() => this.listen().catch(() => setTimeout(() => this.listen().catch(() => {}), 3000)), 800); } };
      es.addEventListener('cancel', again); es.addEventListener('auth_revoked', again); es.onerror = () => { if (es.readyState === 2) again(); };
    }
    put(k, v) {
      if (this.dead) return; if (!k.length) { const had = this.tree; this.tree = v; if (!v) { if (had || !this.host) this.gone(); return; } for (const u in v.m || {}) this.msg(u, v.m[u]); for (const u in v.w || {}) this.wire(u, v.w[u]); return this.onroom(); }
      let o = this.tree || (this.tree = {}); for (const a of k.slice(0, -1)) o = o[a] && typeof o[a] === 'object' ? o[a] : (o[a] = {}); const z = k[k.length - 1]; if (v === null) delete o[z]; else o[z] = v;
      if (k[0] === 'h' && v === null) return this.gone();
      if (k[0] === 'm') { if (k[1]) this.msg(k[1], v); else for (const u in v || {}) this.msg(u, v[u]); }
      else if (k[0] === 'w') { if (k[1]) this.wire(k[1], this.tree.w[k[1]] || {}); else for (const u in v || {}) this.wire(u, v[u]); }
      else { if (k[0] === 'p' && this.host) for (const u of this.peers.keys()) if (!this.tree.p?.[u]) this.drop(u); this.onroom(); }
    }
    gone() { if (this.dead) return; this.close(false); this.ongone(); }
    msg(u, s) { if (u === this.me || typeof s !== 'string' || (!this.host && u !== this.tree?.h)) return; let d; try { d = JSON.parse(s); } catch { return; } if (d && typeof d === 'object') this.onmsg(u, d); }
    members() { return Object.entries(this.tree?.p || {}).map(([u, a]) => ({ u, n: String(a.n || '?').slice(0, 14), k: a.k | 0 })); }
    direct(u) { return this.peers.get(u)?.dc?.readyState === 'open'; }
    // --- collegamento diretto
    pc(u) { const c = new RTCPeerConnection({ iceServers: ONLINE.stun === false ? [] : [{ urls: 'stun:stun.l.google.com:19302' }] }), a = { c, dc: null }; this.drop(u); this.peers.set(u, a); return a; }
    drop(u) { const a = this.peers.get(u); if (a) { this.peers.delete(u); try { a.c.close(); } catch {} } }
    chan(u, a, dc) { a.dc = dc; dc.onmessage = e => { if (typeof e.data === 'string' && e.data.length < 16000) this.msg(u, e.data); }; }
    async gather(c) { if (c.iceGatheringState !== 'complete') await new Promise(r => { const t = setTimeout(r, 1800); c.addEventListener('icegatheringstatechange', () => { if (c.iceGatheringState === 'complete') { clearTimeout(t); r(); } }); }); return c.localDescription.sdp; }
    async dial() { // ospite -> chi ha creato la stanza
      if (!window.RTCPeerConnection || this.host || this.dead) return; const h = this.tree?.h; if (!h) return;
      try { const a = this.pc(h); this.chan(h, a, a.c.createDataChannel('g', { ordered: false, maxRetransmits: 0 })); a.id = Math.random().toString(36).slice(2, 9); await a.c.setLocalDescription(await a.c.createOffer()); const sdp = await this.gather(a.c); await req('PUT', `${this.code}/w/${this.me}/o`, JSON.stringify({ id: a.id, sdp })); } catch { this.drop(h); }
    }
    async wire(u, w) {
      try {
        if (this.host && w.o && window.RTCPeerConnection) { const o = JSON.parse(w.o); if (this.peers.get(u)?.id === o.id || !this.tree.p?.[u]) return; const a = this.pc(u); a.id = o.id; a.c.ondatachannel = e => this.chan(u, a, e.channel); await a.c.setRemoteDescription({ type: 'offer', sdp: o.sdp }); await a.c.setLocalDescription(await a.c.createAnswer()); const sdp = await this.gather(a.c); await req('PUT', `${this.code}/w/${u}/a`, JSON.stringify({ id: o.id, sdp })); }
        if (!this.host && u === this.me && w.a) { const r = JSON.parse(w.a), a = this.peers.get(this.tree.h); if (a && a.id === r.id && !a.set) { a.set = true; await a.c.setRemoteDescription({ type: 'answer', sdp: r.sdp }); } }
      } catch {}
    }
    // --- invio: sempre l'ultimo messaggio, che contiene anche cio' che potrebbe essersi perso
    send(d) {
      if (this.dead) return; const s = JSON.stringify(d); let relay = false;
      for (const u of this.host ? this.members().map(m => m.u).filter(u => u !== this.me) : [this.tree?.h]) { const a = this.peers.get(u); if (a?.dc?.readyState === 'open') { try { a.dc.send(s); } catch { relay = true; } } else relay = true; }
      if (relay) this.relay(s);
    }
    get slow() { return this.host ? this.members().some(m => m.u !== this.me && !this.direct(m.u)) : !this.direct(this.tree?.h); }
    async relay(s) {
      this.next = s; if (this.busy) return; this.busy = true;
      while (this.next && !this.dead) { const w = 90 - (now() - this.lastPut); if (w > 0) await new Promise(r => setTimeout(r, w)); const x = this.next; this.next = null; this.lastPut = now(); await req('PUT', `${this.code}/m/${this.me}`, x, {}).catch(() => {}); }
      this.busy = false;
    }
    kick(u) { if (this.host) { this.drop(u); req('DELETE', `${this.code}/p/${u}`).catch(() => {}); } }
    async close(tell = true) {
      if (this.dead) return; this.dead = true; this.es?.close(); for (const u of [...this.peers.keys()]) this.drop(u);
      if (tell) await req('DELETE', this.host ? this.code : `${this.code}/p/${this.me}`, undefined, { keepalive: true }).catch(() => {});
    }
  }
  async function create(name, hat) {
    await ONLINE.token(); for (let i = 0; i < 4; i++) {
      const code = Array.from(crypto.getRandomValues(new Uint8Array(5)), x => ABC[x % ABC.length]).join('');
      try { await req('PUT', code, { h: ONLINE.uid(), at: { '.sv': 'timestamp' }, p: { [ONLINE.uid()]: { n: name, k: hat } } }); } catch (e) { if (e.status === 401 && i < 3) continue; throw e; }
      const r = new Room(code, true); await r.listen(); return r;
    }
  }
  async function join(code, name, hat) { // null = stanza inesistente
    await ONLINE.token(); const h = await req('GET', code + '/h'); if (!h) return null; const r = new Room(code, h === ONLINE.uid());
    await req('PUT', `${code}/p/${ONLINE.uid()}`, { n: name, k: hat }); await r.listen(); return r;
  }
  return { create, join, valid: c => /^[A-Z2-9]{5}$/.test(c) };
})();
