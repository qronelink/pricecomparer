import { db } from '@/lib/db'

export default async function AdminBrandsPage() {
  const brands = await db.brand.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { name: 'asc' },
  })

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>🏭 Brands</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{brands.length} brands total</p>
        </div>
        <button className="btn btn-primary">+ Add Brand</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
        {brands.map(brand => (
          <div key={brand.id} className="card card-body" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
                <div style={{ fontWeight: 800 }}>{brand.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{brand._count.products} products</div>
            </div>
            <button className="btn btn-ghost btn-sm">Edit</button>
          </div>
        ))}
      </div>
    </div>
  )
}
