const validQuantity = value => Number.isInteger(value) && value > 0 && value <= 99
const validEmail = value => typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254
const validName = value => typeof value === 'string' && value.trim().length > 0 && value.length <= 100
const validOptionalText = (value, max = 150) => typeof value === 'string' && value.trim().length > 0 && value.trim().length <= max
const list = value => Array.isArray(value) ? value : []
const addressFields = { address: 'street address', city: 'city', postal: 'postal code', country: 'country' }

function restoreProfile(raw) {
  if (!validName(raw?.name) || !validEmail(raw?.email)) return null
  const profile = { name: raw.name.trim(), email: raw.email.trim() }
  for (const field of Object.keys(addressFields)) {
    if (validOptionalText(raw[field])) profile[field] = raw[field].trim()
  }
  return profile
}

export function restore(raw, products) {
  let data
  try {
    data = JSON.parse(raw) || {}
  } catch {
    data = {}
  }
  const ids = new Set(products.map(item => item.id))
  const seen = new Set()
  const cart = list(data.cart).filter(line => {
    if (!line || !ids.has(line.id) || !validQuantity(line.quantity) || seen.has(line.id)) return false
    seen.add(line.id)
    return true
  })
  const wishlist = [...new Set(list(data.wishlist).filter(id => ids.has(id)))]
  const profile = restoreProfile(data.profile)
  const orders = list(data.orders).filter(order =>
    typeof order?.id === 'string' && Number.isFinite(Date.parse(order.date)) && Number.isFinite(order.total) &&
    list(order.items).length > 0 && order.items.every(item => typeof item?.name === 'string' &&
      validQuantity(item.quantity) && Number.isFinite(item.price) && item.price >= 0))
  return { cart, wishlist, profile, orders }
}

export function setLine(cart, id, quantity, products) {
  if (!products.some(item => item.id === id)) throw new Error('That wine is no longer available.')
  if (quantity !== 0 && !validQuantity(quantity)) throw new Error('Choose a quantity between 1 and 99.')
  if (quantity === 0) return cart.filter(line => line.id !== id)
  if (cart.some(line => line.id === id)) return cart.map(line => line.id === id ? { id, quantity } : line)
  return [...cart, { id, quantity }]
}

export function contact(details) {
  const name = details.name?.trim()
  const email = details.email?.trim()
  if (!validName(name)) throw new Error('Enter a name of up to 100 characters.')
  if (!validEmail(email)) throw new Error('Enter a valid email address.')
  const result = { name, email }
  for (const [field, label] of Object.entries(addressFields)) {
    const value = details[field]?.trim()
    if (value) {
      if (value.length > 150) throw new Error(`Enter a valid ${label}.`)
      result[field] = value
    }
  }
  return result
}

export function totalFor(items) {
  return items.reduce((cents, item) => cents + Math.round(item.price * 100) * item.quantity, 0) / 100
}

export function makeOrder(cart, products, details) {
  if (!cart.length) throw new Error('Your cart is empty.')
  const base = contact(details)
  const delivery = { name: base.name, email: base.email }
  for (const [field, label] of Object.entries(addressFields)) {
    const value = details[field]?.trim()
    if (!value || value.length > 150) throw new Error(`Enter a valid ${label}.`)
    delivery[field] = value
  }
  const note = details.note?.trim()
  if (note && note.length > 300) throw new Error('Delivery note must be 300 characters or fewer.')
  const items = cart.map(({ id, quantity }) => {
    const product = products.find(item => item.id === id)
    if (!product || !validQuantity(quantity)) throw new Error('Review the items in your cart.')
    return { id, name: product.name, price: product.price, quantity }
  })
  const bytes = crypto.getRandomValues(new Uint8Array(6))
  const id = 'VV-' + Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('').toUpperCase()
  return {
    id,
    date: new Date().toISOString(),
    items,
    total: totalFor(items),
    delivery,
    ...(note ? { note } : {}),
  }
}
