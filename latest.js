// Protocolo de novedades acumuladas y preparación sin conexión de PWA-Standards.
(()=>{
  const current=document.querySelector('meta[name="pwa-version"]').content
  const feed=$('#updateStatus'),hint=$('#applyStatus'),panel=$('#updateBanner')
  const readiness=$('#readiness'),readyStatus=$('#readyStatus')
  const later=$('#updateLater'),now=$('#updateNow'),reopen=$('#updateReopen'),details=$('#releaseDetails')
  const valid=v=>typeof v==='string'&&/^\d+(\.\d+)*$/.test(v)
  const newer=(a,b)=>{
    const x=a.split('.').map(Number),y=b.split('.').map(Number)
    for(let i=0;i<Math.max(x.length,y.length);i++){
      const d=(x[i]||0)-(y[i]||0)
      if(d)return d>0
    }
    return false
  }
  function ask(worker,type,extra={},ms=6500){
    return new Promise((resolve,reject)=>{
      if(!worker){reject(Error('Versión sin preparar.'));return}
      const pair=new MessageChannel()
      const timer=setTimeout(()=>{pair.port1.close();reject(Error('Sin respuesta.'))},ms)
      pair.port1.onmessage=e=>{clearTimeout(timer);pair.port1.close();resolve(e.data)}
      worker.postMessage({type,...extra},[pair.port2])
    })
  }
  const notes=async w=>{
    const meta=await ask(w,'PWA_GET_RELEASE_NOTES')
    if(meta?.type!=='PWA_RELEASE_NOTES'||!valid(meta.version)||typeof meta.notes!=='string'||!meta.notes.trim())throw Error('Sin novedades verificables.')
    return meta
  }
  function renderNotes(node,meta,all){
    node.replaceChildren()
    const history=new Map((Array.isArray(meta.history)?meta.history:[]).filter(x=>Array.isArray(x)&&valid(x[0])&&typeof x[1]==='string'&&x[1].trim()))
    history.set(meta.version,meta.notes)
    if(!all&&!history.has(current)){
      const p=document.createElement('p')
      p.textContent='El historial anterior al primer registro puede estar incompleto.'
      node.append(p)
    }
    for(const [version,text] of [...history].reverse()){
      if(newer(version,meta.version)||(!all&&!newer(version,current)))continue
      const entry=document.createElement('article'),title=document.createElement('b'),p=document.createElement('p')
      title.textContent='v'+version;p.textContent=text
      entry.append(title,p);node.append(entry)
    }
  }
  async function history(){
    const node=$('#historyList')
    node.textContent='Consultando novedades…'
    $('#history').showModal()
    try{
      const data=await notes(navigator.serviceWorker.controller)
      if(data.version!==current)throw Error()
      renderNotes(node,data,true)
    }catch{node.textContent='No se pudo consultar el historial local de esta versión. Abrí el juego con conexión y volvé a intentar.'}
  }
  $('#changes').onclick=$('#aboutVersion').onclick=history
  let seq=0
  function state(title,message,fail=true){
    readiness.querySelector('summary').textContent=title
    readiness.classList.toggle('fail',fail)
    readyStatus.textContent=message
  }
  async function ready(repair=false){
    const id=++seq,worker=navigator.serviceWorker?.controller
    if(!worker){state('Preparación sin conexión pendiente','Mantené la conexión para descargar los recursos y volvé a comprobar.');return}
    state('Comprobando archivos…','La primera descarga necesita internet.')
    try{
      const data=await ask(worker,'PWA_OFFLINE_CHECK',{repair:repair&&navigator.onLine},repair?30000:6500)
      if(id!==seq)return
      if(data.version!==current){state('Actualización pendiente','La página y los archivos activos son de distintas versiones. Volvé a abrir el juego.');return}
      if(data.error||!Array.isArray(data.missing))throw Error()
      if(data.missing.length)state('Modo sin conexión incompleto','Faltan '+data.missing.join(', ')+'. Conectate a internet y tocá "Volver a comprobar" para recuperarlos.')
      else state('Listo para jugar sin conexión','Comprobamos todos los archivos de la versión '+current+', incluida la música.',false)
    }catch{if(id===seq)state('Sin confirmar el modo sin conexión','Comprobá tu conexión y volvé a intentarlo.')}
  }
  $('#recheck').onclick=()=>ready(true)
  let reg,candidate=null,postponed=null,busy=false,checking=null,reloading=false,presented=null
  function show(){
    panel.hidden=!candidate||candidate===postponed
    reopen.hidden=!candidate||candidate!==postponed
    now.disabled=busy||!candidate||candidate!==presented||!navigator.onLine
    later.disabled=busy
  }
  async function refresh(){
    const worker=reg?.waiting
    if(candidate===worker&&presented===worker){show();return}
    candidate=worker;presented=null;details.open=false;hint.textContent='';show()
    if(!worker)return
    $('#updateTitle').textContent='Nueva versión en preparación'
    $('#releaseNote').textContent='Consultando novedades…'
    try{
      const data=await notes(worker)
      if(candidate!==worker)return
      if(!newer(data.version,current))throw Error()
      presented=worker
      $('#updateTitle').textContent='Instalada v'+current+' → Disponible v'+data.version
      renderNotes($('#releaseNote'),data,false)
      if(!navigator.onLine)hint.textContent='Volvé a conectarte para comprobar e instalar la actualización.'
      show()
    }catch{
      if(candidate===worker)hint.textContent='No pudimos identificar la actualización. Volvé a buscarla.'
    }
  }
  function installed(worker){
    return new Promise((resolve,reject)=>{
      const finish=err=>{
        clearTimeout(timer)
        worker.removeEventListener('statechange',watch)
        if(err)reject(Error('Descarga incompleta.'));else resolve()
      }
      const watch=()=>{
        if(worker.state==='redundant')finish(true)
        else if(['installed','activated'].includes(worker.state))finish(false)
      }
      const timer=setTimeout(()=>finish(true),45000)
      worker.addEventListener('statechange',watch);watch()
    })
  }
  async function verify(){
    if(!navigator.onLine||!reg)throw Error()
    for(let i=0;i<2;i++){
      let seen=reg.installing
      const observe=()=>{seen=reg.installing||seen}
      reg.addEventListener('updatefound',observe)
      try{
        await reg.update()
        const installing=reg.installing||seen
        if(installing)await installed(installing)
        const w=reg.waiting||reg.active
        const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),12000)
        let info
        try{
          const url=new URL('pwa-release.json',reg.scope)
          url.searchParams.set('check',Date.now()+'-'+Math.random().toString(36).slice(2))
          const response=await fetch(url,{cache:'no-store',signal:ac.signal})
          if(!response.ok)throw Error()
          info=await response.json()
        }finally{clearTimeout(timer)}
        const data=await notes(w)
        if(info.version!==data.version||info.notes!==data.notes||reg.installing||w!==(reg.waiting||reg.active))continue
        if(!reg.waiting&&data.version!==current)throw Error()
        if(reg.waiting){
          const files=await ask(w,'PWA_OFFLINE_CHECK')
          if(files.version!==data.version||!Array.isArray(files.missing)||files.missing.length)throw Error()
        }
        if(!reg.installing&&w===(reg.waiting||reg.active))return reg.waiting
      }finally{reg.removeEventListener('updatefound',observe)}
    }
    throw Error()
  }
  const failure='No se pudo verificar la última publicación. Conservás la versión instalada. Volvé a intentar.'
  async function check(manual=false){
    if(!reg||busy)return
    if(manual){postponed=null;feed.textContent='Buscando actualización…';$('#checkUpdate').disabled=true}
    try{
      await refresh()
      if(!navigator.onLine){feed.textContent='Sin conexión para buscar actualizaciones.';return}
      checking??=verify().finally(()=>{checking=null})
      const worker=await checking
      await refresh()
      if(!busy)hint.textContent=''
      feed.textContent=worker?'Hay una versión disponible.':manual?'Tenés la última versión verificada.':''
      if(manual&&worker)panel.scrollIntoView({block:'center'})
    }catch{feed.textContent=failure;if(candidate&&!busy)hint.textContent=failure}
    finally{$('#checkUpdate').disabled=false}
  }
  now.onclick=async()=>{
    const w=presented
    if(!w||busy||w!==candidate)return
    busy=true;show()
    hint.textContent='Verificando la última versión y guardando las campañas…'
    let sent=false
    try{
      if(checking)await checking
      const latest=await verify()
      await refresh()
      if(latest!==w||reg.waiting!==w||reg.installing){hint.textContent='Cambió la versión. Revisá las novedades antes de actualizar.';return}
      checkpoint()
      if(pendingWrites.size||storageWarning){hint.textContent='El guardado está pendiente. Descargá una copia desde Ajustes antes de actualizar.';return}
      if(document.querySelector('dialog[open]')){hint.textContent='Cerrá el diálogo antes de actualizar.';return}
      const reply=await ask(w,'SKIP_WAITING',{},15000)
      if(!reply?.accepted)throw Error()
      sent=true
      setTimeout(()=>{if(!reloading){busy=false;show();hint.textContent='No se confirmó el cambio. Intentá de nuevo.'}},10000)
    }catch{hint.textContent=failure}
    finally{if(!sent){busy=false;show()}}
  }
  later.onclick=()=>{postponed=candidate;show();reopen.focus()}
  reopen.onclick=()=>{postponed=null;show();details.querySelector('summary').focus()}
  $('#checkUpdate').onclick=()=>check(true)
  if(!('serviceWorker'in navigator)||location.protocol==='file:'){
    state('Preparación no disponible','Abrí el enlace de Imperium con HTTPS o en localhost.')
    $('#checkUpdate').disabled=true;return
  }
  let controlled=Boolean(navigator.serviceWorker.controller)
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if(controlled&&!reloading){
      checkpoint()
      if(!pendingWrites.size){reloading=true;location.reload();return}
      feed.textContent='Hay datos pendientes. Guardá una copia antes de recargar.'
    }
    controlled=true;ready()
  })
  function watch(w){
    if(!w)return
    w.addEventListener('statechange',()=>{if(w.state==='installed'||w.state==='redundant')refresh()})
  }
  function onFocus(){ready();check()}
  window.addEventListener('focus',onFocus)
  window.addEventListener('online',()=>{ready(true);check()})
  window.addEventListener('offline',()=>{show();ready();feed.textContent='Sin conexión para buscar actualizaciones.'})
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)onFocus()})
  async function register(){
    try{
      reg=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
      reg.addEventListener('updatefound',()=>watch(reg.installing))
      watch(reg.installing)
      await refresh()
      await navigator.serviceWorker.ready
      ready()
      check()
      // La interfaz anterior no podía mostrar notas antes de activar la actualización.
      try{
        const seen='imperium.release.seen'
        const old=localStorage.getItem(seen)
        if(!old&&slots.some(Boolean)&&navigator.serviceWorker.controller){
          const data=await notes(navigator.serviceWorker.controller)
          if(data.version===current&&!playing&&!document.querySelector('dialog[open]')){
            const block=document.createElement('details'),title=document.createElement('summary'),p=document.createElement('p')
            block.id='welcome';block.open=true;title.textContent='Imperium se actualizó a v'+data.version
            p.textContent=data.notes;block.append(title,p)
            $('#quick').after(block)
          }
        }
        localStorage.setItem(seen,current)
      }catch{}
    }catch{state('No se pudo preparar el juego','Volvé a abrirlo con conexión.');feed.textContent=failure}
  }
  $('#checkUpdate').addEventListener('click',()=>{if(!reg&&navigator.onLine)register()})
  ready();register()
})()
