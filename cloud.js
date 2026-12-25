;(() => {
  const config = {
    apiKey: 'AIzaSyDNZTonSNli4H-HAT-Z9SPxcPxoFcVb1s4',
    authDomain: 'museofamiliar.firebaseapp.com',
    projectId: 'museofamiliar',
    storageBucket: 'museofamiliar.firebasestorage.app',
    messagingSenderId: '911704137767',
    appId: '1:911704137767:web:a5fe23978db2bc81c32e02',
    measurementId: 'G-1G3C27RKS5',
  }
  const uid = vault.uid,
    panel = $('#cloudPanel'),
    button = $('#cloudOpen')
  const personal = accountHonors.localKey,
    themeKey = 'pwa-theme:' + new URL('./', location.href).pathname
  const keys = {
    0: slotKey(0),
    1: slotKey(1),
    2: slotKey(2),
    3: slotKey(3),
    theme: themeKey,
    audio: 'imperium.audio.v1',
    selected: lastWorld,
    awards: personal,
  }
  const names = {
    ...modes,
    theme: 'Tema',
    audio: 'Música, efectos y voces',
    selected: 'Campaña seleccionada',
    awards: 'Logros individuales',
  }
  const backupKeys = [...Object.values(keys), awardsKey, key, 'imperium.restore.previous']
  const stamp = (n) => new Date(n).toLocaleString('es-AR', { hour12: false })
  const isGame = (k) => /^[0-3]$/.test(k)
  const local = (k) => (k === 'awards' ? JSON.stringify(accountHonors.solo()) : vault.getItem(keys[k]))
  const meta = (k) => JSON.parse(vault.getItem('sync.base.' + k) || '{}')
  const signature = async (raw) =>
    Array.from(
      new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw))),
    ).join('.')
  const conflicts = new Map()
  let app,
    f,
    db,
    auth,
    boot,
    user,
    changing = false,
    connected = false,
    busy = false,
    rerun = false,
    timer,
    failed = false,
    applying = false,
    turns = [],
    recoveries = [],
    archiveCursor,
    more = false
  let label = uid ? 'Conectando…' : 'Entrar con Google',
    last = 0
  try {
    last = Number(vault.getItem('sync.last')) || 0
  } catch {}
  function paint(text = label) {
    label = text
    $('#cloudState').textContent = '☁ ' + text
    $('#cloudTime').textContent = last ? 'Última sincronización · ' + stamp(last) : ''
    if (panel.open && !changing) details()
  }
  function details() {
    panel.innerHTML = `<h2>Cuenta y sincronización</h2><p id="accountName"></p><p id="syncSummary"></p>
 ${uid ? '<button id="syncNow">Sincronizar ahora</button> <button id="signOut">Salir de Google</button>' : '<button class="primary" id="signIn">Entrar con Google</button>'}
 <p>${uid ? 'Los guardados se conservan en este equipo aun sin conexión. Al salir, los cambios pendientes quedan vinculados a tu cuenta.' : 'Podés jugar sin conexión. Vinculá tus campañas con Google para continuarlas en otros dispositivos.'}</p>
 <div id="conflicts"></div>
 ${uid ? '<button class="wide" id="pushToggle"></button><p id="pushStatus" role="status"></p><button id="recoveryList">Ver copias de conflictos</button><div id="recoveryItems"></div>' : ''}
 <button class="wide" id="closeCloud">Cerrar</button>`
    $('#accountName').textContent =
      user?.email || user?.displayName || (uid ? 'Perfil guardado en este equipo' : 'Perfil local')
    $('#syncSummary').textContent = label + (last ? ' · Última sincronización ' + stamp(last) : '')
    $('#closeCloud').onclick = () => panel.close()
    if (!uid) {
      $('#signIn').onclick = () => login().catch(problem)
      return
    }
    $('#syncNow').onclick = async () => {
      try {
        checkpoint()
        await connect()
        if (!user) return
        if (failed) {
          location.reload()
          return
        }
        const result = await f.getDocsFromServer(collection('solo'))
        received(result)
      } catch (e) {
        problem(e)
      }
    }
    $('#signOut').onclick = () => logout().catch(problem)
    for (const [k, c] of conflicts) {
      const row = document.createElement('article')
      row.innerHTML = `<h3>${names[k]}</h3><p>Elegí la versión que querés seguir usando. La otra quedará en las copias de conflictos.</p>
 <p>Este equipo · ${describe(k, c.local)}</p><p>Nube · ${describe(k, c.remote.data)}</p>`
      if (isGame(k) && playing && mode === +k) {
        const b = document.createElement('button')
        b.textContent = 'Guardar y volver al menú para elegir'
        b.onclick = () => {
          home()
          schedule(0)
        }
        row.append(b)
      } else
        for (const takeLocal of [true, false]) {
          const b = document.createElement('button')
          b.textContent = takeLocal ? 'Usar este equipo' : 'Usar la nube'
          b.disabled = busy || !navigator.onLine
          b.onclick = () => choose(k, c, takeLocal).catch(problem)
          row.append(b)
        }
      $('#conflicts').append(row)
    }
    $('#pushToggle').textContent = vault.getItem('push.token')
      ? 'Desactivar avisos en este equipo'
      : 'Activar avisos externos para duelos con árbitro'
    $('#pushStatus').textContent = pushStatus
    $('#pushToggle').onclick = () =>
      setPush(!vault.getItem('push.token')).catch((e) => {
        pushStatus =
          e.code === 'permission-denied'
            ? 'Revisá las reglas de Firestore.'
            : e.message.startsWith('Avisos')
              ? e.message
              : 'No se pudieron activar los avisos. Revisá el permiso del navegador.'
        details()
      })
    $('#recoveryList').onclick = () => archives().catch(problem)
    for (const doc of recoveries) {
      const item = doc.data(),
        b = document.createElement('button')
      b.className = 'wide'
      b.textContent = names[item.slot] + ' · ' + stamp(item.at.toMillis()) + ' · Descargar'
      b.onclick = () => download(item)
      $('#recoveryItems').append(b)
    }
    if (more) {
      const b = document.createElement('button')
      b.textContent = 'Ver anteriores'
      b.onclick = () => archives(true).catch(problem)
      $('#recoveryItems').append(b)
    }
  }
  function describe(k, raw) {
    if (isGame(k)) {
      const g = JSON.parse(raw)
      return `${g.abandoned?'Abandonada · ':''}${stamp(g.last)} · ${stageText(g)} · ${g.moves} turnos · ${held(g)} sectores · ${fmt(g.money)} monedas · ${fmt(g.total)} soldados`
    }
    if (k === 'audio') {
      const p = JSON.parse(raw)
      return (
        'Volumen ' +
        Number(p.volume) +
        ' % · Música ' +
        (p.music ? 'sí' : 'no') +
        ' · Voz ' +
        (p.voice ? 'sí' : 'no')
      )
    }
    return k === 'selected'
      ? modes[Number(raw)]
      : { dark: 'Oscuro', light: 'Claro', system: 'Sistema' }[raw]
  }
  function problem(e) {
    console.warn('Imperium •', e.code || e.message)
    failed = true
    paint(
      !navigator.onLine
        ? 'Sin conexión · Cambios locales'
        : e.code === 'permission-denied'
          ? 'Acceso denegado · Revisá las reglas'
          : e.code === 'auth/popup-closed-by-user'
            ? 'Acceso cancelado'
            : e.name === 'QuotaExceededError'
              ? 'Sin espacio local · Descargá una copia'
              : 'Sin sincronizar · Reintentar',
    )
  }
  async function archives(next = false) {
    const page = await f.getDocs(
      f.query(
        collection('recovery'),
        f.orderBy('at', 'desc'),
        ...(next ? [f.startAfter(archiveCursor)] : []),
        f.limit(10),
      ),
    )
    recoveries = next ? [...recoveries, ...page.docs] : page.docs
    more = page.size === 10
    archiveCursor = page.docs.at(-1)
    details()
    if (!recoveries.length) $('#recoveryItems').textContent = 'Todavía no hay copias de conflictos.'
  }
  function download({ slot, data, at }) {
    validate(slot, data)
    let contents = data
    if (isGame(slot)) {
      const campaigns = [null, null, null, null]
      campaigns[+slot] = JSON.parse(data)
      contents = JSON.stringify({
        format: 'imperium-save',
        version: 2,
        created: Math.floor(at.toMillis()),
        campaigns,
        achievements: {},
      })
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([contents], { type: 'application/json' }))
    a.download =
      'Imperium-' +
      slot +
      '-' +
      Math.floor(at.toMillis()) +
      (isGame(slot) || slot === 'audio' ? '.json' : '.txt')
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 5000)
  }
  function validate(k, raw) {
    if (typeof raw !== 'string' || new TextEncoder().encode(raw).length > 850000)
      throw Error('Tamaño de guardado')
    if (isGame(k)) {
      validateCampaign(raw, +k)
      return
    }
    if (k === 'audio') {
      const p = JSON.parse(raw)
      if (
        !p ||
        typeof p !== 'object' ||
        Object.entries(p).some(([key, v]) => {
          if (['music', 'voice', 'effects', 'reports'].includes(key)) return typeof v !== 'boolean'
          if (['musicLevel', 'volume'].includes(key)) return !Number.isFinite(v) || v < 0 || v > 100
          if (['command', 'defense'].includes(key)) return typeof v !== 'string' || v.length > 1000
          return true
        })
      )
        throw Error('Audio inválido')
    } else if (
      (k === 'theme' && !['light', 'dark', 'system'].includes(raw)) ||
      (k === 'selected' && !isGame(raw))
    )
      throw Error('Preferencia inválida')
    else if (k === 'awards') JSON.parse(raw)
  }
  function apply(k, raw) {
    validate(k, raw)
    applying = true
    try {
      if (k === 'awards') {
        accountHonors.applySolo(raw)
        return
      }
      vault.setItem(keys[k], raw)
      if (k === 'theme') window.applyTheme(raw)
      if (k === 'audio') radio.applySettings?.(JSON.parse(raw))
      if (isGame(k)) {
        refreshSlot(+k)
        if (!playing && !dialog.open && $('#duel').hidden) {
          if (+k === mode) newLevel = slots[mode]?.level ?? 1
          home()
        }
      }
      if (k === 'selected' && !playing && !dialog.open && $('#duel').hidden) {
        mode = +raw
        newLevel = slots[mode]?.level ?? 1
        home()
      }
    } finally {
      applying = false
    }
  }
  function collection(name) {
    return f.collection(db, 'mpUsers', uid, name)
  }
  function snapshot(k, data, rev) {
    return { slot: k, data, rev, at: f.serverTimestamp() }
  }
  function base(k, rev, hash) {
    vault.setItem('sync.base.' + k, JSON.stringify({ rev, hash }))
  }
  let remote = new Map()
  function received(snap) {
    if (changing || snap.metadata.hasPendingWrites) return
    if (snap.metadata.fromCache) {
      connected = false
      paint(navigator.onLine ? 'Esperando a Firebase…' : 'Sin conexión · Cambios locales')
      return
    }
    connected = true
    remote = new Map(snap.docs.map((doc) => [doc.id, doc.data()]))
    schedule(30)
  }
  async function reconcile(k) {
    if (isGame(k) && pendingWrites.has(+k)) return
    let here = local(k),
      there = remote.get(k)
    const old = meta(k)
    if (there && there.rev < old.rev) return
    if (!there && here === null) return
    if (there) validate(k, there.data)
    if (here !== null) validate(k, here)
    let value = here
    const hash = await signature(here)
    if (local(k) !== here || changing) {
      rerun = true
      return
    }
    const unchanged = old.hash === hash
    if (k === 'awards') {
      value = JSON.stringify(
        accountHonors.onlySolo(ImperiumBadges.merge(JSON.parse(here), JSON.parse(there?.data || '{}'))),
      )
      if (!there && value === '{}') return
    } else if (there && here !== there.data) {
      if (here === null || (unchanged && !(isGame(k) && playing && mode === +k))) value = there.data
      else if (old.rev !== there.rev) {
        conflicts.set(k, { local: here, remote: there })
        return
      }
    }
    conflicts.delete(k)
    if (value === null) return
    const digest = value === here ? hash : await signature(value)
    if (local(k) !== here || changing) {
      rerun = true
      return
    }
    if (there?.data === value) {
      if (here !== value) {
        if (isGame(k) && playing && mode === +k) {
          conflicts.set(k, { local: here, remote: there })
          return
        }
        apply(k, value)
      }
      if (old.rev !== there.rev || old.hash !== digest) base(k, there.rev, digest)
      return
    }
    // Sólo guardar sobre la revisión que se leyó. El reloj del teléfono no elige al ganador.
    const ref = f.doc(collection('solo'), k)
    const written = await f.runTransaction(db, async (tx) => {
      const current = (await tx.get(ref)).data()
      if (changing || local(k) !== here) return false
      if ((current?.rev || 0) !== (there?.rev || 0)) return false
      tx.set(ref, snapshot(k, value, (current?.rev || 0) + 1))
      return true
    })
    if (!written) {
      rerun = true
      return
    }
    const rev = (there?.rev || 0) + 1
    if (k === 'awards' && here !== value && here === local(k)) apply(k, value)
    base(k, rev, digest)
    if ((remote.get(k)?.rev || 0) < rev) remote.set(k, { slot: k, data: value, rev })
    if (local(k) !== value) rerun = true
  }
  function underLock(fn) {
    return navigator.locks ? navigator.locks.request('imperium-sync-' + uid, fn) : fn()
  }
  async function choose(k, c, takeLocal) {
    if (busy) return
    if (isGame(k) && playing && mode === +k) {
      home()
      schedule(0)
      return
    }
    busy = true
    paint('Guardando ambas versiones…')
    try {
      await underLock(async () => {
        const ref = f.doc(collection('solo'), k),
          archive = f.doc(collection('recovery'))
        const kept = takeLocal ? c.local : c.remote.data,
          digest = await signature(kept)
        const rev = await f.runTransaction(db, async (tx) => {
          const current = (await tx.get(ref)).data()
          if (current?.rev !== c.remote.rev || local(k) !== c.local || changing)
            throw Error('Cambió la campaña')
          tx.set(archive, snapshot(k, takeLocal ? current.data : c.local, current.rev))
          if (takeLocal) tx.set(ref, snapshot(k, c.local, current.rev + 1))
          return current.rev + Number(takeLocal)
        })
        if (!takeLocal && local(k) !== c.local) return
        if (!takeLocal) apply(k, kept)
        base(k, rev, digest)
        if ((remote.get(k)?.rev || 0) <= rev) remote.set(k, { slot: k, data: kept, rev })
        conflicts.delete(k)
      })
    } finally {
      busy = false
      schedule(0)
    }
  }
  function schedule(delay = 750) {
    if (!uid || changing) return
    if (!navigator.onLine) {
      paint('Sin conexión · Cambios locales')
      return
    }
    if (!connected) return
    if (busy) {
      rerun = true
      return
    }
    clearTimeout(timer)
    if (!conflicts.size) paint('Sincronizando…')
    timer = setTimeout(flush, delay)
  }
  async function flush() {
    if (busy || changing || !connected || !navigator.onLine) return
    busy = true
    rerun = false
    try {
      await underLock(async () => {
        let failure
        for (const k of Object.keys(keys)) {
          if (changing || !connected) break
          try {
            await reconcile(k)
          } catch (e) {
            failure ??= e
          }
        }
        if (failure) throw failure
      })
      if (!connected || changing) return
      if (!conflicts.size && !rerun && !pendingWrites.size) {
        last = Date.now()
        vault.setItem('sync.last', String(last))
      }
      failed = false
    } catch (e) {
      problem(e)
    } finally {
      busy = false
      if (rerun) schedule(150)
      else if (!failed && connected && !changing)
        paint(
          !navigator.onLine
            ? 'Sin conexión · Cambios locales'
            : conflicts.size
              ? 'Elegí entre dos versiones'
              : pendingWrites.size
                ? 'Falta espacio local'
                : 'Sincronizado',
        )
    }
  }
  function watch() {
    f.onSnapshot(collection('solo'), { includeMetadataChanges: true }, received, problem)
    let legacy = [],
      privateRows = []
    function turnsChanged() {
      const rows = [...legacy, ...privateRows]
      const due = rows.filter((x) => x.clock === 'turn' && x.turn && x.state === 'active')
      const fresh = due.find((x) => !turns.some((t) => t.id === x.id && t.round === x.round))
      turns = due
      const el = $('#turnAlert')
      el.hidden = !due.length
      el.textContent =
        due.length > 1
          ? '⚔ Tenés ' + due.length + ' turnos pendientes'
          : '⚔ Tu turno · ' + (due[0]?.name || '')
      if (fresh) {
        const text = 'Te toca jugar con ' + fresh.name + ' contra ' + fresh.rival + '.'
        toast(text)
        if (!document.hidden && $('#duel').hidden) radio.action('join', text)
      }
    }
    f.onSnapshot(
      collection('matches'),
      (snap) => {
        if (snap.metadata.fromCache || changing) return
        legacy = snap.docs.map((d) => ({ ...d.data(), id: d.id }))
        accountHonors.verified(legacy)
        turnsChanged()
      },
      problem,
    )
    ImperiumPrivate.client(f, db, uid).watch(
      (rows) => {
        if (changing) return
        privateRows = rows
        accountHonors.verified(rows, true)
        turnsChanged()
      },
      (e) => {
        console.warn('Partidas privadas •', e.code || e.message)
        // Las campañas individuales pueden sincronizarse aunque falten las reglas nuevas.
      },
    )
  }
  function switchAccount(id, copy = false) {
    checkpoint()
    if (pendingWrites.size) throw Error('Hay cambios sin guardar')
    if (copy) {
      for (const k of backupKeys) {
        let value = localStorage.getItem(k)
        const dest = vault.path(k, id)
        const i = modes.findIndex((_, i) => slotKey(i) === k)
        // Migrar la copia preparada en memoria. La partida original conserva su formato.
        if (i >= 0 && slots[i] && versions[i] === value && JSON.parse(value).revision !== 2)
          value = JSON.stringify(slots[i])
        if (value !== null && localStorage.getItem(dest) === null) localStorage.setItem(dest, value)
      }
      localStorage.setItem('imperium.migrated', id)
    }
    if (!$('#duel').hidden && id) sessionStorage.setItem('imperium.openDuel', '1')
    changing = true
    localStorage.setItem(vault.marker, id)
    location.reload()
  }
  function account(u) {
    user = u
    const id = u?.uid || ''
    if (changing) return
    try {
      if (id === uid) {
        if (user) {
          paint('Sincronizando…')
          watch()
          if (vault.getItem('push.token'))
            setPush(true, true).catch(() => {
              pushStatus = 'Revisá el permiso de avisos de turno.'
            })
        } else paint('Entrar con Google')
        return
      }
      if (
        !uid &&
        id &&
        !localStorage.getItem('imperium.migrated') &&
        backupKeys.some((k) => localStorage.getItem(k) !== null)
      ) {
        checkpoint()
        changing = true
        panel.innerHTML =
          '<h2>¿Vinculamos tus guardados?</h2><p id="destination"></p><p>Copiá las partidas, preferencias y logros de este dispositivo a tu perfil. El original queda disponible sin cuenta. Si hay dos versiones, vas a poder elegir cuál continuar.</p><button class="primary" id="linkGuest">Vincular y conservar el original</button><button class="wide" id="skipGuest">Mantener separados</button>'
        $('#destination').textContent = u.email || u.displayName || 'Cuenta de Google'
        const chooseMigration = (copy) => {
          try {
            switchAccount(id, copy)
          } catch (e) {
            changing = false
            problem(e)
          }
        }
        $('#linkGuest').onclick = () => chooseMigration(true)
        $('#skipGuest').onclick = () => chooseMigration(false)
        panel.oncancel = (e) => e.preventDefault()
        if (!panel.open) panel.showModal()
      } else switchAccount(id)
    } catch (e) {
      problem(e)
    }
  }
  async function connect() {
    if (!boot) {
      const url = 'https://www.gstatic.com/firebasejs/13.5.1/firebase-'
      boot = Promise.all(['app', 'auth', 'firestore'].map((k) => import(url + k + '.js')))
        .then((parts) => {
          f = Object.assign({}, ...parts)
          app = f.initializeApp(config, 'imperium')
          auth = f.getAuth(app)
          db = f.getFirestore(app)
          f.onAuthStateChanged(auth, account, problem)
          return { f, auth, db }
        })
        .catch((e) => {
          boot = null
          throw e
        })
    }
    return boot
  }
  async function login() {
    if (!auth) await connect()
    return f.signInWithPopup(auth, new f.GoogleAuthProvider())
  }
  let pushStatus = ''
  async function setPush(enabled, refresh = false) {
    if (!uid || !navigator.onLine || !('Notification' in window) || !('serviceWorker' in navigator))
      throw Error('Avisos no disponibles en este navegador o sin conexión.')
    if (
      enabled &&
      Notification.permission !== 'granted' &&
      (refresh || (await Notification.requestPermission()) !== 'granted')
    )
      throw Error('Avisos sin permiso en este dispositivo.')
    await connect()
    const sdk = await import('https://www.gstatic.com/firebasejs/13.5.1/firebase-messaging.js')
    if (!(await sdk.isSupported())) throw Error('Avisos no compatibles con este dispositivo.')
    const messaging = sdk.getMessaging(app),
      old = vault.getItem('push.token')
    const ref = collection('devices')
    if (!enabled) {
      const docs = await f.getDocsFromServer(ref)
      for (const d of docs.docs)
        if (d.data().token === old)
          await f.runTransaction(db, async (tx) => {
            if ((await tx.get(d.ref)).data()?.token === old) tx.delete(d.ref)
          })
      await sdk.deleteToken(messaging)
      vault.removeItem('push.token')
      pushStatus = 'Avisos desactivados.'
    } else {
      const vapidKey = (await f.getDocFromServer(f.doc(db, 'mpConfig', 'notifications'))).data()
        ?.vapidKey
      if (!vapidKey)
        throw Error(
          'Avisos pendientes de configurar en Firebase. Podés ver tus turnos dentro del juego.',
        )
      const registration = await navigator.serviceWorker.getRegistration()
      if (!registration?.active)
        throw Error('Avisos pendientes de que se complete la instalación de la PWA.')
      const token = await sdk.getToken(messaging, { vapidKey, serviceWorkerRegistration: registration })
      if (token !== old || !refresh) {
        await f.runTransaction(db, async (tx) => {
          const slots = []
          for (let i = 0; i < 5; i++) slots.push(await tx.get(f.doc(ref, String(i))))
          const target =
            slots.find((d) => d.data()?.token === token) ||
            slots.find((d) => old && d.data()?.token === old) ||
            slots.find((d) => !d.exists()) ||
            slots.sort((a, b) => a.data().at.toMillis() - b.data().at.toMillis())[0]
          tx.set(target.ref, { token, at: f.serverTimestamp() })
        })
        vault.setItem('push.token', token)
      }
      pushStatus = 'Avisos push activos en este equipo. La entrega depende de que el servicio de notificaciones esté conectado.'
    }
    if (panel.open) details()
  }
  async function logout() {
    checkpoint()
    if (!navigator.onLine) throw Error('Se requiere conexión')
    await connect()
    if (vault.getItem('push.token')) await setPush(false).catch(() => {})
    return f.signOut(auth)
  }
  window.imperiumCloud = { connect, login, logout }
  button.onclick = () => {
    details()
    panel.showModal()
    if (navigator.onLine) connect().catch(problem)
  }
  $('#turnAlert').onclick = () => {
    if (playing) home()
    if ($('#duel').hidden) $('#openDuel')?.click()
    else document.querySelector('#duel [data-act=lobby]')?.click()
  }
  window.addEventListener('imperium-saved', (e) => {
    if (!applying && (Object.values(keys).includes(e.detail) || e.detail === awardsKey)) schedule()
  })
  window.addEventListener('storage', (e) => {
    if (e.key === vault.marker && (e.newValue || '') !== uid) {
      changing = true
      checkpoint()
      location.reload()
      return
    }
    if (Object.values(keys).some((k) => vault.path(k) === e.key)) schedule()
  })
  window.addEventListener('online', () => {
    if (uid) {
      connect()
        .then(() => schedule(0))
        .catch(problem)
    }
  })
  window.addEventListener('offline', () => {
    if (uid) paint('Sin conexión · Cambios locales')
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && uid) schedule(0)
    else if (uid && navigator.onLine)
      connect()
        .then(() => schedule(0))
        .catch(problem)
  })
  paint(!navigator.onLine && uid ? 'Sin conexión · Cambios locales' : label)
  if (uid && navigator.onLine) connect().catch(problem)
})()
