// Imperium · reglas de campaña y registro de progreso
modes.push('Odisea')
const planetNames='Tierra Nerea Asteria Calisto Nix Boreal Caldera Liria Ceres Ámbar Aquila Draco Nácar Sirio Talasa Aridia Umbra Helios Índigo Cronos Jano Lumen Aurora Zenith Bruma Orión Umbriel Telesto Iris Argos Tritón Ónix Éter Leda Arcturus Vela Tau Nébula Prisma Última'.split(' ')
const nerea='Vega Oris Altair Cyra Thera Elara Sion Kael Vesta Nyx Lyra Eos Talos Nova Argo'.split(' ')
const asteria='Iria Kalos Corin Sura Doria Iskandar Eira Tracia Adras Myra Hélade Pontos Samos Elide Trion'.split(' ')
const baseIncome=120,sectorIncome=20,workerIncome=4
const props=[['Hábitat',300,60],['Mercado orbital',750,180],['Torre solar',1500,420]]
const levels=[
  {name:'Fácil',first:50,base:60,extra:8,neutral:5,aiShare:25,localShare:15,odds:42,deploy:55,unit:7,cost:80,worlds:10,goal:5000,rental:800},
  {name:'Normal',first:70,base:120,extra:15,neutral:10,aiShare:45,localShare:30,odds:28,deploy:65,unit:10,cost:100,worlds:20,goal:10000,rental:1500},
  {name:'Difícil',first:90,base:220,extra:25,neutral:18,aiShare:60,localShare:42,odds:16,deploy:75,unit:14,cost:130,worlds:30,goal:18000,rental:2400},
  {name:'Extremo',first:120,base:350,extra:40,neutral:30,aiShare:75,localShare:55,odds:8,deploy:85,unit:20,cost:170,worlds:40,goal:30000,rental:3600}
]
const limit=g=>g.mode===3?levels[g.level].worlds:1
const stage=g=>(g.past?.length||0)+1
const planet=g=>g.mode===3?planetNames[stage(g)-1]:g.mode===1?'Nerea':modes[g.mode]
const geography=g=>g.mode===3?Math.min(2,stage(g)-1):g.mode
const stageText=g=>g.mode===3?'Mundo '+stage(g)+' de '+limit(g):modes[g.mode]
const victory=g=>!!g.end&&(g.outcome==='economic'||held(g)===15)
const transit=g=>victory(g)&&stage(g)<limit(g)
const produces=g=>!g.end||transit(g)
const ending=g=>!victory(g)?'Derrota':g.outcome==='economic'?'Victoria económica':'Victoria militar'
function rules(game=s){
  const r=levels[game.level]||levels[1],k=stage(game)-1
  if(!k)return r
  // El crecimiento depende del mundo y no se reinicia al salir de la partida.
  const factor=1+.35*k+.08*k*k
  const raise=n=>Math.ceil(n*factor)
  return {...r,first:raise(r.first),base:raise(r.base),extra:raise(r.extra),neutral:raise(r.neutral),
    goal:Math.ceil(r.goal*(1+k*.5)),rental:r.rental+100*k,odds:Math.max(3,r.odds-Math.ceil(k/2))}
}
const propertyCost=(kind,rule=rules())=>Math.round(props[kind][1]*rule.cost/100)
const upgradePrice=p=>Math.round(propertyCost(p.kind)*(p.level===1?.6:1))
const rentIncome=p=>props[p.kind][2]*p.level
const resale=p=>Math.floor(p.invested*.8)
const holdings=g=>g.zones.filter(z=>z.owner===1).flatMap(z=>z.props)
const rentTotal=g=>holdings(g).reduce((sum,p)=>sum+(p.rent?rentIncome(p):0),0)
function revenue(){
  let sectors=held(s),rents=rentTotal(s)
  for(const world of s.past){sectors+=held(world);rents+=rentTotal(world)}
  return {sectors,rents,base:baseIncome+sectors*sectorIncome,work:s.workers*workerIncome}
}
function rate(){const r=revenue();return r.base+r.work+r.rents}
function settle(){
  if(!s||!produces(s))return
  const now=Date.now(),elapsed=now-s.last
  if(elapsed<=0)return
  const r=revenue(),gain=elapsed*(r.base+r.work+r.rents)
  s.money=(Math.round(s.money*60000)+gain)/60000
  s.stats.produced+=(r.base+r.work)*elapsed/60000
  s.stats.rents+=r.rents*elapsed/60000
  s.last=now
  if(elapsed>=5000&&gain>=20*60000)toast('Producción acumulada · +'+fmt(gain/60000)+' monedas')
}
const emptyStats=()=>({recruits:0,losses:0,enemyLosses:0,attacks:0,won:0,defenses:0,repelled:0,treaties:0,joined:0,
  produced:0,rents:0,sold:0,onTroops:0,onBuildings:0,built:0,upgraded:0,sales:0})
function prepareGame(g){
  if(!levels[g.level])g.level=1
  if(!g.stats){g.stats=emptyStats();g.legacy=true}
  g.past??=[]
  g.worldMoves??=g.moves
  if(g.end&&!g.outcome)g.outcome=held(g)===15?'military':'defeat'
  for(const z of g.zones)for(const p of z.props){
    p.level??=1
    p.invested??=props[p.kind][1] // Precio pagado antes de la versión 1.4.
  }
  return g
}
function makeWorld(game){
  const geo=geography(game),n=stage(game),r=rules(game)
  let seed=geo===1?372:game.mode===3&&n===3?84517:Math.floor(Math.random()*2147483646)+1
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const generated=n>3
  const labels=!geo?names:n===3?asteria:nerea
  const offset=generated?Math.floor(rand()*15):0
  const guard=n===1?0:Math.floor(game.total*(.06+game.level*.025))
  const zones=points.map(([x,y],i)=>({
    x:geo?Math.round(65+i%5*212+rand()*102):x,
    y:geo?Math.round(52+Math.floor(i/5)*147+rand()*72):y,
    name:labels[(i+offset)%15]+(generated?' '+n:''),
    owner:i===0?1:i===(geo?14:12)?2:0,
    d:i===0?0:guard+r.first+(i===1?0:10*(Math.floor(rand()*7)-3)),props:[],links:[]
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
  const now=Date.now()
  s={mode,level:newLevel,past:[],peak:200,money:800,total:100,workers:0,last:now,log:[],moves:0,worldMoves:0,stats:emptyStats()}
  s.zones=makeWorld(s)
  sel=1
  log('Base establecida en '+s.zones[0].name+'.')
  save()
  resume()
  radio.action('call','Base establecida en '+s.zones[0].name+'. Cien soldados a tus órdenes.')
}
function nextWorld(){
  if(!playing||!transit(s))return
  settle()
  s.past.push({zones:s.zones,outcome:s.outcome,moves:s.worldMoves})
  delete s.end
  delete s.outcome
  delete s.invasion
  s.reserve=0
  s.worldMoves=0
  s.zones=makeWorld(s)
  sel=1;tab=0;zoom=false;estateIndex=-1
  log('Llegaste a '+planet(s)+' con '+soldiers(s.total)+' y '+fmt(s.money)+' monedas.')
  sync()
  radio.setGame?.(true)
  announce('call','Llegaste a '+planet(s)+'. El rival recibe '+fmt(rules().base)+' soldados por turno.')
  window.scrollTo(0,0)
}
function goals(){
  const r=rules(),leased=holdings(s).filter(p=>p.rent&&p.level>=2).length
  return [['Sectores en este mundo',held(s),8],['Alquileres de nivel 2 o 3 aquí',leased,6],['Renta local por minuto',rentTotal(s),r.rental],['Monedas en reserva',Math.floor(s.money),r.goal]]
}
const eligible=()=>!s.end&&!s.invasion&&goals().every(([,actual,goal])=>actual>=goal)
function meter([label,value,target]){
  return '<div class="objective"><div class="row"><span>'+label+'</span><b>'+fmt(value)+' / '+fmt(target)+'</b></div><progress value="'+Math.min(value,target)+'" max="'+target+'"></progress></div>'
}
function mission(){
  settle()
  modal('<small>'+planet(s)+' · '+difficulty(s)+'</small><h2>Condiciones de victoria</h2>'+
    '<h3>Militar</h3>'+meter(['Controlá todo el mapa',held(s),15])+'<p>La victoria es automática al conquistar el último sector. La IA recibe '+fmt(rules().base)+' refuerzos por turno y '+fmt(rules().extra)+' por sector adicional. Cada territorio independiente suma '+fmt(rules().neutral)+'.</p>'+
    '<h3>Económica</h3><p>Podés ganar sin conquistar el resto del mapa. Cumplí estos cuatro objetivos a la vez y elegí declarar la victoria.</p>'+
    '<div id="goals"></div><p id="goalHint"></p><button class="primary" id="declare" onclick="economicWin()">Declarar victoria económica</button>')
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
  s.outcome=outcome
  s.end=(outcome==='military'?'Victoria militar':'Victoria económica')+' en '+planet(s)
  log(s.end+' · '+held(s)+'/15 sectores en '+s.worldMoves+' turnos.')
}
const marks=[
  ['advance','Primer avance','Controlá dos sectores.',g=>held(g)>=2],
  ['peace','Diplomacia','Sumá soldados por rendición.',g=>g.stats.joined>0],
  ['shield','Bastión','Resistí un ataque enemigo.',g=>g.stats.repelled>0],
  ['army','Gran ejército','Reuní 1.000 soldados.',g=>g.total>=1000||g.peak>=1000],
  ['work','Pleno empleo','Asigná 100 soldados al trabajo.',g=>g.workers>=100],
  ['rent','Primera renta','Alquilá una propiedad.',g=>rentTotal(g)>0],
  ['tower','Arquitectura orbital','Mejorá una propiedad al nivel 3.',g=>holdings(g).some(p=>p.level===3)],
  ['finance','Tesoro imperial','Acumulá 50.000 monedas.',g=>g.money>=50000],
  ['military','Mundo unificado','Ganá por conquista militar.',g=>g.outcome==='military'||g.past.some(w=>w.outcome==='military')],
  ['economic','Potencia económica','Declará una victoria económica.',g=>g.outcome==='economic'||g.past.some(w=>w.outcome==='economic')],
  ['jump','Salto orbital','Llegá a Nerea en Odisea.',g=>g.past.length>0],
  ['galaxy','Más allá de la Tierra','Completá Odisea.',g=>g.mode===3&&victory(g)&&!transit(g)],
  ['ultimate','Leyenda','Completá los 40 mundos en Extremo.',g=>g.mode===3&&g.level===3&&victory(g)&&!transit(g)]
]
const awardsKey='imperium.achievements.v1'
let awards={}
function readAwards(){
  try{
    const record=JSON.parse(localStorage.getItem(awardsKey))
    for(const [key] of marks)if(Number.isSafeInteger(record?.[key]))awards[key]=record[key]
  }catch{}
}
function unlock(game,notify=true){
  const earned=marks.filter(([key,,,test])=>!awards[key]&&test(game))
  if(!earned.length)return
  readAwards()
  for(const [key] of earned)awards[key]??=Date.now()
  try{localStorage.setItem(awardsKey,JSON.stringify(awards))}catch{warnStorage()}
  if(notify)queueMicrotask(()=>toast('Logro desbloqueado · '+earned.map(([,name])=>name).join(' · ')))
}
function showAwards(){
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
    '<h3>Economía</h3>'+pairs([['Producción acumulada',a.produced],['Alquileres cobrados',a.rents],['Ventas cobradas',a.sold],['Gasto militar',a.onTroops],['Inversión inmobiliaria',a.onBuildings],['Construcciones',a.built],['Mejoras',a.upgraded],['Ventas',a.sales],['Base y territorios por min',r.base],['Trabajo por min',r.work],['Alquileres por min',r.rents],['Saldo',s.money]])+
    (s.mode===3?'<h3>Recorrido de Odisea</h3>'+s.past.map(archiveEntry).join('')+'<article><b>'+stage(s)+' · '+planet(s)+'</b> · '+s.worldMoves+' turnos</article>':''))
}
// Al desplegar un registro se dibuja el mapa que quedó al ganar esa etapa.
function archiveEntry(world,i){
  const type=world.outcome==='military'?'militar':'económica'
  return '<details class="record" ontoggle="archivedMap(this,'+i+')"><summary>'+(i+1)+' · '+planetNames[i]+' · '+held(world)+'/15 sectores</summary>'+
    '<p>Victoria '+type+' · '+world.moves+' turnos · '+fmt(rentTotal(world))+' de renta por minuto</p><div></div></details>'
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
