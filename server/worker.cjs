const { initializeApp } = require('firebase-admin/app')
const { getFirestore } = require('firebase-admin/firestore')
const { randomBytes } = require('node:crypto')
const { create, join, advance, view, command, nextDue, Invalid } = require('./engine.cjs')

const { record } = require('./honors.cjs')
const code = () => randomBytes(12).toString('hex')
const idOK = (id) => typeof id === 'string' && /^[0-9a-f]{24}$/.test(id)
const parse = (body) => {
  try {
    const a = JSON.parse(body)
    return a && typeof a.type === 'string' ? a : {}
  } catch {
    return {}
  }
}
const stamp = (o) => Math.floor(o.at.toMillis())
const stampId = (n) => String(n).padStart(14, '0')

const notifications = require('./notify.cjs')
function service(
  db,
  send = (message) => require('firebase-admin/messaging').getMessaging().sendEachForMulticast(message),
) {
  const ref = (name, id) => db.collection(name).doc(id)
  const order = (uid) => ref('mpOrders', uid)
  function save(tx, id, g, fresh = false) {
    const batch = g.batch || []
    delete g.batch
    record(g)
    notifications.queueTurn(tx, db, id, g)
    g.rev++
    const data = { state: JSON.stringify(g) }
    if (fresh) tx.create(ref('mpGames', id), data)
    else tx.set(ref('mpGames', id), data)
    const due = nextDue(g)
    if (due) tx.set(ref('mpTimers', id), { due })
    else if (!fresh) tx.delete(ref('mpTimers', id))
    g.users.forEach((uid, i) => {
      const doc = ref('mpUsers', uid).collection('matches').doc(id)
      const v = view(g, i)
      tx.set(doc, {
        at: v.p.withdrawn?.at ?? g.at,
        state: v.p.withdrawn?'finished':g.state,
        kind: g.o.kind,
        clock: g.o.clock,
        name: v.p.name,
        rival: v.rival?.name ?? '',
        round: g.round,
        turn: g.turn === i,
        turnEnd: g.turnEnd ?? null,
        ends: g.end ?? null,
        honors: v.p.honors || {},
        completedAt: v.p.withdrawn?.at ?? g.result?.at ?? null,
        withdrawn:v.p.withdrawn||null,
        result: v.p.withdrawn?'Abandono voluntario':g.state==='cancelled'?'Invitación cancelada':g.result?.reason ?? '',
        ...(g.abandoned?{abandoned:g.abandoned}:{}),
        winner: g.result?.winner ?? null,
        i,
      })
      tx.set(doc.collection('view').doc('current'), { json: JSON.stringify(v) })
      if (batch.length)
        tx.create(doc.collection('history').doc(stampId(g.rev)), {
          rev: g.rev,
          json: JSON.stringify(batch),
        })
    })
  }
  // Los temporizadores y los dos buzones se serializan con la misma transacción.
  async function processOne(uid, idTimer = null) {
    return db.runTransaction(async (tx) => {
      const snap = uid ? await tx.get(order(uid)) : null
      const job = snap?.data()
      if (uid && !job?.pending) return
      const a = parse(job?.body),
        id = idTimer ?? a.match
      const reply = (error = '', match = null) =>
        tx.set(order(uid), { pending: false, seq: job.seq, at: job.at, error, match })
      if (uid && (await tx.get(ref('mpAccess', uid))).data()?.enabled === false)
        return reply('Cuenta sin autorización.')
      if (uid && a.type === 'create') {
        const quota = ref('mpQuota', uid)
        const day = Math.floor(stamp(job) / 86400000),
          counter = (await tx.get(quota)).data()
        const count = counter?.day === day ? counter.count : 0
        if (count >= 20) return reply('Llegaste al máximo de 20 invitaciones diarias.')
        try {
          const g = create(a.o, a, stamp(job)),
            newId = code()
          g.users = [uid]
          tx.set(quota, { day, count: count + 1 })
          save(tx, newId, g, true)
          reply('', newId)
          return
        } catch (e) {
          if (e instanceof Invalid) return reply(e.message)
          throw e
        }
      }
      if (!idOK(id)) return reply('Revisá el código de invitación.')
      const doc = await tx.get(ref('mpGames', id))
      if (!doc.exists) {
        if (uid) reply('Partida no disponible.')
        else tx.delete(ref('mpTimers', id))
        return
      }
      const g = JSON.parse(doc.data().state),
        i = g.users.indexOf(uid)
      if (uid && a.type === 'join') {
        if (i !== -1 || g.state !== 'waiting') return reply('Invitación no disponible.')
        try {
          join(g, a, Math.max(g.at, stamp(job)))
        } catch (e) {
          if (e instanceof Invalid) return reply(e.message)
          throw e
        }
        g.users.push(uid)
        save(tx, id, g)
        reply('', id)
        return
      }
      if (uid && (i < 0 || (g.state === 'waiting' && !['abandon', 'color'].includes(a.type)) || g.state==='cancelled')) return reply('Partida no disponible.')
      const now = uid ? stamp(job) : Math.floor(doc.readTime.toMillis())
      if (!uid && (nextDue(g) === null || nextDue(g) > now)) return
      // Si el servidor estuvo apagado, consumir antes las órdenes recibidas a tiempo.
      for (const other of g.users)
        if (other !== uid) {
          const msg = (await tx.get(order(other))).data()
          if (
            msg?.pending &&
            parse(msg.body).match === id &&
            (stamp(msg) < now || (stamp(msg) === now && (!uid || other < uid)))
          )
            return { first: other }
        }
      if (uid && a.rev !== g.rev)
        return reply('La partida cambió. Revisá el estado actualizado antes de volver a actuar.', id)
      if(uid&&g.players[i].withdrawn)return reply('Ya abandonaste esta partida.',id)
      if (g.state === 'finished'||g.state==='waiting') g.at = Math.max(g.at, now)
      const caughtUp = advance(g, now)
      if (!caughtUp || !uid) {
        save(tx, id, g)
        if (uid) reply('Se recuperó tiempo pendiente. Revisá la partida y repetí tu orden.', id)
        return
      }
      // Una orden inválida no puede dejar pagos, movimientos ni bajas a medio aplicar.
      const next = structuredClone(g)
      let result
      try {
        result = command(next, i, a)
      } catch (e) {
        if (!(e instanceof Invalid)) throw e
        if (g.batch?.length || g.state === 'finished') save(tx, id, g)
        reply(e.message, id)
        return
      }
      if (result === 'rematch') {
        const fresh = create(next.o, next.players[1], now)
        join(fresh, next.players[0], now)
        fresh.users = [...next.users].reverse()
        fresh.previous = id
        next.rematch = code()
        save(tx, next.rematch, fresh, true)
      }
      save(tx, id, next)
      reply('', next.rematch || id)
    })
  }
  async function handle(uid, id) {
    for (let i = 0; i < 5; i++) {
      const r = await processOne(uid, id)
      if (!r?.first) return
      await processOne(r.first)
    }
    throw Error('Cola ocupada')
  }
  function start() {
    const timers = new Map(),
      running = new Set(),
      again = new Set()
    function run(uid, id) {
      const key = uid ? 'u' + uid : 'm' + id
      if (running.has(key)) {
        if (uid) again.add(key)
        return
      }
      running.add(key)
      handle(uid, id)
        .then(() => {
          running.delete(key)
          if (again.delete(key)) run(uid, id)
        })
        .catch((e) => {
          console.error('Reintento del árbitro', e.message)
          setTimeout(() => {
            running.delete(key)
            run(uid, id)
          }, 5000)
        })
    }
    function fail(e) {
      console.error('Se interrumpió la conexión del árbitro', e.message)
      process.exit(1)
    }
    const off3 = notifications.listen(db, send)
    const off4 = notifications.listenPrivate(db, send)
    const off1 = db
      .collection('mpOrders')
      .where('pending', '==', true)
      .onSnapshot((s) => {
        for (const c of s.docChanges()) if (c.type !== 'removed') run(c.doc.id)
      }, fail)
    const off2 = db.collection('mpTimers').onSnapshot((s) => {
      for (const c of s.docChanges()) {
        if (c.type === 'removed') timers.delete(c.doc.id)
        else timers.set(c.doc.id, c.doc.data().due)
      }
    }, fail)
    const interval = setInterval(() => {
      for (const [id, time] of timers)
        if (time <= Date.now()) {
          timers.set(id, Date.now() + 5000)
          run(null, id)
        }
    }, 1000)
    return () => {
      off1()
      off2()
      off3()
      off4()
      clearInterval(interval)
    }
  }
  // Recuperar también logros de partidas 2.0 que ya terminaron y no recibirán más órdenes.
  async function backfill() {
    const marker = ref('mpMaintenance', 'honors21')
    if ((await marker.get()).exists) return
    let last
    do {
      let query = db.collection('mpGames').orderBy('__name__').limit(100)
      if (last) query = query.startAfter(last)
      const page = await query.get()
      for (const doc of page.docs)
        await db.runTransaction(async (tx) => {
          const g = JSON.parse((await tx.get(doc.ref)).data().state)
          if (g.players.length !== 2 || g.players.every((p) => p.honors)) return
          record(g)
          tx.update(doc.ref, { state: JSON.stringify(g) })
          g.users.forEach((uid, i) =>
            tx.set(
              ref('mpUsers', uid).collection('matches').doc(doc.id),
              { honors: g.players[i].honors, completedAt: g.result?.at ?? null },
              { merge: true },
            ),
          )
        })
      last = page.size === 100 ? page.docs.at(-1) : null
    } while (last)
    await marker.set({ done: true })
  }
  return { handle, start, backfill }
}
if (require.main === module) {
  const projectId = process.env.FIRESTORE_EMULATOR_HOST ? 'demo-imperium' : 'museofamiliar'
  const db = getFirestore(initializeApp({ projectId }))
  const worker = service(db)
  worker.start()
  worker
    .backfill()
    .catch((e) => console.error('No se pudieron recuperar los logros históricos', e.message))
  console.log('Imperium • Árbitro activo en ' + projectId)
}
module.exports = { service }
