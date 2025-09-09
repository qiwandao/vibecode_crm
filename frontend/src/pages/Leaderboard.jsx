import React, { useState, useEffect } from 'react'

const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadLeaderboard()
  }, [])

  const loadLeaderboard = async () => {
    try {
      setIsLoading(true)
      // TODO: Implement actual API call
      // Simulate leaderboard data
      const mockData = [
        { id: '1', nickname: 'PromptMaster', points: 1250, rank: 1, challenges: 15 },
        { id: '2', nickname: 'AIWizard', points: 1180, rank: 2, challenges: 12 },
        { id: '3', nickname: 'CodeGenius', points: 1100, rank: 3, challenges: 14 },
        { id: '4', nickname: 'PromptPro', points: 950, rank: 4, challenges: 10 },
        { id: '5', nickname: 'AICreator', points: 880, rank: 5, challenges: 11 }
      ]
      setLeaderboard(mockData)
    } catch (err) {
      setError('Failed to load leaderboard')
    } finally {
      setIsLoading(false)
    }
  }

  const getRankIcon = (rank) => {
    if (rank === 1) return '🥇'
    if (rank === 2) return '🥈'
    if (rank === 3) return '🥉'
    return `#${rank}`
  }

  const getRankColor = (rank) => {
    if (rank <= 3) return 'text-yellow-600'
    if (rank <= 10) return 'text-blue-600'
    return 'text-gray-600'
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center text-red-600">
        <p>{error}</p>
        <button
          onClick={loadLeaderboard}
          className="mt-4 btn-primary"
        >
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="card">
        <div className="bg-gradient-to-r from-primary-600 to-secondary-600 px-6 py-4 -m-6 mb-6 rounded-t-lg">
          <h1 className="text-2xl font-bold text-white">🏆 Leaderboard</h1>
          <p className="text-primary-100">Top prompt engineers this week</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rank
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Player
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Points
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Challenges
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {leaderboard.map((player, index) => (
                <tr
                  key={player.id}
                  className={`hover:bg-gray-50 transition-colors ${
                    index < 3 ? 'bg-gradient-to-r from-yellow-50 to-orange-50' : ''
                  }`}
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <span className={`text-2xl font-bold ${getRankColor(player.rank)}`}>
                        {getRankIcon(player.rank)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                          <span className="text-primary-600 font-medium">
                            {player.nickname.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {player.nickname}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-bold text-gray-900">
                      {player.points.toLocaleString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {player.challenges}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {leaderboard.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <p>No players yet. Be the first to join the leaderboard!</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default Leaderboard
