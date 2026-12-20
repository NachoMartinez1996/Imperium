const { merge, measure, shared, entries } = require('../badges.js')
const { props } = require('./balance.cjs')
// Sólo se deriva de estados privados del servidor. Nunca se importan méritos desde una copia local.
function record(g) {
  if (g.players.length !== 2) return
  for (const [i, p] of g.players.entries()) {
    if(p.withdrawn)continue
    const w = g.worlds[p.n],
      s = p.stats,
      own = w.zones.filter((z) => z.owner === i)
    const won = g.result && (g.result.winner === i || g.result.winner === 2)
    const coop = g.o.kind === 'coop',
      race = g.o.kind === 'race',
      end = won && p.n === 40 && p.completed === 40
    const wins = p.ways || {}
    const economic = !!wins.economic || (won && g.result.reason === 'Hegemonía económica')
    const military =
      !!wins.military ||
      (won && ['Dominio militar', 'Caída del último territorio'].includes(g.result.reason))
    const completed = end ? 40 : p.n - 1
    const values = {
      ...shared(
        own,
        props,
        p.army + p.work + g.pending.filter((x) => x.from === i).reduce((n, x) => n + x.n, 0),
        p.work,
        p.money,
        s.defenses,
        s.joined,
        s.sales,
        s.treaties,
        s.income,
        s.formed,
      ),
      military: +!!military,
      economic: +!!economic,
      jump: p.n,
      galaxy: completed,
      ultimate: +!!(end && p.lastWay === 'military' && (coop || own.length === 15)),
      network: (p.rentWorlds || 0) + Number(own.some((z) => z.props.some((b) => b.rent))),
      dual: +!!p.dual,
      front: s.conquests,
      steel: s.defenses,
      crown: +!!(won && !coop),
      fire: s.pvpWins,
      bunker: s.pvpDefenses,
      rematch: +!!(won && !coop && g.previous),
      deadline: s.fastDefense,
      market: +!!(won && !coop && g.result.reason === 'Hegemonía económica'),
      pledge: s.trades,
      diplomat: s.trades,
      credit: s.credit,
      peacekeeper: s.peacekeeper,
      together: s.joint,
      help: s.help,
      orbit: p.n,
      race: race ? completed : 0,
      team: +!!(coop && won && g.result.winner===2),
      stars: coop ? completed : 0,
      relay: s.turns,
    }
    if(!g.o.power)for(const id of ['spark','grid','renewables','academyGrid'])delete values[id]
    // Las primeras versiones guardaban nombres, sin fecha de desbloqueo.
    for (const title of p.awards) {
      const id = entries.find((x) => x[1] === title)?.[0] || { 'Primera promoción': 'graduates' }[title]
      if (id) values[id] = Math.max(values[id] || 0, id === 'orbit' ? 2 : 1)
    }
    if (
      won &&
      p.n === 40 &&
      !p.completed &&
      ['Dominio militar', 'Hegemonía económica'].includes(g.result.reason)
    ) {
      values.galaxy = 40
      values[coop ? 'stars' : 'race'] = 40
    }
    p.honors = merge(p.honors, measure(values, g.at))
  }
}
module.exports = { record }
