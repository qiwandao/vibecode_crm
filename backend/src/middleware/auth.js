const jwt = require('jsonwebtoken')
const { query } = require('../db')

/**
 * Authenticate JWT token
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization']
    const token = authHeader && authHeader.split(' ')[1] // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        error: 'Access denied',
        message: 'No token provided'
      })
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    
    // Check if user still exists and is active
    const result = await query(
      'SELECT id, email, role, status FROM users WHERE id = $1',
      [decoded.userId]
    )

    if (result.rows.length === 0) {
      return res.status(401).json({
        error: 'Access denied',
        message: 'User not found'
      })
    }

    const user = result.rows[0]
    if (user.status !== 'active') {
      return res.status(401).json({
        error: 'Access denied',
        message: 'User account is inactive'
      })
    }

    // Add user info to request
    req.user = {
      userId: user.id,
      email: user.email,
      role: user.role
    }

    next()
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        error: 'Access denied',
        message: 'Invalid token'
      })
    }

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: 'Access denied',
        message: 'Token expired'
      })
    }

    console.error('Authentication error:', error)
    res.status(500).json({
      error: 'Internal server error',
      message: 'Authentication failed'
    })
  }
}

/**
 * Require admin role
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      error: 'Access denied',
      message: 'Authentication required'
    })
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({
      error: 'Access denied',
      message: 'Admin role required'
    })
  }

  next()
}

/**
 * Require moderator or admin role
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const requireModerator = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      error: 'Access denied',
      message: 'Authentication required'
    })
  }

  if (!['admin', 'moderator'].includes(req.user.role)) {
    return res.status(403).json({
      error: 'Access denied',
      message: 'Moderator or admin role required'
    })
  }

  next()
}

/**
 * Optional authentication (doesn't fail if no token)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization']
    const token = authHeader && authHeader.split(' ')[1]

    if (!token) {
      return next()
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    
    const result = await query(
      'SELECT id, email, role, status FROM users WHERE id = $1',
      [decoded.userId]
    )

    if (result.rows.length > 0 && result.rows[0].status === 'active') {
      req.user = {
        userId: result.rows[0].id,
        email: result.rows[0].email,
        role: result.rows[0].role
      }
    }

    next()
  } catch (error) {
    // Continue without authentication if token is invalid
    next()
  }
}

module.exports = {
  authenticateToken,
  requireAdmin,
  requireModerator,
  optionalAuth
}
