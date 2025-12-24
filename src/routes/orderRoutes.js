import express from 'express';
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

export default router;