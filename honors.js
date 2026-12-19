;(() => {
  const { general, goals, entries, measure, merge, shared } = ImperiumBadges
  const localKey = 'imperium.personalBests',
    onlineKey = 'imperium.verifiedCache',
    privateKey = 'imperium.privateHonors'
  const read = (key) => {
    try {
      return JSON.parse(vault.getItem(key)) || {}
    } catch {
      return {}
    }
  }
  const categories = {
    advance: 'Ejército',
    army: 'Ejército',
    fort: 'Ejército',
    shield: 'Ejército',
    graduates: 'Ejército',
    peace: 'Diplomacia',
    envoy: 'Diplomacia',
    jump: 'Odisea',
    galaxy: 'Odisea',
    network: 'Odisea',
    ultimate: 'Odisea',
    military: 'Conquista',
    economic: 'Conquista',
    dual: 'Conquista',
  }
  const catalog = [
    ...marks.map(([id, title, desc]) => [
      id,
      title,
      desc,
      categories[id] || 'Economía',
      ['jump', 'galaxy', 'network', 'ultimate'].includes(id)
        ? 'Odisea individual y en línea'
        : 'Individual y en línea',
    ]),
    ...entries,
  ]
  const onlySolo = (source) =>
    Object.fromEntries(Object.entries(merge(source)).filter(([k]) => Object.hasOwn(general, k)))
  function trackSolo(g, notify = false) {
    const zones = [g, ...g.past].flatMap((w) => w.zones.filter((z) => z.owner === 1))
    const a = g.stats
    const progress = shared(
      zones,
      props,
      Math.max(g.total, g.peak),
      g.workers,
      g.money,
      a.repelled,
      a.joined,
      a.sales,
      a.treaties,
      a.produced + a.rents,
      g.graduated || 0,
    )
    if(g.power!==1)for(const id of ['spark','grid','renewables','academyGrid'])delete progress[id]
    // Los mejores valores de campañas diferentes se comparan, nunca se suman.
    progress.advance = Math.max(held(g), g.past.length ? 2 : 0)
    progress.network = [g, ...g.past].filter((w) => rentTotal(w) > 0).length
    if (g.mode === 3) {
      progress.galaxy = g.past.length + (victory(g) ? 1 : 0)
      progress.jump = stage(g)
    }
    const values = measure(progress, Date.now())
    for (const [id, , , test] of marks)
      if (test(g)) values[id] = { value: goals[id], at: awards[id] || Date.now() }
    const previous = read(localKey)
    const best = onlySolo(merge(previous, values))
    if (notify) {
      const added = entries.filter(([id]) => best[id]?.at && !previous[id]?.at && !online[id]?.at)
      if (added.length)
        queueMicrotask(() => toast('Logro desbloqueado · ' + added.map((x) => x[1]).join(' · ')))
    }
    try {
      vault.setItem(localKey, JSON.stringify(best))
    } catch {
      warnStorage()
    }
  }
  function solo() {
    const historical = {}
    for (const [id] of marks) if (awards[id]) historical[id] = { value: goals[id], at: awards[id] }
    return onlySolo(merge(read(localKey), historical))
  }
  function applySolo(raw) {
    const values = onlySolo(JSON.parse(raw))
    const earned = {}
    for (const [id] of marks) if (values[id]?.at) earned[id] = values[id].at
    vault.setItem(localKey, JSON.stringify(values))
    vault.setItem(awardsKey, JSON.stringify(earned))
    awards = earned
  }
  let online = merge(read(onlineKey)),
    privateOnline = merge(read(privateKey)),
    verifiedRows = [],
    trustedRows = [],
    legacyReady = false,
    privateReady = false
  function awardRows(matches) {
    const finish = matches
      .map((m) => m.completedAt)
      .filter((n) => Number.isSafeInteger(n) && n > 0)
      .sort((a, b) => a - b)
    return merge(...matches.map((m) => m.honors), measure({ veteran: finish.length }, finish[9] || null))
  }
  function verified(matches, trusted = false) {
    const before = merge(online, privateOnline)
    if (trusted) {
      trustedRows = matches
      privateReady = true
    } else {
      verifiedRows = matches
      legacyReady = true
      online = awardRows(verifiedRows)
    }
    if (privateReady) {
      privateOnline = awardRows(trustedRows)
      if (legacyReady && trustedRows.some((m) => m.completedAt > 0)) {
        const allDates = [...verifiedRows, ...trustedRows]
          .map((m) => m.completedAt)
          .filter((n) => Number.isSafeInteger(n) && n > 0)
          .sort((a, b) => a - b)
        if (!online.veteran?.at)
          privateOnline = merge(
            privateOnline,
            measure({ veteran: allDates.length }, allDates[9] || null),
          )
      }
    }
    try {
      vault.setItem(onlineKey, JSON.stringify(online))
      vault.setItem(privateKey, JSON.stringify(privateOnline))
    } catch {}
    const all = merge(online, privateOnline)
    const added = catalog.filter(([id]) => all[id]?.at && !before[id]?.at)
    if (added.length) toast('Logros en línea • ' + added.map((x) => x[1]).join(' · '))
    if (dialog.open && $('#honorList')) renderHonors($('#honorCategory').value)
  }
  function renderHonors(category = 'Todas') {
    const personal = solo(),
      all = merge(personal, online, privateOnline)
    const groups = ['Todas', ...new Set(catalog.map((x) => x[3]))]
    const total = catalog.filter(([id]) => all[id]?.at).length
    const body = `<small>${vault.uid ? 'Logros de tu cuenta' : 'Logros de este dispositivo'}</small><h2>Logros · ${total} de ${catalog.length}</h2>
 <p>El mejor progreso se conserva entre campañas. Los logros privados se calculan entre participantes. Los del árbitro quedan distinguidos como validados.</p>
 <label class="row">Categoría<select id="honorCategory">${groups.map((x) => '<option>' + x + '</option>').join('')}</select></label><div id="honorList"></div>`
    if (dialog.open) dialog.close()
    modal(body)
    const select = $('#honorCategory')
    select.value = category
    select.onchange = () => {
      $('#honorList').innerHTML = groups
        .slice(1)
        .filter((k) => select.value === 'Todas' || select.value === k)
        .map((k) => {
          const items = catalog.filter((x) => x[3] === k)
          return (
            `<details ${select.value === 'Todas' ? '' : 'open'}><summary>${k} · ${items.filter(([id]) => all[id]?.at).length}/${items.length}</summary>` +
            items
              .map(([id, title, desc, , mode]) => {
                const record = all[id],
                  n = record?.value || 0
                const via = [
                  personal[id]?.at ? 'Individual' : '',
                  privateOnline[id]?.at ? 'En línea · Privado' : '',
                  online[id]?.at ? 'En línea · Validado' : '',
                ]
                  .filter(Boolean)
                  .join(' + ')
                return `<article class="badge ${record?.at ? 'earned' : ''}"><span>${record?.at ? '✦' : '◇'}</span><div><h3>${title}</h3><small>${mode}</small><p>${desc}</p><progress value="${n}" max="${goals[id]}"></progress> ${fmt(n)} / ${fmt(goals[id])}<p>${record?.at ? via + ' · ' + new Date(record.at).toLocaleString('es-AR', { hour12: false }) : 'Pendiente'}</p></div></article>`
              })
              .join('') +
            '</details>'
          )
        })
        .join('')
    }
    select.onchange()
  }
  window.trackSolo = trackSolo
  window.renderHonors = renderHonors
  window.accountHonors = {
    solo,
    applySolo,
    verified,
    onlySolo,
    localKey,
    earnedTitles: (records) => catalog.filter(([id]) => records?.[id]?.at).map((x) => x[1]),
  }
  slots.filter(Boolean).forEach((g) => trackSolo(g))
})()
