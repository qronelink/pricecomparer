import { db } from '@/lib/db'

export default async function AdminCategoriesPage() {
  const categories = await db.category.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { name: 'asc' },
  })

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>🏷️ Categories</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{categories.length} categories total</p>
        </div>
        <button className="btn btn-primary">+ Add Category</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
        {categories.map(cat => (
          <div key={cat.id} className="card card-body" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span style={{ fontSize: '1.5rem' }}>{cat.icon || '📦'}</span>
                <div>
                    <div style={{ fontWeight: 800 }}>{cat.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{cat._count.products} products</div>
                </div>
            </div>
            <button className="btn btn-ghost btn-sm">Edit</button>
          </div>
        ))}
      </div>
    </div>
  )
}
