import { Difficulty } from '@/types/problem';

interface DifficultyBadgeProps {
  difficulty: Difficulty;
  size?: 'sm' | 'md' | 'lg';
}

export default function DifficultyBadge({ difficulty, size = 'sm' }: DifficultyBadgeProps) {
  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base'
  };

  const colorClasses = {
    EASY: 'bg-green-100 text-green-800 border-green-200',
    MEDIUM: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    HARD: 'bg-red-100 text-red-800 border-red-200'
  };

  return (
    <span
      className={`
        inline-flex items-center font-medium rounded-full border
        ${sizeClasses[size]} ${colorClasses[difficulty]}
      `}
    >
      {difficulty}
    </span>
  );
}
