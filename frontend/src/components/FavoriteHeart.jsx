import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useFavorites } from '../context/FavoritesContext'

export default function FavoriteHeart({ productId, className = '' }) {
  const { isAuthenticated } = useAuth()
  const { isFavorite, toggleFavorite } = useFavorites()
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const active = isFavorite(productId)

  async function handleClick(e) {
    e.preventDefault()
    e.stopPropagation()
    if (!isAuthenticated) {
      navigate('/login', { state: { from: window.location.pathname } })
      return
    }
    setBusy(true)
    try {
      await toggleFavorite(productId)
    } catch (err) {
      if (err.message === 'LOGIN_REQUIRED') navigate('/login')
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      type="button"
      aria-label={active ? 'Remove from wishlist' : 'Add to wishlist'}
      disabled={busy}
      onClick={handleClick}
      className={`group/heart flex h-10 w-10 items-center justify-center rounded-full border border-violet-500/30 bg-void-900/90 text-lg shadow-neon-sm backdrop-blur-sm transition hover:scale-110 hover:border-neon-pink/50 hover:shadow-neon disabled:opacity-50 ${className}`}
    >
      <span
        className={`transition-transform duration-300 group-hover/heart:scale-110 ${active ? 'animate-none' : ''}`}
      >
        {active ? '❤️' : '🤍'}
      </span>
    </button>
  )
}
