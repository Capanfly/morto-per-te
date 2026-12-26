// Giocatori pessimi: input casuali e bot. Il livello deve restare finibile.
const fs=require('fs');const E=eval(fs.readFileSync(__dirname+'/../src/engine.js','utf8')+';ENG');
const T=fs.readFileSync(__dirname+'/test.js','utf8');const explore=eval('('+T.match(/function explore[\s\S]*?\n return\{win[^\n]*\}\}/)[0]+')');
const [a,b]=process.argv.slice(2).map(Number);let bad=0,bw=0,bd=0,n=0;
for(let id=a;id<=b;id++){n++;const L=E.level(id),r=E.rng(id);
 {const C=[];let d=1;while(d&&C.length<60){const p=E.spawn(),m={hold:0};while(!(d=E.step(p,E.bot(p,m,L,C),L,C))&&p.x<L.len);if(d)C.push(E.corpse(p,d,L,C))}if(!d){bw++;bd+=C.length}else if(!explore(L,C,5).win){bad++;console.log('BLOCCATO bot',id)}}
 {const C=[];for(let k=0;k<60;k++){const p=E.spawn(),m={hold:0},stop=r()*L.len;let d,h=0;while(!d&&p.x<L.len){let u=E.bot(p,m,L,C);if(p.x>stop){if(p.g&&r()<.05)h=1+r()*20;u=h-->0}d=E.step(p,u,L,C)}if(d)C.push(E.corpse(p,d,L,C))}let ok=0;for(let k=0;k<14&&!ok;k++){const e=explore(L,C,5);if(e.win){ok=1;break}const f=Math.max(...e.deaths.map(c=>c.x)),o=e.deaths.filter(c=>c.x>f-90);C.push(o[Math.floor(r()*o.length)])}if(!ok){bad++;console.log('BLOCCATO caso',id)}}}
console.log({livelli:n,bloccati:bad,botVince:bw,mortiBot:bd/bw});process.exit(bad?1:0)
