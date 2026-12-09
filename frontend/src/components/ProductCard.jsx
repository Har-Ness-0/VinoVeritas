import { Link } from 'react-router-dom'
import { HeartIcon } from '@heroicons/react/24/outline'
import { money } from '../catalog.js'
import { useStore } from '../commerce/store.jsx'
import '../catalog.css'

export default function ProductCard({ product }) {
  const { wishlist, toggleWishlist } = useStore()
  const saved = wishlist.includes(product.id)

  return (
    <article className="wine-card">
      <Link className="wine-card-link" to={`/wine/${product.id}`} aria-label={`View ${product.name}`}>
        <div className="wine-card-photo">
          <img src={product.image} alt="" loading="lazy" />
        </div>
        <div className="wine-card-details">
          <p className="wine-card-style">{product.style} <span aria-hidden="true">·</span> {product.vintage}</p>
          <h3>{product.name}</h3>
          <div className="wine-card-bottom">
            <span>{product.region}, {product.country}</span>
            <strong>{money(product.price)}</strong>
          </div>
        </div>
      </Link>
      <button
        type="button"
        className={`wine-heart${saved ? ' is-saved' : ''}`}
        aria-label={`${saved ? 'Remove' : 'Save'} ${product.name} ${saved ? 'from' : 'to'} wishlist`}
        aria-pressed={saved}
        onClick={() => toggleWishlist(product.id)}
      >
        <HeartIcon aria-hidden="true" />
      </button>
    </article>
  )
}
