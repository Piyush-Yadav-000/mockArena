import { api } from './api';
import type { ContestResponse, LeaderboardEntry } from '@/types/contest';

export const contestService = {
  // Get all contests with filters
  getContests: async (params?: {
    page?: number;
    size?: number;
    status?: string;
  }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.size) searchParams.append('size', params.size.toString());
    if (params?.status) searchParams.append('status', params.status);
    
    const response = await api.get(`/contests?${searchParams.toString()}`);
    return response.data;
  },

  // Get contest by ID
  getContest: async (id: number): Promise<ContestResponse> => {
    const response = await api.get(`/contests/${id}`);
    return response.data;
  },

  // Register for contest
  registerForContest: async (id: number) => {
    const response = await api.post(`/contests/${id}/register`);
    return response.data;
  },

  // Get contest leaderboard
  getContestLeaderboard: async (id: number): Promise<LeaderboardEntry[]> => {
    const response = await api.get(`/contests/${id}/leaderboard`);
    return response.data;
  },

  // Get contest stats
  getContestStats: async (id: number) => {
    const response = await api.get(`/contests/${id}/stats`);
    return response.data;
  },

  // Get user's contests
  getMyContests: async (page = 0, size = 10) => {
    const response = await api.get(`/contests/my?page=${page}&size=${size}`);
    return response.data;
  },

  // Get upcoming contests
  getUpcomingContests: async (page = 0, size = 10) => {
    const response = await api.get(`/contests/upcoming?page=${page}&size=${size}`);
    return response.data;
  },

  // Get live contests
  getLiveContests: async (page = 0, size = 10) => {
    const response = await api.get(`/contests/live?page=${page}&size=${size}`);
    return response.data;
  }
};
