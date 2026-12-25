const test = require('node:test')
const assert = require('node:assert/strict')
const { privateEvents } = require('../server/notify.cjs')

const base = (overrides = {}) => ({
  state: 'active',
  users: ['alpha', 'beta'],
  turn: 0,
  round: 1,
  o: { clock: 'turn' },
  pending: [],
  log: [],
  ...overrides,
})

test('notifica el primer turno cuando se incorpora el segundo jugador', () => {
  assert.deepEqual(
    privateEvents(base({ state: 'waiting' }), base()),
    [{ uid: 'alpha', type: 'turn' }],
  )
})

test('notifica el cambio de turno al jugador que debe actuar', () => {
  assert.deepEqual(
    privateEvents(base(), base({ turn: 1 })),
    [{ uid: 'beta', type: 'turn' }],
  )
})

test('notifica una defensa pendiente solamente al defensor', () => {
  assert.deepEqual(
    privateEvents(base(), base({ pending: [{ id: 42, from: 0, to: 1 }] })),
    [{ uid: 'beta', type: 'defense', extra: 42 }],
  )
})

test('notifica el resultado de una batalla a ambos participantes', () => {
  const previous = base({ pending: [{ id: 42, from: 0, to: 1 }] })
  const current = base({
    pending: [],
    log: [{ id: 43, type: 'battle', text: 'Batalla resuelta' }],
  })
  assert.deepEqual(privateEvents(previous, current), [
    { uid: 'alpha', type: 'battle', extra: 43 },
    { uid: 'beta', type: 'battle', extra: 43 },
  ])
})

test('notifica una batalla inmediata aunque el encuentro haya finalizado', () => {
  assert.deepEqual(
    privateEvents(base(), base({
      state: 'finished',
      log: [{ id: 44, type: 'battle' }],
    })),
    [
      { uid: 'alpha', type: 'battle', extra: 44 },
      { uid: 'beta', type: 'battle', extra: 44 },
    ],
  )
})

test('no genera avisos de turno para partidas en tiempo real', () => {
  assert.deepEqual(
    privateEvents(base({ o: { clock: 'live' } }), base({ o: { clock: 'live' }, turn: 1 })),
    [],
  )
})

test('no repite avisos para eventos ya presentes', () => {
  const state = base({
    pending: [{ id: 42, from: 0, to: 1 }],
    log: [{ id: 43, type: 'battle' }],
  })
  assert.deepEqual(privateEvents(state, state), [])
})
