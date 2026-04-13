import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import client from '../api/client'
import { useAuth } from './AuthContext'

const FavoritesContext = createContext(null)

export function FavoritesProvider({ children }) {
  const { user, isAuthenticated } = useAuth()
  const [favoriteIds, setFavoriteIds] = useState(() => new Set())
  const [favoriteProducts, setFavoriteProducts] = useState([])
  const [loading, setLoading] = useState(false)

  const refreshFavorites = useCallback(async () => {
    if (!user?.userId) {
      setFavoriteIds(new Set())
      setFavoriteProducts([])
      return
    }
    setLoading(true)
    try {
      const { data } = await client.get(`/api/favorites/${user.userId}`)
      setFavoriteProducts(data)
      setFavoriteIds(new Set(data.map((p) => p.id)))
    } catch {
      setFavoriteIds(new Set())
      setFavoriteProducts([])
    } finally {
      setLoading(false)
    }
  }, [user?.userId])

  useEffect(() => {
    if (isAuthenticated && user?.userId) {
      refreshFavorites()
    } else {
      setFavoriteIds(new Set())
      setFavoriteProducts([])
    }
  }, [isAuthenticated, user?.userId, refreshFavorites])

  const isFavorite = useCallback((productId) => favoriteIds.has(productId), [favoriteIds])

  const toggleFavorite = useCallback(
    async (productId) => {
      if (!user?.userId) {
        const err = new Error('LOGIN_REQUIRED')
        throw err
      }
      if (favoriteIds.has(productId)) {
        await client.delete(`/api/favorites/remove/${productId}`)
      } else {
        await client.post('/api/favorites/add', { userId: user.userId, productId })
      }
      await refreshFavorites()
    },
    [user?.userId, favoriteIds, refreshFavorites],
  )

  const value = useMemo(
    () => ({
      favoriteIds,
      favoriteProducts,
      loading,
      refreshFavorites,
      isFavorite,
      toggleFavorite,
      favoriteCount: favoriteProducts.length,
    }),
    [favoriteIds, favoriteProducts, loading, refreshFavorites, isFavorite, toggleFavorite],
  )

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext)
  if (!ctx) throw new Error('useFavorites must be used within FavoritesProvider')
  return ctx
}
