const express = require('express')
const { body, validationResult } = require('express-validator')
const taskController = require('../controllers/taskController')
const { authenticateToken, requireAdmin } = require('../middleware/auth')

const router = express.Router()

// Validation middleware
const validateSubmission = [
  body('prompt_text').isLength({ min: 10, max: 2000 }).withMessage('Prompt must be 10-2000 characters')
]

const validateTask = [
  body('title').isLength({ min: 5, max: 200 }).withMessage('Title must be 5-200 characters'),
  body('description').isLength({ min: 10, max: 1000 }).withMessage('Description must be 10-1000 characters'),
  body('difficulty').isIn(['beginner', 'intermediate', 'advanced']).withMessage('Invalid difficulty level')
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
 * @route   GET /api/tasks
 * @desc    Get all tasks
 * @access  Public
 */
router.get('/', taskController.getAllTasks)

/**
 * @route   GET /api/tasks/:id
 * @desc    Get task by ID
 * @access  Public
 */
router.get('/:id', taskController.getTaskById)

/**
 * @route   POST /api/tasks
 * @desc    Create new task (Admin only)
 * @access  Private (Admin)
 */
router.post('/', 
  authenticateToken, 
  requireAdmin, 
  validateTask, 
  handleValidationErrors, 
  taskController.createTask
)

/**
 * @route   PUT /api/tasks/:id
 * @desc    Update task (Admin only)
 * @access  Private (Admin)
 */
router.put('/:id', 
  authenticateToken, 
  requireAdmin, 
  validateTask, 
  handleValidationErrors, 
  taskController.updateTask
)

/**
 * @route   DELETE /api/tasks/:id
 * @desc    Delete task (Admin only)
 * @access  Private (Admin)
 */
router.delete('/:id', authenticateToken, requireAdmin, taskController.deleteTask)

/**
 * @route   POST /api/tasks/:id/submit
 * @desc    Submit solution for a task
 * @access  Private
 */
router.post('/:id/submit', 
  authenticateToken, 
  validateSubmission, 
  handleValidationErrors, 
  taskController.submitTask
)

/**
 * @route   GET /api/tasks/:id/submissions
 * @desc    Get user's submissions for a task
 * @access  Private
 */
router.get('/:id/submissions', authenticateToken, taskController.getTaskSubmissions)

/**
 * @route   GET /api/tasks/submissions/my
 * @desc    Get all user's submissions
 * @access  Private
 */
router.get('/submissions/my', authenticateToken, taskController.getMySubmissions)

module.exports = router
