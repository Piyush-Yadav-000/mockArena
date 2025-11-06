export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

export interface Problem {
  id: number;
  title: string;
  slug: string;
  description: string;
  inputFormat?: string;
  outputFormat?: string;
  constraints?: string;
  sampleInput?: string;
  sampleOutput?: string;
  explanation?: string;
  difficulty: Difficulty;
  timeLimitMs: number;
  memoryLimitMb: number;
  acceptanceRate?: number;
  totalSubmissions?: number;
  acceptedSubmissions?: number;
  likesCount?: number;
  dislikesCount?: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  isPremium: boolean;
  editorial?: string;
  solutionTemplate?: string;
  tags?: ProblemTag[];
  isActive: boolean;
  isSolved?: boolean;
}

export interface ProblemTag {
  id: number;
  name: string;
  displayName: string;
  description?: string;
  category: 'ALGORITHM' | 'DATA_STRUCTURE' | 'MATH' | 'STRING' | 'DYNAMIC_PROGRAMMING' | 'GRAPH' | 'TREE' | 'OTHER';
  colorCode?: string;
  sortOrder: number;
  isActive: boolean;
}

export interface ProblemFilterRequest {
  search?: string;
  difficulties?: Difficulty[];
  tagIds?: number[];
  company?: string;
  premium?: boolean;
}

export interface TagWithCountResponse {
  tag: string;
  count: number;
  displayName: string;
}
