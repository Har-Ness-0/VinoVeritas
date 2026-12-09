import test from 'node:test'
import assert from 'node:assert/strict'
import * as model from './model.js'

const bottles = [{ id: 'rioja', name: 'Rioja', vintage: 2020, price: 19.95 }]
const delivery = { name: 'Sam R.', email: 'sam@example.com', address: '1 Sample Lane', city: 'Bath', postal: 'BA1 1AA', country: 'UK' }

test('restores known bottles and drops broken entries from browser storage', () => {
  const raw = JSON.stringify({ cart: [{ id: 'missing', quantity: 3 }, { id: 'rioja', quantity: 1.5 }, { id: 'rioja', quantity: 2 }], wishlist: ['missing', 'rioja', 'rioja'], orders: [null] })
  const restored = model.restore(raw, bottles)
  assert.deepEqual(restored.cart, [{ id: 'rioja', quantity: 2 }])
  assert.deepEqual(restored.wishlist, ['rioja'])
  assert.deepEqual(restored.orders, [])
  assert.deepEqual(model.restore('broken json', bottles).cart, [])
})

test('rejects empty checkout, invalid contact and whitespace-only delivery fields', () => {
  assert.throws(() => model.makeOrder([], bottles, delivery), /empty/i)
  const cart = [{ id: 'rioja', quantity: 1 }]
  assert.throws(() => model.makeOrder(cart, bottles, { ...delivery, email: 'broken' }), /email/i)
  assert.throws(() => model.makeOrder(cart, bottles, { ...delivery, address: '  ' }), /address/i)
})

test('persists historical order prices after catalog changes and guest checkout', () => {
  const order = model.makeOrder([{ id: 'rioja', quantity: 3 }], bottles, delivery)
  const saved = model.restore(JSON.stringify({ orders: [order] }), [])
  assert.equal(saved.orders[0].total, 59.85)
  assert.equal(saved.orders[0].items[0].price, 19.95)
  assert.equal(saved.orders[0].items[0].name, 'Rioja')
  assert.equal(saved.profile, null)
})

test('updates or removes an existing line without accepting an invalid quantity', () => {
  const line = [{ id: 'rioja', quantity: 2 }]
  assert.deepEqual(model.setLine(line, 'rioja', 4, bottles), [{ id: 'rioja', quantity: 4 }])
  assert.deepEqual(model.setLine(line, 'rioja', 0, bottles), [])
  for (const value of [2.5, '2', NaN, -1, 100]) {
    assert.throws(() => model.setLine(line, 'rioja', value, bottles), /quantity/i)
  }
  assert.throws(() => model.setLine([], 'unknown', 1, bottles), /available/i)
})

test('stores optional profile delivery fields and order delivery details with note', () => {
  const profile = model.contact({ ...delivery, address: ' 1 Sample Lane ', city: 'Bath', postal: 'BA1 1AA', country: 'UK' })
  assert.equal(profile.address, '1 Sample Lane')
  const order = model.makeOrder([{ id: 'rioja', quantity: 2 }], bottles, { ...delivery, note: ' Leave at cellar door ' })
  assert.equal(order.delivery.city, 'Bath')
  assert.equal(order.note, 'Leave at cellar door')
  const restored = model.restore(JSON.stringify({ profile, orders: [order] }), bottles)
  assert.equal(restored.profile.address, '1 Sample Lane')
  assert.equal(restored.orders[0].note, 'Leave at cellar door')
  assert.throws(() => model.makeOrder([{ id: 'rioja', quantity: 1 }], bottles, { ...delivery, note: 'x'.repeat(301) }), /300/)
})
