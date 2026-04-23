import { db } from '@/lib/db'
import Link from 'next/link'

export default async function AdminProductsPage() {
  const products = await db.product.findMany({
    include: { brand: true, category: true, prices: { orderBy: { finalPrice: 'asc' }, take: 1 } },
    orderBy: { createdAt: 'desc' },
  })

  function formatPrice(price: number) {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price)
  }

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>📦 Products</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{products.length} products total</p>
        </div>
        <button className="btn btn-primary">+ Add Product</button>
      </div>
      <div className="card">
        <div style={{ overflowX: 'auto' }}>
          <table className="compare-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Brand</th>
                <th>Sellers</th>
                <th>Best Price</th>
                <th>Rating</th>
                <th>Featured</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id}>
                  <td>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem', maxWidth: 250 }}>{p.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>/{p.slug}</div>
                  </td>
                  <td><span className="badge badge-info">{p.category.name}</span></td>
                  <td style={{ fontSize: '0.875rem' }}>{p.brand.name}</td>
                  <td>
                    <span className="badge badge-primary">{p.prices.length} sellers</span>
                  </td>
                  <td style={{ fontWeight: 700 }}>{p.prices[0] ? formatPrice(p.prices[0].finalPrice) : '—'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 2 }}>
                      {[1,2,3,4,5].map(s => <span key={s} style={{ color: s <= Math.round(p.avgRating) ? '#F59E0B' : '#E2E8F0', fontSize: '0.75rem' }}>★</span>)}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.25rem' }}>
                      {p.isFeatured && <span className="badge badge-success">Featured</span>}
                      {p.isTrending && <span className="badge badge-warning">Trending</span>}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <Link href={`/product/${p.slug}`} className="btn btn-ghost btn-sm" target="_blank">View</Link>
                      <button className="btn btn-secondary btn-sm">Edit</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
