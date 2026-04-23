import { getSession } from '@/lib/session'
import { db } from '@/lib/db'
import { redirect } from 'next/navigation'
import Link from 'next/link'

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price)
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="stars" style={{ fontSize: '0.8rem' }}>
      {[1, 2, 3, 4, 5].map(s => (
        <span key={s} style={{ color: s <= Math.round(rating) ? '#F59E0B' : '#E2E8F0' }}>★</span>
      ))}
    </div>
  )
}

export default async function WishlistPage() {
  const session = await getSession()
  if (!session) redirect('/login')

  const wishlist = await db.wishlistItem.findMany({
    where: { userId: session.userId },
    include: {
      product: {
        include: {
          brand: true,
          prices: { orderBy: { finalPrice: 'asc' }, take: 1 },
        },
      },
    },
  })

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <h1 className="section-title">My Wishlist</h1>
          <p className="section-subtitle">Items you've saved for later</p>
        </div>
      </div>

      {wishlist.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', background: 'white', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>❤️</div>
          <h2 style={{ fontWeight: 700 }}>Your wishlist is empty</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Save products to track their prices and get notified of deals.</p>
          <Link href="/search" className="btn btn-primary">Discover Products</Link>
        </div>
      ) : (
        <div className="products-grid">
          {wishlist.map(({ product }) => {
            const lowestPrice = product.prices[0]
            const images = JSON.parse(product.images || '[]')
            return (
              <Link href={`/product/${product.slug}`} key={product.id} className="product-card" style={{ textDecoration: 'none', color: 'inherit' }}>
                <img
                  src={images[0] || `https://placehold.co/300x200?text=${encodeURIComponent(product.name)}`}
                  alt={product.name}
                  className="product-card-img"
                />
                <div className="product-card-body">
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{product.brand.name}</div>
                  <div className="product-card-name">{product.name}</div>
                  <StarRating rating={product.avgRating} />
                  <div className="product-card-price" style={{ marginTop: '0.5rem' }}>
                    {lowestPrice ? (
                      <span className="price-current">{formatPrice(lowestPrice.finalPrice)}</span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>View Details</span>
                    )}
                  </div>
                  <button className="btn btn-secondary btn-sm" style={{ width: '100%', marginTop: '1rem' }}>View Offers</button>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
