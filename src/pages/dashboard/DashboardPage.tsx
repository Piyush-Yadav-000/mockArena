import { useQuery, useQueryClient } from '@tanstack/react-query';
import { userService } from '@/services/users';
import { submissionService } from '@/services/submissions';
import { problemService } from '@/services/problems';
import { useAuthStore } from '@/store/authStore';
import Card from '@/components/common/Card';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import DifficultyBadge from '@/components/problem/DifficultyBadge';
import { Link } from 'react-router-dom';
import { useEffect } from 'react';

export default function DashboardPage() {
  const user = useAuthStore(state => state.user);
  const token = useAuthStore(state => state.token);
  const queryClient = useQueryClient();

  // Clear cache when user changes or component mounts
  useEffect(() => {
    const handleAuthLogin = (event: CustomEvent) => {
      console.log('Auth login detected, clearing cache');
      queryClient.invalidateQueries();
    };

    const handleAuthLogout = () => {
      console.log('Auth logout detected, clearing cache');
      queryClient.clear();
    };

    const handleCacheClear = () => {
      console.log('Manual cache clear');
      queryClient.invalidateQueries();
    };

    window.addEventListener('auth-login', handleAuthLogin as EventListener);
    window.addEventListener('auth-logout', handleAuthLogout);
    window.addEventListener('auth-cache-clear', handleCacheClear);

    return () => {
      window.removeEventListener('auth-login', handleAuthLogin as EventListener);
      window.removeEventListener('auth-logout', handleAuthLogout);
      window.removeEventListener('auth-cache-clear', handleCacheClear);
    };
  }, [queryClient]);

  // Make queries dependent on user to force refresh when user changes
  const { data: userStats, isLoading: statsLoading } = useQuery({
    queryKey: ['userStats', user?.username], // ← Include username in query key
    queryFn: userService.getMyStats,
    enabled: !!user && !!token, // Only run if user is authenticated
    staleTime: 0, // Always refetch
    cacheTime: 0, // Don't cache
  });

  const { data: recentSubmissions, isLoading: submissionsLoading } = useQuery({
    queryKey: ['recentSubmissions', user?.username], // ← Include username in query key
    queryFn: () => submissionService.getMySubmissions(0, 5),
    enabled: !!user && !!token, // Only run if user is authenticated
    staleTime: 0, // Always refetch
    cacheTime: 0, // Don't cache
  });

  const { data: randomProblems, isLoading: problemsLoading } = useQuery({
    queryKey: ['randomProblems', user?.username], // ← Include username in query key
    queryFn: () => problemService.getRandomProblems(3),
    enabled: !!user && !!token, // Only run if user is authenticated
    staleTime: 30000, // Cache problems for 30 seconds (problems don't change per user)
  });

  // Log current user for debugging
  useEffect(() => {
    console.log('Dashboard rendered for user:', user?.username, 'token:', !!token);
  }, [user, token]);

  if (statsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Please Login</h2>
          <p className="text-gray-600">You need to be logged in to view the dashboard.</p>
          <Link 
            to="/login" 
            className="inline-block mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Welcome Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {user?.username}!
        </h1>
        <p className="text-gray-600 mt-2">
          Here's your coding progress and recommendations
        </p>
        {/* Debug info - remove in production */}
        <div className="text-xs text-gray-400 mt-1">
          User ID: {user?.id} | Stats: {userStats?.totalProblemsSolved || 0} problems
        </div>
      </div>

      {/* Rest of your dashboard code remains the same... */}
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">
              {userStats?.totalProblemsSolved || 0}
            </div>
            <div className="text-sm text-gray-600">Problems Solved</div>
          </div>
        </Card>

        <Card>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">
              {userStats?.acceptanceRate ? `${userStats.acceptanceRate.toFixed(1)}%` : '0%'}
            </div>
            <div className="text-sm text-gray-600">Acceptance Rate</div>
          </div>
        </Card>

        <Card>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">
              {userStats?.currentStreak || 0}
            </div>
            <div className="text-sm text-gray-600">Current Streak</div>
          </div>
        </Card>

        <Card>
          <div className="text-center">
            <div className="text-3xl font-bold text-orange-600 mb-2">
              {userStats?.globalRank || 'N/A'}
            </div>
            <div className="text-sm text-gray-600">Global Rank</div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Submissions */}
        <Card>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Recent Submissions</h2>
            <Link 
              to="/submissions" 
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              View All
            </Link>
          </div>

          {submissionsLoading ? (
            <div className="flex justify-center py-8">
              <LoadingSpinner />
            </div>
          ) : recentSubmissions?.content?.length > 0 ? (
            <div className="space-y-4">
              {recentSubmissions.content.slice(0, 5).map((submission: any) => (
                <div key={submission.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <div className="font-medium text-gray-900">{submission.problemTitle}</div>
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
              No submissions yet. Start solving problems!
            </div>
          )}
        </Card>

        {/* Recommended Problems */}
        <Card>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Recommended Problems</h2>
            <Link 
              to="/problems" 
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              View All
            </Link>
          </div>

          {problemsLoading ? (
            <div className="flex justify-center py-8">
              <LoadingSpinner />
            </div>
          ) : randomProblems?.length > 0 ? (
            <div className="space-y-4">
              {randomProblems.map((problem: any) => (
                <Link
                  key={problem.id}
                  to={`/problems/${problem.id}`}
                  className="block p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900 mb-1">
                        {problem.title}
                      </h3>
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {problem.description}
                      </p>
                    </div>
                    <DifficultyBadge difficulty={problem.difficulty} />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              No problems available at the moment.
            </div>
          )}
        </Card>
      </div>

      {/* Progress Section */}
      {userStats?.difficultyStats && (
        <Card className="mt-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Progress by Difficulty</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600 mb-2">
                {userStats.difficultyStats.easy}
              </div>
              <div className="text-sm text-gray-600">Easy Problems</div>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                <div 
                  className="bg-green-600 h-2 rounded-full" 
                  style={{ 
                    width: `${Math.min(100, (userStats.difficultyStats.easy / (userStats.difficultyStats.totalEasy || 1)) * 100)}%` 
                  }}
                ></div>
              </div>
            </div>

            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600 mb-2">
                {userStats.difficultyStats.medium}
              </div>
              <div className="text-sm text-gray-600">Medium Problems</div>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                <div 
                  className="bg-yellow-600 h-2 rounded-full" 
                  style={{ 
                    width: `${Math.min(100, (userStats.difficultyStats.medium / (userStats.difficultyStats.totalMedium || 1)) * 100)}%` 
                  }}
                ></div>
              </div>
            </div>

            <div className="text-center">
              <div className="text-2xl font-bold text-red-600 mb-2">
                {userStats.difficultyStats.hard}
              </div>
              <div className="text-sm text-gray-600">Hard Problems</div>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                <div 
                  className="bg-red-600 h-2 rounded-full" 
                  style={{ 
                    width: `${Math.min(100, (userStats.difficultyStats.hard / (userStats.difficultyStats.totalHard || 1)) * 100)}%` 
                  }}
                ></div>
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
