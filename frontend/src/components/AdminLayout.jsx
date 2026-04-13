import { useState } from 'react'
import { NavLink, Navigate, Outlet, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const ROLE_BADGE = {
  SUPERADMIN: 'bg-gradient-to-r from-yellow-500 to-orange-500 text-black',
  ADMIN: 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white',
  CLIENT: 'bg-zinc-700 text-zinc-200',
}

export default function AdminLayout() {
  const { isAuthenticated, isAdmin, isSuperAdmin, user, logout } = useAuth()
  const [sideOpen, setSideOpen] = useState(false)

  if (!isAuthenticated || !isAdmin) return <Navigate to="/login" replace />

  const links = [
    { to: '/admin', label: 'Dashboard', icon: '▦', end: true },
    { to: '/admin/products', label: 'Products', icon: '📦' },
    { to: '/admin/categories', label: 'Categories', icon: '🗂️' },
    ...(isSuperAdmin ? [{ to: '/admin/users', label: 'Users', icon: '👥' }] : []),
  ]

  const Sidebar = () => (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="border-b border-violet-500/20 px-5 py-5">
        <Link to="/" className="font-display text-lg font-bold">
          <span className="text-gradient-neon">Neko</span>
          <span className="text-white">Vault</span>
        </Link>
        <p className="mt-0.5 text-xs text-zinc-500">Control Panel</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1 p-3 pt-4">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.end}
            onClick={() => setSideOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-violet-600/25 to-fuchsia-600/15 border border-violet-500/30 text-white shadow-neon-sm'
                  : 'text-zinc-400 hover:bg-violet-500/10 hover:text-white'
              }`
            }
          >
            <span className="w-5 text-center text-base">{l.icon}</span>
            {l.label}
          </NavLink>
        ))}
      </nav>

      {/* User card */}
      <div className="border-t border-violet-500/20 p-4">
        <div className="flex items-center gap-3 rounded-xl bg-void-900/60 p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-600 font-bold text-white text-sm">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
            <span className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-xs font-bold ${ROLE_BADGE[user?.role] || ''}`}>
              {user?.role}
            </span>
          </div>
        </div>
        <div className="mt-2 flex gap-2">
          <Link
            to="/"
            className="flex-1 rounded-lg border border-violet-500/30 py-1.5 text-center text-xs font-medium text-zinc-400 hover:text-white hover:bg-violet-500/10 transition"
          >
            ↗ Store
          </Link>
          <button
            onClick={logout}
            className="flex-1 rounded-lg border border-red-500/30 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/10 transition"
          >
            Log out
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-[calc(100vh-64px)]">
      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-violet-500/20 bg-void-900/90 backdrop-blur-xl md:block">
        <Sidebar />
      </aside>

      {/* Mobile sidebar overlay */}
      {sideOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="w-60 bg-void-900 border-r border-violet-500/20">
            <Sidebar />
          </div>
          <div className="flex-1 bg-void-950/70 backdrop-blur-sm" onClick={() => setSideOpen(false)} />
        </div>
      )}

      {/* Main */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Mobile topbar */}
        <div className="flex items-center gap-3 border-b border-violet-500/20 bg-void-900/80 px-4 py-3 md:hidden">
          <button
            onClick={() => setSideOpen(true)}
            className="rounded-lg border border-violet-500/30 p-2 text-zinc-400 hover:text-white"
          >
            ☰
          </button>
          <span className="font-display text-sm font-bold text-white">Admin Panel</span>
          <span className={`ml-auto rounded-full px-2 py-0.5 text-xs font-bold ${ROLE_BADGE[user?.role] || ''}`}>
            {user?.role}
          </span>
        </div>
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
