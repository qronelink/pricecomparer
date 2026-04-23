import { db } from '@/lib/db'
import Link from 'next/link'

export default async function AdminDashboard() {
  const [userCount, productCount, sellerCount, reviewCount] = await Promise.all([
    db.user.count(),
    db.product.count(),
    db.seller.count(),
    db.review.count(),
  ])

  const recentProducts = await db.product.findMany({
    include: { brand: true, category: true, prices: { orderBy: { finalPrice: 'asc' }, take: 1 } },
    orderBy: { createdAt: 'desc' },
    take: 5,
  })

  const recentUsers = await db.user.findMany({
    orderBy: { createdAt: 'desc' },
    take: 5,
    select: { id: true, name: true, email: true, createdAt: true, role: true },
  })

  function formatPrice(price: number) {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price)
  }

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Admin Dashboard</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Manage your PriceCompare platform</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
        {[
          { label: 'Total Users', val: userCount, icon: '👥', color: '#EEF2FF', iconColor: '#4F46E5', href: '/admin/users' },
          { label: 'Total Products', val: productCount, icon: '📦', color: '#F0FDF4', iconColor: '#10B981', href: '/admin/products' },
          { label: 'Active Sellers', val: sellerCount, icon: '🏪', color: '#FFF7ED', iconColor: '#F59E0B', href: '/admin/sellers' },
          { label: 'Reviews', val: reviewCount, icon: '⭐', color: '#FDF4FF', iconColor: '#A855F7', href: '/admin/reviews' },
        ].map(s => (
          <Link key={s.label} href={s.href} className="stat-card" style={{ textDecoration: 'none', color: 'inherit', transition: 'all 0.2s' }}>
            <div className="stat-icon" style={{ background: s.color }}>
              <span style={{ fontSize: '1.25rem' }}>{s.icon}</span>
            </div>
            <div>
              <div className="stat-value" style={{ color: s.iconColor }}>{s.val}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </Link>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        {/* Recent Products */}
        <div className="card">
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontWeight: 800, fontSize: '1rem' }}>📦 Recent Products</h2>
            <Link href="/admin/products" className="btn btn-sm btn-secondary">Manage All</Link>
          </div>
          <div style={{ padding: '0.5rem 0' }}>
            {recentProducts.map(p => (
              <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1.5rem', borderBottom: '1px solid var(--border-light)' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{p.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.brand.name} · {p.category.name}</div>
                </div>
                {p.prices[0] && <div style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.875rem' }}>{formatPrice(p.prices[0].finalPrice)}</div>}
              </div>
            ))}
          </div>
        </div>

        {/* Recent Users */}
        <div className="card">
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontWeight: 800, fontSize: '1rem' }}>👥 Recent Users</h2>
            <Link href="/admin/users" className="btn btn-sm btn-secondary">Manage All</Link>
          </div>
          <div style={{ padding: '0.5rem 0' }}>
            {recentUsers.map(u => (
              <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1.5rem', borderBottom: '1px solid var(--border-light)' }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, #4F46E5, #06B6D4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, flexShrink: 0 }}>
                  {u.name.charAt(0)}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{u.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.email}</div>
                </div>
                <span className={`badge ${u.role === 'admin' ? 'badge-primary' : 'badge-info'}`}>{u.role}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{ marginTop: '2rem' }}>
        <h2 style={{ fontWeight: 800, marginBottom: '1rem' }}>⚡ Quick Actions</h2>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          {[
            { href: '/admin/products', label: '+ Add Product' },
            { href: '/admin/sellers', label: '+ Add Seller' },
            { href: '/admin/categories', label: '+ Add Category' },
            { href: '/admin/offers', label: '+ Add Offer' },
          ].map(a => (
            <Link key={a.href} href={a.href} className="btn btn-primary">{a.label}</Link>
          ))}
        </div>
      </div>
    </div>
  )
}
