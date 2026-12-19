const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),http=require('http')
const root=require('node:path').resolve(__dirname,'..')
if(!process.argv[2])throw Error('Indicá el directorio de la versión 2.1.0 para la prueba de actualización')
let dir=require('node:path').resolve(process.argv[2]),mismatch=false,delay=false,broken=false
const server=http.createServer((req,res)=>{
 const file=req.url.split('?')[0]==='/'?'index.html':req.url.slice(1).split('?')[0]
 if(!/^[a-zA-Z0-9.-]+$/.test(file)||!fs.existsSync(dir+'/'+file)){res.writeHead(404);return res.end()}
 res.writeHead(200,{'cache-control':'no-store','content-type':file.endsWith('css')?'text/css':file.endsWith('svg')?'image/svg+xml':file.endsWith('js')?'application/javascript':file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('json')?'application/manifest+json':file.endsWith('.mp3')?'audio/mpeg':'image/png'})
 if(mismatch&&file==='pwa-release.json')return res.end('{"version":"5.1.0","notes":"incorrecto"}')
 const body=fs.readFileSync(dir+'/'+file)
 if(broken&&file==='radio.js')return res.end('incomplete')
 if(delay&&file==='interface.css')return setTimeout(()=>res.end(body),800)
 res.end(body)
})
function capture(){
 window.loops=[]
 const audio=AudioContext.prototype.createBufferSource
 AudioContext.prototype.createBufferSource=function(){
   const source=audio.call(this)
   const start=source.start
   source.start=function(when,offset){
     if(source.loop){
       const data=source.buffer.getChannelData(0)
       loops.push({time:when,offset,duration:source.buffer.duration,rms:Math.sqrt(data.reduce((a,x)=>a+x*x,0)/data.length),ended:false})
       const entry=loops[loops.length-1]
       source.addEventListener('ended',()=>entry.ended=true)
     }
     return start.call(this,when,offset)
   }
   return source
 }
}
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const url='http://127.0.0.1:'+server.address().port+'/'
 const b=await chromium.launch({executablePath:process.env.IMPERIUM_CHROME||undefined,args:['--no-sandbox','--disable-gpu']})
 try{
 const ctx=await b.newContext({viewport:{width:360,height:780},isMobile:true,hasTouch:true})
 const p=await ctx.newPage()
 p.setDefaultTimeout(14000)
 const errors=[]
 p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
 await p.addInitScript(capture)
 await p.goto(url)

 const shot=async name=>p.screenshot({path:'/tmp/v140'+name+'.png'})
 const click=async s=>p.locator(s).click()
 const log=console.log
 const ready=()=>p.waitForFunction(()=>!!navigator.serviceWorker.controller)
 const active=v=>p.waitForFunction(v=>document.querySelector('meta[name="pwa-version"]')?.content===v&&document.querySelector('#readiness summary')?.textContent.includes('Listo'),v)
 const version=()=>p.locator('#version').textContent()
 const update=()=>p.evaluate(async()=>{const r=await navigator.serviceWorker.ready;await r.update()})
 const pending=ver=>p.waitForFunction(v=>document.querySelector('#updateTitle')?.textContent.includes(v)&&!document.querySelector('#updateNow').disabled,ver)
 await ready()
 await p.reload()
 await active('2.1.0')
 const old=await p.evaluate(()=>{
   $('#music').click()
   mode=0;newLevel=2;fresh();dialog.close();sel=0;tab=2;draw();buy(0);rent(0);work(10);home()
   mode=1;newLevel=1;fresh();dialog.close();s.zones.forEach((z,i)=>{if(i!==1)z.owner=1});s.moves=s.worldMoves=13;Math.random=()=>0;attack();sendOffer();transmission.close();home()
   mode=2;newLevel=0;fresh();dialog.close();home()
   mode=3;newLevel=3;fresh();dialog.close()
   s.money=500000
   sel=0;tab=2;draw();buy(1);rent(0);upgrade(0)
   s.zones.forEach(z=>{z.owner=1;z.d=0});s.worldMoves=s.moves=14;finishWorld('military');sync()
   buyShuttle();confirmTrip();nextWorld();dialog.close()
   work(34)
   return [s.past[0].zones[0].props[0].invested,JSON.stringify(slots[2].zones)]
 })
 dir=root
 await update()
 await pending('3.0.2')
 await click('#releaseDetails summary')
 assert.match(await p.locator('#releaseNote').textContent(),/Economía energética/)
 await click('#updateLater')
 await click('#updateReopen')
 await click('#updateNow')
 await active('3.0.2')
 assert.deepEqual(await p.evaluate(()=>[slots[0].level,slots[0].workers,slots[0].zones[0].props[0].invested,slots[1].outcome,JSON.stringify(slots[2].zones),slots[3].workers,slots[3].level,slots[3].past[0].zones[0].props[0].invested]),[2,10,390,'military',old[1],34,0,old[0]])
 assert.ok(await p.evaluate(()=>slots.every(g=>g.starterPower===undefined&&g.past.every(w=>w.starterPower===undefined))))
 log('Actualización 2.1 → 3.0.2 verificada en las cuatro campañas')
 await click('#continueWorld')
 assert.equal(await p.evaluate(()=>stage(s)),2)
 await click('nav button:nth-child(3)')
 await p.selectOption('#estateWorld','0')
 await click('.upgrade');await click('#confirmProperty')
 assert.equal(await p.evaluate(()=>s.past[0].zones[0].props[0].invested),old[0]+600)
 await click('#settings')
 await Promise.all([p.waitForEvent('download'),click('#download')])
 await click('#prefs [data-close]')
 await ctx.setOffline(true)
 await p.reload()
 await active('3.0.2')
 await click('#continueWorld')
 await click('.journal')
 assert.ok((await p.locator('.chronicle').textContent()).includes('Nerea'))
 await click('#gameDialog>button:last-child')
 assert.equal(await p.evaluate(()=>s.past[0].zones[0].props[0].invested),old[0]+600)
 await p.evaluate(async()=>{
  const name=(await caches.keys()).find(k=>k.includes('3.0.2'))
  await (await caches.open(name)).delete('private-engine.js')
 })
 await click('#readiness summary')
 await click('#recheck')
 await p.waitForFunction(()=>document.querySelector('#readyStatus').textContent.includes('private-engine.js'))
 await ctx.setOffline(false)
 await active('3.0.2')
 await ctx.setOffline(true)
 await p.reload()
 await active('3.0.2')
 await click('#continueWorld')
 await click('.journal')
 assert.match(await p.locator('.chronicle').textContent(),/Nerea/)
 assert.deepEqual(errors,[])
 log('Bitácora offline, reparación al reconectar y reapertura verificadas')
 await p.evaluate(()=>{
 home()
 for(let i=0;i<4;i++)localStorage.setItem(vault.path(slotKey(i),'offlineTest'),localStorage.getItem(slotKey(i)))
 localStorage.setItem(vault.marker,'offlineTest')
 })
 await p.reload()
 await active('3.0.2')
 assert.equal(await p.evaluate(()=>slots.filter(Boolean).length),4)
 assert.match(await p.locator('#cloudState').textContent(),/Sin conexión/)
 await p.evaluate(()=>{mode=0;resume();work(5);home()})
 await p.reload()
 await active('3.0.2')
 assert.deepEqual(await p.evaluate(()=>[slots[0].workers,JSON.parse(localStorage.getItem(slotKey(0))).workers]),[15,10])
 assert.deepEqual(errors,[])
 log('Perfil vinculado reabierto y jugado sin red sin alterar al invitado')
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)})
