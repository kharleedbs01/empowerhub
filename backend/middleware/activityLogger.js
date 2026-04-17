const ActivityLog = require('../models/ActivityLog');

/**
 * Logs a user activity to the database
 */
const logActivity = async ({ userId, action, description, metadata = {}, req }) => {
  try {
    const ipAddress = req
      ? (req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown')
      : 'system';
    const userAgent = req ? req.headers['user-agent'] : 'system';

    await ActivityLog.create({
      userId,
      action,
      description,
      metadata,
      ipAddress,
      userAgent
    });
  } catch (err) {
    // Never crash the main request because of logging
    console.error('Activity log error:', err.message);
  }
};

/**
 * Express middleware — auto-logs page views for authenticated routes
 * Usage: router.get('/path', protect, trackActivity('view_dashboard', 'Viewed dashboard'), handler)
 */
const trackActivity = (action, description, getMetadata) => {
  return async (req, res, next) => {
    // Run after response is sent so we don't slow down the request
    res.on('finish', async () => {
      if (res.statusCode < 400 && req.user) {
        const metadata = getMetadata ? getMetadata(req) : {};
        await logActivity({ userId: req.user._id, action, description, metadata, req });
      }
    });
    next();
  };
};

module.exports = { logActivity, trackActivity };
