const { v4: uuidv4 } = require('uuid')
const { query } = require('../db')
const geminiService = require('../services/geminiService')

/**
 * Get all tasks
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getAllTasks = async (req, res) => {
  try {
    const { difficulty, limit = 20, offset = 0 } = req.query

    let sql = `
      SELECT t.id, t.title, t.description, t.difficulty, t.points_reward, t.created_at,
             u.nickname as created_by_nickname,
             COUNT(s.id) as submission_count
      FROM tasks t
      LEFT JOIN users u ON t.created_by = u.id
      LEFT JOIN submissions s ON t.id = s.task_id
      WHERE t.is_active = true
    `
    const params = []
    let paramCount = 1

    if (difficulty) {
      sql += ` AND t.difficulty = $${paramCount}`
      params.push(difficulty)
      paramCount++
    }

    sql += ` GROUP BY t.id, t.title, t.description, t.difficulty, t.points_reward, t.created_at, u.nickname
             ORDER BY t.created_at DESC
             LIMIT $${paramCount} OFFSET $${paramCount + 1}`

    params.push(parseInt(limit), parseInt(offset))

    const result = await query(sql, params)

    res.json({
      tasks: result.rows,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        total: result.rows.length
      }
    })
  } catch (error) {
    console.error('Get all tasks error:', error)
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to get tasks'
    })
  }
}

/**
 * Get task by ID
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getTaskById = async (req, res) => {
  try {
    const { id } = req.params

    const result = await query(
      `SELECT t.*, u.nickname as created_by_nickname
       FROM tasks t
       LEFT JOIN users u ON t.created_by = u.id
       WHERE t.id = $1 AND t.is_active = true`,
      [id]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Task not found'
      })
    }

    res.json(result.rows[0])
  } catch (error) {
    console.error('Get task by ID error:', error)
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to get task'
    })
  }
}

/**
 * Create new task (Admin only)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const createTask = async (req, res) => {
  try {
    const { title, description, difficulty, points_reward = 10 } = req.body
    const createdBy = req.user.userId

    const taskId = uuidv4()
    const result = await query(
      `INSERT INTO tasks (id, title, description, difficulty, points_reward, created_by, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
       RETURNING *`,
      [taskId, title, description, difficulty, points_reward, createdBy]
    )

    res.status(201).json({
      message: 'Task created successfully',
      task: result.rows[0]
    })
  } catch (error) {
    console.error('Create task error:', error)
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to create task'
    })
  }
}

/**
 * Update task (Admin only)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const updateTask = async (req, res) => {
  try {
    const { id } = req.params
    const { title, description, difficulty, points_reward, is_active } = req.body

    const updateFields = []
    const values = []
    let paramCount = 1

    if (title) {
      updateFields.push(`title = $${paramCount}`)
      values.push(title)
      paramCount++
    }

    if (description) {
      updateFields.push(`description = $${paramCount}`)
      values.push(description)
      paramCount++
    }

    if (difficulty) {
      updateFields.push(`difficulty = $${paramCount}`)
      values.push(difficulty)
      paramCount++
    }

    if (points_reward !== undefined) {
      updateFields.push(`points_reward = $${paramCount}`)
      values.push(points_reward)
      paramCount++
    }

    if (is_active !== undefined) {
      updateFields.push(`is_active = $${paramCount}`)
      values.push(is_active)
      paramCount++
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        error: 'No fields to update'
      })
    }

    updateFields.push(`updated_at = NOW()`)
    values.push(id)

    const result = await query(
      `UPDATE tasks SET ${updateFields.join(', ')} WHERE id = $${paramCount}
       RETURNING *`,
      values
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Task not found'
      })
    }

    res.json({
      message: 'Task updated successfully',
      task: result.rows[0]
    })
  } catch (error) {
    console.error('Update task error:', error)
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to update task'
    })
  }
}

/**
 * Delete task (Admin only)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const deleteTask = async (req, res) => {
  try {
    const { id } = req.params

    const result = await query(
      'UPDATE tasks SET is_active = false, updated_at = NOW() WHERE id = $1 RETURNING id',
      [id]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Task not found'
      })
    }

    res.json({
      message: 'Task deleted successfully'
    })
  } catch (error) {
    console.error('Delete task error:', error)
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to delete task'
    })
  }
}

/**
 * Submit solution for a task
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const submitTask = async (req, res) => {
  try {
    const { id: taskId } = req.params
    const { prompt_text } = req.body
    const userId = req.user.userId

    // Check if task exists
    const taskResult = await query(
      'SELECT * FROM tasks WHERE id = $1 AND is_active = true',
      [taskId]
    )

    if (taskResult.rows.length === 0) {
      return res.status(404).json({
        error: 'Task not found'
      })
    }

    const task = taskResult.rows[0]

    // Check for existing submission
    const existingSubmission = await query(
      'SELECT id FROM submissions WHERE user_id = $1 AND task_id = $2',
      [userId, taskId]
    )

    if (existingSubmission.rows.length > 0) {
      return res.status(409).json({
        error: 'Already submitted',
        message: 'You have already submitted a solution for this task'
      })
    }

    // Create submission
    const submissionId = uuidv4()
    await query(
      `INSERT INTO submissions (id, user_id, task_id, prompt_text, created_at)
       VALUES ($1, $2, $3, $4, NOW())`,
      [submissionId, userId, taskId, prompt_text]
    )

    // Process with AI (async)
    processSubmissionWithAI(submissionId, task, prompt_text)

    res.status(201).json({
      message: 'Submission created successfully',
      submission_id: submissionId,
      status: 'processing'
    })
  } catch (error) {
    console.error('Submit task error:', error)
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to submit solution'
    })
  }
}

/**
 * Get user's submissions for a task
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getTaskSubmissions = async (req, res) => {
  try {
    const { id: taskId } = req.params
    const userId = req.user.userId

    const result = await query(
      `SELECT s.*, t.title as task_title
       FROM submissions s
       JOIN tasks t ON s.task_id = t.id
       WHERE s.user_id = $1 AND s.task_id = $2
       ORDER BY s.created_at DESC`,
      [userId, taskId]
    )

    res.json(result.rows)
  } catch (error) {
    console.error('Get task submissions error:', error)
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to get submissions'
    })
  }
}

/**
 * Process submission with AI (async function)
 * @param {string} submissionId - Submission ID
 * @param {Object} task - Task object
 * @param {string} promptText - User's prompt text
 */
const processSubmissionWithAI = async (submissionId, task, promptText) => {
  try {
    // Update status to processing
    await query(
      'UPDATE submissions SET status = $1 WHERE id = $2',
      ['processing', submissionId]
    )

    // Evaluate with Gemini AI
    const evaluation = await geminiService.evaluatePrompt(promptText, task)

    // Calculate points
    const pointsAwarded = Math.round((evaluation.score / 100) * task.points_reward)

    // Update submission with results
    await query(
      `UPDATE submissions SET 
       ai_output = $1, score = $2, points_awarded = $3, status = $4, updated_at = NOW()
       WHERE id = $5`,
      [evaluation.feedback, evaluation.score, pointsAwarded, 'completed', submissionId]
    )

    // Update user points
    await query(
      'UPDATE users SET points = points + $1, updated_at = NOW() WHERE id = $2',
      [pointsAwarded, submissionId]
    )

    console.log(`✅ Submission ${submissionId} processed successfully`)
  } catch (error) {
    console.error(`❌ Error processing submission ${submissionId}:`, error)
    
    // Update status to failed
    await query(
      'UPDATE submissions SET status = $1, updated_at = NOW() WHERE id = $2',
      ['failed', submissionId]
    )
  }
}

/**
 * Get all user's submissions
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getMySubmissions = async (req, res) => {
  try {
    const userId = req.user.userId

    const result = await query(`
      SELECT 
        s.id,
        s.prompt_text,
        s.ai_output as ai_feedback,
        s.score,
        s.points_awarded,
        s.status,
        s.created_at,
        t.title as task_title,
        t.description as task_description,
        t.difficulty as task_difficulty
      FROM submissions s
      JOIN tasks t ON s.task_id = t.id
      WHERE s.user_id = $1
      ORDER BY s.created_at DESC
    `, [userId])

    res.json({
      success: true,
      submissions: result.rows
    })
  } catch (error) {
    console.error('Get my submissions error:', error)
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch submissions'
    })
  }
}

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  submitTask,
  getTaskSubmissions,
  getMySubmissions
}
