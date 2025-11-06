import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: number;
  username: string;
  email: string;
  role: string;
}

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  clearCache: () => void;
  updateUser: (user: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      
      login: (token: string, user: User) => {
        console.log('AuthStore: Logging in user:', user.username);
        
        // Clear any existing cache when new user logs in
        if (typeof window !== 'undefined') {
          // Clear React Query cache
          window.dispatchEvent(new CustomEvent('auth-login', { 
            detail: { user, token } 
          }));
        }
        
        set({
          token,
          user,
          isAuthenticated: true,
        });
      },
      
      logout: () => {
        console.log('AuthStore: Logging out user');
        
        // Clear cache on logout
        if (typeof window !== 'undefined') {
          // Clear React Query cache
          window.dispatchEvent(new CustomEvent('auth-logout'));
        }
        
        set({
          token: null,
          user: null,
          isAuthenticated: false,
        });
      },
      
      clearCache: () => {
        // Helper function to manually clear cache
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('auth-cache-clear'));
        }
      },

      updateUser: (updatedUser: Partial<User>) => {
        const currentUser = get().user;
        if (currentUser) {
          set({
            user: { ...currentUser, ...updatedUser }
          });
        }
      },
    }),
    {
      name: 'auth-storage',
      version: 3, // Increment version to force cache clear
      migrate: (persistedState: any, version: number) => {
        console.log('AuthStore: Migrating from version', version);
        if (version < 3) {
          // Clear old cache when migrating
          return {
            token: null,
            user: null,
            isAuthenticated: false,
          };
        }
        return persistedState;
      },
    }
  )
);
