const mongoose = require('mongoose');

const programSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Program title is required'],
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true
  },
  requirements: {
    type: String,
    required: [true, 'Requirements are required'],
    trim: true
  },
  category: {
    type: String,
    enum: ['Youth Empowerment', 'Skill Acquisition', 'Job Opportunity', 'Entrepreneurship', 'Education', 'Agriculture'],
    default: 'Youth Empowerment'
  },
  deadline: {
    type: Date,
    required: [true, 'Application deadline is required']
  },
  slots: {
    type: Number,
    default: 100
  },
  location: {
    type: String,
    trim: true
  },
  duration: {
    type: String,
    trim: true
  },
  benefits: {
    type: String,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, { timestamps: true });

module.exports = mongoose.model('Program', programSchema);
