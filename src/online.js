// Classifica online (Firebase, senza librerie). Senza CFG il gioco funziona solo in locale.
// La chiave web di Firebase non e' un segreto: a proteggere i dati sono le regole in firestore.rules. Fuori dal sito (prove, copie) resta tutto locale.
const ONLINE = (() => {
  const CFG = window.MPT_CFG || (location.hostname === 'capanfly.github.io' ? { project: 'morto-per-te', key: 'AIzaSyD3Ur--IhEf5TfWGe3iHXPq4gvnOe3-tG0', rt: 'https://morto-per-te-default-rtdb.europe-west1.firebasedatabase.app' } : { project: '', key: '' });
  const AUTH = CFG.auth || 'https://identitytoolkit.googleapis.com', TOKEN = CFG.token || 'https://securetoken.googleapis.com', DB = CFG.db || 'https://firestore.googleapis.com';
  const root = `projects/${CFG.project}/databases/(default)/documents`, url = `${DB}/v1/${root}`;
  const ls = { get(k) { try { return JSON.parse(localStorage.getItem('mpt.' + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem('mpt.' + k, JSON.stringify(v)); } catch {} } };
  const week = () => 'w' + Math.floor((Date.now() - 345600000) / 604800000);
  const idOf = n => 'n_' + n.toLowerCase();
  const asc = b => b[0] === 'd'; // livello di oggi: vince chi ha meno morti
  const imp = () => { const o = ls.get('imp'); return !o || !o.b ? 0 : o.b * 10000 + 9999 - Math.min(9999, o.w || o.a || o.n || 1); }; // L'Impossibile in un numero solo: prima la percentuale, poi meno tentativi
  let tok = null, exp = 0;
  async function call(u, body, auth) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 9000);
    try {
      const r = await fetch(u, { method: body ? 'POST' : 'GET', signal: c.signal, headers: { ...(body && { 'Content-Type': 'application/json' }), ...(auth && { Authorization: 'Bearer ' + auth }) }, body: body && JSON.stringify(body) });
      const j = await r.json().catch(() => ({})); if (!r.ok) { const e = Error('http ' + r.status); e.status = r.status; throw e; } return j;
    } finally { clearTimeout(t); }
  }
  async function token() { // identita' anonima legata a questo dispositivo
    if (tok && Date.now() < exp) return tok; const a = ls.get('auth'); let j;
    if (a) { j = await call(`${TOKEN}/v1/token?key=${CFG.key}`, { grant_type: 'refresh_token', refresh_token: a.r }); tok = j.id_token; ls.set('auth', { u: a.u, r: j.refresh_token || a.r }); }
    else { j = await call(`${AUTH}/v1/accounts:signUp?key=${CFG.key}`, { returnSecureToken: true }); tok = j.idToken; ls.set('auth', { u: j.localId, r: j.refreshToken }); }
    exp = Date.now() + 50 * 60e3; return tok;
  }
  const uid = () => ls.get('auth')?.u;
  const commit = async w => call(url + ':commit', { writes: [w] }, await token());
  // true = nome tuo, false = gia' preso. Lancia un errore se non c'e' rete.
  async function claim(name) {
    await token();
    try { await commit({ update: { name: `${root}/names/${idOf(name)}`, fields: { name: { stringValue: name }, uid: { stringValue: uid() } } }, currentDocument: { exists: false } }); }
    catch (e) { if (!e.status) throw e; const d = await call(`${url}/names/${encodeURIComponent(idOf(name))}`).catch(x => { if (x.status === 404) throw e; throw x; }); if (d.fields.uid.stringValue !== uid()) return false; }
    ls.set('claimed', name); return true;
  }
  // Manda solo cio' che non e' ancora arrivato: un risultato fatto senza rete parte la volta dopo.
  let busy = null, plain = false;
  const card = () => { const a = ls.get('me') || {}; return [a.cn, a.ca, a.cp].map(x => x || 0).join('.'); };
  async function push() {
    const name = ls.get('claimed'), dy = ls.get('day'); if (!CFG.project || !name) return;
    const wk = ls.get('week2'), sent = ls.get('sent') || {}, jobs = [['all', ls.get('solo2')], ...(wk && wk.w === week() ? [[wk.w, wk.m]] : []), ...(dy ? [[dy.d, dy.m]] : []), ['imp', imp()]];
    const old = ls.get('sentn'), c = card(), look = c !== (ls.get('sentc') || '0.0.0'), redo = (old && old !== name) || (look && !plain); let fine = true; // nome o scheda cambiati: si riscrivono le righe gia' mandate
    for (const [b, m] of jobs) if (redo && m || (asc(b) ? !sent[b] || m < sent[b] : m > (sent[b] || 0))) {
      const put = async full => commit({ update: { name: `${root}/boards/${b}/scores/${uid() || (await token(), uid())}`, fields: { name: { stringValue: name }, m: { integerValue: String(m) }, ...(full && { c: { stringValue: c } }) } }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }] });
      try { await put(!plain).catch(async e => { if (e.status !== 403 || plain) throw e; try { await put(false); plain = true; } catch (x) { if (!asc(b) && b !== 'imp') plain = true; throw x; } }); } // regole vecchie: la scheda non e' ancora ammessa, il risultato si'
      catch (e) { if (e.status !== 403) throw e; if (b === 'imp') continue; if (!asc(b)) fine = false; } // 403: sul server c'e' gia' un risultato uguale o migliore
      if (/^[dw]\d/.test(b) && sent[b] !== m) ls.set('race', { ...ls.get('race'), [b]: m }); // in gara: il premio arriva a classifica chiusa
      sent[b] = m; ls.set('sent', { all: sent.all, imp: sent.imp, [week()]: sent[week()], ...(dy && { [dy.d]: sent[dy.d] }) });
    }
    if (!redo || fine) ls.set('sentn', name); if (!plain && fine) ls.set('sentc', c);
  }
  const sync = () => busy = (busy || Promise.resolve()).catch(() => {}).then(push);
  async function top(b, n = 50) {
    const r = await call(`${url}/boards/${b}:runQuery`, { structuredQuery: { from: [{ collectionId: 'scores' }], orderBy: [{ field: { fieldPath: 'm' }, direction: asc(b) ? 'ASCENDING' : 'DESCENDING' }], limit: n } });
    return r.filter(x => x.document).map(x => ({ id: x.document.name.split('/').pop(), name: String(x.document.fields.name?.stringValue || '?').slice(0, 14), m: +x.document.fields.m?.integerValue || 0, c: String(x.document.fields.c?.stringValue || '').split('.').map(Number) }));
  }
  async function rank(b, m) {
    const r = await call(`${url}/boards/${b}:runAggregationQuery`, { structuredAggregationQuery: { structuredQuery: { from: [{ collectionId: 'scores' }], where: { fieldFilter: { field: { fieldPath: 'm' }, op: asc(b) ? 'LESS_THAN' : 'GREATER_THAN', value: { integerValue: String(m) } } } }, aggregations: [{ alias: 'n', count: {} }] } });
    return +r[0].result.aggregateFields.n.integerValue + 1;
  }
  return { get on() { return !!CFG.project; }, get rt() { return CFG.rt || ''; }, ns: CFG.ns ? 'ns=' + CFG.ns + '&' : '', stun: CFG.stun, token, stale() { tok = null; }, week, uid, claim, imp, sync, top, rank };
})();
