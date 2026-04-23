import { PrismaClient } from '@prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import bcrypt from 'bcryptjs'
import 'dotenv/config'

const url = process.env.DATABASE_URL || 'file:./prisma/dev.db'
const adapter = new PrismaBetterSqlite3({ url })
const prisma = new PrismaClient({ adapter })

async function main() {
  // Clear existing data
  await prisma.coupon.deleteMany()
  await prisma.recentView.deleteMany()
  await prisma.notification.deleteMany()
  await prisma.priceHistory.deleteMany()
  await prisma.priceAlert.deleteMany()
  await prisma.savedComparison.deleteMany()
  await prisma.wishlistItem.deleteMany()
  await prisma.review.deleteMany()
  await prisma.productSpec.deleteMany()
  await prisma.productPrice.deleteMany()
  await prisma.product.deleteMany()
  await prisma.seller.deleteMany()
  await prisma.brand.deleteMany()
  await prisma.category.deleteMany()
  await prisma.user.deleteMany()

  console.log('Database cleared')

  // Create Admin
  const adminPassword = await bcrypt.hash('Admin@123', 10)
  const admin = await prisma.user.create({
    data: {
      name: 'Admin User',
      email: 'admin@pricecompare.com',
      password: adminPassword,
      role: 'admin',
    },
  })

  // Categories
  const categories = await Promise.all([
    prisma.category.create({ data: { name: 'Mobiles', slug: 'mobiles', icon: '📱' } }),
    prisma.category.create({ data: { name: 'Laptops', slug: 'laptops', icon: '💻' } }),
    prisma.category.create({ data: { name: 'TVs', slug: 'tvs', icon: '📺' } }),
    prisma.category.create({ data: { name: 'Home Appliances', slug: 'appliances', icon: '🏠' } }),
    prisma.category.create({ data: { name: 'Fashion', slug: 'fashion', icon: '👗' } }),
  ])

  // Brands
  const brandsArr = await Promise.all([
    prisma.brand.create({ data: { name: 'Apple', slug: 'apple' } }),
    prisma.brand.create({ data: { name: 'Samsung', slug: 'samsung' } }),
    prisma.brand.create({ data: { name: 'Sony', slug: 'sony' } }),
    prisma.brand.create({ data: { name: 'Dell', slug: 'dell' } }),
    prisma.brand.create({ data: { name: 'Nike', slug: 'nike' } }),
    prisma.brand.create({ data: { name: 'LG', slug: 'lg' } }),
  ])

  // Sellers
  const sellersArr = await Promise.all([
    prisma.seller.create({ data: { name: 'Amazon', slug: 'amazon', rating: 4.5, deliveryDays: 2, website: 'https://amazon.in' } }),
    prisma.seller.create({ data: { name: 'Flipkart', slug: 'flipkart', rating: 4.3, deliveryDays: 3, website: 'https://flipkart.com' } }),
    prisma.seller.create({ data: { name: 'Reliance Digital', slug: 'reliance', rating: 4.1, deliveryDays: 4, website: 'https://reliancedigital.in' } }),
    prisma.seller.create({ data: { name: 'Croma', slug: 'croma', rating: 4.4, deliveryDays: 3, website: 'https://croma.com' } }),
    prisma.seller.create({ data: { name: 'Vijay Sales', slug: 'vijay-sales', rating: 4.2, deliveryDays: 5, website: 'https://vijaysales.com' } }),
  ])

  // Mock Products Data (subset of 20)
  const productData = [
    { name: 'iPhone 15 Pro', brand: 'Apple', category: 'Mobiles', price: 129900, trending: true, featured: true },
    { name: 'Samsung Galaxy S24 Ultra', brand: 'Samsung', category: 'Mobiles', price: 129999, trending: true },
    { name: 'Dell XPS 13', brand: 'Dell', category: 'Laptops', price: 115000, featured: true },
    { name: 'Sony Bravia 55" 4K TV', brand: 'Sony', category: 'TVs', price: 65000, trending: true },
    { name: 'Nike Air Max 270', brand: 'Nike', category: 'Fashion', price: 12000, featured: true },
    { name: 'Samsung Galaxy Watch 6', brand: 'Samsung', category: 'Mobiles', price: 28000 },
    { name: 'MacBook Air M2', brand: 'Apple', category: 'Laptops', price: 95000, trending: true },
    { name: 'Sony WH-1000XM5', brand: 'Sony', category: 'Mobiles', price: 27000, trending: true },
    { name: 'LG 8kg Front Load Washer', brand: 'LG', category: 'Home Appliances', price: 38000 },
    { name: 'iPhone 14', brand: 'Apple', category: 'Mobiles', price: 62000 },
    { name: 'Samsung QLED 65" TV', brand: 'Samsung', category: 'TVs', price: 98000 },
    { name: 'Nike Jordan Low', brand: 'Nike', category: 'Fashion', price: 9000 },
    { name: 'Dell Inspiron 15', brand: 'Dell', category: 'Laptops', price: 55000 },
    { name: 'Sony PS5 Console', brand: 'Sony', category: 'Mobiles', price: 54990, trending: true },
    { name: 'LG 260L Refrigerator', brand: 'LG', category: 'Home Appliances', price: 28000 },
    { name: 'iPhone 15', brand: 'Apple', category: 'Mobiles', price: 72000, trending: true },
    { name: 'Samsung Galaxy Tab S9', brand: 'Samsung', category: 'Laptops', price: 74000 },
    { name: 'Sony Alpha 7 IV', brand: 'Sony', category: 'Mobiles', price: 215000, featured: true },
    { name: 'Dell Alienware m16', brand: 'Dell', category: 'Laptops', price: 235000, featured: true },
    { name: 'Nike Revolution 6', brand: 'Nike', category: 'Fashion', price: 3500 },
  ]

  for (const p of productData) {
    const brand = brandsArr.find(b => b.name === p.brand)
    const category = categories.find(c => c.name === p.category)

    if (!brand || !category) continue

    const product = await prisma.product.create({
      data: {
        name: p.name,
        slug: p.name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]/g, ''),
        brandId: brand.id,
        categoryId: category.id,
        isTrending: p.trending || false,
        isFeatured: p.featured || false,
        avgRating: 4.0 + Math.random(),
        reviewCount: Math.floor(Math.random() * 1000),
        images: JSON.stringify([`https://placehold.co/400x300/EEF2FF/4F46E5?text=${encodeURIComponent(p.name)}`]),
      },
    })

    // Create prices for 3-5 random sellers per product
    const shuffledSellers = [...sellersArr].sort(() => 0.5 - Math.random())
    const selectedSellers = shuffledSellers.slice(0, 3 + Math.floor(Math.random() * 3))

    for (let i = 0; i < selectedSellers.length; i++) {
        const seller = selectedSellers[i]
        const basePrice = p.price
        const listedPrice = basePrice * (1 + (Math.random() * 0.1))
        const discountPrice = basePrice * (0.8 + (Math.random() * 0.2))
        const shippingCharge = Math.random() > 0.5 ? 0 : 99

        await prisma.productPrice.create({
            data: {
                productId: product.id,
                sellerId: seller.id,
                listedPrice,
                discountPrice,
                shippingCharge,
                finalPrice: discountPrice + shippingCharge,
                stockStatus: Math.random() > 0.1 ? 'in_stock' : 'limited',
                deliveryDays: seller.deliveryDays + Math.floor(Math.random() * 2),
                offerText: i === 0 ? 'Bank Cashback 10%' : null,
                isBestPrice: i === 0,
                warranty: '1 Year Manufacturer Warranty',
                returnPolicy: '7 Days Replacement',
                productUrl: `https://${seller.slug}.example.com/p/${product.slug}`
            }
        })
    }

    // Add some random Price History
    for (let j = 0; j < 10; j++) {
        await prisma.priceHistory.create({
            data: {
                productId: product.id,
                price: p.price * (0.8 + (Math.random() * 0.4)),
                date: new Date(Date.now() - (j * 7 * 24 * 60 * 60 * 1000))
            }
        })
    }

    // Add specs
    await prisma.productSpec.createMany({
        data: [
            { productId: product.id, specKey: 'Warranty', specValue: '1 Year' },
            { productId: product.id, specKey: 'Color', specValue: 'Black, Silver, Blue' },
            { productId: product.id, specKey: 'Condition', specValue: 'New' },
            { productId: product.id, specKey: 'Shipping', specValue: 'Worldwide' },
        ]
    })
  }

  // Create some notifications for admin
  await prisma.notification.create({
    data: {
      userId: admin.id,
      title: 'Welcome to Admin Panel',
      message: 'You can now manage products, sellers, and categories.',
      type: 'info'
    }
  })

  console.log('Seed completed successfully')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
