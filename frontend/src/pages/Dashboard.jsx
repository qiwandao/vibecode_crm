import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Dashboard = () => {
  const { user, isAuthenticated } = useAuth()
  const [challenges, setChallenges] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setIsLoading(true)
      
      // Load challenges from API
      const response = await fetch('/api/tasks')
      const data = await response.json()
      
      if (response.ok) {
        setChallenges(data.tasks || [])
      } else {
        console.error('Failed to load challenges:', data.error)
        // Fallback to mock data
        setChallenges([
          {
            id: '1',
            title: 'Write a Creative Story Prompt',
            description: 'Create a prompt that will generate an engaging short story.',
            difficulty: 'beginner',
            points_reward: 25
          },
          {
            id: '2',
            title: 'Code Generation Challenge',
            description: 'Write a prompt to generate clean, efficient code.',
            difficulty: 'intermediate',
            points_reward: 50
          },
          {
            id: '3',
            title: 'Advanced Reasoning Prompt',
            description: 'Create a complex reasoning prompt for AI systems.',
            difficulty: 'advanced',
            points_reward: 100
          }
        ])
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800'
      case 'intermediate': return 'bg-yellow-100 text-yellow-800'
      case 'advanced': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Welcome back, {isAuthenticated ? user?.nickname : 'Prompt Engineer'}!
        </h1>
        <p className="text-gray-600">
          Ready to tackle some prompt engineering challenges?
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-primary-100 rounded-lg">
              <span className="text-2xl">🎯</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Points</p>
              <p className="text-2xl font-bold text-gray-900">{isAuthenticated ? user?.points || 0 : 0}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <span className="text-2xl">✅</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Challenges Completed</p>
              <p className="text-2xl font-bold text-gray-900">{isAuthenticated ? (user?.challengesCompleted || 0) : 0}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <span className="text-2xl">🏆</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Current Level</p>
              <p className="text-2xl font-bold text-gray-900">{isAuthenticated ? (user?.level || 1) : 1}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <span className="text-2xl">📈</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Rank</p>
              <p className="text-2xl font-bold text-gray-900">#42</p>
            </div>
          </div>
        </div>
      </div>

      {/* Available Challenges */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Available Challenges</h2>
          <Link to="/leaderboard" className="text-primary-600 hover:text-primary-700 font-medium">
            View Leaderboard →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {challenges.map((challenge) => (
            <div key={challenge.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">{challenge.title}</h3>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(challenge.difficulty)}`}>
                  {challenge.difficulty}
                </span>
              </div>
              
              <p className="text-gray-600 mb-4">{challenge.description}</p>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">{challenge.points_reward} points</span>
                <Link
                  to={`/challenge/${challenge.id}`}
                  className="btn-primary text-sm"
                >
                  Start Challenge
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="flex flex-wrap gap-4">
          <Link to="/leaderboard" className="btn-secondary">
            View Leaderboard
          </Link>
          <button className="btn-secondary">
            View Profile
          </button>
          <button className="btn-secondary">
            Settings
          </button>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
