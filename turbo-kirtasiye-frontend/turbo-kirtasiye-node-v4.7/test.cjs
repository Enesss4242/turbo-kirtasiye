'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),vm=require('node:vm');
const {spawn}=require('node:child_process'),{once}=require('node:events'),{DatabaseSync}=require('node:sqlite');
const root=__dirname,temp=fs.mkdtempSync(path.join(os.tmpdir(),'turbo-test-')),file=path.join(temp,'test.sqlite');
const port=Number(process.env.TEST_PORT||19381),url='http://127.0.0.1:'+port;
let proc;
async function start(){proc=spawn(process.execPath,['server.js'],{cwd:root,env:{...process.env,PORT:String(port),STOKLY_DB:file},stdio:['ignore','pipe','pipe']});await new Promise((resolve,reject)=>{let timer=setTimeout(()=>reject(Error('Sunucu zaman aşımı')),5000);proc.stdout.on('data',x=>{if(String(x).includes('TURBO KIRTASIYE')){clearTimeout(timer);resolve()}});proc.once('exit',code=>{clearTimeout(timer);reject(Error('Sunucu kapandı: '+code))});proc.stderr.on('data',x=>process.stderr.write(x))})}
async function stop(){if(proc&&proc.exitCode===null){proc.kill();await once(proc,'exit')}proc=null}
async function state(){return (await fetch(url+'/api/state')).json()}
async function put(data){return fetch(url+'/api/state',{method:'PUT',headers:{'Content-Type':'application/json','X-Stokly-Request':'1'},body:JSON.stringify(data)})}
async function client(){
 const els={};function el(id){return els[id]??={innerHTML:'',textContent:'',hidden:false,value:'',dataset:{},style:{setProperty(){}},setAttribute(){},addEventListener(){},insertAdjacentHTML(){},close(){},showModal(){},focus(){}}}
 const c={console,document:{getElementById:el,documentElement:el('root'),addEventListener(){},createElement(){return el('element')}},window:{scrollTo(){},print(){}},fetch:(p,opts)=>fetch(url+p,opts),confirm:()=>true,setTimeout:()=>0,clearTimeout(){},setInterval:()=>1,clearInterval(){},Date,FormData:class{},URL,Blob};
 vm.createContext(c);for(const f of ['shared.js','app.js'])vm.runInContext(fs.readFileSync(path.join(root,'public',f),'utf8'),c);await vm.runInContext('startup',c);
 return {run:s=>vm.runInContext(s,c),el}
}
(async()=>{try{
 await start();
 const html=await fetch(url+'/');assert.equal(html.status,200);assert((await html.text()).includes('/app.js'));
 assert.equal((await fetch(url+'/shop2d.js')).status,200);assert.equal((await fetch(url+'/app.css')).status,200);assert.equal((await fetch(url+'/leaf.svg')).status,200);
 const pic=fs.readdirSync(path.join(root,'public','assets','products'))[0];
 assert.equal((await fetch(url+'/assets/products/'+pic)).status,200);
 const init=await state();assert.equal(init.revision,0);assert.equal(init.state.products.length,0);
 const c=await client(),run=c.run;assert.equal(run('db.products.length'),15);assert.equal(run('readError'),false);
 assert.equal(await run("commit(d=>{let p=d.products[0];p.stock=5;p.price=10;p.pricePending=false;saveStaff(d,{name:'Test Personel',role:'Kasiyer',status:'active'},'')})"),true);
 run("show('products');adjustCart(db.products[0].id,2);staffChoice=db.staff[0].id");assert.equal(run('cartCount()'),2);
 await run("checkout()");assert.equal(run('db.products[0].stock'),3);assert.equal(run('db.sales[0].total'),20);assert.equal(run('db.sales[0].staffName'),'Test Personel');
 for(const page of ['dashboard','products','sales','cash','suppliers','history','reports','notifications','settings','sales-log','stock-count','purchases','price-list','analysis','backups','staff']){run('show('+JSON.stringify(page)+')');assert(c.el('view').innerHTML.includes('<h1'),page)}
 assert.equal(await run("commit(d=>recordPurchase(d,{productId:d.products[0].id,qty:'2',cost:'5',supplier:'',updateCost:'yes'}))"),true);
 assert.equal(run('db.products[0].stock'),5);
 assert.equal(run('db.staff[0].phone'),'');
 run("show('staff');openEditor('staff',db.staff[0].id)");
 assert(c.el('editorFields').innerHTML.includes('name="birthDate"'));
 assert(c.el('editorFields').innerHTML.includes('name="identity"'));
 assert.equal(await run("commit(d=>saveStaff(d,{name:'Test Personel',role:'Kasiyer',status:'active',phone:'00000000000',birthDate:'2000-01-01',address:'Örnek adres <test>',identity:'00000001234'},d.staff[0].id))"),true);
 run("show('staff');showStaffDetail(db.staff[0].id)");
 assert(c.el('view').innerHTML.includes('data-action="staff-detail"'));
 assert(c.el('staffProfile').innerHTML.includes('01.01.2000'));
 assert(c.el('staffProfile').innerHTML.includes('•••••••1234'));
 assert(c.el('staffProfile').innerHTML.includes('Örnek adres &lt;test&gt;'));
 assert(!c.el('staffProfile').innerHTML.includes('00000001234'));
 assert.equal(await run("commit(d=>saveStaff(d,{name:'Test Personel',role:'Kasiyer',status:'active',identity:''},d.staff[0].id))"),true);
 assert.equal(run('db.staff[0].identityLast4'),'1234');
 run("show('simulation')");assert(c.el('view').innerHTML.includes('Mağaza simülasyonu'));assert(c.el('view').innerHTML.includes('Deneme modu'));
 run("toggleSimulation()");assert.equal(run('sim.running'),true);run("show('staff')");assert.equal(run('sim.running'),false);assert.equal(run('simTimer'),null);
 let motion=run(`(()=>{let s=createSimulation(db.products,'demo');let c={side:1,walkSpeed:1.35,travelled:0};simRoute(s,c,'walking',[[-15,6],[0,6]]);let a=simPosition(c,1),b=simPosition(c,2);s.clock=c.due;let prev=simPosition(c,s.clock);simRoute(s,c,'passing',[[0,6],[15,6]]);let next=simPosition(c,s.clock),after=simPosition(c,s.clock+1);return {first:Math.hypot(a.x-b.x,a.z-b.z),continuity:Math.hypot(prev.x-next.x,prev.z-next.z),second:Math.hypot(after.x-next.x,after.z-next.z)}})()`);assert(Math.abs(motion.first-1.35)<1e-8);assert(motion.continuity<1e-8);assert(Math.abs(motion.second-1.35)<1e-8);
 run("show('simulation')");assert(!c.el('view').innerHTML.includes('id="simSpeed"'));assert(!c.el('view').innerHTML.includes('id="simCamera"'));
 assert(c.el('view').innerHTML.includes('id="simRole-cashier"'));
 assert(c.el('view').innerHTML.includes('id="simRole-cleaner"'));
 assert(c.el('view').innerHTML.includes('id="simRole-guard"'));
 assert.throws(()=>run("validatedSimRoles(db,{cashier:db.staff[0].id,cleaner:db.staff[0].id})"),/farklı/);
 assert.equal(await run("commit(d=>{d.settings.simRoles=validatedSimRoles(d,{cashier:d.staff[0].id})})"),true);
 assert.equal(run('simStaffNames().cashier'),'Test Personel');
 assert.equal(run('simStaffNames().cleaner'),'Temizlikçi');
 assert(run(`(()=>{let a=[-4,-.8],b=[0,-.8],path=simFindPath(a,b);return !simSegmentClear(a,b)&&path.length>2&&path.slice(1).every((p,i)=>simSegmentClear(path[i],p))})()`));
 assert(run(`(()=>{let s=createSimulation(db.products,'demo');if(simCleanerPose(s,2)||!simCleanerPose(s,7.5))return false;return s.cleanerRoutes.every(route=>route.slice(1).every((p,i)=>simSegmentClear(route[i],p)))})()`));
 assert(run(`(()=>{let seed=13;const rng=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};let s=createSimulation(db.products,'demo',rng);for(let i=0;i<1600;i++){advanceSimulation(s,.5,'busy',rng);for(let c of s.people){let pose=simPosition(c,s.clock);if(!simSegmentClear([pose.x,pose.z],[pose.x,pose.z])||!c.path.slice(1).every((p,j)=>simSegmentClear(c.path[j],p)))return false}}return true})()`));
 const before=await state();
 let report=run(`(()=>{let seed=2026;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};let s=createSimulation(db.products,'demo',random);for(let i=0;i<50;i++)advanceSimulation(s,30,'normal',random);return {passed:s.passed,entered:s.entered,walkedBy:s.walkedBy,purchased:s.purchased,leftEmpty:s.leftEmpty,units:s.units,total:s.total,stockValid:s.inventory.every(p=>p.stock>=0&&p.initial-p.stock===p.sold),paid:rnd(s.cash+s.card),saleUnits:s.inventory.reduce((n,p)=>n+p.sold,0)}})()`);
 assert(report.passed>report.entered&&report.entered>report.purchased&&report.walkedBy>0&&report.purchased>0&&report.leftEmpty>0&&report.stockValid);
 assert.equal(report.total,report.paid);assert.equal(report.units,report.saleUnits);
 assert(run("(()=>{let s=createSimulation(db.products,'real');advanceSimulation(s,60);return s.inventory!==db.products && s.inventory.every((p,i)=>p!==db.products[i])})()"));
 assert.deepEqual(await state(),before);
 run("show('simulation');simSource='demo';resetSimulation('demo');advanceSimulation(sim,30);simRefresh()");assert(c.el('simPeople').innerHTML!==undefined);assert(c.el('simEvents').innerHTML.includes('Müşteri'));
 let snapshot=await state();assert(!JSON.stringify(snapshot).includes('00000001234'));assert.equal(snapshot.state.staff[0].birthDate,'2000-01-01');assert.equal(snapshot.state.staff[0].identityLast4,'1234');assert.equal(snapshot.state.sales.length,1);assert.equal(snapshot.state.staff.length,1);assert.equal(snapshot.state.purchases.length,1);
 let stale=await put({revision:snapshot.revision-1,state:snapshot.state});assert.equal(stale.status,409);
 const invalid=structuredClone(snapshot.state);invalid.products[0].stock=-1;assert.equal((await put({revision:snapshot.revision,state:invalid})).status,400);
 assert.equal((await state()).revision,snapshot.revision);
 assert.equal((await fetch(url+'/api/state',{headers:{Origin:'https://example.com'}})).status,403);
 await stop();await start();
 assert.deepEqual(await state(),snapshot);
 const second=await client();assert.equal(second.run('db.sales[0].staffName'),'Test Personel');
 assert.equal(second.run('simStaffNames().cashier'),'Test Personel');assert.equal(second.run('db.products[0].stock'),5);second.run('showStaffDetail(db.staff[0].id)');assert(second.el('staffProfile').innerHTML.includes('•••••••1234'));
 await stop();const db=new DatabaseSync(file,{readOnly:true});assert.equal(db.prepare('SELECT count(*) n FROM products').get().n,15);assert.equal(db.prepare('SELECT count(*) n FROM sales').get().n,1);assert.equal(db.prepare('SELECT count(*) n FROM staff').get().n,1);db.close();
 console.log('PASS: actual HTTP API, catalog, sale, stock, staff, purchase, all screens, isolated simulated sales, collision-free paths, persisted staff assignments and stocked items, staff profile and masked identity, stale revision, validation, origin check, SQLite restart and SQL tables');
 }finally{await stop();fs.rmSync(temp,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exitCode=1});
