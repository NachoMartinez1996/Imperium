const test = require('node:test'),
  assert = require('node:assert/strict')
const {
  advance,
  view,
  create,
  command,
  join,
  STEP,
  providence,
  economy,
  evaluate,
  Invalid,
} = require('../server/engine.cjs')
const A = { name: 'A', color: '#008866', sigil: '★' },
  B = { ...A, name: 'B', color: '#ee2211' }
function game(clock = 'turn', o = {}) {
  const g = create(
    { kind: 'duel', mode: 0, level: 1, clock, goal: 'both', ai: false, events: false, limit: 0, ...o },
    A,
    0,
  )
  join(g, B, 0)
  return g
}
const act = (g, i, type, a = {}) => command(g, i, { type, ...a })
const round = (g) => {
  act(g, 0, 'end')
  act(g, 1, 'end')
}
function front(clock, n = 70) {
  const g = game(clock)
  g.worlds[1].zones[1].owner = 1
  g.players[0].army = 500
  g.players[1].army = n
  act(g, 0, 'attack', { zone: 1, n: 200 })
  return g
}
const propose = (g, kind, opts = {}) => {
  act(g, 0, 'propose', {
    kind,
    term: 3,
    interest: 10,
    zone: 0,
    dest: 12,
    item: 0,
    price: 100,
    buy: false,
    ...opts,
  })
  return g.offers.at(-1).id
}
test('36 configuraciones equilibradas, identidades y niebla de guerra', () => {
  for (const clock of ['turn', 'live', 'delay'])
    for (let mode = 0; mode < 3; mode++)
      for (let level = 0; level < 4; level++) {
        const g = game(clock, { mode, level, ai: true }),
          w = g.worlds[1]
        assert.deepEqual(economy(g, 0), economy(g, 1))
        assert.ok(!w.zones[0].links.includes(mode ? 14 : 12))
        assert.equal(view(g, 0).rival.army, undefined)
        assert.deepEqual(
          g.players.map((x) => [x.money, x.army]),
          [
            [800, 100],
            [800, 100],
          ],
        )
        assert.throws(() => join(g, A, 0), Invalid)
      }
})
test('200 contra 70, reserva 300, victoria con 130 y empate defensivo', () => {
  for (const n of [70, 200, 310]) {
    const g = front('live', n)
    assert.equal(g.players[0].army, 300 + Math.max(200 - n, 0))
    assert.equal(g.players[1].army, Math.max(0, n - 200))
    assert.equal(g.worlds[1].zones[1].owner, n >= 200 ? 1 : 0)
  }
})
test('turno, acción militar única, defensa con trabajadores y producción por ronda', () => {
  const g = front('turn')
  assert.equal(g.players[0].army, 300)
  assert.throws(() => act(g, 0, 'attack', { zone: 2, n: 10 }), Invalid)
  advance(g, 99999999)
  assert.equal(g.players[0].money, 800)
  act(g, 0, 'end')
  assert.throws(() => act(g, 1, 'end'), Invalid)
  act(g, 1, 'work', { n: 20, recall: false })
  const id = g.pending[0].id
  act(g, 1, 'defend', { n: 70, recall: 20, id })
  assert.throws(() => act(g, 1, 'defend', { n: 70, recall: 20, id }), Invalid)
  act(g, 1, 'end')
  assert.equal(g.players[0].army, 430)
  assert.equal(g.players[0].money, 960)
})
test('ocho horas con las dos apps cerradas, un solo cobro y una resolución', () => {
  const g = front('delay'),
    due = 28800000
  assert.equal(g.pending[0].due, due)
  advance(g, due - 1)
  assert.equal(g.players[0].army, 300)
  advance(g, due)
  assert.equal(g.players[0].army, 430)
  const before = JSON.stringify(g)
  advance(g, due)
  advance(g, due - 4000)
  assert.equal(JSON.stringify(g), before)
  assert.equal(g.players[0].money, 800 + 96 * 140)
})
test('diplomacia exige consentimiento y nunca acredita dos veces', () => {
  const g = game(),
    id = propose(g, 'Dinero')
  assert.equal(g.players[0].money, 800)
  assert.throws(() => act(g, 0, 'accept', { id }), Invalid)
  act(g, 1, 'accept', { id })
  assert.throws(() => act(g, 1, 'accept', { id }), Invalid)
  assert.deepEqual(
    g.players.map((x) => x.money),
    [700, 900],
  )
  for (const [type, i] of [
    ['reject', 1],
    ['cancel', 0],
  ]) {
    const id = propose(g, 'Dinero')
    act(g, i, type, { id })
    assert.throws(() => act(g, 1, 'accept', { id }), Invalid)
  }
  const loan = propose(g, 'Préstamo')
  act(g, 1, 'accept', { id: loan })
  round(g)
  round(g)
  round(g)
  assert.equal(g.players[0].money, 700 + 420 + 10)
  assert.deepEqual(g.loans, [])
})
test('tregua devuelve la expedición y exige consentimiento', () => {
  const g = front('delay')
  act(g, 1, 'accept', { id: propose(g, 'Tregua') })
  assert.equal(g.players[0].army, 500)
  assert.deepEqual(g.pending, [])
  assert.throws(() => act(structuredClone(g), 0, 'attack', { n: 1, zone: 1 }), Invalid)
})
test('inmuebles, alquiler temporal y transferencia sin duplicación', () => {
  const g = game(),
    w = g.worlds[1]
  act(g, 0, 'build', { zone: 0, kind: 0 })
  const item = w.zones[0].props[0].id
  act(g, 0, 'rent', { zone: 0, id: item })
  act(g, 1, 'accept', { id: propose(g, 'Alquiler', { item }) })
  assert.equal(economy(g, 1).rental, 60)
  assert.equal(economy(g, 0).rental, 0)
  assert.throws(() => act(g, 0, 'sell', { zone: 0, id: item }), Invalid)
  round(g)
  round(g)
  round(g)
  assert.equal(economy(g, 0).rental, 60)
  act(g, 1, 'accept', { id: propose(g, 'Propiedad', { item }) })
  assert.equal(w.zones[0].props.length, 0)
  assert.equal(w.zones[12].props[0].owner, 1)
})
test('academia manual y automática por tiempo y por ronda', () => {
  for (const clock of ['live', 'turn']) {
    const g = game(clock),
      p = g.players[0]
    p.money = 5000
    act(g, 0, 'build', { zone: 0, kind: 17 })
    act(g, 0, 'rent', { zone: 0, id: g.worlds[1].zones[0].props[0].id })
    act(g, 0, 'auto', { enabled: true })
    if (clock === 'turn') {
      round(g)
      round(g)
    } else advance(g, 2 * STEP)
    assert.equal(p.army, 300)
    assert.equal(p.money, 5000 - 1250 - 3 * 800 + 305 * 2)
    act(g, 0, 'auto', { enabled: false })
    if (clock === 'turn') {
      round(g)
      round(g)
    } else advance(g, 4 * STEP)
    assert.equal(p.army, 400)
    assert.ok(!p.course)
  }
})
function readyEconomy(g) {
  for (let j = 0; j < 8; j++) {
    const z = g.worlds[1].zones[j]
    z.owner = 0
    z.props = [{ rent: true, kind: 2, level: 2, owner: 0 }]
  }
  g.players[0].money = 20000
  evaluate(g)
}
test('economía exige tres rondas o 15 min continuos y se reinicia al perder una meta', () => {
  for (const clock of ['live', 'turn']) {
    const g = game(clock)
    readyEconomy(g)
    if (clock === 'live') advance(g, STEP * 3 - 1)
    else {
      round(g)
      round(g)
    }
    assert.equal(g.result, null)
    g.players[0].money = 0
    evaluate(g)
    readyEconomy(g)
    assert.equal(g.players[0].streak, 0)
    if (clock === 'live') advance(g, g.at + STEP * 3)
    else {
      round(g)
      round(g)
      round(g)
    }
    assert.equal(g.result.winner, 0)
    const result = structuredClone(g.result)
    act(g, 0, 'continue')
    assert.equal(g.state, 'finished')
    act(g, 1, 'continue')
    assert.equal(g.state, 'active')
    assert.deepEqual(result, g.result)
  }
})
test('cartas, privacidad y vencimiento de los efectos', () => {
  const g = game()
  providence(g, 1, 0)
  assert.equal(economy(g, 0).unit, 8)
  providence(g, 3, 0)
  assert.equal(view(g, 0).rival.army, 100)
  providence(g, 5, 0)
  assert.equal(g.players[0].army, 90)
  round(g)
  round(g)
  round(g)
  assert.equal(economy(g, 0).unit, 10)
  assert.equal(view(g, 0).rival.army, undefined)
})
test('límite, empate, rendición y doble voto para revancha', () => {
  const g = game('turn', { limit: 1 })
  advance(g, 3600000)
  assert.equal(g.result.winner, -1)
  const h = game()
  act(h, 1, 'accept', { id: propose(h, 'Rendición') })
  assert.equal(h.result.winner, 1)
  assert.equal(act(h, 1, 'rematch'), undefined)
  assert.equal(act(h, 0, 'rematch'), 'rematch')
})
test('Odiseas • 39 viajes y 40 metas militares preparadas por variante', () => {
  for (const kind of ['race', 'coop']) {
    const g = game('live', { kind })
    for (let n = 1; n <= 40; n++) {
      const w = g.worlds[n]
      assert.equal(w.level, Math.floor((n - 1) / 10))
      for (const z of w.zones) if (z.cap !== 1) z.owner = 0
      evaluate(g)
      if (n === 40) break
      assert.throws(() => act(g, 0, 'ship'), Invalid)
      g.players[0].money = 1e8
      act(g, 0, 'ship')
      if (kind === 'coop') {
        assert.throws(() => act(g, 0, 'travel'), Invalid)
        g.players[1].money = 1e8
        act(g, 1, 'ship')
      }
      act(g, 0, 'travel')
      g.players[0].money = 0
      assert.equal(g.players[1].n, kind === 'race' ? 1 : n + 1)
    }
    assert.equal(g.result.winner, kind === 'coop' ? 2 : 0)
  }
})
test('ofensiva aliada comparte bajas, conserva reservas y evita la doble movilización', () => {
  const g = game('turn', { kind: 'coop' })
  const z = g.worlds[1].zones[1]
  z.links = [0, 12]
  z.d = 90
  act(g, 0, 'support', { n: 60, zone: 1 })
  assert.equal(g.players[0].army, 40)
  act(g, 0, 'end')
  act(g, 1, 'attack', { n: 60, zone: 1 })
  assert.deepEqual(
    g.players.map((p) => p.army),
    [55, 55],
  )
  assert.equal(g.support.length, 0)
  assert.equal(z.owner, 1)
})
test('una propiedad modificada invalida el consentimiento anterior', () => {
  const g = game()
  g.players[0].money = 5000
  act(g, 0, 'build', { zone: 0, kind: 0 })
  const item = g.worlds[1].zones[0].props[0].id
  const id = propose(g, 'Propiedad', { item })
  act(g, 0, 'upgrade', { zone: 0, id: item })
  assert.throws(() => act(g, 1, 'accept', { id }), Invalid)
  assert.equal(g.players[1].money, 800)
})
test('defensa antes de la hora límite y evacuación automática', () => {
  const g = front('delay')
  advance(g, 28800000 - 1)
  act(g, 1, 'recruit', { n: 140 })
  act(g, 1, 'defend', { n: 210, id: g.pending[0].id, recall: 0 })
  advance(g, 28800000)
  assert.equal(g.players[1].army, 10)
  assert.equal(g.worlds[1].zones[1].owner, 1)
  const h = front('delay')
  act(h, 1, 'policy', { policy: 'evacuate' })
  advance(h, 28800000)
  assert.equal(h.players[1].army, 70)
  assert.equal(h.players[0].army, 500)
})
test('una orden no fija resultados, precios ni cantidades negativas', () => {
  const g = game()
  for (const n of [-1, 1.1, '100', NaN, Infinity, 10000000000000])
    assert.throws(() => act(g, 0, 'recruit', { n }), Invalid)
  act(g, 0, 'recruit', { n: 5, price: 0, winner: 0, money: 100000, at: 9999 })
  assert.equal(g.result, null)
  assert.equal(g.players[0].money, 750)
  assert.equal(g.at, 0)
})

test('predeterminado asincrónico sin vencimiento ni producción por tiempo', () => {
  const g = game(undefined, { clock: undefined })
  assert.equal(g.o.clock, 'turn')
  assert.equal(require('../server/engine.cjs').nextDue(g), null)
  advance(g, 3600000 * 240)
  assert.equal(g.turn, 0)
  assert.equal(g.round, 1)
  assert.equal(g.players[0].money, 800)
  act(g, 0, 'end')
  assert.equal(g.turn, 1)
  advance(g, 3600000 * 480)
  assert.equal(g.turn, 1)
  assert.equal(g.round, 1)
  assert.throws(() => act(g, 0, 'recruit', { n: 1 }), Invalid)
  act(g, 1, 'end')
  assert.equal(g.round, 2)
})
test('reloj de turno opcional y prioridad del plazo global', () => {
  const g = game('turn', { turnHours: 2 })
  advance(g, 1)
  act(g, 0, 'end')
  assert.equal(g.turnEnd, 7200001)
  advance(g, 7200000)
  assert.equal(g.result, null)
  advance(g, 7200001)
  assert.equal(g.result.winner, 0)
  assert.equal(g.round, 1)
  const h = game('turn', { turnHours: 2, limit: 1 })
  advance(h, 7200000)
  assert.equal(h.result.reason, 'Fin del plazo')
  const c = game('turn', { turnHours: 1, kind: 'coop' })
  advance(c, 3600000)
  assert.equal(c.result.winner, -1)
})
test('el árbitro acredita proezas, conserva fechas y separa el PvP de Custodia', () => {
  const { record } = require('../server/honors.cjs')
  const g = front('live')
  g.at = 123000
  record(g)
  const p = g.players[0]
  assert.equal(p.honors.fire.at, 123000)
  assert.equal(p.honors.advance.at, 123000)
  assert.equal(p.honors.front.at, 123000)
  assert.ok(!p.honors.crown)
  g.at += 5000
  record(g)
  assert.equal(p.honors.fire.at, 123000)
  const old = game()
  old.at = 555
  old.players[0].awards = ['Escudo de acero', 'Rumbo a las estrellas']
  record(old)
  assert.equal(old.players[0].honors.steel.at, 555)
  assert.equal(old.players[0].honors.orbit.at, 555)
  assert.ok(!old.players[0].honors.fire)
  const auto = front('live', 300)
  auto.at = 1000
  record(auto)
  assert.ok(!auto.players[1].honors.deadline)
  const d = front('delay', 300)
  advance(d, 3000)
  act(d, 1, 'defend', { n: 300, id: d.pending[0].id, recall: 0 })
  record(d)
  assert.equal(d.players[1].honors.deadline.at, 3000)
  assert.equal(d.players[1].honors.bunker.value, 1)
})
test('agregar logros entre dispositivos es idempotente y conserva la primera fecha', () => {
  const { merge, measure } = require('../badges.js')
  const a = measure({ army: 1400, trader: 3 }, 500),
    b = measure({ army: 1000, trader: 7 }, 400)
  const result = merge(a, b, a, b)
  assert.deepEqual(result, merge(b, a))
  assert.deepEqual(result.army, { value: 1000, at: 400 })
  assert.deepEqual(result.trader, { value: 7, at: null })
})

test('reclutamiento de más de un millón y límite numérico seguro', () => {
  const g = game('turn')
  g.players[0].money = 100000000
  const unit = economy(g, 0).unit
  act(g, 0, 'recruit', { n: 2000000 })
  assert.equal(g.players[0].army, 2000100)
  assert.equal(g.players[0].money, 100000000 - 2000000 * unit)
  assert.throws(() => act(g, 0, 'recruit', { n: 1000000001 }), Invalid)
  g.players[0].money = Number.MAX_SAFE_INTEGER
  g.players[0].army = Number.MAX_SAFE_INTEGER - 3
  assert.throws(() => act(g, 0, 'recruit', { n: 5 }), Invalid)
})

test('retirar ofensiva pendiente incluso fuera de turno no duplica tropas ni devuelve la acción militar', () => {
  for (const clock of ['turn','delay']) {
    const g=front(clock), id=g.pending[0].id, defender=g.players[1].army
    assert.equal(g.players[0].army,300)
    assert.throws(()=>act(g,1,'retreat',{id}),Invalid)
    if(clock==='turn')act(g,0,'end')
    act(g,0,'retreat',{id})
    assert.equal(g.pending.length,0)
    assert.equal(g.players[0].army,500)
    assert.equal(g.players[1].army,defender)
    assert.equal(g.players[0].stats.attacks,1)
    assert.throws(()=>act(g,0,'retreat',{id}),Invalid)
    if(clock==='delay') {
      assert.equal(g.used,true)
      assert.throws(()=>act(g,0,'attack',{zone:2,n:10}),Invalid)
      advance(g,28800000)
      assert.equal(g.worlds[1].zones[1].owner,1)
    }
  }
  const resolved=front('delay'), id=resolved.pending[0].id
  act(resolved,1,'defend',{id,n:70,recall:0})
  assert.throws(()=>act(resolved,0,'retreat',{id}),Invalid)
})
