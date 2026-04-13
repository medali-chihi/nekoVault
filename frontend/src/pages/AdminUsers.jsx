import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import client from '../api/client'
import { useAuth } from '../context/AuthContext'

const ROLES = ['CLIENT', 'ADMIN', 'SUPERADMIN']

const ROLE_STYLE = {
  SUPERADMIN: 'border-yellow-500/50 bg-yellow-500/10 text-yellow-300',
  ADMIN:      'border-violet-500/50 bg-violet-500/10 text-violet-300',
  CLIENT:     'border-zinc-600/50 bg-zinc-700/20 text-zinc-400',
}

export default function AdminUsers() {
  const { isSuperAdmin, user: me } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState(null)
  const [changing, setChanging] = useState(null) // userId being changed
  const [search, setSearch] = useState('')
  const [filterRole, setFilterRole] = useState('')

  if (!isSuperAdmin) return <Navigate to="/admin" replace />

  useEffect(() => { load() }, [])

  async function load() {
    try {
      const { data } = await client.get('/api/users')
      setUsers(data)
    } catch { showToast('Failed to load users', 'error') }
    finally { setLoading(false) }
  }

  function showToast(msg, type = 'success') {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3500)
  }

  async function handleRoleChange(userId, newRole) {
    setChanging(userId)
    try {
      const { data } = await client.put(`/api/users/${userId}/role`, { role: newRole })
      setUsers(prev => prev.map(u => u.id === userId ? data : u))
      showToast(`Role updated to ${newRole} ✓`)
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update role', 'error')
    } finally {
      setChanging(null)
    }
  }

  const filtered = users.filter(u =>
    (u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())) &&
    (filterRole ? u.role === filterRole : true)
  )

  const roleCounts = ROLES.reduce((acc, r) => ({ ...acc, [r]: users.filter(u => u.role === r).length }), {})

  return (
    <div className="relative min-h-full p-6 sm:p-8">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.06]" />

      {/* Toast */}
      {toast && (
        <div className={`fixed right-6 top-6 z-50 rounded-xl border px-5 py-3 text-sm font-semibold shadow-neon backdrop-blur-sm animate-fade-up ${toast.type === 'error' ? 'border-red-500/50 bg-red-950/90 text-red-200' : 'border-green-500/50 bg-green-950/90 text-green-200'}`}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="relative">
        <p className="text-xs font-bold uppercase tracking-widest text-yellow-400">Superadmin</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-white">User Management</h1>
        <p className="mt-1 text-sm text-zinc-400">{users.length} registered accounts</p>
      </div>

      {/* Role summary cards */}
      <div className="relative mt-6 grid grid-cols-3 gap-3">
        {ROLES.map(r => (
          <button
            key={r}
            onClick={() => setFilterRole(filterRole === r ? '' : r)}
            className={`rounded-xl border p-3 text-center transition hover:-translate-y-0.5 ${filterRole === r ? ROLE_STYLE[r] + ' shadow-neon-sm' : 'border-violet-500/20 bg-void-800/40 text-zinc-400 hover:border-violet-500/40'}`}
          >
            <p className="font-display text-2xl font-bold text-white">{roleCounts[r]}</p>
            <p className="mt-0.5 text-xs font-semibold uppercase tracking-wider">{r}</p>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="relative mt-6 flex flex-wrap gap-3">
        <input
          type="search" placeholder="Search by name or email…"
          value={search} onChange={e => setSearch(e.target.value)}
          className="flex-1 min-w-[180px] rounded-xl border border-violet-500/30 bg-void-800/80 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-neon-cyan/50 focus:outline-none"
        />
        <select value={filterRole} onChange={e => setFilterRole(e.target.value)}
          className="rounded-xl border border-violet-500/30 bg-void-800/80 px-4 py-2.5 text-sm text-white focus:border-neon-cyan/50 focus:outline-none">
          <option value="">All roles</option>
          {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
        </select>
        <span className="flex items-center text-xs text-zinc-500">{filtered.length} result{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Table */}
      {loading ? (
        <div className="relative mt-4 space-y-2">{[1,2,3,4,5].map(i => <div key={i} className="h-16 animate-pulse rounded-xl bg-void-800/60" />)}</div>
      ) : (
        <div className="relative mt-4 overflow-hidden rounded-2xl border border-violet-500/20 bg-void-800/40">
          {filtered.length === 0 ? (
            <p className="p-10 text-center text-zinc-500">No users match.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-violet-500/15">
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500">User</th>
                  <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500 md:table-cell">Email</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500">Current role</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-zinc-500">Change role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-violet-500/10">
                {filtered.map(u => (
                  <tr key={u.id} className={`transition hover:bg-violet-500/5 ${u.id === me?.userId ? 'bg-yellow-500/5' : ''}`}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${u.role === 'SUPERADMIN' ? 'bg-gradient-to-br from-yellow-500 to-orange-500 text-black' : 'bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white'}`}>
                          {u.name?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-white">
                            {u.name}
                            {u.id === me?.userId && <span className="ml-2 text-xs text-yellow-400">(you)</span>}
                          </p>
                          <p className="text-xs text-zinc-500 md:hidden">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden px-4 py-3 text-zinc-400 md:table-cell">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full border px-2.5 py-1 text-xs font-bold uppercase tracking-wider ${ROLE_STYLE[u.role]}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {u.id === me?.userId ? (
                        <span className="text-xs text-zinc-600 italic">Cannot change own role</span>
                      ) : (
                        <div className="flex items-center justify-end gap-1.5">
                          {ROLES.filter(r => r !== u.role).map(r => (
                            <button
                              key={r}
                              disabled={changing === u.id}
                              onClick={() => handleRoleChange(u.id, r)}
                              className={`rounded-lg border px-2.5 py-1 text-xs font-bold uppercase tracking-wider transition hover:-translate-y-0.5 disabled:opacity-50 ${ROLE_STYLE[r]}`}
                            >
                              {changing === u.id ? '…' : r}
                            </button>
                          ))}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      <div className="relative mt-6 rounded-xl border border-yellow-500/20 bg-yellow-950/20 px-4 py-3 text-xs text-yellow-400/80">
        ⚠️ You cannot change your own role. Role changes take effect on the user's next login.
      </div>
    </div>
  )
}
