const fs=require('fs');const E=eval(fs.readFileSync(__dirname+'/../src/engine.js','utf8')+';ENG');
const T=fs.readFileSync(__dirname+'/test.js','utf8');const explore=eval('('+T.slice(T.indexOf('function explore'),T.indexOf('function min('))+')');
const [a,b]=process.argv.slice(2).map(Number),t0=Date.now();let n=0,st=0,lock=0;const where={};
for(let id=a;id<=b&&Date.now()-t0<48000;id++){n++;const L=E.level(id),C=[];let d=1,last;while(d&&C.length<150){const p=E.spawn(),m={hold:0};while(!(d=E.step(p,E.bot(p,m,L,C),L,C))&&p.x<L.len);if(d){C.push(E.corpse(p,d,L,C));last=[d.c,Math.round(p.x)]}}
 if(d){st++;const s=L.acts[E.actAt(L,last[1])],e=explore(L,C,4);let w=e.win,k=0;const D=[...C];while(!w&&k<12){const r=explore(L,D,4);if(r.win){w=true;break}const f=Math.max(...r.deaths.map(c=>c.x)),o=r.deaths.filter(c=>c.x>f-90);D.push(o[(k*7)%o.length]);k++}if(!w)lock++;
  console.log(id,s.k,last.join('@'),'finibile con perizia:',w,'+'+k,'segmenti',JSON.stringify(L.segs.filter(q=>q.b>last[1]-250&&q.a<last[1]+150).map(q=>[q.a,q.b,q.y,q.s])),JSON.stringify(L.pads.filter(q=>Math.abs(q.a-last[1])<300)),JSON.stringify(L.plats.filter(q=>Math.abs(q.a-last[1])<300)))}}
console.log({livelli:n,botFermo:st,bloccati:lock});
