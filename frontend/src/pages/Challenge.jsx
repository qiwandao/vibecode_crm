import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'

const Challenge = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [challenge, setChallenge] = useState(null)
  const [prompt, setPrompt] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submission, setSubmission] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    loadChallenge()
  }, [id])

  const loadChallenge = async () => {
    try {
      const response = await fetch(`/api/tasks/${id}`)
      const data = await response.json()

      if (response.ok) {
        setChallenge(data)
      } else {
        throw new Error(data.error || 'Failed to load challenge')
      }
    } catch (err) {
      setError('Failed to load challenge: ' + err.message)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!prompt.trim()) return

    setIsSubmitting(true)
    setError('')

    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/tasks/${id}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          prompt_text: prompt
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Submission failed')
      }

      // Show initial submission status
      setSubmission({
        id: data.submission_id,
        status: 'processing',
        message: 'Your prompt is being evaluated by AI. This may take a few moments...'
      })

      // Poll for results (in a real app, you'd use WebSockets or Server-Sent Events)
      pollSubmissionStatus(data.submission_id)
    } catch (err) {
      setError('Submission failed: ' + err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const pollSubmissionStatus = async (submissionId) => {
    const maxAttempts = 30 // 30 seconds max
    let attempts = 0

    const poll = async () => {
      try {
        const token = localStorage.getItem('token')
        const response = await fetch(`/api/tasks/${id}/submissions`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        const data = await response.json()
        const submission = data.find(s => s.id === submissionId)

        if (submission && submission.status === 'completed') {
          setSubmission({
            id: submission.id,
            score: submission.score,
            feedback: submission.ai_output,
            pointsAwarded: submission.points_awarded,
            status: 'completed'
          })
        } else if (submission && submission.status === 'failed') {
          setError('AI evaluation failed. Please try again.')
        } else if (attempts < maxAttempts) {
          attempts++
          setTimeout(poll, 1000) // Poll every second
        } else {
          setError('Evaluation is taking longer than expected. Please check back later.')
        }
      } catch (err) {
        console.error('Error polling submission status:', err)
      }
    }

    poll()
  }

  if (!challenge) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="card">
        {/* Challenge Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold text-gray-900">{challenge.title}</h1>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              challenge.difficulty === 'beginner' ? 'bg-green-100 text-green-800' :
              challenge.difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-800' :
              'bg-red-100 text-red-800'
            }`}>
              {challenge.difficulty.charAt(0).toUpperCase() + challenge.difficulty.slice(1)}
            </span>
          </div>
          <p className="text-gray-700 text-lg leading-relaxed">{challenge.description}</p>
          <div className="mt-4 flex items-center space-x-4 text-sm text-gray-500">
            <span>Points: {challenge.points_reward}</span>
            <span>Difficulty: {challenge.difficulty}</span>
          </div>
        </div>

        {/* Submission Form or Results */}
        {!submission ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="prompt" className="block text-sm font-medium text-gray-700 mb-2">
                Your Prompt
              </label>
              <textarea
                id="prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={8}
                className="input-field resize-none"
                placeholder="Write your prompt here..."
                required
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md">
                {error}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting || !prompt.trim()}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Prompt'}
              </button>
            </div>
          </form>
        ) : (
          /* Submission Results */
          <div className="space-y-6">
            {submission.status === 'processing' ? (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-blue-800 mb-2">Processing Your Submission</h3>
                <p className="text-blue-700">{submission.message}</p>
                <div className="mt-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                </div>
              </div>
            ) : (
              <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-green-800 mb-2">Evaluation Complete!</h3>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <span className="text-sm text-green-600">Score:</span>
                    <span className="ml-2 text-xl font-bold text-green-800">{submission.score}/100</span>
                  </div>
                  <div>
                    <span className="text-sm text-green-600">Points Earned:</span>
                    <span className="ml-2 text-xl font-bold text-green-800">{submission.pointsAwarded}</span>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-green-800 mb-2">AI Feedback:</h4>
                  <p className="text-green-700">{submission.feedback}</p>
                </div>
              </div>
            )}

            <div className="flex justify-between">
              <button
                onClick={() => navigate('/')}
                className="btn-secondary"
              >
                Back to Dashboard
              </button>
              <button
                onClick={() => {
                  setSubmission(null)
                  setPrompt('')
                }}
                className="btn-primary"
              >
                Try Again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Challenge
