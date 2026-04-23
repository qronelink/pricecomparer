import { getSession } from '@/lib/session'
import { db } from '@/lib/db'
import { redirect } from 'next/navigation'
import Link from 'next/link'

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price)
}

export default async function DashboardPage() {
  const session = await getSession()
  if (!session) redirect('/login')

  const user = await db.user.findUnique({
    where: { id: session.userId },
    include: {
      wishlistItems: { include: { product: { include: { brand: true, prices: { orderBy: { finalPrice: 'asc' }, take: 1 } } } }, take: 6 },
      priceAlerts: { include: { product: true }, take: 5 },
      notifications: { orderBy: { createdAt: 'desc' }, take: 5 },
      recentViews: { include: { product: { include: { brand: true, prices: { orderBy: { finalPrice: 'asc' }, take: 1 } } } }, orderBy: { viewedAt: 'desc' }, take: 8 },
      savedComparisons: { take: 5 },
    },
  })

  if (!user) redirect('/login')

  const unreadCount = user.notifications.filter(n => !n.isRead).length

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <div style={{ background: 'white', borderBottom: '1px solid var(--border)', padding: '2rem 0' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg, #4F46E5, #06B6D4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 900, fontSize: '1.5rem' }}>
              {user.name.charAt(0)}
            </div>
            <div>
              <h1 className="page-title">Welcome back, {user.name.split(' ')[0]}! 👋</h1>
              <p style={{ color: 'var(--text-secondary)' }}>{user.email}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '2rem 1.5rem' }}>
        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
          {[
            { icon: '❤️', label: 'Wishlist Items', val: user.wishlistItems.length, bg: '#FFF1F2', color: '#BE123C' },
            { icon: '🔔', label: 'Price Alerts', val: user.priceAlerts.length, bg: '#FFFBEB', color: '#92400E' },
            { icon: '📊', label: 'Comparisons Saved', val: user.savedComparisons.length, bg: '#EEF2FF', color: '#3730A3' },
            { icon: '🔔', label: 'Unread Notifications', val: unreadCount, bg: '#F0FDF4', color: '#065F46' },
          ].map(s => (
            <div key={s.label} className="stat-card" style={{ flexDirection: 'column', gap: '0.5rem' }}>
              <div className="stat-icon" style={{ background: s.bg }}><span style={{ fontSize: '1.25rem' }}>{s.icon}</span></div>
              <div>
                <div className="stat-value" style={{ color: s.color }}>{s.val}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
          {/* LEFT */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Recent Views */}
            {user.recentViews.length > 0 && (
              <div>
                <div className="section-header">
                  <h2 style={{ fontWeight: 800, fontSize: '1.25rem' }}>👁️ Recently Viewed</h2>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem' }}>
                  {user.recentViews.map(rv => {
                    const images = JSON.parse(rv.product.images || '[]')
                    const lowest = rv.product.prices[0]
                    return (
                      <Link key={rv.id} href={`/product/${rv.product.slug}`} className="product-card" style={{ textDecoration: 'none', color: 'inherit' }}>
                        <img src={images[0] || `https://placehold.co/180x120/EEF2FF/4F46E5?text=${encodeURIComponent(rv.product.name.slice(0,8))}`} alt="" className="product-card-img" style={{ height: 120 }} />
                        <div className="product-card-body">
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{rv.product.brand.name}</div>
                          <div className="product-card-name" style={{ fontSize: '0.825rem' }}>{rv.product.name}</div>
                          {lowest && <div style={{ fontWeight: 800, fontSize: '0.9rem', marginTop: '0.3rem' }}>{formatPrice(lowest.finalPrice)}</div>}
                        </div>
                      </Link>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Wishlist */}
            {user.wishlistItems.length > 0 && (
              <div>
                <div className="section-header">
                  <h2 style={{ fontWeight: 800, fontSize: '1.25rem' }}>❤️ My Wishlist</h2>
                  <Link href="/wishlist" className="btn btn-secondary btn-sm">View All</Link>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem' }}>
                  {user.wishlistItems.map(wi => {
                    const images = JSON.parse(wi.product.images || '[]')
                    const lowest = wi.product.prices[0]
                    return (
                      <Link key={wi.id} href={`/product/${wi.product.slug}`} className="product-card" style={{ textDecoration: 'none', color: 'inherit' }}>
                        <img src={images[0] || `https://placehold.co/180x120/EEF2FF/4F46E5?text=${encodeURIComponent(wi.product.name.slice(0,8))}`} alt="" className="product-card-img" style={{ height: 120 }} />
                        <div className="product-card-body">
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{wi.product.brand.name}</div>
                          <div className="product-card-name" style={{ fontSize: '0.825rem' }}>{wi.product.name}</div>
                          {lowest && <div style={{ fontWeight: 800, fontSize: '0.9rem', marginTop: '0.3rem' }}>{formatPrice(lowest.finalPrice)}</div>}
                        </div>
                      </Link>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Price Alerts */}
            <div className="card card-body">
              <h3 style={{ fontWeight: 800, marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                🔔 Price Alerts
                <Link href="/notifications" className="btn btn-ghost btn-sm" style={{ fontSize: '0.75rem' }}>View All</Link>
              </h3>
              {user.priceAlerts.length > 0 ? user.priceAlerts.map(alert => (
                <div key={alert.id} style={{ padding: '0.75rem 0', borderBottom: '1px solid var(--border-light)' }}>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem' }}>{alert.product.name.slice(0, 30)}...</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Target: <strong style={{ color: 'var(--success)' }}>{formatPrice(alert.targetPrice)}</strong></span>
                    <span className={`badge ${alert.isTriggered ? 'badge-success' : 'badge-warning'}`}>{alert.isTriggered ? 'Triggered' : 'Active'}</span>
                  </div>
                </div>
              )) : (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No price alerts set. Visit a product page to set one!</p>
              )}
            </div>

            {/* Notifications */}
            <div className="card card-body">
              <h3 style={{ fontWeight: 800, marginBottom: '1rem' }}>🔔 Notifications</h3>
              {user.notifications.length > 0 ? user.notifications.map(notif => (
                <div key={notif.id} style={{ padding: '0.75rem 0', borderBottom: '1px solid var(--border-light)', opacity: notif.isRead ? 0.6 : 1 }}>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                    {!notif.isRead && <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--primary)', flexShrink: 0, marginTop: 5 }} />}
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{notif.title}</div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{notif.message}</div>
                    </div>
                  </div>
                </div>
              )) : (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No notifications yet!</p>
              )}
            </div>

            {/* Quick Links */}
            <div className="card card-body">
              <h3 style={{ fontWeight: 800, marginBottom: '1rem' }}>⚡ Quick Actions</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {[
                  { href: '/search', label: '🔍 Search Products' },
                  { href: '/wishlist', label: '❤️ My Wishlist' },
                  { href: '/compare', label: '📊 Compare Products' },
                  { href: '/notifications', label: '🔔 Notifications' },
                  { href: '/profile', label: '👤 Edit Profile' },
                ].map(l => (
                  <Link key={l.href} href={l.href} style={{ padding: '0.5rem 0.75rem', background: 'var(--bg)', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', fontWeight: 500, textDecoration: 'none', color: 'var(--text-primary)', transition: 'var(--transition)' }}>
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
