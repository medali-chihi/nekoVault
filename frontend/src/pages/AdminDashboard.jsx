import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import client from '../api/client'
import { useAuth } from '../context/AuthContext'

function Stat({ icon, label, value, sub, to, gradient }) {
  return (
    <Link to={to} className="group relative overflow-hidden rounded-2xl border border-violet-500/20 bg-void-800/60 p-5 shadow-neon-sm transition hover:border-neon-cyan/40 hover:shadow-neon hover:-translate-y-0.5">
      <div className={`absolute -right-3 -top-3 h-16 w-16 rounded-full blur-2xl opacity-20 ${gradient}`} />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">{label}</p>
          <p className="mt-2 font-display text-4xl font-extrabold text-white">{value}</p>
          {sub && <p className="mt-1 text-xs text-zinc-500">{sub}</p>}
        </div>
        <span className="text-2xl opacity-80">{icon}</span>
      </div>
      <p className="mt-3 text-xs font-semibold text-neon-cyan opacity-0 transition group-hover:opacity-100">Manage →</p>
    </Link>
  )
}

export default function AdminDashboard() {
  const { user, isSuperAdmin } = useAuth()
  const [stats, setStats] = useState({ products: 0, categories: 0, users: 0 })
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const reqs = [client.get('/api/products'), client.get('/api/categories')]
        if (isSuperAdmin) reqs.push(client.get('/api/users'))
        const results = await Promise.all(reqs)
        if (!cancelled) {
          setStats({
            products: results[0].data.length,
            categories: results[1].data.length,
            users: isSuperAdmin ? results[2].data.length : null,
          })
          setRecent([...results[0].data].reverse().slice(0, 6))
        }
      } catch { /* ignore */ }
      finally { if (!cancelled) setLoading(false) }
    })()
    return () => { cancelled = true }
  }, [isSuperAdmin])

  return (
    <div className="relative min-h-full p-6 sm:p-8">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.06]" />

      {/* Header */}
      <div className="relative">
        <p className="text-xs font-bold uppercase tracking-widest text-neon-cyan">Overview</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-white sm:text-4xl">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Logged in as <span className="font-semibold text-white">{user?.name}</span>
          {' · '}
          <span className={`font-bold ${isSuperAdmin ? 'text-yellow-400' : 'text-violet-400'}`}>
            {user?.role}
          </span>
        </p>
      </div>

      {/* Stats */}
      <div className="relative mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          [1,2,3].map(i => <div key={i} className="h-32 animate-pulse rounded-2xl bg-void-800/60" />)
        ) : (
          <>
            <Stat icon="📦" label="Products" value={stats.products} sub="in catalog" to="/admin/products" gradient="bg-violet-500" />
            <Stat icon="🗂️" label="Categories" value={stats.categories} sub="product groups" to="/admin/categories" gradient="bg-fuchsia-500" />
            {isSuperAdmin && (
              <Stat icon="👥" label="Users" value={stats.users} sub="registered accounts" to="/admin/users" gradient="bg-yellow-500" />
            )}
          </>
        )}
      </div>

      {/* Quick actions */}
      <div className="relative mt-8">
        <h2 className="font-display text-base font-semibold text-zinc-300">Quick actions</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link to="/admin/products" className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2 text-sm font-semibold text-white shadow-neon-sm hover:brightness-110 transition">
            + Add product
          </Link>
          <Link to="/admin/categories" className="flex items-center gap-1.5 rounded-xl border border-violet-500/40 px-4 py-2 text-sm font-medium text-zinc-200 hover:bg-violet-500/10 transition">
            + Add category
          </Link>
          {isSuperAdmin && (
            <Link to="/admin/users" className="flex items-center gap-1.5 rounded-xl border border-yellow-500/40 px-4 py-2 text-sm font-medium text-yellow-300 hover:bg-yellow-500/10 transition">
              👥 Manage users
            </Link>
          )}
          <Link to="/" className="flex items-center gap-1.5 rounded-xl border border-violet-500/30 px-4 py-2 text-sm font-medium text-zinc-400 hover:text-white hover:bg-violet-500/10 transition">
            ↗ View store
          </Link>
        </div>
      </div>

      {/* Recent products */}
      {!loading && recent.length > 0 && (
        <div className="relative mt-8">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-zinc-300">Recent products</h2>
            <Link to="/admin/products" className="text-xs text-neon-cyan hover:underline">View all →</Link>
          </div>
          <div className="mt-3 overflow-hidden rounded-2xl border border-violet-500/20 bg-void-800/40">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-violet-500/15 text-left">
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">Product</th>
                  <th className="hidden px-4 py-3 text-xs font-semibold uppercase tracking-wider text-zinc-500 sm:table-cell">Category</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-zinc-500 text-right">Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-violet-500/10">
                {recent.map(p => (
                  <tr key={p.id} className="hover:bg-violet-500/5 transition">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {p.imageUrl && (
                          <img src={p.imageUrl} alt="" className="h-8 w-8 rounded-lg object-cover border border-violet-500/20 shrink-0" onError={e => e.target.style.display='none'} />
                        )}
                        <span className="font-medium text-white line-clamp-1">{p.name}</span>
                      </div>
                    </td>
                    <td className="hidden px-4 py-3 sm:table-cell">
                      <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-2.5 py-0.5 text-xs font-medium text-violet-300">{p.category?.name}</span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold text-neon-cyan">€{Number(p.price).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
