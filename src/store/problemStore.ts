import { create } from 'zustand';
import { Problem, ProblemFilterRequest } from '@/types';

interface ProblemStore {
  problems: Problem[];
  selectedProblem: Problem | null;
  filters: ProblemFilterRequest;
  isLoading: boolean;
  setProblems: (problems: Problem[]) => void;
  setSelectedProblem: (problem: Problem | null) => void;
  setFilters: (filters: ProblemFilterRequest) => void;
  setLoading: (loading: boolean) => void;
}

export const useProblemStore = create<ProblemStore>((set) => ({
  problems: [],
  selectedProblem: null,
  filters: {},
  isLoading: false,
  setProblems: (problems) => set({ problems }),
  setSelectedProblem: (selectedProblem) => set({ selectedProblem }),
  setFilters: (filters) => set({ filters }),
  setLoading: (isLoading) => set({ isLoading }),
}));
