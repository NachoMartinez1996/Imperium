const VERSION = "3.4.5"
const RELEASE_NOTES = {"type":"PWA_RELEASE_NOTES","version":"3.4.5","notes":"Notificaciones push de turnos, defensas pendientes y resultados de batalla en partidas privadas cuando el servicio externo está conectado. Se conservan las notificaciones de partidas con árbitro.","history":[["3.4.5","Avisos push de turnos, defensas pendientes y resultados de batalla en partidas privadas cuando el servicio externo está conectado."],["3.4.4","Retirada voluntaria de ofensivas pendientes, incluso fuera de turno: recuperás los soldados sin combate, pero la acción militar cuenta como utilizada. Confirmación obligatoria y sincronización segura.","history":[["1.0.0","Primera campaña individual de Imperium con mapas, conquistas y alquileres."],["1.0.1","Producción más rápida y precios expresados en monedas."],["1.1.0","Diálogos de rendición, voces a elección y efectos de sonido."],["1.2.0","Cuatro dificultades, defensas, refuerzos y venta de propiedades."],["1.3.0","Guardados independientes, informe final y música de fondo."],["1.4.0","Odisea suma de 10 a 40 mundos con progreso acumulado. La dificultad queda fija y determina los precios. Podés movilizar cantidades personalizadas, mejorar edificios y ganar por conquista o economía. Hay 13 logros, estadísticas, copias de seguridad, temas, QR, opciones para compartir y novedades antes de actualizar."],["1.5.0","Odisea tiene 40 mundos en cuatro tramos de diez. La dificultad sube sola. Tras ganar podés seguir jugando o comprar un transbordador. Cada viaje trae una carta con consecuencias. Descubrí las historias de Faro y las colonias en la bitácora. El botón Leer usa la voz elegida. Cambian los precios, las rentas y las guarniciones. La IA toma la iniciativa. Se conserva el progreso de las campañas anteriores."],["1.6.0","18 propiedades en seis categorías, cursos militares y 21 logros. Revisá el presupuesto antes de mejorar un inmueble, un mundo o toda la campaña. Odisea tiene objetivos económicos progresivos. Al volver, cada campaña muestra sus ingresos, cursos terminados y logros."],["2.0.0","Duelo de imperios con Google, partidas privadas, dos Odiseas, diplomacia, propiedades e informes. Requiere un árbitro conectado. Las campañas locales se conservan y las academias admiten formación automática."],["2.1.0","Cuenta de Google sin autorización manual, campañas y propiedades sincronizadas, copias de conflictos y logros compartidos. Los turnos asincrónicos son la opción recomendada."],["2.2.0","Duelos privados sin computadora ni servidor encendido: Firebase sincroniza las partidas y el tiempo se recupera al entrar. Las tres modalidades, el árbitro opcional y tus campañas y logros se conservan."],["2.2.1","El invitado personaliza nombre, emblema y color al abrir el enlace. Las partidas nuevas usan Firebase sin mostrar el árbitro externo; las antiguas siguen siendo compatibles."],["3.0.0","Economía energética: centrales, bancos, investigación, academias automáticas, prioridades, mejoras e informes. Niebla de guerra configurable en nuevas partidas; migración de campañas y actualización multijugador por acuerdo."],["3.0.1","Las previsiones de combate individual se actualizan si una academia forma soldados durante la negociación."],["3.0.2","Las campañas nuevas comienzan con 4 unidades de capacidad energética básica por imperio y mundo. Las partidas existentes conservan sus condiciones."],["3.0.3","Recursos visibles al desplazarse en multijugador, ejército con totales y reservas, movilización y reclutamiento separados como en individual."],["3.0.4","Catálogo de propiedades compartido entre campañas individuales y multijugador, con categorías, tarjetas, niveles, costos y gestión visual coherente."],["3.1.0","Ampliá cada territorio comprando terrenos a precios progresivos. Compatible con campañas anteriores, Odisea y multijugador."],["3.1.1","Confirmación obligatoria antes de vender propiedades en todas las modalidades, con precio, consecuencias y cancelación segura."],["3.2.0","Abandono confirmado de campañas y partidas multijugador, cancelación de invitaciones e historial conservado."],["3.3.0","Abandono multijugador con territorios vacíos o guarnición sin líder. El otro jugador puede seguir conquistando y continuar la Odisea por su cuenta."],["3.4.0","Mapa, navegación, recursos, objetivos, estadísticas y tarjetas comunes a las campañas individuales y multijugador. Conserva los ritmos, defensas, diplomacia y guardados."],["3.4.1","Elegí o cambiá el color de tu imperio en cualquier momento de una partida multijugador. El cambio no consume turnos y libera el color anterior para tu rival."],["3.4.2","Pie fijo compacto con versión, compartir y actualización; preferencias, instalación, contacto y diagnóstico offline en un menú aparte. Se conservan los datos y las funciones."],["3.4.3","El reclutamiento multijugador admite hasta 1.000 millones por operación según el saldo disponible, con cálculos seguros y sin cambiar el máximo de trabajadores."],["3.4.4","Retirada voluntaria de ofensivas pendientes, incluso fuera de turno: recuperás los soldados sin combate, pero la acción militar cuenta como utilizada. Confirmación obligatoria y sincronización segura."]]}
const ASSETS = ["power.js", "vault.js", "badges.js", "honors.js", "cloud.js", "private-engine.js", "private.js", "cloud.css", "duel.css", "duel.js", "qr.js", "index.html", "interface.css", "strategy.js", "chronicles.js", "management.js", "imperium.js", "theme.js", "backup.js", "radio.js", "app.js", "latest.js", "manifest.json", "192.png", "512.png", "share-qr.png", "icon.svg", "pulso.mp3"]
const DIGESTS = ["420f7dce064d4a6e67e28c3649194d78db1b4d48a599b0eae019a6c6fb98ca5d","531a8c1dee658fc6c2f6d708ddf9f62d1ef3a4c9ba1ad64e1e05de501d01f3ed","20fbd7c6afda83fefec5219b6d1efaae71b532ba626a3f0815b07320c6b1691f","81a682fff11773b1713d029b67d47e0e4ca31f265a74808ff6ad1563e7b2705d","27cdc7ae0c8861ec04b9151131f767739d0ef33e81eb0c6a3cc09d3048c459e6","979d19ce1caaa0dee8c781c9332309af975584fe9b10f76a7fa6b1a25e01d844","dd11a395a9fa1e408ea29be66eac23ba6a85236a0a7996e295d7f82c318904e5","cd194a8b2755ba05b455da3d780d9c69bbb6f9ff3c075e28ead2e8381b752744","c619231261bcfde5916db50ef2ceb8e65a188c160e953a156570d6ad16f55d40","1152288e93a9d93ec1ac62db5d7da09e5ad12c16cf2d042b977f4981271bdbf7","e02a6ac97fc9a43963aa0388c1c37c01364097c0fdc6802e56960524ea79f07c","45345974e4498da235b1ba24a29d55331860c324eb77597cb66e30fa74c0308c","b9adedb1cb3d1b775c6d8ad36891757ab2719e996edc9908058c2e9e99319334","b4ffe57dab3c7e2dbd4b10ecaf85d73a8524b26f9293eb51aa5bcc8023dbdfd7","dbc6c652501dc279b89cdd206c9488ee2c4cc97bd5b82760388b5504766fc20e","d73f12cf4493c0f40baf425ef95dad04c791fcfe225408a2f58194497987ed53","024730b63ee494b198b499955b9102c0e74912f4d488d50e362d1a9fbb39ebc5","93675b2b71d84c768fa603b3b96d147aa41d359f5e5ab599a411c747117d5769","6abfc5e34deaedc6f84a232fb3a7bb683e8f0c2a0b04948e1aa9c96ae4ba1025","6c4030817d01a03f1c3c98b1a1deca31b74fc6da3f00e17406997b0269d717a9","dd5953b68044d3321f7e55456bfea580d23c3764ee53f443866dd86fb83e688c","59989b823acf5898ebe14ac5a04a7e3676df51a163e946ee1caf30f5f6e03894","89ba5702fc48cce20394c9cafd5760c374f54817dd20862cc2f75db2540503ec","5824e0ee5320b8763aee404dacd4670707406a0dec95abb6330131cbd18d06de","7760a9026c0e8e0eb416d1d970561d922e05ae7d16c76361ac8ced8f043f206e","ec62e95ad11a0228ec37a7dc7e3785310565782a2753b5f57badf0265ce2e61b","c51446ddcdb98cfcb3dac68cb9d5958876efc4b0c7996a6e78e34606c5d2d649","419c6533d2e4110bb323b149afcdb2c4699fa885a8a5ade13a77551486e23b76"]
const scope=self.registration.scope
const prefix='imperium:'+scope+':'
const cacheName=prefix+VERSION
const url=file=>new URL(file,scope).href
const assetURLs=ASSETS.map(url)
async function download(i){
  const response=await fetch(assetURLs[i],{cache:'reload'})
  if(!response.ok)throw Error(ASSETS[i])
  const hash=await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer())
  const digest=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
  if(digest!==DIGESTS[i])throw Error('Archivo de otra versión: '+ASSETS[i])
  return response
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
  // No combinar archivos de publicaciones distintas durante un despliegue.
  const files=await Promise.all(ASSETS.map((_,i)=>download(i)))
  const cache=await caches.open(cacheName)
  await Promise.all(files.map((file,i)=>cache.put(assetURLs[i],file)))
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const previous=['imperium-1.0.0','imperium-1.0.1','imperium-1.1.0','imperium-1.2.0','imperium-1.3.0']
  for(const name of await caches.keys()){
    if(name===cacheName)continue
    if(name.startsWith(prefix)||previous.includes(name)&&await (await caches.open(name)).match(url('index.html')))await caches.delete(name)
  }
  await self.clients.claim()
})()))
async function checkFiles(repair){
  const cache=await caches.open(cacheName)
  const missing=[]
  for(const [i,path] of assetURLs.entries()){
    if((await cache.match(path))?.ok)continue
    if(repair){
      try{await cache.put(path,await download(i));continue}catch{}
    }
    missing.push(ASSETS[i])
  }
  return missing
}
self.addEventListener('message',event=>{
  const port=event.ports[0],type=event.data?.type
  if(type==='PWA_GET_RELEASE_NOTES'){port?.postMessage(RELEASE_NOTES);return}
  if(type==='PWA_OFFLINE_CHECK'){
    event.waitUntil(checkFiles(event.data.repair).then(missing=>port?.postMessage({version:VERSION,missing}))
      .catch(()=>port?.postMessage({version:VERSION,error:true})))
  }
  if(type==='SKIP_WAITING'||event.data==='activar'){
    event.waitUntil((async()=>{
      try{
        // También admite el aviso de consentimiento que mostraba Imperium 1.3.
        const r=await fetch(url('pwa-release.json')+'?verify='+Date.now(),{cache:'no-store'})
        if(!r.ok||(await r.json()).version!==VERSION||(await checkFiles(false)).length)throw Error()
        await self.skipWaiting()
        port?.postMessage({accepted:true})
      }catch{port?.postMessage({accepted:false})}
    })())
  }
})
self.addEventListener('fetch',event=>{
  const r=event.request,u=new URL(r.url)
  if(r.method!=='GET'||!r.url.startsWith(scope)||u.pathname===new URL('pwa-release.json',scope).pathname)return
  u.search='';u.hash=''
  const path=u.href===scope?url('index.html'):u.href
  const i=assetURLs.indexOf(path)
  if(i<0)return
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName)
    let response=await cache.match(path)
    if(!response){
      response=await download(i)
      await cache.put(path,response.clone())
    }
    const requestRange=r.headers.get('range')
    if(requestRange&&path===url('pulso.mp3')){
      const match=/^bytes=(\d+)-(\d*)$/.exec(requestRange)
      if(match){
        const data=await response.arrayBuffer(),size=data.byteLength
        const start=Number(match[1]),end=match[2]?Math.min(size-1,Number(match[2])):size-1
        if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}})
        return new Response(data.slice(start,end+1),{status:206,headers:{'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Range':'bytes '+start+'-'+end+'/'+size,'Content-Length':String(end-start+1)}})
      }
    }
    return response
  })())
})

// Mensajes FCM sin información confidencial de la partida.
self.addEventListener('push',event=>{
 let msg
 try{msg=event.data.json()}catch{return}
 const type=msg?.data?.imperiumEvent || (msg?.data?.imperiumTurn==='1'?'turn':'')
 const notices={
  turn:['Imperium · Tu turno','Tu rival terminó su turno. ¡Te toca!'],
  defense:['Imperium · Defensa pendiente','¡Están atacando uno de tus territorios! Abrí Mis duelos para responder.'],
  battle:['Imperium · Batalla finalizada','Una batalla terminó. Consultá Mis duelos para ver el resultado.']
 }
 const notice=notices[type]
 if(!notice)return
 event.waitUntil(self.registration.showNotification(notice[0],{
  body:notice[1],tag:'imperium-'+type,icon:url('192.png'),data:{turn:true}
 }))
})
self.addEventListener('notificationclick',event=>{
 if(!event.notification.data?.turn)return
 event.notification.close()
 event.waitUntil(self.clients.openWindow(scope+'#turnos'))
})
