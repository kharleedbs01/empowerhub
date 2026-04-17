const express = require('express');
const router = express.Router();
const ActivityLog = require('../models/ActivityLog');
const { protect, adminOnly } = require('../middleware/auth');
const { logActivity } = require('../middleware/activityLogger');

// GET /api/activity - admin gets all, user gets own
router.get('/', protect, async (req, res) => {
  try {
    const { userId, action, limit = 50, page = 1 } = req.query;
    const filter = {};

    if (req.user.role !== 'admin') {
      filter.userId = req.user._id; // users only see their own
    } else if (userId) {
      filter.userId = userId;
    }

    if (action) filter.action = action;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await ActivityLog.countDocuments(filter);
    const logs = await ActivityLog.find(filter)
      .populate('userId', 'name email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({ logs, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching activity logs', error: error.message });
  }
});

// GET /api/activity/stats - admin only summary stats
router.get('/stats', protect, adminOnly, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [totalLogs, todayLogs, loginsToday, activeUsersWeek, actionBreakdown] = await Promise.all([
      ActivityLog.countDocuments(),
      ActivityLog.countDocuments({ createdAt: { $gte: today } }),
      ActivityLog.countDocuments({ action: 'login', createdAt: { $gte: today } }),
      ActivityLog.distinct('userId', { createdAt: { $gte: weekAgo } }),
      ActivityLog.aggregate([
        { $group: { _id: '$action', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 }
      ])
    ]);

    // Activity over last 7 days
    const dailyActivity = await ActivityLog.aggregate([
      { $match: { createdAt: { $gte: weekAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      totalLogs,
      todayLogs,
      loginsToday,
      activeUsersThisWeek: activeUsersWeek.length,
      actionBreakdown,
      dailyActivity
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching stats', error: error.message });
  }
});

// POST /api/activity - frontend logs client-side events
router.post('/', protect, async (req, res) => {
  try {
    const { action, description, metadata } = req.body;
    if (!action) return res.status(400).json({ message: 'Action is required' });

    await logActivity({ userId: req.user._id, action, description, metadata, req });
    res.json({ message: 'Activity logged' });
  } catch (error) {
    res.status(500).json({ message: 'Error logging activity', error: error.message });
  }
});

module.exports = router;
