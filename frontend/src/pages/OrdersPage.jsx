import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import client from '../api/client'
import { useAuth } from '../context/AuthContext'

function formatPrice(n) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'EUR' }).format(Number(n))
}

function formatDate(str) {
  if (!str) return ''
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(str))
}

const STATUS_COLORS = {
  PENDING: 'text-yellow-400 border-yellow-500/40 bg-yellow-950/40',
  CONFIRMED: 'text-neon-cyan border-neon-cyan/40 bg-cyan-950/40',
  SHIPPED: 'text-blue-400 border-blue-500/40 bg-blue-950/40',
  DELIVERED: 'text-green-400 border-green-500/40 bg-green-950/40',
  CANCELLED: 'text-red-400 border-red-500/40 bg-red-950/40',
}

export default function OrdersPage() {
  const { isAuthenticated, user } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated || !user?.userId) return
    let cancelled = false
    ;(async () => {
      try {
        const { data } = await client.get(`/api/orders/user/${user.userId}`)
        if (!cancelled) setOrders(data)
      } catch {
        if (!cancelled) setOrders([])
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => { cancelled = true }
  }, [isAuthenticated, user?.userId])

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: '/orders' }} />
  }

  return (
    <div className="relative mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-20" />
      <h1 className="relative font-display text-3xl font-bold text-white">Order history</h1>
      <p className="relative mt-2 text-zinc-400">All your past purchases in one place.</p>

      {loading && <p className="relative mt-8 animate-pulse text-zinc-500">Loading orders…</p>}

      {!loading && orders.length === 0 && (
        <div className="relative mt-8 rounded-2xl border border-dashed border-violet-500/30 bg-void-800/50 p-10 text-center">
          <p className="text-zinc-400">No orders yet.</p>
          <Link to="/" className="mt-4 inline-block text-neon-cyan hover:underline">
            Start shopping
          </Link>
        </div>
      )}

      {!loading && orders.length > 0 && (
        <ul className="relative mt-8 space-y-4">
          {orders.map((order) => {
            const statusClass = STATUS_COLORS[order.status] || 'text-zinc-400 border-zinc-500/40'
            return (
              <li
                key={order.id}
                className="rounded-2xl border border-violet-500/25 bg-void-800/50 p-5 shadow-neon-sm transition hover:border-neon-cyan/30"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-display font-bold text-white">Order #{order.id}</p>
                    <p className="mt-1 text-sm text-zinc-500">{formatDate(order.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wider ${statusClass}`}>
                      {order.status}
                    </span>
                    <span className="font-bold text-gradient-neon">{formatPrice(order.total)}</span>
                  </div>
                </div>
                <ul className="mt-4 space-y-1">
                  {(order.items || []).map((item) => (
                    <li key={item.id} className="flex items-center justify-between text-sm">
                      <span className="text-zinc-300">
                        {item.productName}{' '}
                        <span className="text-zinc-500">× {item.quantity}</span>
                      </span>
                      <span className="text-zinc-400">{formatPrice(item.lineTotal)}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  to={`/orders/${order.id}`}
                  className="mt-4 inline-block text-sm font-medium text-neon-cyan hover:underline"
                >
                  View details →
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
