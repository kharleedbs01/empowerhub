const express = require('express');
const router = express.Router();
const Program = require('../models/Program');
const { protect, adminOnly } = require('../middleware/auth');
const { logActivity } = require('../middleware/activityLogger');

// GET /api/programs
router.get('/', async (req, res) => {
  try {
    const { category, active } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (active !== undefined) filter.isActive = active === 'true';

    const programs = await Program.find(filter).populate('createdBy', 'name email').sort({ createdAt: -1 });
    res.json({ programs, count: programs.length });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching programs', error: error.message });
  }
});

// GET /api/programs/:id
router.get('/:id', async (req, res) => {
  try {
    const program = await Program.findById(req.params.id).populate('createdBy', 'name email');
    if (!program) return res.status(404).json({ message: 'Program not found' });

    // Log view if user is authenticated (req.user set by optional auth)
    if (req.user) {
      await logActivity({ userId: req.user._id, action: 'view_program', description: `Viewed program: ${program.title}`, metadata: { programId: program._id, programTitle: program.title }, req });
    }
    res.json({ program });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching program', error: error.message });
  }
});

// POST /api/programs
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { title, description, requirements, category, deadline, slots, location, duration, benefits } = req.body;
    if (!title || !description || !requirements || !deadline)
      return res.status(400).json({ message: 'Title, description, requirements and deadline are required' });

    const program = await Program.create({ title, description, requirements, category, deadline, slots, location, duration, benefits, createdBy: req.user._id });

    await logActivity({ userId: req.user._id, action: 'admin_create_program', description: `Created program: ${program.title}`, metadata: { programId: program._id, programTitle: program.title }, req });

    res.status(201).json({ message: 'Program created successfully', program });
  } catch (error) {
    res.status(500).json({ message: 'Error creating program', error: error.message });
  }
});

// PUT /api/programs/:id
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const program = await Program.findByIdAndUpdate(req.params.id, { ...req.body }, { new: true, runValidators: true });
    if (!program) return res.status(404).json({ message: 'Program not found' });

    await logActivity({ userId: req.user._id, action: 'admin_edit_program', description: `Edited program: ${program.title}`, metadata: { programId: program._id }, req });

    res.json({ message: 'Program updated successfully', program });
  } catch (error) {
    res.status(500).json({ message: 'Error updating program', error: error.message });
  }
});

// DELETE /api/programs/:id
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const program = await Program.findByIdAndDelete(req.params.id);
    if (!program) return res.status(404).json({ message: 'Program not found' });

    await logActivity({ userId: req.user._id, action: 'admin_delete_program', description: `Deleted program: ${program.title}`, metadata: { programTitle: program.title }, req });

    res.json({ message: 'Program deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting program', error: error.message });
  }
});

module.exports = router;
