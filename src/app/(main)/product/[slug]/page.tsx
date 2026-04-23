import { db } from '@/lib/db'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import PriceHistoryChart from '@/components/PriceHistoryChart'
import { getSession } from '@/lib/session'
import ProductImage from '@/components/ProductImage'

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price)
}

function StarRating({ rating, count }: { rating: number; count?: number }) {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}>
      <div style={{ display: 'flex', gap: 2 }}>
        {[1,2,3,4,5].map(s => <span key={s} style={{ color: s <= Math.round(rating) ? '#F59E0B' : '#E2E8F0', fontSize: '1rem' }}>★</span>)}
      </div>
      <span style={{ fontWeight: 700 }}>{rating.toFixed(1)}</span>
      {count !== undefined && <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>({count} reviews)</span>}
    </div>
  )
}

interface Props {
  params: Promise<{ slug: string }>
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params
  const session = await getSession()

  const product = await db.product.findUnique({
    where: { slug },
    include: {
      brand: true,
      category: true,
      prices: {
        include: { seller: true },
        orderBy: { finalPrice: 'asc' },
      },
      specs: true,
      reviews: { include: { user: { select: { name: true } } }, orderBy: { createdAt: 'desc' }, take: 10 },
      priceHistory: { orderBy: { date: 'asc' }, take: 30 },
    },
  })

  if (!product) notFound()

  // Update view count
  await db.product.update({ where: { id: product.id }, data: { totalViews: { increment: 1 } } })

  const images = JSON.parse(product.images || '[]')
  const bestPriceSeller = product.prices[0]
  const highestPrice = Math.max(...product.prices.map(p => p.listedPrice), 0)
  const lowestPrice = product.prices[0]?.finalPrice || 0
  const avgPrice = product.prices.length ? product.prices.reduce((s, p) => s + p.finalPrice, 0) / product.prices.length : 0

  const recommendations: { label: string; sellerId: string; reason: string }[] = []
  if (product.prices.length > 0) {
    recommendations.push({ label: 'Best Price', sellerId: product.prices.slice().sort((a,b) => a.finalPrice - b.finalPrice)[0].id, reason: 'Lowest final price' })
    const fastestDelivery = product.prices.slice().sort((a,b) => a.deliveryDays - b.deliveryDays)[0]
    if (fastestDelivery) recommendations.push({ label: 'Fastest Delivery', sellerId: fastestDelivery.id, reason: `Delivers in ${fastestDelivery.deliveryDays} days` })
  }

  const relatedProducts = await db.product.findMany({
    where: { categoryId: product.categoryId, id: { not: product.id } },
    include: { brand: true, prices: { orderBy: { finalPrice: 'asc' }, take: 1 } },
    take: 4,
  })

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      {/* Breadcrumb */}
      <div style={{ background: 'white', borderBottom: '1px solid var(--border)', padding: '0.75rem 0' }}>
        <div className="container">
          <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)', alignItems: 'center', flexWrap: 'wrap' }}>
            <Link href="/" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Home</Link>
            <span>/</span>
            <Link href={`/search?category=${product.category.name}`} style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>{product.category.name}</Link>
            <span>/</span>
            <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{product.name}</span>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '2rem 1.5rem' }}>
        {/* Product Main Section */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
          {/* Images */}
          <div>
            <div style={{ background: 'white', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', padding: '2rem', textAlign: 'center', marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}>
              <ProductImage
                src={images[0]}
                alt={product.name}
                style={{ maxWidth: '100%', maxHeight: 320, objectFit: 'contain' }}
                fallbackText={product.name}
              />
            </div>
            {images.length > 1 && (
              <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto' }}>
                {images.slice(0,5).map((img: string, i: number) => (
                  <div key={i} style={{ flexShrink: 0, width: 80, height: 80, border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden', background: 'white', padding: 8, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    <ProductImage src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600, marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {product.brand.name} · {product.category.name}
            </div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, lineHeight: 1.3, marginBottom: '0.75rem', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{product.name}</h1>
            <StarRating rating={product.avgRating || 4.2} count={product.reviewCount || product.reviews.length} />

            {bestPriceSeller && (
              <div style={{ marginTop: '1.5rem', padding: '1.25rem', background: 'linear-gradient(135deg, #F0FDF4, #DCFCE7)', borderRadius: 'var(--radius-lg)', border: '1px solid #BBF7D0' }}>
                <div style={{ fontSize: '0.8rem', color: '#166534', fontWeight: 600, marginBottom: '0.25rem' }}>Best Price Available</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '2rem', fontWeight: 900, color: '#0F172A' }}>{formatPrice(bestPriceSeller.finalPrice)}</span>
                  {bestPriceSeller.listedPrice > bestPriceSeller.finalPrice && (
                    <span style={{ fontSize: '1rem', textDecoration: 'line-through', color: 'var(--text-muted)' }}>{formatPrice(bestPriceSeller.listedPrice)}</span>
                  )}
                  {bestPriceSeller.listedPrice > bestPriceSeller.finalPrice && (
                    <span className="badge badge-success" style={{ fontSize: '0.875rem' }}>
                      {Math.round((bestPriceSeller.listedPrice - bestPriceSeller.finalPrice) / bestPriceSeller.listedPrice * 100)}% OFF
                    </span>
                  )}
                </div>
                {bestPriceSeller.shippingCharge === 0 ? (
                  <p style={{ fontSize: '0.85rem', color: '#166534', marginTop: '0.25rem' }}>✅ Free Delivery</p>
                ) : (
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>+ {formatPrice(bestPriceSeller.shippingCharge)} shipping</p>
                )}
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>🚚 Delivered in {bestPriceSeller.deliveryDays} days by <strong>{bestPriceSeller.seller.name}</strong></p>
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
              {bestPriceSeller?.productUrl && (
                <a href={bestPriceSeller.productUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-lg">
                  Buy Now →
                </a>
              )}
              {session && (
                <Link href={`/compare?products=${product.id}`} className="btn btn-secondary btn-lg">
                  + Compare
                </Link>
              )}
            </div>

            <div style={{ marginTop: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span className="badge badge-primary">🏷️ {product.prices.length} Seller{product.prices.length !== 1 ? 's' : ''}</span>
                {bestPriceSeller?.warranty && <span className="badge badge-info">🔧 {bestPriceSeller.warranty}</span>}
                {bestPriceSeller?.returnPolicy && <span className="badge badge-success">↩️ {bestPriceSeller.returnPolicy}</span>}
              </div>
            </div>
          </div>
        </div>

        {/* PRICE COMPARISON TABLE */}
        <div className="card" style={{ marginBottom: '2rem' }}>
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)' }}>
            <h2 style={{ fontWeight: 800, fontSize: '1.25rem' }}>📊 Price Comparison</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>Compare prices from all available sellers</p>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="compare-table">
              <thead>
                <tr>
                  <th>Seller</th>
                  <th>Listed Price</th>
                  <th>Discount</th>
                  <th>Shipping</th>
                  <th>Final Price</th>
                  <th>Delivery</th>
                  <th>Stock</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {product.prices.map((price, idx) => {
                  const discountPct = Math.round((price.listedPrice - price.discountPrice) / price.listedPrice * 100)
                  const isBest = idx === 0
                  return (
                    <tr key={price.id} style={{ background: isBest ? '#F0FDF4' : 'white' }}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <div style={{ width: 32, height: 32, background: 'var(--bg)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', border: '1px solid var(--border)' }}>
                            {price.seller.name.charAt(0)}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{price.seller.name}</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                              <span style={{ color: '#F59E0B', fontSize: '0.7rem' }}>★</span>
                              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{price.seller.rating.toFixed(1)}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td style={{ fontSize: '0.875rem', textDecoration: 'line-through', color: 'var(--text-muted)' }}>{formatPrice(price.listedPrice)}</td>
                      <td><span className="badge badge-success">{discountPct}% OFF</span></td>
                      <td style={{ fontSize: '0.875rem' }}>{price.shippingCharge === 0 ? <span style={{ color: 'var(--success)', fontWeight: 600 }}>FREE</span> : formatPrice(price.shippingCharge)}</td>
                      <td>
                        <div style={{ fontWeight: 800, fontSize: '1rem' }}>{formatPrice(price.finalPrice)}</div>
                        {isBest && <span className="badge badge-gold" style={{ marginTop: '3px' }}>⭐ Best Price</span>}
                      </td>
                      <td style={{ fontSize: '0.875rem' }}>{price.deliveryDays} day{price.deliveryDays !== 1 ? 's' : ''}</td>
                      <td>
                        <span className={`badge ${price.stockStatus === 'in_stock' ? 'badge-success' : price.stockStatus === 'limited' ? 'badge-warning' : 'badge-danger'}`}>
                          {price.stockStatus === 'in_stock' ? 'In Stock' : price.stockStatus === 'limited' ? 'Limited' : 'Out of Stock'}
                        </span>
                      </td>
                      <td>
                        {price.productUrl ? (
                          <a href={price.productUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">Buy Now</a>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>N/A</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
          {/* PRICE HISTORY */}
          {product.priceHistory.length > 0 && (
            <div className="card card-body">
              <h2 style={{ fontWeight: 800, fontSize: '1.25rem', marginBottom: '0.5rem' }}>📈 Price History</h2>
              <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>Lowest</div>
                  <div style={{ fontWeight: 800, color: 'var(--success)' }}>{formatPrice(Math.min(...product.priceHistory.map(h => h.price)))}</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>Highest</div>
                  <div style={{ fontWeight: 800, color: 'var(--danger)' }}>{formatPrice(Math.max(...product.priceHistory.map(h => h.price)))}</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>Average</div>
                  <div style={{ fontWeight: 800 }}>{formatPrice(Math.round(product.priceHistory.reduce((s, h) => s + h.price, 0) / product.priceHistory.length))}</div>
                </div>
              </div>
              <PriceHistoryChart data={product.priceHistory.map(h => ({ date: h.date.toISOString().split('T')[0], price: h.price }))} />
            </div>
          )}

          {/* SPECIFICATIONS */}
          {product.specs.length > 0 && (
            <div className="card card-body">
              <h2 style={{ fontWeight: 800, fontSize: '1.25rem', marginBottom: '1rem' }}>📋 Specifications</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {product.specs.map((spec, i) => (
                  <div key={spec.id} style={{ display: 'flex', gap: '1rem', padding: '0.625rem 0', borderBottom: i < product.specs.length - 1 ? '1px solid var(--border-light)' : 'none' }}>
                    <div style={{ width: '45%', fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{spec.specKey}</div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600, flex: 1 }}>{spec.specValue}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* DESCRIPTION */}
        {product.description && (
          <div className="card card-body" style={{ marginBottom: '2rem' }}>
            <h2 style={{ fontWeight: 800, fontSize: '1.25rem', marginBottom: '1rem' }}>📝 Description</h2>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>{product.description}</p>
          </div>
        )}

        {/* REVIEWS */}
        <div className="card" style={{ marginBottom: '2rem' }}>
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)' }}>
            <h2 style={{ fontWeight: 800, fontSize: '1.25rem' }}>⭐ Customer Reviews</h2>
          </div>
          <div style={{ padding: '1.5rem' }}>
            {product.reviews.length > 0 ? product.reviews.map(review => (
              <div key={review.id} style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: '1.25rem', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg, #4F46E5, #06B6D4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, flexShrink: 0 }}>
                    {review.user.name.charAt(0)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '0.25rem' }}>
                      <strong style={{ fontSize: '0.9rem' }}>{review.user.name}</strong>
                      {review.isVerified && <span className="badge badge-success" style={{ fontSize: '0.65rem' }}>✓ Verified</span>}
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{new Date(review.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 2, marginBottom: '0.5rem' }}>
                      {[1,2,3,4,5].map(s => <span key={s} style={{ color: s <= review.rating ? '#F59E0B' : '#E2E8F0', fontSize: '0.85rem' }}>★</span>)}
                    </div>
                    {review.title && <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.25rem' }}>{review.title}</div>}
                    {review.body && <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.6 }}>{review.body}</p>}
                  </div>
                </div>
              </div>
            )) : (
              <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>No reviews yet. Be the first to review!</p>
            )}
          </div>
        </div>

        {/* RELATED PRODUCTS */}
        {relatedProducts.length > 0 && (
          <div>
            <h2 style={{ fontWeight: 800, fontSize: '1.25rem', marginBottom: '1.25rem' }}>🔗 Related Products</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
              {relatedProducts.map(rp => {
                const rpImages = JSON.parse(rp.images || '[]')
                const rpLowest = rp.prices[0]
                return (
                  <Link key={rp.id} href={`/product/${rp.slug}`} className="product-card" style={{ textDecoration: 'none', color: 'inherit' }}>
                    <ProductImage src={rpImages[0]} alt={rp.name} className="product-card-img" style={{ height: 150 }} fallbackText={rp.name} />
                    <div className="product-card-body">
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>{rp.brand.name}</div>
                      <div className="product-card-name">{rp.name}</div>
                      {rpLowest && <div className="price-current" style={{ fontSize: '1rem', marginTop: '0.5rem' }}>{formatPrice(rpLowest.finalPrice)}</div>}
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
