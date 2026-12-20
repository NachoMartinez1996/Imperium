// Imperium · reglas de campaña y registro de progreso
modes.push('Odisea')
const planetNames='Tierra Nerea Asteria Calisto Nix Boreal Caldera Liria Ceres Ámbar Aquila Draco Nácar Sirio Talasa Aridia Umbra Helios Índigo Cronos Jano Lumen Aurora Zenith Bruma Orión Umbriel Telesto Iris Argos Tritón Ónix Éter Leda Arcturus Vela Tau Nébula Prisma Última'.split(' ')
const nerea='Vega Oris Altair Cyra Thera Elara Sion Kael Vesta Nyx Lyra Eos Talos Nova Argo'.split(' ')
const asteria='Iria Kalos Corin Sura Doria Iskandar Eira Tracia Adras Myra Hélade Pontos Samos Elide Trion'.split(' ')
// Los índices 0 a 2 se conservan para las partidas de versiones anteriores.
// Nombre, precio, renta, símbolo, categoría y porcentaje de renta en niveles 2 y 3.
const props=[
 ['Hábitat',300,60,'🏠','Vivienda',200,300],
 ['Mercado orbital',750,180,'🛒','Comercio',200,300],
 ['Torre solar',1500,420,'☀️','Energía',200,300],
 ['Casa modular',130,32,'🏡','Vivienda',180,240],
 ['Residencia estudiantil',480,85,'🏘️','Vivienda',245,390],
 ['Complejo residencial',2100,390,'🏢','Vivienda',210,405],
 ['Kiosco',200,58,'🏪','Comercio',160,220],
 ['Galería comercial',1100,225,'🛍️','Comercio',250,345],
 ['Centro de distribución',3300,680,'📦','Comercio',235,360],
 ['Posada',390,100,'🛏️','Turismo',185,275],
 ['Hotel',1750,340,'🏨','Turismo',230,395],
 ['Resort orbital',5600,980,'🪐','Turismo',240,385],
 ['Taller',570,154,'🔧','Industria',182,263],
 ['Fábrica',2600,550,'🏭','Industria',235,365],
 ['Astillero',7200,1150,'🚀','Industria',220,400],
 ['Parque eólico',950,225,'🌬️','Energía',218,325],
 ['Central de fusión',4300,890,'⚡','Energía',225,350],
 ['Academia militar',1250,165,'🎖️','Formación',195,310],
 ['Planta solar',400,0,'🔆','Energía',100,100],
 ['Central hidroeléctrica',2300,0,'🌊','Energía',100,100],
 ['Banco',1100,240,'🏦','Finanzas',200,320],
 ['Centro de investigación',1400,0,'🔬','Investigación',100,100]
]
const academy=17
const categories=[...new Set(props.map(p=>p[4]))]
const icon=i=>'<span class="buildingIcon" aria-hidden="true">'+props[i][3]+'</span>'
const allHoldings=g=>[g,...g.past].flatMap(holdings)
const levels=[
  {name:'Fácil',first:50,base:60,extra:8,neutral:5,aiShare:25,localShare:15,odds:42,deploy:55,unit:7,cost:80,rent:90,goal:5000,rental:800},
  {name:'Normal',first:70,base:120,extra:15,neutral:10,aiShare:45,localShare:30,odds:28,deploy:65,unit:10,cost:100,rent:100,goal:10000,rental:1500},
  {name:'Difícil',first:90,base:220,extra:25,neutral:18,aiShare:60,localShare:42,odds:16,deploy:75,unit:14,cost:130,rent:110,goal:18000,rental:2400},
  {name:'Extremo',first:120,base:350,extra:40,neutral:30,aiShare:75,localShare:55,odds:8,deploy:85,unit:20,cost:170,rent:120,goal:30000,rental:3600}
]
const limit=g=>g.mode===3?planetNames.length:1
const stage=g=>g.number??((g.past?.length||0)+1)
const levelAt=n=>Math.floor((n-1)/10)
const planet=g=>g.mode===3||g.number?planetNames[stage(g)-1]:g.mode===1?'Nerea':modes[g.mode]
const geography=g=>g.mode===3?Math.min(2,stage(g)-1):g.mode
const stageText=g=>g.mode===3?'Mundo '+stage(g)+' de '+limit(g):modes[g.mode]
// El resultado ganado persiste aunque se cierre la pantalla de victoria.
const victory=g=>g.outcome==='military'||g.outcome==='economic'
const transit=g=>victory(g)&&stage(g)<limit(g)
const produces=g=>!g.abandoned&&g.outcome!=='defeat'
const ending=g=>!victory(g)?'Derrota':g.outcome==='economic'?'Victoria económica':'Victoria militar'
function worldRules(n,level=levelAt(n)){
  const r=levels[level],k=n-1
  const raise=x=>Math.ceil(x*(1+.2*k+.025*k*k))
  return {...r,first:raise(r.first),base:raise(r.base),extra:raise(r.extra),neutral:raise(r.neutral),
    unit:r.unit+k+Math.floor(k*k/30),cost:Math.round(r.cost*(1+.08*k+.002*k*k)),
    rent:r.rent+3*k+Math.floor(k*k/14),workers:4+Math.floor(k/5),sector:20+2*k,capital:120+10*k,
    goal:Math.round(r.goal*(1+.3*k+.03*k*k)),rental:Math.round(r.rental*(1+.08*k+.003*k*k)),
    odds:Math.max(3,r.odds-Math.floor(k/4)),shuttle:1000*Math.round((100+30*k+7.5*k*k)*(1+.55*level))}
}
const odysseyRules=planetNames.map((_,i)=>worldRules(i+1))
const soloRules=levels.map((_,i)=>worldRules(1,i))
const rules=(g=s)=>g.mode===3||g.number?odysseyRules[stage(g)-1]:soloRules[g.level]
const propertyCost=(kind,r=rules())=>Math.round(props[kind][1]*r.cost/100)
const upgradePrice=(p,r=rules())=>Math.round(propertyCost(p.kind,r)*(p.level===1?.6:1))
const rentUnit=(kind,r=rules())=>Math.round(props[kind][2]*r.rent/100)
const rentIncome=(p,r=rules())=>Math.round(rentUnit(p.kind,r)*(p.level===1?100:props[p.kind][p.level+3])/100)
const resale=p=>Math.floor(p.invested*.8)
const holdings=g=>g.zones.filter(z=>z.owner===1).flatMap(z=>z.props)
function rentTotal(g){
  if(g.power===1)return powerGrid(g).money
  const r=rules(g)
  let total=0
  for(const z of g.zones)if(z.owner===1)for(const p of z.props)if(p.rent)total+=rentIncome(p,r)
  return total
}
function powerGrid(w,auto=s?.autoTraining!==false){
  return ImperiumPower.grid(holdings(w),b=>rentIncome(b,rules(w)),auto,stage(w),w.starterPower||0)
}
function powerTotals(g=s){
  const nets=[g,...g.past].map(w=>powerGrid(w,g.autoTraining!==false))
  return nets.reduce((a,n)=>{for(const k of ['supply','requested','used','balance','soldiers'])a[k]+=n[k];a.inactive+=n.offline.size;return a},{supply:0,requested:0,used:0,balance:0,soldiers:0,inactive:0})
}
function migratePower(g){
  if(g.power===1)return
  for(const w of [g,...g.past]){
    w.power=1
    for(const b of holdings(w)) ImperiumPower.retrofit(b)
  }
  g.autoTraining=true
  g.powerCarry=0
}
function revenue(){
  const r=rules()
  let base=r.capital,sectors=0,rents=0
  for(const world of [s,...s.past]){
    const num=held(world)
    sectors+=num
    base+=num*rules(world).sector
    rents+=rentTotal(world)
  }
  return {sectors,rents,base,work:s.workers*r.workers}
}
function rate(){const r=revenue();return r.base+r.work+r.rents}
function accrue(g,now,base,rents){
  const elapsed=now-g.last
  if(elapsed<=0)return 0
  const gain=elapsed*(base+rents)/60000
  const balance=g.money+gain
  g.money=balance<Number.MAX_SAFE_INTEGER/60000?Math.round(balance*60000)/60000:balance
  g.stats.produced+=base*elapsed/60000
  g.stats.rents+=rents*elapsed/60000
  g.last=now
  return gain
}
function settle(now=Date.now()){
  if(!s||!produces(s))return
  const from=s.last,elapsed=now-from
  if(s.power!==1){
    // La ausencia previa se liquida una sola vez con sus reglas originales.
    if(elapsed>0){const r=revenue();accrue(s,now,r.base+r.work,r.rents);automaticCourses(from,now,r.base+r.work+r.rents)}
    migratePower(s)
    if(s.course&&s.course.until<=now){
      const n=s.course.size;delete s.course;s.total+=n;s.stats.recruits+=n;s.graduated=(s.graduated||0)+n
      if(!s.end)mobilize();else s.peak=Math.max(s.peak,s.total)
    }
    return
  }
  if(elapsed<=0)return
  const r=revenue(),gain=accrue(s,now,r.base+r.work,r.rents)
  const formed=ImperiumPower.formation(powerTotals().soldiers,elapsed,s.powerCarry||0)
  s.powerCarry=formed.carry
  let count=formed.count
  if(s.course&&s.course.until<=now){count+=s.course.size;delete s.course}
  if(count){
    s.total+=count;s.stats.recruits+=count;s.graduated=(s.graduated||0)+count
    if(!s.end)mobilize();else s.peak=Math.max(s.peak,s.total)
  }
  return gain
}
const emptyStats=()=>({recruits:0,losses:0,enemyLosses:0,attacks:0,won:0,defenses:0,repelled:0,treaties:0,joined:0,
  produced:0,rents:0,sold:0,onTroops:0,onBuildings:0,built:0,upgraded:0,sales:0,onTravel:0})
function prepareGame(g){
  if(g.revision===2)return g
  if(!levels[g.level])g.level=1
  if(!g.stats){g.stats=emptyStats();g.legacy=true}
  g.past??=[]
  g.worldMoves??=g.moves
  if(g.end&&!g.outcome)g.outcome=held(g)===15?'military':'defeat'
  // Liquidar el tiempo anterior con las tarifas originales una sola vez.
  g.prior={level:g.level,stage:stage(g)}
  g.past.forEach((w,i)=>w.number=i+1)
  let base=120+4*g.workers,rents=0
  for(const world of [g,...g.past]){
    base+=20*held(world)
    for(const p of holdings(world)){
      p.level??=1
      p.invested??=props[p.kind][1]
      p.priorLevel=p.level
      if(p.rent)rents+=props[p.kind][2]*p.level
    }
  }
  const now=Date.now()
  if(!g.end||g.mode===3&&victory(g)&&stage(g)<10*(g.level+1))accrue(g,now,base,rents)
  else if(victory(g))g.last=now
  if(g.mode===3)g.level=levelAt(stage(g))
  g.stats.onTravel=0
  g.revision=2
  return g
}
function makeWorld(game){
  const geo=geography(game),n=stage(game),r=rules(game)
  let seed=geo===1?372:game.mode===3&&n===3?84517:Math.floor(Math.random()*2147483646)+1
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const generated=n>3
  const labels=!geo?names:n===3?asteria:nerea
  const offset=generated?Math.floor(rand()*15):0
  const guard=n===1?0:Math.floor(game.total*(.08+game.level*.035))
  // La primera frontera es previsible. Las fortalezas escalan con el ejército que llega.
  const garrison=i=>{
    if(!i)return 0
    const weight=i===1?1:i===(geo?14:12)?1.45:.72+rand()*.64
    return Math.max(1,Math.round((guard+r.first)*weight))
  }
  const zones=points.map(([x,y],i)=>({
    x:geo?Math.round(65+i%5*212+rand()*102):x,
    y:geo?Math.round(52+Math.floor(i/5)*147+rand()*72):y,
    name:generated?settlementName(n,(i+offset)%15):labels[i],
    owner:i===0?1:i===(geo?14:12)?2:0,
    d:garrison(i),props:[],links:[]
  }))
  const edges=[]
  zones.forEach((a,i)=>zones.slice(i+1).forEach((b,k)=>edges.push([Math.hypot(a.x-b.x,a.y-b.y),i,i+k+1])))
  let groups=zones.map((_,i)=>i)
  for(const [dist,i,j] of edges.sort((a,b)=>a[0]-b[0])){
    const u=groups[i],v=groups[j]
    if(u!==v||dist<(geo?230:145)||i===0&&j===1){
      zones[i].links.push(j);zones[j].links.push(i);groups=groups.map(g=>g===u?v:g)
    }
  }
  return zones
}
function fresh(){
  if(playing)return
  s={revision:2,power:1,starterPower:ImperiumPower.STARTER_POWER,powerCarry:0,autoTraining:true,mode,level:mode===3?0:newLevel,past:[],peak:200,money:800,total:100,workers:0,last:Date.now(),log:[],moves:0,worldMoves:0,stats:emptyStats()}
  s.zones=makeWorld(s)
  sel=1
  log('Base establecida en '+s.zones[0].name+'. Cien soldados a tus órdenes.')
  save()
  resume()
  showStory(0,0,true)
}
function keepPlaying(){
  if(!playing||!s.end||!victory(s))return
  settle()
  delete s.end
  tab=0;estateIndex=-1
  sync()
  radio.setGame?.(true)
  window.scrollTo(0,0)
}
function showResult(){
  if(!playing||!victory(s)||s.invasion)return
  s.end=ending(s)+' en '+planet(s)
  sync()
}
function launchPanel(){
  if(!transit(s))return ''
  const to=planetNames[stage(s)],r=odysseyRules[stage(s)]
  return '<div class="launch"><small>Próximo destino · '+r.name+'</small><h2>'+to+'</h2>'+
    '<p>'+fmt(r.unit)+' monedas por soldado. La IA contará con una economía y guarniciones más fuertes.</p>'+
    (s.shuttle?'<p>Transbordador listo. Podés partir cuando quieras.</p><button id="advance" class="primary" onclick="confirmTrip()">Viajar a '+to+' →</button>':
      '<div id="funding"></div><button id="purchaseShuttle" class="primary" onclick="buyShuttle()">Comprar transbordador · '+fmt(rules().shuttle)+'</button>')+'</div>'
}
function updateFunding(){
  const area=$('#funding')
  if(!area||!s||s.shuttle)return
  const price=rules().shuttle,balance=Math.floor(s.money),missing=price-balance
  const minutes=Math.ceil(missing/rate())
  const wait=minutes<60?minutes+' min':fmt(Math.floor(minutes/60))+' h '+minutes%60+' min'
  const debt=missing===1?'Falta 1 moneda.':'Faltan '+fmt(missing)+' monedas.'
  area.innerHTML=meter(['Transbordador',Math.min(price,balance),price])+
    '<p>'+(missing>0?debt+' Tiempo estimado al ritmo actual, '+wait+'.':'Tenés el dinero para comprarlo.')+'</p>'
  if($('#purchaseShuttle'))$('#purchaseShuttle').disabled=missing>0
}
function buyShuttle(){
  if(!playing||!transit(s)||!s.end||s.shuttle||s.invasion||dialog.open)return
  const price=rules().shuttle
  if(!spend(price,true))return
  s.shuttle=true
  s.stats.onTravel+=price
  const text='Compraste el transbordador por '+fmt(price)+' monedas. Podés seguir jugando antes de partir.'
  log(text);sync();announce('buy',text)
}
function confirmTrip(){
  if(!playing||!transit(s)||!s.shuttle||!s.end||s.invasion||dialog.open)return
  modal('<small>Salida de '+planet(s)+'</small><h2>¿Partimos a '+planetNames[stage(s)]+'?</h2>'+
    '<p>Este viaje consume el transbordador. Podrás administrar las propiedades de '+planet(s)+' y consultar su mapa. Las batallas en este mundo terminarán.</p>'+
    '<p>Viajás con el saldo, los soldados y los trabajadores. Una carta de viaje podrá ayudarte o complicar la llegada.</p>'+
    '<button class="primary" id="confirmTravel" onclick="nextWorld()">Confirmar despegue</button>')
}
function nextWorld(){
  if(!playing||!transit(s)||!s.shuttle||!s.end||s.invasion||!dialog.open||!$('#confirmTravel'))return
  dialog.close()
  settle()
  const old={number:stage(s),zones:s.zones,outcome:s.outcome,moves:s.worldMoves,power:1}
  if(s.starterPower)old.starterPower=s.starterPower
  if(s.arrival)old.arrival=s.arrival
  if(s.dual)old.dual=true
  s.past.push(old)
  for(const key of ['end','outcome','invasion','shuttle','arrival','dual'])delete s[key]
  s.level=levelAt(stage(s))
  s.reserve=0
  s.aiMoney=0
  s.worldMoves=0
  s.zones=makeWorld(s)
  sel=1;tab=0;zoom=false;estateIndex=-1
  // Una sola escritura para el mapa nuevo y la consecuencia de su carta.
  s.entryIncome=Math.max(s.entryIncome||0,rate())
  s.arrival=drawCard()
  log(planet(s)+' · '+eventText(s.arrival))
  sync()
  radio.setGame?.(true)
  window.scrollTo(0,0)
  showStory(stage(s)-1,0,true)
}
// La referencia se fija al llegar. Invertir o vender después no mueve la meta.
function targets(g){
  const r=rules(g),k=stage(g)-1
  if(!k)return {territories:8,leases:6,top:0,rent:r.rental,cash:r.goal}
  const territories=8+Math.floor(k/8),leases=6+Math.floor(k*.54)
  const top=Math.floor(k/3)
  const rent=Math.ceil(Math.max(r.rental,(1+k*.024)*rentUnit(2,r)*(.6+k*.56)))
  const cash=Math.ceil(Math.max(r.goal,propertyCost(2,r)*leases*(1+k*.18),
    r.shuttle*(.05+.008*k),Math.min(r.shuttle*.8,(g.entryIncome||0)*(3+k*.25))))
  return {territories,leases,top,rent,cash}
}
function goals(){
  const t=targets(s),net=powerGrid(s),leased=holdings(s).filter(p=>p.rent&&p.level>=2&&(s.power!==1||net.online.has(p)))
  const list=[['Sectores en este mundo',held(s),t.territories],['Alquileres locales de nivel 2 o 3',leased.length,t.leases]]
  if(t.top)list.push(['De ellos, al nivel máximo',leased.filter(p=>p.level===3).length,t.top])
  return [...list,['Ingresos locales por minuto',rentTotal(s),t.rent],['Monedas en reserva',Math.floor(s.money),t.cash]]
}
const eligible=()=>!s.end&&!victory(s)&&!s.invasion&&goals().every(([,actual,goal])=>actual>=goal)
function meter([label,value,target]){
  return '<div class="objective"><div class="row"><span>'+label+'</span><b>'+fmt(value)+' / '+fmt(target)+'</b></div><progress value="'+Math.min(value,target)+'" max="'+target+'"></progress></div>'
}
function mission(){
  settle()
  modal('<small>'+planet(s)+' · '+difficulty(s)+'</small><h2>Condiciones de victoria</h2>'+
    '<h3>Desarrollo energético</h3>'+meter(['Capacidad instalada local',powerGrid(s).supply,8+Math.floor((stage(s)-1)/5)*8])+meter(['Soldados formados por minuto',powerGrid(s).soldiers,6*(1+Math.floor((stage(s)-1)/5))])+'<p>Metas orientativas de desarrollo; no son requisitos obligatorios de victoria.</p>'+
    '<h3>Militar</h3>'+meter(['Controlá todo el mapa',held(s),15])+'<p>La victoria es automática al conquistar el último sector. La IA invierte sus ingresos en infraestructura, academias y reclutamiento. Cada territorio independiente suma '+fmt(rules().neutral)+'.</p>'+
    (victory(s)?'<p>Ya ganaste. Podés seguir jugando en este mundo.</p>':'<h3>Económica</h3><p>Podés ganar sin conquistar el resto del mapa. Cumplí todos los objetivos a la vez y elegí declarar la victoria.</p>'+
    '<div id="goals"></div><p id="goalHint"></p><button class="primary" id="declare" onclick="economicWin()">Declarar victoria económica</button>')+
    (s.mode===3&&stage(s)>1&&!victory(s)?'<p>Los ingresos productivos y los contratos cuentan solo en '+planet(s)+'. La reserva considera el costo local, el viaje y el mayor ingreso por minuto registrado al llegar a un mundo. La meta queda fija hasta el próximo viaje.</p>':'')+
    (stage(s)<limit(s)?'<h3>Salida hacia '+planetNames[stage(s)]+'</h3>'+(s.shuttle?'<p>Transbordador comprado.</p>':'<p>Después de ganar, comprá el transbordador desde el resultado.</p><div id="funding"></div>'):''))
  updateFunding()
  refreshGoals()
}
function refreshGoals(){
  if(!dialog.open||!$('#goals')||!s||s.end)return
  $('#goals').innerHTML=goals().map(meter).join('')
  $('#declare').disabled=!eligible()
  $('#goalHint').textContent=s.invasion?'Primero resolvé la defensa pendiente.':eligible()?'¡Cumpliste los objetivos! También podés seguir con la conquista militar.':'La reserva se actualiza mientras jugás.'
}
function economicWin(){
  if(!playing||!dialog.open||!$('#declare'))return
  settle()
  if(!eligible())return refreshGoals()
  dialog.close()
  finishWorld('economic')
  sync()
  radio.action('victory',s.end)
}
function finishWorld(outcome){
  if(s.outcome==='economic'&&outcome==='military')s.dual=true
  s.outcome=outcome
  s.end=(outcome==='military'?'Victoria militar':'Victoria económica')+' en '+planet(s)
  log(s.end+' · '+held(s)+'/15 sectores en '+s.worldMoves+' turnos.')
}
const marks=[
  ['advance','Primer avance','Controlá dos sectores.',g=>held(g)>=2||g.past.length>0],
  ['peace','Diplomacia','Sumá soldados por rendición.',g=>g.stats.joined>0],
  ['shield','Bastión','Resistí un ataque enemigo.',g=>g.stats.repelled>0],
  ['army','Gran ejército','Reuní 1.000 soldados.',g=>g.total>=1000||g.peak>=1000],
  ['work','Pleno empleo','Asigná 100 soldados al trabajo.',g=>g.workers>=100],
  ['rent','Primera renta','Alquilá una propiedad.',g=>g.stats.rents>0||allHoldings(g).some(p=>p.rent)],
  ['tower','Arquitectura orbital','Mejorá una propiedad al nivel 3.',g=>allHoldings(g).some(p=>p.level===3)],
  ['finance','Tesoro imperial','Acumulá 50.000 monedas.',g=>g.money>=50000],
  ['military','Mundo unificado','Ganá por conquista militar.',g=>g.outcome==='military'||g.past.some(w=>w.outcome==='military')],
  ['economic','Potencia económica','Declará una victoria económica.',g=>g.outcome==='economic'||g.dual||g.past.some(w=>w.outcome==='economic'||w.dual)],
  ['jump','Salto orbital','Llegá a Nerea en Odisea.',g=>g.past.length>0],
  ['galaxy','Más allá de la Tierra','Completá Odisea.',g=>g.mode===3&&victory(g)&&!transit(g)],
  ['ultimate','Leyenda','Unificá los 15 sectores de Última en Extremo.',g=>g.mode===3&&g.level===3&&g.outcome==='military'&&!transit(g)],
  ['variety','Ciudad diversa','Reuní inmuebles de cinco categorías distintas.',g=>new Set(allHoldings(g).map(p=>props[p.kind][4])).size>=5],
  ['perfect','Barrio modelo','Alquilá tres edificios de nivel 3 en un mismo sector.',g=>[g,...g.past].some(w=>w.zones.some(z=>z.owner===1&&z.props.filter(p=>p.rent&&p.level===3).length>=3))],
  ['trader','Corredor inmobiliario','Vendé diez propiedades en una campaña.',g=>g.stats.sales>=10],
  ['envoy','Embajada','Conseguí cinco rendiciones en una campaña.',g=>g.stats.treaties>=5],
  ['fort','Muralla','Resistí diez ofensivas en una campaña.',g=>g.stats.repelled>=10],
  ['dual','Doble corona','Lográ ambas victorias en un mismo mundo.',g=>g.dual||g.past.some(w=>w.dual)],
  ['network','Red de colonias','Cobrá alquileres en cinco mundos al mismo tiempo.',g=>[g,...g.past].filter(w=>rentTotal(w)>0).length>=5],
  ['graduates','Primera promoción','Incorporá un contingente de la academia.',g=>g.graduated>0]
]
const awardsKey='imperium.achievements.v1'
let awards={}
function readAwards(){
  try{
    const record=JSON.parse(vault.getItem(awardsKey))
    for(const [key] of marks)if(Number.isSafeInteger(record?.[key]))awards[key]=record[key]
  }catch{}
}
function unlock(game,notify=true){
  window.trackSolo?.(game,notify)
  const earned=marks.filter(([key,,,test])=>!awards[key]&&test(game))
  if(!earned.length)return
  readAwards()
  for(const [key] of earned)awards[key]??=Date.now()
  try{vault.setItem(awardsKey,JSON.stringify(awards))}catch{warnStorage()}
  if(notify)queueMicrotask(()=>toast('Logro desbloqueado · '+earned.map(([,name])=>name).join(' · ')))
}
function showAwards(){
  if(window.renderHonors)return renderHonors()
  readAwards()
  modal('<small>Registro del dispositivo</small><h2>Logros · '+Object.keys(awards).length+'/'+marks.length+'</h2><p>Tus logros se conservan aunque reinicies una campaña.</p>'+
    marks.map(([key,name,desc])=>'<article class="badge '+(awards[key]?'earned':'')+'"><span aria-hidden="true">'+(awards[key]?'✦':'◇')+'</span><div><h3>'+name+'</h3><p>'+desc+'</p><small>'+(awards[key]?new Date(awards[key]).toLocaleDateString('es-AR'):'Pendiente')+'</small></div></article>').join(''))
}
function pairs(data){
  return '<dl>'+data.map(([label,n])=>'<div><dt>'+label+'</dt><dd>'+fmt(n)+'</dd></div>').join('')+'</dl>'
}
function report(){
  settle()
  const a=s.stats,r=revenue()
  modal('<small>'+stageText(s)+' · '+difficulty(s)+'</small><h2>Estadísticas</h2>'+
    (s.legacy?'<p>Los contadores nuevos registran las acciones desde la actualización a 1.4.0. El mapa y los turnos conservan el progreso anterior.</p>':'')+
    '<h3>Campaña militar</h3>'+pairs([['Turnos',s.moves],['Sectores en tu poder',r.sectors],['Ataques con combate',a.attacks],['Ataques ganados',a.won],['Defensas resistidas',a.repelled],['Defensas totales',a.defenses],['Bajas propias',a.losses],['Bajas rivales',a.enemyLosses],['Reclutas',a.recruits],['Rendiciones',a.treaties],['Soldados incorporados',a.joined]])+
    '<h3>Economía</h3>'+pairs([['Producción acumulada',a.produced],['Ingresos de instalaciones',a.rents],['Ventas cobradas',a.sold],['Gasto militar',a.onTroops],['Inversión inmobiliaria',a.onBuildings],['Transbordadores',a.onTravel],['Construcciones',a.built],['Mejoras',a.upgraded],['Ventas',a.sales],['Base y territorios por min',r.base],['Trabajo por min',r.work],['Instalaciones por min',r.rents],['Saldo',s.money]])+
    (s.journal?.length?'<details><summary>Historial de campaña · '+s.journal.length+'</summary>'+s.journal.map(e=>'<p>'+new Date(e.at).toLocaleString('es-AR',{hour12:false})+' · '+e.text+'</p>').join('')+'</details>':'')+
    (s.mode===3?'<h3>Recorrido de Odisea</h3>'+s.past.map(archiveEntry).join('')+'<article><b>'+stage(s)+' · '+planet(s)+'</b> · '+s.worldMoves+' turnos</article>':''))
}
// Al desplegar un registro se dibuja el mapa que quedó al ganar esa etapa.
function archiveEntry(world,i){
  const type=world.dual?'económica y militar':world.outcome==='military'?'militar':'económica'
  return '<details class="record" ontoggle="archivedMap(this,'+i+')"><summary>'+(i+1)+' · '+planetNames[i]+' · '+held(world)+'/15 sectores</summary>'+
    '<p>Victoria '+type+' · '+world.moves+' turnos · '+fmt(rentTotal(world))+' de renta por minuto</p><button class="wide" onclick="showStory('+i+',0)">Abrir bitácora</button><div></div></details>'
}
function archivedMap(panel,i){
  if(!panel.open||!s?.past[i]||panel.lastElementChild.childElementCount)return
  const world=s.past[i]
  const colors=['#899dc4','#61ffda','#ff798f']
  const clip=i===0?'<defs><clipPath id="pastEarth"><path d="'+land+'"/></clipPath></defs><g clip-path="url(#pastEarth)">':'<g>'
  const zones=world.zones.map(z=>'<polygon points="'+cell(z,world.zones)+'" fill="'+colors[z.owner]+'" fill-opacity=".68" stroke="#142342" stroke-width="3"/>').join('')
  const bases=world.zones.map(z=>'<circle cx="'+z.x+'" cy="'+z.y+'" r="15" fill="#071326" stroke-width="6" stroke="'+colors[z.owner]+'"/>').join('')
  const cities=world.zones.filter(z=>z.owner===1).map(z=>z.name).join(', ')
  panel.lastElementChild.innerHTML='<svg viewBox="0 0 1080 486" role="img" aria-label="Mapa final de '+planetNames[i]+'">'+clip+zones+'</g>'+bases+'</svg><p>Tus territorios · '+cities+'</p>'
}
