;(() => {
  const root = $('#duel'),
    query = (s) => root.querySelector(s)
  const esc = (x) =>
    String(x ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;')
  const date = (n) =>
    new Date(n).toLocaleString('es-AR', { hour12: false, dateStyle: 'short', timeStyle: 'short' })
  const kinds = { duel: 'Duelo de imperios', race: 'Odisea competitiva', coop: 'Odisea cooperativa' }
  const clocks = {
    turn: 'Por turnos · Recomendado',
    live: 'Tiempo real',
    delay: 'Tiempo real con defensa',
  }
  const wins = { both: 'Militar o económica', military: 'Militar', economic: 'Económica' }
  const pages = ['Mapa', 'Ejército', 'Propiedades', 'Diplomacia', 'Objetivos', 'Estadísticas', 'Movimientos']
  const invitation = () => location.hash.match(/^#duelo=([a-f0-9]{24})$/)?.[1] || ''
  const opt = (pairs, selected) =>
    Object.entries(pairs)
      .map(
        ([k, v]) =>
          `<option value="${esc(k)}" ${String(selected) === k ? 'selected' : ''}>${esc(v)}</option>`,
      )
      .join('')
  const choice = (title, name, list, selected, inline=false) =>
    `<label ${inline?'class="row"':''}>${title}<select name="${name}">${opt(list, selected)}</select></label>`
  const amount = (title, name, n = 1, min = 1, max = 1000000000) =>
    `<label>${title}<input type="number" inputmode="numeric" name="${name}" min="${min}" max="${max}" value="${n}" required></label>`
  const btn = (title, act, data = '', off = false, style = '') =>
    `<button type="button" class="${style}" data-act="${act}" data-value="${esc(data)}" ${off ? 'disabled' : ''}>${title}</button>`
  const card = (title, html) => `<article><h3>${title}</h3>${html}</article>`
  const row = (...items) => `<div class="mpRow">${items.join('')}</div>`
  const form = (type, contents, button, disabled = false) =>
    `<form data-form="${type}">${contents}<button class="primary" ${disabled ? 'disabled' : ''}>${button}</button></form>`
  let f,
    auth,
    db,
    user,
    authOff,
    off = [],
    stopView,
    orderRef,
    seq = 0,
    allowed = false,
    busy = false,
    waiting = false,
    privateClient,
    privateGame = false,
    privateBusy = false,
    privateTimer,
    privateDue = null,
    privateServerAt = 0,
    privateServerMono = 0,
    legacyRows = [],
    privateRows = []
  let status = '',
    list = [],
    v,
    match = '',
    panel = 0,
    estateCategory = 'Todas',
    selected = 0,
    mapZoom = false,
    screen = 'lobby',
    archive = [],
    cursor,
    more = true,
    report = ''
  function message(text) {
    status = text
    if (query('#mpStatus'))
      query('#mpStatus').textContent = (navigator.onLine ? '' : 'Sin conexión. ') + text
  }
  function error(e) {
    if (e instanceof ImperiumEngine.Invalid) return message(e.message)
    message(
      e.code === 'permission-denied'
        ? 'No se pudo acceder al multijugador. Revisá las reglas o el estado de la cuenta.'
        : e.code === 'auth/popup-closed-by-user'
          ? 'Se cerró el acceso con Google.'
          : 'No se pudo conectar. Revisá la conexión e intentá otra vez. ' + (e.code || ''),
    )
  }
  function leaveMatch() {
    clearTimeout(privateTimer)
    privateGame = false
    privateDue = null
    privateServerAt = 0

    stopView?.()
    stopView = null
    v = null
    match = ''
    archive = []
    cursor = null
    more = true
    report = ''
    radio.setGame?.(false)
  }
  function disconnect() {
    leaveMatch()
    off.forEach((fn) => fn())
    off = []
    allowed = false
    busy = false
    waiting = false
    list = []
    legacyRows = []
    privateRows = []
    privateClient = null
    user = null
    seq = 0
  }
  function identify(account) {
    disconnect()
    user = account
    status = ''
    screen = invitation() ? 'join' : 'lobby'
    drawMP()
    if (!user) return
    const uid = user.uid
    privateClient = ImperiumPrivate.client(f, db, uid)
    function updateList() {
      list = [...privateRows, ...legacyRows].sort((a, b) => b.at - a.at)
      if (!match && ['lobby', 'history'].includes(screen)) drawMP()
    }
    off.push(
      privateClient.watch((rows) => {
        privateRows = rows
        allowed = true
        updateList()
      }, error),
    )
    orderRef = f.doc(db, 'mpOrders', uid)
    let listeningLegacy = false
    off.push(
      f.onSnapshot(
        orderRef,
        (snap) => {
          if (snap.metadata.hasPendingWrites) return
          const o = snap.data(),
            first = !listeningLegacy
          allowed = true
          seq = o?.seq || 0
          if (first) {
            listeningLegacy = true
            off.push(
              f.onSnapshot(
                f.query(f.collection(db, 'mpUsers', uid, 'matches'), f.orderBy('at', 'desc')),
                (docs) => {
                  legacyRows = docs.docs.map((x) => ({ ...x.data(), id: x.id }))
                  updateList()
                },
                error,
              ),
            )
            drawMP()
          }
          if (o?.pending) {
            waiting = true
            if (!privateGame && !privateBusy)
              message('Orden recibida por Firebase. Esperando al árbitro…')
            return
          }
          if (waiting || busy) {
            waiting = false
            busy = false
            if (!privateGame && !privateBusy) {
              message(o?.error || 'Orden confirmada.')
              if (o?.match && !o.error && o.match !== match) openMatch(o.match, false)
            }
          }
        },
        (e) => {
          disconnect()
          user = account
          drawMP()
          error(e)
        },
      ),
    )
  }
  async function open() {
    if (playing) return
    document.body.classList.add('multiplayer')
    main.hidden = true
    root.hidden = false
    window.scrollTo(0, 0)
    message('Conectando con Firebase…')
    drawMP()
    try {
      ;({ f, auth, db } = await imperiumCloud.connect())
      if (root.hidden) return
      authOff?.()
      authOff = f.onAuthStateChanged(auth, identify, error)
    } catch (e) {
      drawMP()
      error(e)
    }
  }
  function close() {
    document.body.classList.remove('multiplayer')
    authOff?.()
    disconnect()
    radio.stop()
    root.hidden = true
    root.innerHTML = ''
    main.hidden = false
    if (invitation()) history.replaceState(null, '', location.pathname + location.search)
  }
  async function send(a) {
    if (!allowed || privateBusy) return message('Esperá la confirmación anterior.')
    if (!navigator.onLine) return message('Volvé a conectarte antes de dar una orden.')
    // Las partidas antiguas siguen pasando por el árbitro. Las nuevas son privadas por defecto.
    let local = a.type === 'create' ? true : privateGame
    if (a.type === 'join') {
      privateBusy = true
      try {
        local = await privateClient.exists(a.match)
      } catch (e) {
        message(
          e instanceof ImperiumEngine.Invalid
            ? e.message
            : 'Invitación no disponible o reglas pendientes de actualizar.',
        )
        return
      } finally {
        privateBusy = false
      }
    }
    if (local) {
      privateBusy = true
      const requestedScreen = screen,
        requestedMatch = match,
        requestedUser = user?.uid
      message('Confirmando con Firebase…')
      try {
        const result = await privateClient.send({ ...a, ...(v ? { match, rev: v.rev } : {}) })
        if (
          root.hidden ||
          requestedUser !== user?.uid ||
          requestedScreen !== screen ||
          requestedMatch !== match
        )
          return
        if (result.id !== match) openMatch(result.id, true)
        privateServerAt = result.serverAt
        privateServerMono = performance.now()
        message(result.error || 'Orden confirmada.')
      } catch (e) {
        message(
          e instanceof ImperiumEngine.Invalid
            ? e.message
            : 'No se confirmó la operación. Revisá la partida y la conexión antes de repetir.',
        )
      } finally {
        privateBusy = false
        if (privateGame) schedulePrivate()
      }
      return
    }
    if (waiting || busy) return message('Hay una orden pendiente en el árbitro.')
    busy = true
    message('Enviando orden…')
    const body = JSON.stringify({ ...a, ...(v ? { match, rev: v.rev } : {}) })
    const expected = seq,
      ref = orderRef
    try {
      await f.runTransaction(db, async (t) => {
        const old = (await t.get(ref)).data()
        if (old?.pending || (old?.seq || 0) !== expected) throw Error('changed')
        t.set(ref, { seq: expected + 1, pending: true, at: f.serverTimestamp(), body })
      })
    } catch (e) {
      busy = false
      message('No se confirmó el envío. Revisá el estado y volvé a intentar.')
    }
  }
  const key = () => 'imperium.mp.seen.' + user.uid + '.' + match
  function remember() {
    if (!v?.world || !user || document.hidden) return
    try {
      localStorage.setItem(
        key(),
        JSON.stringify({ at: Date.now(), stats: v.p.stats, last: v.log[0]?.id || 0 }),
      )
    } catch {}
  }
  function schedulePrivate(immediate = false) {
    clearTimeout(privateTimer)
    if (!privateGame || !v || v.state !== 'active' || privateDue === null || root.hidden) return
    // Date.now sólo decide cuándo consultar. El motor usa exclusivamente la hora de Firebase.
    const estimated = privateServerAt
      ? privateServerAt + performance.now() - privateServerMono
      : Date.now()
    const delay = immediate ? 250 : Math.max(5000, Math.min(300000, privateDue - estimated + 100))
    privateTimer = setTimeout(async () => {
      if (!privateGame || !v) return
      if (document.hidden || !navigator.onLine || privateBusy) {
        schedulePrivate()
        return
      }
      privateBusy = true
      const id = match
      let more = false
      try {
        const result = await privateClient.send({ type: 'catchup', match: id, rev: v.rev })
        privateServerAt = result.serverAt
        privateServerMono = performance.now()
        more = !!result.more
        if (more) message(result.error)
        else if (status.startsWith('Recuperando tiempo') || status.startsWith('No se pudo actualizar el tiempo')) message('Tiempo pendiente acreditado.')
      } catch (e) {
        if (!(e instanceof ImperiumEngine.Invalid))
          message('No se pudo actualizar el tiempo. Se recuperará al reconectar.')
      } finally {
        privateBusy = false
        if (match === id) schedulePrivate(more)
      }
    }, delay)
  }
  function openMatch(id, isPrivate = list.some((x) => x.id === id && x.private)) {
    leaveMatch()
    match = id
    privateGame = isPrivate
    screen = 'match'
    panel = 0
    mapZoom = false
    estateCategory = 'Todas'
    selected = 0
    status = ''
    drawMP()
    if (invitation()) history.replaceState(null, '', location.pathname + location.search)
    const update = (next, due = null) => {
      if (id !== match) return
      const first = !v
      privateDue = due
      const draft = document.activeElement?.closest('#duel form')
      const filled = draft && Object.fromEntries(new FormData(draft))
      const field = document.activeElement?.name
      const militaryFocus=document.activeElement?.closest('#mpForces')&&field
      if (!v || v.p.n !== next.p.n || (!v.world && next.world)) {
        selected = next.world?.zones.findIndex((z) => z.owner === next.i) ?? 0
        selected = Math.max(0, selected)
      }
      const previous = v?.log[0]?.id
      v = next
      if (previous == null) absence()
      if (v.world && v.pending.some((x) => x.to === v.i) && previous !== v.log[0]?.id)
        message('Hay una defensa pendiente.')
      const news = v.log.find(
        (x) =>
          x.id > previous &&
          ['battle', 'attack', 'diplomacy', 'result', 'award', 'card', 'turn'].includes(x.type),
      )
      if (news && !document.hidden) radio.action(news.type === 'battle' ? 'battle' : 'join', news.text)
      radio.setGame?.(v.state === 'active')
      drawMP()
      if (filled) {
        const updated = query('[data-form="' + draft.dataset.form + '"]')
        if (updated) {
          for (const [name, value] of Object.entries(filled)) {
            const input = updated.elements.namedItem(name)
            if (input && input.type !== 'hidden' && input.type !== 'checkbox') input.value = value
          }
          if (updated.elements.deal)
            updated.elements.deal.dispatchEvent(new Event('change', { bubbles: true }))
          updated.elements.namedItem(field)?.focus({ preventScroll: true })
        }
      }
      if(militaryFocus)query('#mpForces [name="'+militaryFocus+'"]')?.focus({preventScroll:true})
      remember()
      if (privateGame) schedulePrivate(first)
    }
    stopView = isPrivate
      ? privateClient.listen(id, update, error)
      : f.onSnapshot(
          f.doc(db, 'mpUsers', user.uid, 'matches', id, 'view', 'current'),
          (snap) => {
            if (snap.exists()) update(JSON.parse(snap.data().json))
          },
          error,
        )
    window.scrollTo(0, 0)
  }
  function absence() {
    let old
    try {
      old = JSON.parse(localStorage.getItem(key()))
    } catch {}
    if (!old || !v.world || v.p.withdrawn || (Date.now() - old.at < 3000 && v.log[0]?.id === old.last)) return
    const delta = (k) => fmt((v.p.stats[k]||0) - (old.stats[k]||0))
    const updates = v.log.filter((x) => x.id > old.last)
    report = `<details open><summary>Desde tu última visita • ${duration(Math.max(0, Date.now() - old.at)) || 'recién'}</summary><p>+${delta('income')} monedas • ${delta('formed')} egresados • ${delta('conquests')} conquistas • ${delta('loss')} bajas</p>${v.o.power?'<p>Red actual: '+v.e.supply+' ⚡ disponibles, '+v.e.requested+' requeridas.</p>':''}${feed(updates.slice(0, 6))}${updates.length > 6 ? '<p>Consultá el resto en Informes.</p>' : ''}</details>`
  }
  function lobby() {
    const history = screen === 'history'
    const items = list.filter((x) => (history ? x.result : !['finished','cancelled'].includes(x.state)))
    return (
      row(btn('Crear partida', 'new', '', '', 'mpAccent'), btn('Unirse', 'join')) +
      row(btn('Mis partidas', 'lobby', '', !history), btn('Historial', 'history', '', history)) +
      (items.length
        ? items
            .map((x) =>
              card(
                esc(x.name) + (x.rival ? ' / ' + esc(x.rival) : ''),
                `<small>${kinds[x.kind]} • ${clocks[x.clock]} • ${x.private ? 'Privada sin árbitro' : 'Con árbitro'}</small><p>${x.state === 'waiting' ? 'Esperando invitado' : history ? (x.withdrawn?'Abandonada':x.state==='cancelled'?'Cancelada':x.abandoned&&x.kind==='coop'&&x.winner===-1?'Expedición interrumpida':x.winner === -1 ? 'Empate' : x.winner === x.i || x.winner === 2 ? 'Victoria' : 'Derrota') + ' • ' + esc(x.result) : 'Ronda ' + x.round + (x.clock === 'turn' ? (x.turn ? ' • Tu turno' : ' • Turno de ' + esc(x.rival)) : '')} • ${date(x.at)}</p>` +
                  btn(
                    x.state === 'waiting' ? 'Invitar' : history ? 'Ver resultado' : 'Continuar',
                    'open',
                    x.id,
                  ),
              ),
            )
            .join('')
        : '<p>Todavía no hay partidas en esta lista.</p>')
    )
  }
  function setup(join) {
    const sigils = ['♜', '⚔', '⚓', '★', '☀', '◆', '♞', '♛']
    return form(
      join ? 'join' : 'create',
      `<h2>${join ? 'Unirme con código' : 'Partida privada'}</h2>` +
        (join
          ? `<label>Invitación<input name="code" value="${invitation()}" placeholder="Código o enlace" required></label>`
          : '') +
        `<label>Nombre del imperio<input name="name" required maxlength="24" placeholder="Ej. Imperio del Paraná"></label>` +
        row(
          choice('Emblema', 'sigil', Object.fromEntries(sigils.map((x) => [x, x])), join ? '♞' : '♜'),
          `<label>Color<input type="color" name="color" value="${join ? '#ffac75' : '#41e9ce'}"></label>`,
        ) +
        (join
          ? ''
          : choice('Campaña', 'kind', kinds) +
            `<div id="mpDuel">${row(
              choice('Mundo', 'mode', modes.slice(0, 3)),
              choice(
                'Dificultad',
                'level',
                levels.map((r) => r.name),
                1,
              ),
            )}<label><input type="checkbox" name="ai"> Incluir a Custodia (IA)</label></div><p id="mpOdyssey" hidden>40 mundos desde la Tierra. La IA está activa y la dificultad cambia cada diez mundos.</p>` +
            choice('Ritmo de juego', 'clock', clocks, 'turn') +
            `<div id="mpTurnTime">${amount('Horas por turno • 0 para esperar sin límite', 'turnHours', 0, 0, 720)}<p>Si vence el plazo de un turno, pierde quien debía jugar. En cooperación termina sin victoria.</p></div>` +
            `<div id="mpDelay" hidden>${amount('Horas para defender', 'hours', 8, 1, 72)}</div><p id="mpPace">Jugá cuando puedas. El otro jugador puede estar desconectado. La ronda avanza solo cuando ambos terminan su turno.</p>` +
            amount('Duración en horas • 0 para jugar sin límite', 'limit', 0, 0, 8760) +
            choice('Victoria', 'goal', wins) +
            '<label><input type="checkbox" name="events" checked> Cartas de la Providencia</label>' +
            '<label><input type="checkbox" name="fog" checked> Niebla de guerra</label><p>Con niebla no se informa el tamaño de la expedición enemiga antes de responder. Sin niebla ambos ven las tropas y recursos del rival.</p>' +
            '<p>Partida privada mediante Firebase: no necesitás una computadora encendida. Los plazos transcurridos se calculan cuando alguien vuelve a abrir la partida.</p>'),
      join ? 'Ingresar a la partida' : 'Crear y obtener invitación',
    )
  }
  const link = () => location.origin + location.pathname + '#duelo=' + match
  function empireColorControl() {
    if (!v?.p || v.p.withdrawn) return ''
    const availability = v.rival
      ? 'El color actual de ' + esc(v.rival.name) + ' está reservado; el que dejás queda disponible para él.'
      : 'El color que dejás queda disponible para quien se incorpore.'
    return `<div class="mpColorControl"><label for="mpEmpireColor">Color de tu imperio</label><input id="mpEmpireColor" name="empireColor" type="color" value="${esc(v.p.color)}" aria-label="Elegir el color de tu imperio"><small>${availability}</small></div>`
  }
  function invite() {
    const qr = qrcode(0, 'M')
    qr.addData(link())
    qr.make()
    return card(
      'Esperando al otro imperio',
      empireColorControl() +
      `<p>${privateGame ? 'Privada sin árbitro' : 'Con árbitro'}.</p><p>${v.o.power?'Economía energética. ':''}${v.o.fog===true?'Con niebla de guerra. ':v.o.fog===false?'Sin niebla de guerra. ':''}El código admite una sola incorporación. Compartilo en privado.</p><div class="mpQR">${qr.createSvgTag(4, 16)}</div>
 <strong>${match}</strong><input readonly aria-label="Enlace de invitación" value="${esc(link())}">` +
        row(btn('Copiar código', 'copy'), btn('Compartir enlace', 'share'))+btn('Cancelar invitación','abandonMatch','','','wide sale'),
    )
  }
  function feed(items) {
    return items
      .map(
        (x) =>
          `<p class="mpEvent"><small>${date(x.at)} • Ronda ${esc(x.round)}</small>${esc(x.text)}</p>`,
      )
      .join('')
  }
  function movements() {
    const events = archive.length ? [...v.log.filter((x) => x.id > archive[0].id), ...archive] : v.log
    return card(
      'Movimientos de esta partida',
      (feed(events) || '<p>Todavía no hay movimientos registrados.</p>') +
        (more ? btn(archive.length ? 'Ver anteriores' : 'Consultar archivo permanente', 'older') : ''),
    )
  }
  function timeline() {
    const result = v.result
    const stats = (p) =>
      '<h3>Campaña militar</h3>'+pairs([['Conquistas',p.conquests||0],['Ataques',p.attacks||0],['Defensas exitosas',p.defenses||0],['Bajas propias',p.loss||0],['Soldados formados',p.formed||0]])+
      '<h3>Economía y diplomacia</h3>'+pairs([['Monedas generadas',p.income||0],['Construcciones',p.built||0],['Acuerdos',p.trades||0]])
    const events = archive.length ? [...v.log.filter((x) => x.id > archive[0].id), ...archive] : v.log
    return (
      card(
        'Estadísticas de tu imperio',
        stats(v.p.stats) + '<p>🏅 ' +
          (accountHonors.earnedTitles(v.p.honors).join(' • ') ||
            v.p.awards.join(' • ') ||
            'Sin logros todavía') +
          '</p>' +
          btn('Ver logros de la cuenta', 'honors'),
      ) +
      (result
        ? card('Rival al cierre', stats(result.stats[1 - v.i]))
        : '') +
      card(
        'Centro de notificaciones',
        `<details><summary>Historial diplomático</summary>${feed(events.filter((x) => x.type === 'diplomacy')) || '<p>Sin propuestas en este tramo.</p>'}</details>` +
          feed(events) +
          (more ? btn(archive.length ? 'Ver anteriores' : 'Consultar archivo permanente', 'older') : ''),
      )
    )
  }
  async function older() {
    const id = match
    const ref = privateGame
      ? privateClient.history(id)
      : f.collection(db, 'mpUsers', user.uid, 'matches', id, 'history')
    const docs = await f.getDocs(
      f.query(ref, f.orderBy('rev', 'desc'), ...(cursor ? [f.startAfter(cursor)] : []), f.limit(20)),
    )
    if (id !== match) return
    cursor = docs.docs.at(-1)
    more = docs.size === 20
    archive.push(...docs.docs.flatMap((d) => JSON.parse(d.data().json).reverse()))
    drawMP()
  }
  function mapView(){
    const {world:w,p,rival:q,i}=v
    const color=z=>z.owner===i?p.color:z.owner===1-i?q.color:z.owner===2?'#ff798f':'#899dc4'
    return campaignMap({zones:w.zones,selected,earth:w.mode===0||w.number===1,zoom:mapZoom,color,
      marker:z=>z.owner===i?'◆':z.owner===1-i?q.sigil:z.d,
      selectAttr:k=>'data-act="sector" data-value="'+k+'"',zoomAttr:'data-act="zoomMap"',
      title:esc(w.name)+(v.o.kind==='duel'?'':' · '+p.n+'/40'),detail:'Ronda '+v.round,difficulty:esc(rules(w).name),
      legend:[['◆','Vos',p.color],...(!q.withdrawn?[[q.sigil,esc(q.name),q.color]]:[]),['○','Neutral','#899dc4'],['○','IA','#ff798f']],mp:true})
  }
  function navigation(){
    const item=(label,index,icon)=>({label,icon,attr:'data-act="page" data-value="'+index+'"',active:panel===index})
    return campaignNav(pages.slice(0,3).map((label,i)=>item(label,i,['🌐','⚔️','🏙️'][i])))+
      campaignNav([...([4,3,5,6].map(i=>item(pages[i],i))),{label:'Logros',attr:'data-act="honors"'}],true)
  }
  function mapPanel(mine) {
    const { world: w, p, rival: q, i } = v,
      z = w.zones[selected]
    const owner = (j) =>
      j === i ? 'Tu territorio' : j === 1 - i ? esc(q.name) : j === 2 ? 'Custodia · IA' : 'Independiente'
    const adjacent = z.links.some((k) => w.zones[k].owner === i)
    const aid = v.support.find((x) => x.zone === selected && x.from !== i)
    const allied = !q.withdrawn && (v.o.kind === 'coop' || v.pacts.Alianza > v.round) && p.n === q.n
    const opponent = z.owner === 1 - i
    const locked =
      opponent &&
      (v.o.kind === 'coop' ||
        q.n !== p.n ||
        q.ready ||
        Object.values(v.pacts).some((n) => n > v.round) ||
        (z.cap >= 0 && (v.o.kind !== 'duel' || v.o.goal === 'economic' || v.result)))
    return (
      choice(
        'Sector',
        'sector',
        w.zones.map(
          (t, k) =>
            k +
            1 +
            ' • ' +
            t.name +
            ' • ' +
            (t.owner === i ? '◆' : t.owner === 1 - i ? q.sigil : t.d),
        ),
        selected,true,
      ) +
      card(
        (z.cap >= 0 ? '♛ ' : '') + esc(z.name) + ' • ' + (z.vacated?'Imperio abandonado':owner(z.owner)),
        '<p>' +
          (z.owner < 0 || z.owner === 2 ? 'Defensa de ' + fmt(z.d) + ' soldados. ' : z.owner===i?z.props.length+' de '+ImperiumPower.plots(z)+' terrenos ocupados. ':'') +
          'Rutas a ' +
          z.links.map((k) => esc(w.zones[k].name)).join(', ') +
          '.</p>' +
          (z.owner === i
            ? btn('Administrar propiedades', 'page', 2)
            : !adjacent
              ? '<p>Necesitás un sector vecino.</p>'
              : locked
                ? '<p>Territorio protegido.</p>'
                : form(
                    'attack',
                    (aid ? '<p>Participarán también ' + aid.n + ' soldados aliados.</p>' : '') +
                      '<p>En armas: <b>'+fmt(p.army)+'</b> disponibles para enviar.</p>' + amount('Soldados a enviar', 'n', Math.min(p.army, 100),1,Math.max(1,p.army)) +
                      (opponent
                        ? ''
                        : '<label><input type="checkbox" name="offer" checked> Ofrecer rendición antes del combate</label>'),
                    'Enviar tropas',
                    !mine || p.ready || !p.army || (v.o.clock === 'turn' && v.used),
                  ) +
                  (!opponent && allied
                    ? btn(
                        'Reservar esas tropas para un ataque aliado',
                        'support',
                        '',
                        !mine || (v.used && v.o.clock === 'turn') || v.support.some((x) => x.from === i),
                      ) +
                      '<p>Tu aliado puede usarlas al atacar este sector antes de dos ciclos. Las bajas se reparten y el sector queda a su nombre.</p>'
                    : '')),
      )
    )
  }
  function forces(mine) {
    const { p, e } = v
    const academyCard=v.o.power?'<article class="trainingCard">'+campaignTraining({text:(p.auto?'Formación automática: ':'Formación automática desactivada. ')+fmt(e.size)+' soldados por '+(v.o.clock==='turn'?'ronda':'5 minutos')+' con las redes activas. Sin pagos por curso.',extra:e.legacySoldiers?'<p>'+fmt(e.legacySoldiers)+' proceden de colonias anteriores.</p>':'',controls:btn(p.auto?'Desactivar formación automática':'Activar formación automática','auto','',!mine,'wide')})+'</article>':null

    const reserved=[...v.pending,...v.support].filter(x=>x.from===v.i).reduce((sum,x)=>sum+x.n,0)
    return (
      '<section id="mpForces" data-match="'+esc(match)+'" data-can-act="'+mine+'">'+
      '<article><small>Movilización</small><h2 id="mpArmyTotal">'+soldiers(p.army+p.work+reserved)+'</h2>'+
      militaryRoster(p.army,p.work,reserved)+
      '<p>Los trabajadores generan '+fmt(p.work*rules(v.world).workers)+' monedas base por '+(v.o.clock==='turn'?'ronda':'ciclo')+'.</p>'+
      amount('Cantidad a movilizar','mobilize',10)+
      '<div class="propertyButtons">'+btn('Retirar','recall')+btn('Asignar','work')+
      btn('Todos en armas','recallAll','',!mine||!p.work)+btn('Todos a trabajar','workAll','',!mine||!p.army)+'</div>'+
      '<p id="mpAmountHelp"></p></article>'+
      '<article>'+campaignRecruitment({unit:e.unit,labelFor:'mpUnits',input:'<input id="mpUnits" type="number" inputmode="numeric" name="units" min="1" max="1000000000" value="10" required>',presets:btn('100','setUnits',100)+btn('500','setUnits',500)+btn('Máx.','setUnits','max'),action:btn('Reclutar','recruit','',!mine,'primary wide'),helpId:'mpRecruitHelp'})+'</article>'+
      '</section>'+
      card(
        'Defensa automática',
        choice(
          'En tu ausencia',
          'policy',
          { army: 'Todos los disponibles', all: 'Incluir trabajadores', evacuate: 'Evacuar sin luchar' },
          p.policy,
        ) + btn('Guardar defensa', 'policy'),
      ) +
      (academyCard||card(
        '🎖 Academia militar',
        `<p>${p.course ? p.course.size + ' en curso • ' + (v.o.clock === 'turn' ? 'Ronda ' + p.course.due : date(p.course.due)) : e.size ? e.size + ' soldados por ' + fmt(e.fee) + ' monedas.' : 'Construí una academia y alquilala.'} Un curso dura ${v.o.clock === 'turn' ? 'una ronda' : 'cinco minutos'}.</p>` +
          row(
            btn('Iniciar curso', 'train', '', !mine || !!p.course || !e.size),
            btn(
              p.auto ? 'Desactivar formación automática' : 'Activar formación automática',
              'auto',
              '',
              !mine,
            ),
          ),
      ))
    )
  }
  function estatePanel(mine) {
    const w=v.world,r=rules(w),z=w.zones[selected],P=ImperiumPower
    const powered=v.o.power
    const description=b=>powered?P.describe(b,x=>rentIncome(x,r),v.p.n,5):'Renta por ciclo: '+fmt(rentIncome(b,r))
    const net=powered?P.grid(w.zones.flatMap(t=>t.props).filter(b=>(b.tenant??b.owner)===v.i),b=>rentIncome(b,r),v.p.auto,v.p.n,v.starterPower||0):null
    const status=b=>!powered?'':b.paused?'Suspendida':net.offline.has(b)?(b.rent?'Alquilada · sin energía':'Sin energía'):net.online.has(b)?(b.rent?'Alquilada · operativa':'Operativa'):b.kind===17?'Formación desactivada':'Disponible'
    const owned=z.props.map(b=>campaignPropertyCard({b,description,status:status(b),controls:b.tenant!=null?'':
      (!powered||P.isLease(b.kind)?btn(b.rent?'Finalizar alquiler':'Alquilar','rent',b.id,!mine):'')+
      (powered?btn(b.paused?'Reactivar':'Suspender','powerPause',b.id,!mine)+(!P.isGenerator(b.kind)?btn('Prioridad: '+['Alta','Normal','Baja'][b.priority??1],'powerPriority',b.id,!mine):''):'')+
      btn('Vender · '+fmt(Math.floor(b.invested*.8)),'sell',b.id,!mine,'sale'),
      extra:b.tenant!=null?'<p>Alquiler entre imperios hasta la ronda '+b.until+'</p>':'',
      locked:b.tenant!=null,
      next:b.level<3&&b.tenant==null?btn('Mejorar · '+fmt(upgradePrice(b,r))+' monedas <span>'+description({...b,level:b.level+1})+'</span>',powered?'upgradePreview':'upgrade',b.id,!mine,'upgrade'):''})).join('')
    return choice('Colonia','sector',Object.fromEntries(w.zones.flatMap((t,k)=>t.owner===v.i?[[k,t.name+' · '+t.props.length+'/'+P.plots(t)]]:[])),selected,true)+
      (z.owner!==v.i?'<p>Elegí un sector propio.</p>':
        '<small>'+esc(w.name)+' · '+esc(r.name)+' · Tarifas locales</small><h2>'+z.props.length+' de '+P.plots(z)+' terrenos</h2>'+
        (powered?'<p>Las viviendas y comercios se alquilan; las centrales, fábricas, bancos, centros de investigación y academias funcionan automáticamente. Mejorá hasta el nivel 3. Si vendés, recuperás el 80 % de lo invertido.</p>'+
          '<div class="bulk">'+btn('Presupuesto de mejoras masivas','bulkPreview','',!mine)+'</div>':'<p>Economía clásica: las propiedades generan alquileres y se pueden mejorar hasta el nivel 3.</p>')+
        plotExpansionPanel(z,r,v.p.money,mine,true,(label,off)=>btn(label,'expandPreview','',off,'wide'))+owned+
        (z.props.length<P.plots(z)?'<h3>Nueva construcción</h3>'+propertyCatalog({r,chosen:estateCategory,description,limit:powered?props.length:18,
        selector:'id="mpCategory" name="estateCategory"',
        button:(i,price)=>btn('Construir · '+fmt(price)+' monedas','buildCatalog',i,!mine||price>v.p.money,'wide')}):''))
  }

  function expansionQuote(){
    const z=v.world.zones[selected],P=ImperiumPower,capacity=P.plots(z),price=P.plotPrice(z,propertyCost(1,rules(v.world)))
    const rev=v.rev,zone=selected,id=match
    if(z.owner!==v.i||capacity>=P.MAX_PLOTS)return
    modal('<small>Ampliación · '+esc(z.name)+'</small><h2>Comprar un terreno adicional</h2>'+pairs([['Terrenos actuales',capacity],['Después de ampliar',capacity+1],['Costo',price],['Saldo restante',v.p.money-price]])+'<p>La ampliación no incluye el edificio y queda vinculada al territorio.</p><button class="primary" id="confirmMPExpansion" '+(price>v.p.money?'disabled':'')+'>Confirmar · '+fmt(price)+' monedas</button>')
    $('#confirmMPExpansion').onclick=()=>{dialog.close();if(match!==id||v.rev!==rev||selected!==zone)return message('La partida cambió. Revisá el presupuesto.');send({type:'expand',zone})}
  }
  function saleQuote(id){
    const zone=selected,matchId=match,w=v.world,worldNumber=v.p.n,z=w.zones[zone],owner=v.i
    const b=z.props.find(x=>x.id===id)
    if(!b||z.owner!==owner||b.owner!==owner||b.tenant!=null||v.state!=='active'||dialog.open)return
    const signature=JSON.stringify(b)
    propertySaleDialog(esc(z.name),b,saleWarning(b,rules(w),v.o.power,v.o.clock==='turn'?'por ronda':'por ciclo'),()=>{
      if(!dialog.open)return
      dialog.close()
      const current=v?.world?.zones[zone],item=current?.props.find(x=>x.id===id)
      if(root.hidden||match!==matchId||v?.p.n!==worldNumber||v?.i!==owner||v?.state!=='active'||current?.owner!==owner||
         (v.o.clock==='turn'&&v.turn!==owner)||!item||JSON.stringify(item)!==signature)return message('La partida o la propiedad cambió. Revisá la venta nuevamente.')
      send({type:'sell',id,zone})
    })
  }
  function propertyQuote(type,id){
    const w=v.world,r=rules(w),P=ImperiumPower,original=w.zones.flatMap(z=>z.props).filter(b=>(b.tenant??b.owner)===v.i)
    const own=original.map(b=>({...b}))
    let cost=0,steps=0
    if(type==='build'){cost=propertyCost(id,r);own.push({kind:id,level:1,rent:P.isLease(id)})}
    if(type==='upgrade'){const b=own.find(b=>b.id===id);if(!b)return;cost=upgradePrice(b,r);b.level++}
    if(type==='bulk'){
      const items=own.filter(b=>b.owner===v.i&&b.tenant==null)
      for(let round=0;round<2;round++)for(const b of items.filter(b=>b.level<3).sort((x,y)=>upgradePrice(x,r)-upgradePrice(y,r))){
        const price=upgradePrice(b,r);if(cost+price>v.p.money)continue;cost+=price;b.level++;steps++
      }
      if(!steps)return message('No hay mejoras disponibles con tu saldo.')
    }
    const before=P.grid(original,b=>rentIncome(b,r),v.p.auto,v.p.n,v.starterPower||0),after=P.grid(own,b=>rentIncome(b,r),v.p.auto,v.p.n,v.starterPower||0)
    const rev=v.rev
    modal('<h2>'+(type==='build'?'Construir '+props[id][0]:type==='upgrade'?'Mejorar propiedad':'Mejorar '+steps+' niveles')+'</h2>'+pairs([['Costo',cost],['Saldo restante',v.p.money-cost],['Balance eléctrico actual',before.balance],['Balance proyectado',after.balance],['Producción militar local por ciclo',after.soldiers*5]])+(type==='build'&&P.isLease(id)?'<p>El cálculo supone que activás el alquiler.</p>':'')+(after.offline.size?'<p>⚠ '+after.offline.size+' instalaciones quedarían sin energía.</p>':'')+'<button id="confirmMPPower" class="primary" '+(cost>v.p.money?'disabled':'')+'>Confirmar</button>')
    $('#confirmMPPower').onclick=()=>{dialog.close();if(v.rev!==rev)return message('La partida cambió. Revisá el presupuesto.');send({type,zone:selected,...(type==='build'?{kind:id}:type==='upgrade'?{id}:{})})}
  }
  const deals = [
    'Dinero',
    'Soldados',
    'Préstamo',
    'Territorio',
    'Propiedad',
    'Alquiler',
    'Tregua',
    'No agresión',
    'Paz',
    'Alianza',
    'Rendición',
  ]
  function diplomacy() {
    if(v.rival.withdrawn)return card('Diplomacia','<p>El otro jugador abandonó la partida. Podés conquistar sus antiguas regiones.</p>')
    const zones = v.world.zones,
      items = Object.fromEntries(
        zones.flatMap((z, k) =>
          z.props.map((b) => [b.id, k + 1 + ' • ' + z.name + ' • ' + props[b.kind][0] + ' N' + b.level]),
        ),
      )
    const options = zones.map((z, k) => k + 1 + ' • ' + z.name)
    const name = (i) => esc(i === v.i ? v.p.name : v.rival.name)
    return (
      v.offers
        .map((x) =>
          card(
            name(x.from) + ' • ' + esc(x.label),
            '<p>' +
              esc(x.message) +
              '</p>' +
              (x.from === v.i
                ? btn('Cancelar propuesta', 'cancel', x.id)
                : row(btn('Aceptar', 'accept', x.id), btn('Rechazar', 'reject', x.id))),
          ),
        )
        .join('') +
      v.loans
        .map(
          (x) =>
            '<p>Deuda de ' + name(1 - x.from) + ' • ' + fmt(x.amount) + ' • Ronda ' + x.due + '</p>',
        )
        .join('') +
      Object.entries(v.pacts)
        .filter(([, n]) => n > v.round)
        .map(([k, n]) => '<p>' + k + ' hasta la ronda ' + n + '</p>')
        .join('') +
      form(
        'propose',
        '<h3>Nueva propuesta</h3>' +
          choice('Tipo', 'deal', deals) +
          `<p id="mpTerms">El otro jugador debe aceptar la transferencia para que se ejecute.</p>
 <div data-for="3 4 5" hidden>${choice('Operación', 'buy', ['Ofrecer al rival', 'Solicitar al rival'])}</div>
 <div data-for="3" hidden>${choice('Sector con sus inmuebles', 'zone', options)}</div>
 <div data-for="4 5" hidden>${choice('Propiedad', 'item', items)}</div>
 <div data-for="4" hidden>${choice('Destino del comprador', 'dest', options)}</div>
 <div data-for="0 1 2 3 4 5">${amount('Cantidad o precio total', 'price', 100)}</div>
 <div data-for="2" hidden>${amount('Interés total (%)', 'interest', 10, 0, 100)}</div>
 <div data-for="2 5 6 7 8 9" hidden>${amount('Duración en ciclos', 'term', 3, 1, 100)}</div>
 <label>Mensaje o plan conjunto<input name="message" maxlength="120" placeholder="Opcional"></label>`,
        'Proponer',
      ) +
      '<details><summary>Últimos acuerdos</summary>' +
      feed(v.log.filter((x) => x.type === 'diplomacy')) +
      '</details>'
    )
  }
  function objectives(mine) {
    const labels = {
      territories: 'Sectores en este mundo',
      leases: 'Alquileres locales de nivel 2 o 3',
      top: 'De ellos, al nivel máximo',
      rent: 'Ingresos locales por '+(v.o.clock==='turn'?'ronda':'ciclo'),
      cash: 'Monedas en reserva',
    }
    const { p, o, world: w } = v,
      r = rules(w)
    return card(
      'Condiciones de victoria',
      (o.power?'<h3>Desarrollo energético</h3>'+meter(['Capacidad instalada local',v.e.supply,8+Math.floor((p.n-1)/5)*8])+meter(['Soldados formados por '+(o.clock==='turn'?'ronda':'5 minutos'),v.e.size,30*(1+Math.floor((p.n-1)/5))])+'<p>Metas orientativas, no requisitos de victoria.</p>':'')+
      (o.goal !== 'economic'
        ? '<h3>Militar</h3><p>Controlá ' +
          (v.rival.withdrawn?'los 15 sectores':o.kind === 'race'
            ? 'los 14 sectores fuera de la capital rival'
            : o.kind === 'coop'
              ? 'los 15 sectores en conjunto'
              : 'los 15 sectores o eliminá al rival') +
          '.</p>'+meter(['Sectores controlados',w.zones.filter(z=>z.owner===v.i||(o.kind==='coop'&&!v.rival.withdrawn&&z.owner===1-v.i)).length,o.kind==='race'&&!v.rival.withdrawn?14:15])
        : '') +
        (o.goal !== 'military'
          ? '<h3>Económica</h3><p>Sostené todas las metas durante ' +
            (o.clock === 'turn' ? 'tres cierres de ronda' : '15 minutos') +
            '. Progreso ' +
            p.streak +
            '/3.</p>' +
            Object.entries(v.goals)
              .map(
                ([k, [x, y]]) => meter([labels[k],x,y]),
              )
              .join('')
          : '') +
        (o.kind !== 'duel' && p.n < 40
          ? `<p>Transbordador • ${fmt(r.shuttle)} monedas. ${v.rival.withdrawn?'Podés viajar por tu cuenta.':o.kind === 'coop' ? 'Cada aliado compra el suyo y despegan juntos.' : 'Cada imperio viaja por su cuenta.'}</p>` +
            (p.ship
              ? btn('Despegar', 'travel', '', !mine)
              : btn('Comprar transbordador', 'ship', '', !mine || !p.ready || p.money < r.shuttle))
          : ''),
    )
  }
  function defenses(mine) {
    return (
      v.support
        .map(
          (a) =>
            '<p>Apoyo de ' +
            esc(a.from === v.i ? v.p.name : v.rival.name) +
            ' • ' +
            a.n +
            ' en ' +
            v.world.zones[a.zone].name +
            ' hasta la ronda ' +
            a.until +
            '</p>',
        )
        .join('') +
      v.pending
        .map((a) => {
          const own = a.from === v.i
          const title=(own?'Ofensiva':'⚠ Defensa')+' • '+esc(v.world.zones[a.zone].name)
          const content='<p>' +
              (a.n==null?'Fuerza enemiga desconocida':a.n+' atacantes') +
              ' • ' +
              (a.due ? 'Vence el ' + date(a.due) : 'Durante el turno del defensor') +
              '</p>' +
              (own
                ? btn('Retirar ofensiva y recuperar '+fmt(a.n)+' soldados', 'retreat', a.id, false, 'wide')
                : form(
                    'defend',
                    `<input type="hidden" name="id" value="${a.id}">` +
                      amount('Retirar trabajadores para reforzar', 'recall', 0, 0, v.p.work) +
                      amount('Defensores totales • 0 para evacuar', 'n', v.p.army, 0),
                    'Resolver defensa',
                    !mine,
                  ) + btn('Negociar tregua o rendición', 'page', 3))
          return own?card(title,content):campaignDefense('<h3>'+title+'</h3>'+content)
        })
        .join('')
    )
  }
  function board() {
    if (!v) return '<p>Abriendo partida…</p>'
    if(v.state==='cancelled')return card('Invitación cancelada','<p>La partida no llegó a comenzar. El código ya no permite incorporaciones.</p>'+btn('Mis duelos','lobby'))
    if(v.p.withdrawn)return card('Abandonaste la partida','<p>Tu decisión quedó registrada. '+(v.p.withdrawn.disposition==='empty'?'Tus territorios quedaron vacíos.':'Tus propiedades y guarnición quedaron en el mundo.')+' No podés volver a dirigir el imperio.</p>'+btn('Mis duelos','lobby'))+timeline()
    if (!v.world) return invite()
    const { p, rival: q, o, result: r, world: w } = v,
      turns = o.clock === 'turn',
      mine = !turns || v.turn === v.i
    const end = v.state === 'finished'
    const identity = (x) =>
      `<span><b style="background:${x.color}">${x.sigil}</b> ${esc(x.name)}${o.kind !== 'duel' ? ' • ' + x.n + '/40' : ''}</span>`
    const outcomeCard=(title,body)=>end?campaignResult({won:r.winner===v.i||r.winner===2,title,body,header:'<small>'+esc(w.name)+' · '+esc(rules(w).name)+'</small>'}):card(title,body)
    const conclusion = r
      ? outcomeCard(
          r.winner === -1
            ? (v.abandoned?'Expedición interrumpida':'Empate')
            : r.winner === 2
              ? 'Victoria compartida'
              : r.winner === v.i
                ? 'Victoria'
                : 'Derrota',
          '<p>' +
            esc(r.reason) +
            ' • ' +
            date(r.at) +
            '</p>' +
            (v.abandoned?'<p>Partida cerrada por abandono.</p>':q.withdrawn?(end?btn('Seguir jugando','continue'):'<p>Juego libre • Resultado conservado.</p>'):v.rematch
              ? btn('Abrir revancha', 'open', v.rematch)
              : end
                ? row(btn('Seguir de común acuerdo', 'continue'), btn('Pedir revancha', 'rematch')) +
                  Object.entries(v.votes)
                    .map(
                      ([i, t]) =>
                        '<p>' +
                        esc(+i === v.i ? p.name : q.name) +
                        (t === 'continue' ? ' quiere continuar.' : ' pide revancha.') +
                        '</p>',
                    )
                    .join('')
                : '<p>Juego libre • Resultado conservado.</p>' + btn('Pedir revancha', 'rematch')),
        )
      : ''
    return `<small>${wins[o.goal]} • ${clocks[o.clock]} • ${o.fog===true?'Con niebla • ':o.fog===false?'Sin niebla • ':''}${privateGame ? 'Privada sin árbitro' : 'Con árbitro'}</small>
 <div class="mpNames">${identity(p)}${identity(q)}</div>${empireColorControl()}
 <section class="mpResourceBar" aria-label="Tus recursos">${campaignResources({money:p.money,army:p.army,workers:p.work,income:'+'+fmt(v.e.rate),incomeLabel:turns?'Por ronda':'Por 5 min',territories:w.zones.filter(z=>z.owner===v.i).length,mp:true})}<div id="mpStatus" role="status"></div></section>
 ${o.power?powerStatus(v.e,turns?'ronda':'5 min',v.e.size):'<p>Economía clásica · partida anterior a la actualización.</p>'+(!end?btn(v.powerVotes?.[v.i]?'Retirar consentimiento de actualización':'Actualizar economía','powerMigrate')+(v.powerVotes?.[1-v.i]?'<p>Tu compañero ya aceptó.</p>':''):'')}
 ${panel!==0&&!end?'<p>'+esc(w.name)+' • '+esc(rules(w).name)+' • Ronda '+v.round+'</p>':''}
 ${!turns||v.end?'<p>'+(!turns?'Ciclos de 5 min':'')+(v.end?' · Fin '+date(v.end):'')+'</p>':''}
 ${turns && !end ? `<div class="turnCard" role="status"><b>${mine ? 'Tu turno · ' + esc(p.name) : 'Turno de ' + esc(q.name)}</b><br>${v.turnEnd ? 'Vence el ' + date(v.turnEnd) : 'Sin límite por turno'}${mine && v.used ? ' · Acción militar utilizada' : ''}</div>` : ''}
 ${q.withdrawn?'<p>El otro jugador abandonó. Podés seguir jugando sin esperarlo.</p>':q.army != null ? '<p>Inteligencia • ' + fmt(q.army) + ' soldados, ' + fmt(q.work) + ' trabajadores y ' + fmt(q.money) + ' monedas.</p>' : ''}
 ${conclusion}${report}${defenses(mine)}
 ${
   end
     ? mapView()+timeline()
     : (panel===0?mapView():'')+navigation()+
       '<section class="box campaignPanel">'+[mapPanel, forces, estatePanel, diplomacy, objectives, timeline, movements][panel](mine)+'</section>' +
       (turns
         ? btn(
             'Terminar turno',
             'end',
             '',
             !mine || v.pending.some((a) => a.to === v.i),
             'wide mpAccent',
           )
         : '<p>Saldo confirmado al ' +
           date(v.at) +
           '. La producción se acredita también al dar una orden.</p>' +
           btn('Actualizar saldo', 'refresh'))+btn('Abandonar partida','abandonMatch','','','wide sale')
 }`
  }
  function abandonMatch(){
    if(!v||!['waiting','active'].includes(v.state)||dialog.open)return
    const id=match,waiting=v.state==='waiting',alreadyResult=!!v.result,kind=v.o.kind,alone=!!v.rival?.withdrawn
    modal('<h2>'+(waiting?'¿Cancelar esta invitación?':'¿Abandonar esta partida?')+'</h2><p>'+(waiting?'El código quedará invalidado y ya no podrá entrar otro jugador.':alone?'Sos el último jugador. La partida se cerrará.':alreadyResult?'Se conserva el resultado anterior; el otro jugador podrá seguir jugando.':kind==='duel'?'El rival ganará por abandono y podrá continuar conquistando.':'El otro jugador podrá continuar la Odisea por su cuenta.')+'</p>'+
      (waiting?'':'<fieldset class="withdrawOptions"><legend>¿Qué dejás en el mundo?</legend><label><input type="radio" name="withdrawal" value="garrison" checked> Imperio sin líder: quedan las propiedades, los terrenos y los soldados en tu capital (o primera base disponible).</label><label><input type="radio" name="withdrawal" value="empty"> Territorios vacíos: desaparecen las propiedades, las ampliaciones y las tropas.</label></fieldset>')+
      '<p>Se conservan tus logros y el historial. No podrás volver a dirigir el imperio.</p><button class="primary sale" id="confirmAbandonMatch">'+(waiting?'Cancelar invitación':'Abandonar partida')+'</button>','Volver sin abandonar')
    dialog.lastElementChild.focus()
    $('#confirmAbandonMatch').onclick=()=>{
      if(!dialog.open)return
      const disposition=dialog.querySelector('[name=withdrawal]:checked')?.value
      dialog.close()
      if(match!==id||!v||v.state!==(waiting?'waiting':'active')||!!v.result!==alreadyResult)return message('La partida cambió. Revisá el estado antes de abandonar.')
      send({type:'abandon',...(waiting?{}:{disposition})})
    }
  }
  function drawMP() {
    if (root.hidden) return
    const oldMap=query('.campaignMap'),oldMapScroll=oldMap?.scrollLeft||0
    const previous=query('#mpForces')
    const draft=previous?.dataset.match===match&&panel===1?Object.fromEntries(['units','mobilize'].map(name=>[name,previous.querySelector('[name="'+name+'"]').value])):null
    const activeBoard=user&&allowed&&screen==='match'&&v?.world&&!v.p.withdrawn
    const content = !user
      ? '<p>Usá tu cuenta de Google para acceder a tus partidas desde otro dispositivo. También se sincronizan las campañas individuales.</p>' +
        btn(f ? 'Entrar con Google' : 'Reintentar conexión', f ? 'login' : 'retry', '', '', 'mpAccent')
      : !allowed
        ? '<p>Comprobando el acceso con Google…</p>' + btn('Reintentar', 'retry')
        : screen === 'match'
          ? board()
          : ['new', 'join'].includes(screen)
            ? setup(screen === 'join')
            : lobby()
    root.innerHTML = `<div class="mpRow">${btn('‹ Campañas', 'exit')}${user && allowed ? btn('Mis duelos', 'lobby') : ''}${user ? btn('Salir de Google', 'logout') : ''}</div>
 <h2>⚔ ${v ? kinds[v.o.kind] : 'Duelo de imperios'}</h2>${activeBoard?'':'<div id="mpStatus" role="status"></div>'}${content}`
    if(draft&&query('#mpForces'))for(const [name,value] of Object.entries(draft))query('[name="'+name+'"]').value=value
    updateMPForces()
    const newMap=query('.campaignMap')
    if(newMap&&oldMap?.dataset.selected===newMap.dataset.selected&&oldMap?.dataset.zoom===newMap.dataset.zoom)newMap.scrollLeft=oldMapScroll
    else if(v?.world)campaignMapScroll(newMap,oldMapScroll,v.world.zones[selected])
    message(status)
  }
  function updateMPForces(){
    const section=query('#mpForces')
    if(!section||!v)return
    const {p,e}=v,mine=section.dataset.canAct==='true'
    const n=Number(query('[name=mobilize]').value),r=Number(query('[name=units]').value)
    const valid=x=>Number.isSafeInteger(x)&&x>0
    const assign=Math.min(p.army,1000000-p.work)
    const affordable=Math.max(0,Math.min(1000000000,Math.floor(p.money/e.unit),Number.MAX_SAFE_INTEGER-p.army))
    for(const [action,label,max] of [['work','Asignar',assign],['recall','Retirar',p.work]]){
      const b=query('[data-act='+action+']')
      b.disabled=!mine||!valid(n)||n>max
      b.textContent=label+(valid(n)?' '+fmt(n):'')
    }
    query('[data-act=workAll]').disabled=!mine||!p.army||p.army>assign
    const recruit=query('[data-act=recruit]')
    recruit.disabled=!mine||!valid(r)||r>affordable||!Number.isSafeInteger(r*e.unit)
    recruit.textContent=valid(r)?'Reclutar '+fmt(r)+' · '+fmt(r*e.unit)+' monedas':'Reclutar'
    query('#mpRecruitHelp').textContent='Podés reclutar hasta '+fmt(affordable)+' soldados en una operación con tu saldo confirmado.'
    query('#mpAmountHelp').textContent='Podés asignar hasta '+fmt(assign)+' y retirar hasta '+fmt(p.work)+'.'
  }
  root.addEventListener('input',e=>{
    if(e.target.closest('#mpForces'))updateMPForces()
  })
  root.addEventListener('change', (e) => {
    const t = e.target
    if (t.name === 'empireColor') {
      const color = t.value.toLowerCase()
      if (!v?.p || !/^#[0-9a-f]{6}$/.test(color)) return drawMP()
      if (color === v.p.color.toLowerCase()) return
      if (color === v.rival?.color?.toLowerCase()) {
        message('Ese color lo está usando tu rival. Elegí otro color libre.')
        return drawMP()
      }
      send({ type: 'color', color })
      drawMP()
      return
    }
    if (t.name === 'estateCategory') {
      estateCategory=t.value
      return drawMP()
    }
    if (t.name === 'sector') {
      selected = +t.value
      drawMP()
    }
    if (t.name === 'kind' && query('#mpDuel')) {
      query('#mpDuel').hidden = t.value !== 'duel'
      query('#mpOdyssey').hidden = t.value === 'duel'
    }
    if (t.name === 'clock') {
      query('#mpTurnTime').hidden = t.value !== 'turn'
      query('#mpDelay').hidden = t.value !== 'delay'
      query('#mpPace').textContent =
        t.value === 'turn'
          ? 'Una acción militar por turno. Producís al cerrar la ronda.'
          : t.value === 'delay'
            ? 'La producción es continua. Al vencer el plazo se calcula la defensa automática; en partidas privadas se confirma al volver a abrir.'
            : 'La producción es continua y las batallas se resuelven de inmediato.'
    }
    if (t.name === 'deal') {
      for (const d of root.querySelectorAll('[data-for]'))
        d.hidden = !d.dataset.for.split(' ').includes(t.value)
      query('#mpTerms').textContent = [
        'El otro jugador debe aceptar la transferencia.',
        'Cedés soldados disponibles.',
        'Prestás dinero. Al vencer se cobra hasta cubrir la deuda, con el interés acordado.',
        'El sector cambia de dueño con sus propiedades.',
        'El comprador recibe el inmueble en el sector de destino.',
        'El inquilino recibe la renta por el plazo pactado.',
        'Se anulan ataques pendientes al aceptar.',
        'Ambos se comprometen a no atacarse.',
        'Se retiran expediciones y se suspenden hostilidades.',
        'Comparten inteligencia militar y suspenden hostilidades.',
        'Si acepta el rival, perdés la partida.',
      ][+t.value]
    }
  })
  root.addEventListener('submit', (event) => {
    event.preventDefault()
    const form = event.target,
      type = form.dataset.form,
      d = Object.fromEntries(new FormData(form))
    let a = { type }
    if (type === 'create' || type === 'join') {
      Object.assign(a, { name: d.name, color: d.color, sigil: d.sigil })
      if (type === 'create')
        a.o = {
          kind: d.kind,
          clock: d.clock,
          turnHours: d.clock === 'turn' ? +d.turnHours : 0,
          level: +d.level,
          mode: +d.mode,
          goal: d.goal,
          hours: +d.hours,
          limit: +d.limit,
          events: !!d.events,
          ai: !!d.ai,
          fog: !!d.fog,
          power: true,
        }
      else a.match = d.code.trim().split('#duelo=').pop().toLowerCase()
    }
    if (type === 'attack') Object.assign(a, { zone: selected, n: +d.n, offer: !!d.offer })
    if (type === 'build'){if(v.o.power)return propertyQuote('build',+d.kind);Object.assign(a, { zone: selected, kind: +d.kind })}
    if (type === 'defend') Object.assign(a, { id: +d.id, n: +d.n, recall: +d.recall })
    if (type === 'propose')
      Object.assign(a, {
        kind: deals[+d.deal],
        buy: [3, 4, 5].includes(+d.deal) && d.buy === '1',
        price: +d.price,
        zone: +d.zone,
        dest: +d.dest,
        item: +d.item || 0,
        interest: +d.interest,
        term: +d.term,
        message: d.message,
      })
    send(a)
  })
  root.addEventListener('click', async (event) => {
    const el = event.target.closest('[data-act]')
    if (!el || el.disabled) return
    const { act: type, value } = el.dataset
    try {
      switch (type) {
        case 'abandonMatch':
          return abandonMatch()
        case 'exit':
          return close()
        case 'retry':
          return open()
        case 'login':
          return await imperiumCloud.login()
        case 'logout':
          return await imperiumCloud.logout()
        case 'open':
          return openMatch(
            value,
            (privateGame && v?.rematch === value) || list.some((x) => x.id === value && x.private),
          )
        case 'honors':
          return showAwards()
        case 'older':
          return await older()
        case 'copy':

        case 'share':
          if (type === 'share' && navigator.share)
            return await navigator.share({ title: 'Imperium', url: link() })
          await navigator.clipboard.writeText(type === 'copy' ? match : link())
          return message('Copiado.')
        case 'lobby':
        case 'history':
        case 'join':
        case 'new':
          leaveMatch()
          screen = type
          status = ''
          drawMP()
          return window.scrollTo(0, 0)
        case 'page':
          panel = +value
          report = ''
          if (panel === 2 && v.world.zones[selected]?.owner !== v.i)
            selected = Math.max(
              0,
              v.world.zones.findIndex((z) => z.owner === v.i),
            )
          drawMP()
          return window.scrollTo(0,0)
        case 'zoomMap':
          mapZoom=!mapZoom
          return drawMP()
        case 'sector':
          selected = +value
          return drawMP()
        case 'support':
          return send({ type, zone: selected, n: +query('[data-form=attack] [name=n]').value })
        case 'retreat': {
          const expedition=v?.pending?.find(x=>x.id===+value&&x.from===v.i)
          if(!expedition)return message('La ofensiva ya no está pendiente.')
          if(dialog.open)return
          const id=match,zone=esc(v.world.zones[expedition.zone]?.name||'territorio enemigo')
          modal('<h2>¿Retirar la ofensiva?</h2><p>Vas a recuperar <b>'+fmt(expedition.n)+' soldados</b> enviados a <b>'+zone+'</b> sin combatir. El territorio enemigo no sufrirá bajas y la acción militar seguirá consumida.</p><p>Solo podés retirarlos mientras el defensor no haya resuelto la batalla y el plazo no haya vencido.</p><button class="primary" id="confirmRetreat">Confirmar retirada</button>','Mantener ofensiva')
          $('#confirmRetreat').onclick=()=>{dialog.close();if(match!==id)return;send({type:'retreat',id:expedition.id})}
          return
        }
        case 'policy':
          return send({ type, policy: query('[name=policy]').value })
        case 'auto':
          return send({ type, enabled: !v.p.auto })
        case 'setUnits':
          query('[name=units]').value=value==='max'?Math.max(1,Math.min(1000000000,Math.floor(v.p.money/v.e.unit),Number.MAX_SAFE_INTEGER-v.p.army)):+value
          updateMPForces()
          return
        case 'recallAll':
          return send({type:'work',n:v.p.work,recall:true})
        case 'workAll':
          return send({type:'work',n:v.p.army,recall:false})
        case 'recruit':
        case 'recall':
        case 'work':
          return send({
            type: type === 'recall' ? 'work' : type,
            n: +query(type==='recruit'?'[name=units]':'[name=mobilize]').value,
            recall: type === 'recall',
          })
        case 'powerMigrate': {
          const enabled=!v.powerVotes?.[v.i]
          modal('<h2>'+(enabled?'Actualizar economía':'Retirar consentimiento')+'</h2><p>La economía cambia cuando ambos aceptan desde la versión nueva. Se conservan monedas, tropas, territorios, cursos pagos y propiedades. Los contratos existentes de viviendas y comercios mantienen autonomía eléctrica en su nivel actual; las centrales dejan de alquilarse.</p><button class="primary" id="confirmMigration">Confirmar</button>')
          $('#confirmMigration').onclick=()=>{dialog.close();send({type,enabled})}
          return
        }
        case 'expandPreview':
          return expansionQuote()
        case 'buildCatalog':
          if(v.o.power)return propertyQuote('build',+value)
          return send({type:'build',zone:selected,kind:+value})
        case 'bulkPreview':
          return propertyQuote('bulk')
        case 'upgradePreview':
          return propertyQuote('upgrade',+value)
        case 'sell':
          return saleQuote(+value)
        case 'powerPause':
        case 'powerPriority':
        case 'rent':
        case 'upgrade':
          return send({ type, id: +value, zone: selected })
        case 'accept':
        case 'reject':
        case 'cancel':
          return send({ type, id: +value })
        default:
          return send({ type })
      }
    } catch (e) {
      if (e.name !== 'AbortError') error(e)
    }
  })
  document.addEventListener('click', (e) => {
    if (e.target.closest('#openDuel')) open()
  })
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && v) {
      absence()
      drawMP()
      remember()
    }
  })
  for (const e of ['online', 'offline'])
    window.addEventListener(e, () => {
      message(status)
      if (e === 'online') schedulePrivate(true)
    })
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) schedulePrivate(true)
  })
  window.addEventListener('hashchange', () => {
    if (invitation()) open()
  })
  let reopen = false
  try {
    reopen = sessionStorage.getItem('imperium.openDuel')
    sessionStorage.removeItem('imperium.openDuel')
  } catch {}
  if (location.hash === '#turnos') {
    history.replaceState(null, '', location.pathname + location.search)
    open()
  } else if (invitation() || reopen) open()
})()
