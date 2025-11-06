import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { contestService } from '@/services/contests';
import { useAuthStore } from '@/store/authStore';
import Card from '@/components/common/Card';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import DifficultyBadge from '@/components/problem/DifficultyBadge';
import { format, formatDistanceToNow, isPast, isFuture } from 'date-fns';
import toast from 'react-hot-toast';

export default function ContestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const [activeTab, setActiveTab] = useState<'overview' | 'problems' | 'leaderboard' | 'my-submissions'>('overview');

  // Fetch contest details
  const { data: contest, isLoading: contestLoading } = useQuery({
    queryKey: ['contest', id],
    queryFn: () => contestService.getContest(Number(id)),
    enabled: !!id
  });

  // Fetch contest problems
  const { data: problems, isLoading: problemsLoading } = useQuery({
    queryKey: ['contestProblems', id],
    queryFn: () => contestService.getContestProblems(Number(id)),
    enabled: !!id && activeTab === 'problems'
  });

  // Fetch leaderboard
  const { data: leaderboard, isLoading: leaderboardLoading } = useQuery({
    queryKey: ['contestLeaderboard', id],
    queryFn: () => contestService.getContestLeaderboard(Number(id)),
    enabled: !!id && activeTab === 'leaderboard'
  });

  // Register for contest mutation
  const registerMutation = useMutation({
    mutationFn: () => contestService.registerForContest(Number(id)),
    onSuccess: () => {
      toast.success('Successfully registered for the contest!');
      queryClient.invalidateQueries({ queryKey: ['contest', id] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Registration failed');
    }
  });

  if (contestLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!contest) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Contest Not Found</h2>
          <p className="text-gray-600">The contest you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  const now = new Date();
  const startTime = new Date(contest.startTime);
  const endTime = new Date(contest.endTime);
  const status = now < startTime ? 'upcoming' : now <= endTime ? 'live' : 'completed';

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'live': return 'bg-green-100 text-green-800 border-green-200';
      case 'upcoming': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'completed': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const tabs = [
    { key: 'overview', label: 'Overview' },
    { key: 'problems', label: 'Problems' },
    { key: 'leaderboard', label: 'Leaderboard' },
    ...(isAuthenticated ? [{ key: 'my-submissions', label: 'My Submissions' }] : [])
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Contest Header */}
      <Card className="mb-8">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-4">
              <h1 className="text-3xl font-bold text-gray-900">{contest.title}</h1>
              <span className={`px-3 py-1 text-sm font-medium rounded-full border ${getStatusColor(status)}`}>
                {status.toUpperCase()}
              </span>
            </div>

            {contest.description && (
              <p className="text-gray-600 mb-6 leading-relaxed">{contest.description}</p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="flex items-center text-gray-600">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <div className="text-sm font-medium">Duration</div>
                  <div className="text-sm">
                    {contest.durationMinutes ? 
                      `${Math.floor(contest.durationMinutes / 60)}h ${contest.durationMinutes % 60}m` : 
                      'TBD'
                    }
                  </div>
                </div>
              </div>

              <div className="flex items-center text-gray-600">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a1 1 0 012 0v4a1 1 0 11-2 0zM16 7V3a1 1 0 012 0v4a1 1 0 11-2 0zM7 11h10M7 15h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <div>
                  <div className="text-sm font-medium">Start Time</div>
                  <div className="text-sm">{format(startTime, 'MMM dd, HH:mm')}</div>
                </div>
              </div>

              <div className="flex items-center text-gray-600">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <div>
                  <div className="text-sm font-medium">Participants</div>
                  <div className="text-sm">{contest.currentParticipants || 0}</div>
                </div>
              </div>

              <div className="flex items-center text-gray-600">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <div>
                  <div className="text-sm font-medium">Type</div>
                  <div className="text-sm">{contest.type || 'Standard'}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="ml-8">
            {isAuthenticated && status === 'upcoming' && !contest.isRegistered && (
              <Button 
                onClick={() => registerMutation.mutate()}
                isLoading={registerMutation.isPending}
              >
                Register
              </Button>
            )}
            {isAuthenticated && status === 'live' && (
              <Button>
                Join Contest
              </Button>
            )}
            {contest.isRegistered && (
              <div className="text-center">
                <div className="text-green-600 font-medium mb-2">✓ Registered</div>
                {status === 'upcoming' && (
                  <div className="text-sm text-gray-600">
                    Starts {formatDistanceToNow(startTime, { addSuffix: true })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </Card>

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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Contest Information</h2>
              <div className="prose max-w-none">
                <p className="text-gray-700 leading-relaxed">
                  {contest.description || "Welcome to this programming contest! Test your coding skills against challenging problems and compete with programmers from around the world."}
                </p>
                
                <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-2">Rules & Guidelines</h3>
                <ul className="text-gray-700 space-y-1">
                  <li>• Each problem has a specific time and memory limit</li>
                  <li>• Solutions are judged automatically against test cases</li>
                  <li>• Penalty time is added for wrong submissions</li>
                  <li>• Rankings are based on problems solved and total time</li>
                  <li>• Contest is {contest.isRated ? 'rated' : 'unrated'}</li>
                </ul>
              </div>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Contest Stats</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Registered</span>
                  <span className="font-medium">{contest.currentParticipants || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Max Participants</span>
                  <span className="font-medium">{contest.maxParticipants || 'Unlimited'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Problems</span>
                  <span className="font-medium">{contest.problemCount || 'TBD'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Rated</span>
                  <span className="font-medium">{contest.isRated ? 'Yes' : 'No'}</span>
                </div>
              </div>
            </Card>

            {contest.prizePool && (
              <Card>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Prize Pool</h3>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600 mb-2">
                    {contest.prizePool}
                  </div>
                  <div className="text-sm text-gray-600">Total Prize Money</div>
                </div>
              </Card>
            )}
          </div>
        </div>
      )}

      {activeTab === 'problems' && (
        <Card>
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Contest Problems</h2>
          {problemsLoading ? (
            <div className="flex justify-center py-8">
              <LoadingSpinner />
            </div>
          ) : problems?.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Problem
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Difficulty
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Solved
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Points
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {problems.map((problem: any, index: number) => (
                    <tr key={problem.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-start">
                          <span className="text-gray-500 mr-3 mt-1">{String.fromCharCode(65 + index)}.</span>
                          <div>
                            <Link
                              to={status === 'live' ? `/contest/${id}/problem/${problem.id}` : `/problems/${problem.id}`}
                              className="text-blue-600 hover:text-blue-800 font-medium"
                            >
                              {problem.title}
                            </Link>
                            <div className="text-sm text-gray-600 mt-1">
                              {problem.totalSubmissions || 0} submissions
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <DifficultyBadge difficulty={problem.difficulty} />
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {problem.solvedCount || 0}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {problem.points || 100}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              Contest problems will be revealed when the contest starts
            </div>
          )}
        </Card>
      )}

      {activeTab === 'leaderboard' && (
        <Card>
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Leaderboard</h2>
          {leaderboardLoading ? (
            <div className="flex justify-center py-8">
              <LoadingSpinner />
            </div>
          ) : leaderboard?.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Rank
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Participant
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Score
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Problems
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Penalty
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {leaderboard.map((entry: any, index: number) => (
                    <tr key={entry.username} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`font-bold text-lg ${
                          index === 0 ? 'text-yellow-600' :
                          index === 1 ? 'text-gray-500' :
                          index === 2 ? 'text-orange-600' :
                          'text-gray-900'
                        }`}>
                          #{index + 1}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-medium text-sm mr-3">
                            {entry.username.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-medium text-gray-900">{entry.username}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {entry.totalScore || 0}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {entry.problemsSolved || 0}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {entry.penaltyTime ? `${Math.floor(entry.penaltyTime / 60)}:${(entry.penaltyTime % 60).toString().padStart(2, '0')}` : '00:00'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              No participants yet
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
