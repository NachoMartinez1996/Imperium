const assert = require('node:assert/strict')
const fs = require('node:fs')
const { initializeTestEnvironment, assertFails } = require('@firebase/rules-unit-testing')
const f = require('firebase/firestore')
const { initializeApp } = require('firebase-admin/app')
const { getFirestore } = require('firebase-admin/firestore')
const { client, engine } = require('../private.js')
const projectId = 'demo-imperium'
assert.match(process.env.FIRESTORE_EMULATOR_HOST || '', /^127\.0\.0\.1:8080$/)
async function test() {
  const env = await initializeTestEnvironment({
    projectId,
    firestore: {
      host: '127.0.0.1',
      port: 8080,
      rules: fs.readFileSync(__dirname + '/../firestore.rules', 'utf8'),
    },
  })
  const admin = getFirestore(initializeApp({ projectId }))
  const db = (uid) =>
    env
      .authenticatedContext(uid, { email_verified: true, firebase: { sign_in_provider: 'google.com' } })
      .firestore()
  const A = db('privateA'),
    B = db('privateB'),
    C = db('privateC'),
    D = db('privateD'),
    a = client(f, A, 'privateA'),
    b = client(f, B, 'privateB'),
    c = client(f, C, 'privateC')
  const profile = { name: 'Norte', color: '#228866', sigil: '★' },
    rival = { name: 'Sur', color: '#ff1100', sigil: '♜' }
  const opts = {
    kind: 'duel',
    mode: 0,
    level: 1,
    clock: 'turn',
    goal: 'both',
    limit: 0,
    ai: false,
    events: false,
  }
  const load = async (id) => JSON.parse((await admin.doc('privateGames/' + id).get()).data().state)
  const make = async (o = {}) => (await a.send({ type: 'create', o: { ...opts, ...o }, ...profile })).id
  const order = (p, id, g, type, extra = {}) => p.send({ match: id, rev: g.rev, type, ...extra })
  const r = (d, id) => f.doc(d, 'privateGames', id)
  try {
    const id = await make()
    let waitingGame = await load(id)
    await order(a, id, waitingGame, 'color', { color: '#1177cc' })
    waitingGame = await load(id)
    assert.equal(waitingGame.players[0].color, '#1177cc')
    const quota = await admin.doc('privateQuota/privateA').get()
    assert.equal(quota.data().count, 1)
    await assertFails(f.setDoc(f.doc(A, 'privateQuota/privateA'), { count: 0 }, { merge: true }))
    assert.match(id, /^[a-f0-9]{24}$/)
    await assertFails(f.getDocs(f.collection(C, 'privateGames')))
    await assertFails(f.getDoc(r(env.unauthenticatedContext().firestore(), id)))
    const joining = await Promise.allSettled([
      b.send({ type: 'join', match: id, ...rival }),
      c.send({ type: 'join', match: id, ...rival }),
    ])
    assert.equal(joining.filter((x) => x.status === 'fulfilled').length, 1)
    const g0 = await load(id),
      other = g0.users[1] === 'privateB' ? b : c,
      outsider = g0.users[1] === 'privateB' ? C : B
    await assertFails(f.getDoc(r(outsider, id)))
    await assertFails(f.getDocs(f.collection(r(outsider, id), 'history')))
    await assertFails(f.setDoc(r(outsider, id), { users: ['privateA', 'privateD'] }, { merge: true }))
    await assertFails(f.setDoc(f.doc(A, 'privateClock/privateA'), { at: f.Timestamp.fromMillis(1) }))
    await assertFails(f.getDoc(f.doc(D, 'privateClock/privateA')))
    await assertFails(f.setDoc(r(A, id), { rev: 3 }, { merge: true })) // Sin fecha ni historial atómico.
    const res = await Promise.allSettled([
      order(a, id, g0, 'recruit', { n: 5 }),
      order(a, id, g0, 'recruit', { n: 5 }),
    ])
    assert.equal(res.filter((x) => x.status === 'fulfilled').length, 1)
    let g = await load(id)
    const firstColor = g.players[0].color, secondColor = g.players[1].color
    await order(other, id, g, 'color', { color: '#00aabb' })
    g = await load(id)
    assert.equal(g.players[1].color, '#00aabb')
    assert.equal(g.turn, 0) // Cambiar el color no consume el turno.
    await order(a, id, g, 'color', { color: secondColor })
    g = await load(id)
    assert.equal(g.players[0].color, secondColor)
    await order(other, id, g, 'color', { color: firstColor })
    g = await load(id)
    assert.equal(g.players[1].color, firstColor) // El color liberado queda disponible para el rival.
    assert.equal(g.turn, 0)
    const duplicate = await order(other, id, g, 'color', { color: g.players[0].color })
    assert.match(duplicate.error, /color/i)
    assert.equal(g.players[0].army, 105)
    assert.equal(g.players[0].money, 800 - 5 * engine.economy(g, 0).unit)
    assert.ok(g.rev >= g0.rev + 1) // Las órdenes de color también generan revisiones.
    assert.ok((await order(other, id, g, 'recruit', { n: 1 })).error)
    await order(a, id, g, 'end')
    g = await load(id)
    assert.equal(g.turn, 1)
    assert.equal(g.round, 1)
    await assert.rejects(() => order(a, id, g0, 'end'))
    // La producción por turnos no depende del tiempo real.
    const before = g.players[0].money
    await order(other, id, g, 'catchup')
    assert.equal((await load(id)).players[0].money, before)
    await order(other, id, g, 'end')
    g = await load(id)
    assert.equal(g.turn, 0)
    assert.equal(g.round, 2)
    assert.ok(g.players[0].money > before)
    const price = g.players[0].money
    await order(a, id, g, 'propose', {
      kind: 'Dinero',
      term: 3,
      interest: 0,
      zone: 0,
      dest: 0,
      item: 0,
      price: 100,
      buy: false,
    })
    g = await load(id)
    const offer = g.offers[0].id
    const received = await Promise.allSettled([
      order(other, id, g, 'accept', { id: offer }),
      order(other, id, g, 'accept', { id: offer }),
    ])
    assert.equal(received.filter((x) => x.status === 'fulfilled').length, 1)
    g = await load(id)
    assert.equal(g.players[0].money, price - 100)
    assert.equal(g.offers.length, 0)
    await assertFails(f.setDoc(f.doc(A, 'mpUsers/privateA/matches/' + id), { honors: { fire: 1 } }))
    const pages = await f.getDocs(f.collection(r(A, id), 'history'))
    assert.equal(pages.size, g.rev)
    await assertFails(f.setDoc(f.doc(r(A, id), 'history', '1'), { json: '[]' }, { merge: true }))
    assert.equal(
      (
        await f.getDocs(
          f.query(f.collection(A, 'privateGames'), f.where('users', 'array-contains', 'privateA')),
        )
      ).size,
      1,
    )
    // Una partida de tiempo real se recupera usando la hora de Firestore, sin ningún servicio.
    const live = await make({ clock: 'live' })
    await b.send({ type: 'join', match: live, ...rival })
    let prior = await load(live)
    const earlier = Date.now() - 3 * engine.STEP - 1500
    prior.at = earlier
    prior.next = earlier + engine.STEP
    await admin.doc('privateGames/' + live).update({ state: JSON.stringify(prior) })
    await order(b, live, prior, 'catchup')
    let later = await load(live)
    assert.ok(later.round >= 4)
    assert.ok(later.players[0].money > 800)
    assert.ok(later.at >= earlier + 3 * engine.STEP)
    // Ataque diferido vencido estando fuera y turno con plazo.
    const delay = await make({ clock: 'delay', hours: 1 })
    await b.send({ type: 'join', match: delay, ...rival })
    prior = await load(delay)
    prior.at = Date.now() - 3605000
    prior.next = prior.at + engine.STEP
    prior.worlds[1].zones[1].owner = 1
    prior.players[0].army = 500
    prior.players[1].army = 70
    engine.command(prior, 0, { type: 'attack', zone: 1, n: 200, offer: false })
    await admin.doc('privateGames/' + delay).update({ state: JSON.stringify(prior) })
    await order(b, delay, prior, 'catchup')
    later = await load(delay)
    assert.equal(later.pending.length, 0)
    assert.equal(later.worlds[1].zones[1].owner, 0)
    assert.equal(later.players[0].army, 430)
    const timed = await make({ turnHours: 1 })
    await b.send({ type: 'join', match: timed, ...rival })
    prior = await load(timed)
    prior.turnEnd = Date.now() - 5000
    prior.at = prior.turnEnd - 3600000
    await admin.doc('privateGames/' + timed).update({ state: JSON.stringify(prior) })
    await order(b, timed, prior, 'catchup')
    later = await load(timed)
    assert.equal(later.result.winner, 1)
    await order(a, timed, later, 'color', { color: '#2299aa' })
    later = await load(timed)
    assert.equal(later.players[0].color, '#2299aa') // También se puede cambiar después del resultado.
    await order(a, timed, later, 'rematch')
    later = await load(timed)
    const rematch = await order(b, timed, later, 'rematch')
    const newG = await load(rematch.id)
    assert.deepEqual(newG.users, ['privateB', 'privateA'])
    assert.equal(newG.previous, timed)
    assert.equal((await load(timed)).rematch, rematch.id)
    const powered = await make({power:true,fog:true})
    await b.send({type:'join',match:powered,...rival})
    let ps=await load(powered)
    const building=await Promise.allSettled([order(a,powered,ps,'build',{zone:0,kind:18}),order(a,powered,ps,'build',{zone:0,kind:18})])
    assert.equal(building.filter(x=>x.status==='fulfilled').length,1)
    ps=await load(powered)
    assert.equal(ps.worlds[1].zones[0].props.length,1)
    assert.equal(ps.players[0].money,400)
    ps.players[0].money=10000
    await admin.doc('privateGames/'+powered).update({state:JSON.stringify(ps)})
    await order(a,powered,ps,'build',{zone:0,kind:17})
    ps=await load(powered)
    await order(a,powered,ps,'end')
    ps=await load(powered)
    const endings=await Promise.allSettled([order(b,powered,ps,'end'),order(b,powered,ps,'end')])
    assert.equal(endings.filter(x=>x.status==='fulfilled').length,1)
    ps=await load(powered)
    assert.equal(ps.players[0].army,130)
    assert.equal(ps.players[0].stats.formed,30)
    const balance=ps.players[0].money
    const expansions=await Promise.allSettled([order(a,powered,ps,'expand',{zone:0}),order(a,powered,ps,'expand',{zone:0})])
    assert.equal(expansions.filter(x=>x.status==='fulfilled').length,1)
    ps=await load(powered)
    assert.equal(ps.worlds[1].zones[0].plots,4)
    assert.equal(ps.players[0].money,balance-750)
    assert.equal(ps.worlds[1].zones[0].props.length,2)

    console.log('OK • Construcción energética y producción por ronda: concurrencia sin duplicaciones')
    const cancelled=await make()
    let waiting=await load(cancelled)
    await order(a,cancelled,waiting,'abandon')
    assert.equal((await load(cancelled)).state,'cancelled')
    await assert.rejects(()=>b.send({type:'join',match:cancelled,...rival}),/Invitación no disponible/)
    const closing=await make()
    await b.send({type:'join',match:closing,...rival})
    const closingGame=await load(closing)
    await order(b,closing,closingGame,'abandon',{disposition:'garrison'})
    const continued=await load(closing)
    assert.equal(continued.result.winner,0)
    assert.equal(continued.state,'active')
    assert.equal(continued.players[1].withdrawn.disposition,'garrison')
    await order(a,closing,continued,'end')
    assert.equal((await load(closing)).turn,0)
    await assert.rejects(()=>order(a,closing,closingGame,'abandon'),/cambió/)
    // La cuota se aplica también si el cliente escribe directamente.
    await admin.doc('privateQuota/privateA').update({ count: 20 })
    await assert.rejects(() => make(), /máximo de 20/)
    console.log(
      'OK • Privadas sin árbitro: código único, carrera de ingreso, permisos, revisiones, transferencias por rondas, historial, recuperación real y defensa vencida, revancha atómica',
    )
  } finally {
    await env.cleanup()
    await admin.terminate()
  }
}
test().catch((e) => {
  console.error(e)
  process.exit(1)
})
