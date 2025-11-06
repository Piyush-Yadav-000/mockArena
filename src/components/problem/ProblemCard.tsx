import { Link } from 'react-router-dom';
import DifficultyBadge from './DifficultyBadge';
import Card from '@/components/common/Card';
import { Problem } from '@/types/problem';

interface ProblemCardProps {
  problem: Problem;
}

export default function ProblemCard({ problem }: ProblemCardProps) {
  return (
    <Card hover className="h-full">
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-lg font-semibold text-gray-900 line-clamp-2 flex-1">
            <Link 
              to={`/problems/${problem.id}`}
              className="hover:text-blue-600 transition-colors"
            >
              {problem.title}
            </Link>
          </h3>
          <DifficultyBadge difficulty={problem.difficulty} />
        </div>

        {/* Description */}
        <p className="text-gray-600 text-sm mb-4 line-clamp-3 flex-1">
          {problem.description}
        </p>

        {/* Tags */}
        {problem.tags && problem.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {problem.tags.slice(0, 3).map(tag => (
              <span
                key={tag.id}
                className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-md"
              >
                {tag.displayName}
              </span>
            ))}
            {problem.tags.length > 3 && (
              <span className="px-2 py-1 bg-gray-100 text-gray-500 text-xs rounded-md">
                +{problem.tags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Stats */}
        <div className="flex items-center justify-between text-sm text-gray-500 mt-auto pt-4 border-t border-gray-100">
          <div className="flex items-center gap-4">
            {problem.totalSubmissions && (
              <span>{problem.totalSubmissions} submissions</span>
            )}
            {problem.acceptanceRate && (
              <span>{problem.acceptanceRate.toFixed(1)}% acceptance</span>
            )}
          </div>
          
          {problem.isSolved && (
            <div className="flex items-center text-green-600">
              <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              Solved
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
