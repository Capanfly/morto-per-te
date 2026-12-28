// Tocchi a caso, rete pessima (ritardi fino a 2 secondi, buchi, messaggi persi): ogni telefono deve finire per vedere la stessa partita di chi ospita
const fs=require('fs'),f=fs.existsSync(__dirname+'/duo.js')?__dirname+'/duo.js':__dirname+'/../src/duo.js',D=eval(fs.readFileSync(f,'utf8')+';DUO');let bad=0,seed=9;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
for(let lv=0;lv<D.count;lv++){let n=0,no=0,lost=0,taps=0,worst=0;const T=Date.now();while(Date.now()-T<4000)for(const N of[2,3,4]){n++;const L=D.level(lv,N),R=Array.from({length:N},(_,i)=>new D.Roll(L,i===0)),q=[],lag=6+rnd()*100,loss=rnd()*.4,h=Array(N).fill(0),off=[];let hole=0,sep=0;
 for(let f=1;f<1500;f++){if(rnd()<.002)hole=f+100;
  if(f<1150)for(let i=0;i<N;i++){if(h[i]&&f>off[i]){h[i]=0;R[i].add(i,[[R[i].t+1,0]])}else if(!h[i]&&rnd()<.04){h[i]=1;off[i]=f+3+rnd()*14;R[i].add(i,[[R[i].t+1,1]]);if(i)taps++}}else for(let i=0;i<N;i++)if(h[i]){h[i]=0;R[i].add(i,[[R[i].t+1,0]])}
  if(f%6===0){for(let i=1;i<N;i++)if(rnd()>loss&&f>hole)q.push([f+lag*(.4+rnd()*.8),0,{i,in:R[i].recent(i)}]);const T=R[0].t-75;for(let i=1;i<N;i++)if(rnd()>loss&&f>hole)q.push([f+lag*(.4+rnd()*.8),i,JSON.stringify({in:R[0].inp.map((_,j)=>R[0].recent(j)),s:T>0?[T,R[0].snap(T)]:0})])}
  for(let k=q.length-1;k>=0;k--)if(q[k][0]<=f){const[,to,d]=q.splice(k,1)[0],r=R[to];if(to===0)r.add(d.i,d.in,r.t-75);else{const m=JSON.parse(d);m.in.forEach((a,j)=>{if(j!==to)r.add(j,a)});if(m.s)r.adopt(...m.s)}}
  for(const r of R){r.fix();r.next()}}
 const a=R[0].s;for(const r of R.slice(1)){const d=Math.max(...r.s.P.map((p,i)=>Math.hypot(p.x-a.P[i].x,p.y-a.P[i].y)));worst=Math.max(worst,d);if(d>3||r.s.cp!==a.cp||r.s.falls!==a.falls){no++;break}}}
 if(no)bad++;console.log(no?'NO ':'ok ',lv+1,D.LEVELS[lv].n,'partite diverse',no+'/'+n,'scarto peggiore',worst.toFixed(1))}
process.exitCode=bad?1:0;
