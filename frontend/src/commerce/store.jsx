import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { products } from '../catalog.js'
import { contact, makeOrder, restore, setLine } from './model.js'

const key = 'vino-veritas.shop.v1'
const StoreContext = createContext(null)
const storageError = 'Your browser could not save this change. Enable site storage and try again.'

function read() {
  return restore(localStorage.getItem(key), products)
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(() => {
    try {
      return read()
    } catch {
      return restore(null, products)
    }
  })
  const [noticeState, setNoticeState] = useState({ text: '', tone: 'success' })
  const timer = useRef(null)
  function notify(message, tone = 'success') {
    clearTimeout(timer.current)
    setNoticeState({ text: message, tone })
    timer.current = setTimeout(() => setNoticeState({ text: '', tone: 'success' }), 4000)
  }
  useEffect(() => {
    function sync(event) {
      if (event.storageArea === localStorage && (event.key === key || event.key === null)) setState(read())
    }
    window.addEventListener('storage', sync)
    return () => {
      clearTimeout(timer.current)
      window.removeEventListener('storage', sync)
    }
  }, [])

  function change(update, message) {
    let current
    try {
      current = read()
    } catch {
      notify(storageError, 'error')
      return { error: storageError }
    }
    let next
    try {
      next = update(current)
    } catch (error) {
      notify(error.message, 'error')
      return { error: error.message }
    }
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      notify(storageError, 'error')
      return { error: storageError }
    }
    setState(next)
    if (message) notify(message, 'success')
    return { state: next }
  }

  function addToCart(id, quantity = 1) {
    return change(current => {
      if (!Number.isInteger(quantity) || quantity < 1) throw new Error('Choose a positive bottle quantity.')
      const count = current.cart.find(line => line.id === id)?.quantity || 0
      return { ...current, cart: setLine(current.cart, id, count + quantity, products) }
    }, 'Added to your cart.')
  }
  function updateQuantity(id, quantity) {
    return change(current => ({ ...current, cart: setLine(current.cart, id, quantity, products) }), quantity === 0 ? 'Removed from your cart.' : '')
  }
  function clearCart() {
    return change(current => ({ ...current, cart: [] }), 'Cart cleared.')
  }
  function addMultipleToCart(entries, message = 'Added wines to your cart.') {
    return change(current => {
      let nextCart = current.cart
      let added = 0
      for (const entry of entries) {
        if (!products.some(item => item.id === entry.id)) continue
        const qty = Number(entry.quantity)
        if (!Number.isInteger(qty) || qty < 1) continue
        const existing = nextCart.find(line => line.id === entry.id)?.quantity || 0
        nextCart = setLine(nextCart, entry.id, Math.min(99, existing + qty), products)
        added++
      }
      if (!added) throw new Error('Those wines are no longer available.')
      return { ...current, cart: nextCart }
    }, message)
  }
  function toggleWishlist(id) {
    if (!products.some(item => item.id === id)) return
    const result = change(current => ({
      ...current,
      wishlist: current.wishlist.includes(id) ? current.wishlist.filter(item => item !== id) : [...current.wishlist, id],
    }))
    if (result.state) notify(result.state.wishlist.includes(id) ? 'Saved to your wishlist.' : 'Removed from your wishlist.')
  }
  function saveProfile(details) {
    return change(current => ({ ...current, profile: details ? contact(details) : null }), details ? 'Demo profile saved.' : 'Demo profile removed.')
  }
  function placeOrder(details) {
    return change(current => {
      if (JSON.stringify(current.cart) !== JSON.stringify(state.cart)) {
        setState(current)
        throw new Error('Your cart changed. Review your total and try again.')
      }
      const order = makeOrder(current.cart, products, details)
      return { ...current, cart: [], orders: [order, ...current.orders] }
    })
  }
  return <StoreContext.Provider value={{ ...state, notice: noticeState.text, noticeTone: noticeState.tone, notify, addToCart, addMultipleToCart, updateQuantity, clearCart, toggleWishlist, saveProfile, placeOrder }}>{children}</StoreContext.Provider>
}

// The public commerce module provides both the provider and its matching hook.
// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  return useContext(StoreContext)
}
