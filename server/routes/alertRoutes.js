const express = require('express');
const Alert = require('../models/Alert');
const { protect } = require('../middleware/auth');
const router = express.Router();

// GET /api/alerts
router.get('/', protect, async (req, res) => {
  try {
    const { unreadOnly, limit = 50 } = req.query;
    const filter = {};

    if (req.user.role !== 'admin') {
      filter.$or = [
        { recipientRole: req.user.role },
        { recipientRole: 'all' }
      ];
    }
    if (unreadOnly === 'true') filter.isRead = false;

    const alerts = await Alert.find(filter)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    const unreadCount = await Alert.countDocuments({
      ...filter,
      isRead: false
    });

    res.json({ alerts, unreadCount });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/alerts/:id/read
router.put('/:id/read', protect, async (req, res) => {
  try {
    const alert = await Alert.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true }
    );
    res.json(alert);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/alerts/read-all
router.put('/read-all', protect, async (req, res) => {
  try {
    await Alert.updateMany(
      { recipientRole: { $in: [req.user.role, 'all'] }, isRead: false },
      { isRead: true }
    );
    res.json({ message: 'All alerts marked as read' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
