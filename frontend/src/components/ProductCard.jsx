import { Link } from 'react-router-dom'
import FavoriteHeart from './FavoriteHeart'

function formatPrice(n) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'EUR' }).format(Number(n))
}

export default function ProductCard({ product, onAddToCart, adding }) {
  return (
    <article
      className="group animate-fade-up flex flex-col overflow-hidden rounded-2xl border border-violet-500/25 bg-void-800/50 shadow-lg transition duration-500 hover:-translate-y-1 hover:border-neon-cyan/40 hover:shadow-neon"
      style={{ animationDelay: 'var(--delay, 0ms)' }}
    >
      <div className="relative block aspect-[4/3] overflow-hidden bg-void-900">
        <Link to={`/products/${product.id}`} className="block h-full w-full">
          <img
            src={
              product.imageUrl ||
              'https://placehold.co/600x400/1e1b4b/a78bfa?text=Anime+Product'
            }
            alt=""
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-void-950/80 via-transparent to-transparent opacity-80" />
        </Link>
        <div className="absolute right-3 top-3 z-10">
          <FavoriteHeart productId={product.id} />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-neon-cyan/90">
          {product.category?.name}
        </p>
        <Link to={`/products/${product.id}`}>
          <h3 className="mt-1 font-display text-lg font-bold tracking-tight text-white transition group-hover:text-neon-cyan">
            {product.name}
          </h3>
        </Link>
        <p className="mt-2 line-clamp-2 flex-1 text-sm text-zinc-400">{product.description}</p>
        <div className="mt-4 flex items-center justify-between gap-2">
          <span className="bg-gradient-to-r from-white to-zinc-300 bg-clip-text text-lg font-bold text-transparent">
            {formatPrice(product.price)}
          </span>
          <button
            type="button"
            disabled={adding}
            onClick={() => onAddToCart(product.id, { name: product.name, price: Number(product.price), imageUrl: product.imageUrl })}
            className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2 text-sm font-bold text-white shadow-neon-sm transition hover:from-violet-500 hover:to-fuchsia-500 disabled:opacity-60"
          >
            {adding ? '…' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  )
}
