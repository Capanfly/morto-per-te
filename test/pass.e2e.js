// Pass, armadio, missioni e presentazione dei premi.
process.on('unhandledRejection',x=>{console.log('NO  CRASH',x.message.slice(0,200));process.exit(1)});const DONO=c=>c.addInitScript(()=>{localStorage['mpt.acc']=localStorage['mpt.acc']||'{"d":100000,"n":1}'}).then(()=>c); // premio di oggi gia' ritirato
const {chromium,devices}=require('playwright');(async()=>{const O=process.argv[2]||'/tmp',b=await chromium.launch(),e=[];let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log(v?'ok ':'NO ',n)};
const U='file://'+__dirname+'/'+(require('fs').existsSync(__dirname+'/dist')?'dist':'..')+'/index.html';
const open=async(o,me)=>{const c=await DONO(await b.newContext(o)),p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',x=>{e.push(x.message);if(e.length<3)console.log(x.stack)});await p.addInitScript(m=>{if(!localStorage['mpt.dopo']){localStorage['mpt.dopo']='1';if(m)localStorage['mpt.me']=JSON.stringify(m)}},me);await p.goto(U);await p.waitForTimeout(250);return p};
const p=await open(devices['iPhone 13'],{xp:2320,s:9,h:2,t:3,q:['min'],dead:5,modi:[],day:0,streak:0,seen:0});
ok('chi aveva finito il vecchio pass riparte da 20',await p.evaluate(()=>__t.level().l===20&&__t.level().need===200));
await p.screenshot({path:O+'/p_home.png'});await p.tap('#bPass');await p.waitForTimeout(500);await p.screenshot({path:O+'/p_pass.png'});
ok('cinquanta premi',await p.locator('#aG button').count()===50);
await p.locator('#aG button').nth(49).tap();await p.waitForTimeout(700);await p.screenshot({path:O+'/p_morte.png'});
ok('provare un oggetto bloccato non lo indossa',await p.evaluate(()=>__t.me.s===9));ok('dice quanto manca',/Livello 50, mancano 6000 anime/.test(await p.textContent('#aP')));
await p.tap('#vNo');await p.tap('#bArm');await p.waitForTimeout(500);await p.screenshot({path:O+'/p_arm.png'});
ok('prima le cose che hai',await p.locator('#kG .lock').count()===0&&/Oro/.test(await p.locator('#kG button').first().textContent()));
await p.tap('#kB');ok('le bloccate stanno a parte',await p.locator('#kG button:not(.lock)').count()===0);await p.locator('#kG [data-i="17"]').tap();ok('provarne una non la indossa',await p.evaluate(()=>__t.me.s===9)&&/livello 50/.test(await p.textContent('#kD')));await p.waitForTimeout(300);await p.screenshot({path:O+'/p_lock.png'});await p.tap('#aNo');
await p.evaluate(()=>__t.earn(6000));await p.tap('#bArm');ok('novità segnate',await p.locator('#kG .new').count()>0);
for(const[t,n]of[['t',8],['s',17],['b',6],['f',5],['h',20]]){await p.tap(`[data-t=${t}]`);await p.locator(`#kG [data-i="${n}"]`).tap()}
ok('indossati',await p.evaluate(()=>[__t.me.s,__t.me.b,__t.me.f,__t.me.h,__t.me.t].join()==='17,6,5,20,8'));await p.waitForTimeout(900);await p.screenshot({path:O+'/p_full.png'});
await p.tap('#aNo');await p.evaluate(()=>__t.flushNews());await p.screenshot({path:O+'/p_home2.png'});await p.waitForSelector('#gift:not([hidden])');
let n=0;while(await p.isVisible('#gift')&&n<60){n++;if(n===30){await p.waitForTimeout(600);await p.screenshot({path:O+'/p_gift2.png'})}await p.tap('#gOk')}ok('trenta premi presentati uno alla volta: '+n,n===30);
await p.tap('#bDay');await p.evaluate(()=>{for(let i=0;i<130&&__t.s.mode==='play';i++){__t.hold=__t.bot();__t.tick()}});await p.waitForTimeout(150);await p.screenshot({path:O+'/p_play.png'});
await p.evaluate(()=>{__t.hold=false;for(let i=0;i<4000&&__t.s.mode==='play';i++)__t.tick()});await p.waitForTimeout(1100);await p.screenshot({path:O+'/p_dead.png'});
ok('barra dopo la morte',/anim/.test(await p.textContent('#dX')));
const code=await p.evaluate(()=>JSON.stringify(__t.decode(__t.encode()).C[0].k));ok('vestito completo nel codice '+code,code==='[17,20,5,6]');
ok('codice vecchio',await p.evaluate(()=>!!__t.decode('MPT2.'+btoa(JSON.stringify([1,['Al'],[[888,48,-1,0,2,0,3,4,'ciao']]])))));
const m=await p.evaluate(()=>{const a=__t.missions(),x=__t.me.xp;for(let i=0;i<3;i++)__t.bump('oggi');return{a,g:__t.me.xp-x,s:JSON.parse(localStorage['mpt.me']).m.v.oggi}});ok('missione pagata una volta sola '+m.a,m.g===30&&m.s===1&&new Set(m.a).size===3);
const q=await open(devices['iPhone 13']);await q.evaluate(()=>{__t.earn(3);__t.earn(40);__t.flushNews()});await q.waitForSelector('#gift:not([hidden])');await q.tap('#gWear');ok('indossa subito',await q.evaluate(()=>__t.me.h===1&&document.getElementById('gift').hidden));
for(const[w,h]of[[320,568],[667,375]]){const r=await open({viewport:{width:w,height:h},hasTouch:true,isMobile:true});await r.evaluate(()=>document.getElementById('bApp').hidden=false);const y=await r.evaluate(()=>document.getElementById('bApp').getBoundingClientRect().bottom);await r.screenshot({path:O+`/p_h${w}.png`});ok(`home ${w}x${h} entra (${Math.round(y)})`,y<=h);await r.tap('#bPass');await r.waitForTimeout(300);await r.screenshot({path:O+`/p_p${w}.png`});await r.tap('#vNo');await r.tap('#bArm');await r.waitForTimeout(300);await r.screenshot({path:O+`/p_a${w}.png`});ok('armadio senza scorrimento',await r.evaluate(()=>{const a=document.querySelector('#pArm');return a.scrollWidth<=innerWidth&&a.scrollHeight<=innerHeight}))}
console.log('errori',e,'falliti',bad+e.length);await b.close()})()
