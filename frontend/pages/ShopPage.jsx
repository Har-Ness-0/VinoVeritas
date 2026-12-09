import { useSearchParams } from 'react-router-dom'
import { MagnifyingGlassIcon, ChevronDownIcon, XMarkIcon } from '@heroicons/react/24/outline'
import ProductCard from '../src/components/ProductCard.jsx'
import { matchCountry, matchStyle, selectWines, wineCountries, wineStyles } from '../src/catalog.js'

export default function ShopPage() {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') || ''
  const style = matchStyle(params.get('style') || '') || ''
  const country = matchCountry(params.get('country') || '') || ''
  const sort = params.get('sort') || ''
  const wines = selectWines({ q: query, style, country, sort })
  const hasFilters = Boolean(query || style || country)

  function updateParam(key, value, replace = false) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace })
  }

  function clearFilters() {
    const next = new URLSearchParams(params)
    next.delete('q')
    next.delete('style')
    next.delete('country')
    setParams(next)
  }

  return (
    <div className="container page wine-shop">
      <header className="catalog-heading">
        <p className="eyebrow">The cellar</p>
        <h1>Shop wines</h1>
        <p>Explore our selection by style, grape, or region.</p>
      </header>
      <div className="catalog-tools">
        <div role="group" aria-label="Filter by wine style" className="catalog-styles">
          {['', ...wineStyles].map(option => (
            <button
              type="button"
              key={option}
              aria-pressed={option === style}
              onClick={() => updateParam('style', option)}
            >
              {option || 'All wines'}
            </button>
          ))}
        </div>
        <div className="catalog-search">
          <MagnifyingGlassIcon aria-hidden="true" />
          <input
            aria-label="Search wines"
            type="search"
            placeholder="Search wines"
            value={query}
            onChange={event => updateParam('q', event.target.value, true)}
          />
          {query && (
            <button
              type="button"
              className="catalog-search-clear"
              aria-label="Clear wine search"
              onClick={() => updateParam('q', '', true)}
            >
              <XMarkIcon aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
      <div className="catalog-results">
        <div className="catalog-results-count">
          <span aria-live="polite">{wines.length} {wines.length === 1 ? 'wine' : 'wines'}</span>
          {hasFilters && <button type="button" onClick={clearFilters}>Clear filters <XMarkIcon aria-hidden="true" /></button>}
        </div>
        <div className="catalog-controls">
          <label className="catalog-sort">Origin
            <select value={country} onChange={event => updateParam('country', event.target.value)}>
              <option value="">All countries</option>
              {wineCountries.map(origin => <option key={origin} value={origin}>{origin}</option>)}
            </select>
            <ChevronDownIcon aria-hidden="true" />
          </label>
          <label className="catalog-sort">Sort by
            <select value={sort} onChange={event => updateParam('sort', event.target.value)}>
              <option value="">Featured</option>
              <option value="price-asc">Price, low to high</option>
              <option value="price-desc">Price, high to low</option>
              <option value="name">Name, A–Z</option>
            </select>
            <ChevronDownIcon aria-hidden="true" />
          </label>
        </div>
      </div>
      {wines.length ? (
        <div className="wine-grid">{wines.map(wine => <ProductCard key={wine.id} product={wine} />)}</div>
      ) : (
        <div className="wine-empty">
          <h2>No wines found</h2>
          <p>Try another grape, region, country, or wine style.</p>
          <button className="button secondary" onClick={() => setParams({})}>View all wines</button>
        </div>
      )}
    </div>
  )
}
