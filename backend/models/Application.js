const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  programId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Program',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  dateApplied: {
    type: Date,
    default: Date.now
  },
  motivation: {
    type: String,
    trim: true,
    maxlength: 1000
  },
  experience: {
    type: String,
    trim: true
  },
  adminNote: {
    type: String,
    trim: true
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewedAt: {
    type: Date
  }
}, { timestamps: true });

// Unique constraint: one application per user per program
applicationSchema.index({ userId: 1, programId: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);
