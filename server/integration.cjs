const assert = require('node:assert/strict')
const { initializeTestEnvironment, assertFails } = require('@firebase/rules-unit-testing')
const { doc, getDoc, setDoc, serverTimestamp } = require('firebase/firestore')
const { initializeApp } = require('firebase-admin/app')
const { getFirestore } = require('firebase-admin/firestore')
const { service } = require('./worker.cjs')
const fs = require('node:fs')
const projectId = 'demo-imperium'
assert.match(process.env.FIRESTORE_EMULATOR_HOST || '', /^(localhost|127\.0\.0\.1):8080$/)
async function test() {
  const env = await initializeTestEnvironment({
    projectId,
    firestore: {
      host: '127.0.0.1',
      port: 8080,
      rules: fs.readFileSync(__dirname + '/../firestore.rules', 'utf8'),
    },
  })
  const db = getFirestore(initializeApp({ projectId })),
    sent = [],
    worker = service(db, async (msg) => {
      sent.push(msg)
      return { failureCount: 0 }
    })
  const client = (id) =>
    env
      .authenticatedContext(id, { email_verified: true, firebase: { sign_in_provider: 'google.com' } })
      .firestore()
  const A = client('alpha'),
    B = client('beta'),
    C = client('gamma')
  const send = (c, id, seq, a) =>
    setDoc(doc(c, 'mpOrders', id), {
      seq,
      at: serverTimestamp(),
      pending: true,
      body: JSON.stringify(a),
    })
  const read = async (path) => (await db.doc(path).get()).data()
  const state = async (id) => JSON.parse((await read('mpGames/' + id)).state)
  try {
    await env.clearFirestore()
    await db.doc('mpAccess/blocked').set({ enabled: false })
    await assertFails(send(client('blocked'), 'blocked', 1, {}))
    await assertFails(send(env.unauthenticatedContext().firestore(), 'alpha', 1, {}))
    await assertFails(
      send(env.authenticatedContext('alpha', { email_verified: false }).firestore(), 'alpha', 1, {}),
    )
    const own = 'mpUsers/alpha/solo/0'
    const data = { slot: '0', rev: 1, data: '{}', at: serverTimestamp() }
    await setDoc(doc(A, own), data)
    await assertFails(setDoc(doc(A, own), data))
    await assertFails(setDoc(doc(A, own), { ...data, rev: 3 }))
    await assertFails(getDoc(doc(B, own)))
    await assertFails(setDoc(doc(B, own), { ...data, rev: 2 }))
    await assertFails(setDoc(doc(A, 'mpUsers/alpha/solo/honors'), { ...data, slot: 'honors' }))
    await assertFails(setDoc(doc(A, 'mpUsers/alpha/matches/demo'), { honors: { crown: 1 } }))
    await setDoc(doc(A, 'mpUsers/alpha/recovery/abc'), data)
    await assertFails(setDoc(doc(A, 'mpUsers/alpha/recovery/abc'), data))
    await assertFails(send(A, 'beta', 1, {}))
    await assertFails(setDoc(doc(A, 'mpAccess/alpha'), { enabled: true }))
    await assertFails(
      setDoc(doc(A, 'mpOrders/alpha'), { pending: true, body: '{}', at: new Date(0), seq: 1 }),
    )
    const profile = { name: 'A', color: '#008866', sigil: '★' }
    const o = {
      kind: 'duel',
      mode: 0,
      level: 0,
      clock: 'turn',
      limit: 0,
      goal: 'both',
      events: false,
      ai: false,
    }
    await send(A, 'alpha', 1, { type: 'create', ...profile, o })
    await assertFails(send(A, 'alpha', 2, {}))
    await Promise.all([worker.handle('alpha'), worker.handle('alpha')])
    const match = (await read('mpOrders/alpha')).match
    assert.equal((await db.collection('mpGames').get()).size, 1)
    const secret = 'mpGames/' + match,
      view = 'mpUsers/alpha/matches/' + match + '/view/current'
    await assertFails(getDoc(doc(A, secret)))
    await assertFails(getDoc(doc(C, view)))
    await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), view)))
    await assertFails(setDoc(doc(A, view), { money: 42 }))
    assert.equal(JSON.parse((await getDoc(doc(A, view))).data().json).p.money, 800)
    await send(B, 'beta', 1, { type: 'join', match, ...profile, name: 'B', color: '#4488ff' })
    await worker.handle('beta')
    await assertFails(getDoc(doc(B, view)))
    await send(C, 'gamma', 1, { type: 'recruit', match, n: 50, rev: 2 })
    await worker.handle('gamma')
    assert.ok((await read('mpOrders/gamma')).error)
    await new Promise((r) => setTimeout(r, 400))
    await Promise.all([
      send(A, 'alpha', 2, { match, type: 'recruit', n: 5, rev: 2 }),
      send(B, 'beta', 2, { match, type: 'policy', policy: 'all', rev: 2 }),
    ])
    await Promise.all([worker.handle('alpha'), worker.handle('beta')])
    const g = await state(match)
    assert.equal(g.rev, 3)
    assert.ok(
      (g.players[0].money === 765 && g.players[0].army === 105) ||
        (g.players[0].money === 800 && g.players[1].policy === 'all'),
    )
    await assertFails(send(A, 'alpha', 2, { match, type: 'recruit', n: 5, rev: 3 }))
    assert.equal((await state(match)).rev, 3)
    const token = 'fake-device-token-valid-for-emulation-only'
    const device = 'mpUsers/beta/devices/0'
    await setDoc(doc(B, device), { token, at: serverTimestamp() })
    await assertFails(getDoc(doc(A, device)))
    await assertFails(setDoc(doc(A, 'mpNotices/any'), { uid: 'beta' }))
    const stop = worker.start()
    try {
      await new Promise((r) => setTimeout(r, 400))
      await send(A, 'alpha', 3, { match, type: 'end', rev: 3 })
      for (let k = 0; k < 60 && (await read('mpOrders/alpha')).pending; k++)
        await new Promise((r) => setTimeout(r, 100))
      assert.equal((await state(match)).turn, 1)
      assert.equal((await read('mpUsers/alpha/matches/' + match)).honors.relay.value, 1)
      await worker.backfill()
      for (let k = 0; k < 40 && !sent.length; k++) await new Promise((r) => setTimeout(r, 100))
      assert.deepEqual(
        sent.map((x) => x.tokens),
        [[token]],
      )
      assert.deepEqual(sent[0].data, { imperiumTurn: '1' })
      // Adelantar un vencimiento dentro del emulador y dejar que la escucha trabaje sin clientes.
      const timed = await state(match)
      timed.end = timed.at + 50
      await db.doc(secret).set({ state: JSON.stringify(timed) })
      await db.doc('mpTimers/' + match).set({ due: timed.end })
      for (let t = 0; t < 50 && !(await state(match)).result; t++)
        await new Promise((r) => setTimeout(r, 100))
      assert.equal((await state(match)).result.reason, 'Fin del plazo')
      assert.equal((await db.doc('mpTimers/' + match).get()).exists, false)
      const rev = (await state(match)).rev
      await send(A, 'alpha', 4, { match, type: 'rematch', rev })
      for (let t = 0; t < 50 && (await read('mpOrders/alpha')).pending; t++)
        await new Promise((r) => setTimeout(r, 100))
      await send(B, 'beta', 3, { match, type: 'rematch', rev: rev + 1 })
      for (let t = 0; t < 50 && (await read('mpOrders/beta')).pending; t++)
        await new Promise((r) => setTimeout(r, 100))
      const fresh = (await state(match)).rematch
      assert.ok(fresh && fresh !== match)
      assert.deepEqual((await state(fresh)).users, ['beta', 'alpha'])
      assert.equal((await state(fresh)).result, null)
      assert.equal((await state(match)).result.reason, 'Fin del plazo')
    } finally {
      stop()
    }
    console.log('OK • Reglas, invitación, privacidad, concurrencia, duplicados, temporizador y revancha')
  } finally {
    await env.cleanup()
    await db.terminate()
  }
}
test().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
