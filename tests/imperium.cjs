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
  for(const run of [abandonCampaigns,landExpansion,management,economicJourney,economy,campaigns,readingAndCombat,legacySaves])if(!process.env.IMPERIUM_CASE||process.env.IMPERIUM_CASE===run.name)await test(browser,url,run)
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
 await p.waitForFunction(()=>document.querySelector('#historyList').textContent.includes('1.0.1'))
 await click('#history [data-close]')
 await click('#newWorld')
 await close()
 await p.waitForFunction(()=>loops.length&&loops[0].rms>.05)
 await click('#menu')
 await select(3)
 assert.equal(await p.locator('#newLevels').count(),0)
 await marks('Odisea')
 await click('#newWorld')
 await marks('historia')
 await close()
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
 assert.deepEqual(await p.evaluate(()=>[s.money,s.total,s.stats.onTroops]),[744,108,56])
 await click('nav button:nth-child(3)')
 await click('[onclick="confirmProperty(18)"]');await click('#confirmProperty')
 await click('[onclick="confirmProperty(0)"]');await click('#confirmProperty')
 await click('[onclick="rent(1)"]')
 await click('.upgrade[onclick="confirmProperty(1,true)"]');await click('#confirmProperty')
 assert.deepEqual(await p.evaluate(()=>[s.money,s.stats.built,s.stats.upgraded,rate()]),[40,2,1,320])
 await p.evaluate(()=>window.now+=60000)
 await click('.upgrade[onclick="confirmProperty(1,true)"]');await click('#confirmProperty')
 assert.deepEqual(await p.evaluate(()=>[s.money,s.stats.rents,s.stats.produced,rate()]),[120,108,212,374])
 await click('.sale[onclick="offerSale(1)"]')
 await click('#confirmSale')
 assert.deepEqual(await p.evaluate(()=>[s.money,s.stats.sold,s.stats.sales,rate()]),[619,499,1,212])
 await p.evaluate(()=>{
   s.money=100000
   for(let i=0;i<8;i++)s.zones[i].owner=1
   s.zones[0].props=[];sel=2;buy(16);upgrade(0)
   for(let i=0;i<2;i++){sel=i;for(let j=0;j<3;j++){buy(7);rent(j);upgrade(j)}}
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
 assert.ok(await p.locator('#purchaseShuttle').isDisabled())
 await p.evaluate(()=>{buyShuttle();nextWorld()})
 assert.equal(await p.evaluate(()=>stage(s)),1)
 await click('#keepPlaying')
 await click('nav button:nth-child(3)')
 await p.evaluate(()=>{sel=0;draw();rent(0);rent(0)})
 await p.evaluate(()=>{window.now=Math.max(window.now,s.last)+Math.ceil(Math.max(0,rules().shuttle-s.money)/rate()*60000)+1000;settle();draw()})
 await click('#showResult')
 await p.waitForFunction(()=>!$('#purchaseShuttle').disabled)
 await click('#purchaseShuttle')
 await p.evaluate(()=>buyShuttle())
 assert.equal(await p.evaluate(()=>s.stats.onTravel),100000)
 await p.reload();await click('#continueWorld')
 await click('#advance');await close()
 assert.ok(await p.evaluate(()=>s.shuttle&&stage(s)===1))
 await p.evaluate(()=>Math.random=()=>0)
 const stateBefore=await p.evaluate(()=>[s.workers,s.total,s.money,rate(),s.level,held(s)])
 await click('#advance')
 await click('#confirmTravel')
 await marks('carta')
 await close()
 stateBefore[2]+=8000
 stateBefore[3]+=32
 const stateAfter=await p.evaluate(()=>[s.workers,s.total,s.money,rate(),s.level,held(s.past[0])])
 assert.deepEqual(stateAfter,stateBefore)
 await p.reload();await click('#continueWorld')
 assert.equal(await p.evaluate(()=>s.money),stateAfter[2])
 assert.ok(await p.evaluate(()=>stage(s)===2&&geography(s)===1&&s.zones[0].name==='Vega'&&s.stats.recruits===8&&!eligible()))
 await click('nav button:nth-child(3)')
 await p.locator('#estateWorld').selectOption('0')
 await click('.upgrade[onclick="confirmProperty(0,true)"]');await click('#confirmProperty')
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
  d=>d.campaigns[3].arrival.delta=0,
  d=>d.campaigns[3].arrival.id=99,
  d=>d.campaigns[3].stats.onTravel=0,
  d=>d.campaigns[3].past[0].number=5,
  d=>d.campaigns[3].level=2,
  d=>d.campaigns[3].shuttle=true,
  d=>d.version=3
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
 assert.equal(await p.locator('#newLevels').count(),0)
 await click('#confirmNew')
 await close()
 assert.equal(await p.evaluate(()=>s.level),0)
 await click('#settings')
 await load(data)
 await p.locator('#importList input[value="3"]').check()
 await click('#confirmImport')
 await p.waitForFunction(()=>!playing)
 await p.reload()
 await click('#continueWorld')
 assert.ok(await p.evaluate(()=>s.past.length===1&&s.level===0&&s.past[0].zones[0].props[0].level===3))
 assert.equal((await saves())[0],before[0])
 await click('#settings')
 await click('#previous')
 await p.locator('#importList input[value="3"]').check()
 await click('#confirmImport')
 await click('#continueWorld')
 assert.ok(await p.evaluate(()=>s.level===0&&s.past.length===0))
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
     if(m===3&&i!==3)continue
     if(playing)home()
     mode=m;newLevel=i;fresh();dialog.close()
     const first=m===3?0:i
     expect(rules().unit===[7,10,14,20][first]&&propertyCost(0)===[240,300,390,510][first],'price')
     const max=m===3?40:1
     expect(limit(s)===max,'world count')
     const buySoldiers=amount=>{
       if(amount<=0)return
       const missing=amount*rules().unit-s.money
       if(missing>0)clock+=Math.ceil(missing/rate()*60000)+1
       recruit(amount)
     }
     let prev=0,prices=[0,0,0,0,0,0],rentSum=0
     const stories=new Set(),titles=new Set(),events=new Set()
     const earn=amount=>{
       if(amount>s.money){clock+=Math.ceil((amount-s.money)/rate()*60000)+1;settle()}
     }
     for(let n=1;n<=max;n++){
       expect(stage(s)===n&&rules().base>prev&&planet(s),'scaling')
       expect(s.starterPower===4&&powerGrid(s).supply===4&&s.past.every(w=>w.starterPower===4),'starter power per world')
       expect(geography(s)===(m===3?Math.min(n-1,2):m),'map')
       prev=rules().base
       if(n===1){buySoldiers(2000);work(13)}
       if(m===3){
         const r=rules()
         expect(s.level===Math.floor((n-1)/10),'level')
         const current=[r.unit,propertyCost(0),rentUnit(0),r.shuttle,r.goal,r.rental]
         expect(current.every((x,j)=>x>prices[j]),'progression')
         prices=current
         titles.add(chapter(s)[0])
         for(let i=0;i<15;i++)stories.add(sectorStory(s,i))
         expect(s.zones.every(z=>z.owner===1||z.d>0),'garrisons')
         earn(3*propertyCost(0)+propertyCost(18))
         sel=0;buy(0);rent(0);upgrade(0);upgrade(0);buy(18)
         expect(s.zones[0].props[0]?.level===3,'level')
         rentSum=revenue().rents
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
       expect(!!document.querySelector('#purchaseShuttle')===(n<max),'result view')
       if(n<max){
         keepPlaying();buySoldiers(15);showResult()
         earn(rules().shuttle+1000)
         const cost=rules().shuttle,balance=s.money
         buyShuttle();buyShuttle()
         expect(s.money===balance-cost&&s.shuttle,'shuttle')
         const before=[s.total,s.money,s.workers,s.moves,rentTotal(s)]
         const formation=powerTotals().soldiers;rentSum=revenue().rents
         clock+=60000
         const production=rate()
         confirmTrip();nextWorld();dialog.close()
         const e=s.arrival,type=flightCards[e.id][2]
         events.add(e.id)
         expect(e.delta!==0&&!s.shuttle&&stage(s)===n+1,'event')
         expect(s.total===before[0]+formation+(type==='army'?e.delta:0)&&Math.abs(s.money-before[1]-production-(type==='money'?e.delta:0))<.0001&&s.workers===before[2]&&s.moves===before[3]&&rentTotal(s.past.at(-1))===before[4],'transfer')
         expect(revenue().rents===rentSum&&revenue().sectors===15*n+1,'asset carry')
       }else{
         if(m===3)expect(stories.size===600&&titles.size===40&&events.size===flightCards.length,'all stories and cards '+[stories.size,titles.size,events.size])
         keepPlaying()
         expect(!s.end&&victory(s)&&!transit(s)&&!document.querySelector('#advance'),'postgame')
         earn(50000)
         sel=1;buy(0);rent(0)
         expect(s.zones[1].props[0]?.rent,'postgame management')
       }
       if(n%3===0)await new Promise(resolve=>setTimeout(resolve,0))
     }
     runs.push([m,i,max,s.moves,s.stats.won,s.stats.defenses,Math.round(s.stats.onTroops)])
   }
   return runs
 })
 assert.equal(res.length,13)
 assert.ok(res.at(-1)[5]>0)
 console.log('Odisea · modo, tramo final, mundos, turnos, victorias, defensas y gasto militar',res.at(-1))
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
 console.log('Completadas las 12 campañas individuales y los 40 mundos de Odisea.')
}

async function readingAndCombat(p,ctx,url){
 await p.addInitScript(()=>{
   window.spoken=[]
   Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(t){this.text=t}}})
   Object.defineProperty(window,'speechSynthesis',{value:{
     getVoices:()=>['Uno','Dos'].map(name=>({name,voiceURI:name,lang:'es-AR',localService:true})),
     speak:line=>{spoken.push([line.voice.name,line.text]);line.onstart();setTimeout(()=>line.onend(),20)},cancel:()=>{}
   }})
   localStorage.setItem('imperium.audio.v1',JSON.stringify({voice:true,reports:true,command:'Dos',defense:'Uno',music:false}))
 })
 await p.goto(url)
 await p.click('[data-world="3"]');await p.click('#newWorld')
 const said=()=>p.evaluate(()=>spoken.map(x=>x[1]).join(' '))
 assert.match(await said(),/puerto de Rosario/)
 assert.ok(await p.evaluate(()=>spoken.every(([v,t])=>v==='Dos'&&t.length<170)))
 const close=()=>p.click('#gameDialog>button:last-child')
 await close()
 await p.click('.journal')
 await p.click('#gameDialog .reader')
 assert.match(await said(),/Amazonas/)
 await close()
 await p.click('#help')
 await p.click('#gameDialog .reader')
 assert.match(await said(),/transbordador/)
 await close()
 await p.evaluate(()=>{
   // Invasión en desventaja a través de una ruta real.
   s.total=10000;s.peak=s.total
   s.zones[12].owner=0
   s.zones[1].owner=2;s.zones[1].d=180
   s.moves=s.worldMoves=3
   sync()
 })
 await p.click('#waitTurn')
 const invasion=await p.evaluate(()=>s.invasion)
 assert.ok(invasion.force>0&&invasion.force<10000&&invasion.to===0&&invasion.from===1)
 await p.reload();await p.click('#continueWorld')
 assert.deepEqual(await p.evaluate(()=>s.invasion),invasion)
 await p.click('.threat button')
 assert.deepEqual(await p.evaluate(()=>[army(),s.stats.repelled,held(s)]),[10000-invasion.force,1,1])
 await close()
 await p.evaluate(()=>{
   // La victoria económica no impide el combate ni cancela un viaje ya pagado.
   s.zones.forEach((z,i)=>{if(i!==1){z.owner=1;z.d=0}})
   sel=1;s.money=130000;finishWorld('economic');sync()
 })
 await p.click('#purchaseShuttle')
 await p.click('#keepPlaying')
 await p.click('button[onclick="attack()"]')
 await p.evaluate(()=>Math.random=()=>.9999)
 // La academia puede formar nuevos soldados mientras se está negociando.
 await p.evaluate(()=>{const t=Date.now();s.total+=6;refreshProposal();if(+$('#yourCount').textContent.replaceAll('.','')!==army())throw Error('Previsión obsoleta')})
 await p.click('#sendOffer')
 assert.ok(await p.evaluate(()=>spoken.some(([role])=>role==='Uno')))
 await p.click('#returnFromBattle')
 assert.ok(await p.evaluate(()=>s.dual&&s.outcome==='military'&&s.shuttle))
 await p.click('#advance');await p.click('#confirmTravel')
 assert.ok(await p.evaluate(()=>!!s.arrival&&spoken.some(([,t])=>t.includes('Carta de viaje'))))
 await close()
 await p.click('.journal')
 await p.selectOption('[aria-label="Mundo de la bitácora"]','0')
 assert.match(await p.locator('.chronicle').innerText(),/puerto de Rosario/)
 await close()
 console.log('Lectura con síntesis simulada, ataque en desventaja, defensa al reabrir, victoria doble y bitácora verificados.')
}

async function legacySaves(p,ctx,url){
 await p.addInitScript(()=>{Date.now=()=>1_800_000_000_000})
 await p.goto(url)
 const file=await p.evaluate(()=>{
   const g={mode:3,level:3,past:[],money:1000000,total:510,peak:550,workers:9,
      worldMoves:0,moves:0,last:Date.now()-60000,log:[],stats:emptyStats()}
   delete g.stats.onTravel
   for(let i=0;i<10;i++){
     const zones=makeWorld(g);zones.forEach(z=>{z.owner=1;z.d=0})
     zones[0].props.push({kind:0,level:2,invested:816,rent:true})
     g.past.push({zones,outcome:'military',moves:14})
     g.moves+=14
   }
   g.zones=makeWorld(g)
   return {format:'imperium-save',version:1,created:Date.now(),campaigns:[null,null,null,g],achievements:{}}
 })
 const restore=async data=>{
   await p.click('#settings')
   await p.locator('#file').setInputFiles({name:'old.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
   await p.locator('#importList input[value="3"]').check()
   await p.click('#confirmImport')
   await p.click('#continueWorld')
 }
 await restore(file)
 assert.deepEqual(await p.evaluate(()=>[s.level,stage(s),s.total,s.workers,s.money,s.stats.rents,s.stats.onTravel]),[1,11,510,9,1004376,1200,0])
 await p.evaluate(()=>{openTab(2);chooseEstate(0);upgrade(0)})
 assert.equal(await p.evaluate(()=>s.past[0].zones[0].props[0].invested),1056)
 await p.click('#settings')
 const [download]=await Promise.all([p.waitForEvent('download'),p.click('#download')])
 const updated=JSON.parse(fs.readFileSync(await download.path(),'utf8'))
 assert.equal(updated.version,2)
 await p.click('#prefs [data-close]')
 await restore(updated)
 assert.equal(await p.evaluate(()=>s.past[0].zones[0].props[0].invested),1056)
 // Una victoria que en la versión anterior terminaba la ruta en el 10 se puede continuar.
 const g=file.campaigns[3]
 g.level=0
 g.zones=g.past.pop().zones
 g.worldMoves=14;g.outcome='military';g.end='Victoria militar'
 for(const map of [g,...g.past])map.zones[0].props=[]
 g.money=6000000
 await p.evaluate(g=>localStorage.setItem('imperium.campaign.3',JSON.stringify(g)),g)
 await p.reload();await p.click('#continueWorld')
 assert.ok(await p.evaluate(()=>victory(s)&&stage(s)===10&&s.money===6000000&&transit(s)&&s.level===0))
 await p.click('#purchaseShuttle');await p.click('#advance');await p.click('#confirmTravel')
 assert.ok(await p.evaluate(()=>stage(s)===11&&s.level===1&&s.stats.onTravel===odysseyRules[9].shuttle))
 await p.click('#gameDialog>button:last-child');await p.click('#settings')
 await Promise.all([p.waitForEvent('download'),p.click('#download')])
 console.log('Copias 1.4 y 1.5, producción pendiente, inversión histórica y reapertura de una victoria antigua verificadas.')
}

async function abandonCampaigns(p,ctx,url){
 await p.addInitScript(()=>{window.clock=1800000000000;Date.now=()=>window.clock})
 await p.goto(url)
 for(let i=0;i<4;i++){
   await p.evaluate(i=>{mode=i;newLevel=1;fresh();dialog.close();home()},i)
 }
 for(let i=0;i<4;i++){
   await p.evaluate(i=>chooseWorld(i),i)
   await p.click('#abandonWorld')
   assert.equal(await p.evaluate(()=>document.activeElement.textContent),'Cancelar')
   await p.click('#gameDialog>button:last-child')
   assert.equal(await p.evaluate(i=>!!slots[i].abandoned,i),false)
   if(i%2===0){await p.click('#continueWorld');await p.click('[onclick="abandonCampaign()"]')}
   else await p.click('#abandonWorld')
   await p.click('#confirmAbandonWorld')
   assert.equal(await p.locator('#continueWorld').count(),0)
   assert.ok(await p.evaluate(i=>!produces(slots[i])&&!!validateCampaign(JSON.stringify(slots[i]),i).abandoned,i))
   assert.equal(await p.evaluate(()=>slots.filter(x=>x?.abandoned).length),i+1)
 }
 await p.reload()
 assert.ok(await p.evaluate(()=>slots.every(g=>g?.abandoned&&!produces(g))))
 await p.click('#newWorld');await p.click('#confirmNew')
 await p.evaluate(()=>dialog.close())
 assert.ok(await p.evaluate(()=>playing&&!s.abandoned&&slots.filter(x=>x?.abandoned).length===3))
 console.log('Cancelación, abandono en las cuatro campañas, guardado, recarga y nueva campaña verificados.')
}
async function landExpansion(p,ctx,url){
 await p.addInitScript(()=>{window.clock=1800000000000;Date.now=()=>window.clock})
 await p.goto(url)
 await p.evaluate(()=>{
   mode=0;newLevel=1;fresh();dialog.close();sel=0;openTab(2)
   s.money=20000;buy(18);buy(17);buy(21)
   const old=JSON.stringify(s);if(validateCampaign(old,0).zones[0].plots!==undefined)throw Error('legacy')
   buy(0);if(s.zones[0].props.length!==3)throw Error('limit')
 })
 const before=await p.evaluate(()=>s.money)
 await p.locator('.plotExpansion button').click()
 await p.click('#confirmExpansion')
 assert.equal(await p.evaluate(()=>s.money),before-750)
 assert.deepEqual(await p.evaluate(()=>[s.zones[0].plots,s.zones[0].props.length]),[4,3])
 await p.evaluate(()=>{buy(0);rent(3);const g=validateCampaign(JSON.stringify(s),0);if(g.zones[0].plots!==4||g.zones[0].props.length!==4)throw Error('backup');home()})
 await p.reload();await p.click('#continueWorld');await p.evaluate(()=>openTab(2))
 assert.deepEqual(await p.evaluate(()=>[s.zones[0].plots,s.zones[0].props.length]),[4,4])
 assert.match(await p.locator('.plotExpansion').innerText(),/3.000/)
 await p.evaluate(()=>offerSale(3))
 assert.match(await p.locator('#gameDialog').innerText(),/¿Vender Hábitat[\s\S]*240 monedas/)
 assert.equal(await p.evaluate(()=>document.activeElement.textContent),'Cancelar')
 await p.click('#gameDialog button:last-child')
 assert.equal(await p.evaluate(()=>s.zones[0].props.length),4)
 await p.evaluate(()=>{offerSale(3);document.querySelector('#confirmSale').click()})
 assert.deepEqual(await p.evaluate(()=>[s.zones[0].plots,s.zones[0].props.length]),[4,3])
 console.log('Ampliación de guardado previo, cuarto inmueble, precio progresivo, copia, recarga y venta verificados.')
}
async function management(p,ctx,url){
 await p.addInitScript(()=>{window.clock=1800000000000;Date.now=()=>window.clock})
 await p.goto(url)
 await p.evaluate(()=>{
   mode=0;newLevel=1;fresh();dialog.close();openTab(2)
   if(marks.length!==21||marks.some(([,,,test])=>test(s)))throw Error('Logro prematuro')
   if(props.length!==22||categories.length!==8)throw Error('Catálogo')
 })
 for(const width of [320,360,390,768,1200]){
   await p.setViewportSize({width,height:740})
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth===innerWidth&&[...document.querySelectorAll('.catalog article')].every(x=>x.scrollWidth<=x.clientWidth)))
 }
 await p.selectOption('#category','Formación')
 assert.equal(await p.locator('.catalog article').count(),1)
 await p.evaluate(()=>{
   s.money=45500
   buy(18);buy(17);work(10)
   if(powerTotals().soldiers!==6||s.course)throw Error('Academia')
   home();mode=1;fresh();dialog.close();home()
   clock+=600000;mode=0;resume()
 })
 assert.ok(await p.locator('#activity').evaluate(el=>el.open))
 const result=await p.evaluate(()=>[s.money,s.activity,s.total])
 assert.equal(result[0],45500-400-1250+10*(140+40))
 assert.ok(result[1].earned.includes('graduates'))
 assert.equal(result[1].soldiersReady,60)
 await p.evaluate(()=>{home();mode=1;resume()})
 assert.deepEqual(await p.evaluate(()=>[s.money,s.activity.soldiersReady,s.activity.rents]),[2200,0,0])
 await p.evaluate(()=>{home();mode=0;resume();collectTroops();collectTroops();home()})
 await p.reload()
 await p.click('#continueWorld')
 assert.deepEqual(await p.evaluate(()=>[s.money,s.total,s.graduated]),[result[0],160,60])
 await p.evaluate(()=>{
   clock=s.last;s.money=49000;save();leavePage();clock+=600000;wakePage();wakePage()
   if(!s.activity.earned.includes('finance')||s.money!==50800)throw Error('Ausencia '+s.money)
   openTab(2)
   for(let kind=0;kind<props.length;kind++){
     const before=s.money
     s.money+=50000
     buy(kind);rent(2)
     preview(2)
     if(!$('#applyPlan'))throw Error('Sin presupuesto')
     dialog.close()
     if(estateZone().props[2].level!==1)throw Error('Cancelar')
     preview(2);$('#applyPlan').click()
     const p=estateZone().props[2]
     if(p.level!==3)throw Error('Máximo')
     const spent=p.invested
     offerSale(2);$('#confirmSale').click()
     if(s.money!==before+50000-spent+Math.floor(.8*spent))throw Error('Venta')
   }
   s.zones[1].owner=1;sel=1;buy(0);rent(0);buy(1);rent(1);buy(3);rent(2)
   s.money=78;preview('world');$('#applyPlan').click()
   if(s.money!==0||estateZone().props[2].level!==2)throw Error('Presupuesto limitado')
   preview('world')
   if($('#applyPlan'))throw Error('Sin saldo')
   dialog.close()
   s.money=20000;preview('world');$('#applyPlan').click()
   if(!awards.perfect||!awards.trader||!awards.graduates)throw Error('Logros')
 })
 await p.click('#settings')
 const [download]=await Promise.all([p.waitForEvent('download'),p.click('#download')])
 const data=fs.readFileSync(await download.path())
 await p.locator('#file').setInputFiles({name:'activity.json',mimeType:'application/json',buffer:data})
 await p.locator('#importList input[value="0"]').check()
 await p.click('#confirmImport');await p.click('#continueWorld')
 assert.ok(await p.evaluate(()=>s.graduated>=120))
 console.log('22 tipos, ventas, presupuestos, formación automática, ausencias independientes y restauración verificados.')
}

async function economicJourney(p,ctx,url){
 await p.goto(url)
 await p.evaluate(async()=>{
   let t=Date.now()
   Date.now=()=>t
   const check=(x,label)=>{if(!x)throw Error(label+' en '+stage(s))}
   mode=3;fresh();dialog.close()
   const earn=n=>{t+=Math.ceil(Math.max(0,n-s.money)*60000/rate())+1;settle()}
   let last={cash:0,rent:0}
   for(let n=1;n<=40;n++){
     const goal=targets(s)
     check(goal.cash>last.cash&&goal.rent>last.rent,'Escala')
     last=goal
     for(let i=0;i<goal.territories;i++)s.zones[i].owner=1
     const gens=Math.ceil(goal.leases*24/180)
     earn(3*(goal.leases*propertyCost(7)+gens*propertyCost(16))+goal.cash)
     for(let j=0;j<goal.leases;j++){sel=Math.floor(j/3);buy(7);rent(j%3)}
     for(let j=0;j<gens;j++){const k=goal.leases+j;sel=Math.floor(k/3);buy(16)}
     check(!eligible(),'Requisitos de nivel')
     preview('world');$('#applyPlan').click()
     check(eligible(),'Meta alcanzable')
     if(n===2){
       chooseEstate(0);estateSector=4;buy(3);rent(0);chooseEstate(-1);sel=4;buy(4)
       const a=s.past[0].zones[4].props[0],b=s.zones[4].props[0]
       const before=s.money
       preview('all');$('#applyPlan').click()
       check(a.level===3&&b.level===3&&before-s.money===a.invested+b.invested-propertyCost(3,odysseyRules[0])-propertyCost(4),'Tarifas locales')
       earn(goal.cash)
     }
     mission();economicWin()
     check(s.outcome==='economic','Victoria')
     if(n<40){
       earn(rules().shuttle)
       buyShuttle();confirmTrip();nextWorld();dialog.close()
     }
     if(n%4===0)await new Promise(r=>setTimeout(r,0))
   }
   check(awards.network&&awards.galaxy&&!awards.ultimate,'Logros de Odisea')
   const g=structuredClone(s)
   g.stats.treaties=5;g.stats.joined=1;g.stats.repelled=10;g.stats.sales=10
   g.peak=1000;g.workers=100;g.total=100;g.dual=true;g.outcome='military';g.graduated=100
   g.zones.forEach(z=>z.owner=1)
   for(const [i,k] of [0,1,9,12,20].entries())g.zones[i].props[0].kind=k
   for(const [id,,,test] of marks)check(test(g),id)
 })
 await p.click('#settings')
 await Promise.all([p.waitForEvent('download'),p.click('#download')])
 console.log('Objetivos económicos alcanzables en los 40 mundos y condiciones de los 21 logros verificadas.')
}
