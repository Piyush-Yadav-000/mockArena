// API Response Types - Matching Backend ApiResponse exactly
export interface ApiResponse<T = any> {
  message: string;
  success: boolean;
  data?: T;
  timestamp?: string;  // ✅ Added timestamp for consistency
  status?: number;     // ✅ Added status code
}

export interface PagedResponse<T> {
  content: T[];
  page: {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
  };
  first: boolean;
  last: boolean;
  empty: boolean;
  numberOfElements?: number;  // ✅ Added for completeness
  sort?: {                   // ✅ Added sort info
    sorted: boolean;
    unsorted: boolean;
    empty: boolean;
  };
}

export interface ApiError {
  message: string;
  status: number;
  timestamp: string;
  path: string;
  errors?: FieldError[];
  trace?: string;           // ✅ Added for debug info
  error?: string;           // ✅ Added error type
}

export interface FieldError {
  field: string;
  message: string;
  rejectedValue?: any;
  code?: string;            // ✅ Added error code
  defaultMessage?: string;   // ✅ Added default message
}

export interface PageRequest {
  page?: number;
  size?: number;
  sort?: string;
  direction?: 'ASC' | 'DESC';
}

// ✅ Added common HTTP status codes enum
export enum HttpStatus {
  OK = 200,
  CREATED = 201,
  NO_CONTENT = 204,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  CONFLICT = 409,
  INTERNAL_SERVER_ERROR = 500,
  BAD_GATEWAY = 502,
  SERVICE_UNAVAILABLE = 503
}

// ✅ Added validation helper types
export interface ValidationResult {
  isValid: boolean;
  errors: FieldError[];
}
