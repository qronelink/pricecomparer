'use client'

import { useState } from 'react'

interface ProductImageProps {
  src: string
  alt: string
  className?: string
  style?: React.CSSProperties
  fallbackText?: string
}

export default function ProductImage({ src, alt, className, style, fallbackText }: ProductImageProps) {
  const [error, setError] = useState(false)

  const handleImageError = () => {
    setError(true)
  }

  const fallbackUrl = `https://placehold.co/400x300/EEF2FF/4F46E5?text=${encodeURIComponent(fallbackText || 'Product')}`

  return (
    <img
      src={error ? fallbackUrl : src}
      alt={alt}
      className={className}
      style={style}
      onError={handleImageError}
    />
  )
}
