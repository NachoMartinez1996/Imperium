// Los avisos se ponen en cola en la misma transacción que concede el turno.
function queueTurn(tx, db, id, g) {
  const ref = db.collection('mpNotices').doc(id)
  if (g.state !== 'active' || g.o.clock !== 'turn' || g.players.some(p=>p.withdrawn)) {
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
async function deliver(db, ref, send) {
  // Una sola instancia reclama el aviso. La fuente permanente sigue siendo la partida.
  const tokens = await db.runTransaction(async (tx) => {
    const job = (await tx.get(ref)).data()
    if (!job) return []
    const devices = await tx.get(db.collection('mpUsers').doc(job.uid).collection('devices').limit(5))
    const blocked = (await tx.get(db.doc('mpAccess/' + job.uid))).data()?.enabled === false
    tx.delete(ref)
    return blocked ? [] : [...new Set(devices.docs.map((d) => d.data().token))]
  })
  if (!tokens.length) return
  const message = { tokens, data: { imperiumTurn: '1' }, webpush: { headers: { TTL: '3600' } } }
  const batch = await send(message)
  if (batch.failureCount) console.warn('Avisos de turno sin entregar', batch.failureCount)
}
function listen(db, send) {
  return db.collection('mpNotices').onSnapshot(
    (s) => {
      for (const c of s.docChanges())
        if (c.type !== 'removed') {
          deliver(db, c.doc.ref, send).catch((e) =>
            console.warn('Aviso de turno pendiente o no entregado', e.code),
          )
        }
    },
    (e) => console.warn('No se reciben avisos de turno', e.code),
  )
}
module.exports = { queueTurn, listen, deliver }
