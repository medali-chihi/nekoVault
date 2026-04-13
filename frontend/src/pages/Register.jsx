import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await register(name, email, password)
      navigate('/', { replace: true })
    } catch (err) {
      const d = err.response?.data
      setError(d?.message || d?.detail || d?.title || 'Registration failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="relative mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-20" />
      <h1 className="relative font-display text-3xl font-bold text-white">Join the guild</h1>
      <p className="relative mt-2 text-sm text-zinc-400">
        Already registered?{' '}
        <Link to="/login" className="font-medium text-neon-cyan hover:underline">
          Log in
        </Link>
      </p>
      <form onSubmit={handleSubmit} className="relative mt-8 space-y-4">
        {error && (
          <div className="rounded-lg border border-red-500/40 bg-red-950/50 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-zinc-300">
            Name
          </label>
          <input
            id="name"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-xl border border-violet-500/30 bg-void-800/80 px-4 py-3 text-white focus:border-neon-cyan/50 focus:outline-none focus:ring-2 focus:ring-neon-purple/30"
          />
        </div>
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
            className="mt-1 w-full rounded-xl border border-violet-500/30 bg-void-800/80 px-4 py-3 text-white focus:border-neon-cyan/50 focus:outline-none focus:ring-2 focus:ring-neon-purple/30"
          />
        </div>
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-zinc-300">
            Password (min 6 characters)
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={6}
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
          {busy ? 'Please wait…' : 'Register'}
        </button>
      </form>
    </div>
  )
}
