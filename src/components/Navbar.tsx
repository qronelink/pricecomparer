'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { logout } from '@/app/actions/auth'

interface NavProps {
  user?: { name: string; role: string } | null
}

export default function Navbar({ user }: NavProps) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) router.push(`/search?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <nav className="nav">
      <div className="container">
        <div className="nav-inner">
          <Link href="/" className="nav-logo">💰 PriceCompare</Link>

          <form className="nav-search" onSubmit={handleSearch}>
            <div className="search-bar">
              <svg className="search-icon" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search products, brands, models..."
              />
              <button type="submit" className="search-btn">Search</button>
            </div>
          </form>

          <div className="nav-actions">
            <Link href="/search" className="nav-link" style={{display:'none'}}>Compare</Link>
            {user ? (
              <>
                <Link href="/wishlist" className="nav-link">
                  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                  <span className="hide-mobile">Wishlist</span>
                </Link>
                <Link href="/notifications" className="nav-link">
                  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
                </Link>
                <div style={{position:'relative'}}>
                  <button
                    onClick={() => setMenuOpen(!menuOpen)}
                    className="btn btn-ghost btn-sm"
                    style={{display:'flex', alignItems:'center', gap:'0.5rem'}}
                  >
                    <div style={{width:32,height:32,borderRadius:'50%',background:'linear-gradient(135deg,#4F46E5,#06B6D4)',display:'flex',alignItems:'center',justifyContent:'center',color:'white',fontWeight:700,fontSize:'0.875rem'}}>
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="hide-mobile" style={{fontWeight:600,fontSize:'0.875rem'}}>{user.name}</span>
                  </button>
                  {menuOpen && (
                    <div style={{position:'absolute',right:0,top:'calc(100% + 8px)',background:'white',border:'1px solid var(--border)',borderRadius:'var(--radius)',boxShadow:'var(--shadow-lg)',minWidth:180,zIndex:200,padding:'0.5rem'}}>
                      <Link href="/dashboard" className="nav-link" style={{borderRadius:'8px'}} onClick={() => setMenuOpen(false)}>Dashboard</Link>
                      {user.role === 'admin' && (
                        <Link href="/admin" className="nav-link" style={{borderRadius:'8px'}} onClick={() => setMenuOpen(false)}>Admin Panel</Link>
                      )}
                      <Link href="/profile" className="nav-link" style={{borderRadius:'8px'}} onClick={() => setMenuOpen(false)}>Profile</Link>
                      <hr style={{margin:'0.5rem 0',border:'none',borderTop:'1px solid var(--border)'}} />
                      <form action={logout}>
                        <button type="submit" className="nav-link btn-ghost" style={{borderRadius:'8px',color:'var(--danger)',width:'100%',justifyContent:'flex-start'}}>
                          Logout
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link href="/login" className="btn btn-ghost btn-sm">Login</Link>
                <Link href="/signup" className="btn btn-primary btn-sm">Sign Up</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
