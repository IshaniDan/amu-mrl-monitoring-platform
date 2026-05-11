const express = require('express');
const Product = require('../models/Product');
const Alert = require('../models/Alert');
const { protect, authorize } = require('../middleware/auth');
const { validateMRL, getSafeMRL } = require('../utils/mrlValidator');
const router = express.Router();

// GET /api/products — list products with filters
router.get('/', protect, async (req, res) => {
  try {
    const { status, region, animalType, productType, antimicrobial, search, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (req.user.role === 'farmer') {
      filter.farmerId = req.user._id;
    }
    if (status) filter.safetyStatus = status;
    if (region) filter.region = region;
    if (animalType) filter.animalType = animalType;
    if (productType) filter.productType = productType;
    if (antimicrobial) filter.antimicrobialUsed = antimicrobial;
    if (search) {
      filter.$or = [
        { productId: { $regex: search, $options: 'i' } },
        { farmerName: { $regex: search, $options: 'i' } },
        { antimicrobialUsed: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const products = await Product.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Product.countDocuments(filter);

    res.json({
      products,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit))
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/products/:id — single product
router.get('/:id', protect, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/products — create product (farmer)
router.post('/', protect, authorize('farmer', 'admin'), async (req, res) => {
  try {
    const data = req.body;
    data.farmerId = req.user._id;
    data.farmerName = req.user.name;

    // Auto-assign MRL threshold from reference data
    if (data.antimicrobialUsed && data.productType) {
      const safeMRL = getSafeMRL(data.antimicrobialUsed, data.productType);
      if (safeMRL !== null) {
        data.safeMRLThreshold = safeMRL;
      }
    }

    // Generate product ID
    const count = await Product.countDocuments();
    data.productId = `PRD-${String(count + 1).padStart(5, '0')}`;

    const product = await Product.create(data);
    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/products/:id/lab-result — submit lab result (lab)
router.put('/:id/lab-result', protect, authorize('lab', 'admin'), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const { labResultMRL, testDate, notes } = req.body;
    product.labResultMRL = labResultMRL;
    product.labId = req.user._id;
    product.labName = req.user.name;
    product.testDate = testDate || new Date();
    if (notes) product.notes = notes;

    // Save triggers pre-save hook that auto-validates MRL
    await product.save();

    // Create alert if unsafe
    if (product.safetyStatus === 'unsafe') {
      await Alert.create({
        productId: product.productId,
        productRef: product._id,
        type: 'unsafe_product',
        message: `UNSAFE PRODUCT DETECTED: ${product.productId} (${product.productType}) from ${product.farmerName}. Residue level ${labResultMRL} µg/kg exceeds safe MRL ${product.safeMRLThreshold} µg/kg. Product is BLOCKED from market.`,
        severity: 'critical',
        recipientRole: 'authority',
        farmerName: product.farmerName,
        region: product.region,
        antimicrobial: product.antimicrobialUsed
      });

      // Check for repeated violations
      const violationCount = await Product.countDocuments({
        farmerId: product.farmerId,
        safetyStatus: 'unsafe'
      });
      if (violationCount >= 3) {
        await Alert.create({
          productId: product.productId,
          productRef: product._id,
          type: 'repeated_violation',
          message: `REPEATED VIOLATION: Farmer "${product.farmerName}" has ${violationCount} unsafe products. Immediate inspection recommended.`,
          severity: 'critical',
          recipientRole: 'admin',
          farmerName: product.farmerName,
          region: product.region
        });
      }
    }

    const validation = validateMRL(product.labResultMRL, product.safeMRLThreshold);
    res.json({ product, validation });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/products/:id/verify — authority verification
router.put('/:id/verify', protect, authorize('authority', 'admin'), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    product.verifiedBy = req.user._id;
    product.verifiedAt = new Date();
    await product.save();

    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/products/:id
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Product deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
