const VERSION = "1.6.0"
const RELEASE_NOTES = {"type": "PWA_RELEASE_NOTES", "version": "1.6.0", "notes": "18 propiedades en seis categorías, cursos militares y 21 logros. Revisá el presupuesto antes de mejorar un inmueble, un mundo o toda la campaña. Odisea tiene objetivos económicos progresivos. Al volver, cada campaña muestra sus ingresos, cursos terminados y logros.", "history": [["1.0.0", "Primera campaña individual de Imperium con mapas, conquistas y alquileres."], ["1.0.1", "Producción más rápida y precios expresados en monedas."], ["1.1.0", "Diálogos de rendición, voces a elección y efectos de sonido."], ["1.2.0", "Cuatro dificultades, defensas, refuerzos y venta de propiedades."], ["1.3.0", "Guardados independientes, informe final y música de fondo."], ["1.4.0", "Odisea suma de 10 a 40 mundos con progreso acumulado. La dificultad queda fija y determina los precios. Podés movilizar cantidades personalizadas, mejorar edificios y ganar por conquista o economía. Hay 13 logros, estadísticas, copias de seguridad, temas, QR, opciones para compartir y novedades antes de actualizar."], ["1.5.0", "Odisea tiene 40 mundos en cuatro tramos de diez. La dificultad sube sola. Tras ganar podés seguir jugando o comprar un transbordador. Cada viaje trae una carta con consecuencias. Descubrí las historias de Faro y las colonias en la bitácora. El botón Leer usa la voz elegida. Cambian los precios, las rentas y las guarniciones. La IA toma la iniciativa. Se conserva el progreso de las campañas anteriores."], ["1.6.0", "18 propiedades en seis categorías, cursos militares y 21 logros. Revisá el presupuesto antes de mejorar un inmueble, un mundo o toda la campaña. Odisea tiene objetivos económicos progresivos. Al volver, cada campaña muestra sus ingresos, cursos terminados y logros."]]}
const ASSETS = ["index.html", "interface.css", "strategy.js", "chronicles.js", "management.js", "imperium.js", "theme.js", "backup.js", "radio.js", "app.js", "latest.js", "manifest.json", "192.png", "512.png", "share-qr.png", "icon.svg", "pulso.mp3"]
const DIGESTS = ["3adae4de47bd947a6d51c387b72f4d3972188f5c0c8d41b63fa175e5b9937286", "84dc0c0ad30e77e40ed0e4f3c4ae794f01e0b1f3c69ce435d994accbde695004", "24fe58ef70d3e9bd8bfd718c1668f12d6bb45403c7e7008a2bd41592712a9bea", "dbc6c652501dc279b89cdd206c9488ee2c4cc97bd5b82760388b5504766fc20e", "b1a5ddc47f874335bae9051949aa99fe48f83a17de865267307ba9e9439bcec1", "5e63a3998b8f9e118f881dced58ef89f72ef8cf8404d8680f4dbfb91688fc2a7", "5644e197511ae03b63c5dbe98343895fc22dabceaa3ec916342c94c3d3ab9721", "c7409007c37fc6d17cdae8e9fa9429e71384e1daefa061c781929e716bad534d", "e701394fb18063c41e756565918895d224a922f07a23b26306feb3a8e9205f27", "dd5953b68044d3321f7e55456bfea580d23c3764ee53f443866dd86fb83e688c", "59989b823acf5898ebe14ac5a04a7e3676df51a163e946ee1caf30f5f6e03894", "850734d5968425158d8c47322d444c200a436d9089367ea5cc914bcf867a46f9", "5824e0ee5320b8763aee404dacd4670707406a0dec95abb6330131cbd18d06de", "7760a9026c0e8e0eb416d1d970561d922e05ae7d16c76361ac8ced8f043f206e", "ec62e95ad11a0228ec37a7dc7e3785310565782a2753b5f57badf0265ce2e61b", "c51446ddcdb98cfcb3dac68cb9d5958876efc4b0c7996a6e78e34606c5d2d649", "419c6533d2e4110bb323b149afcdb2c4699fa885a8a5ade13a77551486e23b76"]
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
