const version='imperium-1.3.0'
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(['./','index.html','radio.js','pulso.mp3','manifest.json','192.png','512.png'].map(file=>new Request(file,{cache:'reload'})))))
self.onmessage=e=>{if(e.data==='activar')self.skipWaiting()}
self.onactivate=e=>e.waitUntil(Promise.all([clients.claim(),caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('imperium-')&&k!==version).map(k=>caches.delete(k))))]))
self.onfetch=e=>{if(e.request.method==='GET')e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))}
