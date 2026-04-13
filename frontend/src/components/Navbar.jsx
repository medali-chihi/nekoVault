import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate, useSearchParams, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useFavorites } from '../context/FavoritesContext'

const linkClass = ({ isActive }) =>
  `px-3 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
    isActive
      ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-neon-sm'
      : 'text-zinc-300 hover:bg-violet-500/10 hover:text-white'
  }`

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth()
  const { itemCount } = useCart()
  const { favoriteCount } = useFavorites()
  const [q, setQ] = useState('')
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const location = useLocation()

  useEffect(() => {
    if (location.pathname === '/') {
      setQ(searchParams.get('search') || '')
    }
  }, [location.pathname, searchParams])

  function onSearch(e) {
    e.preventDefault()
    const term = q.trim()
    if (term) navigate(`/?search=${encodeURIComponent(term)}`)
    else navigate('/')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-violet-500/20 bg-void-900/85 backdrop-blur-xl">
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-neon-cyan/40 to-transparent" />
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          to="/"
          className="font-display text-xl font-bold tracking-wider text-white transition hover:text-neon-cyan"
        >
          <span className="text-gradient-neon">Neko</span>
          <span className="text-zinc-100">Vault</span>
        </Link>
        <form
          onSubmit={onSearch}
          className="order-last flex w-full flex-1 basis-full sm:order-none sm:mx-4 sm:max-w-md sm:basis-auto"
        >
          <input
            type="search"
            placeholder="Search manga, figures, posters…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="w-full rounded-l-xl border border-violet-500/30 bg-void-800/80 px-4 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-neon-cyan/50 focus:outline-none focus:ring-2 focus:ring-neon-purple/30"
          />
          <button
            type="submit"
            className="rounded-r-xl border border-l-0 border-violet-500/30 bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:from-violet-500 hover:to-fuchsia-500"
          >
            Search
          </button>
        </form>
        <nav className="flex flex-wrap items-center gap-1">
          <NavLink to="/" className={linkClass} end>
            Home
          </NavLink>
          <NavLink to="/categories" className={linkClass}>
            Categories
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/favorites" className={linkClass}>
              <span className="inline-flex items-center gap-1">
                ♡ Wishlist
                {favoriteCount > 0 && (
                  <span className="rounded-full bg-neon-pink/90 px-1.5 text-xs text-white">{favoriteCount}</span>
                )}
              </span>
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={linkClass}>
              Admin
            </NavLink>
          )}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            to="/cart"
            className="relative inline-flex items-center gap-2 rounded-xl border border-violet-500/40 bg-void-800 px-4 py-2 text-sm font-semibold text-white shadow-neon-sm transition hover:border-neon-cyan/50 hover:shadow-neon"
          >
            Cart
            {itemCount > 0 && (
              <span className="flex h-6 min-w-[1.5rem] items-center justify-center rounded-full bg-gradient-to-r from-neon-cyan to-neon-purple px-1.5 text-xs font-bold text-void-950">
                {itemCount}
              </span>
            )}
          </Link>
          {isAuthenticated ? (
            <div className="flex items-center gap-2 pl-2">
              <Link
                to="/profile"
                className="hidden max-w-[120px] truncate text-sm text-zinc-400 transition hover:text-neon-cyan sm:inline"
              >
                {user?.name}
              </Link>
              <Link
                to="/orders"
                className="rounded-lg border border-violet-500/30 px-3 py-2 text-sm font-medium text-zinc-300 transition hover:bg-violet-500/10 hover:text-white"
              >
                Orders
              </Link>
              <button
                type="button"
                onClick={logout}
                className="rounded-lg border border-violet-500/30 px-3 py-2 text-sm font-medium text-zinc-300 transition hover:bg-violet-500/10 hover:text-white"
              >
                Log out
              </button>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-3 py-2 text-sm font-medium text-neon-cyan transition hover:text-white"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-600 px-3 py-2 text-sm font-semibold text-white shadow-neon-sm transition hover:from-violet-500 hover:to-fuchsia-500"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
