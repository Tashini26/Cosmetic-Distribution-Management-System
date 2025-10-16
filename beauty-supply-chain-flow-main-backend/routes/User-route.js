const express = require('express');
const router = express.Router();
const authController = require('../controllers/UserController');

// @route   POST api/v1/auth/signup
// @desc    Register a new user
// @access  Public
router.post('/signup', authController.signup);

// @route   POST api/v1/auth/login
// @desc    Login user
// @access  Public
router.post('/login', authController.login);

// Example protected route
// @route   GET api/v1/auth/current
// @desc    Get current user
// @access  Private
router.get('/current', authController.authenticate, (req, res) => {
  res.json(req.user);
});

module.exports = router;