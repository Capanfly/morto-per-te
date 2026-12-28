// Disegna L'Impossibile: prima il ritmo dei tocchi, poi gli ostacoli attorno alla strada, cosi' e' sempre superabile.
// node imp.gen.js [seme] scrive; node imp.gen.js prova -> collauda quello scritto
const fs=require('fs'),F=__dirname+'/imp.js';const src=()=>fs.readFileSync(F,'utf8').split('\n// LIVELLO')[0];
const IMP=eval(src()+';IMP'),{H,FL,CE,SEC}=IMP;let seed=+process.argv[2]||7;const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296},pick=a=>a[Math.floor(R()*a.length)],gauss=()=>Math.sqrt(-2*Math.log(R()+1e-12))*Math.cos(6.283*R());
// corsa di una sezione con i tocchi dati (tick relativi) o con il pilota per il volo
function run(L,i,taps,o={}){const s=IMP.start(L,i);s.i=0;let k=0;const T=[...taps].sort((a,b)=>a-b),P=[],end=i+1<SEC.length?L.xs[i+1]-SEC[i].v:L.len;let hold=false,q=[];
 while(s.x<end&&!s.dead){let pr=false;while(k<T.length&&Math.round(T[k])<=s.t){pr=true;k++}
  if(s.m==='v'){const w=o.way(s.x+30+(o.lead||0));q.push(s.y+s.vy*7+(o.noise?gauss()*o.noise:0)>w);hold=q.length>(o.delay||0)?q[q.length-1-(o.delay||0)]:false}
  IMP.step(s,pr,hold,L);P.push([s.x,s.y,s.d,s.g])}
 return{P,dead:s.dead,x:s.x,s}}
function design(){const L={xs:[],ev:[],hz:[],len:0,plan:[]};let x=0;
 for(const o of SEC){L.xs.push(x);x+=o.T*o.v+(o===SEC[0]?0:0)}L.len=x;L.ev=[];const ways=[];
 SEC.forEach((o,i)=>{const x0=L.xs[i],J=o.J,taps=[],ev=[];let way=null;
  if(o.m!=='v'){let t=Math.round(230/o.v),m=o.m==='x'?'s':o.m,d=1;const stop=o.T-95;let since=0;
   while(t<stop){const r=R(),air=m==='s'?31:27;
    if((i===1||i===3||i===6)&&r<.3&&since>0){ev.push([x0+t*o.v,'d']);d=-d;t+=26+Math.ceil(J)+pick([1,4,9]);since=0;continue}
    if(i===6&&r<.42&&since>0){m=m==='s'?'g':'s';ev.push([x0+t*o.v,m]);t+=pick([12,18]);since=0;continue}
    taps.push(t);since++;if(m==='g')d=-d;t+=air+Math.ceil(J)+pick(i===0?[8,14,22,30]:i===6?[0,1,3,6,12]:[0,2,5,9,15])}
   // si finisce sempre sul pavimento
   if(d<0){if(m==='g')taps.push(t);else ev.push([x0+t*o.v,'d'])}}
  else{const pts=[[x0,-60]];let px=x0+230;while(px<x0+(o.T-70)*o.v){pts.push([px,-45-R()*(H-90)]);px+=150+R()*110}pts.push([px,-40],[px+900,-40]);L.way=pts.map(q=>q.map(v=>Math.round(v)));way=X=>{let a=0;while(a+2<pts.length&&pts[a+1][0]<X)a++;const u=Math.max(0,Math.min(1,(X-pts[a][0])/(pts[a+1][0]-pts[a][0])));return pts[a][1]+(pts[a+1][1]-pts[a][1])*u*u*(3-2*u)}}
  ways[i]=way;L.ev.push(...ev);L.ev.sort((a,b)=>a[0]-b[0]);const E=L.ev;
  // tutte le strade buone: tocchi spostati insieme e a caso entro J
  const V=[];const e0={...L,hz:[]};
  if(way)for(let k=0;k<26;k++)V.push(run(e0,i,[],{way,noise:k?14:0,delay:k%4,lead:(k%5-2)*5}).P);
  else{for(let j=-J;j<=J;j+=.5)V.push(run(e0,i,taps.map(t=>t+j)).P);for(let k=0;k<34;k++)V.push(run(e0,i,taps.map(t=>t+(R()*2-1)*J)).P)}
  const ok=(z,pad)=>V.every(P=>P.every(p=>Math.abs(p[0]-z[1])>400||!IMP.touch(z,p[0],p[1],pad)));
  const mine=[],far=(z,g)=>mine.every(q=>q[0]!==z[0]||q[0]==='s'&&q[2]!==z[2]||Math.abs(q[1]-z[1])>=(z[0]==='s'?(q[3]+z[3])*14:g)),x1=x0+190,x2=x0+(o.T-22)*o.v,put=(z,pad,g)=>{if(z[1]<x1||z[1]>x2||!far(z,g)||!ok(z,pad))return false;mine.push(z);return true};
  if(way){for(let X=x0+230;X<x2-40;X+=i===4?116:120){const ys=V.flatMap(P=>P.filter(p=>p[0]>X-14&&p[0]<X+50).map(p=>p[1])),gap=25-6*(X-x0)/(o.T*o.v),a=Math.min(...ys)-13-gap,b=Math.max(...ys)+13+gap;if(a>-H+14)mine.push(['p',Math.round(X),36,-H,Math.round(a)]);if(b<-14)mine.push(['p',Math.round(X),36,Math.round(b),0])}
   for(let k=0;k<120;k++){const r=14+R()*6;put(['r',Math.round(x1+R()*(x2-x1)),Math.round(-30-R()*(H-60)),Math.round(r),0,0],3,95)}}
  else{
   // ostacoli che rendono necessario ogni tocco
   const mid=run(e0,i,taps).P;for(const t of taps){const p=mid[t-1]||mid[0],side=p[2],Xs=[];for(let X=p[0]+6;X<p[0]+210;X+=4)Xs.push(X);let best=null;for(const n of [i<1?2:3,2,1]){const c=Xs.filter(X=>ok(['s',Math.round(X),side,n],2)&&far(['s',X,side,n],0));if(c.length){best=['s',Math.round(c[Math.floor(c.length*(SEC[i].m==='g'?.25:.5))]),side,n];break}}if(best&&(i<1||R()<.6||!put(['b',Math.round(p[0]+(mid[Math.min(mid.length-1,t+13)][0]-p[0])),side,i===6?.8:.45],3,60)))mine.push(best)}
   // e trappole per chi tocca quando non deve
   for(let k=0;k<(i===0?60:900);k++){const X=Math.round(x1+R()*(x2-x1)),r=R();
    if(r<.5)put(['s',X,R()<.5?1:-1,pick([1,2,3])],4,0);else if(r<.8)put(['r',X,Math.round(-55-R()*(H-110)),Math.round(15+R()*11),0,0],5,i===0?260:105);else put(['r',X,Math.round(-90-R()*(H-180)),Math.round(15+R()*8),Math.round(20+R()*45),+(.008+R()*.012).toFixed(4)],5,150)}}
  L.hz.push(...mine);L.plan.push(taps)});
 L.hz.sort((a,b)=>a[1]-b[1]);L.ev=L.ev.map(e=>[Math.round(e[0]*10)/10,e[1]]);L.xs=L.xs.map(v=>Math.round(v*10)/10);return{L,ways}}
const {L,ways}=design();
const rows=SEC.map((o,i)=>{const x9=L.xs[i+1]||1e9,opt=sg=>({way:ways[i],noise:sg*7,delay:Math.round(sg?1+sg:0)}),c=run(L,i,L.plan[i],opt(0)),p=(sg,n=300)=>{let k=0;for(let a=0;a<n;a++)k+=!run(L,i,L.plan[i].map(t=>t+gauss()*sg),opt(sg)).dead;return k/n};
 return{n:o.n,ok:!c.dead,tocchi:L.plan[i].length,ostacoli:L.hz.filter(z=>z[1]>=L.xs[i]&&z[1]<x9).length,bravo:p(1.2),medio:p(2.2),distratto:p(3.5)}});
// tutto di fila, tick per tick come nel gioco
const whole=()=>{const s=IMP.start(L,0);let S0=0,T0=0;while(!s.dead&&!s.won){if(s.sec!==S0){S0=s.sec;T0=s.t}const k=s.t-T0;IMP.step(s,L.plan[s.sec].some(a=>Math.round(a)===k),s.m==='v'&&s.y+s.vy*7>ways[s.sec](s.x+30),L)}return s.won},filo=whole();
console.table(rows);const pr=k=>rows.reduce((a,r)=>a*r[k],1);console.log('tutto di fila:',filo,'bravo',(pr('bravo')*100).toFixed(1)+'%','medio',(pr('medio')*100).toFixed(2)+'%');
if(filo&&rows.every(r=>r.ok)){fs.writeFileSync(F,src()+'\n// LIVELLO (scritto da imp.gen.js, seme '+(process.argv[2]||7)+')\nIMP.L = '+JSON.stringify({xs:L.xs,len:L.len,ev:L.ev,hz:L.hz})+';\n');fs.writeFileSync(__dirname+'/'+(__dirname.endsWith('src')?'../test/':'')+'imp.plan.json',JSON.stringify({t:L.plan,w:L.way}));console.log('scritto',fs.statSync(F).size)}else console.log('NO');
