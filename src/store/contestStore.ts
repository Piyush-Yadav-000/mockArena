import { create } from 'zustand';
import type { Contest, LeaderboardEntry } from '@/types/contest';

interface ContestState {
  // State
  contests: Contest[];
  currentContest: Contest | null;
  leaderboard: LeaderboardEntry[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setContests: (contests: Contest[]) => void;
  setCurrentContest: (contest: Contest | null) => void;
  setLeaderboard: (leaderboard: LeaderboardEntry[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useContestStore = create<ContestState>((set) => ({
  // Initial state
  contests: [],
  currentContest: null,
  leaderboard: [],
  isLoading: false,
  error: null,
  
  // Actions
  setContests: (contests) => set({ contests }),
  setCurrentContest: (contest) => set({ currentContest: contest }),
  setLeaderboard: (leaderboard) => set({ leaderboard }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),
}));
