// Generado con python tools/balance.py. No editar a mano.
const modes=['Tierra','Países ficticios','Mundo aleatorio']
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
const names='Argentina|Brasil|Andes|México|Canadá|Europa|Magreb|África austral|Oriente|Siberia|India|China|Japón|Oceanía|Indonesia'.split('|')
const points=[[364,361],[419,297],[311,277],[261,189],[228,76],[570,100],[544,191],[611,326],[682,177],[817,69],[774,211],[859,146],[961,149],[940,335],[883,266]]

const districts=['Puerto','Paso','Torre','Colonia','Estación','Valle','Fuerte','Villa','Delta','Refugio','Bahía','Cabo','Puesto','Mirador','Base']
const roots='Aro Bel Den Faro Galo Hara Iri Jurel Kala Loto Mora Nilo Orbe Pardo Quilla Riel Sur Tilo Ura Vido Yara Zafiro Olmo Sauce Remo Arce Zonda Roca Sal Tajo Laurel Río Marea Prado Nido Coral Cobre'.split(' ')
const settlementName=(n,i)=>districts[i]+' '+roots[n-4]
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
module.exports={makeWorld,targets,rules,planet,props,propertyCost,rentIncome,upgradePrice,levelAt}
