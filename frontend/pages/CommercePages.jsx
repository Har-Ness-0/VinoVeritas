import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeftIcon, ArrowRightIcon, CheckIcon, ChevronRightIcon,
  HeartIcon, MinusIcon, PlusIcon, PrinterIcon, ShoppingBagIcon,
} from '@heroicons/react/24/outline'
import { products, money } from '../src/catalog.js'
import ProductCard from '../src/components/ProductCard.jsx'
import { totalFor } from '../src/commerce/model.js'
import { useStore } from '../src/commerce/store.jsx'
import '../src/commerce.css'

const dateLabel = value => new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
const cartItems = cart => cart.map(line => ({ ...products.find(product => product.id === line.id), quantity: line.quantity }))
const bottleCount = items => items.reduce((sum, item) => sum + item.quantity, 0)

function Page({ title, children }) {
  return <section className="page container commerce-page"><h1>{title}</h1>{children}</section>
}

function Empty({ icon, title, children }) {
  const Icon = icon || ShoppingBagIcon
  return <div className="commerce-empty">
    <Icon aria-hidden="true" />
    <h2>{title}</h2>
    <p>{children}</p>
    <Link className="button" to="/shop">Explore the wines <ArrowRightIcon aria-hidden="true" /></Link>
  </div>
}

function Summary({ items, checkout = false }) {
  const count = bottleCount(items)
  return <aside className="commerce-summary">
    <h2>Order summary</h2>
    {checkout && <ul className="commerce-receipt-lines">{items.map(item =>
      <li key={item.id}><span>{item.quantity} × {item.name}</span><span>{money(totalFor([item]))}</span></li>)}</ul>}
    <dl>
      <div><dt>Subtotal · {count} {count === 1 ? 'bottle' : 'bottles'}</dt><dd>{money(totalFor(items))}</dd></div>
      <div><dt>Demo delivery</dt><dd>Included</dd></div>
      <div className="commerce-total"><dt>Total</dt><dd>{money(totalFor(items))}</dd></div>
    </dl>
    {!checkout && <Link className="button" to="/checkout">Continue to checkout <ArrowRightIcon aria-hidden="true" /></Link>}
  </aside>
}

export function CartPage() {
  const { cart, wishlist, updateQuantity, clearCart, toggleWishlist } = useStore()
  const items = cartItems(cart)
  return <Page title="Your cart">
    {items.length === 0 ? <Empty title="Your cart is empty">Choose a bottle from the collection to get started.</Empty> :
      <div className="commerce-layout"><div>
        <ul className="commerce-lines">{items.map(item => {
          const saved = wishlist.includes(item.id)
          return <li key={item.id} className="commerce-line">
            <Link className="commerce-thumb" to={`/wine/${item.id}`} aria-label={`View ${item.name}`}><img src={item.image} alt="" /></Link>
            <div className="commerce-line-info">
              <span className="eyebrow">{item.region} · {item.country}</span>
              <h2><Link to={`/wine/${item.id}`}>{item.name}</Link></h2>
              <p>{item.vintage} · {money(item.price)} per bottle</p>
              <div className="commerce-line-actions">
                <div className="commerce-stepper" aria-label={`Quantity for ${item.name}`} role="group">
                  <button type="button" disabled={item.quantity <= 1} onClick={() => updateQuantity(item.id, item.quantity - 1)} aria-label={`Decrease quantity of ${item.name}`}><MinusIcon /></button>
                  <span>{item.quantity}</span>
                  <button type="button" disabled={item.quantity >= 99} onClick={() => updateQuantity(item.id, item.quantity + 1)} aria-label={`Increase quantity of ${item.name}`}><PlusIcon /></button>
                </div>
                <button type="button" className="commerce-link" onClick={() => toggleWishlist(item.id)} aria-pressed={saved}>
                  {saved ? 'Saved' : 'Save to wishlist'}
                </button>
                <button type="button" className="commerce-link" onClick={() => updateQuantity(item.id, 0)} aria-label={`Remove ${item.name} from cart`}>Remove</button>
              </div>
            </div>
            <strong className="commerce-line-total">{money(totalFor([item]))}</strong>
          </li>
        })}</ul>
        <div className="commerce-cart-footer">
          <Link to="/shop" className="commerce-link">Continue shopping</Link>
          <button type="button" className="commerce-link" onClick={clearCart}>Clear cart</button>
        </div>
      </div><Summary items={items} /></div>}
  </Page>
}

const sample = { name: 'Alex Taylor', email: 'alex@example.com', address: '12 Sample Lane', city: 'Portland', postal: '97201', country: 'United States' }
const deliveryFields = [
  ['name', 'Full name'], ['email', 'Email address'], ['address', 'Street address'],
  ['city', 'City'], ['postal', 'Postal code'], ['country', 'Country'],
]

function Fields({ fields, values, onChange, requiredFields }) {
  return <div className="commerce-fields">{fields.map(([key, label]) => {
    const isRequired = requiredFields ? requiredFields.includes(key) : true
    return <label key={key} className={key === 'address' ? 'commerce-wide' : ''}>
      <span>{label}{!isRequired && <span className="commerce-optional"> (optional)</span>}</span>
      <input name={key} type={key === 'email' ? 'email' : 'text'} required={isRequired}
        maxLength={key === 'email' ? 254 : key === 'name' ? 100 : 150}
        value={values[key] || ''} onChange={event => onChange({ ...values, [key]: event.target.value })} />
    </label>
  })}</div>
}

export function CheckoutPage() {
  const { cart, profile, placeOrder } = useStore()
  const navigate = useNavigate()
  const [details, setDetails] = useState(() => ({
    name: profile?.name || '',
    email: profile?.email || '',
    address: profile?.address || '',
    city: profile?.city || '',
    postal: profile?.postal || '',
    country: profile?.country || '',
    note: '',
  }))
  const [error, setError] = useState('')
  function submit(event) {
    event.preventDefault()
    const result = placeOrder(details)
    if (result.error) return setError(result.error)
    navigate(`/orders/${result.state.orders[0].id}`, { replace: true })
  }
  return <Page title="Checkout">
    {!cart.length ? <Empty title="Your cart is empty">Add a bottle before checking out.</Empty> :
      <>
        <Link to="/cart" className="commerce-back"><ArrowLeftIcon aria-hidden="true" /> Back to cart</Link>
        <div className="commerce-layout"><form onSubmit={submit} className="commerce-form" autoComplete="off" noValidate>
          <section><h2>Delivery details</h2>
            <p>{profile ? 'Prefilled from your saved demo profile, or adjust below.' : 'Check out as a guest with sample contact and delivery details.'}</p>
            <button type="button" className="commerce-link commerce-sample" onClick={() => { setDetails(prev => ({ ...prev, ...sample })); setError('') }}>Use sample details</button>
            <Fields fields={deliveryFields} values={details} onChange={setDetails} />
            <label className="commerce-note-field">
              <span>Delivery or gift note <span className="commerce-optional">(optional)</span></span>
              <textarea name="note" rows="3" maxLength={300} placeholder="Leave instructions for the cellar or a brief gift message"
                value={details.note || ''} onChange={event => setDetails({ ...details, note: event.target.value })} />
            </label>
          </section>
          <section className="commerce-payment"><h2>Payment</h2>
            <div><CheckIcon aria-hidden="true" /><strong>Demo payment</strong></div>
            <p>This checkout simulates payment and delivery. Placing a demo order saves a receipt in this browser.</p>
          </section>
          {error && <p role="alert" className="commerce-error">{error}</p>}
          <button className="button" type="submit">Place demo order <ArrowRightIcon aria-hidden="true" /></button>
        </form><Summary items={cartItems(cart)} checkout /></div>
      </>}
  </Page>
}

export function ConfirmationPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { orders, addMultipleToCart } = useStore()
  const order = orders.find(item => item.id === id)
  if (!order) return <Page title="Order unavailable"><Empty title="We couldn’t find this order">Open a saved order from the account page in the browser where you placed it.</Empty><Link className="commerce-link" to="/account">View order history</Link></Page>

  function reorder() {
    const entries = order.items.map(item => ({
      id: item.id || products.find(wine => wine.name === item.name)?.id,
      quantity: item.quantity,
    })).filter(entry => entry.id)
    const result = addMultipleToCart(entries, 'Order wines added to your cart.')
    if (!result.error) navigate('/cart')
  }

  return <Page title="Order confirmed">
    <div className="commerce-receipt">
      <div className="commerce-receipt-heading"><span className="commerce-check"><CheckIcon aria-hidden="true" /></span><div><h2>Your demo receipt</h2><p>{order.id} · {dateLabel(order.date)}</p></div></div>
      <p>Your simulated order is saved in this browser. No payment was taken.</p>
      {order.delivery && (
        <div className="commerce-receipt-delivery">
          <p className="eyebrow">Delivery to</p>
          <p>{order.delivery.name} · {order.delivery.email}</p>
          <p>{order.delivery.address}, {order.delivery.city}, {order.delivery.postal}, {order.delivery.country}</p>
          {order.note && <p className="commerce-receipt-note">Note: “{order.note}”</p>}
        </div>
      )}
      <ul className="commerce-receipt-lines">{order.items.map(item => <li key={item.id || item.name}><span>{item.quantity} × {item.name}</span><span>{money(totalFor([item]))}</span></li>)}</ul>
      <div className="commerce-receipt-total"><strong>Total</strong><strong>{money(order.total)}</strong></div>
      <div className="commerce-buttons">
        <button type="button" className="button" onClick={reorder}>Reorder these wines <ArrowRightIcon aria-hidden="true" /></button>
        <button type="button" className="button secondary" onClick={() => window.print()}><PrinterIcon aria-hidden="true" /> Print receipt</button>
      </div>
      <div className="commerce-receipt-links">
        <Link className="commerce-link" to="/account">View order history</Link>
        <Link className="commerce-link" to="/shop">Continue shopping</Link>
      </div>
    </div>
  </Page>
}

export function WishlistPage() {
  const { wishlist, addToCart, addMultipleToCart } = useStore()
  const saved = wishlist.map(id => products.find(item => item.id === id)).filter(Boolean)
  return <Page title="Your wishlist">{saved.length ?
    <>
      <div className="commerce-wishlist-bar">
        <p>{saved.length} {saved.length === 1 ? 'bottle' : 'bottles'} saved for your table.</p>
        {saved.length > 1 && (
          <button type="button" className="button secondary" onClick={() => addMultipleToCart(saved.map(wine => ({ id: wine.id, quantity: 1 })), 'Saved wines added to your cart.')}>
            Add all to cart <ArrowRightIcon aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="commerce-wishlist">{saved.map(product => (
        <div className="wishlist-item" key={product.id}>
          <ProductCard product={product} />
          <button type="button" className="button secondary wishlist-add" onClick={() => addToCart(product.id, 1)}>
            Add to cart <ArrowRightIcon aria-hidden="true" />
          </button>
        </div>
      ))}</div>
    </> :
    <Empty icon={HeartIcon} title="Your wishlist is empty">Select the heart on a wine to save it here.</Empty>}
  </Page>
}

function ProfileForm({ profile, saveProfile }) {
  const [values, setValues] = useState(profile || {})
  const [error, setError] = useState('')
  function submit(event) {
    event.preventDefault()
    const result = saveProfile(values)
    setError(result.error || '')
  }
  return <form className="commerce-form" onSubmit={submit} autoComplete="off" noValidate>
    <h2>Demo profile</h2>
    <p>Save your contact details and an optional default delivery address in this browser to prefill checkout.</p>
    <Fields fields={deliveryFields} values={values} onChange={setValues} requiredFields={['name', 'email']} />
    {error && <p role="alert" className="commerce-error">{error}</p>}
    <div className="commerce-buttons">
      <button type="submit" className="button">Save profile</button>
      {profile && <button type="button" className="commerce-link" onClick={() => { const result = saveProfile(null); setError(result.error || '') }}>Remove profile</button>}
    </div>
  </form>
}

export function AccountPage() {
  const { profile, orders, cart, wishlist, saveProfile } = useStore()
  const cartBottles = bottleCount(cart)
  return <Page title="Your account"><div className="commerce-account">
    <ProfileForm key={JSON.stringify(profile)} profile={profile} saveProfile={saveProfile} />
    <section className="commerce-history">
      <h2>Order history</h2>
      <p>Demo orders placed in this browser, including guest orders.</p>
      {orders.length ? <ul>{orders.map(order => {
        const bottles = bottleCount(order.items)
        return <li key={order.id}>
          <Link to={`/orders/${order.id}`}>
            <div><strong>{order.id}</strong><span>{dateLabel(order.date)} · {bottles} {bottles === 1 ? 'bottle' : 'bottles'}</span></div>
            <span>{money(order.total)}</span>
            <ChevronRightIcon aria-hidden="true" />
          </Link>
        </li>
      })}</ul> : <p className="commerce-no-orders">Your first order will appear here.</p>}
      <div className="commerce-account-links">
        <Link to="/wishlist" className="commerce-link">Wishlist ({wishlist.length})</Link>
        <Link to="/cart" className="commerce-link">Shopping cart ({cartBottles})</Link>
      </div>
    </section>
  </div></Page>
}
