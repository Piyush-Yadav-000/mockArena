import { api } from './api';
import type { Problem, ProblemFilterRequest, Difficulty } from '@/types/problem';

export const problemService = {
  // Fixed: Properly handle query parameters
  getProblems: async (params?: {
    page?: number;
    size?: number;
    search?: string;
    difficulties?: Difficulty[];
    sortBy?: string;
    sortDir?: string;
  }) => {
    const searchParams = new URLSearchParams();
    
    // Add parameters only if they exist
    if (params?.page !== undefined) searchParams.append('page', params.page.toString());
    if (params?.size !== undefined) searchParams.append('size', params.size.toString());
    if (params?.search) searchParams.append('search', params.search);
    if (params?.sortBy) searchParams.append('sortBy', params.sortBy);
    if (params?.sortDir) searchParams.append('sortDir', params.sortDir);
    
    // Handle difficulties array properly
    if (params?.difficulties && params.difficulties.length > 0) {
      params.difficulties.forEach(difficulty => {
        searchParams.append('difficulties', difficulty);
      });
    }

    const response = await api.get(`/problems?${searchParams.toString()}`);
    return response.data;
  },

  // Get single problem
  getProblem: async (id: number): Promise<Problem> => {
    const response = await api.get(`/problems/${id}`);
    return response.data;
  },

  // Search problems with specific endpoint
  searchProblems: async (params?: {
    query?: string;
    difficulties?: string[];
    page?: number;
    size?: number;
  }) => {
    const searchParams = new URLSearchParams();
    
    if (params?.query) searchParams.append('query', params.query);
    if (params?.page !== undefined) searchParams.append('page', params.page.toString());
    if (params?.size !== undefined) searchParams.append('size', params.size.toString());
    
    if (params?.difficulties && params.difficulties.length > 0) {
      params.difficulties.forEach(difficulty => {
        searchParams.append('difficulties', difficulty);
      });
    }

    const response = await api.get(`/problems/search?${searchParams.toString()}`);
    return response.data;
  },

  // Get popular problems
  getPopularProblems: async (limit = 10) => {
    const response = await api.get(`/problems/popular?limit=${limit}`);
    return response.data;
  },

  // Get random problems
  getRandomProblems: async (count = 3, difficulty?: Difficulty) => {
    const searchParams = new URLSearchParams();
    if (difficulty) searchParams.append('difficulty', difficulty);
    
    const response = await api.get(`/problems/random?${searchParams.toString()}`);
    return response.data;
  },

  // Get problems by difficulty
  getProblemsByDifficulty: async (difficulty: Difficulty) => {
    const response = await api.get(`/problems/difficulty/${difficulty}`);
    return response.data;
  },

  // Create problem (admin only)
  createProblem: async (data: any) => {
    const response = await api.post('/problems', data);
    return response.data;
  },

  // Update problem (admin only)
  updateProblem: async (id: number, data: any) => {
    const response = await api.put(`/problems/${id}`, data);
    return response.data;
  },

  // Delete problem (admin only)
  deleteProblem: async (id: number) => {
    const response = await api.delete(`/problems/${id}`);
    return response.data;
  }
};
