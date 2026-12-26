// Una schermata per mondo, piu' una partita completa per vari livelli: nessun errore di disegno
const {chromium}=require('playwright');(async()=>{const O=process.argv[2],b=await chromium.launch(),p=await b.newPage({viewport:{width:720,height:450}}),e=[];p.on('pageerror',x=>e.push(x.message));
await p.addInitScript(()=>localStorage.setItem('mpt.dopo','1'));await p.goto('file://'+__dirname+'/../index.html');const seen={};
for(let n=0;n<14&&Object.keys(seen).length<6;n++){await p.click('#bRnd');const acts=await p.evaluate(()=>__t.s.L.acts);
 for(const[i,a]of acts.entries()){const skip=seen[a.k]||!i;const r=await p.evaluate(([x])=>{for(let j=0;j<90000;j++){const s=__t.s;if(s.mode==='play'&&s.p.x>x)return'ok';if(s.mode==='win'||s.mode==='parade')return'fine';if(s.mode==='dead')document.getElementById('cv').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));if(s.mode==='play')__t.hold=__t.bot();__t.tick()}return'timeout'},[a.x+620]);
  if(r==='timeout')console.log('TIMEOUT',a.k);if(!skip&&r==='ok'){await p.waitForTimeout(40);await p.screenshot({path:O+'/w_'+a.k+'.png'});seen[a.k]=1}}
 const m=await p.evaluate(()=>{for(let j=0;j<90000&&__t.s.mode!=='win';j++){if(__t.s.mode==='dead')document.getElementById('cv').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));if(__t.s.mode==='play')__t.hold=__t.bot();__t.tick()}return[__t.s.mode,__t.s.C.length,__t.s.L.toll]});console.log(acts.map(a=>a.k).join('>'),m.join());if(m[0]!=='win')break;await p.click('#wHome')}
console.log('mondi visti',Object.keys(seen).length,'errori',e);await b.close()})()
