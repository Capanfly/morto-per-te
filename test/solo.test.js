// Solitario: ogni percorso deve essere superabile con zero cadaveri, anche con riflessi non perfetti
const fs=require('fs');const E=eval(fs.readFileSync(__dirname+'/../src/engine.js','utf8')+';ENG');
const crypto=require('crypto'),L=E.endless(E.ROAD),sum=crypto.createHash('sha1').update(JSON.stringify([L.segs,L.haz,L.ceils,L.pads,L.plats,L.acts])).digest('hex').slice(0,12),want='3cc36139be98';
if(want.length===12&&sum!==want){console.log("ATTENZIONE: la strada e' cambiata",sum);process.exit(1)}
// Mondo per mondo: si riparte sempre da uno stato davvero raggiunto, fermo a terra.
for(const q of[3,5]){let st=E.spawn(),bad=0;const stops=[...L.acts.slice(1).map(a=>a.x+8),L.len];
 for(const[i,X]of stops.entries()){let S=new Map([['s',st]]),hit=null;for(let f=0;S.size&&!hit;f++){const N=new Map();for(const p of S.values())for(const h of(f%q?[p.held]:[false,true])){const n={...p};if(E.step(n,h,L,[]))continue;if(n.x>=X&&n.g&&n.y===0&&!n.held&&!n.buf){hit=n;break}N.set([n.y.toFixed(1),n.vy.toFixed(1),n.g,n.held,n.cut,n.buf,n.co,n.pl].join(),n)}S=N}
  if(!hit){bad++;console.log('BLOCCATA nel mondo',i,L.acts[i].k,'verso',X);break}st=hit}
 console.log('strada',sum,'metri',(L.len-40)/20,'mondi',L.acts.length,'trappole',L.haz.length,'| input ogni',q,'fotogrammi:',bad?'BLOCCATA':'superabile fino in fondo, durata',(st.t/60/60).toFixed(1)+' min');if(bad)process.exitCode=1}
console.log('sempre uguale:',JSON.stringify(E.endless(E.ROAD))===JSON.stringify(L),'| primi mondi',L.acts.slice(0,7).map(a=>a.k).join('>'));
