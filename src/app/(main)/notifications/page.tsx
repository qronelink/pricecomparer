import { getSession } from '@/lib/session'
import { db } from '@/lib/db'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function NotificationsPage() {
  const session = await getSession()
  if (!session) redirect('/login')

  const notifications = await db.notification.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: 'desc' },
  })

  // Mark all as read when visiting this page (optional but good for UX)
  // For now just display
  
  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <h1 className="section-title">Notifications</h1>
          <p className="section-subtitle">Stay updated on price drops and deals</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 800, margin: '0 auto' }}>
        {notifications.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔔</div>
            <h2 style={{ fontWeight: 700 }}>No notifications yet</h2>
            <p style={{ color: 'var(--text-secondary)' }}>We'll notify you here when prices drop for your wishlisted items.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {notifications.map((notif, idx) => (
              <div key={notif.id} style={{ 
                padding: '1.5rem', 
                borderBottom: idx < notifications.length - 1 ? '1px solid var(--border)' : 'none',
                background: notif.isRead ? 'transparent' : 'rgba(79, 70, 229, 0.03)',
                display: 'flex',
                gap: '1rem'
              }}>
                <div style={{ 
                  width: 48, 
                  height: 48, 
                  borderRadius: '12px', 
                  background: notif.type === 'alert' ? '#FEF2F2' : '#EEF2FF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.25rem',
                  flexShrink: 0
                }}>
                  {notif.type === 'alert' ? '📉' : '✉️'}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.25rem' }}>
                    <h3 style={{ fontWeight: 700, fontSize: '1rem' }}>{notif.title}</h3>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {new Date(notif.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5 }}>{notif.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
