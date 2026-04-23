'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'

export default function HeroSearch() {
  const router = useRouter()
  const [query, setQuery] = useState('')

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) router.push(`/search?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <form onSubmit={handleSearch} style={{ maxWidth: 600, margin: '0 auto' }}>
      <div style={{ position: 'relative', background: 'white', borderRadius: '999px', boxShadow: '0 20px 60px rgba(0,0,0,0.3)', display: 'flex', padding: '6px 6px 6px 1.5rem', alignItems: 'center', gap: '0.5rem' }}>
        <svg width="20" height="20" fill="none" stroke="#94A3B8" strokeWidth="2" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
          <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
        </svg>
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search iPhone 15, Samsung TV, Nike Air Max..."
          style={{ flex: 1, border: 'none', outline: 'none', fontSize: '1rem', color: '#0F172A', background: 'transparent', fontFamily: 'inherit' }}
        />
        <button
          type="submit"
          className="btn btn-primary"
          style={{ borderRadius: '999px', padding: '0.75rem 1.75rem', flexShrink: 0 }}
        >
          Compare Now
        </button>
      </div>
      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        {['iPhone 15', 'Samsung TV', 'MacBook Air', 'Nike Air Max', 'PS5'].map(s => (
          <button
            key={s}
            type="button"
            onClick={() => router.push(`/search?q=${encodeURIComponent(s)}`)}
            style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.25)', color: 'rgba(255,255,255,0.85)', padding: '0.3rem 0.875rem', borderRadius: '999px', fontSize: '0.8rem', cursor: 'pointer', transition: 'all 0.2s', fontFamily: 'inherit' }}
          >
            {s}
          </button>
        ))}
      </div>
    </form>
  )
}
