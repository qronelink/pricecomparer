import { getSession } from '@/lib/session'
import { db } from '@/lib/db'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()
  let user = null
  if (session?.userId) {
    const u = await db.user.findUnique({ where: { id: session.userId }, select: { name: true, role: true } })
    user = u
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar user={user} />
      <main style={{ flex: 1 }}>{children}</main>
      <Footer />
    </div>
  )
}
