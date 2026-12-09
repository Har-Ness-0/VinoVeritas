import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRightIcon, HeartIcon, MinusIcon, PlusIcon } from '@heroicons/react/24/outline'
import ProductCard from '../src/components/ProductCard.jsx'
import { money, products } from '../src/catalog.js'
import { useStore } from '../src/commerce/store.jsx'

export default function ProductPage() {
  const { id } = useParams()
  const wine = products.find(product => product.id === id)
  if (!wine) return (
    <div className="container page wine-empty">
      <h1>Wine not found</h1>
      <p>Browse the cellar to find another bottle.</p>
      <Link className="button" to="/shop">Shop wines</Link>
    </div>
  )
  return <WineDetail key={wine.id} wine={wine} />
}

function WineDetail({ wine }) {
  const [quantity, setQuantity] = useState(1)
  const { addToCart, cart, toggleWishlist, wishlist } = useStore()
  const saved = wishlist.includes(wine.id)
  const inCart = cart.find(line => line.id === wine.id)?.quantity || 0
  const otherWines = products.filter(product => product.id !== wine.id)
  const related = [
    ...otherWines.filter(product => product.style === wine.style),
    ...otherWines.filter(product => product.style !== wine.style),
  ].slice(0, 3)

  return (
    <div className="container page wine-detail">
      <nav aria-label="Breadcrumb" className="wine-breadcrumb">
        <Link to="/shop">All wines</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/shop?${new URLSearchParams({ style: wine.style })}`}>{wine.style}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{wine.name}</span>
      </nav>
      <div className="wine-detail-main">
        <div className="wine-detail-photo"><img src={wine.image} alt={`Bottle of ${wine.name}`} /></div>
        <div className="wine-detail-copy">
          <p className="eyebrow">{wine.style} wine <span aria-hidden="true">·</span> {wine.vintage}</p>
          <h1>{wine.name}</h1>
          <p className="wine-origin">{wine.region}, {wine.country}</p>
          <p className="wine-detail-price">{money(wine.price)} <span>/ 750 ml</span></p>
          <p className="wine-description">{wine.description}</p>
          <div className="wine-buy">
            <div role="group" aria-label="Bottle quantity" className="wine-quantity">
              <button type="button" aria-label="Decrease quantity" disabled={quantity === 1} onClick={() => setQuantity(quantity - 1)}><MinusIcon /></button>
              <output aria-label="Quantity">{quantity}</output>
              <button type="button" aria-label="Increase quantity" disabled={quantity >= 99} onClick={() => setQuantity(quantity + 1)}><PlusIcon /></button>
            </div>
            <button className="button" type="button" onClick={() => addToCart(wine.id, quantity)}>Add to cart <ArrowRightIcon aria-hidden="true" /></button>
          </div>
          {inCart > 0 && (
            <p className="wine-in-cart">
              {inCart} {inCart === 1 ? 'bottle' : 'bottles'} in your cart <span aria-hidden="true">·</span>{' '}
              <Link to="/cart">View cart</Link>
            </p>
          )}
          <button className={`wine-save${saved ? ' is-saved' : ''}`} type="button" aria-pressed={saved} onClick={() => toggleWishlist(wine.id)}>
            <HeartIcon aria-hidden="true" /> {saved ? 'Saved to wishlist' : 'Save to wishlist'}
          </button>
          <dl className="wine-facts">
            <div><dt>Grapes</dt><dd>{wine.grape}</dd></div>
            <div><dt>Profile</dt><dd>{wine.body}</dd></div>
            <div><dt>Tasting notes</dt><dd>{wine.notes}</dd></div>
            <div><dt>Food pairing</dt><dd>{wine.pairing}</dd></div>
            <div><dt>Serving</dt><dd>{wine.serving}</dd></div>
            <div><dt>Alcohol</dt><dd>{wine.abv}</dd></div>
            <div><dt>Cellar</dt><dd>{wine.cellar}</dd></div>
          </dl>
        </div>
      </div>
      <section className="wine-related">
        <h2>You might also like</h2>
        <div className="wine-grid">{related.map(product => <ProductCard key={product.id} product={product} />)}</div>
      </section>
    </div>
  )
}
