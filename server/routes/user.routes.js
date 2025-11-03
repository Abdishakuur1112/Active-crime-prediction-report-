const express = require('express');
const router = express.Router();
const { getMe, updateMe } = require('../controllers/user.controller');
const authMiddleware = require('../middleware/auth.middleware');

// @route   GET api/users/me
// @desc    Get current user's profile
// @access  Private
router.get('/me', authMiddleware, getMe);

// @route   PUT api/users/me
// @desc    Update current user's profile
// @access  Private
router.put('/me', authMiddleware, updateMe);

module.exports = router;