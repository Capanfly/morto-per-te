// Livello di oggi: ogni giorno diverso, e diverso subito
const fs=require('fs'),E=f=>eval(fs.readFileSync(f,'utf8')+';ENG'),N=E(__dirname+'/../src/engine.js'),key=L=>JSON.stringify([L.segs,L.haz,L.ceils,L.pads,L.plats]);
let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log(v?'ok ':'NO ',n)};const s=new Set,w={},tot=[];let rep=0,start=0,p,ps,det=1;
for(let d=1;d<=3650;d++){const L=N.level(d);if(key(L)!==key(N.level(d)))det=0;s.add(key(L));const a=L.acts[0].k,h=a+JSON.stringify([L.segs.slice(0,8),L.haz.slice(0,2)]);if(d>2&&a===p)rep++;if(d>2&&h===ps)start++;p=a;ps=h;if(d>2)w[a]=(w[a]||0)+1;tot.push(L.toll);if(d<13)console.log(d,L.acts.map(x=>x.k).join(' > '),'minimo',L.toll,'lungo',L.len)}
ok('3650 giorni, livelli diversi '+s.size,s.size===3650);ok('mai lo stesso inizio due giorni di fila',!rep&&!start);ok('uguale per tutti',det);console.log(w,'minimo da',Math.min(...tot),'a',Math.max(...tot));process.exitCode=bad?1:0;
