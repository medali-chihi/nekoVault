import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import client from '../api/client'
import FavoriteHeart from '../components/FavoriteHeart'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

function formatPrice(n) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'EUR' }).format(Number(n))
}

export default function ProductDetail() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [qty, setQty] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const { isAuthenticated } = useAuth()
  const { addToCart } = useCart()
  const navigate = useNavigate()

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const { data } = await client.get(`/api/products/${id}`)
        if (!cancelled) setProduct(data)
      } catch {
        if (!cancelled) setProduct(null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [id])

  async function handleAdd() {
    setSubmitting(true)
    try {
      await addToCart(Number(id), qty, {
        name: product.name,
        price: Number(product.price),
        imageUrl: product.imageUrl,
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <p className="animate-pulse text-zinc-500">Loading…</p>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <p className="text-zinc-400">Product not found in this dimension.</p>
        <Link to="/" className="mt-4 inline-block text-neon-cyan hover:underline">
          ← Back to the vault
        </Link>
      </div>
    )
  }

  return (
    <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-30" />
      <Link
        to="/"
        className="relative inline-flex text-sm font-medium text-neon-cyan transition hover:text-white"
      >
        ← All products
      </Link>
      <div className="relative mt-8 grid gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="group relative">
          <div className="absolute -inset-1 rounded-3xl bg-gradient-to-br from-neon-purple/40 via-transparent to-neon-cyan/30 opacity-60 blur-xl transition group-hover:opacity-90" />
          <div className="relative overflow-hidden rounded-3xl border border-violet-500/30 bg-void-800/80 shadow-neon">
            <div className="absolute right-4 top-4 z-10">
              <FavoriteHeart productId={product.id} />
            </div>
            <img
              src={
                product.imageUrl ||
                'https://placehold.co/800x600/1e1b4b/a78bfa?text=Anime+Product'
              }
              alt=""
              className="aspect-square w-full object-cover transition duration-700 group-hover:scale-[1.02]"
            />
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-void-950 to-transparent" />
          </div>
        </div>
        <div className="flex flex-col justify-center">
          <p className="font-jp text-sm font-medium text-neon-pink/90">商品詳細</p>
          <p className="mt-2 text-sm font-bold uppercase tracking-[0.2em] text-neon-cyan">
            {product.category?.name}
          </p>
          <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight text-white sm:text-5xl">
            {product.name}
          </h1>
          <p className="mt-6 text-4xl font-bold text-gradient-neon">{formatPrice(product.price)}</p>
          <p className="mt-8 leading-relaxed text-zinc-400">{product.description}</p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-3 text-sm text-zinc-300">
              <span className="font-medium">Qty</span>
              <input
                type="number"
                min={1}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                className="w-24 rounded-xl border border-violet-500/40 bg-void-900 px-4 py-2.5 text-white focus:border-neon-cyan/50 focus:outline-none focus:ring-2 focus:ring-neon-purple/30"
              />
            </label>
            <button
              type="button"
              disabled={submitting}
              onClick={handleAdd}
              className="rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-neon-pink px-10 py-3.5 font-display text-sm font-bold uppercase tracking-wider text-white shadow-neon transition hover:brightness-110 disabled:opacity-60"
            >
              {submitting ? 'Adding…' : 'Add to Cart'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
