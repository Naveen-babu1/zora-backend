import express from 'express';
import {
  getProducts,
  getProduct,
  getProductBySlug,
  getProductById,
  getRelatedProducts,
  getAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleProductStatus,
} from '../controllers/productController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/', getProducts);
router.get('/slug/:slug', getProductBySlug);
router.get('/id/:id', getProductById);
router.get('/:slugOrId', getProduct);
router.get('/:id/related', getRelatedProducts);

// Admin routes (must be authenticated + admin role)
router.get('/admin/all', protect, admin, getAdminProducts);
router.post('/', protect, admin, createProduct);
router.put('/:id', protect, admin, updateProduct);
router.delete('/:id', protect, admin, deleteProduct);
router.patch('/:id/toggle', protect, admin, toggleProductStatus);

export default router;