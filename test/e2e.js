const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),out=process.argv[2],errs=[];
const mk=async(w,h)=>{const pg=await b.newPage({viewport:{width:w,height:h}});pg.on('pageerror',e=>errs.push(e.message));await pg.addInitScript(()=>localStorage.setItem('mpt.dopo','1'));await pg.goto('file://'+__dirname+'/../src/index.html');return pg};
// gioca da solo guidato dal bot, senza aspettare il tempo reale
const auto=(pg,until)=>pg.evaluate(u=>{for(let i=0;i<60000;i++){const s=__t.s;if(u==='dead'?s.mode==='dead':u.startsWith('x')?s.p.x>+u.slice(1):s.mode===u)return s.C.length;if(s.mode==='dead')document.getElementById('cv').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));if(s.mode==='play')__t.hold=__t.bot();__t.tick()}return'timeout'},until);
const a=await mk(1280,720);await a.waitForTimeout(6000);await a.screenshot({path:out+'/home.png'});
await a.click('#bDay');console.log('morti a x2600',await auto(a,'x2600'));await a.screenshot({path:out+'/play.png'});
console.log('parata',await auto(a,'parade'));await a.evaluate(()=>{for(let i=0;i<190;i++)__t.tick()});await a.screenshot({path:out+'/parade.png'});
console.log('vittoria',await auto(a,'win'));await a.waitForTimeout(200);await a.screenshot({path:out+'/win.png'});console.log(await a.evaluate(()=>__t.shareText()));
const m=await mk(390,844);await m.waitForTimeout(4000);await m.screenshot({path:out+'/mhome.png'});
await m.click('#bGrp');await m.fill('#nome','Marta<b>');await m.click('#jGo');await auto(m,'dead');await m.evaluate(()=>{for(let i=0;i<76;i++)__t.tick()});await m.waitForTimeout(200);await m.screenshot({path:out+'/pass.png'});
const code=await m.evaluate(()=>__t.encode()),nm=await m.evaluate(()=>__t.s.who[0]);console.log('nome',nm);
await m.fill('#next',nm);await m.click('#sGo');console.log('stesso nome ->',await m.textContent('#sErr'),await m.evaluate(()=>__t.s.mode));
const f=await mk(390,844);await f.click('#bGrp');await f.fill('#nome','Leo');await f.fill('#code','rotto MPT1.abc');await f.click('#jGo');console.log('rotto ->',await f.textContent('#jErr'));
await f.fill('#code','Ciao! '+code+' bla');await f.click('#jGo');console.log('amico',await f.evaluate(()=>[__t.s.mode,__t.s.who.join(),JSON.stringify(__t.s.C)]));
await auto(f,'dead');await f.screenshot({path:out+'/dead.png'});
console.log('errori',errs);await b.close()})()
