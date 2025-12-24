import express from 'express';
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

export default router;