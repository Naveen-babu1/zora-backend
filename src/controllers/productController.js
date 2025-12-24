import asyncHandler from 'express-async-handler';
import Product from '../models/Product.js';
import mongoose from 'mongoose';

// @desc    Get all products (with filters, search, pagination)
// @route   GET /api/products
// @access  Public
export const getProducts = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 12,
    sort = '-createdAt',
    category,
    search,
    minPrice,
    maxPrice,
    featured,
    rating,
  } = req.query;

  const query = { isActive: true };

  // Category filter
  if (category) {
    query.category = category;
  }

  // Search filter
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  // Price range filter
  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }

  // Featured filter
  if (featured === 'true') {
    query.featured = true;
  }

  // Rating filter
  if (rating) {
    query.rating = { $gte: Number(rating) };
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [products, total] = await Promise.all([
    Product.find(query)
      .populate('category', 'name slug')
      .sort(sort)
      .skip(skip)
      .limit(Number(limit)),
    Product.countDocuments(query),
  ]);

  res.json({
    success: true,
    count: products.length,
    total,
    pages: Math.ceil(total / Number(limit)),
    page: Number(page),
    products,
  });
});

// @desc    Get single product by slug OR id
// @route   GET /api/products/:slugOrId
// @access  Public
export const getProduct = asyncHandler(async (req, res) => {
  const { slugOrId } = req.params;
  
  let product;

  // Check if it's a valid MongoDB ObjectId
  if (mongoose.Types.ObjectId.isValid(slugOrId)) {
    product = await Product.findById(slugOrId).populate('category', 'name slug');
  }
  
  // If not found by ID, try finding by slug
  if (!product) {
    product = await Product.findOne({ slug: slugOrId, isActive: true }).populate('category', 'name slug');
  }

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  res.json({
    success: true,
    product,
  });
});

// @desc    Get product by slug
// @route   GET /api/products/slug/:slug
// @access  Public
export const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ 
    slug: req.params.slug, 
    isActive: true 
  }).populate('category', 'name slug');

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  res.json({
    success: true,
    product,
  });
});

// @desc    Get product by ID
// @route   GET /api/products/id/:id
// @access  Public
export const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('category', 'name slug');

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  res.json({
    success: true,
    product,
  });
});

// @desc    Get related products
// @route   GET /api/products/:id/related
// @access  Public
export const getRelatedProducts = asyncHandler(async (req, res) => {
  const { limit = 4 } = req.query;
  
  const product = await Product.findById(req.params.id);
  
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const relatedProducts = await Product.find({
    _id: { $ne: product._id },
    category: product.category,
    isActive: true,
  })
    .populate('category', 'name slug')
    .limit(Number(limit));

  res.json({
    success: true,
    products: relatedProducts,
  });
});

// @desc    Get all products for admin
// @route   GET /api/products/admin/all
// @access  Private/Admin
export const getAdminProducts = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, search, category, status } = req.query;

  const query = {};

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  if (category) {
    query.category = category;
  }

  if (status === 'active') {
    query.isActive = true;
  } else if (status === 'inactive') {
    query.isActive = false;
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [products, total] = await Promise.all([
    Product.find(query)
      .populate('category', 'name slug')
      .sort('-createdAt')
      .skip(skip)
      .limit(Number(limit)),
    Product.countDocuments(query),
  ]);

  res.json({
    success: true,
    count: products.length,
    total,
    pages: Math.ceil(total / Number(limit)),
    page: Number(page),
    products,
  });
});

// @desc    Create product
// @route   POST /api/products
// @access  Private/Admin
export const createProduct = asyncHandler(async (req, res) => {
  const {
    name,
    description,
    price,
    comparePrice,
    images,
    category,
    stock,
    featured,
    isActive,
  } = req.body;

  // Generate slug from name
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');

  // Check if slug already exists
  const existingProduct = await Product.findOne({ slug });
  const finalSlug = existingProduct 
    ? `${slug}-${Date.now()}` 
    : slug;

  const product = await Product.create({
    name,
    slug: finalSlug,
    description,
    price,
    comparePrice,
    images,
    category,
    stock: stock || 0,
    featured: featured || false,
    isActive: isActive !== undefined ? isActive : true,
  });

  const populatedProduct = await Product.findById(product._id).populate('category', 'name slug');

  res.status(201).json({
    success: true,
    product: populatedProduct,
  });
});

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Admin
export const updateProduct = asyncHandler(async (req, res) => {
  let product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // If name is being updated, update slug too
  if (req.body.name && req.body.name !== product.name) {
    const slug = req.body.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
    
    const existingProduct = await Product.findOne({ slug, _id: { $ne: product._id } });
    req.body.slug = existingProduct ? `${slug}-${Date.now()}` : slug;
  }

  product = await Product.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  ).populate('category', 'name slug');

  res.json({
    success: true,
    product,
  });
});

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Admin
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  await product.deleteOne();

  res.json({
    success: true,
    message: 'Product deleted successfully',
  });
});

// @desc    Toggle product status
// @route   PATCH /api/products/:id/toggle
// @access  Private/Admin
export const toggleProductStatus = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  product.isActive = !product.isActive;
  await product.save();

  res.json({
    success: true,
    product,
  });
});