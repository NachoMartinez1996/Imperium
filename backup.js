// Copias locales. La importación no acepta HTML, preferencias externas ni campos ejecutables.
(()=>{
  const format='imperium-save',version=2,previousKey='imperium.restore.previous'
  const valid=(ok)=>{if(!ok)throw new Error('Copia inválida')}
  const number=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isFinite(n)&&n>=0&&n<=max
  const int=(n,max)=>Number.isSafeInteger(n)&&number(n,max)
  const plain=(str,size)=>typeof str==='string'&&str.length>0&&str.length<=size&&!/[<>&\u0000-\u001f]/.test(str)
  function object(o,required,extra=[]){
    valid(o&&typeof o==='object'&&!Array.isArray(o)&&required.every(k=>Object.hasOwn(o,k)))
    valid(Object.keys(o).every(k=>required.includes(k)||extra.includes(k)))
  }
  const extraCost=(price,level)=>(level>1?Math.round(price*.6):0)+(level>2?price:0)
  function checkInvestment(p,world,g,old){
    object(p,['kind','rent','level','invested'],old?[]:['priorLevel','legacyPower','paused','priority'])
    valid(int(p.kind,old?2:props.length-1)&&int(p.level,3)&&p.level>0&&typeof p.rent==='boolean'&&int(p.invested))
    if('legacyPower'in p)valid(int(p.legacyPower, (ImperiumPower.loads[p.kind]||0)*p.level)&&ImperiumPower.isEconomic(p.kind)&&g.power===1)
    if('paused'in p)valid(typeof p.paused==='boolean')
    if('priority'in p)valid(int(p.priority,2))
    const price=propertyCost(p.kind,old?levels[g.level]:rules(world))
    if(!old&&!('priorLevel'in p)){
      valid(p.invested===price+extraCost(price,p.level))
      return
    }
    if(!old)valid(g.prior&&stage(world)<=g.prior.stage&&int(p.priorLevel,p.level)&&p.priorLevel>=1)
    const historical=old?price:propertyCost(p.kind,levels[g.prior.level])
    const initial=old?p.level:p.priorLevel
    const improvements=extraCost(historical,initial)+extraCost(price,p.level)-extraCost(price,initial)
    valid([historical,props[p.kind][1]].includes(p.invested-improvements))
  }
  function checkTravel(world,g){
    if('dual'in world)valid(world.dual===true&&world.outcome==='military')
    const arrived=stage(world)>(g.prior?.stage||1)
    valid(arrived===('arrival'in world))
    if(!arrived)return
    const e=world.arrival
    object(e,['id','delta'])
    valid(g.mode===3&&int(e.id,flightCards.length-1)&&Number.isSafeInteger(e.delta)&&
      Math.sign(e.delta)===Math.sign(flightCards[e.id][3]))
  }
  function checkMap(world,g,old){
    const zones=world.zones
    valid(Array.isArray(zones)&&zones.length===15)
    for(let i=0;i<zones.length;i++){
      const z=zones[i]
      object(z,['x','y','owner','d','name','links','props'],old?[]:['plots'])
      if('plots'in z)valid(int(z.plots,ImperiumPower.MAX_PLOTS)&&z.plots>ImperiumPower.BASE_PLOTS)
      valid(plain(z.name,48)&&int(z.x,1080)&&int(z.y,486)&&int(z.owner,2)&&int(z.d))
      valid(Array.isArray(z.links)&&z.links.length>0&&z.links.length<=14&&new Set(z.links).size===z.links.length)
      valid(z.links.every(j=>int(j,14)&&j!==i&&Array.isArray(zones[j]?.links)&&zones[j].links.includes(i)))
      valid(Array.isArray(z.props)&&z.props.length<=(z.owner===1||g.power===1&&z.owner===2?ImperiumPower.plots(z):0))
      for(const p of z.props)checkInvestment(p,world,g,old)
    }
    const graph=new Set([0])
    for(const i of graph)for(const j of zones[i].links)graph.add(j)
    valid(graph.size===15&&new Set(zones.map(z=>z.x+','+z.y)).size===15)
    const num=held(world)
    if(world.outcome==='military')valid(num===15)
    else if(world.outcome==='economic')valid(num>=(old?8:1)&&num<15)
    else if(world.outcome==='defeat')valid(num===0)
    else valid(!world.outcome&&num>0&&num<15)
  }
  function checkGame(g,index,old){
    if(g===null)return
    object(g,['mode','level','moves','total','workers','money','peak','last','log','zones','past','worldMoves','stats'],
      ['focus','legacy','reserve','end','outcome','invasion',...old?[]:['journal','revision','prior','arrival','dual','shuttle','activity','course','autoTraining','graduated','entryIncome','power','starterPower','powerCarry','aiMoney','abandoned']])
    valid(g.mode===index&&int(g.level,3)&&int(g.moves)&&int(g.worldMoves)&&int(g.total)&&int(g.workers,g.total))
    valid(number(g.money)&&int(g.last,8640000000000000)&&int(g.peak)&&g.peak>=g.total)
    if('focus'in g)valid(int(g.focus,14))
    if('legacy'in g)valid(g.legacy===true)
    if('reserve'in g)valid(int(g.reserve))
    valid(Array.isArray(g.log)&&g.log.length<=5&&g.log.every(line=>plain(line,700)))
    const counters=Object.keys(emptyStats()).filter(k=>!old||k!=='onTravel')
    object(g.stats,counters)
    for(const k of counters)valid(['rents','produced'].includes(k)?number(g.stats[k]):int(g.stats[k]))
    valid(g.stats.won<=g.stats.attacks&&g.stats.repelled<=g.stats.defenses)
    valid(Array.isArray(g.past)&&g.past.length<limit(g))
    if(old){
      if(g.mode===3)valid(stage(g)<=10*(g.level+1))
    }else{
      valid(g.revision===2&&(g.mode!==3||g.level===levelAt(stage(g))))
      if('journal'in g)valid(Array.isArray(g.journal)&&g.journal.length<=250&&g.journal.every(e=>int(e.at,8640000000000000)&&plain(e.text,700)))
      if('entryIncome'in g)valid(g.mode===3&&int(g.entryIncome))
      if('abandoned'in g)valid(int(g.abandoned,8640000000000000)&&g.abandoned>0)
      if('power'in g)valid(g.power===1)
      if('starterPower'in g)valid(g.power===1&&g.starterPower===ImperiumPower.STARTER_POWER)
      if('powerCarry'in g)valid(g.power===1&&int(g.powerCarry,59999))
      if('aiMoney'in g)valid(g.power===1&&int(g.aiMoney))
      if('autoTraining'in g)valid(typeof g.autoTraining==='boolean')
      if('graduated'in g)valid(int(g.graduated,g.stats.recruits))
      if('course'in g){
        object(g.course,['size','until'])
        valid([100,200,300].includes(g.course.size)&&int(g.course.until,8640000000000000))
      }
      if('activity'in g){
        const a=g.activity
        object(a,['from','to','base','work','rents','earned','soldiersReady','attack'],['energy'])
        valid(int(a.from,a.to)&&int(a.to,g.last)&&int(a.base)&&int(a.work)&&int(a.rents))
        valid(int(a.soldiersReady)&&typeof a.attack==='boolean')
        if(a.energy){object(a.energy,['supply','requested','used','balance','soldiers','inactive']);valid(['supply','requested','used','soldiers','inactive'].every(k=>int(a.energy[k]))&&Number.isSafeInteger(a.energy.balance)&&a.energy.balance===a.energy.supply-a.energy.requested&&a.energy.used<=a.energy.supply)}
        valid(Array.isArray(a.earned)&&a.earned.length<=marks.length&&a.earned.every(key=>marks.some(([id])=>id===key)))
      }
      if('prior'in g){
        object(g.prior,['stage','level'])
        valid(int(g.prior.stage,stage(g))&&g.prior.stage>0&&int(g.prior.level,3))
        valid(g.mode===3?g.prior.stage<=10*(g.prior.level+1):g.prior.level===g.level)
      }
      if('shuttle'in g)valid(g.shuttle===true&&transit(g))
      const paid=odysseyRules.slice((g.prior?.stage||1)-1,g.past.length+(g.shuttle?1:0))
      valid(g.stats.onTravel===paid.reduce((sum,r)=>sum+r.shuttle,0))
      checkTravel(g,g)
    }
    let moves=g.worldMoves
    for(const [i,w] of g.past.entries()){
      object(w,['zones','outcome','moves'],old?[]:['number','arrival','dual','power','starterPower'])
      if(!old){valid(w.number===i+1&&(!('power'in w)||w.power===1));valid(w.starterPower===g.starterPower&&(!('starterPower'in w)||w.power===1));checkTravel(w,g)}
      valid(['economic','military'].includes(w.outcome)&&int(w.moves))
      checkMap(w,g,old)
      moves+=w.moves
    }
    valid(moves===g.moves)
    if('end'in g)valid(plain(g.end,120)&&['economic','military','defeat'].includes(g.outcome))
    else if('outcome'in g)valid(!old&&victory(g))
    checkMap(g,g,old)
    valid(ImperiumPower.extraPlots([g,...g.past])<=ImperiumPower.MAX_EXTRA_PLOTS)
    if('invasion'in g){
      const v=g.invasion
      object(v,['from','to','force'])
      valid(!g.end&&int(v.from,14)&&int(v.to,14)&&int(v.force)&&v.force>0&&g.zones[v.from].owner===2&&g.zones[v.to].owner===1&&g.zones[v.from].links.includes(v.to))
    }
  }
  function parse(text){
    valid(typeof text==='string'&&text.length<1500000)
    const file=JSON.parse(text)
    object(file,['format','version','created','campaigns','achievements'])
    valid(file.format===format&&[1,version].includes(file.version)&&int(file.created,8640000000000000))
    valid(Array.isArray(file.campaigns)&&file.campaigns.length===modes.length)
    file.campaigns.forEach((g,i)=>checkGame(g,i,file.version===1))
    if(file.version===1){
      file.campaigns.forEach((g,i)=>{if(g)checkGame(prepareGame(g),i,false)})
      file.version=version
    }
    object(file.achievements,[],marks.map(([id])=>id))
    for(const v of Object.values(file.achievements))valid(int(v,8640000000000000)&&v>0)
    return file
  }
  window.validateCampaign=(raw,i)=>{
    const game=JSON.parse(raw)
    valid(game!==null)
    checkGame(game,i,false)
    return game
  }
  function snapshot(){
    checkpoint()
    modes.forEach((_,i)=>refreshSlot(i))
    readAwards()
    return JSON.stringify({format,version,created:Date.now(),campaigns:slots,achievements:awards})
  }
  const status=$('#backupStatus'),info=$('#importStatus'),preview=$('#importDialog'),previous=$('#previous')
  function download(output){
    try{
      const data=snapshot()
      parse(data)
      const a=document.createElement('a')
      a.download='Imperium-'+new Date().toISOString().slice(0,10)+'.json'
      a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}))
      document.body.append(a);a.click();a.remove()
      setTimeout(()=>URL.revokeObjectURL(a.href),60000)
      output.textContent='Descarga solicitada. Comprobá que el archivo esté en Descargas.'
    }catch{output.textContent='No se pudo generar la copia. Tus partidas no cambiaron.'}
  }
  function present(text){
    const data=parse(text)
    checkpoint()
    modes.forEach((_,i)=>refreshSlot(i))
    const offered=versions.slice()
    const list=$('#importList')
    list.replaceChildren()
    info.textContent='Copia del '+new Date(data.created).toLocaleDateString('es-AR')+' · '+Object.keys(data.achievements).length+' logros.'
    data.campaigns.forEach((g,i)=>{
      if(!g)return
      const label=document.createElement('label'),input=document.createElement('input'),description=document.createElement('div')
      input.type='checkbox';input.value=i;input.checked=!slots[i]
      description.textContent=modes[i]+' · '+difficulty(g)+' · '+slotStatus(g)
      const detail=document.createElement('span')
      detail.textContent=(i===3?stageText(g)+' · ':'')+held(g)+'/15 sectores · '+(slots[i]?'Reemplaza tu campaña actual':'Espacio libre')
      description.append(detail);label.append(input,description);list.append(label)
    })
    if(!list.childElementCount)list.textContent='Esta copia solo contiene el registro de logros.'
    const confirm=$('#confirmImport')
    const selection=()=>Array.from(list.querySelectorAll('input:checked'),el=>Number(el.value))
    const changed=()=>{
      const picked=selection()
      confirm.disabled=!picked.length&&!Object.keys(data.achievements).length
      confirm.textContent=picked.some(i=>slots[i])?'Reemplazar selección':picked.length?'Restaurar selección':'Combinar logros'
    }
    list.onchange=changed;changed()
    confirm.onclick=()=>{
      const picked=selection()
      try{
        if(pendingWrites.size||modes.some((_,i)=>vault.getItem(slotKey(i))!==offered[i]))throw Error('conflict')
        // Crear el respaldo antes de tocar las campañas, incluso al volver a un estado anterior.
        const before=snapshot()
        parse(before)
        const merged={...awards}
        for(const [key,v] of Object.entries(data.achievements))merged[key]=Math.min(merged[key]||v,v)
        const changes=picked.map(i=>[slotKey(i),JSON.stringify(data.campaigns[i])])
        changes.push([awardsKey,JSON.stringify(merged)])
        const restore=changes.map(([key])=>[key,vault.getItem(key)])
        vault.setItem(previousKey,before)
        try{for(const [key,val] of changes)vault.setItem(key,val)}
        catch(e){
          for(const [key,old] of restore)if(old===null)vault.removeItem(key);else vault.setItem(key,old)
          throw e
        }
        playing=false;s=null
        awards=merged
        modes.forEach((_,i)=>refreshSlot(i))
        if(picked.length){mode=picked[0];rememberWorld()}
        for(const g of slots.filter(Boolean))unlock(g,false)
        preview.close();$('#prefs').close()
        home();toast('Restauración completada · '+picked.length+' campañas. Logros combinados.')
      }catch(e){
        info.textContent=e.message==='conflict'?'Las partidas cambiaron. Volvé a abrir la copia para revisar los cambios.':'No se pudo restaurar. Revisá el espacio de almacenamiento.'
      }
    }
    preview.showModal()
  }
  $('#settings').onclick=()=>{
    status.textContent=''
    try{previous.hidden=!vault.getItem(previousKey)}catch{previous.hidden=true}
    $('#prefs').showModal()
  }
  $('#download').onclick=()=>download(status)
  $('#downloadFirst').onclick=()=>download(info)
  $('#upload').onclick=()=>$('#file').click()
  $('#file').onchange=async e=>{
    const file=e.target.files[0]
    e.target.value=''
    if(!file)return
    try{valid(file.size<1500000);const raw=await file.text();if($('#prefs').open)present(raw)}
    catch{status.textContent='El archivo está incompleto o es incompatible. Tus partidas no cambiaron.'}
  }
  previous.onclick=()=>{try{present(vault.getItem(previousKey))}catch{status.textContent='No se pudo leer el respaldo anterior.'}}
})()
