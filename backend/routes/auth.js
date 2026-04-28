const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Policy = require('../models/Policy');
const { generateToken } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const devStore = require('../services/devStore');

function useDevStore() {
  return mongoose.connection.readyState !== 1;
}

/**
 * @route   POST /api/auth/signup
 * @desc    Register new user
 * @access  Public
 */
router.post('/signup', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('platform').optional().isIn(['Swiggy', 'Zomato', 'Uber', 'Ola', 'Other'])
], async (req, res) => {
  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        errors: errors.array() 
      });
    }
    
    const { name, email, password, platform } = req.body;

    if (useDevStore()) {
      const existingUser = await devStore.findUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'User already exists with this email'
        });
      }

      const user = await devStore.createUser({
        name,
        email,
        password,
        platform: platform || 'Other',
        trust_score: 75
      });

      const defaultPolicy = await devStore.createPolicy({
        userId: user._id,
        premium: 500,
        coverage: 50000,
        status: 'inactive',
        covered_events: ['rain', 'heat', 'pollution', 'curfew']
      });

      const updatedUser = await devStore.updateUser(user._id, {
        active_policy: defaultPolicy._id
      });

      const token = generateToken(user._id);

      return res.status(201).json({
        success: true,
        message: 'User created successfully',
        token,
        user: devStore.sanitizeUser(updatedUser)
      });
    }
    
    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }
    
    // Create user
    const user = new User({
      name,
      email,
      password,
      platform: platform || 'Other',
      trust_score: 75
    });
    
    await user.save();
    
    // Create default policy for user
    const defaultPolicy = new Policy({
      user: user._id,
      premium: 500, // Default monthly premium
      coverage: 50000, // Default coverage
      status: 'inactive', // User needs to activate
      covered_events: ['rain', 'heat', 'pollution', 'curfew']
    });
    
    await defaultPolicy.save();
    
    user.active_policy = defaultPolicy._id;
    await user.save();
    
    // Generate token
    const token = generateToken(user._id);
    
    res.status(201).json({
      success: true,
      message: 'User created successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        platform: user.platform,
        trust_score: user.trust_score,
        role: user.role
      }
    });
    
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating user'
    });
  }
});

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post('/login', [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        errors: errors.array() 
      });
    }
    
    const { email, password } = req.body;

    if (useDevStore()) {
      const user = await devStore.findUserByEmail(email);

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }

      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }

      const token = generateToken(user._id);

      return res.json({
        success: true,
        message: 'Login successful',
        token,
        user: devStore.sanitizeUser(user)
      });
    }
    
    // Find user (include password field)
    const user = await User.findOne({ email }).select('+password');
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }
    
    // Check password
    const isMatch = await user.comparePassword(password);
    
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }
    
    // Generate token
    const token = generateToken(user._id);
    
    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        platform: user.platform,
        trust_score: user.trust_score,
        role: user.role
      }
    });
    
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Error logging in'
    });
  }
});

/**
 * @route   GET /api/auth/me
 * @desc    Get current user
 * @access  Private
 */
router.get('/me', require('../middleware/auth').protect, async (req, res) => {
  res.json({
    success: true,
    user: req.user._id ? {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      platform: req.user.platform,
      trust_score: req.user.trust_score,
      role: req.user.role
    } : req.user
  });
});

module.exports = router;
