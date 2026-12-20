// Componentes de presentación compartidos. No ejecutan órdenes ni alteran guardados.
function campaignMap({zones,selected,earth,zoom,color,marker,selectAttr,zoomAttr,title,detail,difficulty,legend,mp=false}){
  const id=mp?'mpEarth':'earth'
  const labels=legend.map(([symbol,name,c])=>'<small class="mapKey"><b style="color:'+c+'">'+symbol+'</b> '+name+'</small>').join('')
  return '<div class="row mapHeader"><div><small>'+title+'</small><small>'+detail+'</small></div><b class="lock" aria-label="Dificultad actual">'+difficulty+'</b><button '+zoomAttr+' aria-pressed="'+zoom+'">'+(zoom?'Reducir':'Ampliar')+'</button></div>'+
    '<div class="map campaignMap" data-selected="'+selected+'" data-zoom="'+zoom+'"><svg '+(mp?'class="mpMap" ':'')+'viewBox="0 0 1080 486" aria-label="Mapa de territorios" style="'+(zoom?'min-width:940px':'')+'"><defs><clipPath id="'+id+'"><path d="'+(earth?land:'')+'"/></clipPath></defs><g '+(earth?'clip-path="url(#'+id+')"':'')+'>'+
    zones.map((z,i)=>'<polygon '+selectAttr(i)+' points="'+cell(z,zones)+'" fill="'+color(z)+'" fill-opacity="'+(i===selected?.78:.38)+'" stroke="#142342" stroke-width="3"/>').join('')+'</g>'+
    zones.map((a,i)=>a.links.filter(j=>j>i).map(j=>'<path pointer-events="none" d="M'+a.x+' '+a.y+'L'+zones[j].x+' '+zones[j].y+'" stroke="#d4e6ff99" stroke-width="3" stroke-dasharray="7 6"/>').join('')).join('')+
    zones.map((z,i)=>{const label=String(marker(z,i));return '<g '+selectAttr(i)+' transform="translate('+z.x+' '+z.y+')"><circle r="39" fill="transparent"/><circle r="30" fill="#071326" stroke="'+(i===selected?'white':color(z))+'" stroke-width="'+(i===selected?7:4)+'"/><text text-anchor="middle" y="9" font-size="'+Math.min(26,Math.floor(81/Math.max(1,label.length)))+'" font-weight="bold" fill="'+(mp?'#f1f6ff':color(z))+'">'+label+'</text></g>'}).join('')+'</svg></div><div class="mapLegend">'+labels+'</div>'
}
function campaignMapScroll(map,old,zone){
  if(!map||!zone)return
  map.scrollLeft=old
  const x=zone.x*map.firstElementChild.getBoundingClientRect().width/1080
  if(x<old+20||x>old+map.clientWidth-20)map.scrollLeft=x-map.clientWidth/2
}
function campaignResources({money,army,workers,income,incomeLabel,territories,mp=false}){
  const items=[['money','Monedas',fmt(money)],['army','En armas',fmt(army)],['workers','Trabajando',fmt(workers)],['income',incomeLabel,income],['territories','Dominio',territories+'/15']]
  return '<div class="stats campaignStats'+(mp?' mpStats':'')+'" aria-label="Tus recursos">'+items.map(([key,label,value])=>'<div><small>'+label+'</small><b data-resource="'+key+'">'+value+'</b></div>').join('')+'</div>'
}
function campaignNav(items,secondary=false){
  return '<'+(secondary?'div class="missionBar campaignActions"':'nav class="campaignNav" aria-label="Paneles de campaña"')+'>'+items.map(({label,icon,attr,active})=>'<button type="button" '+attr+(active?' class="on" aria-current="page"':'')+'>'+(icon?'<span aria-hidden="true">'+icon+'</span> ':'')+label+'</button>').join('')+'</'+(secondary?'div':'nav')+'>'
}
function campaignPropertyCard({b,description,status,controls,next,extra='',locked=false }){
  return '<article class="owned"><div class="row"><h3>'+icon(b.kind)+props[b.kind][0]+' · Nivel '+b.level+'</h3>'+(status?'<b>'+status+'</b>':'')+'</div><p>'+description(b)+'</p>'+
    (b.legacyPower?'<small>Autonomía de transición: '+b.legacyPower+' ⚡ solo para esta propiedad.</small>':'')+
    (controls?'<div class="propertyButtons">'+controls+'</div>':'')+extra+(locked?'':b.level<3?next:'<p>Nivel máximo alcanzado</p>')+'</article>'
}
function campaignRecruitment({unit,input,labelFor,presets,action,helpId}){
  return '<h3>Reclutamiento</h3><p>'+fmt(unit)+' monedas por soldado</p><div class="recruitRow"><label for="'+labelFor+'">Soldados</label>'+input+presets+'</div>'+action+'<p id="'+helpId+'" aria-live="polite"></p>'
}
function campaignResult({won,title,body,header='',summary=''}){
  return '<section role="status" class="result '+(won?'win':'loss')+'">'+header+(won?'<div class="victoryStar" aria-hidden="true">✦</div>':'')+'<h1>'+title+'</h1>'+summary+body+'</section>'
}
function campaignDefense(body){
  return '<section class="threat" aria-label="Defensa pendiente">'+body+'</section>'
}
function campaignTraining({text,extra='',controls=''}){
  return '<h3>🎖️ Academia militar</h3><p>'+text+'</p>'+extra+controls
}
// Gestión local de edificios. Los presupuestos no modifican el guardado.
let category='Todas'
// El mismo catálogo visual para campañas individuales y multijugador.
// Cada modalidad aporta sus propios precios, producción y manejadores de órdenes.
function propertyCatalog({r,chosen,description,button,selector,limit=props.length}){
  const available=props.slice(0,limit)
  const choices=['Todas',...new Set(available.map(p=>p[4]))]
  const order=available.map((_,i)=>i).filter(i=>chosen==='Todas'||props[i][4]===chosen)
    .sort((a,b)=>props[a][1]-props[b][1])
  return '<label class="row">Categoría<select '+selector+'>'+
    choices.map(c=>'<option '+(c===chosen?'selected':'')+'>'+c+'</option>').join('')+'</select></label>'+
    '<div class="catalog">'+order.map(i=>{
      const [name,,,,group]=props[i],price=propertyCost(i,r)
      const schedule=[1,2,3].map(level=>'N'+level+' · '+description({kind:i,level})).join('<br>')
      return '<article><small>'+group+'</small><h3>'+icon(i)+name+'</h3><p>'+schedule+'</p>'+
        button(i,price)+'</article>'
    }).join('')+'</div>'
}
function catalog(){
  return propertyCatalog({r:rules(estateWorld()),chosen:category,description:b=>propertyDescription(b),
    selector:'id="category" onchange="category=this.value;draw()"',
    button:(i,price)=>'<button class="wide" onclick="confirmProperty('+i+')">Construir · '+fmt(price)+' monedas</button>'})
}
function plotExpansionPanel(z,r,money,canAct,withinLimit,button){
  const P=ImperiumPower,capacity=P.plots(z)
  if(capacity>=P.MAX_PLOTS||!withinLimit)return '<p>Alcanzaste el límite técnico de terrenos de '+(capacity>=P.MAX_PLOTS?'este sector.':'esta campaña.')+'</p>'
  const price=P.plotPrice(z,propertyCost(1,r))
  return '<article class="plotExpansion"><h3>Ampliar territorio</h3><p>'+fmt(capacity-z.props.length)+' terrenos libres · '+fmt(capacity+1)+' terrenos tras la ampliación. El terreno no incluye un edificio.</p>'+button('Comprar terreno · '+fmt(price)+' monedas',!canAct||money<price)+'</article>'
}
function planUpgrades(worlds,budget,only){
  const items=[]
  for(const w of worlds)for(const z of w.zones)if(z.owner===1){
    z.props.forEach((p,index)=>{
      if(p.level<3&&(!only||only===p))items.push({w,z,p,index,start:p.level,end:p.level,cost:0})
    })
  }
  // Primero las propiedades alquiladas. En cada ronda, un nivel por inmueble.
  let spent=0,steps=0,gain=0,full=0
  for(const rented of [true,false])for(let round=0;round<2;round++){
    const offers=[]
    for(const item of items){
      const {w,p,start}=item,level=start+round
      if(p.rent!==rented||level>=3)continue
      const r=rules(w),kind=p.kind
      const cost=upgradePrice({level,kind},r)
      full+=cost
      const extra=ImperiumPower.isEconomic(kind)?rentIncome({kind,level:level+1},r)-rentIncome({kind,level},r):0
      offers.push({item,cost,extra,level})
    }
    offers.sort((a,b)=>a.cost-b.cost||b.extra-a.extra)
    for(const {item,cost,extra,level} of offers){
      if(item.end!==level||spent+cost>budget)continue
      item.end++;item.cost+=cost;spent+=cost;steps++
      if(rented)gain+=extra
    }
  }
  return {spent,steps,gain,full,changes:items.filter(x=>x.cost),remaining:items.filter(x=>x.end<3).length}
}
function preview(scope){
  if(!playing||s.end||dialog.open)return
  settle()
  const game=s,world=estateWorld(),single=Number.isInteger(scope)
  const worlds=scope==='all'?[s,...s.past]:[world]
  const target=single?estateZone().props[scope]:null
  if(single&&!target)return
  const plan=planUpgrades(worlds,Math.floor(s.money),target)
  const {spent,steps,changes,full,gain,remaining}=plan
  const netBefore=worlds.map(w=>powerGrid(w)),netAfter=worlds.map(w=>ImperiumPower.grid(holdings(w).map(b=>{const c=changes.find(x=>x.p===b);return c?{...b,level:c.end}:b}),b=>rentIncome(b,rules(w)),s.autoTraining!==false,stage(w),w.starterPower||0))
  const delta=k=>netAfter.reduce((n,x,i)=>n+x[k]-netBefore[i][k],0)
  const title=single?props[target.kind][0]:scope==='all'?'Toda la campaña':planet(world)
  modal('<small>Presupuesto de mejoras</small><h2>'+title+'</h2>'+
    (!full?'<p>Ya alcanzaste el máximo en todos los edificios de esta selección.</p>':
    pairs([['Saldo disponible',s.money],['Costo para completar todo',full],['Niveles a subir',steps],['Total a pagar',spent],['Saldo restante',s.money-spent],['Cambio de ingresos por minuto',delta('money')],['Cambio de balance energético',delta('balance')],['Cambio de soldados por minuto',delta('soldiers')]])+
    (single?'':'<p>Primero los alquileres activos. Se mejora un nivel por ronda, empezando por el más barato.</p>')+
    (remaining?'<p>Quedan '+remaining+' inmuebles sin completar. Para llegar al máximo faltan '+fmt(full-Math.floor(s.money))+' monedas.</p>':'')+
    (steps?'<div class="quote">'+changes.map(({w,z,p,index,start,end,cost})=>
      '<article><small>'+planet(w)+' · '+z.name+' · Terreno '+(index+1)+'</small><div>'+icon(p.kind)+props[p.kind][0]+' · Nivel '+start+' → '+end+' · <b>'+fmt(cost)+'</b></div></article>').join('')+'</div>'+
      '<button id="applyPlan" class="primary">Confirmar · '+fmt(spent)+' monedas</button>':'<p>El saldo no alcanza para una mejora.</p>')))
  if(!steps)return
  $('#applyPlan').onclick=()=>{
    if(!dialog.open||s!==game||s.end||!playing)return
    if(refreshSlot(mode))return changedElsewhere(mode)
    if(changes.some(({z,p,index,start})=>z.owner!==1||z.props[index]!==p||p.level!==start)||!spend(spent))return
    dialog.close()
    for(const {p,end,cost} of changes){p.level=end;p.invested+=cost}
    s.stats.upgraded+=steps;s.stats.onBuildings+=spent
    const text='Mejoras realizadas en '+changes.length+' inmuebles por '+fmt(spent)+' monedas.'
    log(text);sync();announce('buy',text)
  }
}

// Un curso ya pagado se conserva al vender la academia o viajar.
const academyLevel=()=>allHoldings(s).reduce((best,p)=>p.kind===academy&&p.rent?Math.max(best,p.level):best,0)
function trainingInfo(){
  const power=powerTotals()
  return campaignTraining({text:s.autoTraining===false?'Formación automática desactivada.':power.soldiers?'Formación automática: '+fmt(power.soldiers)+' soldados por minuto, sin costo por curso.':'Construí una academia y alimentala con energía para formar soldados.',extra:s.course?'<p>Curso pagado antes de la actualización: '+soldiers(s.course.size)+' se incorporarán automáticamente al finalizar.</p>':''})

}
function train(){/* No se cobran nuevos cursos. */}
function collectTroops(){settle();sync()}
function duration(ms){
  const seconds=Math.ceil(ms/1000)
  return [[86400,'d'],[3600,'h'],[60,'min'],[1,'s']].map(([unit,name],i,a)=>{
    const n=Math.floor(seconds/unit)%(i?a[i-1][0]/unit:Infinity)
    return n?n+' '+name:''
  }).filter(Boolean).join(' ')
}
function returnToGame(){
  if(!s||!produces(s))return
  if(refreshSlot(mode)){changedElsewhere(mode);return}
  const now=Math.max(Date.now(),s.last),from=s.last,elapsed=now-from
  const before=new Set(Object.keys(awards))
  const r=revenue(),previous=s.graduated||0
  settle(now)
  unlock(s,false)
  const earned=marks.filter(([id])=>awards[id]&&!before.has(id)).map(([id])=>id)
  const soldiersReady=(s.graduated||0)-previous
  if(elapsed>=1000||soldiersReady||earned.length){
    s.activity={from,to:now,base:r.base,work:r.work,rents:r.rents,earned,soldiersReady,attack:!!s.invasion,energy:powerTotals()}
  }
  save()
}
function activityView(){
  const a=s.activity
  if(!a)return ''
  const ms=a.to-a.from,amount=x=>x*ms/60000
  const names=marks.filter(([id])=>a.earned.includes(id)).map(([,name])=>name)
  const coin=x=>amount(x).toLocaleString('es-AR',{maximumFractionDigits:2})
  return '<details class="activity" id="activity"><summary>🕒 Última ausencia · '+duration(ms)+' · +'+coin(a.base+a.work+a.rents)+' monedas</summary>'+
    '<p>'+modes[s.mode]+' · '+new Date(a.to).toLocaleString('es-AR',{hour12:false})+'</p><dl>'+
    [['Instalaciones productivas',a.rents],['Base y territorios',a.base],['Trabajadores',a.work]].map(([title,x])=>'<div><dt>'+title+'</dt><dd>+'+coin(x)+'</dd></div>').join('')+'</dl>'+
    (a.soldiersReady?'<p>'+soldiers(a.soldiersReady)+' egresaron de la academia.</p>':'')+(a.energy?'<p>Red al volver: '+a.energy.supply+' ⚡ generadas, '+a.energy.requested+' requeridas; '+a.energy.inactive+' instalaciones sin energía.</p>':'')+
    (names.length?'<p>Logros desbloqueados · '+names.join(' · ')+'</p>':'')+
    (a.attack?'<p>Había una defensa pendiente. La IA esperó tu turno.</p>':'')+
    '<p>Ingresos ya acreditados.</p></details>'
}
function revealActivity(){
  const panel=$('#activity')
  if(!panel)return
  const a=s.activity
  panel.open=Date.now()-a.to<1000&&(a.to-a.from>=30000||a.earned.length>0||a.soldiersReady>0)
  if(panel.open&&radio.reports()&&!document.querySelector('dialog[open]'))radio.read?.(panel)
}

// Los intervalos se calculan en bloque para no recorrer años de cursos al volver.
// Un curso necesita tanto el fin del anterior como el saldo para adelantar su precio.
function automaticCourses(from,now,rate){
  if(!s.autoTraining||s.end)return
  let first=from,graduates=0
  if(s.course){
    if(s.course.until>now)return
    first=Math.max(first,s.course.until)
    graduates=s.course.size
    delete s.course
  }
  const size=100*academyLevel(),cost=80*academyLevel()*rules().unit,period=300000
  if(size&&s.money>=cost){
    const startFunds=s.money-rate*(now-first)/60000
    const affordable=k=>first+Math.ceil(Math.max(0,k*cost-startFunds)*60000/rate)
    const start=k=>Math.max(affordable(1)+(k-1)*period,affordable(k))
    let lo=0,hi=1+Math.floor((now-first)/period)
    while(lo<hi){
      const mid=Math.ceil((lo+hi)/2)
      if(start(mid)<=now&&mid*cost<=s.money)lo=mid
      else hi=mid-1
    }
    if(lo){
      s.money-=cost*lo;s.stats.onTroops+=cost*lo
      const until=start(lo)+period
      if(until>now)s.course={size,until}
      graduates+=(lo-(until>now?1:0))*size
    }
  }
  if(graduates){
    s.total+=graduates;s.stats.recruits+=graduates;s.graduated=(s.graduated||0)+graduates
    mobilize()
  }
}
function toggleTraining(){
  if(!playing||s.end)return
  settle()
  s.autoTraining=!s.autoTraining

  sync()
}
