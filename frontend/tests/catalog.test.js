import test from 'node:test'
import assert from 'node:assert/strict'
import { products, selectWines, money, wineCountries } from '../src/catalog.js'

test('the featured selection has six different deep links and images', () => {
  assert.equal(products.length, 6)
  assert.equal(new Set(products.map(wine => wine.id)).size, products.length)
  assert.deepEqual(products.map(wine => wine.image),
    [1, 2, 3, 4, 5, 6].map(index => `/wine/${index}.webp`))
  for (const wine of products) {
    assert.ok(wine.abv && wine.body && wine.serving && wine.cellar)
  }
  assert.equal(money(48), '$48')
  assert.equal(money(48.5), '$48.50')
})

test('search matches names, regions and grapes across accents and case', () => {
  assert.equal(selectWines({ q: ' chateau ' })[0].name, 'Château Montclair')
  assert.equal(selectWines({ q: 'BURGUNDY' })[0].name, 'Domaine de la Rive')
  assert.equal(selectWines({ q: 'sauvignon blanc' })[0].name, 'Clos des Saules')
})

test('style and country combine with search and empty matches stay empty', () => {
  assert.deepEqual(selectWines({ style: 'rose' }).map(wine => wine.style), ['Rosé'])
  assert.deepEqual(selectWines({ q: 'Tuscany', style: 'White' }), [])
  assert.deepEqual(wineCountries, ['France', 'Italy'])
  assert.deepEqual(selectWines({ country: 'italy' }).map(wine => wine.id), ['tenuta-bellavista'])
  assert.deepEqual(selectWines({ style: 'Red', country: 'France' }).map(wine => wine.id), ['chateau-montclair'])
})

test('price sorting respects filters and preserves featured order', () => {
  const featured = products.map(wine => wine.id)
  assert.deepEqual(selectWines({ style: 'red', sort: 'price-asc' }).map(wine => wine.price), [42, 48])
  assert.deepEqual(selectWines({ style: 'red', sort: 'price-desc' }).map(wine => wine.price), [48, 42])
  assert.deepEqual(selectWines().map(wine => wine.id), featured)
})
