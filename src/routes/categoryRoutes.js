import express from 'express';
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

export default router;