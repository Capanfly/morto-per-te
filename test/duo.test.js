// Legati: ogni tratto si puo' finire in 2, 3 e 4; quelli segnati NON si finiscono se qualcuno non tocca mai.
const fs=require('fs');const f=fs.existsSync(__dirname+'/duo.js')?'/duo.js':'/../src/duo.js',D=eval(fs.readFileSync(__dirname+f,'utf8')+';DUO');
const N=+(process.argv[2]||2),[from,to]=[+(process.argv[3]||0),+(process.argv[4]||D.count-1)],K=6;let bad=0;
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function solve(L,cp,idle,cap,max=260){
  let S=[D.start(L,cp)];const seen=new Set,goal=cp+1,inp=[];for(let m=0;m<1<<N;m++)if(idle<0||!(m>>idle&1))inp.push(Array.from({length:N},(_,i)=>m>>i&1));
  const score=s=>{const g=L.gates.findIndex((q,k)=>!s.open[k]);return Math.min(...s.P.map(p=>p.x))*1.2+s.P.reduce((a,p)=>a+p.x-p.y*.35+(p.on>=0?25:0),0)/N+(g>=0?s.rung[g].filter(t=>L.gates[g].together?s.t-t<28:t>0).length*60:0)+s.open.filter(Boolean).length*200};
  for(let d=0;S.length&&d<max;d++){const M=[];for(const s of S)for(const h of inp){const q=D.copy(s);let i=0;for(;i<K&&!q.dead;i++){D.step(q,h,L);if(q.cp>=goal||q.won)return{ok:1,t:q.t}}
    if(q.dead)continue;const k=q.P.map(p=>[Math.round(p.x/9),Math.round(p.y/9),Math.round(p.vy/3),+p.held,p.on,p.haul].join()).join('|')+q.open.map(Number).join('')+(L.saws.length?q.t%130/12|0:'')+q.rung.map(g=>g.map(t=>q.t-t<28?(q.t-t)/9|0:t>0?8:9).join('')).join();if(seen.has(k))continue;seen.add(k);q.z=score(q)+rnd()*40;M.push(q)}
    M.sort((a,b)=>b.z-a.z);if(M.length>cap){S=M.slice(0,cap*.6);for(let i=0;i<cap*.4;i++)S.push(M[Math.floor(cap*.6+rnd()*(M.length-cap*.6))])}else S=M}
  return{ok:0}}
for(let i=from;i<=to;i++){const L=D.level(i,N),o=[];let T=0;L.cps.forEach((c,k)=>{const cap=[0,0,900,700,450][N];let r=solve(L,k,-1,cap);if(!r.ok)r=solve(L,k,-1,cap*2);T+=r.t||0;let t=r.ok?'si':'NO';if(!r.ok)bad++;if(L.need[k]&&N===2){const w=[0,1].filter(j=>solve(L,k,j,400,130).ok);if(w.length===2){bad++;t+=' MA NE BASTA UNO'}else t+=' serve il gioco di squadra'}o.push(t)});console.log(N+' giocatori,',i+1,L.n,'|',o.join(' | '),'|',(T/60).toFixed(0)+' s')}
process.exitCode=bad?1:0;
