const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const User = require('../models/User');
const { generateToken, protect } = require('../middleware/auth');
const { logActivity } = require('../middleware/activityLogger');

// @route POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, state, lga } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ message: 'Name, email and password are required' });

    const userExists = await User.findOne({ email });
    if (userExists)
      return res.status(400).json({ message: 'User with this email already exists' });

    const user = await User.create({ name, email, password, phone, state, lga });
    const token = generateToken(user._id);

    await logActivity({ userId: user._id, action: 'register', description: `New user registered: ${user.name}`, metadata: { email: user.email, state: user.state }, req });

    res.status(201).json({
      message: 'Registration successful', token,
      user: { _id: user._id, name: user.name, email: user.email, role: user.role, phone: user.phone, state: user.state, lga: user.lga }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during registration', error: error.message });
  }
});

// @route POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: 'Email and password are required' });

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: 'Invalid email or password' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid email or password' });

    if (!user.isActive)
      return res.status(401).json({ message: 'Your account has been deactivated. Contact admin.' });

    const token = generateToken(user._id);
    await logActivity({ userId: user._id, action: 'login', description: 'User logged in', metadata: { role: user.role }, req });

    res.json({
      message: 'Login successful', token,
      user: { _id: user._id, name: user.name, email: user.email, role: user.role, phone: user.phone, state: user.state, lga: user.lga }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during login', error: error.message });
  }
});

// @route GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  res.json({ user: req.user });
});

// @route POST /api/auth/logout
router.post('/logout', protect, async (req, res) => {
  try {
    await logActivity({ userId: req.user._id, action: 'logout', description: 'User logged out', req });
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.json({ message: 'If an account with that email exists, a reset link has been sent.' });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');

    user.passwordResetToken = resetTokenHash;
    user.passwordResetExpires = Date.now() + 30 * 60 * 1000; // 30 min
    await user.save({ validateBeforeSave: false });

    await logActivity({ userId: user._id, action: 'password_reset_request', description: 'Password reset requested', metadata: { email: user.email }, req });

    const resetUrl = `http://localhost:3000/reset-password/${resetToken}`;
    res.json({
      message: 'Password reset link generated successfully.',
      resetUrl,
      resetToken,
      note: 'In production this would be sent to your email. For demo purposes the token is returned here.'
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route POST /api/auth/reset-password/:token
router.post('/reset-password/:token', async (req, res) => {
  try {
    const { password } = req.body;
    if (!password || password.length < 6)
      return res.status(400).json({ message: 'Password must be at least 6 characters' });

    const tokenHash = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user = await User.findOne({ passwordResetToken: tokenHash, passwordResetExpires: { $gt: Date.now() } });

    if (!user)
      return res.status(400).json({ message: 'Reset token is invalid or has expired (30 min limit).' });

    user.password = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    const token = generateToken(user._id);
    await logActivity({ userId: user._id, action: 'password_reset_complete', description: 'Password reset via token', req });

    res.json({
      message: 'Password reset successful! You are now logged in.',
      token,
      user: { _id: user._id, name: user.name, email: user.email, role: user.role, phone: user.phone, state: user.state, lga: user.lga }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
