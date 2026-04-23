'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'

interface Props {
  categories: string[]
  brands: string[]
  currentCategory?: string
  currentBrand?: string
}

export default function SearchFilters({ categories, brands, currentCategory, currentBrand }: Props) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '')
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '')

  const applyFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set(key, value)
    else params.delete(key)
    router.push(`/search?${params.toString()}`)
  }

  const applyPriceFilter = () => {
    const params = new URLSearchParams(searchParams.toString())
    if (minPrice) params.set('minPrice', minPrice)
    else params.delete('minPrice')
    if (maxPrice) params.set('maxPrice', maxPrice)
    else params.delete('maxPrice')
    router.push(`/search?${params.toString()}`)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="sidebar-section">
        <div className="sidebar-title">Category</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.875rem' }}>
            <input type="radio" name="category" checked={!currentCategory} onChange={() => applyFilter('category', '')} />
            All Categories
          </label>
          {categories.map(cat => (
            <label key={cat} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.875rem' }}>
              <input type="radio" name="category" checked={currentCategory === cat} onChange={() => applyFilter('category', cat)} />
              {cat}
            </label>
          ))}
        </div>
      </div>

      <div className="sidebar-section">
        <div className="sidebar-title">Price Range</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <input
            type="number"
            placeholder="Min Price (₹)"
            value={minPrice}
            onChange={e => setMinPrice(e.target.value)}
            className="input"
            style={{ fontSize: '0.875rem', padding: '0.5rem 0.75rem' }}
          />
          <input
            type="number"
            placeholder="Max Price (₹)"
            value={maxPrice}
            onChange={e => setMaxPrice(e.target.value)}
            className="input"
            style={{ fontSize: '0.875rem', padding: '0.5rem 0.75rem' }}
          />
          <button onClick={applyPriceFilter} className="btn btn-primary btn-sm">Apply</button>
        </div>
      </div>

      <div className="sidebar-section">
        <div className="sidebar-title">Brand</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem', maxHeight: 200, overflowY: 'auto' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.875rem' }}>
            <input type="radio" name="brand" checked={!currentBrand} onChange={() => applyFilter('brand', '')} />
            All Brands
          </label>
          {brands.map(b => (
            <label key={b} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.875rem' }}>
              <input type="radio" name="brand" checked={currentBrand === b} onChange={() => applyFilter('brand', b)} />
              {b}
            </label>
          ))}
        </div>
      </div>
    </div>
  )
}
