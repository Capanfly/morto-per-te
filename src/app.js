// Icona sul telefono: installazione, trasloco dei dati su iPhone, gioco senza rete.
const APP = (() => {
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || /Mac/.test(ua) && navigator.maxTouchPoints > 1, mobile = ios || /Android/.test(ua);
  const inside = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const embedded = /FBAN|FBAV|Instagram|TikTok|musical_ly|BytedanceWebview|Snapchat|Line\//i.test(ua); // browser dentro altre app: non possono installare
  const site = location.protocol === 'https:' && location.hostname.endsWith('.github.io') || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  // Su iPhone l'app sulla Home ha una memoria separata da Safari: nome e progressi viaggiano nell'indirizzo che l'icona ricorda.
  const TAG = '#casa=', SKIP = ['mpt.run2', 'mpt.grp2', 'mpt.dopo'];
  function pack() {
    const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('mpt.') && !k.startsWith('mpt.best2.') && !SKIP.includes(k)) o[k.slice(4)] = localStorage.getItem(k); }
    let b = ''; for (const x of new TextEncoder().encode(JSON.stringify(o))) b += String.fromCharCode(x);
    return TAG + btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function unpack(h) {
    const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(h.slice(TAG.length).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
    for (const [k, v] of Object.entries(o)) if (/^[a-z0-9]{2,10}$/.test(k) && typeof v === 'string' && v.length < 6000) { JSON.parse(v); localStorage.setItem('mpt.' + k, v); }
  }
  const clean = () => history.replaceState(null, '', location.pathname + location.search);
  if (location.hash.startsWith(TAG)) try { if (inside && !localStorage.getItem('mpt.me') && !localStorage.getItem('mpt.chi')) unpack(location.hash); clean(); } catch {}
  let ask = null, changed = () => {};
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; changed(); });
  addEventListener('appinstalled', () => { ask = null; done = true; changed(); }); let done = false;
  if (site) {
    // Su iPhone niente manifest: con il manifest l'icona dimenticherebbe l'indirizzo con i dati.
    if (!ios) { const l = document.createElement('link'); l.rel = 'manifest'; l.href = 'manifest.webmanifest'; document.head.append(l); }
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  return {
    ios, embedded, inside,
    get can() { return site && !inside && !done && (mobile || !!ask); },
    get prompt() { return ask; }, async install() { const a = ask; ask = null; a.prompt(); const r = await a.userChoice.catch(() => ({})); return r.outcome === 'accepted'; },
    carry() { if (ios) try { history.replaceState(null, '', location.pathname + location.search + pack()); } catch {} }, clean() { if (location.hash.startsWith(TAG)) clean(); },
    onchange(f) { changed = f; }
  };
})();
