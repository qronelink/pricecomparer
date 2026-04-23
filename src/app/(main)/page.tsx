import { db } from '@/lib/db'
import Link from 'next/link'
import HeroSearch from '@/components/HeroSearch'
import ProductImage from '@/components/ProductImage'

const CATEGORIES = [
  { name: 'Mobiles', icon: '📱', color: '#EEF2FF' },
  { name: 'Laptops', icon: '💻', color: '#ECFDF5' },
  { name: 'TVs', icon: '📺', color: '#FFF7ED' },
  { name: 'Home Appliances', icon: '🏠', color: '#FDF4FF' },
  { name: 'Fashion', icon: '👗', color: '#FFF1F2' },
  { name: 'Grocery', icon: '🛒', color: '#F0FDF4' },
  { name: 'Beauty', icon: '💄', color: '#FDF2F8' },
  { name: 'Furniture', icon: '🛋️', color: '#FFFBEB' },
  { name: 'Kitchen', icon: '🍳', color: '#F0F9FF' },
  { name: 'Accessories', icon: '⌚', color: '#F5F3FF' },
]

const STORES = [
  { name: 'Amazon', color: '#FF9900', bg: '#FFF3E0' },
  { name: 'Flipkart', color: '#2874F0', bg: '#E3F2FD' },
  { name: 'Croma', color: '#52AE30', bg: '#E8F5E9' },
  { name: 'Reliance Digital', color: '#CC0000', bg: '#FFEBEE' },
  { name: 'Vijay Sales', color: '#FF6B00', bg: '#FFF3E0' },
]

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="stars" style={{ fontSize: '0.8rem' }}>
      {[1, 2, 3, 4, 5].map(s => (
        <span key={s} style={{ color: s <= Math.round(rating) ? '#F59E0B' : '#E2E8F0' }}>★</span>
      ))}
      <span style={{ color: 'var(--text-muted)', marginLeft: 4, fontSize: '0.75rem' }}>{rating.toFixed(1)}</span>
    </div>
  )
}

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price)
}

export default async function HomePage() {
  const [trendingProducts, featuredProducts, totalProducts, totalSellers] = await Promise.all([
    db.product.findMany({
      where: { isTrending: true },
      include: {
        brand: true,
        category: true,
        prices: { include: { seller: true }, orderBy: { finalPrice: 'asc' }, take: 1 },
      },
      take: 8,
    }),
    db.product.findMany({
      where: { isFeatured: true },
      include: {
        brand: true,
        category: true,
        prices: { include: { seller: true }, orderBy: { finalPrice: 'asc' }, take: 1 },
      },
      take: 4,
    }),
    db.product.count(),
    db.seller.count(),
  ])

  return (
    <div>
      {/* HERO */}
      <section className="hero">
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ textAlign: 'center', maxWidth: 700, margin: '0 auto' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '999px', padding: '0.375rem 1rem', marginBottom: '1.5rem' }}>
              <span style={{ color: '#F59E0B', fontSize: '0.8rem' }}>⚡</span>
              <span style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.875rem', fontWeight: 500 }}>Compare prices across {totalSellers}+ stores</span>
            </div>
            <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 900, color: 'white', lineHeight: 1.15, marginBottom: '1.25rem', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              Find the <span style={{ background: 'linear-gradient(135deg, #818CF8, #06B6D4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Best Price</span><br />Before You Buy
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '1.1rem', marginBottom: '2.5rem', lineHeight: 1.7 }}>
              Instantly compare prices from top stores. Save money on electronics, fashion, groceries and more.
            </p>
            <HeroSearch />
            <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginTop: '2rem', flexWrap: 'wrap' }}>
              {[
                { val: `${totalProducts}+`, label: 'Products' },
                { val: `${totalSellers}+`, label: 'Stores' },
                { val: '100K+', label: 'Users' },
              ].map(s => (
                <div key={s.label} style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'white' }}>{s.val}</div>
                  <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Browse Categories</h2>
              <p className="section-subtitle">Find the best deals in your favorite category</p>
            </div>
          </div>
          <div className="categories-grid">
            {CATEGORIES.map(cat => (
              <Link key={cat.name} href={`/search?category=${encodeURIComponent(cat.name)}`} className="category-card">
                <div className="category-icon" style={{ background: cat.color, fontSize: '1.75rem' }}>{cat.icon}</div>
                <span className="category-name">{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* TRENDING PRODUCTS */}
      {trendingProducts.length > 0 && (
        <section className="section" style={{ background: 'white', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
          <div className="container">
            <div className="section-header">
              <div>
                <h2 className="section-title">🔥 Trending Products</h2>
                <p className="section-subtitle">Most compared products right now</p>
              </div>
              <Link href="/search?sort=trending" className="btn btn-secondary btn-sm">View All</Link>
            </div>
            <div className="products-grid">
              {trendingProducts.map(product => {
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
                      {product.isTrending && (
                        <span className="badge badge-warning" style={{ position: 'absolute', top: 8, left: 8 }}>🔥 Trending</span>
                      )}
                      {discountPct > 0 && (
                        <span className="badge badge-success" style={{ position: 'absolute', top: 8, right: 8 }}>{discountPct}% OFF</span>
                      )}
                    </div>
                    <div className="product-card-body">
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>{product.brand.name}</div>
                      <div className="product-card-name">{product.name}</div>
                      <StarRating rating={product.avgRating || 4.2} />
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
                        <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          from <strong>{lowestPrice.seller.name}</strong>
                        </div>
                      )}
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* BEST DEALS */}
      {featuredProducts.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-header">
              <div>
                <h2 className="section-title">⚡ Best Deals Today</h2>
                <p className="section-subtitle">Handpicked deals with maximum savings</p>
              </div>
              <Link href="/search?sort=discount" className="btn btn-secondary btn-sm">See All Deals</Link>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
              {featuredProducts.map(product => {
                const lowestPrice = product.prices[0]
                const images = JSON.parse(product.images || '[]')
                const savings = lowestPrice ? lowestPrice.listedPrice - lowestPrice.finalPrice : 0
                const discountPct = lowestPrice
                  ? Math.round(((lowestPrice.listedPrice - lowestPrice.discountPrice) / lowestPrice.listedPrice) * 100)
                  : 0
                return (
                  <div key={product.id} className="card" style={{ display: 'flex', gap: '1rem', padding: '1.25rem' }}>
                    <ProductImage
                      src={images[0]}
                      alt={product.name}
                      style={{ width: 100, height: 100, objectFit: 'contain', flexShrink: 0, borderRadius: 8, background: '#F8FAFC', padding: '0.5rem' }}
                      fallbackText={product.name}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>{product.brand.name}</div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.5rem', lineHeight: 1.3 }}>{product.name}</div>
                      <StarRating rating={product.avgRating || 4.3} />
                      {lowestPrice && (
                        <div style={{ marginTop: '0.5rem' }}>
                          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                            <span style={{ fontSize: '1.25rem', fontWeight: 800 }}>{formatPrice(lowestPrice.finalPrice)}</span>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textDecoration: 'line-through' }}>{formatPrice(lowestPrice.listedPrice)}</span>
                          </div>
                          {savings > 0 && (
                            <span style={{ color: 'var(--success)', fontWeight: 700, fontSize: '0.8rem' }}>You save {formatPrice(savings)} ({discountPct}% off)</span>
                          )}
                        </div>
                      )}
                      <Link href={`/product/${product.slug}`} className="btn btn-primary btn-sm" style={{ marginTop: '0.75rem' }}>
                        Compare Prices
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* FEATURED STORES */}
      <section className="section" style={{ background: 'white', borderTop: '1px solid var(--border)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h2 className="section-title">🏪 Trusted Stores</h2>
            <p className="section-subtitle">We compare prices from India's top retailers</p>
          </div>
          <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            {STORES.map(store => (
              <div key={store.name} style={{ background: store.bg, border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.5rem 2.5rem', textAlign: 'center', minWidth: 160 }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 900, color: store.color, marginBottom: '0.25rem' }}>{store.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Official Partner</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHY US */}
      <section className="section">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h2 className="section-title">Why PriceCompare?</h2>
            <p className="section-subtitle">Everything you need to make smart buying decisions</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
            {[
              { icon: '🎯', title: 'Real-time Prices', desc: 'Live prices from top stores updated frequently' },
              { icon: '📊', title: 'Price History', desc: 'Track price trends to buy at the right time' },
              { icon: '🔔', title: 'Price Alerts', desc: 'Get notified when prices drop to your target' },
              { icon: '⭐', title: 'Verified Reviews', desc: 'Genuine user reviews to guide your decision' },
            ].map(f => (
              <div key={f.title} className="card card-body" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>{f.icon}</div>
                <h3 style={{ fontWeight: 700, marginBottom: '0.5rem' }}>{f.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.6 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ background: 'linear-gradient(135deg, #1E1B4B 0%, #1E3A8A 100%)', padding: '5rem 0', textAlign: 'center' }}>
        <div className="container">
          <h2 style={{ fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', fontWeight: 900, color: 'white', marginBottom: '1rem', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            Start Saving Money Today
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.75)', marginBottom: '2rem', fontSize: '1.1rem' }}>
            Join 100K+ smart shoppers who compare before they buy
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/signup" className="btn btn-lg" style={{ background: 'white', color: 'var(--primary)' }}>Get Started Free</Link>
            <Link href="/search" className="btn btn-lg" style={{ background: 'transparent', color: 'white', border: '2px solid rgba(255,255,255,0.4)' }}>Browse Products</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
