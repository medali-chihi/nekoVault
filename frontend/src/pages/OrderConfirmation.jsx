import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import client from '../api/client'

function formatPrice(n) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'EUR' }).format(Number(n))
}

function formatDate(str) {
  if (!str) return ''
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(str))
}

const STATUS_COLORS = {
  PENDING: 'text-yellow-400 border-yellow-500/40 bg-yellow-950/40',
  CONFIRMED: 'text-neon-cyan border-neon-cyan/40 bg-cyan-950/40',
  SHIPPED: 'text-blue-400 border-blue-500/40 bg-blue-950/40',
  DELIVERED: 'text-green-400 border-green-500/40 bg-green-950/40',
  CANCELLED: 'text-red-400 border-red-500/40 bg-red-950/40',
}

export default function OrderConfirmation() {
  const { orderId } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const { data } = await client.get(`/api/orders/${orderId}`)
        if (!cancelled) setOrder(data)
      } catch {
        if (!cancelled) setOrder(null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => { cancelled = true }
  }, [orderId])

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <p className="animate-pulse text-zinc-500">Loading order…</p>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <p className="text-zinc-400">Order not found.</p>
        <Link to="/" className="mt-4 inline-block text-neon-cyan hover:underline">← Home</Link>
      </div>
    )
  }

  const statusClass = STATUS_COLORS[order.status] || 'text-zinc-400 border-zinc-500/40'

  return (
    <div className="relative mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-20" />

      <div className="relative rounded-3xl border border-violet-500/25 bg-void-800/50 p-8 shadow-neon text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-600 text-3xl shadow-neon">
          ✓
        </div>
        <h1 className="mt-4 font-display text-3xl font-bold text-white">Order confirmed!</h1>
        <p className="mt-2 text-zinc-400">
          Thank you for your purchase. Your order #{order.id} has been placed.
        </p>
        <div className="mt-4 flex items-center justify-center gap-3">
          <span className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wider ${statusClass}`}>
            {order.status}
          </span>
          <span className="text-sm text-zinc-500">{formatDate(order.createdAt)}</span>
        </div>
      </div>

      <ul className="relative mt-8 divide-y divide-violet-500/15 rounded-2xl border border-violet-500/25 bg-void-800/50 shadow-neon-sm">
        {(order.items || []).map((item) => (
          <li key={item.id} className="flex items-center gap-4 p-4">
            {item.productImageUrl && (
              <img
                src={item.productImageUrl}
                alt=""
                className="h-14 w-14 rounded-xl object-cover border border-violet-500/20"
              />
            )}
            <div className="flex-1">
              <Link
                to={`/products/${item.productId}`}
                className="font-semibold text-white hover:text-neon-cyan"
              >
                {item.productName}
              </Link>
              <p className="text-sm text-zinc-500">
                {formatPrice(item.unitPrice)} × {item.quantity}
              </p>
            </div>
            <span className="font-bold text-zinc-200">{formatPrice(item.lineTotal)}</span>
          </li>
        ))}
      </ul>

      <div className="relative mt-6 flex items-center justify-between rounded-2xl border border-neon-cyan/30 bg-gradient-to-r from-void-900 via-violet-950/80 to-void-900 px-6 py-5 shadow-neon">
        <span className="text-lg font-medium text-zinc-300">Total paid</span>
        <span className="text-2xl font-bold text-gradient-neon">{formatPrice(order.total)}</span>
      </div>

      <div className="relative mt-8 flex flex-wrap gap-3">
        <Link
          to="/orders"
          className="rounded-xl border border-violet-500/40 px-5 py-2.5 font-medium text-zinc-200 transition hover:bg-violet-500/10"
        >
          View all orders
        </Link>
        <Link
          to="/"
          className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 font-semibold text-white shadow-neon-sm transition hover:brightness-110"
        >
          Continue shopping
        </Link>
      </div>
    </div>
  )
}
