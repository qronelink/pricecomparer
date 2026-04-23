import { db } from '@/lib/db'
import Link from 'next/link'
import SearchFilters from '@/components/SearchFilters'
import ProductImage from '@/components/ProductImage'

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price)
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div style={{ display: 'inline-flex', gap: 2, alignItems: 'center' }}>
      {[1,2,3,4,5].map(s => <span key={s} style={{ color: s <= Math.round(rating) ? '#F59E0B' : '#E2E8F0', fontSize: '0.8rem' }}>★</span>)}
      <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginLeft: 4 }}>{rating.toFixed(1)}</span>
    </div>
  )
}

interface Props {
  searchParams: Promise<{ q?: string; category?: string; brand?: string; sort?: string; minPrice?: string; maxPrice?: string }>
}

export default async function SearchPage({ searchParams }: Props) {
  const params = await searchParams
  const { q, category, brand, sort, minPrice, maxPrice } = params

  const where: any = {}
  if (q) where.name = { contains: q }
  if (category) where.category = { name: { contains: category } }
  if (brand) where.brand = { name: { contains: brand } }

  const products = await db.product.findMany({
    where,
    include: {
      brand: true,
      category: true,
      prices: {
        include: { seller: true },
        orderBy: { finalPrice: 'asc' },
        take: 1,
      },
    },
    take: 48,
  })

  let filtered = products
  if (minPrice) filtered = filtered.filter(p => p.prices[0] && p.prices[0].finalPrice >= parseFloat(minPrice))
  if (maxPrice) filtered = filtered.filter(p => p.prices[0] && p.prices[0].finalPrice <= parseFloat(maxPrice))

  if (sort === 'price_asc') filtered.sort((a, b) => (a.prices[0]?.finalPrice ?? Infinity) - (b.prices[0]?.finalPrice ?? Infinity))
  else if (sort === 'price_desc') filtered.sort((a, b) => (b.prices[0]?.finalPrice ?? 0) - (a.prices[0]?.finalPrice ?? 0))
  else if (sort === 'rating') filtered.sort((a, b) => b.avgRating - a.avgRating)
  else if (sort === 'discount') filtered.sort((a, b) => {
    const discA = a.prices[0] ? (a.prices[0].listedPrice - a.prices[0].finalPrice) / a.prices[0].listedPrice : 0
    const discB = b.prices[0] ? (b.prices[0].listedPrice - b.prices[0].finalPrice) / b.prices[0].listedPrice : 0
    return discB - discA
  })

  const [categories, brands] = await Promise.all([
    db.category.findMany({ select: { name: true } }),
    db.brand.findMany({ select: { name: true } }),
  ])

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <div style={{ background: 'white', borderBottom: '1px solid var(--border)', padding: '1.5rem 0' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              {q ? `Results for "${q}"` : category || 'All Products'}
            </h1>
            <span className="badge badge-primary">{filtered.length} products found</span>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', flexWrap: 'wrap' }}>
            {[
              { label: 'Popular', val: '' },
              { label: 'Price: Low to High', val: 'price_asc' },
              { label: 'Price: High to Low', val: 'price_desc' },
              { label: 'Best Rating', val: 'rating' },
              { label: 'Best Discount', val: 'discount' },
            ].map(s => {
              const isActive = (sort || '') === s.val
              return (
                <Link
                  key={s.val}
                  href={`/search?${new URLSearchParams({ ...(q ? { q } : {}), ...(category ? { category } : {}), ...(brand ? { brand } : {}), sort: s.val }).toString()}`}
                  className={`btn btn-sm ${isActive ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ border: isActive ? 'none' : '1px solid var(--border)' }}
                >
                  {s.label}
                </Link>
              )
            })}
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '2rem 1.5rem', display: 'flex', gap: '2rem', alignItems: 'flex-start' }}>
        {/* Sidebar Filters */}
        <div className="sidebar">
          <SearchFilters categories={categories.map(c => c.name)} brands={brands.map(b => b.name)} currentCategory={category} currentBrand={brand} />
        </div>

        {/* Results Grid */}
        <div style={{ flex: 1 }}>
          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '5rem 2rem', background: 'white', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔍</div>
              <h3 style={{ fontWeight: 700, marginBottom: '0.5rem' }}>No products found</h3>
              <p style={{ color: 'var(--text-secondary)' }}>Try a different search term or remove filters</p>
            </div>
          ) : (
            <div className="products-grid">
              {filtered.map(product => {
                const lowestPrice = product.prices[0]
                const images = JSON.parse(product.images || '[]')
                const discountPct = lowestPrice
                  ? Math.round(((lowestPrice.listedPrice - lowestPrice.discountPrice) / lowestPrice.listedPrice) * 100)
                  : 0
                return (
                  <Link href={`/product/${product.slug}`} key={product.id} className="product-card" style={{ textDecoration: 'none', color: 'inherit' }}>
                    <div style={{ position: 'relative' }}>
                      <ProductImage
                        src={images[0]}
                        alt={product.name}
                        className="product-card-img"
                        fallbackText={product.name}
                      />
                      {discountPct > 0 && (
                        <span className="badge badge-success" style={{ position: 'absolute', top: 8, right: 8 }}>{discountPct}% OFF</span>
                      )}
                    </div>
                    <div className="product-card-body">
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '0.2rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        {product.brand.name} · {product.category.name}
                      </div>
                      <div className="product-card-name">{product.name}</div>
                      <StarRating rating={product.avgRating || 4.1} />
                      <div className="product-card-price" style={{ marginTop: '0.5rem' }}>
                        {lowestPrice ? (
                          <>
                            <span className="price-current">{formatPrice(lowestPrice.finalPrice)}</span>
                            {lowestPrice.listedPrice > lowestPrice.finalPrice && (
                              <span className="price-original">{formatPrice(lowestPrice.listedPrice)}</span>
                            )}
                          </>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Check Prices</span>
                        )}
                      </div>
                      {lowestPrice && (
                        <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between' }}>
                          <span>from <strong>{lowestPrice.seller.name}</strong></span>
                          <span>{product.prices.length > 0 ? `${product.prices.length}+ stores` : ''}</span>
                        </div>
                      )}
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
