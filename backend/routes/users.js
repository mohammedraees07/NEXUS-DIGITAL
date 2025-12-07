const express = require('express');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');
const bcrypt = require('bcryptjs');

const router = express.Router();

// Update Subscription (Mock Stripe Webhook target for this demo)
router.post('/subscribe', authMiddleware, async (req, res) => {
  try {
    const { tier } = req.body; // In real stripe, this comes from webhook
    const user = await User.findByIdAndUpdate(
      req.user.id, 
      { subscriptionTier: tier },
      { new: true }
    ).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Update failed' });
  }
});

// ADMIN: Get All Users
router.get('/', authMiddleware, async (req, res) => {
  if (req.user.role !== 'ADMIN') return res.status(403).json({ message: 'Access denied' });
  
  const users = await User.find().select('-password');
  res.json(users);
});

// ADMIN: Create User
router.post('/', authMiddleware, async (req, res) => {
  if (req.user.role !== 'ADMIN') return res.status(403).json({ message: 'Access denied' });

  try {
    const { name, email, password, role } = req.body;
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    const newUser = new User({
      name, email, password: hashedPassword, role, subscriptionTier: 'AGENCY'
    });
    
    await newUser.save();
    const { password: p, ...safeUser } = newUser.toObject();
    res.json(safeUser);
  } catch (err) {
    res.status(400).json({ message: 'Creation failed' });
  }
});

// ADMIN: Delete User
router.delete('/:id', authMiddleware, async (req, res) => {
  if (req.user.role !== 'ADMIN') return res.status(403).json({ message: 'Access denied' });
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: 'User deleted' });
});

module.exports = router;