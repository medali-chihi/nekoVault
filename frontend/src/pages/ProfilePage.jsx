import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import client from '../api/client'

export default function ProfilePage() {
  const { isAuthenticated, user, login, logout } = useAuth()
  const [name, setName] = useState(user?.name || '')
  const [profileMsg, setProfileMsg] = useState('')
  const [profileError, setProfileError] = useState('')
  const [profileBusy, setProfileBusy] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [pwMsg, setPwMsg] = useState('')
  const [pwError, setPwError] = useState('')
  const [pwBusy, setPwBusy] = useState(false)

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: '/profile' }} />
  }

  async function handleProfileUpdate(e) {
    e.preventDefault()
    setProfileMsg('')
    setProfileError('')
    setProfileBusy(true)
    try {
      const { data } = await client.put(`/api/users/${user.userId}/profile`, { name: name.trim() })
      // Update stored auth with new name + fresh token
      const stored = JSON.parse(localStorage.getItem('ecommerce_auth') || '{}')
      localStorage.setItem('ecommerce_auth', JSON.stringify({
        token: data.token,
        user: { userId: data.userId, name: data.name, email: data.email, role: data.role },
      }))
      // Re-trigger auth state by re-logging in via context update trick
      window.dispatchEvent(new Event('storage'))
      setProfileMsg('Profile updated successfully.')
    } catch (err) {
      setProfileError(err.response?.data?.message || 'Update failed')
    } finally {
      setProfileBusy(false)
    }
  }

  async function handlePasswordChange(e) {
    e.preventDefault()
    setPwMsg('')
    setPwError('')
    setPwBusy(true)
    try {
      await client.put(`/api/users/${user.userId}/password`, { currentPassword, newPassword })
      setCurrentPassword('')
      setNewPassword('')
      setPwMsg('Password changed successfully.')
    } catch (err) {
      setPwError(err.response?.data?.message || 'Password change failed')
    } finally {
      setPwBusy(false)
    }
  }

  return (
    <div className="relative mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-20" />
      <h1 className="relative font-display text-3xl font-bold text-white">My profile</h1>
      <p className="relative mt-2 text-zinc-400">
        Manage your account details.
      </p>

      {/* Profile info */}
      <form
        onSubmit={handleProfileUpdate}
        className="relative mt-8 space-y-4 rounded-2xl border border-violet-500/25 bg-void-800/50 p-6 shadow-neon-sm"
      >
        <h2 className="font-display text-lg font-semibold text-white">Account info</h2>
        {profileMsg && (
          <p className="rounded-lg border border-green-500/40 bg-green-950/40 px-4 py-2 text-sm text-green-300">
            {profileMsg}
          </p>
        )}
        {profileError && (
          <p className="rounded-lg border border-red-500/40 bg-red-950/50 px-4 py-2 text-sm text-red-200">
            {profileError}
          </p>
        )}
        <div>
          <label className="block text-sm font-medium text-zinc-300">Display name</label>
          <input
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-xl border border-violet-500/30 bg-void-900 px-4 py-3 text-white focus:border-neon-cyan/50 focus:outline-none focus:ring-2 focus:ring-neon-purple/30"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-300">Email</label>
          <input
            disabled
            value={user?.email || ''}
            className="mt-1 w-full rounded-xl border border-violet-500/20 bg-void-900/50 px-4 py-3 text-zinc-500 cursor-not-allowed"
          />
          <p className="mt-1 text-xs text-zinc-600">Email cannot be changed.</p>
        </div>
        <button
          type="submit"
          disabled={profileBusy}
          className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 font-semibold text-white shadow-neon-sm transition hover:brightness-110 disabled:opacity-60"
        >
          {profileBusy ? 'Saving…' : 'Save changes'}
        </button>
      </form>

      {/* Change password */}
      <form
        onSubmit={handlePasswordChange}
        className="relative mt-6 space-y-4 rounded-2xl border border-violet-500/25 bg-void-800/50 p-6 shadow-neon-sm"
      >
        <h2 className="font-display text-lg font-semibold text-white">Change password</h2>
        {pwMsg && (
          <p className="rounded-lg border border-green-500/40 bg-green-950/40 px-4 py-2 text-sm text-green-300">
            {pwMsg}
          </p>
        )}
        {pwError && (
          <p className="rounded-lg border border-red-500/40 bg-red-950/50 px-4 py-2 text-sm text-red-200">
            {pwError}
          </p>
        )}
        <div>
          <label className="block text-sm font-medium text-zinc-300">Current password</label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="mt-1 w-full rounded-xl border border-violet-500/30 bg-void-900 px-4 py-3 text-white focus:border-neon-cyan/50 focus:outline-none focus:ring-2 focus:ring-neon-purple/30"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-300">New password (min 6 chars)</label>
          <input
            type="password"
            required
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="mt-1 w-full rounded-xl border border-violet-500/30 bg-void-900 px-4 py-3 text-white focus:border-neon-cyan/50 focus:outline-none focus:ring-2 focus:ring-neon-purple/30"
          />
        </div>
        <button
          type="submit"
          disabled={pwBusy}
          className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 font-semibold text-white shadow-neon-sm transition hover:brightness-110 disabled:opacity-60"
        >
          {pwBusy ? 'Updating…' : 'Change password'}
        </button>
      </form>

      {/* Quick links */}
      <div className="relative mt-6 flex flex-wrap gap-3">
        <Link
          to="/orders"
          className="rounded-xl border border-violet-500/40 px-5 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-violet-500/10"
        >
          Order history
        </Link>
        <Link
          to="/favorites"
          className="rounded-xl border border-violet-500/40 px-5 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-violet-500/10"
        >
          Wishlist
        </Link>
        <button
          type="button"
          onClick={logout}
          className="rounded-xl border border-red-500/30 px-5 py-2.5 text-sm font-medium text-red-400 transition hover:bg-red-500/10"
        >
          Log out
        </button>
      </div>
    </div>
  )
}
