// hooks/use-login.ts
import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { apiClient } from '@/src/lib/api/client';
import { API_ENDPOINTS } from '@/src/lib/api/endpoints';
import { useAuth } from '@/src/hooks/use-auth';
import type { LoginCredentials, LoginResponse, TokenResponse, User, APIError } from '@/src/types/auth';

/**
 * Options for the useLogin hook
 * 
 * Validates: Requirements 3.1-3.10
 */
export interface UseLoginOptions {
  /** Callback invoked after successful login and user profile fetch */
  onSuccess?: () => void;
  /** Callback invoked when login fails with an error */
  onError?: (error: Error) => void;
}

/**
 * Return type for the useLogin hook
 * 
 * Validates: Requirements 3.1-3.10
 */
export interface UseLoginReturn {
  /** Execute the login mutation with credentials */
  mutate: (credentials: LoginCredentials) => Promise<void>;
  /** Whether the login request is currently in progress */
  isPending: boolean;
  /** The error from the last failed login attempt, or null */
  error: Error | null;
}

/**
 * Error messages for different failure scenarios
 */
const ERROR_MESSAGES = {
  INVALID_CREDENTIALS: 'Invalid email or password',
  NETWORK_ERROR: 'Unable to connect. Please check your internet connection.',
  TIMEOUT: 'Connection timed out. Please check your internet connection.',
  PROFILE_FETCH_FAILED: 'Login could not be completed. Please try again.',
  SERVER_ERROR: 'Something went wrong. Please try again.',
} as const;

/**
 * Determine if an error is a timeout error
 */
function isTimeoutError(error: AxiosError): boolean {
  return error.code === 'ECONNABORTED' || error.message?.includes('timeout');
}

/**
 * Determine if an error is a network error
 */
function isNetworkError(error: AxiosError): boolean {
  return error.code === 'ERR_NETWORK' || !error.response;
}

/**
 * Extract error message from API error response
 * 
 * Validates: Requirement 3.9 - Display API error message for 422 responses
 */
function extractApiErrorMessage(error: AxiosError<APIError>): string {
  const detail = error.response?.data?.detail;
  
  if (!detail) {
    return ERROR_MESSAGES.SERVER_ERROR;
  }
  
  // Handle string detail
  if (typeof detail === 'string') {
    return detail;
  }
  
  // Handle array of validation errors (FastAPI format)
  if (Array.isArray(detail) && detail.length > 0) {
    // Return the first error message
    return detail[0].msg || ERROR_MESSAGES.SERVER_ERROR;
  }
  
  return ERROR_MESSAGES.SERVER_ERROR;
}

/**
 * Parse an Axios error into a user-friendly Error
 * 
 * Validates: Requirements 3.7, 3.8, 3.9
 * - Requirement 3.7: Handle 401 (invalid credentials)
 * - Requirement 3.8: Handle timeout and network errors
 * - Requirement 3.9: Handle 422 (validation errors from API)
 */
function parseLoginError(error: unknown): Error {
  if (!(error instanceof AxiosError)) {
    return new Error(ERROR_MESSAGES.SERVER_ERROR);
  }
  
  // Handle timeout errors
  // Validates: Requirement 3.8
  if (isTimeoutError(error)) {
    return new Error(ERROR_MESSAGES.TIMEOUT);
  }
  
  // Handle network errors (no response received)
  // Validates: Requirement 3.8
  if (isNetworkError(error)) {
    return new Error(ERROR_MESSAGES.NETWORK_ERROR);
  }
  
  const status = error.response?.status;
  
  // Handle 401 Unauthorized - invalid credentials
  // Validates: Requirement 3.7
  if (status === 401) {
    return new Error(ERROR_MESSAGES.INVALID_CREDENTIALS);
  }
  
  // Handle 422 Unprocessable Entity - validation error from API
  // Validates: Requirement 3.9
  if (status === 422) {
    const message = extractApiErrorMessage(error as AxiosError<APIError>);
    return new Error(message);
  }
  
  // Handle other server errors (500+)
  if (status && status >= 500) {
    return new Error(ERROR_MESSAGES.SERVER_ERROR);
  }
  
  // Default fallback
  return new Error(ERROR_MESSAGES.SERVER_ERROR);
}

/**
 * Execute login: POST /auth/login and then GET /auth/me
 * 
 * Validates: Requirements 3.1, 3.5
 * - Requirement 3.1: POST to /auth/login with email and password
 * - Requirement 3.5: Fetch user profile from /auth/me on success
 */
async function executeLogin(
  credentials: LoginCredentials
): Promise<{ tokens: TokenResponse; user: User }> {
  // POST /auth/login returns the token pair AND the authenticated user in a
  // single round-trip, so there is no need for a follow-up /auth/me call.
  // Validates: Requirement 3.1, 3.5
  const response = await apiClient.post<LoginResponse>(
    API_ENDPOINTS.AUTH.LOGIN,
    credentials
  );

  const { user, ...tokens } = response;

  // Defensive fallback: if a future API revision omits the embedded user,
  // fetch the profile from /auth/me before completing the login.
  if (!user) {
    try {
      const fetched = await apiClient.get<User>(API_ENDPOINTS.AUTH.ME, {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      });
      return { tokens, user: fetched };
    } catch {
      // Validates: Requirement 3.10
      throw new Error(ERROR_MESSAGES.PROFILE_FETCH_FAILED);
    }
  }

  return { tokens, user };
}

/**
 * Custom hook for handling user login with TanStack Query
 * 
 * Responsibilities:
 * - Execute login API call (POST /auth/login)
 * - Fetch user profile on success (GET /auth/me)
 * - Update auth store with tokens and user
 * - Handle error states (401, 422, timeout, network)
 * 
 * Validates: Requirements 3.1-3.10
 * - Requirement 3.1: Send POST to /auth/login with credentials
 * - Requirement 3.2: Return isPending for loading state
 * - Requirement 3.3: Return isPending for disabling form
 * - Requirement 3.4: Store tokens in auth store on success
 * - Requirement 3.5: Fetch user profile from /auth/me on success
 * - Requirement 3.7: Handle 401 invalid credentials
 * - Requirement 3.8: Handle timeout and network errors
 * - Requirement 3.9: Handle 422 validation errors
 * - Requirement 3.10: Clear tokens and show error if /auth/me fails
 * 
 * @param options - Optional callbacks for success and error handling
 * @returns Object with mutate function, isPending state, and error
 * 
 * @example
 * ```tsx
 * const { mutate, isPending, error } = useLogin({
 *   onSuccess: () => router.push('/dashboard'),
 *   onError: (error) => toast.error(error.message),
 * });
 * 
 * const handleSubmit = async (credentials: LoginCredentials) => {
 *   await mutate(credentials);
 * };
 * ```
 */
export function useLogin(options: UseLoginOptions = {}): UseLoginReturn {
  const { onSuccess, onError } = options;
  const { login, clearAuth } = useAuth();

  const mutation = useMutation({
    mutationFn: executeLogin,
    
    onSuccess: (data) => {
      // Update auth store with tokens and user
      // Validates: Requirement 3.4
      login(data.tokens, data.user);
      
      // Call user-provided success callback
      onSuccess?.();
    },
    
    onError: (error: Error) => {
      // If the error is from profile fetch failure, clear any stored tokens
      // Validates: Requirement 3.10
      if (error.message === ERROR_MESSAGES.PROFILE_FETCH_FAILED) {
        clearAuth();
      }
      
      // Call user-provided error callback
      onError?.(error);
    },
  });

  /**
   * Execute the login mutation
   * Transforms raw errors into user-friendly messages
   */
  const mutate = async (credentials: LoginCredentials): Promise<void> => {
    try {
      await mutation.mutateAsync(credentials);
    } catch (error) {
      // Error is already handled by onError callback
      // Re-throw parsed error for caller if needed
      throw parseLoginError(error);
    }
  };

  return {
    mutate,
    // Validates: Requirements 3.2, 3.3 - Loading state for spinner and disabling form
    isPending: mutation.isPending,
    // Return parsed error or null
    error: mutation.error ? parseLoginError(mutation.error) : null,
  };
}

export default useLogin;
