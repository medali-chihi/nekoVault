import { useEffect, useState } from 'react'
import { Link, NavLink, useParams } from 'react-router-dom'
import client from '../api/client'
import ProductCard from '../components/ProductCard'
import { useCart } from '../context/CartContext'

const CATEGORY_ICONS = {
  'Manga Books':    '📚',
  'Anime Figures':  '🗿',
  'Posters':        '🖼️',
  'Accessories':    '🎀',
  'Collectibles':   '✨',
}

export default function CategoryPage() {
  const { categoryId } = useParams()
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [addingId, setAddingId] = useState(null)
  const [localSearch, setLocalSearch] = useState('')
  const [sideOpen, setSideOpen] = useState(false)
  const { addToCart } = useCart()

  // Load categories once
  useEffect(() => {
    client.get('/api/categories')
      .then(r => setCategories(r.data))
      .catch(() => setCategories([]))
  }, [])

  // Load products when category or search changes
  useEffect(() => {
    let cancelled = false
    setLoading(true)
    const params = { categoryId }
    const t = localSearch.trim()
    if (t) params.search = t
    client.get('/api/products', { params })
      .then(r => { if (!cancelled) setProducts(r.data) })
      .catch(() => { if (!cancelled) setProducts([]) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [categoryId, localSearch])

  // Reset search when category changes
  useEffect(() => { setLocalSearch('') }, [categoryId])

  const active = categories.find(c => String(c.id) === String(categoryId))

  async function handleAdd(productId, meta) {
    setAddingId(productId)
    try {
      await addToCart(productId, 1, meta)
    } finally {
      setAddingId(null)
    }
  }

  const Sidebar = () => (
    <nav className="flex flex-col gap-1">
      <p className="mb-2 px-3 text-xs font-bold uppercase tracking-widest text-zinc-500">Categories</p>
      {categories.map(c => {
        const icon = CATEGORY_ICONS[c.name] || '🏷️'
        const isActive = String(c.id) === String(categoryId)
        return (
          <NavLink
            key={c.id}
            to={`/categories/${c.id}`}
            onClick={() => setSideOpen(false)}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
              isActive
                ? 'bg-gradient-to-r from-violet-600/30 to-fuchsia-600/20 border border-violet-500/40 text-white shadow-neon-sm'
                : 'text-zinc-400 hover:bg-violet-500/10 hover:text-white'
            }`}
          >
            <span className="text-base w-5 text-center">{icon}</span>
            <span className="flex-1">{c.name}</span>
            {isActive && (
              <span className="rounded-full bg-neon-cyan/20 px-2 py-0.5 text-xs font-bold text-neon-cyan">
                {products.length}
              </span>
            )}
          </NavLink>
        )
      })}
      <div className="mt-4 border-t border-violet-500/20 pt-4">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-500 hover:bg-violet-500/10 hover:text-white transition"
        >
          <span className="w-5 text-center">←</span>
          All products
        </Link>
      </div>
    </nav>
  )

  return (
    <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-20" />

      {/* Mobile sidebar overlay */}
      {sideOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 border-r border-violet-500/20 bg-void-900 p-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-display text-sm font-bold text-white">Categories</span>
              <button onClick={() => setSideOpen(false)} className="text-zinc-400 hover:text-white">✕</button>
            </div>
            <Sidebar />
          </div>
          <div className="flex-1 bg-void-950/70 backdrop-blur-sm" onClick={() => setSideOpen(false)} />
        </div>
      )}

      <div className="relative flex gap-8">
        {/* Desktop sidebar */}
        <aside className="hidden w-52 shrink-0 lg:block">
          <div className="sticky top-24 rounded-2xl border border-violet-500/20 bg-void-800/50 p-4 backdrop-blur-sm">
            <Sidebar />
          </div>
        </aside>

        {/* Main content */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setSideOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-violet-500/30 px-3 py-2 text-sm font-medium text-zinc-300 hover:bg-violet-500/10 lg:hidden"
            >
              ☰ Categories
            </button>
            <div className="flex-1">
              <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
                {active
                  ? <><span className="mr-2">{CATEGORY_ICONS[active.name] || '🏷️'}</span>{active.name}</>
                  : 'Browse'}
              </h1>
              {active && !loading && (
                <p className="mt-0.5 text-sm text-zinc-500">{products.length} products</p>
              )}
            </div>
          </div>

          {/* Search */}
          <div className="mt-4">
            <input
              type="search"
              placeholder={`Search in ${active?.name || 'this category'}…`}
              value={localSearch}
              onChange={e => setLocalSearch(e.target.value)}
              className="w-full max-w-md rounded-xl border border-violet-500/30 bg-void-800/90 px-4 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-neon-cyan/50 focus:outline-none focus:ring-2 focus:ring-neon-purple/25"
            />
          </div>

          {/* Products grid */}
          {loading ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {[1,2,3,4,5,6].map(i => (
                <div key={i} className="h-72 animate-pulse rounded-2xl bg-void-800/60" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-violet-500/30 bg-void-800/50 p-10 text-center">
              <p className="text-zinc-400">No products in this category yet.</p>
              <Link to="/" className="mt-3 inline-block text-sm text-neon-cyan hover:underline">
                Browse all products
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((p, i) => (
                <div key={p.id} style={{ '--delay': `${i * 40}ms` }}>
                  <ProductCard product={p} onAddToCart={handleAdd} adding={addingId === p.id} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
