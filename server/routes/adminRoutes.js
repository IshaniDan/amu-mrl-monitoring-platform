const express = require('express');
const User = require('../models/User');
const Product = require('../models/Product');
const { protect, authorize } = require('../middleware/auth');
const router = express.Router();

router.get('/users', protect, authorize('admin'), async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.get('/stats', protect, authorize('admin'), async (req, res) => {
  try {
    const usersByRole = await User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]);
    const productsByStatus = await Product.aggregate([{ $group: { _id: '$safetyStatus', count: { $sum: 1 } } }]);
    const recentProducts = await Product.find().sort({ createdAt: -1 }).limit(10);
    res.json({ usersByRole, productsByStatus, recentProducts });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

module.exports = router;
