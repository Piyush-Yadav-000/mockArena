import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { contestService } from '@/services/contests';
import Card from '@/components/common/Card';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { format, formatDistanceToNow, isPast, isFuture } from 'date-fns';

type ContestFilter = 'all' | 'upcoming' | 'live' | 'completed';

export default function ContestsPage() {
  const [activeTab, setActiveTab] = useState<ContestFilter>('all');
  const [page, setPage] = useState(0);

  const { data: contestsData, isLoading } = useQuery({
    queryKey: ['contests', activeTab, page],
    queryFn: () => {
      const params = { page, size: 12 };
      switch (activeTab) {
        case 'upcoming':
          return contestService.getUpcomingContests(page, 12);
        case 'live':
          return contestService.getLiveContests(page, 12);
        default:
          return contestService.getContests({...params, status: activeTab !== 'all' ? activeTab : undefined});
      }
    }
  });

  const getContestStatus = (contest: any) => {
    const now = new Date();
    const startTime = new Date(contest.startTime);
    const endTime = new Date(contest.endTime);

    if (now < startTime) return 'upcoming';
    if (now >= startTime && now <= endTime) return 'live';
    return 'completed';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'live': return 'bg-green-100 text-green-800 border-green-200';
      case 'upcoming': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'completed': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const tabs = [
    { key: 'all', label: 'All Contests' },
    { key: 'upcoming', label: 'Upcoming' },
    { key: 'live', label: 'Live' },
    { key: 'completed', label: 'Completed' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Contests</h1>
        <p className="text-gray-600">
          Participate in programming contests and compete with developers worldwide
        </p>
      </div>

      {/* Tabs */}
      <div className="mb-8">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8">
            {tabs.map(tab => (
              <button
                key={tab.key}
                onClick={() => {
                  setActiveTab(tab.key as ContestFilter);
                  setPage(0);
                }}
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

      {/* Contests Grid */}
      {contestsData?.content?.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {contestsData.content.map((contest: any) => {
              const status = getContestStatus(contest);
              const startTime = new Date(contest.startTime);
              const endTime = new Date(contest.endTime);
              
              return (
                <Card key={contest.id} hover>
                  <div className="flex flex-col h-full">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-900 line-clamp-2 flex-1 mr-2">
                        <Link 
                          to={`/contests/${contest.id}`}
                          className="hover:text-blue-600 transition-colors"
                        >
                          {contest.title}
                        </Link>
                      </h3>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(status)}`}>
                        {status.toUpperCase()}
                      </span>
                    </div>

                    {/* Description */}
                    {contest.description && (
                      <p className="text-gray-600 text-sm mb-4 line-clamp-3 flex-1">
                        {contest.description}
                      </p>
                    )}

                    {/* Contest Info */}
                    <div className="space-y-3 text-sm text-gray-600">
                      <div className="flex items-center">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>
                          {status === 'live' 
                            ? `Ends ${formatDistanceToNow(endTime, { addSuffix: true })}`
                            : status === 'upcoming'
                            ? `Starts ${formatDistanceToNow(startTime, { addSuffix: true })}`
                            : `Ended ${formatDistanceToNow(endTime, { addSuffix: true })}`
                          }
                        </span>
                      </div>

                      <div className="flex items-center">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a1 1 0 012 0v4a1 1 0 11-2 0zM16 7V3a1 1 0 012 0v4a1 1 0 11-2 0zM7 11h10M7 15h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span>
                          {format(startTime, 'MMM dd, yyyy HH:mm')} - {format(endTime, 'HH:mm')}
                        </span>
                      </div>

                      <div className="flex items-center">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <span>{contest.currentParticipants || 0} participants</span>
                      </div>

                      {contest.durationMinutes && (
                        <div className="flex items-center">
                          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                          <span>{Math.floor(contest.durationMinutes / 60)}h {contest.durationMinutes % 60}m</span>
                        </div>
                      )}
                    </div>

                    {/* Action Button */}
                    <div className="mt-6 pt-4 border-t border-gray-200">
                      <Link to={`/contests/${contest.id}`}>
                        <Button 
                          className="w-full"
                          variant={status === 'live' ? 'primary' : status === 'upcoming' ? 'secondary' : 'ghost'}
                        >
                          {status === 'live' 
                            ? 'Join Contest' 
                            : status === 'upcoming'
                            ? 'View Details'
                            : 'View Results'
                          }
                        </Button>
                      </Link>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Pagination */}
          {contestsData.totalPages > 1 && (
            <div className="flex items-center justify-center gap-4">
              <Button
                variant="secondary"
                disabled={page === 0}
                onClick={() => setPage(page - 1)}
              >
                Previous
              </Button>
              
              <span className="text-gray-600">
                Page {page + 1} of {contestsData.totalPages}
              </span>
              
              <Button
                variant="secondary"
                disabled={page >= contestsData.totalPages - 1}
                onClick={() => setPage(page + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No contests found</h3>
          <p className="text-gray-600">
            {activeTab === 'all' 
              ? 'No contests are currently available.'
              : `No ${activeTab} contests at the moment.`
            }
          </p>
        </div>
      )}
    </div>
  );
}
