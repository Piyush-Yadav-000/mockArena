import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { userService } from '@/services/users';
import { submissionService } from '@/services/submissions';
import { useAuthStore } from '@/store/authStore';
import Card from '@/components/common/Card';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import DifficultyBadge from '@/components/problem/DifficultyBadge';
import { Link } from 'react-router-dom';

export default function ProfilePage() {
  const { username } = useParams<{ username?: string }>();
  const currentUser = useAuthStore(state => state.user);
  const isOwnProfile = !username || username === currentUser?.username;
  const [activeTab, setActiveTab] = useState<'overview' | 'submissions' | 'contests'>('overview');

  // Fetch profile data
  const { data: profileData, isLoading: profileLoading } = useQuery({
    queryKey: ['profile', username || 'me'],
    queryFn: () => 
      isOwnProfile 
        ? userService.getMyProfile() 
        : userService.getPublicProfile(username!)
  });

  // Fetch user stats
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['userStats', username || 'me'],
    queryFn: () => 
      isOwnProfile 
        ? userService.getMyStats() 
        : userService.getUserStats(username!)
  });

  // Fetch recent submissions
  const { data: submissionsData, isLoading: submissionsLoading } = useQuery({
    queryKey: ['userSubmissions', username || 'me'],
    queryFn: () => 
      isOwnProfile 
        ? submissionService.getMySubmissions(0, 10)
        : submissionService.getUserSubmissions(username!, 0, 10)
  });

  if (profileLoading || statsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Profile Not Found</h2>
          <p className="text-gray-600">The user profile you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { key: 'overview', label: 'Overview' },
    { key: 'submissions', label: 'Submissions' },
    { key: 'contests', label: 'Contests' }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Profile Header */}
      <Card className="mb-8">
        <div className="flex items-start justify-between">
          <div className="flex items-center">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mr-6">
              {profileData.username.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-1">
                {profileData.username}
              </h1>
              {profileData.fullName && (
                <p className="text-gray-600 mb-2">{profileData.fullName}</p>
              )}
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <span>Member since {new Date(profileData.createdAt).toLocaleDateString()}</span>
                {statsData?.globalRank && (
                  <span>Rank #{statsData.globalRank}</span>
                )}
              </div>
            </div>
          </div>

          {isOwnProfile && (
            <Button variant="secondary">
              Edit Profile
            </Button>
          )}
        </div>
      </Card>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">
              {statsData?.totalProblemsSolved || 0}
            </div>
            <div className="text-sm text-gray-600">Problems Solved</div>
          </div>
        </Card>

        <Card>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">
              {statsData?.acceptanceRate ? `${statsData.acceptanceRate.toFixed(1)}%` : '0%'}
            </div>
            <div className="text-sm text-gray-600">Acceptance Rate</div>
          </div>
        </Card>

        <Card>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">
              {statsData?.contestRating || 0}
            </div>
            <div className="text-sm text-gray-600">Contest Rating</div>
          </div>
        </Card>

        <Card>
          <div className="text-center">
            <div className="text-3xl font-bold text-orange-600 mb-2">
              {statsData?.currentStreak || 0}
            </div>
            <div className="text-sm text-gray-600">Day Streak</div>
          </div>
        </Card>
      </div>

      {/* Tabs */}
      <div className="mb-8">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8">
            {tabs.map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.key
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Problem Solving Progress */}
          {statsData?.difficultyStats && (
            <Card>
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Problem Solving Progress</h2>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-green-700">Easy</span>
                    <span className="text-sm text-gray-600">
                      {statsData.difficultyStats.easy} / {statsData.difficultyStats.totalEasy}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full transition-all duration-300" 
                      style={{ 
                        width: `${(statsData.difficultyStats.easy / statsData.difficultyStats.totalEasy) * 100}%` 
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-yellow-700">Medium</span>
                    <span className="text-sm text-gray-600">
                      {statsData.difficultyStats.medium} / {statsData.difficultyStats.totalMedium}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-yellow-500 h-2 rounded-full transition-all duration-300" 
                      style={{ 
                        width: `${(statsData.difficultyStats.medium / statsData.difficultyStats.totalMedium) * 100}%` 
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-red-700">Hard</span>
                    <span className="text-sm text-gray-600">
                      {statsData.difficultyStats.hard} / {statsData.difficultyStats.totalHard}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-red-500 h-2 rounded-full transition-all duration-300" 
                      style={{ 
                        width: `${(statsData.difficultyStats.hard / statsData.difficultyStats.totalHard) * 100}%` 
                      }}
                    />
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* Recent Activity */}
          <Card>
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Recent Activity</h2>
            {submissionsLoading ? (
              <div className="flex justify-center py-8">
                <LoadingSpinner />
              </div>
            ) : submissionsData?.content?.length > 0 ? (
              <div className="space-y-3">
                {submissionsData.content.slice(0, 5).map((submission: any) => (
                  <div key={submission.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <Link
                        to={`/problems/${submission.problemId}`}
                        className="font-medium text-blue-600 hover:text-blue-800"
                      >
                        {submission.problemTitle}
                      </Link>
                      <div className="text-sm text-gray-600">{submission.language}</div>
                    </div>
                    <div className="text-right">
                      <div className={`text-sm font-medium ${
                        submission.status === 'ACCEPTED' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {submission.status.replace('_', ' ')}
                      </div>
                      <div className="text-xs text-gray-500">
                        {new Date(submission.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                No recent activity
              </div>
            )}
          </Card>
        </div>
      )}

      {activeTab === 'submissions' && (
        <Card>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">All Submissions</h2>
          </div>
          
          {submissionsLoading ? (
            <div className="flex justify-center py-8">
              <LoadingSpinner />
            </div>
          ) : submissionsData?.content?.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Problem</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Language</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Runtime</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Submitted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {submissionsData.content.map((submission: any) => (
                    <tr key={submission.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <Link
                          to={`/problems/${submission.problemId}`}
                          className="text-blue-600 hover:text-blue-800 font-medium"
                        >
                          {submission.problemTitle}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900">{submission.language}</td>
                      <td className="px-4 py-3">
                        <span className={`text-sm font-medium ${
                          submission.status === 'ACCEPTED' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {submission.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {submission.runtimeMs ? `${submission.runtimeMs}ms` : '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {new Date(submission.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              No submissions found
            </div>
          )}
        </Card>
      )}

      {activeTab === 'contests' && (
        <Card>
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Contest Participation</h2>
          <div className="text-center py-12 text-gray-500">
            Contest history coming soon...
          </div>
        </Card>
      )}
    </div>
  );
}
