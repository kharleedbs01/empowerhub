const express = require('express');
const router = express.Router();
const Application = require('../models/Application');
const Program = require('../models/Program');
const { protect, adminOnly } = require('../middleware/auth');
const { logActivity } = require('../middleware/activityLogger');

// POST /api/applications
router.post('/', protect, async (req, res) => {
  try {
    const { programId, motivation, experience } = req.body;
    if (!programId) return res.status(400).json({ message: 'Program ID is required' });

    const program = await Program.findById(programId);
    if (!program) return res.status(404).json({ message: 'Program not found' });
    if (!program.isActive) return res.status(400).json({ message: 'This program is no longer accepting applications' });
    if (new Date(program.deadline) < new Date()) return res.status(400).json({ message: 'Application deadline has passed' });

    const existingApp = await Application.findOne({ userId: req.user._id, programId });
    if (existingApp) return res.status(400).json({ message: 'You have already applied for this program' });

    const application = await Application.create({ userId: req.user._id, programId, motivation, experience, dateApplied: new Date() });
    await application.populate(['userId', 'programId']);

    await logActivity({ userId: req.user._id, action: 'apply_program', description: `Applied for: ${program.title}`, metadata: { programId: program._id, programTitle: program.title }, req });

    res.status(201).json({ message: 'Application submitted successfully', application });
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ message: 'You have already applied for this program' });
    res.status(500).json({ message: 'Error submitting application', error: error.message });
  }
});

// GET /api/applications
router.get('/', protect, async (req, res) => {
  try {
    let filter = {};
    if (req.user.role !== 'admin') filter.userId = req.user._id;

    const { status, programId } = req.query;
    if (status) filter.status = status;
    if (programId) filter.programId = programId;

    const applications = await Application.find(filter)
      .populate('userId', 'name email phone state')
      .populate('programId', 'title category deadline')
      .sort({ dateApplied: -1 });

    if (req.user.role !== 'admin') {
      await logActivity({ userId: req.user._id, action: 'view_applications', description: 'Viewed own applications', req });
    }

    res.json({ applications, count: applications.length });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching applications', error: error.message });
  }
});

// GET /api/applications/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('userId', 'name email phone state lga')
      .populate('programId', 'title description category deadline');

    if (!application) return res.status(404).json({ message: 'Application not found' });
    if (req.user.role !== 'admin' && application.userId._id.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Access denied' });

    res.json({ application });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching application', error: error.message });
  }
});

// PUT /api/applications/:id (admin approve/reject)
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const { status, adminNote } = req.body;
    if (!['approved', 'rejected', 'pending'].includes(status))
      return res.status(400).json({ message: 'Invalid status' });

    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status, adminNote, reviewedBy: req.user._id, reviewedAt: new Date() },
      { new: true }
    ).populate('userId', 'name email').populate('programId', 'title');

    if (!application) return res.status(404).json({ message: 'Application not found' });

    await logActivity({ userId: req.user._id, action: 'admin_review_application', description: `${status} application from ${application.userId?.name} for ${application.programId?.title}`, metadata: { applicationId: application._id, status, applicantName: application.userId?.name }, req });

    res.json({ message: `Application ${status} successfully`, application });
  } catch (error) {
    res.status(500).json({ message: 'Error updating application', error: error.message });
  }
});

module.exports = router;
