import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/'

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await login(email, password)
      navigate(from, { replace: true })
    } catch (err) {
      const d = err.response?.data
      setError(d?.message || d?.detail || d?.title || 'Login failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="relative mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-20" />
      <h1 className="relative font-display text-3xl font-bold text-white">Log in</h1>
      <p className="relative mt-2 text-sm text-zinc-400">
        New here?{' '}
        <Link to="/register" className="font-medium text-neon-cyan hover:underline">
          Create an account
        </Link>
      </p>
      <form onSubmit={handleSubmit} className="relative mt-8 space-y-4">
        {error && (
          <div className="rounded-lg border border-red-500/40 bg-red-950/50 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-zinc-300">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-xl border border-violet-500/30 bg-void-800/80 px-4 py-3 text-white placeholder:text-zinc-500 focus:border-neon-cyan/50 focus:outline-none focus:ring-2 focus:ring-neon-purple/30"
          />
        </div>
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-zinc-300">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-xl border border-violet-500/30 bg-void-800/80 px-4 py-3 text-white focus:border-neon-cyan/50 focus:outline-none focus:ring-2 focus:ring-neon-purple/30"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 py-3 font-semibold text-white shadow-neon-sm transition hover:brightness-110 disabled:opacity-60"
        >
          {busy ? 'Please wait…' : 'Log in'}
        </button>
      </form>
      <p className="relative mt-6 text-center text-xs text-zinc-500">
        Demo admin: <span className="text-neon-cyan">admin@anime-store.com</span> / admin123
      </p>
    </div>
  )
}
