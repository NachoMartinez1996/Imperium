// Navegadores independientes, SDK real contra el emulador y dos identidades simuladas.
const { chromium } = require('playwright-core')
const { buildSync } = require('esbuild')
const http = require('node:http'),
  fs = require('node:fs'),
  assert = require('node:assert/strict')
const { initializeApp } = require('firebase-admin/app')
const { getFirestore } = require('firebase-admin/firestore')
assert.match(process.env.FIRESTORE_EMULATOR_HOST || '', /^127\.0\.0\.1:8080$/)
const sdk = buildSync({
  stdin: {
    contents: `
 import {getFirestore as read,connectFirestoreEmulator} from 'firebase/firestore'
 export * from 'firebase/firestore'
 export function getFirestore(app){
 const db=read(app)
 connectFirestoreEmulator(db,'127.0.0.1',8080,{mockUserToken:{sub:window.person,email_verified:true,firebase:{sign_in_provider:'google.com'}}})
 return db}
 import {initializeApp as init} from 'firebase/app'
 export function initializeApp(){return init({projectId:'demo-imperium',apiKey:'demo'})}
 export function getAuth(){return {}}
 export function signOut(a){a.cb(null)}
 export function onAuthStateChanged(a,fn){a.cb=fn;fn({uid:window.person});return ()=>{}}
 `,
    resolveDir: __dirname,
  },
  bundle: true,
  format: 'esm',
  write: false,
}).outputFiles[0].text
const server = http.createServer((req, res) => {
  const file = req.url === '/' ? 'index.html' : req.url.slice(1).split('?')[0]
  if (!/^[\w.-]+$/.test(file) || !fs.existsSync(__dirname + '/../' + file)) {
    res.writeHead(404)
    return res.end()
  }
  res.writeHead(200, {
    'content-type': file.endsWith('js')
      ? 'application/javascript'
      : file.endsWith('css')
        ? 'text/css'
        : 'text/html; charset=utf-8',
  })
  res.end(fs.readFileSync(__dirname + '/../' + file))
})
async function run() {
  const db = getFirestore(initializeApp({ projectId: 'demo-imperium' }))
  const names = process.env.IMPERIUM_PRIVATE_TEST
    ? ['privateMobileA', 'privateMobileB']
    : ['mobileA', 'mobileB']

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const url = 'http://127.0.0.1:' + server.address().port + '/'
  const b = await chromium.launch({ executablePath: process.env.IMPERIUM_CHROME })
  const pages = [],
    errors = []
  try {
    if (!process.env.IMPERIUM_PRIVATE_TEST)
      await require('./sync-test.cjs')({ browser: b, db, url, sdk, errors })
    for (const [i, name] of names.entries()) {
      const p = await b.newPage({
        viewport: { width: i ? 320 : 390, height: 800 },
        serviceWorkers: 'block',
      })
      p.setDefaultTimeout(8500)
      p.on('pageerror', (e) => errors.push(e.message))
      await p.addInitScript((x) => (window.person = x), name)
      await p.route('https://www.gstatic.com/firebasejs/13.5.1/**', (route) =>
        route.fulfill({
          body: route.request().url().endsWith('firebase-app.js') ? sdk : 'export {}',
          contentType: 'application/javascript',
          headers: { 'access-control-allow-origin': '*' },
        }),
      )
      pages.push(p)
    }
    const [a, c] = pages
    await a.goto(url)
    await a.click('#openDuel')
    await a.click('[data-act="new"]')
    assert.equal(await a.inputValue('#duel [name=clock]'), 'turn')
    await a.fill('#duel [name=name]', 'Norte')
    await a.uncheck('#duel [name=events]')
    assert.equal(await a.locator('#duel [name=arbiter]').count(), 0)
    await a.click('#duel form button')
    const link = await a.inputValue('#duel [readonly]')
    assert.match(link, /#duelo=[a-f0-9]{24}$/)
    assert.equal(await a.locator('.mpQR svg').count(), 1)
    await c.goto(link)
    assert.equal(await c.inputValue('#duel [name=code]'), link.split('#duelo=')[1])
    assert.equal(await c.locator('#duel [name=name]').count(), 1)
    assert.equal(await c.locator('#duel [name=sigil] option').count(), 8)
    assert.equal(await c.locator('#duel [name=color]').count(), 1)
    await c.fill('#duel [name=name]', 'Sur')
    await c.selectOption('#duel [name=sigil]', '◆')
    await c.locator('#duel [name=color]').evaluate(el => { el.value = '#b874ec'; el.dispatchEvent(new Event('input',{bubbles:true})) })
    await c.click('#duel form button')
    await c.waitForSelector('.mpMap')
    const stored = JSON.parse((await db.doc('privateGames/' + link.split('#duelo=')[1]).get()).data().state)
    assert.equal(stored.o.power,true)
    assert.equal(stored.o.fog,true)
    assert.equal(stored.players[1].name, 'Sur')
    assert.equal(stored.players[1].sigil, '◆')
    assert.equal(stored.players[1].color, '#b874ec')
    for (const p of pages) {
      await p.waitForSelector('.mpMap')
      assert.equal(await p.locator('.campaignNav button').count(),3)
      assert.equal(await p.locator('.campaignActions button').count(),4)
      assert.equal(await p.locator('.campaignStats [data-resource]').count(),5)
      assert.match(await p.locator('.campaignStats').innerText(),/Dominio[\s\S]*1\/15/i)
      assert.equal(await p.locator('.campaignMap svg g[data-act=sector] text').count(),15)
      const normal=await p.locator('.campaignMap svg').boundingBox()
      await p.click('[data-act=zoomMap]')
      assert.ok((await p.locator('.campaignMap svg').boundingBox()).width>normal.width)
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
      await p.click('[data-act=zoomMap]')
      if (process.env.MP_SCREEN)
        await p.screenshot({ path: process.env.MP_SCREEN + pages.indexOf(p) + '.png', fullPage: true })
      for (let n = 0; n < 6; n++) {
        await p.click('[data-act="page"][data-value="' + n + '"]')
        if(n===4)assert.ok(await p.locator('#duel .objective progress').count()>=5)
        if(n===5)assert.ok(await p.locator('#duel dl').count()>=2)
        assert.ok(
          await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          'Desborde en panel ' + n,
        )
      }
    }
    const page = (p, n) => p.click('[data-act="page"][data-value="' + n + '"]')
    await page(a, 3)
    await page(c, 3)
    await a.click('[data-form=propose] button')
    await c.click('[data-act=accept]')
    await a.waitForFunction(() => document.querySelector('.mpStats b').textContent === '700')
    await a.waitForTimeout(450)
    if (process.env.IMPERIUM_PRIVATE_TEST) await c.context().setOffline(true)
    await a.click('[data-act=end]')
    if (process.env.IMPERIUM_PRIVATE_TEST) {
      await a.waitForFunction(() =>
        document.querySelector('.turnCard')?.textContent.includes('Turno de Sur'),
      )
      await c.context().setOffline(false)
      await c.reload()
      await c.click('#openDuel')
      await c.click('[data-act=open]')
    }
    await c.waitForSelector('[data-act=end]:enabled')
    await c.waitForSelector('#turnAlert:visible')
    await c.waitForFunction(
      () =>
        accountHonors &&
        JSON.parse(
          vault.getItem(
            'imperium.privateHonors',
          ),
        )?.pledge?.at,
    )
    assert.match(await c.locator('.turnCard').innerText(), /Tu turno/)
    await page(c, 5)
    await c.click('[data-act=honors]')
    await c.selectOption('#honorCategory', 'Diplomacia')
    assert.match(
      await c.locator('#honorList').innerText(),
      /En línea · Privado/i,
    )
    await c.evaluate(() => dialog.close())
    await page(c, 1)
    assert.match(await c.locator('#mpArmyTotal').textContent(), /100 soldados/)
    assert.match(await c.locator('#mpForces .forces').innerText(), /En armas\s*100[\s\S]*Trabajando\s*0/)
    await c.locator('#duel [data-act=policy]').scrollIntoViewIfNeeded()
    const sticky=await c.locator('.mpResourceBar').boundingBox()
    assert.ok(sticky.y>=-1&&sticky.y<10&&sticky.height<200,'Resumen visible al desplazarse')
    await c.fill('[name=mobilize]', '101')
    assert.ok(await c.locator('[data-act=work]').isDisabled())
    await c.fill('[name=mobilize]', '12')
    await c.click('[data-act=work]')
    await c.waitForFunction(()=>document.querySelectorAll('.mpStats b')[1].textContent==='88')
    assert.match(await c.locator('#mpArmyTotal').textContent(), /100 soldados/)
    assert.equal(await c.inputValue('[name=mobilize]'),'12')
    assert.match(await c.locator('#mpForces .forces').innerText(), /Trabajando\s*12/)
    await c.click('[data-act=recallAll]')
    await c.waitForFunction(()=>document.querySelectorAll('.mpStats b')[1].textContent==='100')
    await c.fill('[name=units]', '5')
    await c.waitForTimeout(450)
    await c.click('[data-act=recruit]')
    await c.waitForFunction(() => document.querySelectorAll('.mpStats b')[1].textContent === '105')
    assert.match(await c.locator('#mpArmyTotal').textContent(), /105 soldados/)
    await page(c,2)
    assert.equal(await c.locator('#duel .catalog article').count(),22)
    for(const [category,count] of [['Vivienda',4],['Comercio',4],['Energía',5],['Turismo',3],['Industria',3],['Formación',1],['Finanzas',1],['Investigación',1]]){
      await c.selectOption('#mpCategory',category)
      assert.equal(await c.locator('#duel .catalog article').count(),count)
      assert.ok(await c.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('#duel .catalog article')].every(el=>el.scrollWidth<=el.clientWidth)))
    }
    await c.selectOption('#mpCategory','Energía')
    assert.match(await c.locator('#duel .catalog article').first().innerText(),/Planta solar[\s\S]*N1[\s\S]*N2[\s\S]*N3/)
    await c.evaluate(()=>document.documentElement.dataset.theme='light')
    assert.ok(await c.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    await c.evaluate(()=>document.documentElement.dataset.theme='dark')
    await c.click('[data-act=buildCatalog][data-value="18"]')
    await c.click('#confirmMPPower')
    await c.waitForFunction(()=>document.querySelector('#duel .powerStatus').textContent.includes('12 disponibles'))
    assert.equal(await c.inputValue('#mpCategory'),'Energía')
    assert.match(await c.locator('#duel .owned').innerText(),/Planta solar/)
    for(let n=0;n<3;n++){
      await c.waitForTimeout(350)
      await c.click('[data-act=end]')
      await a.waitForSelector('[data-act=end]:enabled')
      await a.waitForTimeout(350)
      await a.click('[data-act=end]')
      await c.waitForSelector('[data-act=end]:enabled')
    }
    await c.locator('[data-act=expandPreview]').click()
    await c.click('#confirmMPExpansion')
    await c.waitForFunction(()=>document.querySelector('#duel .plotExpansion')?.textContent.includes('3.000'))
    assert.match(await c.locator('#duel h2').allTextContents().then(x=>x.join(' ')),/1 de 4 terrenos/)

    await c.reload()
    await c.click('#openDuel')
    await c.click('[data-act=open]')
    await c.waitForSelector('.mpMap')
    assert.equal(await c.locator('.mpStats b').nth(1).textContent(), '105')
    assert.match(await c.locator('#duel .powerStatus').textContent(),/12 disponibles/)
    await page(c,2)
    assert.match(await c.locator('#duel h2').allTextContents().then(x=>x.join(' ')),/1 de 4 terrenos/)
    const gameDoc=db.doc('privateGames/'+link.split('#duelo=')[1])
    const saleBefore=JSON.parse((await gameDoc.get()).data().state)
    await c.click('[data-act=sell]')
    assert.match(await c.locator('#gameDialog').innerText(),/¿Vender Planta solar[\s\S]*320 monedas[\s\S]*capacidad instalada/)
    assert.equal(await c.evaluate(()=>document.activeElement.textContent),'Cancelar')
    await c.click('#gameDialog button:last-child')
    assert.deepEqual(JSON.parse((await gameDoc.get()).data().state).worlds,saleBefore.worlds)
    await c.click('[data-act=sell]')
    await c.click('#confirmSale')
    await c.waitForFunction(()=>document.querySelector('#duel .powerStatus').textContent.includes('4 disponibles')&&!document.querySelector('#duel .owned'))
    const saleAfter=JSON.parse((await gameDoc.get()).data().state)
    assert.equal(saleAfter.players[1].money,saleBefore.players[1].money+320)
    assert.equal(saleAfter.worlds[1].zones.find(z=>z.owner===1).plots,4)
    await c.click('[data-act=abandonMatch]')
    await c.click('#gameDialog>button:last-child')
    assert.equal(JSON.parse((await gameDoc.get()).data().state).state,'active')
    await c.click('[data-act=abandonMatch]')
    await c.click('#confirmAbandonMatch')
    await c.waitForFunction(()=>document.querySelector('#duel').textContent.includes('Abandonaste la partida'))
    await a.waitForFunction(()=>document.querySelector('#duel').textContent.includes('El otro jugador abandonó'))
    const abandoned=JSON.parse((await gameDoc.get()).data().state)
    assert.equal(abandoned.result.winner,0)
    assert.equal(abandoned.state,'active')
    assert.equal(abandoned.players[1].withdrawn.disposition,'garrison')
    await a.click('[data-act=abandonMatch]')
    await a.check('#gameDialog [value=empty]')
    await a.click('#confirmAbandonMatch')
    await a.waitForFunction(()=>document.querySelector('#duel').textContent.includes('Abandonaste la partida'))
    const closed=JSON.parse((await gameDoc.get()).data().state)
    assert.equal(closed.state,'finished')
    assert.equal(closed.result.winner,0)
    assert.equal(closed.players[0].withdrawn.disposition,'empty')
    await c.click('[data-act=lobby]')
    await c.click('[data-act=history]')
    assert.match(await c.locator('#duel').innerText(),/Abandonada [·•] Abandono/)
    await c.click('[data-act=lobby]')
    await c.click('[data-act=new]')
    await c.fill('#duel [name=name]','Cancelar')
    await c.click('#duel form button')
    const cancelledLink=await c.inputValue('#duel [readonly]')
    await c.click('[data-act=abandonMatch]')
    await c.click('#confirmAbandonMatch')
    await c.waitForFunction(()=>document.querySelector('#duel').textContent.includes('Invitación cancelada'))
    const cancelled=await db.doc('privateGames/'+cancelledLink.split('#duelo=')[1]).get()
    assert.equal(JSON.parse(cancelled.data().state).state,'cancelled')
    await c.click('[data-act=exit]')
    await c.evaluate(() => {
      window.clock = Date.now()
      Date.now = () => clock
      mode = 0
      newLevel = 1
      fresh()
      dialog.close()
      sel = 0
      tab = 2
      draw()
      s.money = 40000
      buy(18)
      buy(17)
      home()
      clock += 900000
      resume()
    })
    assert.deepEqual(
      await c.evaluate(() => [s.total, s.graduated, s.course, s.activity.soldiersReady]),
      [190,90,undefined,90],
    )
    assert.deepEqual(errors, [])
    console.log(
      'OK • Dos celulares simulados, invitación, QR, transferencia, turnos, reclutamiento, recarga y academia local',
    )
  } catch (e) {
    console.error(errors)
    for (const p of pages) console.error((await p.locator('#duel').innerText()).slice(0, 550))
    throw e
  } finally {
    await b.close()
    server.close()
    await db.terminate()
  }
}
run().catch((e) => {
  console.error(e)
  process.exit(1)
})
