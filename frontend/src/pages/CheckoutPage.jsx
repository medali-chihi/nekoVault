import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import client from '../api/client'

function formatPrice(n) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'EUR' }).format(Number(n))
}

export default function CheckoutPage() {
  const { isAuthenticated, user } = useAuth()
  const { cart, loading, refreshCart } = useCart()
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: '/checkout' }} />
  }

  const items = cart.items || []

  async function handleCheckout() {
    if (items.length === 0) return
    setSubmitting(true)
    setError('')
    try {
      const { data } = await client.post(`/api/orders/checkout/${user.userId}`)
      await refreshCart()
      navigate(`/orders/${data.id}`, { replace: true })
    } catch (err) {
      setError(err.response?.data?.message || 'Checkout failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-20" />
      <Link to="/cart" className="relative text-sm font-medium text-neon-cyan hover:underline">
        ← Back to cart
      </Link>
      <h1 className="relative mt-4 font-display text-3xl font-bold text-white">Checkout</h1>
      <p className="relative mt-2 text-zinc-400">Review your order before confirming.</p>

      {loading && <p className="relative mt-8 animate-pulse text-zinc-500">Loading cart…</p>}

      {!loading && items.length === 0 && (
        <div className="relative mt-8 rounded-2xl border border-dashed border-violet-500/30 bg-void-800/50 p-10 text-center">
          <p className="text-zinc-400">Your cart is empty.</p>
          <Link to="/" className="mt-4 inline-block text-neon-cyan hover:underline">
            Browse products
          </Link>
        </div>
      )}

      {!loading && items.length > 0 && (
        <>
          <ul className="relative mt-8 divide-y divide-violet-500/15 rounded-2xl border border-violet-500/25 bg-void-800/50 shadow-neon-sm backdrop-blur-sm">
            {items.map((line) => (
              <li key={line.id} className="flex items-center justify-between gap-4 p-4">
                <div className="flex-1">
                  <p className="font-semibold text-white">{line.productName}</p>
                  <p className="text-sm text-zinc-500">
                    {formatPrice(line.unitPrice)} × {line.quantity}
                  </p>
                </div>
                <span className="font-bold text-zinc-200">{formatPrice(line.lineTotal)}</span>
              </li>
            ))}
          </ul>

          <div className="relative mt-6 flex items-center justify-between rounded-2xl border border-neon-cyan/30 bg-gradient-to-r from-void-900 via-violet-950/80 to-void-900 px-6 py-5 shadow-neon">
            <span className="text-lg font-medium text-zinc-300">Order total</span>
            <span className="text-2xl font-bold text-gradient-neon">{formatPrice(cart.total)}</span>
          </div>

          {error && (
            <div className="relative mt-4 rounded-lg border border-red-500/40 bg-red-950/50 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          )}

          <div className="relative mt-8 rounded-2xl border border-violet-500/25 bg-void-800/50 p-6">
            <h2 className="font-display text-lg font-semibold text-white">Payment</h2>
            <p className="mt-2 text-sm text-zinc-400">
              This is a demo store — no real payment is processed.
            </p>
            <div className="mt-4 rounded-xl border border-violet-500/20 bg-void-900 p-4">
              <p className="text-sm font-medium text-zinc-300">Demo card</p>
              <p className="mt-1 font-mono text-zinc-400 tracking-widest">4242 4242 4242 4242</p>
              <div className="mt-2 flex gap-6 text-sm text-zinc-500">
                <span>Exp: 12/99</span>
                <span>CVC: 123</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={handleCheckout}
            className="relative mt-8 w-full rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-neon-pink py-4 font-display text-base font-bold uppercase tracking-wider text-white shadow-neon transition hover:brightness-110 disabled:opacity-60"
          >
            {submitting ? 'Placing order…' : `Place order · ${formatPrice(cart.total)}`}
          </button>
        </>
      )}
    </div>
  )
}
