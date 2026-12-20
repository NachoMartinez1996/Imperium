// Red eléctrica común a campañas y duelos. Capacidad instantánea, no monedas ni energía acumulables.
;(function () {
  // Generación, consumo por nivel, soldados/min por nivel. IDs históricos inmutables.
  const STARTER_POWER = 4
  // Capacidad del territorio. Guardados anteriores sin el campo conservan tres parcelas.
  const BASE_PLOTS=3, MAX_PLOTS=30, MAX_EXTRA_PLOTS=2400
  const plots=z=>z.plots??BASE_PLOTS
  const plotPrice=(z,base)=>base*(plots(z)-BASE_PLOTS+1)**2
  const extraPlots=worlds=>worlds.reduce((sum,w)=>sum+w.zones.reduce((n,z)=>n+plots(z)-BASE_PLOTS,0),0)
  const generators = {2:24, 15:16, 16:60, 18:8, 19:32}
  const loads = {0:2, 1:4, 3:1, 4:3, 5:5, 6:1, 7:4, 8:8, 9:2, 10:5, 11:10, 12:3, 13:8, 14:12, 17:6, 20:4, 21:4}
  const isGenerator = k => Object.hasOwn(generators,k)
  const isLease = k => !isGenerator(k) && ![12,13,14,17,20,21].includes(k)
  const isEconomic = k => isLease(k) || [12,13,14,20].includes(k)
  const output = b => (generators[b.kind]||0)*b.level
  const demand = b => Math.max(0,(loads[b.kind]||0)*b.level-(b.legacyPower||0))
  const troops = (b, stage=1) => 6*b.level*(1+Math.floor((stage-1)/5))
  const active = (b, auto=true) => !b.paused && (isGenerator(b.kind)||isEconomic(b.kind)&&!isLease(b.kind)||b.kind===21||(b.kind===17?auto:b.rent))
  function grid(buildings, income, auto=true, stage=1, starterPower=0) {
    let supply=starterPower, requested=0, used=0, money=0, soldiers=0, research=0
    const online=new Set(), offline=new Set()
    for(const b of buildings) if(isGenerator(b.kind)&&active(b,auto)){supply+=output(b);online.add(b)}
    // Menor prioridad numérica primero; luego orden estable del mapa y terreno.
    const consumers=buildings.filter(b=>!isGenerator(b.kind)&&active(b,auto)).sort((a,b)=>(a.priority??1)-(b.priority??1))
    for(const b of consumers){
      const d=demand(b);requested+=d
      if(used+d>supply){offline.add(b);continue}
      used+=d;online.add(b)
      if(isEconomic(b.kind))money+=income(b)
      if(b.kind===17)soldiers+=troops(b,stage)
      if(b.kind===21)research+=b.level
    }
    // Máximo 20 % de eficiencia económica; no realimenta la red ni multiplica la formación.
    money=Math.floor(money*(100+Math.min(20,research*5))/100)
    return {supply,requested,used,balance:supply-requested,money,soldiers,research,online,offline}
  }
  function summary(net){
    const {supply,requested,used,balance,money,soldiers,research,offline}=net
    return {supply,requested,used,balance,money,soldiers,research,inactive:offline.size}
  }
  function describe(b, income, stage=1, period=1){
    const t=isGenerator(b.kind)?'Genera '+output(b)+' ⚡':b.kind===17?'Forma '+troops(b,stage)*period+' soldados '+(period===1?'por min':'por ciclo')+' · Consume '+demand(b)+' ⚡':b.kind===21?'Investigación: +'+b.level*5+' % de ingresos (máx. 20 %) · Consume '+demand(b)+' ⚡':(isLease(b.kind)?'Alquiler':'Ingresos automáticos')+' +'+income(b)+' monedas · Consume '+demand(b)+' ⚡'
    return t
  }
  // Retrofit: una instalación ya alquilada puede sostener su carga original, pero no
  // alimentar otro edificio ni una ampliación. La conversión no acredita monedas.
  function retrofit(b){
    if(b.rent && isEconomic(b.kind))b.legacyPower=(loads[b.kind]||0)*b.level
    if(!isLease(b.kind))b.rent=false
  }
  // Producción continua con resto temporal entero. No pierde fracciones al guardar.
  function formation(rate,elapsed,carry=0,period=60000){
    const raw=rate*Math.max(0,elapsed)+carry
    const count=Math.floor(raw/period)
    return {count,carry:raw-count*period}
  }
  // IA: construye una red y academias con un presupuesto limitado, en sus propios terrenos.
  // El ingreso mínimo es independiente de la red, igual que para el jugador.
  function developAI(zones,money,rule,cost,income,stage=1,scale=1){
    const buildings=()=>zones.flatMap(z=>z.props)
    const net=()=>grid(buildings(),income,true,stage)
    const before=net()
    money+=Math.floor((rule.capital+zones.length*rule.sector+before.money)*scale)
    let made=null,improved=null
    const free=zones.find(z=>z.props.length<plots(z))
    if(free){
      const hasAcademy=buildings().some(b=>b.kind===17)
      const kind=before.supply<6||before.balance<0?18:!hasAcademy?17:before.balance>=2&&buildings().filter(b=>isEconomic(b.kind)).length<zones.length?0:before.balance>=6?17:18
      const price=cost(kind)
      if(money>=price){
        money-=price;made={kind,level:1,rent:isLease(kind),invested:price};free.props.push(made)
      }
    }
    if(!made){
      // Cuando faltan terrenos o conviene ampliar una central existente, mejorar.
      const candidates=buildings().filter(b=>b.level<3).sort((a,b)=>{
        const score=b=>before.balance<6&&isGenerator(b.kind)?0:b.kind===17&&before.balance>=6?1:isEconomic(b.kind)&&before.balance>=demand(b)?2:3
        return score(a)-score(b)||cost(a.kind)-cost(b.kind)
      })
      const b=candidates[0]
      if(b){
        const price=Math.round(cost(b.kind)*(b.level===1?.6:1))
        if(money>=price){money-=price;b.level++;b.invested+=price;improved=b}
      }
    }
    return {money,improved,formed:Math.floor(before.soldiers*scale*5),made,net:net()}
  }
  const api={STARTER_POWER,BASE_PLOTS,MAX_PLOTS,MAX_EXTRA_PLOTS,plots,plotPrice,extraPlots,generators,loads,isGenerator,isLease,isEconomic,output,demand,troops,active,grid,summary,describe,retrofit,formation,developAI}
  if(typeof module==='object')module.exports=api
  else window.ImperiumPower=api
})()
