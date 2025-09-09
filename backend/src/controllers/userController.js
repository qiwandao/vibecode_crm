const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { v4: uuidv4 } = require('uuid')
const { query } = require('../db')

/**
 * Register a new user
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const register = async (req, res) => {
  try {
    const { email, password, nickname } = req.body

    // Check if user already exists
    const existingUser = await query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    )

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        error: 'User already exists',
        message: 'An account with this email already exists'
      })
    }

    // Hash password
    const saltRounds = 12
    const passwordHash = await bcrypt.hash(password, saltRounds)

    // Create user
    const userId = uuidv4()
    const result = await query(
      `INSERT INTO users (id, email, password_hash, nickname, points, role, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
       RETURNING id, email, nickname, points, role, status, created_at`,
      [userId, email, passwordHash, nickname, 0, 'user', 'active']
    )

    const user = result.rows[0]

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    )

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: user.id,
        email: user.email,
        nickname: user.nickname,
        points: user.points,
        role: user.role
      }
    })
  } catch (error) {
    console.error('Registration error:', error)
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to create user account'
    })
  }
}

/**
 * Authenticate user and return token
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body

    // Find user by email
    const result = await query(
      'SELECT * FROM users WHERE email = $1 AND status = $2',
      [email, 'active']
    )

    if (result.rows.length === 0) {
      return res.status(401).json({
        error: 'Authentication failed',
        message: 'Invalid email or password'
      })
    }

    const user = result.rows[0]

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash)
    if (!isValidPassword) {
      return res.status(401).json({
        error: 'Authentication failed',
        message: 'Invalid email or password'
      })
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    )

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        nickname: user.nickname,
        points: user.points,
        role: user.role
      }
    })
  } catch (error) {
    console.error('Login error:', error)
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to authenticate user'
    })
  }
}

/**
 * Get current user profile
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getProfile = async (req, res) => {
  try {
    const userId = req.user.userId

    const result = await query(
      `SELECT id, email, nickname, avatar_url, points, role, status, created_at, updated_at
       FROM users WHERE id = $1`,
      [userId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'User not found'
      })
    }

    res.json(result.rows[0])
  } catch (error) {
    console.error('Get profile error:', error)
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to get user profile'
    })
  }
}

/**
 * Update user profile
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const updateProfile = async (req, res) => {
  try {
    const userId = req.user.userId
    const { nickname, avatar } = req.body

    const updateFields = []
    const values = []
    let paramCount = 1

    if (nickname) {
      updateFields.push(`nickname = $${paramCount}`)
      values.push(nickname)
      paramCount++
    }

    if (avatar) {
      updateFields.push(`avatar_url = $${paramCount}`)
      values.push(avatar)
      paramCount++
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        error: 'No fields to update'
      })
    }

    updateFields.push(`updated_at = NOW()`)
    values.push(userId)

    const result = await query(
      `UPDATE users SET ${updateFields.join(', ')} WHERE id = $${paramCount}
       RETURNING id, email, nickname, avatar_url, points, role, status, updated_at`,
      values
    )

    res.json({
      message: 'Profile updated successfully',
      user: result.rows[0]
    })
  } catch (error) {
    console.error('Update profile error:', error)
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to update profile'
    })
  }
}

/**
 * Get user leaderboard
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getLeaderboard = async (req, res) => {
  try {
    const result = await query(
      `SELECT u.id, u.nickname, u.avatar_url, u.points,
              ROW_NUMBER() OVER (ORDER BY u.points DESC) as rank,
              COUNT(s.id) as challenges_completed,
              AVG(s.score) as average_score
       FROM users u
       LEFT JOIN submissions s ON u.id = s.user_id
       WHERE u.status = 'active'
       GROUP BY u.id, u.nickname, u.avatar_url, u.points
       ORDER BY u.points DESC
       LIMIT 100`,
      []
    )

    res.json(result.rows)
  } catch (error) {
    console.error('Get leaderboard error:', error)
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to get leaderboard'
    })
  }
}

/**
 * Get user by ID
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getUserById = async (req, res) => {
  try {
    const { id } = req.params

    const result = await query(
      `SELECT id, nickname, avatar_url, points, created_at
       FROM users WHERE id = $1 AND status = 'active'`,
      [id]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'User not found'
      })
    }

    res.json(result.rows[0])
  } catch (error) {
    console.error('Get user by ID error:', error)
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to get user'
    })
  }
}

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  getLeaderboard,
  getUserById
}
