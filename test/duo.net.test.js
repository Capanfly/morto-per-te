// Ricalcolo: messaggi in ritardo, persi e in disordine; tutti devono arrivare allo stesso identico finale.
const plan=require('./duo.plan.js');let bad=0,seed=5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
for(const[N,lv,lag,loss]of[[[2,0,6,.1],[3,2,12,.2]],[[4,1,20,.3]],[[2,4,45,.2]],[[2,1,40,.3]]][+(process.argv[2]||0)]){const{ev,end,D,L,s}=plan(N,lv),R=Array.from({length:N},(_,i)=>new D.Roll(L,i===0)),q=[];let fixes=0;
 for(let f=1;f<end+260;f++){for(let i=0;i<N;i++){for(const e of ev[i])if(e[0]===R[i].t+1)R[i].add(i,[e])}
  for(let i=1;i<N;i++)if(f%4===0&&rnd()>loss)q.push([f+lag*(.6+rnd()*.8),0,{i,in:R[i].recent(i)}]);
  if(f%4===0)for(let i=1;i<N;i++)if(rnd()>loss){const T=R[0].t-75;q.push([f+lag*(.6+rnd()*.8),i,JSON.parse(JSON.stringify({in:R[0].inp.map((_,j)=>R[0].recent(j)),s:T>0?[T,R[0].snap(T)]:0}))])}
  for(let k=q.length-1;k>=0;k--)if(q[k][0]<=f){const[,to,d]=q.splice(k,1)[0],r=R[to];if(to===0)r.add(d.i,d.in,r.t-75);else{d.in.forEach((a,j)=>{if(j!==to)r.add(j,a)});if(d.s)r.adopt(...d.s)}}
  for(const r of R){if(r.fix())fixes++;r.next()}}
 const w=R.map(r=>r.s.won&&r.s.falls===0&&r.s.P.every((p,i)=>Math.abs(p.x-s.P[i].x)<1));if(!w.every(Boolean))bad++;console.log(w.every(Boolean)?'ok ':'NO ',N+' telefoni, ritardo '+Math.round(lag*16.7)+' ms, persi '+loss*100+'%',R.map(r=>r.s.won+' cadute '+r.s.falls).join(' | '),'ricalcoli',fixes)}
process.exitCode=bad?1:0;
