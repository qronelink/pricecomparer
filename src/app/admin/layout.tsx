import { getSession } from '@/lib/session'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()
  if (!session || session.role !== 'admin') redirect('/login')

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Sidebar */}
      <div style={{ width: 240, background: '#0F172A', flexShrink: 0, display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <Link href="/" className="nav-logo" style={{ fontSize: '1.25rem' }}>💰 PriceCompare</Link>
          <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#64748B', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Admin Panel</div>
        </div>
        <nav style={{ flex: 1, padding: '1rem 0.75rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          {[
            { href: '/admin', label: 'Dashboard', icon: '📊' },
            { href: '/admin/products', label: 'Products', icon: '📦' },
            { href: '/admin/categories', label: 'Categories', icon: '🏷️' },
            { href: '/admin/brands', label: 'Brands', icon: '🏭' },
            { href: '/admin/sellers', label: 'Sellers', icon: '🏪' },
            { href: '/admin/reviews', label: 'Reviews', icon: '⭐' },
            { href: '/admin/offers', label: 'Offers & Coupons', icon: '🎁' },
            { href: '/admin/users', label: 'Users', icon: '👥' },
          ].map(item => (
            <Link key={item.href} href={item.href} className="admin-nav-link">
              <span>{item.icon}</span>
              {item.label}
            </Link>
          ))}
          <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.625rem 0.75rem', borderRadius: '8px', color: '#94A3B8', textDecoration: 'none', fontSize: '0.875rem' }}>
              ← Back to Site
            </Link>
          </div>
        </nav>
      </div>
      {/* Content */}
      <div style={{ flex: 1, overflow: 'auto' }}>
        {children}
      </div>
    </div>
  )
}
