import { useEffect, useRef, useState } from 'react'
import client from '../api/client'

const emptyForm = { name: '', description: '', price: '', imageUrl: '', categoryId: '' }

export default function AdminProducts() {
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [toast, setToast] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState('')
  const formRef = useRef(null)

  useEffect(() => { load() }, [])
  useEffect(() => {
    if (categories.length && !form.categoryId)
      setForm(f => ({ ...f, categoryId: String(categories[0].id) }))
  }, [categories])

  async function load() {
    try {
      const [c, p] = await Promise.all([client.get('/api/categories'), client.get('/api/products')])
      setCategories(c.data)
      setProducts(p.data)
    } catch { showToast('Failed to load', 'error') }
    finally { setLoading(false) }
  }

  function showToast(msg, type = 'success') {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  function field(key) { return e => setForm(f => ({ ...f, [key]: e.target.value })) }

  async function handleSubmit(e) {
    e.preventDefault()
    const payload = { name: form.name.trim(), description: form.description.trim(), price: Number(form.price), imageUrl: form.imageUrl.trim(), categoryId: Number(form.categoryId) }
    try {
      if (editingId) {
        const { data } = await client.put(`/api/products/${editingId}`, payload)
        setProducts(prev => prev.map(p => p.id === editingId ? data : p))
        showToast('Product updated ✓')
      } else {
        const { data } = await client.post('/api/products', payload)
        setProducts(prev => [...prev, data])
        showToast('Product created ✓')
      }
      cancelEdit()
    } catch (err) { showToast(err.response?.data?.message || 'Save failed', 'error') }
  }

  function startEdit(p) {
    setEditingId(p.id)
    setForm({ name: p.name, description: p.description || '', price: String(p.price), imageUrl: p.imageUrl || '', categoryId: String(p.category?.id || '') })
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function cancelEdit() {
    setEditingId(null)
    setForm({ ...emptyForm, categoryId: String(categories[0]?.id || '') })
  }

  async function confirmDelete() {
    try {
      await client.delete(`/api/products/${deleteId}`)
      setProducts(prev => prev.filter(p => p.id !== deleteId))
      showToast('Product deleted')
    } catch { showToast('Delete failed', 'error') }
    finally { setDeleteId(null) }
  }

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) &&
    (filterCat ? String(p.category?.id) === filterCat : true)
  )

  const inputCls = "mt-1.5 w-full rounded-xl border border-violet-500/30 bg-void-900 px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-neon-cyan/50 focus:outline-none focus:ring-2 focus:ring-neon-purple/20"
  const labelCls = "block text-xs font-semibold uppercase tracking-wider text-zinc-500"

  return (
    <div className="relative min-h-full p-6 sm:p-8">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.06]" />

      {/* Toast */}
      {toast && (
        <div className={`fixed right-6 top-6 z-50 rounded-xl border px-5 py-3 text-sm font-semibold shadow-neon backdrop-blur-sm animate-fade-up ${toast.type === 'error' ? 'border-red-500/50 bg-red-950/90 text-red-200' : 'border-green-500/50 bg-green-950/90 text-green-200'}`}>
          {toast.msg}
        </div>
      )}

      {/* Delete modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-void-950/80 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-red-500/30 bg-void-800 p-6 shadow-neon animate-fade-up">
            <h3 className="font-display text-lg font-bold text-white">Delete product?</h3>
            <p className="mt-2 text-sm text-zinc-400">This cannot be undone.</p>
            <div className="mt-6 flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 rounded-xl border border-violet-500/40 py-2.5 text-sm font-medium text-zinc-300 hover:bg-violet-500/10">Cancel</button>
              <button onClick={confirmDelete} className="flex-1 rounded-xl bg-red-600 py-2.5 text-sm font-bold text-white hover:bg-red-500">Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="relative">
        <p className="text-xs font-bold uppercase tracking-widest text-neon-cyan">Catalog</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-white">Products</h1>
        <p className="mt-1 text-sm text-zinc-400">{products.length} items total</p>
      </div>

      {/* Form card */}
      <div ref={formRef} className="relative mt-8 rounded-2xl border border-violet-500/25 bg-void-800/60 shadow-neon-sm backdrop-blur-sm">
        <div className="flex items-center justify-between border-b border-violet-500/20 px-6 py-4">
          <h2 className="font-display text-base font-bold text-white">
            {editingId ? '✏️  Editing product' : '＋  New product'}
          </h2>
          {editingId && <button onClick={cancelEdit} className="rounded-lg px-3 py-1 text-xs text-zinc-400 hover:bg-violet-500/10 hover:text-white border border-violet-500/20">✕ Cancel</button>}
        </div>
        <form onSubmit={handleSubmit} className="grid gap-4 p-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelCls}>Name *</label>
            <input required value={form.name} onChange={field('name')} placeholder="e.g. Naruto Vol. 1" className={inputCls} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Description</label>
            <textarea rows={3} value={form.description} onChange={field('description')} placeholder="Short description…" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Price (€) *</label>
            <input type="number" step="0.01" min="0.01" required value={form.price} onChange={field('price')} placeholder="9.99" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Category *</label>
            <select required value={form.categoryId} onChange={field('categoryId')} className={inputCls}>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Image URL</label>
            <div className="mt-1.5 flex gap-3">
              <input value={form.imageUrl} onChange={field('imageUrl')} placeholder="https://…" className="flex-1 rounded-xl border border-violet-500/30 bg-void-900 px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-neon-cyan/50 focus:outline-none" />
              {form.imageUrl && <img src={form.imageUrl} alt="" className="h-10 w-10 rounded-xl object-cover border border-violet-500/30 shrink-0" onError={e => e.target.style.display='none'} />}
            </div>
          </div>
          <div className="sm:col-span-2 flex gap-3 pt-1">
            <button type="submit" className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-2.5 text-sm font-bold text-white shadow-neon-sm hover:brightness-110 transition">
              {editingId ? 'Update product' : 'Create product'}
            </button>
            {editingId && <button type="button" onClick={cancelEdit} className="rounded-xl border border-violet-500/40 px-6 py-2.5 text-sm font-medium text-zinc-300 hover:bg-violet-500/10">Cancel</button>}
          </div>
        </form>
      </div>

      {/* Filters */}
      <div className="relative mt-8 flex flex-wrap items-center gap-3">
        <input type="search" placeholder="Search products…" value={search} onChange={e => setSearch(e.target.value)}
          className="flex-1 min-w-[160px] rounded-xl border border-violet-500/30 bg-void-800/80 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-neon-cyan/50 focus:outline-none" />
        <select value={filterCat} onChange={e => setFilterCat(e.target.value)}
          className="rounded-xl border border-violet-500/30 bg-void-800/80 px-4 py-2.5 text-sm text-white focus:border-neon-cyan/50 focus:outline-none">
          <option value="">All categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <span className="text-xs text-zinc-500">{filtered.length} result{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Table */}
      {loading ? (
        <div className="relative mt-4 space-y-2">{[1,2,3,4,5].map(i => <div key={i} className="h-14 animate-pulse rounded-xl bg-void-800/60" />)}</div>
      ) : (
        <div className="relative mt-4 overflow-hidden rounded-2xl border border-violet-500/20 bg-void-800/40">
          {filtered.length === 0 ? (
            <p className="p-10 text-center text-zinc-500">No products match.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-violet-500/15">
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500">Product</th>
                  <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500 sm:table-cell">Category</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-zinc-500">Price</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-zinc-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-violet-500/10">
                {filtered.map(p => (
                  <tr key={p.id} className={`transition hover:bg-violet-500/5 ${editingId === p.id ? 'bg-violet-500/10 border-l-2 border-neon-cyan' : ''}`}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {p.imageUrl
                          ? <img src={p.imageUrl} alt="" className="h-10 w-10 shrink-0 rounded-xl object-cover border border-violet-500/20" onError={e => e.target.style.display='none'} />
                          : <div className="h-10 w-10 shrink-0 rounded-xl bg-void-900 border border-violet-500/20 flex items-center justify-center text-zinc-600 text-xs">?</div>
                        }
                        <span className="font-medium text-white line-clamp-1">{p.name}</span>
                      </div>
                    </td>
                    <td className="hidden px-4 py-3 sm:table-cell">
                      <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-2.5 py-0.5 text-xs font-medium text-violet-300">{p.category?.name}</span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-neon-cyan">€{Number(p.price).toFixed(2)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => startEdit(p)} className="rounded-lg border border-violet-500/40 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-violet-500/20 hover:border-violet-400 transition">Edit</button>
                        <button onClick={() => setDeleteId(p.id)} className="rounded-lg border border-red-500/30 px-3 py-1.5 text-xs font-semibold text-red-400 hover:bg-red-500/10 transition">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  )
}
