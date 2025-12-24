import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Load env vars
dotenv.config();

// Import Models
import User from './models/User.js';
import Category from './models/Category.js';
import Product from './models/Product.js';

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    process.exit(1);
  }
};

// Sample Categories
const categories = [
  {
    name: 'Electronics',
    slug: 'electronics',
    description: 'Latest gadgets and electronic devices',
    image: { url: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=500' },
    isActive: true,
  },
  {
    name: 'Clothing',
    slug: 'clothing',
    description: 'Trendy fashion and apparel',
    image: { url: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=500' },
    isActive: true,
  },
  {
    name: 'Home & Living',
    slug: 'home-living',
    description: 'Furniture and home decor',
    image: { url: 'https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=500' },
    isActive: true,
  },
  {
    name: 'Sports & Outdoors',
    slug: 'sports-outdoors',
    description: 'Sports equipment and outdoor gear',
    image: { url: 'https://images.unsplash.com/photo-1461896836934- voices-in-the-park?w=500' },
    isActive: true,
  },
  {
    name: 'Beauty & Health',
    slug: 'beauty-health',
    description: 'Skincare, makeup, and wellness products',
    image: { url: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=500' },
    isActive: true,
  },
  {
    name: 'Books & Stationery',
    slug: 'books-stationery',
    description: 'Books, notebooks, and office supplies',
    image: { url: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=500' },
    isActive: true,
  },
];

// Sample Products
const products = [
  // Electronics
  {
    name: 'Wireless Bluetooth Headphones',
    slug: 'wireless-bluetooth-headphones',
    description: 'Premium noise-canceling wireless headphones with 30-hour battery life. Features deep bass, crystal-clear highs, and comfortable over-ear cushions perfect for long listening sessions.',
    price: 149.99,
    comparePrice: 199.99,
    images: [
      { url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600' },
      { url: 'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=600' },
    ],
    category: 'Electronics',
    stock: 45,
    rating: 4.8,
    numReviews: 234,
    featured: true,
    isActive: true,
  },
  {
    name: 'Smart Watch Pro',
    slug: 'smart-watch-pro',
    description: 'Advanced fitness tracking smartwatch with heart rate monitor, GPS, sleep tracking, and 7-day battery life. Water-resistant up to 50 meters.',
    price: 299.99,
    comparePrice: 349.99,
    images: [
      { url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600' },
      { url: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=600' },
    ],
    category: 'Electronics',
    stock: 28,
    rating: 4.7,
    numReviews: 189,
    featured: true,
    isActive: true,
  },
  {
    name: 'Portable Bluetooth Speaker',
    slug: 'portable-bluetooth-speaker',
    description: 'Compact waterproof speaker with 360° sound, 20-hour playtime, and built-in microphone for calls. Perfect for outdoor adventures.',
    price: 79.99,
    comparePrice: 99.99,
    images: [
      { url: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600' },
    ],
    category: 'Electronics',
    stock: 67,
    rating: 4.5,
    numReviews: 156,
    featured: false,
    isActive: true,
  },
  {
    name: 'Wireless Charging Pad',
    slug: 'wireless-charging-pad',
    description: 'Fast wireless charger compatible with all Qi-enabled devices. Sleek minimalist design with LED indicator and anti-slip surface.',
    price: 34.99,
    comparePrice: 49.99,
    images: [
      { url: 'https://images.unsplash.com/photo-1591815302525-756a9bcc3425?w=600' },
    ],
    category: 'Electronics',
    stock: 120,
    rating: 4.4,
    numReviews: 98,
    featured: false,
    isActive: true,
  },
  {
    name: 'Mechanical Gaming Keyboard',
    slug: 'mechanical-gaming-keyboard',
    description: 'RGB backlit mechanical keyboard with blue switches, programmable macros, and aircraft-grade aluminum frame. N-key rollover for precise gaming.',
    price: 129.99,
    comparePrice: 159.99,
    images: [
      { url: 'https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=600' },
    ],
    category: 'Electronics',
    stock: 35,
    rating: 4.9,
    numReviews: 312,
    featured: true,
    isActive: true,
  },

  // Clothing
  {
    name: 'Classic Cotton T-Shirt',
    slug: 'classic-cotton-tshirt',
    description: 'Premium 100% organic cotton t-shirt with a relaxed fit. Pre-shrunk fabric, reinforced stitching, and available in multiple colors.',
    price: 29.99,
    comparePrice: 39.99,
    images: [
      { url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600' },
      { url: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600' },
    ],
    category: 'Clothing',
    stock: 200,
    rating: 4.6,
    numReviews: 445,
    featured: false,
    isActive: true,
  },
  {
    name: 'Slim Fit Denim Jeans',
    slug: 'slim-fit-denim-jeans',
    description: 'Modern slim fit jeans crafted from premium stretch denim. Classic 5-pocket design with comfortable mid-rise waist.',
    price: 79.99,
    comparePrice: 99.99,
    images: [
      { url: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600' },
    ],
    category: 'Clothing',
    stock: 85,
    rating: 4.5,
    numReviews: 267,
    featured: true,
    isActive: true,
  },
  {
    name: 'Cozy Hoodie Sweatshirt',
    slug: 'cozy-hoodie-sweatshirt',
    description: 'Ultra-soft fleece hoodie with kangaroo pocket and adjustable drawstring hood. Perfect for lounging or layering.',
    price: 59.99,
    comparePrice: 75.00,
    images: [
      { url: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600' },
    ],
    category: 'Clothing',
    stock: 150,
    rating: 4.8,
    numReviews: 389,
    featured: true,
    isActive: true,
  },
  {
    name: 'Leather Belt',
    slug: 'leather-belt',
    description: 'Genuine full-grain leather belt with brushed nickel buckle. Timeless design that complements both casual and formal attire.',
    price: 45.99,
    comparePrice: 60.00,
    images: [
      { url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600' },
    ],
    category: 'Clothing',
    stock: 75,
    rating: 4.7,
    numReviews: 134,
    featured: false,
    isActive: true,
  },

  // Home & Living
  {
    name: 'Minimalist Desk Lamp',
    slug: 'minimalist-desk-lamp',
    description: 'Modern LED desk lamp with adjustable brightness, color temperature control, and USB charging port. Sleek aluminum design.',
    price: 89.99,
    comparePrice: 119.99,
    images: [
      { url: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600' },
    ],
    category: 'Home & Living',
    stock: 42,
    rating: 4.6,
    numReviews: 178,
    featured: true,
    isActive: true,
  },
  {
    name: 'Ceramic Plant Pot Set',
    slug: 'ceramic-plant-pot-set',
    description: 'Set of 3 modern ceramic planters with bamboo saucers. Drainage holes included. Perfect for succulents and small plants.',
    price: 39.99,
    comparePrice: 55.00,
    images: [
      { url: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600' },
    ],
    category: 'Home & Living',
    stock: 60,
    rating: 4.8,
    numReviews: 223,
    featured: false,
    isActive: true,
  },
  {
    name: 'Scented Candle Collection',
    slug: 'scented-candle-collection',
    description: 'Luxury soy wax candles in 3 calming scents: Lavender, Vanilla, and Ocean Breeze. 45-hour burn time each. Hand-poured.',
    price: 44.99,
    comparePrice: 59.99,
    images: [
      { url: 'https://images.unsplash.com/photo-1602028915047-37269d1a73f7?w=600' },
    ],
    category: 'Home & Living',
    stock: 95,
    rating: 4.9,
    numReviews: 456,
    featured: true,
    isActive: true,
  },
  {
    name: 'Throw Blanket',
    slug: 'throw-blanket',
    description: 'Luxuriously soft knitted throw blanket made from premium acrylic. Machine washable, 50x60 inches. Perfect for cozy nights.',
    price: 49.99,
    comparePrice: 65.00,
    images: [
      { url: 'https://images.unsplash.com/photo-1580301762395-21ce84d00bc6?w=600' },
    ],
    category: 'Home & Living',
    stock: 80,
    rating: 4.7,
    numReviews: 289,
    featured: false,
    isActive: true,
  },
  {
    name: 'Wall Art Print Set',
    slug: 'wall-art-print-set',
    description: 'Set of 3 abstract minimalist art prints on premium matte paper. Ready to frame. Each print is 11x14 inches.',
    price: 34.99,
    comparePrice: 49.99,
    images: [
      { url: 'https://images.unsplash.com/photo-1513519245088-0e12902e35a6?w=600' },
    ],
    category: 'Home & Living',
    stock: 55,
    rating: 4.5,
    numReviews: 167,
    featured: false,
    isActive: true,
  },

  // Sports & Outdoors
  {
    name: 'Yoga Mat Premium',
    slug: 'yoga-mat-premium',
    description: 'Extra thick 6mm eco-friendly yoga mat with alignment lines. Non-slip surface, includes carrying strap. 72x24 inches.',
    price: 49.99,
    comparePrice: 69.99,
    images: [
      { url: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600' },
    ],
    category: 'Sports & Outdoors',
    stock: 100,
    rating: 4.8,
    numReviews: 534,
    featured: true,
    isActive: true,
  },
  {
    name: 'Stainless Steel Water Bottle',
    slug: 'stainless-steel-water-bottle',
    description: 'Double-wall vacuum insulated bottle keeps drinks cold 24hrs or hot 12hrs. BPA-free, 32oz capacity with leak-proof lid.',
    price: 29.99,
    comparePrice: 39.99,
    images: [
      { url: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600' },
    ],
    category: 'Sports & Outdoors',
    stock: 180,
    rating: 4.7,
    numReviews: 678,
    featured: false,
    isActive: true,
  },
  {
    name: 'Resistance Bands Set',
    slug: 'resistance-bands-set',
    description: 'Complete set of 5 resistance bands with different strength levels. Includes door anchor, handles, and ankle straps.',
    price: 24.99,
    comparePrice: 34.99,
    images: [
      { url: 'https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=600' },
    ],
    category: 'Sports & Outdoors',
    stock: 145,
    rating: 4.6,
    numReviews: 423,
    featured: false,
    isActive: true,
  },

  // Beauty & Health
  {
    name: 'Vitamin C Serum',
    slug: 'vitamin-c-serum',
    description: 'Brightening facial serum with 20% Vitamin C, Hyaluronic Acid, and Vitamin E. Reduces dark spots and boosts collagen. 1oz.',
    price: 28.99,
    comparePrice: 39.99,
    images: [
      { url: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600' },
    ],
    category: 'Beauty & Health',
    stock: 90,
    rating: 4.8,
    numReviews: 567,
    featured: true,
    isActive: true,
  },
  {
    name: 'Natural Lip Balm Set',
    slug: 'natural-lip-balm-set',
    description: 'Organic lip balm trio with Shea Butter, Coconut Oil, and Beeswax. Flavors: Honey, Mint, and Vanilla. Cruelty-free.',
    price: 12.99,
    comparePrice: 18.00,
    images: [
      { url: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=600' },
    ],
    category: 'Beauty & Health',
    stock: 200,
    rating: 4.5,
    numReviews: 234,
    featured: false,
    isActive: true,
  },
  {
    name: 'Jade Facial Roller',
    slug: 'jade-facial-roller',
    description: 'Authentic jade stone facial roller and gua sha set. Promotes lymphatic drainage, reduces puffiness, and improves skin elasticity.',
    price: 24.99,
    comparePrice: 35.00,
    images: [
      { url: 'https://images.unsplash.com/photo-1590439471364-192aa70c0b53?w=600' },
    ],
    category: 'Beauty & Health',
    stock: 65,
    rating: 4.6,
    numReviews: 345,
    featured: true,
    isActive: true,
  },

  // Books & Stationery
  {
    name: 'Leather Journal Notebook',
    slug: 'leather-journal-notebook',
    description: 'Handcrafted genuine leather journal with 200 pages of acid-free paper. Includes ribbon bookmark and elastic closure.',
    price: 32.99,
    comparePrice: 45.00,
    images: [
      { url: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=600' },
    ],
    category: 'Books & Stationery',
    stock: 70,
    rating: 4.9,
    numReviews: 289,
    featured: true,
    isActive: true,
  },
  {
    name: 'Fineliner Pen Set',
    slug: 'fineliner-pen-set',
    description: 'Set of 24 fine tip colored pens with 0.4mm tips. Ideal for bullet journaling, sketching, and detailed coloring. Water-based ink.',
    price: 18.99,
    comparePrice: 24.99,
    images: [
      { url: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=600' },
    ],
    category: 'Books & Stationery',
    stock: 110,
    rating: 4.7,
    numReviews: 198,
    featured: false,
    isActive: true,
  },
];

// Sample Users
const users = [
  {
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'admin123',
    role: 'admin',
    phone: '555-0100',
    address: {
      street: '123 Admin Street',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      country: 'United States',
    },
  },
  {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'password123',
    role: 'user',
    phone: '555-0101',
    address: {
      street: '456 User Avenue',
      city: 'Los Angeles',
      state: 'CA',
      zipCode: '90001',
      country: 'United States',
    },
  },
  {
    name: 'Jane Smith',
    email: 'jane@example.com',
    password: 'password123',
    role: 'user',
    phone: '555-0102',
    address: {
      street: '789 Customer Blvd',
      city: 'Chicago',
      state: 'IL',
      zipCode: '60601',
      country: 'United States',
    },
  },
];

// Seed Database
const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Category.deleteMany({});
    await Product.deleteMany({});

    // Create Users
    // NOTE: Don't hash password here - the User model's pre('save') middleware will hash it
    console.log('👤 Creating users...');
    const createdUsers = [];
    for (const user of users) {
      const newUser = await User.create(user);
      createdUsers.push(newUser);
      console.log(`   ✅ ${user.email} (${user.role})`);
    }

    // Create Categories
    console.log('📁 Creating categories...');
    const createdCategories = {};
    for (const category of categories) {
      const newCategory = await Category.create(category);
      createdCategories[category.name] = newCategory._id;
      console.log(`   ✅ ${category.name}`);
    }

    // Create Products
    console.log('📦 Creating products...');
    for (const product of products) {
      await Product.create({
        ...product,
        category: createdCategories[product.category],
      });
      console.log(`   ✅ ${product.name}`);
    }

    console.log('\n🎉 Database seeded successfully!\n');
    console.log('📧 Login Credentials:');
    console.log('   Admin: admin@example.com / admin123');
    console.log('   User:  john@example.com / password123');
    console.log('   User:  jane@example.com / password123\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run seeder
seedDatabase();