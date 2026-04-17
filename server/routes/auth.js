const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

// @route   POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { email, password } = req.body;

    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password with 10 salt rounds as requested
    const hashedPassword = await bcrypt.hash(password, 10);
    user = new User({ email, password: hashedPassword });

    await user.save();

    const payload = { id: user._id };
    jwt.sign(payload, 'secretkey', { expiresIn: '5 days' }, (err, token) => {
      if (err) throw err;
      res.json({ token, user: { id: user.id, email: user.email, balance: user.balance }, message: 'Registration successful' });
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST /api/auth/login
router.post('/login', async (req, res) => {
  console.log("Login request:", req.body); // Requested log
  try {
    const { email, password } = req.body;

    let user = await User.findOne({ email });
    console.log("User from DB:", user); // Requested log

    if (!user) {
      return res.status(400).json({ message: 'Invalid Credentials' });
    }

    // Use bcrypt.compare as requested
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid Credentials' });
    }

    const payload = { id: user._id };
    jwt.sign(payload, 'secretkey', { expiresIn: '5 days' }, (err, token) => {
      if (err) throw err;
      res.json({ 
        token, 
        user: { id: user.id, email: user.email, balance: user.balance },
        message: 'Login successful' // Requested success message
      });
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
