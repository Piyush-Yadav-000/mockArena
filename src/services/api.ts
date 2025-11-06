import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/authStore';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for auth token
api.interceptors.request.use(
  (config) => {
    // ✅ Get token from Zustand store instead of localStorage directly
    const authStorage = localStorage.getItem('auth-storage');
    let token = null;
    
    if (authStorage) {
      try {
        const parsedAuth = JSON.parse(authStorage);
        token = parsedAuth.state?.token;
      } catch {
        // Handle parsing error silently
      }
    }
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || 'An error occurred';
    
    if (error.response?.status === 401) {
      // ✅ Clear auth store and redirect on 401
      const { logout } = useAuthStore.getState();
      logout();
      
      if (window.location.pathname !== '/auth/login') {
        window.location.href = '/auth/login';
      }
      
      toast.error('Session expired. Please login again.');
      return Promise.reject(error);
    }

    // ✅ Don't show toast for expected errors (like login failures)
    const isLoginError = error.config?.url?.includes('/auth/login');
    if (!isLoginError) {
      toast.error(message);
    }
    
    return Promise.reject(error);
  }
);
