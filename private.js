// Partidas de confianza. Las mismas reglas de juego que el árbitro, con transacciones de Firestore.
;(function () {
  const engine =
    typeof module === 'object'
      ? { ...require('./server/engine.cjs'), record: require('./server/honors.cjs').record }
      : ImperiumEngine
  const idOK = (id) => typeof id === 'string' && /^[a-f0-9]{24}$/.test(id)
  const code = () =>
    Array.from(crypto.getRandomValues(new Uint8Array(12)), (n) => n.toString(16).padStart(2, '0')).join(
      '',
    )
  const invalid = (text) => new engine.Invalid(text)
  const phase=g=>g.state==='cancelled'?'waiting':g.state
  function decode(d) {
    const g = JSON.parse(d.state)
    // Un compañero puede escribir su partida en modo de confianza. Nunca interpretar
    // contenido externo como HTML ni aceptar identidades distintas del documento.
    if (
      !g ||
      g.rev !== d.rev ||
      phase(g) !== d.phase ||
      (g.state==='cancelled'&&(g.users?.length!==1||!g.abandoned)) ||
      JSON.stringify(g.users) !== JSON.stringify(d.users) ||
      !Array.isArray(g.players) ||
      g.players.length !== g.users.length
    )
      throw invalid('Guardado privado inválido.')
    function validate(value, key = '', depth = 0) {
      if (depth > 20) throw invalid('Guardado privado inválido.')
      if (typeof value === 'string') {
        if (!['text', 'message', 'signature'].includes(key) && /[<>&"']/u.test(value))
          throw invalid('Contenido no permitido en el guardado.')
        return
      }
      if (value && typeof value === 'object') {
        for (const [k, v] of Object.entries(value)) {
          if (/[<>&"']/u.test(k) || ['__proto__', 'constructor', 'prototype'].includes(k))
            throw invalid('Contenido no permitido en el guardado.')
          validate(v, k, depth + 1)
        }
      }
    }
    validate(g)
    for (const p of g.players)
      if (
        typeof p.name !== 'string' ||
        !/^#[0-9a-f]{6}$/i.test(p.color) ||
        !['♜', '⚔', '⚓', '★', '☀', '◆', '♞', '♛'].includes(p.sigil)
      )
        throw invalid('Perfil de imperio inválido.')
    return g
  }
  function summary(id, g, uid) {
    const i = g.users.indexOf(uid),
      p = g.players[i]
    return {
      id,
      i,
      private: true,
      at: p.withdrawn?.at ?? g.at,
      state: p.withdrawn?'finished':g.state,
      kind: g.o.kind,
      clock: g.o.clock,
      name: p.name,
      rival: g.players[1 - i]?.name || '',
      round: g.round,
      turn: g.turn === i,
      turnEnd: g.turnEnd ?? null,
      ends: g.end ?? null,
      honors: p.honors || {},
      completedAt: p.withdrawn?.at ?? g.result?.at ?? null,
      withdrawn:p.withdrawn||null,
      result: p.withdrawn?'Abandono voluntario':g.state==='cancelled'?'Invitación cancelada':g.result?.reason || '',
      abandoned:g.abandoned,
      winner: g.result?.winner ?? null,
    }
  }
  function client(f, db, uid) {
    const game = (id) => f.doc(db, 'privateGames', id)
    const history = (id) => f.collection(game(id), 'history')
    const clock = f.doc(db, 'privateClock', uid)
    const quota = f.doc(db, 'privateQuota', uid)
    const query = () =>
      f.query(f.collection(db, 'privateGames'), f.where('users', 'array-contains', uid))
    async function sample() {
      await f.runTransaction(db, async (tx) => {
        tx.set(clock, { at: f.serverTimestamp() })
      })
      return (await f.getDocFromServer(clock)).data().at
    }
    const watch = (fn, err) =>
      f.onSnapshot(
        query(),
        { includeMetadataChanges: true },
        (snap) => {
          if (snap.metadata.fromCache || snap.metadata.hasPendingWrites) return
          const rows = []
          for (const d of snap.docs) {
            try {
              rows.push(summary(d.id, decode(d.data()), uid))
            } catch (e) {
              console.warn('Partida privada inválida', d.id)
            }
          }
          fn(rows)
        },
        err,
      )
    const listen = (id, fn, err) =>
      f.onSnapshot(
        game(id),
        { includeMetadataChanges: true },
        (snap) => {
          if (snap.exists() && !snap.metadata.hasPendingWrites && !snap.metadata.fromCache) {
            try {
              const g = decode(snap.data()),
                i = g.users.indexOf(uid)
              if (i >= 0) fn(engine.view(g, i), engine.nextDue(g))
            } catch (e) {
              err(e)
            }
          }
        },
        err,
      )
    async function exists(id) {
      if (!idOK(id)) throw invalid('Revisá el código de invitación.')
      return (await f.getDocFromServer(game(id))).exists()
    }
    function save(tx, id, g, clockAt) {
      const batch = g.batch || []
      delete g.batch
      engine.record(g)
      g.rev++
      const page = String(g.rev)
      const state = JSON.stringify(g),
        json = JSON.stringify(batch)
      if (
        new TextEncoder().encode(state).length > 850000 ||
        new TextEncoder().encode(json).length > 850000
      )
        throw invalid('La partida alcanzó el límite de guardado. El último estado sigue conservado.')
      tx.set(game(id), {
        users: g.users,
        phase: phase(g),
        rev: g.rev,
        clockAt,
        at: f.serverTimestamp(),
        page,
        state,
        previous: g.previous || '',
        rematch: g.rematch || '',
      })
      tx.set(f.doc(history(id), page), { rev: g.rev, at: f.serverTimestamp(), json })
    }
    async function send(a) {
      const creating = a.type === 'create',
        id = creating ? code() : a.match
      if (!idOK(id)) throw invalid('Revisá el código de invitación.')
      const freshId = code(),
        clockAt = await sample(),
        now = clockAt.toMillis()
      const result = await f.runTransaction(db, async (tx) => {
        const snap = await tx.get(game(id))
        if (creating) {
          if (snap.exists()) throw invalid('Volvé a crear la invitación.')
          const old = (await tx.get(quota)).data()
          const reset = !old || now - old.since.toMillis() >= 86400000
          const count = reset ? 1 : old.count + 1
          if (count > 20) throw invalid('Llegaste al máximo de 20 invitaciones en 24 horas.')
          const g = engine.create(a.o, a, now)
          tx.set(quota, {
            count,
            since: reset ? f.serverTimestamp() : old.since,
            at: f.serverTimestamp(),
            last: id,
          })
          g.users = [uid]
          save(tx, id, g, clockAt)
          return { id }
        }
        if (!snap.exists()) throw invalid('Partida no disponible.')
        const g = decode(snap.data()),
          i = g.users.indexOf(uid)
        if (a.type === 'join') {
          if (i !== -1 || g.state !== 'waiting') throw invalid('Invitación no disponible.')
          engine.join(g, a, Math.max(g.at, now))
          g.users.push(uid)
          save(tx, id, g, clockAt)
          return { id }
        }
        if (i < 0 || (g.state === 'waiting' && !['abandon', 'color'].includes(a.type)) || g.state==='cancelled') throw invalid('Partida no disponible.')
        // Una orden humana corresponde exactamente a la revisión que vio el jugador.
        // Un conflicto nunca vuelve a ejecutar automáticamente esa misma orden sobre otro estado.
        if (a.rev !== g.rev)
          throw invalid('La partida cambió. Revisá el estado antes de repetir la orden.')
        if(g.players[i].withdrawn)throw invalid('Ya abandonaste esta partida.')
        if (
          a.type === 'catchup' &&
          (g.state !== 'active' ||
            (g.o.clock === 'turn' && (engine.nextDue(g) === null || engine.nextDue(g) > now)))
        )
          return { id }
        if (g.state === 'finished'||g.state==='waiting') g.at = Math.max(g.at, now)
        if (!engine.advance(g, now)) {
          save(tx, id, g, clockAt)
          return {
            id,
            error: 'Recuperando tiempo pendiente. Esperá a que termine el cálculo.',
            more: true,
          }
        }
        if (a.type === 'catchup') {
          save(tx, id, g, clockAt)
          return { id }
        }
        const next = structuredClone(g)
        let result
        try {
          result = engine.command(next, i, a)
        } catch (e) {
          if (!(e instanceof engine.Invalid)) throw e
          // La defensa vencida y otros hitos previos se conservan aunque se rechace la orden.
          if (g.batch?.length || g.state === 'finished') save(tx, id, g, clockAt)
          return { id, error: e.message }
        }
        if (result === 'rematch') {
          if ((await tx.get(game(freshId))).exists()) throw invalid('Volvé a solicitar la revancha.')
          const fresh = engine.create(next.o, next.players[1], now)
          engine.join(fresh, next.players[0], now)
          fresh.users = [...next.users].reverse()
          fresh.previous = id
          next.rematch = freshId
          save(tx, freshId, fresh, clockAt)
        }
        save(tx, id, next, clockAt)
        return { id: next.rematch || id }
      })
      return { ...result, serverAt: now }
    }
    return { watch, listen, exists, send, sample, history }
  }
  const api = { client, summary, engine }
  if (typeof module === 'object') module.exports = api
  else window.ImperiumPrivate = api
})()
