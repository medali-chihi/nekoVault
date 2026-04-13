import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import client from '../api/client'

export default function CategoriesIndex() {
  const [categories, setCategories] = useState(null)

  useEffect(() => {
    client
      .get('/api/categories')
      .then((r) => setCategories(r.data))
      .catch(() => setCategories([]))
  }, [])

  if (categories === null) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-zinc-500 sm:px-6">
        Loading categories…
      </div>
    )
  }

  if (categories.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <p className="text-zinc-400">No categories available.</p>
      </div>
    )
  }

  return <Navigate to={`/categories/${categories[0].id}`} replace />
}
