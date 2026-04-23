import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'PriceCompare - Find the Best Deals Across Stores',
  description: 'Compare prices from multiple stores and find the best deals on electronics, fashion, groceries, and more. Save money with PriceCompare.',
  keywords: 'price comparison, best deals, online shopping, compare prices',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
