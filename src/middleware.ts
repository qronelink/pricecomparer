import { NextRequest, NextResponse } from 'next/server'
import { decrypt } from '@/lib/session'

const publicRoutes = ['/', '/login', '/signup', '/forgot-password', '/search', '/product']

export default async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname
  
  // 1. Skip middleware for static assets and API
  if (
    path.startsWith('/_next') ||
    path.startsWith('/api') ||
    path.startsWith('/static') ||
    path.includes('.') // for favicon, images, etc.
  ) {
    return NextResponse.next()
  }

  // 2. Determine route types
  const isPublicRoute = publicRoutes.some(r => 
    path === r || 
    path.startsWith(r + '/')
  )
  
  const isAuthRoute = path === '/login' || path === '/signup'
  const isAdminRoute = path.startsWith('/admin')

  // 3. Get session
  const cookie = req.cookies.get('session')?.value
  const payload = cookie ? await decrypt(cookie) : null

  // 4. Handle Redirection Logic
  
  // If logged in and trying to access login/signup
  if (isAuthRoute && payload) {
    return NextResponse.redirect(new URL(payload.role === 'admin' ? '/admin' : '/dashboard', req.nextUrl.origin))
  }

  // Admin protection
  if (isAdminRoute) {
    if (!payload || payload.role !== 'admin') {
      return NextResponse.redirect(new URL('/login', req.nextUrl.origin))
    }
  }

  // Private routes protection (dashboard, wishlist, etc.)
  // These are NOT in publicRoutes and NOT auth or admin
  const isProtectedRoute = !isPublicRoute && !isAuthRoute && !isAdminRoute
  
  if (isProtectedRoute && !payload) {
    return NextResponse.redirect(new URL('/login', req.nextUrl.origin))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
