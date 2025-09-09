const OpenAI = require('openai')

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

/**
 * Evaluate a prompt using OpenAI API
 * @param {string} promptText - The user's prompt text
 * @param {Object} task - The task object containing evaluation criteria
 * @returns {Promise<Object>} Evaluation result with score and feedback
 */
const evaluatePrompt = async (promptText, task) => {
  try {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OpenAI API key not configured')
    }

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

    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are an expert in prompt engineering. Evaluate prompts objectively and provide constructive feedback. Always respond with valid JSON.'
        },
        {
          role: 'user',
          content: evaluationPrompt
        }
      ],
      temperature: 0.3,
      max_tokens: 1000
    })

    const content = response.choices[0]?.message?.content
    if (!content) {
      throw new Error('No response from OpenAI')
    }

    // Parse JSON response
    const result = JSON.parse(content)
    
    // Validate response structure
    if (!result.score || !result.feedback || !result.criteria) {
      throw new Error('Invalid response format from OpenAI')
    }

    // Ensure score is within valid range
    result.score = Math.max(0, Math.min(100, result.score))

    return result
  } catch (error) {
    console.error('AI evaluation error:', error)
    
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
    if (!process.env.OPENAI_API_KEY) {
      return 'Great work! Keep practicing prompt engineering.'
    }

    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful prompt engineering tutor. Provide encouraging and constructive feedback.'
        },
        {
          role: 'user',
          content: `The user scored ${score}/100 on their prompt: "${promptText}". Provide specific, actionable feedback to help them improve.`
        }
      ],
      temperature: 0.7,
      max_tokens: 500
    })

    return response.choices[0]?.message?.content || 'Good effort! Consider being more specific in your prompts.'
  } catch (error) {
    console.error('AI feedback generation error:', error)
    return 'Good effort! Consider being more specific in your prompts.'
  }
}

/**
 * Test OpenAI API connection
 * @returns {Promise<boolean>} True if connection is successful
 */
const testConnection = async () => {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return false
    }

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: 'Hello' }],
      max_tokens: 5
    })

    return !!response.choices[0]?.message?.content
  } catch (error) {
    console.error('OpenAI connection test failed:', error)
    return false
  }
}

module.exports = {
  evaluatePrompt,
  generateFeedback,
  testConnection
}
