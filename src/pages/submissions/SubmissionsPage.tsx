import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { submissionService } from '@/services/submissions';
import Card from '@/components/common/Card';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import DifficultyBadge from '@/components/problem/DifficultyBadge';

type SubmissionFilter = 'all' | 'accepted' | 'wrong_answer' | 'time_limit_exceeded';

export default function SubmissionsPage() {
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState<SubmissionFilter>('all');

  const { data: submissionsData, isLoading } = useQuery({
    queryKey: ['mySubmissions', page, statusFilter],
    queryFn: () => submissionService.getMySubmissions(page, 20, {
      status: statusFilter !== 'all' ? statusFilter.toUpperCase() : undefined
    })
  });

  const { data: stats } = useQuery({
    queryKey: ['submissionStats'],
    queryFn: submissionService.getSubmissionStats
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACCEPTED': return 'text-green-600';
      case 'WRONG_ANSWER': return 'text-red-600';
      case 'TIME_LIMIT_EXCEEDED': return 'text-yellow-600';
      case 'MEMORY_LIMIT_EXCEEDED': return 'text-orange-600';
      case 'RUNTIME_ERROR': return 'text-purple-600';
      case 'COMPILATION_ERROR': return 'text-pink-600';
      case 'PENDING': 
      case 'JUDGING': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  };

  const formatStatus = (status: string) => {
    return status.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const filterOptions = [
    { key: 'all', label: 'All Submissions' },
    { key: 'accepted', label: 'Accepted' },
    { key: 'wrong_answer', label: 'Wrong Answer' },
    { key: 'time_limit_exceeded', label: 'Time Limit Exceeded' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">My Submissions</h1>
        <p className="text-gray-600">
          Track your problem-solving progress and submission history
        </p>
      </div>

      {/* Stats Overview */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {stats.totalSubmissions || 0}
              </div>
              <div className="text-sm text-gray-600">Total Submissions</div>
            </div>
          </Card>

          <Card>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">
                {stats.acceptedSubmissions || 0}
              </div>
              <div className="text-sm text-gray-600">Accepted</div>
            </div>
          </Card>

          <Card>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">
                {stats.acceptanceRate ? `${stats.acceptanceRate.toFixed(1)}%` : '0%'}
              </div>
              <div className="text-sm text-gray-600">Acceptance Rate</div>
            </div>
          </Card>

          <Card>
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600 mb-2">
                {stats.averageRuntime ? `${stats.averageRuntime}ms` : '-'}
              </div>
              <div className="text-sm text-gray-600">Avg Runtime</div>
            </div>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card className="mb-8">
        <div className="flex flex-wrap gap-2">
          {filterOptions.map(option => (
            <button
              key={option.key}
              onClick={() => {
                setStatusFilter(option.key as SubmissionFilter);
                setPage(0);
              }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                statusFilter === option.key
                  ? 'bg-blue-100 text-blue-800 border border-blue-200'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </Card>

      {/* Submissions Table */}
      {submissionsData?.content?.length > 0 ? (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Problem
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Language
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Runtime
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Memory
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Submitted
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {submissionsData.content.map((submission: any) => (
                  <tr key={submission.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <Link
                          to={`/problems/${submission.problemId}`}
                          className="text-blue-600 hover:text-blue-800 font-medium"
                        >
                          {submission.problemTitle}
                        </Link>
                        <div className="text-sm text-gray-500 mt-1">
                          ID: {submission.problemId}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className={`font-medium ${getStatusColor(submission.status)}`}>
                          {formatStatus(submission.status)}
                        </span>
                        {submission.testCasesPassed && submission.testCasesTotal && (
                          <span className="text-sm text-gray-500 ml-2">
                            ({submission.testCasesPassed}/{submission.testCasesTotal})
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {submission.language}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {submission.runtimeMs ? `${submission.runtimeMs}ms` : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {submission.memoryKb ? `${Math.round(submission.memoryKb / 1024)}MB` : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(submission.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {submissionsData.totalPages > 1 && (
            <div className="bg-gray-50 px-6 py-4 flex items-center justify-between border-t border-gray-200">
              <div className="text-sm text-gray-700">
                Showing {page * 20 + 1} to {Math.min((page + 1) * 20, submissionsData.totalElements)} of {submissionsData.totalElements} submissions
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page === 0}
                  onClick={() => setPage(page - 1)}
                >
                  Previous
                </Button>
                <span className="text-sm text-gray-600">
                  Page {page + 1} of {submissionsData.totalPages}
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page >= submissionsData.totalPages - 1}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </Card>
      ) : (
        <Card>
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No submissions found</h3>
            <p className="text-gray-600 mb-4">
              {statusFilter === 'all' 
                ? "You haven't made any submissions yet. Start solving problems!"
                : `No ${filterOptions.find(f => f.key === statusFilter)?.label.toLowerCase()} submissions found.`
              }
            </p>
            <Link to="/problems">
              <Button>Browse Problems</Button>
            </Link>
          </div>
        </Card>
      )}
    </div>
  );
}
