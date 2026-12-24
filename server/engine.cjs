// Motor compartido por árbitro y partidas privadas. Las órdenes se guardan mediante transacciones.
const { randomInt } = require('node:crypto')
const {
  rules,
  targets,
  makeWorld,
  planet,
  props,
  propertyCost,
  upgradePrice,
  rentIncome,
  levelAt,
} = require('./balance.cjs')
const P = require('../power.js')
const H = 3600000,
  STEP = 300000
class Invalid extends Error {}
function check(ok, msg = 'Orden inválida') {
  if (!ok) throw new Invalid(msg)
}
function num(x, min = 1, max = 1000000000) {
  check(Number.isSafeInteger(x) && x >= min && x <= max, 'Revisá la cantidad.')
  return x
}
function one(x, list) {
  check(list.includes(x))
  return x
}
function flag(x) {
  check(typeof x === 'boolean')
  return x
}
function options(o) {
  check(o && typeof o === 'object')
  const kind = one(o.kind, ['duel', 'race', 'coop']),
    solo = kind === 'duel'
  return {
    kind,
    power: o.power === true,
    fog: o.fog == null ? null : flag(o.fog),
    mode: solo ? num(o.mode, 0, 2) : 3,
    level: solo ? num(o.level, 0, 3) : 0,
    turnHours: num(o.turnHours ?? 0, 0, 720),
    clock: one(o.clock ?? 'turn', ['turn', 'live', 'delay']),
    hours: num(o.hours ?? 8, 1, 72),
    limit: num(o.limit, 0, 8760),
    goal: one(o.goal, ['both', 'economic', 'military']),
    events: flag(o.events),
    ai: solo ? flag(o.ai) : true,
  }
}
function player(a) {
  check(typeof a.name === 'string' && /^[\p{L}\p{N} ._-]{1,24}$/u.test(a.name) && a.name.trim())
  check(typeof a.color === 'string' && /^#[0-9a-f]{6}$/i.test(a.color))
  return {
    name: a.name.trim(),
    color: a.color,
    sigil: one(a.sigil, ['♜', '⚔', '⚓', '★', '☀', '◆', '♞', '♛']),
    n: 1,
    money: 800,
    army: 100,
    work: 0,
    carry: 0,
    auto: false,
    policy: 'army',
    ready: false,
    ship: false,
    legacy: 0,
    streak: 0,
    since: null,
    effects: {},
    awards: [],
    stats: { income: 0, formed: 0, loss: 0, conquests: 0, trades: 0, attacks: 0, defenses: 0, built: 0 },
  }
}
function create(o, a, now) {
  return {
    o: options(o),
    ...(o.power===true ? {starterPower:P.STARTER_POWER} : {}),
    players: [{...player(a), auto:o.power === true}],
    worlds: {},
    at: now,
    state: 'waiting',
    round: 1,
    turn: 0,
    used: false,
    pending: [],
    support: [],
    offers: [],
    loans: [],
    pacts: {},
    serial: 0,
    log: [],
    votes: {},
    result: null,
    rev: 0,
  }
}
const turn = (g) => g.o.clock === 'turn',
  coop = (g) => g.o.kind === 'coop' && !g.players.some(p=>p.withdrawn)
const world = (g, i) => g.worlds[g.players[i].n]
const owned = (w, i) => w.zones.filter((z) => z.owner === i)
const active = (g, p, k) => p.effects[k] > g.round
function note(g, text, type = 'info') {
  const entry = { id: ++g.serial, at: g.at, round: g.round, text, type }
  g.log = [entry, ...g.log.slice(0, 39)]
  ;(g.batch ??= []).push(entry)
}
function arrive(g, i) {
  const p = g.players[i],
    n = p.n
  if (!g.worlds[n]) {
    const mode = g.o.mode,
      level = mode === 3 ? levelAt(n) : g.o.level
    const w = { mode, level, past: [], ...(mode === 3 ? { number: n } : {}) }
    w.name = planet(w)
    w.zones = makeWorld({ ...w, total: 0 }).map((z, k) => {
      const cap = k === 0 ? 0 : k === (mode === 0 || (n === 1 && mode === 3) ? 12 : 14) ? 1 : -1
      const ai = g.o.ai && k === 7
      return {
        ...z,
        cap:cap>=0&&g.players[cap]?.withdrawn?-1:cap,
        owner: cap >= 0 ? (g.players[cap]?.withdrawn ? -1 : cap) : ai ? 2 : -1,
        d: cap >= 0 ? 0 : Math.round(z.d * (coop(g) ? 1.65 : 1) * (ai ? 1.6 : 1)),
      }
    })
    g.worlds[n] = w
  }
  p.ready = false
  p.ship = false
  p.since = null
  p.streak = 0
  note(g, p.name + ' llegó a ' + world(g, i).name + '.', 'travel')
}
function join(g, a, now) {
  check(g.state === 'waiting', 'La invitación ya se usó.')
  const other = player(a)
  if(g.o.power)other.auto=true
  check(
    other.name.toLowerCase() !== g.players[0].name.toLowerCase() &&
      other.color.toLowerCase() !== g.players[0].color.toLowerCase(),
    'Elegí otro nombre y color para distinguir los imperios.',
  )
  g.players.push(other)
  g.at = now
  g.next = now + STEP
  g.turnEnd = turn(g) && g.o.turnHours ? now + g.o.turnHours * H : null
  g.state = 'active'
  g.end = g.o.limit ? now + H * g.o.limit : null
  arrive(g, 0)
  arrive(g, 1)
  note(g, 'Comienza el encuentro. Cada imperio recibe 800 monedas y 100 soldados.')
}
function pay(p, n) {
  check(p.money >= n, 'Saldo insuficiente.')
  p.money -= n
}
function take(p, n) {
  check(p.army >= n, 'Faltan soldados disponibles.')
  p.army -= n
}
function rent(g, b, r) {
  return b.rent ? rentIncome(b, r) : 0
}
function economy(g, i) {
  const p = g.players[i],
    w = world(g, i),
    r = rules(w),
    zones = owned(w, i),
    buildings = w.zones.flatMap((z) => z.props)
  if(g.o.power){
    const net=P.grid(buildings.filter(b=>(b.tenant??b.owner)===i),b=>rentIncome(b,r),p.auto,p.n,g.starterPower||0)
    const rental=Math.floor(net.money*(active(g,p,'boom')?1.3:1))
    const base=zones.length*r.sector+rental
    const rate=Math.floor((r.capital+base+p.legacy+p.work*r.workers)*(active(g,p,'crisis')?.75:1)*(active(g,p,'trade')?1.15:1))
    return {rate,rental,base,unit:Math.ceil(r.unit*(active(g,p,'tech')?.8:1)),size:(net.soldiers+(p.auto?(p.legacyFormation||0):0))*5,fee:0,...P.summary(net),legacySoldiers:p.auto?(p.legacyFormation||0)*5:0}
  }
  let rental = 0,
    academy = 0
  for (const b of buildings) {
    const host = b.tenant ?? b.owner
    if (host === i) {
      rental += rent(g, b, r)
      if (b.kind === 17 && b.rent) academy = Math.max(academy, b.level)
    }
  }
  rental = Math.floor(rental * (active(g, p, 'boom') ? 1.3 : 1))
  const base = zones.length * r.sector + rental
  const rate = Math.floor(
    (r.capital + base + p.legacy + p.work * r.workers) *
      (active(g, p, 'crisis') ? 0.75 : 1) *
      (active(g, p, 'trade') ? 1.15 : 1),
  )
  const unit = Math.ceil(r.unit * (active(g, p, 'tech') ? 0.8 : 1))
  return { rate, rental, base, academy, unit, size: academy * 100, fee: academy * 80 * unit }
}
function train(g, i, auto) {
  if(g.o.power){if(!auto)check(false,'La academia forma automáticamente, sin cursos pagos.');return}
  const p = g.players[i],
    e = economy(g, i)
  if (auto && (!p.auto || p.course || !e.size || p.money < e.fee)) return
  check(!p.course && e.size, 'Alquilá una academia y esperá a terminar el curso en marcha.')
  pay(p, e.fee)
  p.course = { size: e.size, due: turn(g) ? g.round + 1 : g.at + STEP }
  note(g, p.name + ' inició un curso de ' + e.size + ' soldados por ' + e.fee + ' monedas.', 'economy')
}
function accrue(g, ms) {
  for (const [i, p] of g.players.entries()) {
    if(p.withdrawn)continue
    const e=economy(g,i)
    const raw = Math.round(ms * e.rate + p.carry)
    const gain = Math.floor(raw / STEP)
    p.carry = raw % STEP
    p.money += gain
    p.stats.income += gain
    if(g.o.power){
      const f=P.formation(e.size,ms,p.powerCarry||0,STEP)
      p.powerCarry=f.carry
      p.army+=f.count
      p.stats.formed+=f.count
    }
  }
}
function graduate(g) {
  for (const p of g.players)
    if (!p.withdrawn && p.course && p.course.due <= (turn(g) ? g.round : g.at)) {
      const n = p.course.size
      p.army += n
      p.stats.formed += n
      delete p.course
      note(g, p.name + ' incorporó ' + n + ' soldados de la academia.', 'economy')
    }
}
function unlock(g, i, title) {
  const p = g.players[i]
  if (!p.awards.includes(title)) {
    p.awards.push(title)
    note(g, p.name + ' • ' + title, 'award')
  }
}
function finish(g, winner, reason) {
  if (g.state !== 'active' || g.result) return
  g.state = 'finished'
  if (winner >= 0 && winner < 2 && reason === 'Caída del último territorio') {
    g.players[winner].ways ??= {}
    g.players[winner].ways.military = g.players[winner].n
  }
  g.result = { winner, reason, at: g.at, stats: g.players.map((p) => ({ ...p.stats })) }
  for (const a of g.pending) g.players[a.from].army += a.n
  g.pending = []
  g.offers = []
  releaseSupport(g, true)
  note(
    g,
    reason +
      ' • ' +
      (winner === 2
        ? 'Victoria compartida'
        : winner === -1
          ? (g.abandoned?'Expedición interrumpida':'Empate')
          : 'Victoria de ' + g.players[winner].name),
    'result',
  )
  for (let i = 0; i < 2; i++)
    if (winner === 2 || (winner === i && g.o.kind !== 'coop'))
      unlock(g, i, winner === 2 ? 'Dos banderas, un destino' : 'Corona imperial')
}
function goals(g, i) {
  const w = world(g, i),
    p = g.players[i],
    t = targets(w)
  const group = coop(g) ? [0, 1] : [i]
  const zones = w.zones.filter((z) => group.includes(z.owner))
  const online=g.o.power?group.map(j=>P.grid(w.zones.flatMap(z=>z.props).filter(b=>(b.tenant??b.owner)===j),b=>rentIncome(b,rules(w)),g.players[j].auto,g.players[j].n,g.starterPower||0).online):null
  const leased = zones
    .flatMap((z) => z.props)
    .filter((b) => b.rent && b.level >= 2 && group.includes(b.tenant ?? b.owner) && (!online||online.some(set=>set.has(b))))
  const sum = (fn) => group.reduce((a, k) => a + fn(k), 0)
  const factor = coop(g) ? 1.6 : 1
  return {
    territories: [zones.length, Math.min(14, t.territories + (coop(g) ? 2 : 0))],
    leases: [leased.length, Math.min(44, Math.ceil(t.leases * factor))],
    top: [leased.filter((b) => b.level === 3).length, Math.ceil(t.top * factor)],
    rent: [sum((k) => economy(g, k).rental), Math.ceil(t.rent * factor)],
    cash: [sum((k) => g.players[k].money), Math.ceil(t.cash * factor)],
  }
}
function releaseSupport(g, all = false) {
  g.support = g.support.filter((x) => {
    const w = world(g, x.from)
    if (
      !all &&
      g.players.every((p) => p.n === x.world && !p.ready) &&
      w.zones[x.zone].owner !== 0 &&
      w.zones[x.zone].owner !== 1 &&
      x.until > g.round &&
      (coop(g) || g.pacts.Alianza > g.round)
    )
      return true
    g.players[x.from].army += x.n
    note(g, 'Volvieron los refuerzos de ' + g.players[x.from].name + '.', 'battle')
    return false
  })
}
function evaluate(g, boundary = false) {
  releaseSupport(g)
  for (const [i, p] of g.players.entries()) {
    if(p.withdrawn)continue
    if (p.stats.conquests) unlock(g, i, 'Frontera abierta')
    if (p.stats.defenses) unlock(g, i, 'Escudo de acero')
    if (p.stats.trades) unlock(g, i, 'Palabra empeñada')
    if (p.stats.formed) unlock(g, i, 'Primera promoción')
    if (p.n > 1) unlock(g, i, 'Rumbo a las estrellas')
    if (p.ready || g.state !== 'active' || (g.result && g.result.winner !== i && g.result.winner !== 2 && !g.players[1-i].withdrawn))
      continue
    const w = world(g, i)
    const eligible =
      g.o.goal !== 'military' &&
      !g.pending.length &&
      Object.values(goals(g, i)).every(([x, y]) => x >= y)
    if (!eligible) {
      p.streak = 0
      p.since = null
    } else if (turn(g)) {
      if (boundary) p.streak++
    } else {
      p.since ??= g.at
      p.streak = Math.min(3, Math.floor((g.at - p.since) / STEP))
    }
    const military =
      g.o.goal !== 'economic' &&
      w.zones.every(
        (z) =>
          z.owner === i || (coop(g) && z.owner === 1 - i) || (g.o.kind === 'race' && z.cap === 1 - i && !g.players[1-i].withdrawn),
      )
    const reason = military ? 'Dominio militar' : p.streak >= 3 ? 'Hegemonía económica' : null
    if (!reason) continue
    for (const member of coop(g) ? g.players : [p]) {
      member.ways ??= {}
      if (military) member.ways.military = p.n
      if (p.streak >= 3) member.ways.economic = p.n
      if (member.ways.military === p.n && member.ways.economic === p.n) member.dual = true
      member.completed = p.n
      member.lastWay = military ? 'military' : 'economic'
    }
    if (g.result) continue
    if (g.o.kind === 'duel' || p.n === 40) {
      finish(g, coop(g) ? 2 : i, reason)
      return
    }
    p.ready = true
    note(
      g,
      p.name + ' completó ' + w.name + ' por ' + reason + '. Puede comprar el transbordador.',
      'travel',
    )
  }
}
function transferZone(g, w, z, to) {
  const from = z.owner
  z.owner = to
  delete z.vacated
  z.d = 0
  for (const b of z.props) {
    b.owner = to
    delete b.tenant
    delete b.until
  }
  if (to >= 0 && to < 2) g.players[to].stats.conquests++
  if (from >= 0 && from < 2 && g.o.kind === 'duel' && !owned(w, from).length && !g.result)
    finish(g, to, 'Caída del último territorio')
}
function blocked(g) {
  return coop(g) || Object.values(g.pacts).some((v) => v > g.round)
}
function resolve(g, a, n = null) {
  const p = g.players[a.from],
    d = g.players[a.to],
    w = world(g, a.from),
    z = w.zones[a.zone]
  check(z.owner === a.to)
  g.pending = g.pending.filter((x) => x.id !== a.id)
  if (n === null) {
    if (d.policy === 'all') {
      d.army += d.work
      d.work = 0
    }
    n = d.policy === 'evacuate' ? 0 : d.army
  }
  num(n, 0, d.army)
  const loss = Math.min(a.n, n)
  d.army -= loss
  d.stats.loss += loss
  p.stats.loss += loss
  p.army += a.n - loss
  const won = a.n > n
  if (won) p.stats.pvpWins = (p.stats.pvpWins || 0) + 1
  else {
    d.stats.defenses++
    d.stats.pvpDefenses = (d.stats.pvpDefenses || 0) + 1
    if (n > a.n) d.stats.pvpWins = (d.stats.pvpWins || 0) + 1
    if (g.o.clock === 'delay' && a.due && g.at < a.due) d.stats.fastDefense = 1
  }
  note(
    g,
    `${p.name} contra ${d.name} en ${z.name} • ${a.n} contra ${n}. ${won ? 'Conquista' : a.n === n ? 'Empate, conserva el defensor' : 'Defensa exitosa'}. Bajas por bando: ${loss}.`,
    'battle',
  )
  if (won) transferZone(g, w, z, a.from)
}
function attack(g, i, a) {
  const p = g.players[i],
    w = world(g, i),
    z = w.zones[num(a.zone, 0, 14)],
    n = num(a.n)
  check(!p.ready && (!turn(g) || !g.used), 'Ya hiciste tu acción militar.')
  check(z.owner !== i && z.links.some((k) => w.zones[k].owner === i), 'Se necesita una frontera propia.')
  check(!z.props.some((b) => b.tenant != null), 'Hay un alquiler entre jugadores vigente.')
  take(p, n)
  p.stats.attacks++
  g.used = true
  if (z.owner === 1 - i) {
    check(a.type !== 'support')
    check(
      !blocked(g) && p.n === g.players[1 - i].n && !g.players[1 - i].ready,
      'El rival está protegido o en otro mundo.',
    )
    check(
      (!g.result || owned(w, 1 - i).length > 1) &&
        (z.cap < 0 || (g.o.kind === 'duel' && g.o.goal !== 'economic' && !g.result)),
      'Capital protegida.',
    )
    check(!g.pending.some((x) => x.from === i), 'Ya tenés una ofensiva pendiente.')
    const battle = {
      id: ++g.serial,
      from: i,
      to: 1 - i,
      zone: a.zone,
      n,
      due: turn(g) ? null : g.at + g.o.hours * H,
    }
    if (g.o.clock === 'live') resolve(g, battle)
    else {
      g.pending.push(battle)
      note(g, p.name + (g.o.fog===true?' envió una expedición a ':' envió '+n+' soldados a ') + z.name + '. Defensa pendiente.', 'attack')
    }
  } else {
    const allied = !g.players[1-i].withdrawn && (coop(g) || g.pacts.Alianza > g.round)
    if (a.type === 'support') {
      check(
        allied &&
          g.players[1 - i].n === p.n &&
          !g.players[1 - i].ready &&
          !g.support.some((x) => x.from === i),
        'Se requiere una alianza en el mismo mundo y no tener otro apoyo en marcha.',
      )
      g.support.push({ from: i, n, zone: a.zone, world: p.n, until: g.round + 2 })
      note(
        g,
        p.name + ' reservó ' + n + ' soldados para una ofensiva conjunta en ' + z.name + '.',
        'attack',
      )
      return
    }
    const aid = g.support.find((x) => x.from !== i && x.zone === a.zone && x.world === p.n)
    const extra = aid?.n || 0,
      total = n + extra
    const r = rules(w),
      chance = Math.max(
        0,
        Math.min(r.odds, Math.round(r.odds * (1.25 - (0.8 * z.d) / total))) -
          (z.owner === 2 ? Math.ceil(r.odds / 3) : 0),
      )
    const surrender = a.offer === true && (!z.d || randomInt(100) < chance)
    const loss = surrender ? 0 : Math.min(z.d, total),
      won = surrender || total > z.d
    const shared = Math.floor(loss * (extra / total))
    if (surrender && z.d) {
      p.stats.joined = (p.stats.joined || 0) + z.d
      p.stats.treaties = (p.stats.treaties || 0) + 1
    }
    if (aid) {
      if (won && !surrender) for (const ally of g.players) ally.stats.joint = 1
      g.support = g.support.filter((x) => x !== aid)
      g.players[1 - i].army += extra - shared
      g.players[1 - i].stats.loss += shared
      note(g, 'Ofensiva conjunta • ' + extra + ' refuerzos, ' + shared + ' bajas aliadas.', 'battle')
    }
    p.army += n - loss + shared + (surrender ? z.d : 0)
    p.stats.loss += loss - shared
    z.d -= loss
    note(
      g,
      p.name +
        ' • ' +
        z.name +
        ' • ' +
        (surrender ? 'Rendición, se suman ' + z.d : won ? 'Conquista' : 'Resistencia') +
        ' • Bajas totales ' +
        loss,
      'battle',
    )
    if (won) transferZone(g, w, z, i)
  }
}
const treaties = ['Tregua', 'No agresión', 'Paz', 'Alianza']
const deals = [
  'Dinero',
  'Soldados',
  'Préstamo',
  'Territorio',
  'Propiedad',
  'Alquiler',
  ...treaties,
  'Rendición',
]
function bargain(g, x, execute) {
  const from = g.players[x.from],
    to = g.players[1 - x.from],
    seller = x.buy ? 1 - x.from : x.from
  const w = world(g, seller),
    s = g.players[seller],
    b = g.players[1 - seller]
  function send() {
    if (execute) {
      pay(b, x.price)
      s.money += x.price
    }
  }
  if (treaties.includes(x.kind)) {
    if (!execute) return
    g.pacts[x.kind] = g.round + x.term
    for (const a of g.pending) g.players[a.from].army += a.n
    g.pending = []
  } else if (x.kind === 'Rendición') {
    check(!coop(g) && !g.result, 'La rendición no está disponible en esta partida.')
    if (execute) finish(g, 1 - x.from, 'Rendición incondicional')
  } else if (x.kind === 'Soldados') {
    if (execute) {
      take(from, x.price)
      to.army += x.price
    }
  } else if (['Dinero', 'Préstamo'].includes(x.kind)) {
    if (execute) {
      if (x.kind === 'Préstamo') {
        check(g.loans.length < 4, 'Ya hay cuatro préstamos pendientes.')
        g.loans.push({
          from: x.from,
          due: g.round + x.term,
          amount: Math.ceil((x.price * (100 + x.interest)) / 100),
        })
      }
      pay(from, x.price)
      to.money += x.price
    }
  } else {
    check(
      s.n === b.n && x.world === s.n && !s.ready && !b.ready,
      'Los imperios deben estar en el mismo mundo activo.',
    )
    const z = w.zones[x.zone]
    check(!g.pending.some((a) => a.zone === x.zone), 'Sector bajo ataque.')
    if (execute)
      check(
        x.signature ===
          JSON.stringify(x.kind === 'Territorio' ? (z.plots?{plots:z.plots,props:z.props}:z.props) : z.props.find((b) => b.id === x.item)),
        'Cambió el activo. Creá una propuesta nueva.',
      )
    if (x.kind === 'Territorio') {
      check(
        z.owner === seller &&
          z.cap === -1 &&
          owned(w, seller).length > 1 &&
          !z.props.some((y) => y.tenant != null),
        'Territorio indisponible.',
      )
      if (execute) {
        send()
        transferZone(g, w, z, 1 - seller)
        b.stats.conquests--
      }
    } else {
      const item = z.props.find((y) => y.id === x.item)
      check(item && item.owner === seller && item.tenant == null, 'Propiedad indisponible.')
      if (x.kind === 'Alquiler') {
        check(item.rent && (!g.o.power||P.isLease(item.kind)), 'Primero se debe alquilar a los habitantes; las instalaciones especiales no admiten alquiler.')
        if (execute) {
          send()
          item.tenant = 1 - seller
          item.until = g.round + x.term
        }
      } else {
        const dest = w.zones[x.dest]
        check(
          dest.owner === 1 - seller &&
            dest.props.length < P.plots(dest) &&
            !g.pending.some((a) => a.zone === x.dest),
          'Falta un terreno libre del comprador.',
        )
        if (execute) {
          send()
          z.props = z.props.filter((y) => y !== item)
          s.stats.sales = (s.stats.sales || 0) + 1
          dest.props.push(item)
          item.owner = 1 - seller
        }
      }
    }
  }
}
function propose(g, i, a) {
  check(g.offers.length < 12, 'Resolvé las propuestas pendientes.')
  const x = {
    from: i,
    id: ++g.serial,
    kind: one(a.kind, deals),
    price: num(a.price),
    world: g.players[i].n,
    buy: flag(a.buy),
    term: num(a.term, 1, 100),
    interest: num(a.interest, 0, 100),
    zone: num(a.zone, 0, 14),
    dest: num(a.dest, 0, 14),
    item: num(a.item, 0),
    message: a.message ?? '',
  }
  check(typeof x.message === 'string' && x.message.length <= 120 && !/[<>&\x00-\x1f]/.test(x.message))
  check(!x.buy || ['Territorio', 'Propiedad', 'Alquiler'].includes(x.kind))
  if (['Propiedad', 'Alquiler'].includes(x.kind)) {
    x.zone = world(g, i).zones.findIndex((z) => z.props.some((b) => b.id === x.item))
    check(x.zone >= 0, 'Seleccioná una propiedad disponible.')
  }
  bargain(g, x, false)
  const w = world(g, i)
  if (['Territorio', 'Alquiler', 'Propiedad'].includes(x.kind)) {
    const z = w.zones[x.zone]
    x.signature = JSON.stringify(
      x.kind === 'Territorio' ? (z.plots?{plots:z.plots,props:z.props}:z.props) : z.props.find((b) => b.id === x.item),
    )
  }
  x.label =
    x.kind +
    (x.kind === 'Territorio'
      ? ' • ' + w.zones[x.zone].name
      : ['Alquiler', 'Propiedad'].includes(x.kind)
        ? ' • ' +
          props[w.zones[x.zone].props.find((y) => y.id === x.item).kind][0] +
          ' en ' +
          w.zones[x.zone].name +
          (x.kind === 'Propiedad' ? ' → ' + w.zones[x.dest].name : '')
        : '') +
    (treaties.includes(x.kind) || x.kind === 'Rendición'
      ? ''
      : (x.buy ? ' • Solicita por ' : ' • Ofrece ') +
        x.price +
        (x.kind === 'Soldados' ? ' soldados' : ' monedas')) +
    (x.kind === 'Préstamo' ? ' + ' + x.interest + ' %' : '') +
    (treaties.includes(x.kind) || ['Alquiler', 'Préstamo'].includes(x.kind)
      ? ' • ' + x.term + ' ciclos'
      : '')
  g.offers.push(x)
  note(g, g.players[i].name + ' propone ' + x.label + ' ' + x.message, 'diplomacy')
}
function respond(g, i, a) {
  const x = g.offers.find((x) => x.id === a.id)
  check(x && (a.type === 'cancel') === (x.from === i), 'La propuesta ya se cerró o no te corresponde.')
  if (a.type === 'accept') {
    const ceasefire = treaties.includes(x.kind) && g.pending.length > 0
    bargain(g, x, true)
    if (ceasefire) for (const p of g.players) p.stats.peacekeeper = 1
    if (x.kind === 'Préstamo') for (const p of g.players) p.stats.credit = 1
    if (coop(g) && ['Dinero', 'Soldados'].includes(x.kind)) g.players[x.from].stats.help = 1
    for (const p of g.players) p.stats.trades++
  }
  g.offers = g.offers.filter((v) => v !== x)
  note(
    g,
    g.players[i].name +
      ' • ' +
      { accept: 'Aceptó', reject: 'Rechazó', cancel: 'Canceló' }[a.type] +
      ' • ' +
      x.label,
    'diplomacy',
  )
}
function collect(g) {
  for (const x of g.loans)
    if (x.due <= g.round) {
      const debtor = g.players[1 - x.from],
        n = Math.min(debtor.money, x.amount)
      x.amount -= n
      debtor.money -= n
      g.players[x.from].money += n
      if (n) note(g, debtor.name + ' devolvió ' + n + ' monedas. Resta ' + x.amount + '.', 'diplomacy')
    }
  g.loans = g.loans.filter((x) => x.amount)
  for (const w of Object.values(g.worlds))
    for (const z of w.zones)
      for (const b of z.props)
        if (b.until <= g.round) {
          delete b.tenant
          delete b.until
          note(g, 'Finalizó el alquiler entre imperios en ' + z.name + '.', 'diplomacy')
        }
}
const cards = [
  ['Auge inmobiliario • alquileres +30 %', 'boom'],
  ['Descubrimiento tecnológico • reclutamiento −20 %', 'tech'],
  ['Crisis mundial • ingresos −25 %', 'crisis'],
  ['Espionaje • inteligencia militar', 'spy'],
  ['Corredor mercantil • ingresos +15 %', 'trade'],
  ['Deserción militar', 'loss'],
  ['Rebelión popular', 'revolt'],
  ['Voluntarios', 'bonus'],
  ['Fondo de reconstrucción', 'cash'],
]
function providence(g, k = randomInt(cards.length), who = randomInt(2)) {
  const [title, id] = cards[k]
  for (const i of ['boom', 'crisis', 'loss', 'bonus'].includes(id) ? [0, 1] : [who]) {
    const p = g.players[i]
    if(p.withdrawn)continue
    const w = world(g,i)
    let desc = '3 ciclos'
    if (id === 'loss') {
      const n = Math.floor(p.army / 10)
      p.army -= n
      p.stats.loss += n
      desc = '−' + n + ' soldados'
    } else if (id === 'bonus') {
      const n = rules(w).first
      p.army += n
      desc = '+' + n + ' soldados'
    } else if (id === 'cash') {
      const n = rules(w).capital * 3
      p.money += n
      p.stats.income += n
      desc = '+' + n + ' monedas'
    } else if (id === 'revolt') {
      const z = w.zones.find(
        (z, j) => z.owner === i && z.cap < 0 && !z.props.length && !g.pending.some((a) => a.zone === j),
      )
      if (!z || p.ready || owned(w, i).length === 1) continue
      z.owner = -1
      z.d = rules(w).first
      desc = z.name + ' recuperó la independencia'
    } else p.effects[id] = g.round + 3
    note(g, title + ' • ' + p.name + ' • ' + desc, 'card')
  }
}
function ai(g) {
  for (const w of Object.values(g.worlds)) {
    const r = rules(w),
      army = owned(w, 2)
    if(g.o.power&&army.length){
      const d=P.developAI(army,w.aiMoney||0,r,k=>propertyCost(k,r),b=>rentIncome(b,r),w.number||1,1+w.level*.35+(coop(g)?.35:0))
      w.aiMoney=d.money
      if(d.made){Object.assign(d.made,{id:++g.serial,owner:2});note(g,'Custodia construyó '+props[d.made.kind][0]+' en '+w.name+'.','economy')}
      if(d.improved)note(g,'Custodia mejoró '+props[d.improved.kind][0]+' en '+w.name+'.','economy')
      const recruited=Math.min(r.neutral*army.length,Math.floor(w.aiMoney/r.unit))
      w.aiMoney-=recruited*r.unit
      const growth=Math.floor((recruited+d.formed)/army.length)
      for(const z of army)z.d=Math.min(z.d+growth,r.first*12)
    }else for (const z of army) z.d = Math.min(z.d + r.neutral * (coop(g) ? 3 : 2), r.first * 12)
    if (!army.length || g.round % 3) continue
    const base = army.sort((a, b) => b.d - a.d)[0]
    const options = base.links.filter((k) => {
      const z = w.zones[k]
      return (
        z.cap < 0 &&
        z.owner !== 2 &&
        !z.props.some((b) => b.tenant != null) &&
        !g.pending.some((a) => a.zone === k) &&
        (z.owner < 0 ||
          (!g.players[z.owner].ready && world(g, z.owner) === w && owned(w, z.owner).length > 1))
      )
    })
    if (!options.length) continue
    const z = w.zones[options[randomInt(options.length)]],
      n = Math.floor((base.d * r.deploy) / 100)
    if (!n) continue
    base.d -= n
    const d = g.players[z.owner],
      def = d ? (d.policy === 'evacuate' ? 0 : d.army + (d.policy === 'all' ? d.work : 0)) : z.d
    const loss = Math.min(n, def)
    if (d) {
      const extra = Math.max(0, loss - d.army)
      d.work -= extra
      d.army -= loss - extra
      d.stats.loss += loss
      if (n <= def) d.stats.defenses++
    } else z.d -= loss
    if (n > def) {
      transferZone(g, w, z, 2)
      z.d = n - def
    }
    note(
      g,
      'Custodia atacó ' +
        z.name +
        (d ? ' de ' + d.name : '') +
        ' • ' +
        (n > def ? 'Conquista' : 'Resistió') +
        ' • Bajas por bando ' +
        loss,
      'battle',
    )
  }
}
function cycle(g) {
  if (turn(g)) accrue(g, STEP)
  g.round++
  collect(g)
  graduate(g)
  if (g.o.ai) ai(g)
  if (g.o.events && g.round % (turn(g) ? 4 : 6) === 0) providence(g)
  evaluate(g, true)
}
function nextDue(g) {
  if (g.state !== 'active') return null
  const times = [g.end, g.turnEnd]
  if (!turn(g)) {
    times.push(g.next, ...g.pending.map((a) => a.due))
    for (const p of g.players)
      if(!p.withdrawn)times.push(
        p.course?.due,
        !g.result && !p.ready && p.since != null && p.streak < 3 ? p.since + 3 * STEP : null,
      )
  }
  const n = Math.min(...times.filter(Number.isFinite))
  return Number.isFinite(n) ? n : null
}
function timeout(g) {
  if(g.players.some(p=>p.withdrawn))return finish(g,-1,'Plazo cumplido sin completar la misión')
  if (coop(g)) return finish(g, -1, 'Plazo cumplido sin completar la misión')
  const score = g.players.map((p, i) => [
    p.n,
    +p.ready,
    owned(world(g, i), i).length,
    economy(g, i).rate,
    p.money,
    p.army + p.work,
  ])
  const j = score[0].findIndex((x, j) => x !== score[1][j])
  finish(g, j < 0 ? -1 : score[0][j] > score[1][j] ? 0 : 1, 'Fin del plazo')
}
function renew(g) {
  if (g.state !== 'active') return
  for (let i = 0; i < 2; i++) if(!g.players[i].withdrawn)train(g, i, true)
  evaluate(g)
}
// Recorrer los hitos en orden, incluso al recuperar un árbitro que estuvo apagado.
function advance(g, now) {
  if (g.state !== 'active') return true
  for (let count = 0; count < 100; count++) {
    const due = nextDue(g),
      time = Math.max(g.at, Math.min(now, due ?? Infinity))
    if (!turn(g)) accrue(g, time - g.at)
    g.at = time
    if (!turn(g)) {
      for (const a of [...g.pending]) if (a.due <= time && g.state === 'active') resolve(g, a)
      if (g.state !== 'active') return true
      graduate(g)
      if (g.next <= time) {
        g.next += STEP
        cycle(g)
      }
    }
    evaluate(g)
    if (g.end && g.end <= time && !g.result) timeout(g)
    if (g.turnEnd && time >= g.turnEnd && !g.result)
      finish(g, coop(g) || g.players.some(p=>p.withdrawn) ? -1 : 1 - g.turn, 'Plazo de turno vencido')
    renew(g)
    if (time >= now || g.state !== 'active') return true
  }
  return false
}
function travel(g, i) {
  const p = g.players[i],
    w = world(g, i)
  check(
    p.ready &&
      p.n < 40 &&
      p.ship &&
      !g.pending.length &&
      !w.zones.some((z) => z.props.some((b) => b.tenant != null)),
    'Se necesita transporte y cerrar las defensas y alquileres entre imperios.',
  )
  if (coop(g))
    check(
      g.players.every((x) => x.ship && x.ready),
      'Ambos deben comprar su transbordador.',
    )
  const crew = coop(g) ? [0, 1] : [i]
  for (const j of crew) {
    const q = g.players[j]
    if (economy(g, j).rental > 0) q.rentWorlds = (q.rentWorlds || 0) + 1
    q.legacy += economy(g, j).base
    if(g.o.power){
      const net=P.grid(w.zones.flatMap(z=>z.props).filter(b=>(b.tenant??b.owner)===j),b=>rentIncome(b,rules(w)),true,q.n,g.starterPower||0)
      q.legacyFormation=(q.legacyFormation||0)+net.soldiers
    }
    for (const z of owned(w, j))
      if (z.cap < 0) {
        z.owner = -1
        z.d = rules(w).first
        z.props = []
      }
    q.n++
    arrive(g, j)
  }
  if (!g.players.some((x) => !x.withdrawn && x.n === w.number)) delete g.worlds[w.number]
  g.offers = g.offers.filter((x) => !['Territorio', 'Propiedad', 'Alquiler'].includes(x.kind))
}
function manage(g, i, a) {
  const p = g.players[i],
    w = world(g, i),
    z = w.zones[num(a.zone, 0, 14)],
    r = rules(w)
  check(z.owner === i, 'Ese sector no es tuyo.')
  let label
  if(a.type==='expand'){
    const capacity=P.plots(z)
    check(capacity<P.MAX_PLOTS,'Límite técnico de terrenos alcanzado.')
    const price=P.plotPrice(z,propertyCost(1,r))
    pay(p,price)
    z.plots=capacity+1
    label='Ampliación a '+z.plots+' terrenos • '+price
  } else if (a.type === 'build') {
    const kind = num(a.kind, 0, g.o.power?props.length-1:17),
      price = propertyCost(kind, r)
    check(z.props.length < P.plots(z), 'Terrenos completos.')
    pay(p, price)
    z.props.push({ id: ++g.serial, kind, level: 1, rent: false, invested: price, owner: i })
    p.stats.built++
    label = 'Construcción • ' + props[kind][0] + ' • ' + price
  } else {
    const b = z.props.find((x) => x.id === a.id)
    check(b && b.owner === i && b.tenant == null, 'El inmueble no está disponible.')
    label = props[b.kind][0]
    if (a.type === 'upgrade') {
      check(b.level < 3)
      const cost = upgradePrice(b, r)
      pay(p, cost)
      b.level++
      b.invested += cost
      label += ' • Nivel ' + b.level + ' • ' + cost
    }
    if (a.type === 'powerPause') {
      check(g.o.power);b.paused=!b.paused;label+=b.paused?' • Suspendida':' • Reactivada'
    }
    if (a.type === 'powerPriority') {
      check(g.o.power&&!P.isGenerator(b.kind));b.priority=((b.priority??1)+1)%3;label+=' • Prioridad '+b.priority
    }
    if (a.type === 'rent') {
      check(!g.o.power||P.isLease(b.kind),'Esta instalación no admite alquiler.')
      b.rent = !b.rent
      label += b.rent ? ' • Alquilada' : ' • Alquiler cerrado'
    }
    if (a.type === 'sell') {
      const n = Math.floor(b.invested * 0.8)
      p.money += n
      p.stats.sales = (p.stats.sales || 0) + 1
      z.props = z.props.filter((x) => x !== b)
      label += ' • Venta por ' + n
    }
  }
  note(g, p.name + ' • ' + z.name + ' • ' + label, 'economy')
}
function migratePowerMatch(g,i,enabled){
  check(!g.o.power,'La economía ya fue actualizada.')
  check(!Object.values(g.worlds).some(w=>w.zones.some(z=>z.props.some(b=>b.tenant!=null&&!P.isLease(b.kind)))),'Esperá a que terminen los alquileres de instalaciones especiales.')
  g.powerVotes??=[false,false]
  g.powerVotes[i]=flag(enabled)
  note(g,g.players[i].name+(enabled?' acepta la nueva economía.':' retiró su consentimiento.'),'economy')
  if(!g.players[1-i].withdrawn&&!g.powerVotes.every(Boolean))return
  if(!enabled)return
  for(const w of Object.values(g.worlds))for(const z of w.zones)for(const b of z.props)P.retrofit(b)
  for(const p of g.players){p.auto=true;p.powerCarry=0}
  g.o.power=true
  delete g.powerVotes
  note(g,'Ambos imperios actualizaron la economía. Las instalaciones alquiladas conservan autonomía de transición y los cursos pagos siguen vigentes.','economy')
}
function abandon(g,i,disposition){
  const p=g.players[i],q=g.players[1-i]
  check(p&&!p.withdrawn&&!g.abandoned,'La partida ya fue abandonada.')
  check(['waiting','active','finished'].includes(g.state),'La partida ya finalizó.')
  if(g.state==='waiting'){
    g.abandoned={by:i,at:g.at}
    g.state='cancelled'
    note(g,'Invitación cancelada por '+p.name+'.','result')
    return
  }
  check(g.state==='active'||q.withdrawn,'La partida ya finalizó.')
  one(disposition,['empty','garrison'])
  // Las tropas reservadas se restituyen antes de formar la guarnición.
  for(const a of g.pending)g.players[a.from].army+=a.n
  g.pending=[]
  releaseSupport(g,true)
  g.offers=[];g.loans=[];g.pacts={};g.votes={}
  delete g.powerVotes
  const current=world(g,i), zones=owned(current,i)
  const base=zones.find(z=>z.cap===i)||zones[0]
  for(const w of Object.values(g.worlds))for(const z of w.zones){
    for(const b of z.props)if(b.tenant!=null){delete b.tenant;delete b.until}
    if(z.owner!==i)continue
    z.owner=-1;z.cap=-1;z.d=0
    if(disposition==='empty'){z.props=[];delete z.plots;delete z.vacated}
    else{
      z.vacated=true
      if(z===base)z.d=p.army+p.work
      for(const b of z.props)b.owner=-1
    }
  }
  p.withdrawn={at:g.at,disposition}
  p.army=0;p.work=0;p.auto=false;p.ready=false;p.ship=false;p.since=null;p.streak=0
  delete p.course
  note(g,p.name+' abandonó su imperio. '+(disposition==='empty'?'Territorios desocupados sin infraestructura.':'Infraestructura conservada; las tropas defienden la antigua capital o la primera base disponible.'),'result')
  if(q.withdrawn){
    g.state='finished'
    g.end=null;g.turnEnd=null
    if(!g.result)g.result={winner:-1,reason:'Ambos jugadores abandonaron',at:g.at,stats:g.players.map(p=>({...p.stats}))}
    return
  }
  if(g.o.kind==='duel'&&!g.result){
    finish(g,1-i,'Abandono de '+p.name)
    g.state='active'
  }
  // Una expedición puede seguir hacia los 40 mundos sin esperar al imperio retirado.
  if(g.state==='active'){
    if(g.turn===i)g.used=false
    g.turn=1-i;g.turnEnd=null;g.end=null
    q.streak=0;q.since=null
    note(g,q.name+' puede seguir jugando sin esperar al otro jugador.','turn')
  }
}
function command(g, i, a) {
  if(a.type==='abandon')return abandon(g,i,a.disposition)
  check(!g.abandoned&&!g.players[i]?.withdrawn,'La partida fue abandonada. Creá una partida nueva.')
  if (a.type === 'color') {
    check(['waiting', 'active', 'finished'].includes(g.state), 'No se puede cambiar el color en esta etapa.')
    check(typeof a.color === 'string' && /^#[0-9a-f]{6}$/i.test(a.color), 'Elegí un color válido.')
    const p = g.players[i], color = a.color.toLowerCase()
    check(!g.players.some((other, j) => j !== i && other.color.toLowerCase() === color), 'Ese color ya lo está usando el otro imperio.')
    if (p.color.toLowerCase() !== color) {
      p.color = color
      note(g, p.name + ' cambió el color de su imperio.')
    }
    return
  }
  const alone=!!g.players[1-i]?.withdrawn
  if(alone)check(!['propose','accept','reject','cancel','support','rematch'].includes(a.type),'El otro jugador abandonó la partida.')
  const p = g.players[i],
    w = world(g, i),
    r = rules(w),
    mine = !turn(g) || g.turn === i
  if (g.state === 'finished' || (g.result && a.type === 'rematch')) {
    one(a.type, ['continue', 'rematch'])
    check(!g.rematch, 'La revancha ya existe.')
    g.votes[i] = a.type
    note(g, p.name + (a.type === 'continue' ? ' quiere seguir jugando.' : ' solicita revancha.'))
    if (alone||g.votes[1 - i] === a.type) {
      if (a.type === 'rematch') {
        g.state = 'finished'
        return 'rematch'
      }
      g.state = 'active'
      g.end = null
      g.turnEnd = null
      g.next = g.at + STEP
      g.votes = {}
      g.used = false
      for (const [j, q] of g.players.entries()) {
        if(q.withdrawn)continue
        const wj = world(g, j)
        q.ready = false
        if (!owned(wj, j).length) {
          const capital = wj.zones.find((z) => z.cap === j)
          capital.owner = j
          capital.props = []
          capital.d = 0
          q.army = Math.max(100, q.army)
          note(g, q.name + ' recuperó su capital para el juego libre.')
        }
      }
      note(g, 'Juego libre. Se conserva el resultado original.')
    }
    return
  }
  check(g.state === 'active', 'La partida todavía no está activa.')
  switch (a.type) {
    case 'powerMigrate':
      migratePowerMatch(g,i,a.enabled)
      break
    case 'refresh':
      break
    case 'propose':
      propose(g, i, a)
      break
    case 'accept':
    case 'reject':
    case 'cancel':
      respond(g, i, a)
      break
    case 'policy':
      p.policy = one(a.policy, ['army', 'all', 'evacuate'])
      break
    case 'retreat': {
      // Puede retirarse incluso fuera de turno, sin recuperar la acción militar.
      const pending = g.pending.find(x => x.id === a.id && x.from === i)
      check(pending, 'La ofensiva ya no está pendiente. No se pueden retirar tropas tras una batalla.')
      check(Number.isSafeInteger(p.army + pending.n), 'La devolución supera el límite numérico seguro.')
      g.pending = g.pending.filter(x => x.id !== pending.id)
      p.army += pending.n
      note(g, p.name + ' retiró la ofensiva de ' + w.zones[pending.zone].name + '. Regresaron ' + pending.n + ' soldados sin combatir.', 'attack')
      break
    }
    default:
      check(mine, 'Esperá tu turno.')
      check(
        !g.pending.some((x) => x.to === i && turn(g)) || ['defend', 'work', 'recruit'].includes(a.type),
        'Primero resolvé la defensa.',
      )
      switch (a.type) {
        case 'end':
          check(turn(g))
          p.stats.turns = (p.stats.turns || 0) + 1
          g.turn = alone?i:1-i
          g.turnEnd = !alone && !g.result && g.o.turnHours ? g.at + g.o.turnHours * H : null
          g.used = false
          if (alone||g.turn === 0) cycle(g)
          note(g, 'Turno de ' + g.players[g.turn].name + '.', 'turn')
          break
        case 'defend': {
          const hit = g.pending.find((x) => x.to === i && x.id === a.id)
          check(hit, 'La batalla ya se resolvió.')
          const recall = num(a.recall, 0, p.work)
          p.work -= recall
          p.army += recall
          resolve(g, hit, num(a.n, 0, p.army))
          break
        }
        case 'support':
        case 'attack':
          attack(g, i, a)
          break
        case 'work': {
          const n = num(a.n)
          if (a.recall === false)
            check(p.work + n <= 1000000, 'El límite de trabajadores por imperio es un millón.')
          if (flag(a.recall)) {
            check(p.work >= n)
            p.army += n
            p.work -= n
          } else {
            take(p, n)
            p.work += n
          }
          break
        }
        case 'recruit': {
          const n = num(a.n, 1, 1000000000),
            price = n * economy(g, i).unit
          check(Number.isSafeInteger(price) && Number.isSafeInteger(p.army + n), 'El reclutamiento supera el límite numérico seguro.')
          pay(p, price)
          p.army += n
          note(g, p.name + (g.o.fog===true?' reclutó nuevas tropas.':' reclutó '+n+' soldados por '+price+'.'), 'economy')
          break
        }
        case 'train':
          train(g, i, false)
          break
        case 'auto':
          p.auto = flag(a.enabled)
          break
        case 'bulk': {
          check(g.o.power)
          const items=owned(w,i).flatMap(z=>z.props).filter(b=>b.tenant==null)
          let spent=0,steps=0
          for(let round=0;round<2;round++){
            const order=items.filter(b=>b.level<3).sort((x,y)=>upgradePrice(x,r)-upgradePrice(y,r))
            for(const b of order){
              const cost=upgradePrice(b,r)
              if(p.money<cost)continue
              pay(p,cost);b.level++;b.invested+=cost;spent+=cost;steps++
            }
          }
          check(steps,'Saldo insuficiente o niveles máximos.')
          note(g,p.name+' mejoró '+steps+' niveles por '+spent+' monedas.','economy')
          break
        }
        case 'powerPause':
        case 'powerPriority':
        case 'expand':
        case 'build':
        case 'upgrade':
        case 'rent':
        case 'sell':
          manage(g, i, a)
          break
        case 'ship':
          check(p.ready && !p.ship && p.n < 40)
          pay(p, r.shuttle)
          p.ship = true
          note(g, p.name + ' compró un transbordador por ' + r.shuttle + '.', 'travel')
          break
        case 'travel':
          travel(g, i)
          break
        default:
          check(false)
      }
  }
  evaluate(g)
  renew(g)
}
function view(g, i) {
  const p = g.players[i],
    q = g.players[1 - i],
    w = world(g, i)
  const visible = q && (g.o.fog===false || coop(g) || g.pacts.Alianza > g.round || active(g, p, 'spy'))
  return {
    i,
    o: g.o,
    starterPower:g.starterPower||0,
    rev: g.rev,
    at: g.at,
    round: g.round,
    turn: g.turn,
    used: g.used,
    turnEnd: g.turnEnd,
    end: g.end,
    state: p.withdrawn?'finished':g.state,
    abandoned:g.abandoned,
    p,
    rival: q && {
      name: q.name,
      withdrawn:q.withdrawn,
      color: q.color,
      sigil: q.sigil,
      n: q.n,
      ready: q.ready,
      ship: q.ship,
      ...(visible || g.result ? { army: q.army, work: q.work, money: q.money, stats: q.stats } : {}),
    },
    world: w,
    e: w && !p.withdrawn && economy(g, i),
    goals: w && !p.withdrawn && goals(g, i),
    offers: g.offers,
    loans: g.loans,
    pacts: g.pacts,
    pending: g.pending.map(a=>g.o.fog===true&&a.from!==i&&!visible?{...a,n:null}:a),
    support: g.support,
    result: g.result,
    votes: g.votes,
    powerVotes: g.powerVotes,
    rematch: g.rematch,
    log: g.log,
  }
}
module.exports = {
  create,
  join,
  view,
  advance,
  command,
  nextDue,
  Invalid,
  STEP,
  providence,
  economy,
  evaluate,
}
