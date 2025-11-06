import { api } from './api';
import { LoginRequest, RegisterRequest, LoginResponse } from '@/types/auth';

export const authService = {
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await api.post('/auth/login', data);
    return response.data;
  },

  register: async (data: RegisterRequest): Promise<LoginResponse> => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
  },

  refreshToken: async (): Promise<LoginResponse> => {
    const response = await api.post('/auth/refresh');
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  // Helper to check if user is authenticated
  isAuthenticated: (): boolean => {
    const token = localStorage.getItem('auth-storage');
    if (!token) return false;
    
    try {
      const parsedAuth = JSON.parse(token);
      return !!(parsedAuth.state?.token && parsedAuth.state?.user);
    } catch {
      return false;
    }
  }
};
