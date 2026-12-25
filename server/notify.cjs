// Avisos push para partidas con árbitro y partidas privadas.
// El contenido de las notificaciones nunca incluye códigos, tropas ni datos de la partida.
const { createHash } = require('node:crypto')

function deviceTokens(db, uid) {
  return db.collection('mpUsers').doc(uid).collection('devices').limit(5)
}
async function deliver(db, ref, send, type = 'turn') {
  const tokens = await db.runTransaction(async (tx) => {
    const job = (await tx.get(ref)).data()
    if (!job) return []
    const devices = await tx.get(deviceTokens(db, job.uid))
    const blocked = (await tx.get(db.doc('mpAccess/' + job.uid))).data()?.enabled === false
    tx.delete(ref)
    return blocked ? [] : [...new Set(devices.docs.map((d) => d.data().token).filter(Boolean))]
  })
  if (!tokens.length) return
  const data = type === 'turn' ? { imperiumTurn: '1' } : { imperiumEvent: type }
  const batch = await send({
    tokens,
    data,
    webpush: { headers: { TTL: '3600' } },
  })
  if (batch.failureCount) console.warn('Avisos sin entregar', batch.failureCount)
}
function queueTurn(tx, db, id, g) {
  const ref = db.collection('mpNotices').doc(id)
  if (g.state !== 'active' || g.o.clock !== 'turn' || g.players.some((p) => p.withdrawn)) {
    if (g.turnNotice) {
      tx.delete(ref)
      delete g.turnNotice
    }
    return
  }
  const ticket = g.round + '-' + g.turn
  if (g.turnNotice === ticket) return
  g.turnNotice = ticket
  tx.set(ref, { uid: g.users[g.turn], ticket, at: g.at })
}
function listen(db, send) {
  return db.collection('mpNotices').onSnapshot(
    (s) => {
      for (const c of s.docChanges())
        if (c.type !== 'removed')
          deliver(db, c.doc.ref, send, 'turn').catch((e) =>
            console.warn('Aviso de turno pendiente o no entregado', e.code),
          )
    },
    (e) => console.warn('No se reciben avisos de turno', e.code),
  )
}
function privateEvents(previous, current) {
  if (!previous || !current) return []
  const events = []
  const started = previous.state !== 'active' && current.state === 'active'
  if (current.state === 'active' && current.o?.clock === 'turn' && (started || previous.turn !== current.turn || previous.round !== current.round)) {
    const uid = current.users?.[current.turn]
    if (uid) events.push({ uid, type: 'turn' })
  }
  const oldPending = new Set((previous.pending || []).map((x) => x.id))
  for (const battle of current.state === 'active' ? current.pending || [] : []) {
    if (oldPending.has(battle.id)) continue
    const uid = current.users?.[battle.to]
    if (uid) events.push({ uid, type: 'defense', extra: battle.id })
  }
  const oldLogs = new Set((previous.log || []).map((x) => x.id))
  for (const entry of current.log || []) {
    if (entry.type !== 'battle' || oldLogs.has(entry.id)) continue
    for (const uid of current.users || []) events.push({ uid, type: 'battle', extra: entry.id })
  }
  return events
}
async function deliverPrivate(db, ref, send, type) {
  const tokens = await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref)
    const job = snap.data()
    if (!job || job.sent) return []
    const devices = await tx.get(deviceTokens(db, job.uid))
    const blocked = (await tx.get(db.doc('mpAccess/' + job.uid))).data()?.enabled === false
    tx.update(ref, { sent: true })
    return blocked ? [] : [...new Set(devices.docs.map((d) => d.data().token).filter(Boolean))]
  })
  if (!tokens.length) return
  const batch = await send({
    tokens,
    data: { imperiumEvent: type },
    webpush: { headers: { TTL: '3600' } },
  })
  if (batch.failureCount) console.warn('Avisos privados sin entregar', batch.failureCount)
}
async function queuePrivateEvent(db, gameId, rev, event, send) {
  const key = createHash('sha256')
    .update([gameId, rev, event.type, event.uid, event.extra ?? ''].join(':'))
    .digest('hex')
  const ref = db.collection('privateNotices').doc(key)
  await db.runTransaction(async (tx) => {
    if (!(await tx.get(ref)).exists)
      tx.create(ref, { uid: event.uid, type: event.type, at: new Date(), sent: false })
  })
  await deliverPrivate(db, ref, send, event.type)
}
function listenPrivate(db, send) {
  const previous = new Map()
  return db.collection('privateGames').onSnapshot(
    (snapshot) => {
      for (const change of snapshot.docChanges()) {
        if (change.type === 'removed') {
          previous.delete(change.doc.id)
          continue
        }
        let current
        try {
          current = JSON.parse(change.doc.data().state)
        } catch {
          continue
        }
        const old = previous.get(change.doc.id)
        previous.set(change.doc.id, current)
        // La primera lectura establece una línea de base y nunca despierta partidas antiguas.
        if (!old || change.type !== 'modified') continue
        for (const event of privateEvents(old, current))
          queuePrivateEvent(db, change.doc.id, current.rev, event, send).catch((e) =>
            console.warn('No se pudo entregar un aviso de partida privada', e.code || e.message),
          )
      }
    },
    (e) => console.warn('No se reciben cambios de partidas privadas', e.code),
  )
}
module.exports = { queueTurn, listen, deliver, listenPrivate, privateEvents }
