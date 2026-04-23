import { db } from '@/lib/db'

export default async function AdminSellersPage() {
  const sellers = await db.seller.findMany({
    include: { _count: { select: { productPrices: true } } },
    orderBy: { name: 'asc' },
  })

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>🏪 Sellers</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{sellers.length} sellers registered</p>
        </div>
        <button className="btn btn-primary">+ Add Seller</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.25rem' }}>
        {sellers.map(seller => (
          <div key={seller.id} className="card card-body">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>{seller.name}</div>
                {seller.website && <a href={seller.website} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.8rem', color: 'var(--primary)', textDecoration: 'none' }}>{seller.website}</a>}
              </div>
              <span className={`badge ${seller.isActive ? 'badge-success' : 'badge-danger'}`}>{seller.isActive ? 'Active' : 'Inactive'}</span>
            </div>
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontWeight: 800, fontSize: '1.25rem' }}>{seller.rating.toFixed(1)}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Rating</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontWeight: 800, fontSize: '1.25rem' }}>{seller._count.productPrices}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Products Listed</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontWeight: 800, fontSize: '1.25rem' }}>{seller.deliveryDays}d</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Delivery</div>
              </div>
            </div>
            {seller.returnPolicy && <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Return: {seller.returnPolicy}</div>}
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
              <button className="btn btn-secondary btn-sm">Edit</button>
              <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
