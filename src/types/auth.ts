export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  confirmPassword?: string; // Optional for form validation
}

// ✅ This matches your BACKEND LoginResponse.java exactly
export interface LoginResponse {
  token: string;
  type?: string; // "Bearer"
  username: string;
  email: string;
  role: string;
  id?: number; // Optional since backend doesn't return it
}

export interface User {
  id: number;
  username: string;
  email: string;
  role: string;
}

// Additional auth types
export interface AuthError {
  message: string;
  code?: string;
}

export interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
}
