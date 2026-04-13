import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

function formatPrice(n) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'EUR' }).format(Number(n))
}

export default function CartPage() {
  const { cart, loading, removeItem, updateQuantity } = useCart()
  const { isAuthenticated } = useAuth()
  const items = cart.items || []

  return (
    <div className="relative mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-20" />
      <h1 className="relative font-display text-3xl font-bold text-white">Your cart</h1>

      {/* Guest banner */}
      {!isAuthenticated && items.length > 0 && (
        <div className="relative mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neon-cyan/30 bg-cyan-950/30 px-4 py-3">
          <p className="text-sm text-zinc-300">
            🛒 You're shopping as a guest — <span className="text-neon-cyan">log in to save your cart</span> and checkout.
          </p>
          <Link
            to="/login"
            className="rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-1.5 text-sm font-semibold text-white shadow-neon-sm hover:brightness-110"
          >
            Log in
          </Link>
        </div>
      )}

      {loading && <p className="relative mt-6 text-zinc-500">Loading cart…</p>}

      {!loading && items.length === 0 && (
        <p className="relative mt-6 rounded-2xl border border-violet-500/25 bg-void-800/60 p-8 text-center text-zinc-400">
          Empty cart — time to hunt for treasures.{' '}
          <Link to="/" className="font-medium text-neon-cyan hover:underline">
            Continue shopping
          </Link>
        </p>
      )}

      {!loading && items.length > 0 && (
        <ul className="relative mt-6 divide-y divide-violet-500/15 rounded-2xl border border-violet-500/25 bg-void-800/50 shadow-neon-sm backdrop-blur-sm">
          {items.map((line) => (
            <li
              key={line.id}
              className="flex flex-col gap-4 p-4 transition hover:bg-violet-500/5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <Link
                  to={`/products/${line.productId}`}
                  className="font-semibold text-white hover:text-neon-cyan"
                >
                  {line.productName}
                </Link>
                <p className="text-sm text-zinc-500">
                  {formatPrice(line.unitPrice)} each · Line {formatPrice(line.lineTotal)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 text-sm text-zinc-400">
                  Qty
                  <input
                    type="number"
                    min={1}
                    value={line.quantity}
                    onChange={(e) => {
                      const q = Math.max(1, Number(e.target.value) || 1)
                      updateQuantity(line.id, q)
                    }}
                    className="w-20 rounded-lg border border-violet-500/40 bg-void-900 px-2 py-1.5 text-white focus:border-neon-cyan/50 focus:outline-none"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => removeItem(line.id)}
                  className="rounded-lg border border-red-500/40 px-3 py-1.5 text-sm font-medium text-red-400 transition hover:bg-red-500/10"
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {!loading && items.length > 0 && (
        <>
          <div className="relative mt-6 flex items-center justify-between rounded-2xl border border-neon-cyan/30 bg-gradient-to-r from-void-900 via-violet-950/80 to-void-900 px-6 py-5 shadow-neon">
            <span className="text-lg font-medium text-zinc-300">Total</span>
            <span className="text-2xl font-bold text-gradient-neon">{formatPrice(cart.total)}</span>
          </div>
          <div className="relative mt-4 flex flex-wrap gap-3">
            <Link
              to="/"
              className="rounded-xl border border-violet-500/40 px-5 py-3 font-medium text-zinc-200 transition hover:bg-violet-500/10"
            >
              Continue shopping
            </Link>
            {isAuthenticated ? (
              <Link
                to="/checkout"
                className="flex-1 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-neon-pink px-5 py-3 text-center font-display font-bold uppercase tracking-wider text-white shadow-neon transition hover:brightness-110"
              >
                Proceed to checkout →
              </Link>
            ) : (
              <Link
                to="/login"
                state={{ from: '/checkout' }}
                className="flex-1 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-neon-pink px-5 py-3 text-center font-display font-bold uppercase tracking-wider text-white shadow-neon transition hover:brightness-110"
              >
                Log in to checkout →
              </Link>
            )}
          </div>
        </>
      )}
    </div>
  )
}
