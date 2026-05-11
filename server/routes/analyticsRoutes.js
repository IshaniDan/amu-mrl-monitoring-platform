const express = require('express');
const Product = require('../models/Product');
const User = require('../models/User');
const Alert = require('../models/Alert');
const { protect } = require('../middleware/auth');
const { getAntimicrobialList, getMRLReference } = require('../utils/mrlValidator');
const router = express.Router();

router.get('/overview', protect, async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments();
    const safeProducts = await Product.countDocuments({ safetyStatus: 'safe' });
    const unsafeProducts = await Product.countDocuments({ safetyStatus: 'unsafe' });
    const pendingProducts = await Product.countDocuments({ safetyStatus: 'pending' });
    const totalFarmers = await User.countDocuments({ role: 'farmer' });
    const totalLabs = await User.countDocuments({ role: 'lab' });
    const activeAlerts = await Alert.countDocuments({ isRead: false });
    const complianceRate = totalProducts > 0 ? Math.round((safeProducts / (safeProducts + unsafeProducts)) * 100) || 0 : 0;
    res.json({ totalProducts, safeProducts, unsafeProducts, pendingProducts, totalFarmers, totalLabs, activeAlerts, complianceRate });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.get('/amu-trends', protect, async (req, res) => {
  try {
    const trends = await Product.aggregate([
      { $group: { _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' }, status: '$safetyStatus' }, count: { $sum: 1 } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);
    const monthlyData = {};
    trends.forEach(t => {
      const key = `${t._id.year}-${String(t._id.month).padStart(2, '0')}`;
      if (!monthlyData[key]) monthlyData[key] = { month: key, safe: 0, unsafe: 0, pending: 0 };
      monthlyData[key][t._id.status] = t.count;
    });
    res.json(Object.values(monthlyData));
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.get('/by-region', protect, async (req, res) => {
  try {
    const data = await Product.aggregate([
      { $group: { _id: '$region', total: { $sum: 1 }, safe: { $sum: { $cond: [{ $eq: ['$safetyStatus', 'safe'] }, 1, 0] } }, unsafe: { $sum: { $cond: [{ $eq: ['$safetyStatus', 'unsafe'] }, 1, 0] } } } },
      { $sort: { unsafe: -1 } }
    ]);
    res.json(data);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.get('/by-antimicrobial', protect, async (req, res) => {
  try {
    const data = await Product.aggregate([
      { $group: { _id: '$antimicrobialUsed', total: { $sum: 1 }, violations: { $sum: { $cond: [{ $eq: ['$safetyStatus', 'unsafe'] }, 1, 0] } }, avgResidue: { $avg: '$labResultMRL' } } },
      { $sort: { violations: -1 } }
    ]);
    res.json(data);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.get('/by-product-type', protect, async (req, res) => {
  try {
    const data = await Product.aggregate([
      { $group: { _id: '$productType', total: { $sum: 1 }, safe: { $sum: { $cond: [{ $eq: ['$safetyStatus', 'safe'] }, 1, 0] } }, unsafe: { $sum: { $cond: [{ $eq: ['$safetyStatus', 'unsafe'] }, 1, 0] } } } },
      { $sort: { total: -1 } }
    ]);
    res.json(data);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.get('/risk-indicators', protect, async (req, res) => {
  try {
    const highRiskFarmers = await Product.aggregate([
      { $match: { safetyStatus: 'unsafe' } },
      { $group: { _id: '$farmerName', violations: { $sum: 1 }, region: { $first: '$region' } } },
      { $match: { violations: { $gte: 2 } } },
      { $sort: { violations: -1 } },
      { $limit: 10 }
    ]);
    const highRiskRegions = await Product.aggregate([
      { $group: { _id: '$region', total: { $sum: 1 }, violations: { $sum: { $cond: [{ $eq: ['$safetyStatus', 'unsafe'] }, 1, 0] } } } },
      { $addFields: { violationRate: { $cond: [{ $eq: ['$total', 0] }, 0, { $divide: ['$violations', '$total'] }] } } },
      { $match: { violationRate: { $gt: 0.2 } } },
      { $sort: { violationRate: -1 } }
    ]);
    res.json({ highRiskFarmers, highRiskRegions });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.get('/mrl-reference', protect, (req, res) => {
  res.json({ antimicrobials: getAntimicrobialList(), reference: getMRLReference() });
});

module.exports = router;
