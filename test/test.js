const fs=require('fs');const E=eval(fs.readFileSync(__dirname+'/../src/engine.js','utf8')+';ENG');
// Esplora tutti gli stati raggiungibili; q = ogni quanti fotogrammi si puo' cambiare input
function explore(L,C,q){let S=new Map([['s',E.spawn()]]),deaths=new Map(),win=false;
 for(let f=0;S.size&&!win;f++){const N=new Map();for(const p of S.values())for(const h of(f%q?[p.held]:[false,true])){const n={...p};const d=E.step(n,h,L,C);
  if(d){const c=E.corpse(n,d,L,C);deaths.set(c.x+','+c.y+','+c.h,c);continue}
  if(n.x>=L.len){win=true;break}
  N.set([n.y.toFixed(1),n.vy.toFixed(1),n.g,n.held,n.cut,n.buf,n.co,n.pl].join(),n)}S=N}
 return{win,deaths:[...deaths.values()]}}
function min(L,q,max=3){let F=[[]];for(let d=0;d<=max;d++){const X=new Map();for(const C of F){const r=explore(L,C,q);if(r.win)return{d,C};
  if(d<max){const seen=new Set;for(const c of r.deaths){const k=Math.round(c.x/12)+','+c.y+','+c.h;if(seen.has(k))continue;seen.add(k);X.set(k+'|'+C.map(o=>o.x+','+o.y),[...C,c])}}}
  F=[...X.values()].slice(0,400)}return{d:99}}
const only=process.argv[3];let bad=0;for(const ac in E.ACTS)if(!only||only===ac)for(const k in E.ACTS[ac].lib){const L=E.chunkLevel(ac,k),m=L.toll+1,a=min(L,2,m),b=min(L,4,m);const ok=a.d===L.toll&&b.d===L.toll;if(!ok)bad++;console.log(ok?'ok ':'NO ',ac,k,'atteso',L.toll,'preciso',a.d,'tollerante',b.d)}
if(only)process.exit(bad?1:0);
// livelli interi: un giocatore greedy deve arrivare in fondo
let worst=0,fail=0,tot=0;const N=+process.argv[2]||40;for(let id=1;id<=N;id++){const L=E.level(id),C=[];let won=false;
 for(let n=0;n<60&&!won;n++){const r=explore(L,C,5);if(r.win){won=true;break}const far=Math.max(...r.deaths.map(c=>c.x));const o=r.deaths.filter(c=>c.x>far-90);C.push(o[(n*7+id)%o.length])}
 if(!won){fail++;console.log('irrisolto',id)}worst=Math.max(worst,C.length);tot+=C.length}
console.log({livelli:N,irrisolti:fail,mediaMorti:tot/N,max:worst,durata:(E.level(1).len/250).toFixed(1)+'s',toll:E.level(1).toll});process.exit(bad||fail?1:0)
