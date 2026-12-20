const test=require('node:test'),assert=require('node:assert/strict')
const P=require('../power.js'),E=require('../server/engine.cjs'),B=require('../server/balance.cjs')
const A={name:'Norte',color:'#228866',sigil:'★'}, D={name:'Sur',color:'#ee3322',sigil:'♜'}
function game(clock='turn',extra={}){
  const g=E.create({kind:'duel',mode:0,level:1,goal:'both',clock,ai:false,events:false,limit:0,power:true,fog:true,...extra},A,0)
  E.join(g,D,0);return g
}
const act=(g,i,type,extra={})=>E.command(g,i,{type,...extra})
const round=g=>{act(g,0,'end');act(g,1,'end')}
const buy=(g,k,z=0)=>act(g,0,'build',{zone:z,kind:k})
test('capacidad, pausa, prioridad y déficit sin deuda',()=>{
 const solar={kind:18,level:1}, academy={kind:17,level:1},factory={kind:13,level:1,rent:true,priority:0}
 const grid=()=>P.grid([solar,academy,factory],()=>500)
 assert.deepEqual(P.summary(grid()),{supply:8,requested:14,used:8,balance:-6,money:500,soldiers:0,research:0,inactive:1})
 factory.priority=2
 assert.equal(grid().soldiers,6);assert.equal(grid().money,0);assert.equal(grid().used,6)
 solar.paused=true;assert.equal(grid().soldiers,0)
 solar.paused=false;solar.level=2;assert.equal(grid().soldiers,6);assert.equal(grid().money,500)
})
test('36 combinaciones iniciales, recuperación y academia automática por modalidad',()=>{
 for(let level=0;level<4;level++)for(const clock of ['turn','live','delay'])for(let mode=0;mode<3;mode++){
  const g=game(clock,{level,mode}),p=g.players[0]
  assert.equal(p.money,800);assert.equal(p.army,100);assert.equal(E.economy(g,0).supply,4);assert.deepEqual(E.economy(g,0),E.economy(g,1))
  buy(g,18);assert.equal(E.economy(g,0).supply,12);assert.ok(p.money>=0)
  if(clock==='turn')for(let n=0;n<20;n++)round(g)
  else E.advance(g,20*E.STEP)
  assert.ok(p.money>=B.propertyCost(17,B.rules(g.worlds[1])))
  buy(g,17);const money=p.money,army=p.army,rate=E.economy(g,0).rate
  assert.equal(E.economy(g,0).size,30)
  if(clock==='turn'){E.advance(g,g.at+60*E.STEP);assert.equal(p.army,army);round(g)}
  else E.advance(g,g.at+E.STEP)
  assert.equal(p.money,money+rate);assert.equal(p.army,army+30)
  const id=g.worlds[1].zones[0].props[0].id
  act(g,0,'powerPause',{zone:0,id});assert.equal(E.economy(g,0).size,0)
  const before=p.army
  if(clock==='turn')round(g);else E.advance(g,g.at+E.STEP)
  assert.equal(p.army,before)
  act(g,0,'powerPause',{zone:0,id});assert.equal(E.economy(g,0).size,30)
  assert.throws(()=>act(g,0,'rent',{zone:0,id:g.worlds[1].zones[0].props[1].id}),E.Invalid)
 }
})
test('capacidad inicial básica, igualdad y compatibilidad de partidas previas',()=>{
 const home={kind:0,level:1,rent:true}, academy={kind:17,level:1}
 assert.equal(P.grid([home,academy],()=>100,true,1,P.STARTER_POWER).money,100)
 assert.equal(P.grid([home,academy],()=>100,true,1,P.STARTER_POWER).soldiers,0)
 for(const clock of ['turn','live','delay']){
  const g=game(clock);delete g.starterPower
  const before=structuredClone(g)
  assert.equal(E.economy(g,0).supply,0);assert.equal(E.economy(g,1).supply,0)
  assert.deepEqual(g,before)
  const waiting=E.create(g.o,A,0);delete waiting.starterPower;E.join(waiting,D,0)
  assert.equal(E.economy(waiting,0).supply,0);assert.deepEqual(E.economy(waiting,0),E.economy(waiting,1))
  const fresh=E.create(g.o,A,0);E.join(fresh,D,0)
  assert.equal(E.view(fresh,0).starterPower,4);assert.equal(E.view(fresh,1).starterPower,4)
 }
})
test('tiempo real fraccionado, demora, resolución única y niebla opcional',()=>{
 for(const fog of [true,false]){
  const g=game('delay',{fog});g.players[0].money=10000;buy(g,18);buy(g,17)
  g.players[0].army=500;g.worlds[1].zones[1].owner=1
  act(g,0,'attack',{zone:1,n:250})
  const seen=E.view(g,1)
  assert.equal(seen.pending[0].n,fog?null:250)
  assert.equal(E.view(g,0).pending[0].n,250)
  assert.equal(seen.rival.army,fog?undefined:250)
  assert.equal(seen.log[0].text.includes('250 soldados'),!fog)
  const a=structuredClone(g),b=structuredClone(g),end=4*E.STEP+123
  E.advance(a,end)
  for(let t=1234;t<end;t+=1234)E.advance(b,t)
  E.advance(b,end)
  assert.equal(a.players[0].army,b.players[0].army);assert.equal(a.players[0].money,b.players[0].money)
  const due=g.pending[0].due;E.advance(g,due)
  const army=g.players[0].army;E.advance(g,due);assert.equal(g.players[0].army,army);assert.equal(g.pending.length,0)
 }
})
test('migración pactada conserva capital, propiedades, contratos y curso',()=>{
 const g=game('turn',{power:false,fog:null});const p=g.players[0];p.money=10000
 buy(g,0);buy(g,17);buy(g,2)
 for(const b of g.worlds[1].zones[0].props)act(g,0,'rent',{zone:0,id:b.id})
 act(g,0,'train');const before=structuredClone(p)
 act(g,0,'powerMigrate',{enabled:true});assert.equal(g.o.power,false)
 act(g,1,'powerMigrate',{enabled:true});assert.equal(g.o.power,true)
 assert.equal(p.money,before.money);assert.equal(p.army,before.army);assert.deepEqual(p.course,before.course)
 const [home,academy,solar]=g.worlds[1].zones[0].props
 assert.equal(home.legacyPower,2);assert.equal(academy.rent,false);assert.equal(solar.rent,false)
 assert.equal(E.economy(g,0).rental,60)
 assert.throws(()=>act(g,0,'powerMigrate',{enabled:true}),E.Invalid)
 round(g);assert.equal(p.army,230);assert.equal(p.course,undefined)
})
test('mejoras masivas, venta y transferencia de generación sin doble producción',()=>{
 const g=game();g.players[0].money=10000
 buy(g,18);buy(g,17);buy(g,20)
 act(g,0,'bulk');assert.ok(g.worlds[1].zones[0].props.every(b=>b.level===3))
 const e=E.economy(g,0);assert.equal(e.supply,28);assert.equal(e.requested,30);assert.equal(e.inactive,1)
 act(g,0,'powerPriority',{zone:0,id:g.worlds[1].zones[0].props[2].id});assert.ok(E.economy(g,0).used<=28)
 act(g,0,'sell',{zone:0,id:g.worlds[1].zones[0].props[0].id});assert.equal(E.economy(g,0).size,0)
})
test('IA construye y forma con presupuesto; simulación de estilos y dificultades',()=>{
 for(let level=0;level<4;level++){
  const r=B.rules({mode:0,level}),zones=[{props:[]} ,{props:[]},{props:[]}];let money=0,formed=0
  for(let t=0;t<120;t++){const d=P.developAI(zones,money,r,k=>B.propertyCost(k,r),b=>B.rentIncome(b,r),1,1+level*.35);money=d.money;formed+=d.formed;assert.ok(money>=0&&d.net.used<=d.net.supply)}
  assert.ok(zones.some(z=>z.props.some(b=>P.isGenerator(b.kind)))&&formed>0)
  const g=game('turn',{level});g.players[0].money=100000
  buy(g,18);buy(g,0);buy(g,17);act(g,0,'rent',{zone:0,id:g.worlds[1].zones[0].props[1].id})
  assert.ok(E.economy(g,0).rental>0&&E.economy(g,0).size>0)
 }
})
test('Odiseas nuevas conservan producción de academias al avanzar, 39 viajes por variante',()=>{
 for(const kind of ['race','coop']){
  const g=game('live',{kind})
  for(let n=1;n<=40;n++){
   const w=g.worlds[n],p=g.players[0]
   assert.equal(E.economy(g,0).supply,4)
   p.money=1e9;buy(g,18);buy(g,17)
   assert.equal(E.economy(g,0).size,((p.legacyFormation||0)+P.troops({kind:17,level:1},n))*5)
   for(const z of w.zones)if(z.cap!==1)z.owner=0
   E.evaluate(g)
   if(n===40)break
   act(g,0,'ship');if(kind==='coop'){g.players[1].money=1e9;act(g,1,'ship')}
   act(g,0,'travel');assert.ok(g.players[0].legacyFormation>0)
  }
  assert.equal(g.result.winner,kind==='coop'?2:0)
 }
})

test('ampliación progresiva, propiedad del terreno, precios y paridad en todas las modalidades',()=>{
 for(const clock of ['turn','live','delay'])for(const level of [0,1,2,3])for(const [kind,mode] of [['duel',0],['duel',1],['duel',2],['race',0],['coop',0]]){
  const g=game(clock,{level,kind,mode}),w=g.worlds[1],z=w.zones[0],p=g.players[0]
  const r=B.rules(w),base=B.propertyCost(1,r)
  assert.equal(P.plots(z),3);assert.equal(P.plots(w.zones.find(x=>x.owner===1)),3)
  p.money=1e7
  for(const k of [18,17,21])buy(g,k)
  assert.throws(()=>buy(g,0),E.Invalid)
  const before=p.money
  act(g,0,'expand',{zone:0,price:1})
  assert.equal(p.money,before-base);assert.equal(P.plots(z),4)
  assert.equal(z.props.length,3)
  buy(g,0);assert.equal(z.props.length,4)
  const next=p.money
  act(g,0,'expand',{zone:0})
  assert.equal(p.money,next-base*4);assert.equal(P.plots(z),5)
  act(g,0,'sell',{zone:0,id:z.props[3].id})
  assert.equal(P.plots(z),5);assert.equal(z.props.length,3)
  p.money=0
  assert.throws(()=>act(g,0,'expand',{zone:0}),E.Invalid)
  assert.equal(P.plots(z),5)
  assert.throws(()=>act(g,0,'expand',{zone:w.zones.findIndex(x=>x.owner===1)}),E.Invalid)
  z.plots=P.MAX_PLOTS;p.money=1e8
  assert.throws(()=>act(g,0,'expand',{zone:0}),E.Invalid)
  assert.equal(z.plots,P.MAX_PLOTS)
 }
})
test('propiedad transferida a terreno ampliado; oferta territorial caduca al ampliar',()=>{
 const g=game('live'),w=g.worlds[1],a=g.players[0],b=g.players[1];a.money=b.money=100000
 const source=w.zones[0],dest=w.zones.findIndex(z=>z.owner===1)
 for(let k=0;k<3;k++)act(g,1,'build',{zone:dest,kind:0})
 buy(g,0)
 const id=source.props[0].id
 const terms={kind:'Propiedad',buy:false,price:100,term:1,interest:0,zone:0,dest,item:id}
 assert.throws(()=>act(g,0,'propose',terms),E.Invalid)
 act(g,1,'expand',{zone:dest})
 act(g,0,'propose',terms)
 act(g,1,'accept',{id:g.offers[0].id})
 assert.equal(w.zones[dest].props.length,4);assert.equal(P.plots(w.zones[dest]),4)
 const sector=w.zones.findIndex(z=>z.cap<0&&z.owner<0);w.zones[sector].owner=0
 act(g,0,'propose',{...terms,kind:'Territorio',zone:sector,item:0})
 const offer=g.offers[0].id
 act(g,0,'expand',{zone:sector})
 assert.throws(()=>act(g,1,'accept',{id:offer}),E.Invalid)
 assert.equal(w.zones[sector].owner,0)
 act(g,0,'cancel',{id:offer})
 act(g,0,'propose',{...terms,kind:'Territorio',zone:sector,item:0})
 act(g,1,'accept',{id:g.offers[0].id})
 assert.equal(w.zones[sector].owner,1);assert.equal(P.plots(w.zones[sector]),4)
})

test('abandono voluntario: guarnición, vaciado, turno único y cierre del último imperio',()=>{
 for(const clock of ['turn','live','delay'])for(const kind of ['duel','race','coop'])for(const disposition of ['empty','garrison']){
  const g=game(clock,{kind}),w=g.worlds[1],p=g.players[1],q=g.players[0],cap=w.zones.find(z=>z.cap===1),extra=w.zones.find(z=>z.cap<0)
  extra.owner=1;cap.plots=5
  cap.props=[{id:800,owner:1,kind:18,level:2,invested:900,rent:false}]
  p.army=70;p.work=30
  g.pending.push({id:801,from:1,to:0,zone:0,n:20,due:999999})
  g.support.push({from:1,n:10,zone:2,world:1,until:5})
  act(g,1,'abandon',{disposition})
  assert.equal(g.state,'active');assert.equal(g.turn,0)
  assert.equal(g.result?.winner,kind==='duel'?0:undefined)
  assert.equal(p.withdrawn.disposition,disposition)
  assert.equal(cap.owner,-1);assert.equal(cap.cap,-1)
  assert.equal(extra.owner,-1);assert.equal(extra.d,0)
  assert.equal(cap.d,disposition==='garrison'?130:0)
  assert.equal(cap.props.length,disposition==='garrison'?1:0)
  if(disposition==='garrison'){assert.equal(cap.props[0].owner,-1);assert.equal(cap.props[0].level,2);assert.equal(cap.plots,5)}
  else assert.equal(P.plots(cap),3)
  assert.equal(g.pending.length,0);assert.equal(g.support.length,0);assert.equal(p.army,0);assert.equal(p.work,0)
  const money=p.money,before=q.money
  if(clock==='turn'){act(g,0,'end');assert.equal(g.turn,0);assert.equal(g.round,2)}
  else E.advance(g,E.STEP)
  assert.ok(q.money>before);assert.equal(p.money,money);assert.equal(p.army,0)
  assert.throws(()=>act(g,1,'recruit',{n:1}),E.Invalid)
  assert.throws(()=>act(g,0,'propose'),E.Invalid)
  assert.equal(E.view(g,1).state,'finished');assert.equal(E.view(g,0).state,'active')
  // Conquista e infraestructura heredada, sin espera de defensa ni consentimiento.
  w.zones[cap.links[0]].owner=0;q.army=500
  act(g,0,'attack',{zone:w.zones.indexOf(cap),n:200})
  assert.equal(cap.owner,0);assert.equal(cap.d,0)
  if(disposition==='garrison')assert.equal(cap.props[0].owner,0)
  act(g,0,'abandon',{disposition:'empty'})
  assert.equal(g.state,'finished')
  const old=structuredClone(g);E.advance(g,g.at+100*E.STEP);assert.deepEqual(g,old)
 }
 const waiting=E.create(game().o,A,0)
 act(waiting,0,'abandon');assert.equal(waiting.state,'cancelled')
 assert.throws(()=>E.join(waiting,D,0),E.Invalid)
 const g=game()
 g.result={winner:1,reason:'Victoria anterior',at:0,stats:g.players.map(p=>({...p.stats}))}
 act(g,0,'abandon',{disposition:'empty'})
 assert.equal(g.result.reason,'Victoria anterior')
})
test('Odiseas continúan tras abandono, compran un transporte y avanzan solas',()=>{
 for(const kind of ['race','coop'])for(const i of [0,1]){
  const g=game('turn',{kind}),q=g.players[i]
  act(g,1-i,'abandon',{disposition:'garrison'})
  g.worlds[1].zones.forEach(z=>z.owner=i)
  E.evaluate(g);assert.equal(q.ready,true)
  q.money=1e9;act(g,i,'ship');act(g,i,'travel')
  assert.equal(q.n,2);assert.equal(g.players[1-i].n,1)
  assert.equal(g.worlds[2].zones.filter(z=>z.owner===1-i).length,0)
  assert.equal(E.view(g,1-i).state,'finished')
  require('../server/honors.cjs').record(g)
  // Completar el mundo 40 en solitario no concede una victoria cooperativa compartida.
  q.n=40;g.worlds[40]=g.worlds[2];delete g.worlds[2]
  g.worlds[40].number=40;g.worlds[40].zones.forEach(z=>z.owner=i)
  E.evaluate(g)
  assert.equal(g.result.winner,i)
  assert.equal(g.state,'finished')
  act(g,i,'continue');assert.equal(g.state,'active')
 }
})
