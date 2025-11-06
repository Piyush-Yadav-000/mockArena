export const APP_CONFIG = {
  name: 'MockArena',
  version: '1.0.0',
  description: 'Competitive Programming Platform',
} as const;

export const API_ENDPOINTS = {
  AUTH: '/auth',
  PROBLEMS: '/problems',
  CONTESTS: '/contests',
  SUBMISSIONS: '/submissions',
  USERS: '/users',
} as const;

export const DIFFICULTY_COLORS = {
  EASY: 'success',
  MEDIUM: 'warning', 
  HARD: 'danger',
} as const;

export const SUBMISSION_STATUS_COLORS = {
  ACCEPTED: 'success',
  WRONG_ANSWER: 'danger',
  TIME_LIMIT_EXCEEDED: 'warning',
  RUNTIME_ERROR: 'danger',
  COMPILATION_ERROR: 'gray',
  PENDING: 'warning',
} as const;

export const LANGUAGE_EXTENSIONS = {
  71: 'py',   // Python
  62: 'java', // Java
  54: 'cpp',  // C++
  50: 'c',    // C
  63: 'js',   // JavaScript
} as const;
