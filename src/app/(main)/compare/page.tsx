import { db } from '@/lib/db'
import Link from 'next/link'

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price)
}

interface Props {
  searchParams: Promise<{ products?: string }>
}

export default async function ComparePage({ searchParams }: Props) {
  const params = await searchParams
  const productIds = params.products ? params.products.split(',') : []

  const products = productIds.length > 0 ? await db.product.findMany({
    where: { id: { in: productIds } },
    include: {
      brand: true,
      category: true,
      prices: { include: { seller: true }, orderBy: { finalPrice: 'asc' } },
      specs: true,
    },
  }) : []

  // Extract unique spec keys across all products to build the table rows
  const allSpecKeys = Array.from(new Set(products.flatMap(p => p.specs.map(s => s.specKey))))

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <h1 className="section-title">Product Comparison</h1>
          <p className="section-subtitle">Side-by-side comparison to help you choose the best</p>
        </div>
      </div>

      {products.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', background: 'white', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚖️</div>
          <h2 style={{ fontWeight: 700 }}>No products selected for comparison</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Select up to 4 products from search results or product pages to compare.</p>
          <Link href="/search" className="btn btn-primary">Find Products</Link>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="compare-table" style={{ background: 'white', borderRadius: 'var(--radius-lg)', minWidth: 800 }}>
            <thead>
              <tr>
                <th style={{ width: 200, background: 'var(--bg-hover)' }}>Features</th>
                {products.map(p => (
                  <th key={p.id} style={{ textAlign: 'center', verticalAlign: 'top', padding: '2rem 1rem' }}>
                    <img
                      src={JSON.parse(p.images || '[]')[0] || `https://placehold.co/150x150?text=${encodeURIComponent(p.name)}`}
                      alt={p.name}
                      style={{ height: 100, objectFit: 'contain', marginBottom: '1rem' }}
                    />
                    <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>{p.name}</div>
                    <div className="badge badge-primary" style={{ marginBottom: '1rem' }}>{p.brand.name}</div>
                    <div>
                      {p.prices[0] ? (
                        <div style={{ fontSize: '1.25rem', fontWeight: 900 }}>{formatPrice(p.prices[0].finalPrice)}</div>
                      ) : 'Out of Stock'}
                    </div>
                    <Link href={`/product/${p.slug}`} className="btn btn-secondary btn-sm" style={{ marginTop: '1rem' }}>View Details</Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th style={{ background: 'var(--bg-hover)' }}>Category</th>
                {products.map(p => <td key={p.id} style={{ textAlign: 'center' }}>{p.category.name}</td>)}
              </tr>
              <tr>
                <th style={{ background: 'var(--bg-hover)' }}>Rating</th>
                {products.map(p => (
                  <td key={p.id} style={{ textAlign: 'center' }}>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 2, color: '#F59E0B' }}>
                      {[1,2,3,4,5].map(s => <span key={s}>{s <= Math.round(p.avgRating) ? '★' : '☆'}</span>)}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>({p.reviewCount} reviews)</div>
                  </td>
                ))}
              </tr>
              {allSpecKeys.map(key => (
                <tr key={key}>
                  <th style={{ background: 'var(--bg-hover)' }}>{key}</th>
                  {products.map(p => {
                    const spec = p.specs.find(s => s.specKey === key)
                    return <td key={p.id} style={{ textAlign: 'center' }}>{spec ? spec.specValue : '—'}</td>
                  })}
                </tr>
              ))}
              <tr>
                <th style={{ background: 'var(--bg-hover)' }}>Best Price Store</th>
                {products.map(p => (
                  <td key={p.id} style={{ textAlign: 'center' }}>
                    {p.prices[0] ? (
                      <div>
                        <strong>{p.prices[0].seller.name}</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--success)' }}>FREE Delivery</div>
                      </div>
                    ) : '—'}
                  </td>
                ))}
              </tr>
              <tr>
                <th style={{ background: 'var(--bg-hover)' }}>Action</th>
                {products.map(p => (
                  <td key={p.id} style={{ textAlign: 'center' }}>
                    {p.prices[0]?.productUrl && (
                      <a href={p.prices[0].productUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">Buy Now</a>
                    )}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
