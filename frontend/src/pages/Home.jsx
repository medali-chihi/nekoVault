import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import client from '../api/client'
import ProductCard from '../components/ProductCard'
import { useCart } from '../context/CartContext'

export default function Home() {
  const [searchParams] = useSearchParams()
  const search = searchParams.get('search') || ''
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [addingId, setAddingId] = useState(null)
  const { addToCart } = useCart()

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      try {
        const { data } = await client.get('/api/products', {
          params: search.trim() ? { search: search.trim() } : {},
        })
        if (!cancelled) setProducts(data)
      } catch {
        if (!cancelled) setProducts([])
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => { cancelled = true }
  }, [search])

  async function handleAdd(productId, meta) {
    setAddingId(productId)
    try {
      await addToCart(productId, 1, meta)
    } finally {
      setAddingId(null)
    }
  }

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-40" />
      <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl border border-violet-500/20 bg-void-800/40 p-8 shadow-neon sm:p-12">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-neon-purple/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-neon-cyan/15 blur-3xl" />
          <p className="font-jp text-sm font-medium text-neon-cyan/90">アニメ · マンガ · コレクション</p>
          <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl">
            Your universe of{' '}
            <span className="text-gradient-neon animate-glow-pulse">anime &amp; manga</span>
          </h1>
          <p className="mt-4 max-w-xl text-lg text-zinc-400">
            Manga volumes, figures, posters, accessories, and rare collectibles — curated for fans who live the story.
          </p>
          {search && (
            <p className="mt-6 text-sm text-zinc-500">
              Results for <span className="font-semibold text-neon-cyan">&ldquo;{search}&rdquo;</span>
            </p>
          )}
        </div>

        <h2 className="mt-14 font-display text-2xl font-bold text-white sm:text-3xl">Featured loot</h2>
        <p className="mt-1 text-zinc-500">Hover cards for a neon lift. ♡ saves to your wishlist.</p>

        {loading ? (
          <p className="mt-10 animate-pulse text-zinc-500">Summoning products from the vault…</p>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p, i) => (
              <div key={p.id} style={{ '--delay': `${i * 60}ms` }}>
                <ProductCard product={p} onAddToCart={handleAdd} adding={addingId === p.id} />
              </div>
            ))}
          </div>
        )}
        {!loading && products.length === 0 && (
          <p className="mt-10 rounded-2xl border border-dashed border-violet-500/30 bg-void-800/50 p-10 text-center text-zinc-400">
            No matches found. Try another search.
          </p>
        )}
      </div>
    </div>
  )
}
