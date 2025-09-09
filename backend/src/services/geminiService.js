const { GoogleGenerativeAI } = require('@google/generative-ai')

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)

/**
 * Evaluate a prompt using Google Gemini API
 * @param {string} promptText - The user's prompt text
 * @param {Object} task - The task object containing evaluation criteria
 * @returns {Promise<Object>} Evaluation result with score and feedback
 */
const evaluatePrompt = async (promptText, task) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('Gemini API key not configured')
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

    const evaluationPrompt = `
      Evaluate this prompt engineering submission based on the following criteria (0-100 scale):
      
      Task: ${task.title}
      Description: ${task.description}
      Difficulty: ${task.difficulty}
      
      User's Prompt: "${promptText}"
      
      Please evaluate on:
      1. Clarity (0-100): How clear and understandable is the prompt?
      2. Specificity (0-100): How specific and detailed is the prompt?
      3. Effectiveness (0-100): How likely is this prompt to achieve the desired output?
      4. Creativity (0-100): How creative and innovative is the approach?
      5. Completeness (0-100): How complete and comprehensive is the prompt?
      
      Provide:
      - Overall score (0-100) - average of all criteria
      - Detailed feedback explaining strengths and areas for improvement
      - Individual scores for each criterion
      
      Respond in JSON format:
      {
        "score": 85,
        "feedback": "Your prompt is clear and specific, but could benefit from more creative approaches...",
        "criteria": {
          "clarity": 90,
          "specificity": 85,
          "effectiveness": 80,
          "creativity": 70,
          "completeness": 85
        }
      }
    `

    const result = await model.generateContent(evaluationPrompt)
    const response = await result.response
    const content = response.text()

    // Clean the response - remove markdown code blocks if present
    let cleanContent = content.trim()
    if (cleanContent.startsWith('```json')) {
      cleanContent = cleanContent.replace(/^```json\s*/, '').replace(/\s*```$/, '')
    } else if (cleanContent.startsWith('```')) {
      cleanContent = cleanContent.replace(/^```\s*/, '').replace(/\s*```$/, '')
    }

    // Parse JSON response
    const evaluation = JSON.parse(cleanContent)
    
    // Validate response structure
    if (!evaluation.score || !evaluation.feedback || !evaluation.criteria) {
      throw new Error('Invalid response format from Gemini')
    }

    // Ensure score is within valid range
    evaluation.score = Math.max(0, Math.min(100, evaluation.score))

    return evaluation
  } catch (error) {
    console.error('Gemini evaluation error:', error)
    
    // Return fallback evaluation
    return {
      score: 50,
      feedback: 'Unable to evaluate prompt at this time. Please try again later.',
      criteria: {
        clarity: 50,
        specificity: 50,
        effectiveness: 50,
        creativity: 50,
        completeness: 50
      }
    }
  }
}

/**
 * Generate additional feedback for a prompt
 * @param {string} promptText - The user's prompt text
 * @param {number} score - The score received
 * @returns {Promise<string>} Additional feedback text
 */
const generateFeedback = async (promptText, score) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return 'Great work! Keep practicing prompt engineering.'
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

    const result = await model.generateContent(`
      The user scored ${score}/100 on their prompt: "${promptText}". 
      Provide specific, actionable feedback to help them improve their prompt engineering skills.
      Be encouraging and constructive.
    `)

    const response = await result.response
    return response.text() || 'Good effort! Consider being more specific in your prompts.'
  } catch (error) {
    console.error('Gemini feedback generation error:', error)
    return 'Good effort! Consider being more specific in your prompts.'
  }
}

/**
 * Test Gemini API connection
 * @returns {Promise<boolean>} True if connection is successful
 */
const testConnection = async () => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return false
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })
    const result = await model.generateContent('Hello')
    const response = await result.response
    
    return !!response.text()
  } catch (error) {
    console.error('Gemini connection test failed:', error)
    return false
  }
}

module.exports = {
  evaluatePrompt,
  generateFeedback,
  testConnection
}
