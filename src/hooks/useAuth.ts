import { useAuthStore } from '@/store/authStore'; // Fixed import
import { authService } from '@/services/auth';  
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
// import type { LoginRequest } from '@/types/auth';


export const useAuth = () => {
  const { user, isAuthenticated, login, logout } = useAuthStore();

  const loginMutation = useMutation({
    mutationFn: authService.login,
    onSuccess: (data) => {
      login(data.user, data.token);
      toast.success('Welcome back!');
    },
    onError: () => {
      toast.error('Invalid credentials');
    }
  });

  return {
    user,
    isAuthenticated,
    login: loginMutation.mutate,
    logout,
    isLoading: loginMutation.isPending
  };
};
