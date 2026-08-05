// lib/auth/token-manager.ts
import axios, { AxiosError } from 'axios';
import { useAuthStore } from '@/src/stores/auth-store';
import { API_ENDPOINTS } from '@/src/lib/api/endpoints';
import type { TokenResponse } from '@/src/types/auth';

/**
 * Token Manager Configuration
 * - Max queue size: 10 requests
 * - Refresh timeout: 10 seconds
 *
 * Validates: Requirements 6.1, 6.5, 6.6, 6.7
 */
const TOKEN_MANAGER_CONFIG = {
  MAX_QUEUE_SIZE: 10,
  REFRESH_TIMEOUT_MS: 10000, // 10 seconds
  BASE_URL:
    process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8000/api/v1',
} as const;

/**
 * Queued request interface for managing concurrent 401 responses
 */
export interface QueuedRequest {
  resolve: (token: string) => void;
  reject: (error: Error) => void;
}

/**
 * Token Manager interface
 */
export interface TokenManager {
  isRefreshing: boolean;
  requestQueue: QueuedRequest[];
  refreshToken: () => Promise<string>;
  queueRequest: (request: QueuedRequest) => boolean;
  processQueue: (token: string | null, error?: Error) => void;
}

/**
 * Token refresh state
 * - isRefreshing: Prevents concurrent refresh attempts
 * - requestQueue: Holds pending requests during refresh
 */
let isRefreshing = false;
let requestQueue: QueuedRequest[] = [];

/**
 * Get the current refresh state
 */
export function getIsRefreshing(): boolean {
  return isRefreshing;
}

/**
 * Get the current queue length
 */
export function getQueueLength(): number {
  return requestQueue.length;
}

/**
 * Queue a request to be retried after token refresh
 *
 * Validates: Requirements 6.5, 6.6
 * - Requirement 6.5: Queue subsequent 401 responses up to max 10 requests
 * - Requirement 6.6: Reject requests immediately if queue is full
 *
 * @param request - The request to queue
 * @returns true if queued successfully, false if queue is full
 */
export function queueRequest(request: QueuedRequest): boolean {
  if (requestQueue.length >= TOKEN_MANAGER_CONFIG.MAX_QUEUE_SIZE) {
    return false;
  }
  requestQueue.push(request);
  return true;
}

/**
 * Process all queued requests after token refresh
 *
 * Validates: Requirement 6.7
 * - When refresh succeeds, retry all queued requests with new token
 * - When refresh fails, reject all queued requests with error
 *
 * @param token - The new access token (null if refresh failed)
 * @param error - The error if refresh failed
 */
export function processQueue(token: string | null, error?: Error): void {
  const queue = [...requestQueue];
  requestQueue = [];

  queue.forEach((request) => {
    if (error || token === null) {
      request.reject(error || new Error('Token refresh failed'));
    } else {
      request.resolve(token);
    }
  });
}

/**
 * Refresh the access token
 *
 * Validates: Requirements 6.1, 6.2
 * - Requirement 6.1: Send POST to /auth/refresh with refresh_token within 10 seconds
 * - Requirement 6.2: Update Auth_Store with new access_token on success
 *
 * @returns The new access token
 * @throws Error if refresh fails
 */
export async function refreshToken(): Promise<string> {
  const store = useAuthStore.getState();
  const currentRefreshToken = store.refreshToken;

  if (!currentRefreshToken) {
    throw new Error('No refresh token available');
  }

  // Set refreshing state
  isRefreshing = true;

  try {
    // Create a standalone axios request with 10 second timeout
    // Don't use the apiClient to avoid interceptor loops
    const response = await axios.post<TokenResponse>(
      `${TOKEN_MANAGER_CONFIG.BASE_URL}${API_ENDPOINTS.AUTH.REFRESH}`,
      { refresh_token: currentRefreshToken },
      {
        timeout: TOKEN_MANAGER_CONFIG.REFRESH_TIMEOUT_MS,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    const newTokens = response.data;

    // Update auth store with new tokens
    // Validates: Requirement 6.2
    store.setTokens(newTokens);

    // Process queued requests with new token
    processQueue(newTokens.access_token);

    return newTokens.access_token;
  } catch (error) {
    // Process queued requests with error
    const refreshError =
      error instanceof Error ? error : new Error('Token refresh failed');
    processQueue(null, refreshError);
    throw refreshError;
  } finally {
    isRefreshing = false;
  }
}

/**
 * Handle a 401 response by refreshing token and retrying
 *
 * This function manages the flow:
 * 1. If not already refreshing, start a refresh
 * 2. If already refreshing, queue the request
 * 3. Return a promise that resolves with new token or rejects with error
 *
 * Validates: Requirements 6.1, 6.3, 6.5, 6.6, 6.7
 *
 * @returns Promise that resolves with the new access token
 */
export function handle401Response(): Promise<string> {
  if (isRefreshing) {
    // Already refreshing, queue this request
    return new Promise<string>((resolve, reject) => {
      const queued = queueRequest({ resolve, reject });
      if (!queued) {
        // Queue is full, reject immediately
        // Validates: Requirement 6.6
        reject(new Error('Token refresh queue is full'));
      }
    });
  }

  // Start the refresh process
  return refreshToken();
}

/**
 * Check if an error is a refresh failure that should trigger logout
 *
 * Validates: Requirement 6.4 (partially - full handling in interceptors)
 * - 401 or 403 from refresh endpoint
 * - Timeout errors
 * - Network errors
 */
export function isRefreshFailure(error: unknown): boolean {
  if (error instanceof AxiosError) {
    const status = error.response?.status;
    // 401 or 403 from refresh
    if (status === 401 || status === 403) {
      return true;
    }
    // Timeout
    if (error.code === 'ECONNABORTED') {
      return true;
    }
    // Network error
    if (error.code === 'ERR_NETWORK') {
      return true;
    }
  }
  return false;
}

/**
 * Reset the token manager state (useful for testing)
 */
export function resetTokenManager(): void {
  isRefreshing = false;
  requestQueue = [];
}

/**
 * Token Manager singleton object that matches the interface from design
 */
export const tokenManager: TokenManager = {
  get isRefreshing() {
    return isRefreshing;
  },
  get requestQueue() {
    return requestQueue;
  },
  refreshToken,
  queueRequest,
  processQueue,
};

export default tokenManager;
