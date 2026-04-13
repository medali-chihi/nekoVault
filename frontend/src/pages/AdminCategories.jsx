import { useEffect, useState } from 'react'
import client from '../api/client'

export default function AdminCategories() {
  const [categories, setCategories] = useState([])
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState(null)
  const [deleteId, setDeleteId] = useState(null)

  useEffect(() => { load() }, [])

  async function load() {
    try {
      const { data } = await client.get('/api/categories')
      setCategories(data)
    } catch { showToast('Failed to load', 'error') }
    finally { setLoading(false) }
  }

  function showToast(msg, type = 'success') {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    try {
      const { data } = await client.post('/api/categories', { name: name.trim() })
      setCategories(prev => [...prev, data])
      setName('')
      showToast(`"${data.name}" created ✓`)
    } catch (err) { showToast(err.response?.data?.message || 'Failed', 'error') }
    finally { setBusy(false) }
  }

  async function confirmDelete() {
    try {
      await client.delete(`/api/categories/${deleteId}`)
      setCategories(prev => prev.filter(c => c.id !== deleteId))
      showToast('Category deleted')
    } catch { showToast('Delete failed — may have products assigned', 'error') }
    finally { setDeleteId(null) }
  }

  return (
    <div className="relative min-h-full p-6 sm:p-8">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.06]" />

      {toast && (
        <div className={`fixed right-6 top-6 z-50 rounded-xl border px-5 py-3 text-sm font-semibold shadow-neon backdrop-blur-sm animate-fade-up ${toast.type === 'error' ? 'border-red-500/50 bg-red-950/90 text-red-200' : 'border-green-500/50 bg-green-950/90 text-green-200'}`}>
          {toast.msg}
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-void-950/80 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-red-500/30 bg-void-800 p-6 shadow-neon animate-fade-up">
            <h3 className="font-display text-lg font-bold text-white">Delete category?</h3>
            <p className="mt-2 text-sm text-zinc-400">Products in this category may be affected.</p>
            <div className="mt-6 flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 rounded-xl border border-violet-500/40 py-2.5 text-sm font-medium text-zinc-300 hover:bg-violet-500/10">Cancel</button>
              <button onClick={confirmDelete} className="flex-1 rounded-xl bg-red-600 py-2.5 text-sm font-bold text-white hover:bg-red-500">Delete</button>
            </div>
          </div>
        </div>
      )}

      <div className="relative">
        <p className="text-xs font-bold uppercase tracking-widest text-neon-cyan">Catalog</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-white">Categories</h1>
        <p className="mt-1 text-sm text-zinc-400">{categories.length} categories</p>
      </div>

      {/* Add form */}
      <div className="relative mt-8 rounded-2xl border border-violet-500/25 bg-void-800/60 shadow-neon-sm">
        <div className="border-b border-violet-500/20 px-6 py-4">
          <h2 className="font-display text-base font-bold text-white">＋  New category</h2>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 p-6 sm:flex-row">
          <input
            required value={name} onChange={e => setName(e.target.value)}
            placeholder="e.g. Light Novels, Artbooks, Cosplay…"
            className="flex-1 rounded-xl border border-violet-500/30 bg-void-900 px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-neon-cyan/50 focus:outline-none focus:ring-2 focus:ring-neon-purple/20"
          />
          <button type="submit" disabled={busy}
            className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 text-sm font-bold text-white shadow-neon-sm hover:brightness-110 disabled:opacity-60 transition">
            {busy ? 'Creating…' : 'Add category'}
          </button>
        </form>
      </div>

      {/* List */}
      <div className="relative mt-8">
        <h2 className="font-display text-base font-semibold text-zinc-300">All categories</h2>
        {loading ? (
          <div className="mt-4 space-y-2">{[1,2,3].map(i => <div key={i} className="h-14 animate-pulse rounded-xl bg-void-800/60" />)}</div>
        ) : categories.length === 0 ? (
          <p className="mt-4 text-zinc-500">No categories yet.</p>
        ) : (
          <div className="mt-4 overflow-hidden rounded-2xl border border-violet-500/20 bg-void-800/40">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-violet-500/15">
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500">ID</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500">Name</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-zinc-500">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-violet-500/10">
                {categories.map(c => (
                  <tr key={c.id} className="hover:bg-violet-500/5 transition">
                    <td className="px-4 py-3 font-mono text-xs text-zinc-500">#{c.id}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500" />
                        <span className="font-semibold text-white">{c.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => setDeleteId(c.id)} className="rounded-lg border border-red-500/30 px-3 py-1.5 text-xs font-semibold text-red-400 hover:bg-red-500/10 transition">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="relative mt-6 rounded-xl border border-yellow-500/20 bg-yellow-950/20 px-4 py-3 text-xs text-yellow-400/80">
        ⚠️ Deleting a category that has products assigned may cause errors. Reassign products first.
      </div>
    </div>
  )
}
