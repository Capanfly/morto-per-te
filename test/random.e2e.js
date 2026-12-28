const DONO=c=>c.addInitScript(()=>{localStorage['mpt.acc']=localStorage['mpt.acc']||'{"d":100000,"n":1}'}).then(()=>c); // premio di oggi gia' ritirato
const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch(),c=await DONO(await b.newContext(devices['iPhone 13'])),p=await c.newPage(),e=[];let bad=0;p.setDefaultTimeout(5000);p.on('pageerror',x=>e.push(x.message));const ok=(n,v)=>{if(!v)bad++;console.log(v?'ok ':'NO ',n)};
await p.addInitScript(()=>localStorage.setItem('mpt.dopo','1'));await c.route('http://gioco.test/**',r=>{const f=__dirname+'/dist'+new URL(r.request().url()).pathname.replace(/^.$/,'/index.html');require('fs').existsSync(f)?r.fulfill({path:f}):r.abort()});await p.goto('http://gioco.test/');
const die=()=>p.evaluate(()=>{for(let i=0;i<9000&&__t.s.mode==='play';i++)__t.tick()});
await p.tap('#bDay');await die();await p.tap('#menu');const ids=[],w=[];
for(let i=0;i<12;i++){await p.tap('#bRnd');const s=await p.evaluate(()=>[__t.s.L.id,__t.s.L.acts.map(a=>a.k).join('>'),__t.s.C.length]);ids.push(s[0]);w.push(s[1]);if(s[2])bad++;await die();await p.tap('#menu')}
ok('12 livelli tutti diversi',new Set(ids).size===12);ok('mai lo stesso inizio di fila',w.every((x,i)=>!i||x.split('>')[0]!==w[i-1].split('>')[0]));console.log(w.slice(0,5).join('\n'));
await p.reload();await p.tap('#bDay');ok('oggi non è stato cancellato: '+await p.textContent('#n'),/^1 /.test(await p.textContent('#n')));console.log('errori',e,'falliti',bad);await b.close();process.exit(bad||e.length?1:0)})().catch(x=>{console.log('CRASH',x.message);process.exit(1)})
