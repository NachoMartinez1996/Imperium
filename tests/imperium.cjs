const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),http=require('http')
const dir=require('node:path').resolve(__dirname,'..')
const server=http.createServer((req,res)=>{
 const file=req.url.split('?')[0]==='/'?'index.html':req.url.slice(1).split('?')[0]
 if(!/^[a-zA-Z0-9.-]+$/.test(file)||!fs.existsSync(dir+'/'+file)||!fs.statSync(dir+'/'+file).isFile()){res.writeHead(404);return res.end()}
 res.writeHead(200,{'cache-control':'no-store','content-type':file.endsWith('css')?'text/css':file.endsWith('svg')?'image/svg+xml':file.endsWith('js')?'application/javascript':file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('json')?'application/manifest+json':file.endsWith('.mp3')?'audio/mpeg':'image/png'})
 res.end(fs.readFileSync(dir+'/'+file))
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

async function test(browser,url,run){
 const ctx=await browser.newContext({viewport:{width:360,height:780},isMobile:true,hasTouch:true})
 try{
  const p=await ctx.newPage(),errors=[]
  p.setDefaultTimeout(12000)
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(capture)
  await run(p,ctx,url)
  assert.deepEqual(errors,[])
 }finally{await ctx.close()}
}

async function runSuite(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const url='http://127.0.0.1:'+server.address().port+'/'
 let browser
 try{
  browser=await chromium.launch({executablePath:process.env.IMPERIUM_CHROME||undefined})
  await test(browser,url,economy)
  await test(browser,url,campaigns)
 }finally{
  await browser?.close()
  server.close()
 }
}
runSuite().catch(e=>{console.error(e);process.exitCode=1})

async function economy(p,ctx,url){
 await p.addInitScript(()=>{window.now=1_800_000_000_000;Date.now=()=>window.now;window.sent=[];navigator.share=async value=>sent.push(value);Object.defineProperty(navigator,"clipboard",{value:{writeText:async t=>sent.push(t)}})})
 await p.goto(url)

 const click=async s=>p.locator(s).click()
 const marks=async label=>{
   for(let width of [320,360,414,790,1200]){
     await p.setViewportSize({width,height:width===790?380:740})
     const layout=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,...Array.from(document.querySelectorAll('dialog[open],button:not([hidden])')).filter(el=>el.clientWidth>0&&el.scrollWidth>el.clientWidth+2).map(el=>[el.id,el.tagName,el.textContent.slice(0,14),el.clientWidth,el.scrollWidth])])
     if(layout[0]!==width||layout[1]!==width||layout.length>2)assert.fail('Desborde en '+label+' · '+layout.join(' / '))
   }
   await p.setViewportSize({width:360,height:780})
 }
 const expectStatus=async txt=>p.waitForFunction(txt=>document.querySelector('#readiness summary').textContent.includes(txt),txt)
 const close=async()=>click('#gameDialog>button:last-child')
 const select=i=>click('[data-world="'+i+'"]')
 const input=n=>p.locator('#amount').fill(String(n))
 const saves=()=>p.evaluate(()=>modes.map((_,i)=>localStorage.getItem(slotKey(i))))
 await expectStatus('Listo')
 await marks('Home')
 await click('#share')
 await marks('share')
 await click('#copyUrl')
 await click('#copyMessage')
 await click('#nativeShare')
 const sent=await p.evaluate(()=>window.sent)
 assert.equal(sent[0],'https://nachomartinez1996.github.io/Imperium/')
 assert.ok(sent[1].endsWith(sent[0])&&sent[2].url===sent[0]&&sent[2].text.length>35)
 await click('#shareDialog [data-close]')
 await click('#settings')
 await p.locator('#appearance').selectOption('dark')
 await marks('settings')
 await click('#prefs [data-close]')
 await click('#install')
 await close()
 await p.evaluate(()=>window.dispatchEvent(new Event('appinstalled')))
 assert.ok(await p.locator('#install').isHidden())
 await click('#contactOpen')
 await p.locator('#message').fill('Probar sin enviar')
 await click('#copyContact')
 assert.ok((await p.evaluate(()=>window.sent.at(-1))).includes(await p.locator('#version').textContent()))
 await click('#contact [data-close]')
 await ctx.setOffline(true)
 await p.reload()
 assert.equal(await p.locator('html').getAttribute('data-theme'),'dark')
 await expectStatus('Listo')
 await click('#contactOpen')
 assert.equal(await p.locator('#message').inputValue(),'Probar sin enviar')
 assert.ok(await p.locator('#email').isDisabled())
 await click('#contact [data-close]')
 await click('#changes')
 assert.ok((await p.locator('#historyList').textContent()).includes('1.0.1'))
 await click('#history [data-close]')
 await click('#newWorld')
 await p.waitForFunction(()=>loops.length&&loops[0].rms>.05)
 await click('#menu')
 await select(3)
 await click('#newLevels button:nth-child(2)')
 await click('#newWorld')
 await marks('map')
 assert.equal(await p.locator('.levelLink,button[onclick*="changeLevel"],#newLevels').count(),0)
 await click('nav button:nth-child(2)')
 await input(37);await click('#assign')
 assert.deepEqual(await p.evaluate(()=>[s.workers,army(),rate()]),[37,63,288])
 await input(19);await click('#recall')
 assert.deepEqual(await p.evaluate(()=>[s.workers,army(),rate()]),[18,82,212])
 for(const text of ['-3','2.4','0','', '1e3','abc','90071992547409999']){
   await input(text)
   assert.ok(await p.locator('#assign').isDisabled()&&await p.locator('#recall').isDisabled())
 }
 await input(19)
 assert.ok(await p.locator('#recall').isDisabled())
 await marks('army')
 await p.locator('#units').fill('8')
 await click('#recruitButton')
 assert.deepEqual(await p.evaluate(()=>[s.money,s.total,s.stats.onTroops]),[720,108,80])
 await click('nav button:nth-child(3)')
 await click('[onclick="buy(0)"]')
 await click('[onclick="rent(0)"]')
 await click('.upgrade')
 assert.deepEqual(await p.evaluate(()=>[s.money,s.stats.built,s.stats.upgraded,rate()]),[240,1,1,332])
 await p.evaluate(()=>window.now+=60000)
 await click('.upgrade')
 assert.deepEqual(await p.evaluate(()=>[s.money,s.stats.rents,s.stats.produced,rate()]),[272,120,212,392])
 await click('.sale')
 await click('#confirmSale')
 assert.deepEqual(await p.evaluate(()=>[s.money,s.stats.sold,s.stats.sales,rate()]),[896,624,1,212])
 await p.evaluate(()=>{
   s.money=100000
   for(let i=0;i<8;i++)s.zones[i].owner=1
   for(let i=0;i<2;i++){
     sel=i
     for(let j=0;j<3;j++){buy(2);rent(j);upgrade(j)}
   }
   s.invasion={from:12,to:0,force:40}
   sync()
 })
 await click('#objectives')
 assert.ok(await p.locator('#declare').isDisabled())
 await close()
 await p.evaluate(()=>{delete s.invasion;sync()})
 await click('#objectives')
 await marks('objectives')
 assert.ok(await p.locator('#declare').isEnabled())
 await click('#declare')
 assert.equal(await p.locator('.result.win h1').textContent(),'¡Victoria económica!')
 await marks('economic')
 await click('#menu')
 await p.reload()
 await click('#continueWorld')
 assert.ok(await p.locator('#advance').isVisible())
 const stateBefore=await p.evaluate(()=>[s.workers,s.total,s.money,rate(),s.level,held(s)])
 await click('#advance')
 const stateAfter=await p.evaluate(()=>[s.workers,s.total,s.money,rate(),s.level,held(s.past[0])])
 stateBefore[3]+=20
 assert.deepEqual(stateAfter,stateBefore)
 assert.ok(await p.evaluate(()=>stage(s)===2&&geography(s)===1&&s.zones[0].name==='Vega'&&s.stats.recruits===8&&!eligible()))
 await click('nav button:nth-child(3)')
 await p.locator('#estateWorld').selectOption('0')
 await click('.upgrade[onclick="upgrade(0)"]')
 assert.equal(await p.evaluate(()=>s.past[0].zones[0].props[0].level),3)
 await marks('properties')
 await click('button[onclick="report()"]')
 await marks('stats')
 await click('.record summary')
 await p.waitForSelector('.record svg polygon')
 assert.equal(await p.locator('.record svg polygon').count(),15)
 await close()
 await click('#settings')
 const [file]=await Promise.all([p.waitForEvent('download'),click('#download')])
 const raw=fs.readFileSync(await file.path(),'utf-8'),data=JSON.parse(raw)
 assert.ok(data.achievements.jump&&data.achievements.economic)
 const load=async obj=>p.locator('#file').setInputFiles({name:'save.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))})
 const before=await saves()
 for(const change of [
  d=>d.campaigns[3].past[0].zones[1].props[2].level=4,
  d=>d.campaigns[0].zones[0].name='<img onerror=alert(1)>',
  d=>d.campaigns[3].zones[0].links=[10,55],
  d=>d.campaigns[3].workers=100000,
  d=>d.campaigns[3].stats.losses=-1,
  d=>d.campaigns[0].level=99,
  d=>d.campaigns[0].mode=3,
  d=>d.version=2
 ]){
  const invalid=JSON.parse(raw);change(invalid)
  await load(invalid)
  await p.waitForFunction(()=>document.querySelector('#backupStatus').textContent.includes('incompatible'))
  assert.ok(await p.locator('#importDialog').isHidden())
  assert.deepEqual(await saves(),before)
 }
 await load(data)
 await click('#importDialog [data-close]')
 assert.deepEqual(await saves(),before)
 await click('#prefs [data-close]')
 await click('#menu')
 await click('#newWorld')
 await click('#newLevels button:nth-child(4)')
 await click('#confirmNew')
 assert.equal(await p.evaluate(()=>s.level),3)
 await click('#settings')
 await load(data)
 await p.locator('#importList input[value="3"]').check()
 await click('#confirmImport')
 await p.waitForFunction(()=>!playing)
 await p.reload()
 await click('#continueWorld')
 assert.ok(await p.evaluate(()=>s.past.length===1&&s.level===1&&s.past[0].zones[0].props[0].level===3))
 assert.equal((await saves())[0],before[0])
 await click('#settings')
 await click('#previous')
 await p.locator('#importList input[value="3"]').check()
 await click('#confirmImport')
 await click('#continueWorld')
 assert.ok(await p.evaluate(()=>s.level===3&&s.past.length===0))
 await p.evaluate(()=>{s.invasion={from:12,to:0,force:400};defend()})
 await close()
 assert.ok(await p.locator('.result.loss').isVisible())
 await click('#menu')
 await click('#trophies')
 await close()
 console.log('Economía, copias, accesibilidad móvil y funciones locales verificadas.')
}
async function campaigns(p,ctx,url){
 await p.goto(url)

 const click=async s=>p.locator(s).click()
 await p.waitForFunction(()=>navigator.serviceWorker.controller!==null)
 const res=await p.evaluate(async()=>{
   const expect=(cond,why)=>{if(!cond)throw Error(why+' ('+mode+' '+s?.level+' '+stage(s)+' '+s?.moves+')')}
   let clock=1_800_000_000_000
   Date.now=()=>clock
   let seed=1234
   Math.random=()=> (seed=seed*16807%2147483647)/2147483647
   document.querySelector('#music').click()
   const runs=[]
   for(let i=0;i<4;i++)for(const m of [0,1,2,3]){
     if(playing)home()
     mode=m;newLevel=i;fresh()
     expect(rules().unit===[7,10,14,20][i]&&propertyCost(0)===[240,300,390,510][i],'price')
     const max=m===3?(i+1)*10:1
     expect(limit(s)===max,'world count')
     const buySoldiers=amount=>{
       if(amount<=0)return
       const missing=amount*rules().unit-s.money
       if(missing>0)clock+=Math.ceil(missing/rate()*60000)+1
       recruit(amount)
     }
     let prev=0
     for(let n=1;n<=max;n++){
       expect(stage(s)===n&&rules().base>prev&&planet(s),'scaling')
       expect(geography(s)===(m===3?Math.min(n-1,2):m),'map')
       prev=rules().base
       if(n===1){buySoldiers(2000);work(13)}
       if(m===3){
         clock+=Math.ceil(5000/rate()*60000);settle()
         sel=0;buy(0);rent(0);upgrade(0);upgrade(0)
         expect(s.zones[0].props[0]?.level===3,'level')
       }
       while(!s.end&&s.worldMoves<22){
         if(s.invasion){
           buySoldiers(s.invasion.force+1-army());defend();dialog.close()
           expect(!s.end,'defense')
         }
         const choose=()=>s.zones.filter(z=>z.owner!==1&&near(z)).sort((a,b)=>a.d-b.d)[0]
         let z=choose()
         for(let j=0;j<100&&army()<=z.d;j++){buySoldiers(z.d+1-army());z=choose()}
         sel=s.zones.indexOf(z)
         expect(army()>z.d,'insufficient funds')
         attack();sendOffer();transmission.close()
         expect(s.total>=s.workers&&s.money>=0,'negative')
       }
       expect(s.outcome==='military'&&s.worldMoves===14,'win')
       expect(transit(s)===(n<max),'final')
       expect(!!document.querySelector('#advance')===(n<max),'result view')
       if(n<max){
         const before=[s.total,s.money,s.workers,s.moves,rentTotal(s)]
         clock+=60000
         const production=rate()
         nextWorld()
         expect(s.total===before[0]&&Math.abs(s.money-before[1]-production)<.001&&s.workers===before[2]&&s.moves===before[3]&&rentTotal(s.past.at(-1))===before[4],'transfer')
         expect(revenue().rents===180*n&&revenue().sectors===15*n+1,'asset carry')
       }
       if(n%3===0)await new Promise(resolve=>setTimeout(resolve,0))
     }
     runs.push([m,i,max,s.moves,s.stats.won,s.stats.defenses,Math.round(s.stats.onTroops)])
   }
   return runs
 })
 assert.equal(res.length,16)
 await click('#settings')
 const dl=p.waitForEvent('download',{timeout:5000})
 await click('#download')

 const file=await dl
 let data=JSON.parse(fs.readFileSync(await file.path(),'utf8'))
 assert.equal(data.campaigns[3].past.length,39)
 assert.ok(data.achievements.ultimate)
 await click('#prefs [data-close]')
 await p.reload()
 await click('#continueWorld')
 assert.ok(await p.evaluate(()=>s.outcome==='military'&&stage(s)===40))
 console.log('Completadas las 16 combinaciones de campaña y dificultad.')
}
