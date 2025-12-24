// FILE: server/setup.js
// Run with: node setup.js

import fs from 'fs';
import path from 'path';

const files = {
  // ===== CONFIG =====
  'src/config/db.js': `import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(\`✅ MongoDB Connected: \${conn.connection.host}\`);
  } catch (error) {
    console.error(\`❌ Error: \${error.message}\`);
    process.exit(1);
  }
};

export default connectDB;`,

  // ===== MODELS =====
  'src/models/User.js': `import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6, select: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  phone: String,
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model('User', userSchema);`,

  'src/models/Category.js': `import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  slug: { type: String, unique: true, lowercase: true },
  description: String,
  isActive: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } });

categorySchema.pre('save', function(next) {
  if (this.isModified('name')) {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  }
  next();
});

categorySchema.virtual('productCount', {
  ref: 'Product', localField: '_id', foreignField: 'category', count: true
});

export default mongoose.model('Category', categorySchema);`,

  'src/models/Product.js': `import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, unique: true, lowercase: true },
  description: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  comparePrice: { type: Number, min: 0 },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  stock: { type: Number, required: true, min: 0, default: 0 },
  images: [{ public_id: String, url: String }],
  featured: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  sold: { type: Number, default: 0 },
}, { timestamps: true });

productSchema.pre('save', function(next) {
  if (this.isModified('name')) {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  }
  next();
});

export default mongoose.model('Product', productSchema);`,

  'src/models/Cart.js': `import mongoose from 'mongoose';

const cartSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    price: { type: Number, required: true },
  }],
  totalItems: { type: Number, default: 0 },
  totalPrice: { type: Number, default: 0 },
}, { timestamps: true });

cartSchema.pre('save', function(next) {
  this.totalItems = this.items.reduce((sum, item) => sum + item.quantity, 0);
  this.totalPrice = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  next();
});

export default mongoose.model('Cart', cartSchema);`,

  'src/models/Order.js': `import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  orderNumber: { type: String, unique: true },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: String, image: String, price: Number, quantity: Number
  }],
  shippingAddress: {
    fullName: String, email: String, phone: String,
    street: String, city: String, state: String, zipCode: String, country: String
  },
  paymentMethod: { type: String, default: 'card' },
  subtotal: { type: Number, required: true },
  shippingPrice: { type: Number, default: 0 },
  taxPrice: { type: Number, default: 0 },
  totalPrice: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'], default: 'pending' },
  isPaid: { type: Boolean, default: false },
  paidAt: Date,
  isDelivered: { type: Boolean, default: false },
  deliveredAt: Date,
}, { timestamps: true });

orderSchema.pre('save', async function(next) {
  if (!this.orderNumber) {
    const count = await mongoose.model('Order').countDocuments();
    this.orderNumber = \`ORD-\${Date.now()}-\${(count + 1).toString().padStart(5, '0')}\`;
  }
  next();
});

export default mongoose.model('Order', orderSchema);`,

  // ===== MIDDLEWARE =====
  'src/middleware/auth.js': `import jwt from 'jsonwebtoken';
import asyncHandler from 'express-async-handler';
import User from '../models/User.js';

export const protect = asyncHandler(async (req, res, next) => {
  let token;
  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies?.token) {
    token = req.cookies.token;
  }

  if (!token) {
    res.status(401);
    throw new Error('Not authorized, no token');
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) {
      res.status(401);
      throw new Error('User not found');
    }
    next();
  } catch (error) {
    res.status(401);
    throw new Error('Not authorized');
  }
});

export const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403);
    throw new Error('Not authorized as admin');
  }
};`,

  'src/middleware/errorHandler.js': `export const notFound = (req, res, next) => {
  const error = new Error(\`Not Found - \${req.originalUrl}\`);
  res.status(404);
  next(error);
};

export const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message;

  if (err.name === 'CastError') { statusCode = 404; message = 'Resource not found'; }
  if (err.code === 11000) { statusCode = 400; message = \`\${Object.keys(err.keyValue)[0]} already exists\`; }
  if (err.name === 'ValidationError') { statusCode = 400; message = Object.values(err.errors).map(e => e.message).join(', '); }

  res.status(statusCode).json({ success: false, message, stack: process.env.NODE_ENV === 'production' ? null : err.stack });
};`,

  // ===== UTILS =====
  'src/utils/generateToken.js': `import jwt from 'jsonwebtoken';

export const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

export const sendTokenResponse = (user, statusCode, res) => {
  const token = generateToken(user._id);
  const cookieOptions = {
    expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  };

  res.status(statusCode).cookie('token', token, cookieOptions).json({
    success: true,
    token,
    user: { _id: user._id, name: user.name, email: user.email, role: user.role },
  });
};`,

  // ===== ROUTES =====
  'src/routes/authRoutes.js': `import express from 'express';
import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import { sendTokenResponse } from '../utils/generateToken.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const userExists = await User.findOne({ email });
  if (userExists) { res.status(400); throw new Error('User already exists'); }
  const user = await User.create({ name, email, password });
  sendTokenResponse(user, 201, res);
}));

router.post('/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) { res.status(401); throw new Error('Invalid credentials'); }
  sendTokenResponse(user, 200, res);
}));

router.post('/admin/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user || user.role !== 'admin' || !(await user.comparePassword(password))) { res.status(401); throw new Error('Invalid admin credentials'); }
  sendTokenResponse(user, 200, res);
}));

router.post('/logout', (req, res) => {
  res.cookie('token', 'none', { expires: new Date(Date.now() + 10 * 1000), httpOnly: true });
  res.json({ success: true, message: 'Logged out' });
});

router.get('/me', protect, asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
}));

router.put('/profile', protect, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const { name, email, phone } = req.body;
  user.name = name || user.name;
  user.email = email || user.email;
  user.phone = phone || user.phone;
  await user.save();
  res.json({ success: true, user });
}));

export default router;`,

  'src/routes/categoryRoutes.js': `import express from 'express';
import asyncHandler from 'express-async-handler';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

router.get('/', asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true }).populate('productCount').sort({ order: 1 });
  res.json({ success: true, categories });
}));

router.get('/admin/all', protect, admin, asyncHandler(async (req, res) => {
  const categories = await Category.find().populate('productCount').sort({ order: 1 });
  res.json({ success: true, categories });
}));

router.post('/', protect, admin, asyncHandler(async (req, res) => {
  const category = await Category.create(req.body);
  res.status(201).json({ success: true, category });
}));

router.put('/:id', protect, admin, asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!category) { res.status(404); throw new Error('Category not found'); }
  res.json({ success: true, category });
}));

router.delete('/:id', protect, admin, asyncHandler(async (req, res) => {
  const productCount = await Product.countDocuments({ category: req.params.id });
  if (productCount > 0) { res.status(400); throw new Error('Cannot delete category with products'); }
  await Category.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Category deleted' });
}));

router.patch('/:id/toggle', protect, admin, asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  category.isActive = !category.isActive;
  await category.save();
  res.json({ success: true, category });
}));

export default router;`,

  'src/routes/productRoutes.js': `import express from 'express';
import asyncHandler from 'express-async-handler';
import Product from '../models/Product.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

router.get('/', asyncHandler(async (req, res) => {
  const { page = 1, limit = 12, category, featured, sort = 'newest' } = req.query;
  const query = { isActive: true };
  if (category) query.category = category;
  if (featured === 'true') query.featured = true;

  let sortOption = { createdAt: -1 };
  if (sort === 'price_asc') sortOption = { price: 1 };
  if (sort === 'price_desc') sortOption = { price: -1 };

  const total = await Product.countDocuments(query);
  const products = await Product.find(query).populate('category', 'name slug').sort(sortOption).skip((page - 1) * limit).limit(parseInt(limit));
  res.json({ success: true, products, total, pages: Math.ceil(total / limit), page: parseInt(page) });
}));

router.get('/slug/:slug', asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug }).populate('category', 'name');
  if (!product) { res.status(404); throw new Error('Product not found'); }
  res.json({ success: true, product });
}));

router.get('/admin/all', protect, admin, asyncHandler(async (req, res) => {
  const products = await Product.find().populate('category', 'name').sort({ createdAt: -1 });
  res.json({ success: true, products, total: products.length });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('category', 'name');
  if (!product) { res.status(404); throw new Error('Product not found'); }
  res.json({ success: true, product });
}));

router.post('/', protect, admin, asyncHandler(async (req, res) => {
  const product = await Product.create(req.body);
  res.status(201).json({ success: true, product });
}));

router.put('/:id', protect, admin, asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!product) { res.status(404); throw new Error('Product not found'); }
  res.json({ success: true, product });
}));

router.delete('/:id', protect, admin, asyncHandler(async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Product deleted' });
}));

export default router;`,

  'src/routes/cartRoutes.js': `import express from 'express';
import asyncHandler from 'express-async-handler';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.get('/', asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id }).populate('items.product', 'name price images stock');
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });
  res.json({ success: true, cart });
}));

router.post('/add', asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const product = await Product.findById(productId);
  if (!product) { res.status(404); throw new Error('Product not found'); }
  if (product.stock < quantity) { res.status(400); throw new Error('Insufficient stock'); }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });

  const existingItem = cart.items.find(i => i.product.toString() === productId);
  if (existingItem) existingItem.quantity += quantity;
  else cart.items.push({ product: productId, quantity, price: product.price });

  await cart.save();
  cart = await Cart.findById(cart._id).populate('items.product', 'name price images stock');
  res.json({ success: true, cart });
}));

router.put('/update', asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;
  let cart = await Cart.findOne({ user: req.user._id });
  if (quantity <= 0) cart.items = cart.items.filter(i => i.product.toString() !== productId);
  else {
    const item = cart.items.find(i => i.product.toString() === productId);
    if (item) item.quantity = quantity;
  }
  await cart.save();
  cart = await Cart.findById(cart._id).populate('items.product', 'name price images stock');
  res.json({ success: true, cart });
}));

router.delete('/remove/:productId', asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id });
  cart.items = cart.items.filter(i => i.product.toString() !== req.params.productId);
  await cart.save();
  cart = await Cart.findById(cart._id).populate('items.product', 'name price images stock');
  res.json({ success: true, cart });
}));

router.delete('/clear', asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (cart) { cart.items = []; await cart.save(); }
  res.json({ success: true, message: 'Cart cleared' });
}));

export default router;`,

  'src/routes/orderRoutes.js': `import express from 'express';
import asyncHandler from 'express-async-handler';
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.post('/', asyncHandler(async (req, res) => {
  const { shippingAddress, paymentMethod } = req.body;
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  if (!cart || cart.items.length === 0) { res.status(400); throw new Error('Cart is empty'); }

  const orderItems = cart.items.map(item => ({
    product: item.product._id,
    name: item.product.name,
    image: item.product.images?.[0]?.url || '',
    price: item.product.price,
    quantity: item.quantity,
  }));

  const subtotal = cart.totalPrice;
  const shippingPrice = subtotal > 100 ? 0 : 10;
  const taxPrice = Math.round(subtotal * 0.08 * 100) / 100;
  const totalPrice = subtotal + shippingPrice + taxPrice;

  const order = await Order.create({
    user: req.user._id, items: orderItems, shippingAddress, paymentMethod,
    subtotal, shippingPrice, taxPrice, totalPrice, isPaid: true, paidAt: Date.now()
  });

  for (const item of cart.items) {
    await Product.findByIdAndUpdate(item.product._id, { $inc: { stock: -item.quantity, sold: item.quantity } });
  }
  cart.items = [];
  await cart.save();

  res.status(201).json({ success: true, order });
}));

router.get('/my-orders', asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, orders });
}));

router.get('/admin/all', admin, asyncHandler(async (req, res) => {
  const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
  const stats = await Order.aggregate([{ $group: { _id: null, totalRevenue: { $sum: '$totalPrice' }, totalOrders: { $sum: 1 }, avgOrderValue: { $avg: '$totalPrice' } } }]);
  res.json({ success: true, orders, stats: stats[0] || {} });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) { res.status(404); throw new Error('Order not found'); }
  res.json({ success: true, order });
}));

router.put('/:id/status', admin, asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) { res.status(404); throw new Error('Order not found'); }
  order.status = req.body.status;
  if (req.body.status === 'delivered') { order.isDelivered = true; order.deliveredAt = Date.now(); }
  await order.save();
  res.json({ success: true, order });
}));

export default router;`,

  'src/routes/userRoutes.js': `import express from 'express';
import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, admin, asyncHandler(async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json({ success: true, users });
}));

router.put('/:id', protect, admin, asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, user });
}));

router.delete('/:id', protect, admin, asyncHandler(async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'User deleted' });
}));

export default router;`,
};

// Create directories and files
console.log('🚀 Creating server files...\n');

for (const [filePath, content] of Object.entries(files)) {
  const fullPath = path.join(process.cwd(), filePath);
  const dir = path.dirname(fullPath);
  
  // Create directory if it doesn't exist
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  
  // Write file
  fs.writeFileSync(fullPath, content);
  console.log(`✅ Created: ${filePath}`);
}

console.log('\n🎉 All server files created successfully!');
console.log('\nNext steps:');
console.log('1. Make sure your .env file is configured');
console.log('2. Run: npm run dev');