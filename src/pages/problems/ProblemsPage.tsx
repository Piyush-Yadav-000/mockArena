import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { problemService } from '@/services/problems';
import SearchBox from '@/components/common/SearchBox';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import DifficultyBadge from '@/components/problem/DifficultyBadge';
import { Difficulty } from '@/types/problem';

export default function ProblemsPage() {
  const [search, setSearch] = useState('');
  const [selectedDifficulties, setSelectedDifficulties] = useState<Difficulty[]>([]);
  const [page, setPage] = useState(0);

  // FIXED: Properly pass parameters to the service
  const { data: problemsData, isLoading, error } = useQuery({
    queryKey: ['problems', page, search, selectedDifficulties],
    queryFn: () => problemService.getProblems({
      page,
      size: 20,
      search: search || undefined,
      difficulties: selectedDifficulties.length > 0 ? selectedDifficulties : undefined,
      sortBy: 'createdAt',
      sortDir: 'desc'
    }),
    retry: 1,
    // Add error handling
    onError: (error: any) => {
      console.error('Error fetching problems:', error);
    }
  });

  const handleDifficultyToggle = (difficulty: Difficulty) => {
    setSelectedDifficulties(prev => 
      prev.includes(difficulty)
        ? prev.filter(d => d !== difficulty)
        : [...prev, difficulty]
    );
    setPage(0);
  };

  const clearFilters = () => {
    setSearch('');
    setSelectedDifficulties([]);
    setPage(0);
  };

  // Add error display
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-2">Error Loading Problems</h2>
          <p className="text-gray-600">{(error as any)?.message || 'Failed to load problems'}</p>
          <Button onClick={() => window.location.reload()} className="mt-4">
            Retry
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Problems</h1>
        <p className="text-gray-600">
          Solve algorithmic challenges and improve your programming skills
        </p>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-2">
            <SearchBox
              value={search}
              onChange={setSearch}
              placeholder="Search problems..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Difficulty
            </label>
            <div className="flex flex-wrap gap-2">
              {(['EASY', 'MEDIUM', 'HARD'] as Difficulty[]).map(difficulty => (
                <button
                  key={difficulty}
                  onClick={() => handleDifficultyToggle(difficulty)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                    selectedDifficulties.includes(difficulty)
                      ? difficulty === 'EASY' 
                        ? 'bg-green-100 text-green-800 border-green-300'
                        : difficulty === 'MEDIUM'
                        ? 'bg-yellow-100 text-yellow-800 border-yellow-300'
                        : 'bg-red-100 text-red-800 border-red-300'
                      : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {difficulty}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-end">
            <Button
              variant="secondary"
              size="sm"
              onClick={clearFilters}
              disabled={!search && selectedDifficulties.length === 0}
            >
              Clear Filters
            </Button>
          </div>
        </div>
      </div>

      {/* Problems Table */}
      {problemsData?.content?.length > 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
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
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {problemsData.content.map((problem: any, index: number) => (
                  <tr key={problem.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-start">
                        <div className="text-sm text-gray-500 mr-4 mt-1 min-w-[2rem]">
                          {page * 20 + index + 1}.
                        </div>
                        <div>
                          <Link
                            to={`/problems/${problem.id}`}
                            className="text-blue-600 hover:text-blue-800 font-medium"
                          >
                            {problem.title}
                          </Link>
                          <div className="text-sm text-gray-600 mt-1">
                            By {problem.createdBy}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <DifficultyBadge difficulty={problem.difficulty} />
                    </td>
                    <td className="px-6 py-4">
                      {problem.isSolved ? (
                        <span className="inline-flex items-center text-green-600 text-sm">
                          <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          Solved
                        </span>
                      ) : (
                        <span className="text-gray-400 text-sm">Unsolved</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {problemsData.totalPages > 1 && (
            <div className="bg-gray-50 px-6 py-4 flex items-center justify-between border-t border-gray-200">
              <div className="text-sm text-gray-700">
                Showing {page * 20 + 1} to {Math.min((page + 1) * 20, problemsData.totalElements || 0)} of {problemsData.totalElements || 0} problems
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
                  Page {page + 1} of {problemsData.totalPages || 1}
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page >= (problemsData.totalPages || 1) - 1}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="text-gray-400 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No problems found</h3>
          <p className="text-gray-600 mb-4">
            {search || selectedDifficulties.length > 0 
              ? 'Try adjusting your search criteria'
              : 'No problems available at the moment'
            }
          </p>
          {(search || selectedDifficulties.length > 0) && (
            <Button onClick={clearFilters}>Clear Filters</Button>
          )}
        </div>
      )}
    </div>
  );
}
