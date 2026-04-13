import { Link, Navigate } from 'react-router-dom'
import { useState } from 'react'
import ProductCard from '../components/ProductCard'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useFavorites } from '../context/FavoritesContext'

export default function FavoritesPage() {
  const { isAuthenticated } = useAuth()
  const { favoriteProducts, loading } = useFavorites()
  const { addToCart } = useCart()
  const [addingId, setAddingId] = useState(null)

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: '/favorites' }} />
  }

  async function handleAdd(productId, meta) {
    setAddingId(productId)
    try {
      await addToCart(productId, 1, meta)
    } finally {
      setAddingId(null)
    }
  }

  return (
    <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-25" />
      <h1 className="relative font-display text-3xl font-bold text-white sm:text-4xl">♡ Wishlist</h1>
      <p className="relative mt-2 text-zinc-400">Your saved treasures — add them to cart when you are ready.</p>
      {loading && <p className="relative mt-8 animate-pulse text-zinc-500">Loading wishlist…</p>}
      {!loading && favoriteProducts.length === 0 && (
        <p className="relative mt-8 rounded-2xl border border-dashed border-violet-500/30 bg-void-800/50 p-10 text-center text-zinc-400">
          No favorites yet. Tap the heart on any product.{' '}
          <Link to="/" className="text-neon-cyan hover:underline">
            Browse store
          </Link>
        </p>
      )}
      {!loading && favoriteProducts.length > 0 && (
        <div className="relative mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {favoriteProducts.map((p) => (
            <ProductCard key={p.id} product={p} onAddToCart={handleAdd} adding={addingId === p.id} />
          ))}
        </div>
      )}
    </div>
  )
}
