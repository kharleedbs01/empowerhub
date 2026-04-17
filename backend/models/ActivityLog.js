const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  action: {
    type: String,
    required: true,
    enum: [
      'login',
      'logout',
      'register',
      'view_program',
      'apply_program',
      'view_dashboard',
      'view_applications',
      'profile_update',
      'ai_chat',
      'search_programs',
      'password_reset_request',
      'password_reset_complete',
      'admin_reset_password',
      'admin_view_users',
      'admin_create_program',
      'admin_edit_program',
      'admin_delete_program',
      'admin_review_application',
      'admin_post_announcement',
    ]
  },
  description: {
    type: String,
    trim: true
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  ipAddress: {
    type: String,
    trim: true
  },
  userAgent: {
    type: String,
    trim: true
  },
  sessionId: {
    type: String,
    trim: true
  }
}, { timestamps: true });

// Index for fast querying
activityLogSchema.index({ userId: 1, createdAt: -1 });
activityLogSchema.index({ action: 1 });
activityLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
