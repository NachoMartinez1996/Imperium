const assert = require('node:assert/strict')
module.exports = async function testProfiles({ browser, db, url, sdk, errors }) {
  const tabs = []
  const profile = 'syncOwner'
  async function device(width) {
    const p = await browser.newPage({ viewport: { width, height: 780 }, serviceWorkers: 'block' })
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'warning') console.log(m.text().slice(0, 180))
    })
    p.setDefaultTimeout(12000)
    tabs.push(p)
    await p.addInitScript((uid) => (window.person = uid), profile)
    await p.route('https://www.gstatic.com/firebasejs/13.5.1/**', (route) =>
      route.fulfill({
        body: route.request().url().endsWith('firebase-app.js') ? sdk : 'export {}',
        contentType: 'application/javascript',
        headers: { 'access-control-allow-origin': '*' },
      }),
    )
    await p.goto(url)
    return p
  }
  const ready = (p) =>
    p.waitForFunction(() => document.getElementById('cloudState')?.textContent === '☁ Sincronizado')
  const loaded = (p) => p.waitForFunction(() => slots.filter(Boolean).length === 4)
  const offline = async (p) => {
    await p.evaluate(async () => {
      const { db, f } = await imperiumCloud.connect()
      await f.disableNetwork(db)
    })
    await p.context().setOffline(true)
  }
  const online = async (p) => {
    await p.context().setOffline(false)
    await p.evaluate(async () => {
      const { db, f } = await imperiumCloud.connect()
      await f.enableNetwork(db)
    })
  }
  const choose = async (p, local) => {
    await p.waitForFunction(() => document.querySelector('#cloudState').textContent.includes('Elegí'))
    await p.click('#cloudOpen')
    await p.click('#conflicts article button:' + (local ? 'first' : 'last') + '-of-type')
    await ready(p)
    await p.click('#closeCloud')
  }
  try {
    const a = await device(350)
    await a.evaluate(() => {
      for (let i = 0; i < 4; i++) {
        mode = i
        newLevel = 1
        fresh()
        dialog.close()
        if (i === 0) {
          s.money = 55000
          sel = 0
          tab = 2
          draw()
          buy(18)
          buy(17)
          buy(21)
          confirmExpansion();document.querySelector('#confirmExpansion').click()
          buy(0)
          work(10)
        }
        home()
      }
      const old = JSON.parse(localStorage.getItem('imperium.campaign.1'))
      delete old.revision
      localStorage.setItem('imperium.campaign.1', JSON.stringify(old))
      refreshSlot(1)
      $('#appearance').value = 'dark'
      $('#appearance').onchange()
      $('#volume').value = 45
      $('#volume').oninput()
    })
    await a.click('#cloudOpen')
    await a.click('#linkGuest')
    await ready(a)
    await loaded(a)
    const first = (await db.doc('mpUsers/' + profile + '/solo/0').get()).data()
    assert.equal(JSON.parse(first.data).workers, 10)
    assert.equal(JSON.parse(first.data).zones[0].plots,4)
    assert.equal(JSON.parse(first.data).zones[0].props.length,4)
    assert.ok(await a.evaluate(() => !!localStorage.getItem('imperium.campaign.0')))
    assert.ok(
      await a.evaluate(
        () =>
          slots[1].revision === 2 && !JSON.parse(localStorage.getItem('imperium.campaign.1')).revision,
      ),
    )
    const b = await device(1050)
    await b.click('#cloudOpen')
    await loaded(b)
    await ready(b)
    assert.deepEqual(
      await b.evaluate(() => [
        slots[0].zones[0].props[0].kind,
        slots[0].zones[0].props[1].kind,
        slots[0].workers,
        slots[0].zones[0].plots,
        slots[0].zones[0].props.length,
        !!awards.finance,
        $('#appearance').value,
        $('#volume').value,
      ]),
      [18,17,10,4,4,true,'dark','45'],
    )
    await b.evaluate(() => {
      mode = 0
      resume()
      work(5)
      home()
    })
    await ready(b)
    await a.waitForFunction(() => slots[0].workers === 15)
    await ready(a)
    await offline(a)
    await a.evaluate(() => {
      mode = 0
      resume()
      work(3)
      home()
    })
    await b.evaluate(() => {
      mode = 0
      resume()
      work(6)
      home()
    })
    await ready(b)
    await online(a)
    await choose(a, true)
    await b.waitForFunction(() => slots[0].workers === 18)
    const copies = await db.collection('mpUsers/' + profile + '/recovery').get()
    assert.equal(copies.size, 1)
    assert.equal(JSON.parse(copies.docs[0].data().data).workers, 21)
    await ready(b)
    await offline(b)
    await b.evaluate(() => {
      mode = 0
      resume()
      work(1)
      home()
    })
    await a.evaluate(() => {
      mode = 0
      resume()
      work(10)
      home()
    })
    await ready(a)
    await online(b)
    await choose(b, false)
    assert.equal(await b.evaluate(() => slots[0].workers), 28)
    assert.equal((await db.collection('mpUsers/' + profile + '/recovery').get()).size, 2)
    await b.reload()
    await ready(b)
    assert.equal(await b.evaluate(() => slots[0].workers), 28)
    await b.evaluate(()=>{chooseWorld(2);abandonCampaign();document.querySelector('#confirmAbandonWorld').click()})
    await ready(b)
    await a.waitForFunction(()=>!!slots[2]?.abandoned)
    await ready(a)
    assert.ok(await a.evaluate(()=>!produces(slots[2])&&slots[0].workers===28))
    const abandoned=(await db.doc('mpUsers/'+profile+'/solo/2').get()).data()
    assert.ok(JSON.parse(abandoned.data).abandoned)
    await b.click('#trophies')
    assert.equal(
      await b.locator('#honorList article').count(),
      Object.keys(require('../badges.js').goals).length,
    )
    await b.evaluate(() => dialog.close())
    await b.click('#cloudOpen')
    await b.click('#recoveryList')
    await b.waitForSelector('#recoveryItems button')
    const downloaded = b.waitForEvent('download')
    await b.click('#recoveryItems button:first-child')
    const file = JSON.parse(require('node:fs').readFileSync(await (await downloaded).path(), 'utf8'))
    assert.equal(file.campaigns[0].workers, 19)
    await b.click('#signOut')
    await b.waitForFunction(
      () =>
        typeof slots !== 'undefined' &&
        !localStorage.getItem('imperium.profile.current') &&
        !slots.some(Boolean),
    )
    assert.deepEqual(errors, [])
    console.log(
      'OK • Migración 4 campañas, preferencias, logros, cambio de equipo, dos conflictos offline, recuperación y aislamiento al salir',
    )
  } catch (e) {
    for (const p of tabs)
      console.log(
        await p
          .evaluate(() => [
            $('#cloudStrip')?.innerText,
            $('#cloudPanel')?.innerText,
            slots.map((g) => g?.workers),
            vault.uid,
          ])
          .catch(() => []),
      )
    throw e
  }
}
