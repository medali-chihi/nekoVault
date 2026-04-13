import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import client from '../api/client'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)

const GUEST_KEY = 'nekovault_guest_cart'

// ── guest cart helpers (localStorage) ────────────────────────────────────────
function loadGuest() {
  try {
    return JSON.parse(localStorage.getItem(GUEST_KEY) || '[]')
  } catch {
    return []
  }
}

function saveGuest(items) {
  localStorage.setItem(GUEST_KEY, JSON.stringify(items))
}

function clearGuest() {
  localStorage.removeItem(GUEST_KEY)
}

// Build a cart-shaped object from guest items array
function guestCartShape(items) {
  const total = items.reduce((s, i) => s + i.price * i.quantity, 0)
  return {
    cartId: null,
    userId: null,
    items: items.map((i) => ({
      id: `guest-${i.productId}`,
      productId: i.productId,
      productName: i.name,
      productImageUrl: i.imageUrl || '',
      quantity: i.quantity,
      unitPrice: i.price,
      lineTotal: i.price * i.quantity,
    })),
    total,
  }
}

// ─────────────────────────────────────────────────────────────────────────────

const emptyCart = () => ({ cartId: null, userId: null, items: [], total: 0 })

export function CartProvider({ children }) {
  const { user, isAuthenticated } = useAuth()
  const [cart, setCart] = useState(emptyCart)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const prevAuth = useRef(isAuthenticated)

  // ── load server cart ──────────────────────────────────────────────────────
  const refreshCart = useCallback(async () => {
    if (!user?.userId) {
      setCart(guestCartShape(loadGuest()))
      return
    }
    setLoading(true)
    setError(null)
    try {
      const { data } = await client.get(`/api/cart/${user.userId}`)
      setCart({
        cartId: data.cartId,
        userId: data.userId,
        items: data.items || [],
        total: data.total != null ? Number(data.total) : 0,
      })
    } catch (e) {
      setError(e.response?.data?.message || e.message || 'Cart error')
      setCart(emptyCart())
    } finally {
      setLoading(false)
    }
  }, [user?.userId])

  // ── on auth change: merge guest cart then refresh ─────────────────────────
  useEffect(() => {
    const wasGuest = !prevAuth.current
    prevAuth.current = isAuthenticated

    if (isAuthenticated && user?.userId) {
      const guestItems = loadGuest()
      if (wasGuest && guestItems.length > 0) {
        // Merge guest items into server cart then clear guest
        ;(async () => {
          setLoading(true)
          try {
            for (const item of guestItems) {
              await client.post('/api/cart/add', {
                userId: user.userId,
                productId: item.productId,
                quantity: item.quantity,
              })
            }
          } catch { /* best-effort */ }
          clearGuest()
          await refreshCart()
        })()
      } else {
        refreshCart()
      }
    } else if (!isAuthenticated) {
      setCart(guestCartShape(loadGuest()))
    }
  }, [isAuthenticated, user?.userId, refreshCart])

  // ── addToCart ─────────────────────────────────────────────────────────────
  const addToCart = useCallback(
    async (productId, quantity = 1, productMeta = null) => {
      if (!isAuthenticated || !user?.userId) {
        // Guest mode — store in localStorage
        const items = loadGuest()
        const existing = items.find((i) => i.productId === productId)
        if (existing) {
          existing.quantity += quantity
        } else {
          // productMeta = { name, price, imageUrl } passed from ProductCard
          items.push({
            productId,
            quantity,
            name: productMeta?.name || `Product #${productId}`,
            price: productMeta?.price || 0,
            imageUrl: productMeta?.imageUrl || '',
          })
        }
        saveGuest(items)
        setCart(guestCartShape(items))
        return
      }
      // Authenticated — server cart
      const { data } = await client.post('/api/cart/add', {
        userId: user.userId,
        productId,
        quantity,
      })
      setCart({
        cartId: data.cartId,
        userId: data.userId,
        items: data.items || [],
        total: data.total != null ? Number(data.total) : 0,
      })
    },
    [isAuthenticated, user?.userId],
  )

  // ── removeItem ────────────────────────────────────────────────────────────
  const removeItem = useCallback(
    async (cartItemId) => {
      if (!isAuthenticated) {
        // Guest: cartItemId is "guest-{productId}"
        const productId = Number(String(cartItemId).replace('guest-', ''))
        const items = loadGuest().filter((i) => i.productId !== productId)
        saveGuest(items)
        setCart(guestCartShape(items))
        return
      }
      await client.delete(`/api/cart/remove/${cartItemId}`)
      await refreshCart()
    },
    [isAuthenticated, refreshCart],
  )

  // ── updateQuantity ────────────────────────────────────────────────────────
  const updateQuantity = useCallback(
    async (cartItemId, quantity) => {
      if (!isAuthenticated) {
        const productId = Number(String(cartItemId).replace('guest-', ''))
        const items = loadGuest().map((i) =>
          i.productId === productId ? { ...i, quantity } : i,
        )
        saveGuest(items)
        setCart(guestCartShape(items))
        return
      }
      const { data } = await client.put('/api/cart/update', { cartItemId, quantity })
      setCart({
        cartId: data.cartId,
        userId: data.userId,
        items: data.items || [],
        total: data.total != null ? Number(data.total) : 0,
      })
    },
    [isAuthenticated],
  )

  const itemCount = useMemo(
    () => (cart.items || []).reduce((s, i) => s + (i.quantity || 0), 0),
    [cart.items],
  )

  const value = useMemo(
    () => ({ cart, loading, error, itemCount, refreshCart, addToCart, removeItem, updateQuantity }),
    [cart, loading, error, itemCount, refreshCart, addToCart, removeItem, updateQuantity],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
