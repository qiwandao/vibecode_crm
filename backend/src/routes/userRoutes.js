const express = require('express')
const { body, validationResult } = require('express-validator')
const userController = require('../controllers/userController')
const { authenticateToken } = require('../middleware/auth')

const router = express.Router()

// Validation middleware
const validateUser = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('nickname').isLength({ min: 2, max: 50 }).withMessage('Nickname must be 2-50 characters')
]

const validateLogin = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
]

// Apply validation middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    })
  }
  next()
}

/**
 * @route   POST /api/users/register
 * @desc    Register a new user
 * @access  Public
 */
router.post('/register', validateUser, handleValidationErrors, userController.register)

/**
 * @route   POST /api/users/login
 * @desc    Authenticate user and return token
 * @access  Public
 */
router.post('/login', validateLogin, handleValidationErrors, userController.login)

/**
 * @route   GET /api/users/profile
 * @desc    Get current user profile
 * @access  Private
 */
router.get('/profile', authenticateToken, userController.getProfile)

/**
 * @route   PUT /api/users/profile
 * @desc    Update user profile
 * @access  Private
 */
router.put('/profile', 
  authenticateToken,
  [
    body('nickname').optional().isLength({ min: 2, max: 50 }),
    body('avatar').optional().isURL()
  ],
  handleValidationErrors,
  userController.updateProfile
)

/**
 * @route   GET /api/users/leaderboard
 * @desc    Get user leaderboard
 * @access  Public
 */
router.get('/leaderboard', userController.getLeaderboard)

/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID
 * @access  Public
 */
router.get('/:id', userController.getUserById)

module.exports = router
