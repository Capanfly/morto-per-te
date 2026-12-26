const {chromium,devices}=require('playwright');(async()=>{const O=process.argv[2],b=await chromium.launch(),c=await b.newContext(devices['iPhone 13']),p=await c.newPage(),e=[];p.on('pageerror',x=>e.push(x.message));
const U='file://'+__dirname+'/../index.html';await p.addInitScript(()=>localStorage.setItem('mpt.dopo','1'));await p.goto(U);await p.tap('#bArm');await p.waitForTimeout(300);await p.screenshot({path:O+'/s1.png'});
console.log('bloccati all\'inizio',await p.locator('#aG button:disabled').count());
await p.evaluate(()=>{__t.earn(3000);__t.me.q.push('min','cento','tre','modi','gruppo')});await p.tap('[data-t=s]');await p.locator('#aG button').nth(3).tap();await p.waitForTimeout(100);await p.evaluate(()=>document.getElementById('aG').style.maxHeight='none');await p.screenshot({path:O+'/s2.png'});
await p.tap('[data-t=h]');await p.locator('#aG button').nth(13).tap();await p.screenshot({path:O+'/s3.png'});await p.tap('[data-t=t]');await p.locator('#aG button').nth(3).tap();
await p.reload();console.log('salvato',await p.evaluate(()=>[__t.me.s,__t.me.h,__t.me.t,__t.level().l]));
await p.tap('#bGrp');await p.fill('#nome','Marta');await p.fill('#parole','Ditelo a mia madre');await p.tap('#jGo');
const run=()=>p.evaluate(()=>{for(let i=0;i<9000&&__t.s.mode==='play';i++){__t.hold=__t.bot();__t.tick()}for(let i=0;i<80;i++)__t.tick()});await run();
const code=await p.evaluate(()=>__t.encode());console.log('lunghezza codice',code.length,JSON.stringify(await p.evaluate(x=>__t.decode(x),code)));
const old=await p.evaluate(()=>__t.decode('MPT2.'+btoa(JSON.stringify([1,['Al'],[[888,48,-1,0,2,0]]]))));console.log('codice vecchio',!!old);
await p.fill('#next','Leo');await p.tap('#sGo');await p.evaluate(()=>{for(let i=0;i<3000&&!(__t.s.C[0].s>0)&&__t.s.mode==='play';i++){__t.hold=__t.bot();__t.tick()}for(let i=0;i<4;i++)__t.tick()});await p.screenshot({path:O+'/s4.png'});console.log('errori',e);await b.close()})()
