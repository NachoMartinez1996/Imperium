// Catálogo compartido por la PWA y el árbitro. Los identificadores de 1.x siguen vigentes.
;(function () {
  const general = {
    advance: 2,
    peace: 1,
    shield: 1,
    army: 1000,
    work: 100,
    rent: 1,
    tower: 3,
    finance: 50000,
    military: 1,
    economic: 1,
    jump: 2,
    galaxy: 40,
    ultimate: 1,
    variety: 5,
    perfect: 3,
    trader: 10,
    envoy: 5,
    fort: 10,
    dual: 1,
    network: 5,
    graduates: 1,
    builder: 18,
    cadets: 1000,
    industry: 1000000,
    spark: 1,
    grid: 60,
    renewables: 3,
    academyGrid: 3,
  }
  const entries = [
    ['spark','Primera chispa','Construí una instalación generadora de energía.','Energía','Individual y en línea'],
    ['grid','Red imperial','Alcanzá 60 unidades de capacidad eléctrica instalada.','Energía','Individual y en línea',60],
    ['renewables','Energía diversificada','Construí tres tipos de generadores.','Energía','Individual y en línea',3],
    ['academyGrid','Ciudad de cadetes','Alcanzá una academia de nivel 3.','Ejército','Individual y en línea',3],
    [
      'builder',
      'Ciudad enciclopédica',
      'Reuní los 18 tipos de inmuebles en una campaña.',
      'Economía',
      'Individual y en línea',
      18,
    ],
    [
      'cadets',
      'Escuela de oficiales',
      'Formá 1.000 soldados en la academia.',
      'Ejército',
      'Individual y en línea',
      1000,
    ],
    [
      'industry',
      'Motor imperial',
      'Generá un millón de monedas en una campaña.',
      'Economía',
      'Individual y en línea',
      1000000,
    ],
    [
      'front',
      'Frontera abierta',
      'Conquistá tu primer territorio en línea.',
      'Ejército',
      'Multijugador',
    ],
    ['steel', 'Escudo de acero', 'Resistí una ofensiva en línea.', 'Ejército', 'Multijugador'],
    ['crown', 'Corona imperial', 'Ganá una partida competitiva.', 'Competencia', 'Duelo o carrera'],
    [
      'fire',
      'Bautismo de fuego',
      'Ganá una batalla contra otro jugador.',
      'Competencia',
      'Duelo o carrera',
    ],
    [
      'bunker',
      'Fortaleza inexpugnable',
      'Repelé diez ataques humanos en una partida.',
      'Competencia',
      'Duelo o carrera',
      10,
    ],
    ['rematch', 'La revancha', 'Ganá una revancha competitiva.', 'Competencia', 'Duelo o carrera'],
    [
      'deadline',
      'A contrarreloj',
      'Defendé con éxito antes de que venza el plazo.',
      'Competencia',
      'Con plazo de defensa',
    ],
    ['market', 'Potencia de ultramar', 'Ganá por economía en línea.', 'Competencia', 'Duelo o carrera'],
    [
      'veteran',
      'Veterano de guerra',
      'Completá diez partidas en línea.',
      'Competencia',
      'Multijugador',
      10,
    ],
    ['pledge', 'Palabra empeñada', 'Concretá tu primer acuerdo.', 'Diplomacia', 'Multijugador'],
    ['diplomat', 'Diplomático', 'Cerrá cinco acuerdos en una partida.', 'Diplomacia', 'Multijugador', 5],
    ['credit', 'Crédito de confianza', 'Concretá un préstamo.', 'Diplomacia', 'Multijugador'],
    [
      'peacekeeper',
      'Alto el fuego',
      'Detené una ofensiva con un pacto.',
      'Diplomacia',
      'Duelo o carrera',
    ],
    [
      'together',
      'Unidos somos más',
      'Ganá una ofensiva conjunta.',
      'Cooperación',
      'Cooperativa o alianza',
    ],
    [
      'help',
      'Puente de ayuda',
      'Compartí dinero o tropas con tu aliado.',
      'Cooperación',
      'Odisea cooperativa',
    ],
    ['orbit', 'Rumbo a las estrellas', 'Alcanzá Nerea en línea.', 'Odisea', 'Ambas Odiseas en línea', 2],
    [
      'race',
      'Conquistador interplanetario',
      'Ganá la carrera de 40 mundos.',
      'Odisea',
      'Odisea competitiva',
      40,
    ],
    [
      'team',
      'Dos banderas, un destino',
      'Ganá junto con tu aliado.',
      'Cooperación',
      'Odisea cooperativa',
    ],
    [
      'stars',
      'Hermanos de las estrellas',
      'Completá los 40 mundos en equipo.',
      'Odisea',
      'Odisea cooperativa',
      40,
    ],
    [
      'relay',
      'Relevo imperial',
      'Terminá diez turnos propios en una partida.',
      'Competencia',
      'Por turnos',
      10,
    ],
  ]
  const goals = { ...general, ...Object.fromEntries(entries.map(([id, , , , , n]) => [id, n || 1])) }
  function merge(...records) {
    const out = {}
    for (const source of records)
      for (const [id, goal] of Object.entries(goals)) {
        const item = source?.[id]
        if (!item || !Number.isSafeInteger(item.value) || item.value <= 0) continue
        const value = Math.min(goal, Math.max(item.value, out[id]?.value || 0))
        const date =
          item.value >= goal &&
          Number.isSafeInteger(item.at) &&
          item.at > 0 &&
          item.at <= 8640000000000000
            ? item.at
            : null
        const at = date && out[id]?.at ? Math.min(date, out[id].at) : date || out[id]?.at || null
        out[id] = { value, at }
      }
    return out
  }
  function measure(values, at) {
    return merge(Object.fromEntries(Object.entries(values).map(([k, value]) => [k, { value, at }])))
  }
  function shared(zones, groups, army, work, money, defenses, joined, sales, treaties, income, trained) {
    const buildings = zones.flatMap((z) => z.props),
      leases = buildings.filter((b) => b.rent)
    return {
      advance: zones.length,
      peace: joined,
      shield: defenses,
      army,
      work,
      rent: leases.length,
      tower: Math.max(0, ...buildings.map((b) => b.level)),
      finance: Math.floor(money),
      variety: new Set(buildings.map((b) => groups[b.kind][4])).size,
      perfect: Math.max(0, ...zones.map((z) => z.props.filter((b) => b.rent && b.level === 3).length)),
      trader: sales,
      envoy: treaties,
      fort: defenses,
      graduates: trained,
      builder: new Set(buildings.map((b) => b.kind)).size,
      cadets: trained,
      industry: Math.floor(income),
      spark: Number(buildings.some(b=>[2,15,16,18,19].includes(b.kind))),
      grid: buildings.reduce((n,b)=>n+(({2:24,15:16,16:60,18:8,19:32})[b.kind]||0)*b.level,0),
      renewables: new Set(buildings.filter(b=>[2,15,16,18,19].includes(b.kind)).map(b=>b.kind)).size,
      academyGrid: Math.max(0,...buildings.filter(b=>b.kind===17).map(b=>b.level)),
    }
  }
  const api = { general, goals, entries, merge, measure, shared }
  if (typeof module === 'object') module.exports = api
  else window.ImperiumBadges = api
})()
