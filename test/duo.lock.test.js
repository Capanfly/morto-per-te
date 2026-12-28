// Nessuno deve finire dentro la roccia o restare bloccato: node duo.lock.test.js [livello] [secondi]
const fs=require('fs'),f=process.env.DUO||(fs.existsSync(__dirname+'/duo.js')?__dirname+'/duo.js':__dirname+'/../src/duo.js'),D=eval(fs.readFileSync(f,'utf8')+';DUO');
let seed=11+ +(process.argv[2]||0)*131;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,sec=+(process.argv[3]||5);let bad=0;
for(let lv=0;lv<D.count;lv++){if(process.argv[2]!==undefined&&lv!==+process.argv[2])continue;const T=Date.now(),R={2:[0,0,0],3:[0,0,0],4:[0,0,0]};let ex='';
 while(Date.now()-T<sec*1000)for(const N of[2,3,4]){const L=D.level(lv,N);let s=D.start(L,Math.floor(rnd()*L.cps.length));const rate=.01+rnd()*.05,h=Array(N).fill(0),off=[];R[N][0]++;let rock=0,far=0;
  for(let t=0;t<3600&&!s.won;t++){for(let i=0;i<N;i++){if(h[i]){if(t>off[i])h[i]=0}else if(rnd()<rate){h[i]=1;off[i]=t+2+rnd()*18}}D.step(s,h,L);if(s.dead)continue;
   for(const p of s.P){const g=D.ground(L,p.x,-1);if(g&&p.haul<0&&p.y>g.y+14)rock++;if(p.y>p.ly+900)far=1}if(rock>30||far){R[N][far?2:1]++;if(!ex)ex=`N${N} cp${s.cp} `+s.P.map(p=>`${p.x|0},${p.y|0}`).join(' ');break}}}
 const n=[2,3,4].reduce((a,N)=>a+R[N][1]+R[N][2],0);bad+=n;console.log(n?'NO ':'ok ',lv+1,D.LEVELS[lv].n,[2,3,4].map(N=>`in ${N}: ${R[N][1]+R[N][2]}/${R[N][0]}`).join(', '),ex)}
process.exitCode=bad?1:0;
