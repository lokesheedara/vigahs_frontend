// stores/auth-store.ts
import { create } from 'zustand';
import { persist, type PersistStorage, type StorageValue } from 'zustand/middleware';
import type { User, TokenResponse } from '@/src/types/auth';
import { setAuthCookie, clearAuthCookie } from '@/src/lib/auth/auth-cookie';

/**
 * Storage key for auth persistence
 * Validates: Requirements 4.1, 4.6, 4.7
 */
export const AUTH_STORAGE_KEY = 'vigahs-auth-storage';

/**
 * Auth store state interface
 */
interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  tokenType: string | null;
  user: User | null;
  isHydrated: boolean;
  rememberMe: boolean;
}

/**
 * Auth store actions interface
 */
interface AuthActions {
  setTokens: (tokens: TokenResponse) => void;
  setUser: (user: User) => void;
  setRememberMe: (remember: boolean) => void;
  clearAuth: () => void;
  hydrate: () => void;
}

/**
 * Complete auth store type with computed properties
 */
export type AuthStore = AuthState & AuthActions & {
  isAuthenticated: boolean;
};

/**
 * Type for the persisted subset of state
 */
type PersistedState = Pick<AuthState, 'accessToken' | 'refreshToken' | 'tokenType' | 'user' | 'rememberMe'>;

/**
 * Initial state for the auth store
 */
const initialState: AuthState = {
  accessToken: null,
  refreshToken: null,
  tokenType: null,
  user: null,
  isHydrated: false,
  rememberMe: false,
};

/**
 * Validate that a user object has the correct shape
 * Validates: Requirement 4.3, 4.9
 */
function isValidUser(user: unknown): user is User {
  if (!user || typeof user !== 'object') return false;
  const u = user as Record<string, unknown>;
  // Validate the invariant fields returned by /auth/me. We intentionally only
  // require id + email so the persisted user survives rehydration regardless of
  // which optional profile fields the API includes.
  return typeof u.id === 'string' && typeof u.email === 'string';
}

/**
 * Validate that the persisted state has the expected shape
 * Returns false for corrupted/malformed data
 * 
 * Validates: Requirement 4.3
 */
export function isValidPersistedState(state: unknown): state is PersistedState {
  if (!state || typeof state !== 'object') return false;
  
  const s = state as Record<string, unknown>;
  
  // accessToken must be string or null
  if (s.accessToken !== null && typeof s.accessToken !== 'string') return false;
  
  // refreshToken must be string or null
  if (s.refreshToken !== null && typeof s.refreshToken !== 'string') return false;
  
  // tokenType must be string or null
  if (s.tokenType !== null && typeof s.tokenType !== 'string') return false;
  
  // user must be a valid User object or null
  if (s.user !== null && !isValidUser(s.user)) return false;
  
  // rememberMe must be boolean
  if (typeof s.rememberMe !== 'boolean') return false;
  
  return true;
}

/**
 * Clear all auth data from both localStorage and sessionStorage
 * 
 * Validates: Requirement 4.3
 */
export function clearAllAuthStorage(): void {
  if (typeof window === 'undefined') return;
  
  try {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    // Ignore errors
  }
  
  try {
    window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    // Ignore errors
  }
}

/**
 * Check if a storage mechanism is available and functional
 * Validates: Requirement 4.8
 */
function isStorageAvailable(storage: Storage): boolean {
  try {
    const testKey = '__storage_test__';
    storage.setItem(testKey, testKey);
    storage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

/**
 * In-memory storage fallback when browser storage is unavailable
 * Validates: Requirement 4.8
 */
const memoryStore = new Map<string, StorageValue<PersistedState>>();

/**
 * Create a custom storage adapter that toggles between localStorage and sessionStorage
 * based on the rememberMe state, with graceful fallback to memory storage.
 * 
 * Validates: Requirements 4.1, 4.6, 4.7, 4.8
 * - Requirement 4.1: Persist to local storage
 * - Requirement 4.6: When "Remember Me" is checked, persist to localStorage
 * - Requirement 4.7: When "Remember Me" is unchecked, persist to sessionStorage
 * - Requirement 4.8: If storage unavailable/quota exceeded, maintain in memory only
 */
function createAuthStorage(): PersistStorage<PersistedState> {
  /**
   * Read the current rememberMe value from either storage
   */
  function getCurrentRememberMe(): boolean {
    if (typeof window === 'undefined') {
      return false;
    }

    try {
      // First check localStorage
      const localData = window.localStorage.getItem(AUTH_STORAGE_KEY);
      if (localData) {
        const parsed = JSON.parse(localData);
        if (parsed?.state?.rememberMe === true) {
          return true;
        }
      }

      // Then check sessionStorage
      const sessionData = window.sessionStorage.getItem(AUTH_STORAGE_KEY);
      if (sessionData) {
        const parsed = JSON.parse(sessionData);
        // If found in session storage, use the value there (default is false)
        return parsed?.state?.rememberMe ?? false;
      }

      return false;
    } catch {
      return false;
    }
  }

  /**
   * Clear data from the opposite storage when rememberMe changes
   */
  function clearOppositeStorage(rememberMe: boolean): void {
    if (typeof window === 'undefined') return;

    try {
      if (rememberMe) {
        // Moving to localStorage, clear sessionStorage
        window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
      } else {
        // Moving to sessionStorage, clear localStorage
        window.localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.warn('[Auth Store] Failed to clear opposite storage:', error);
    }
  }

  /**
   * Get the target browser storage based on rememberMe state
   */
  function getTargetStorage(rememberMe: boolean): Storage | null {
    if (typeof window === 'undefined') {
      return null;
    }

    const storage = rememberMe ? window.localStorage : window.sessionStorage;
    
    if (!isStorageAvailable(storage)) {
      // eslint-disable-next-line no-console
      console.warn(
        `[Auth Store] ${rememberMe ? 'localStorage' : 'sessionStorage'} is not available. Using memory storage.`
      );
      return null;
    }

    return storage;
  }

  return {
    getItem: (name: string): StorageValue<PersistedState> | null => {
      try {
        // Check memory storage first
        const memoryValue = memoryStore.get(name);
        if (memoryValue) {
          return memoryValue;
        }

        if (typeof window === 'undefined') {
          return null;
        }

        const rememberMe = getCurrentRememberMe();
        const storage = getTargetStorage(rememberMe);
        
        if (!storage) {
          return null;
        }

        const data = storage.getItem(name);
        if (!data) {
          return null;
        }

        // Validate the stored JSON structure
        // Validates: Requirement 4.3 - Handle JSON parsing failures gracefully
        try {
          const parsed = JSON.parse(data) as StorageValue<PersistedState>;
          
          // Validate the state structure within the persisted data
          if (!parsed || typeof parsed !== 'object') {
            // eslint-disable-next-line no-console
            console.warn('[Auth Store] Corrupted storage data structure, clearing...');
            clearAllAuthStorage();
            return null;
          }
          
          // Validate the nested state object if it exists
          if (parsed.state !== undefined && !isValidPersistedState(parsed.state)) {
            // eslint-disable-next-line no-console
            console.warn('[Auth Store] Malformed auth state in storage, clearing...');
            clearAllAuthStorage();
            return null;
          }
          
          return parsed;
        } catch {
          // JSON parsing failed - corrupted data
          // eslint-disable-next-line no-console
          console.warn('[Auth Store] JSON parsing failed, clearing corrupted storage...');
          clearAllAuthStorage();
          return null;
        }
      } catch (error) {
        // eslint-disable-next-line no-console
        console.warn('[Auth Store] Failed to read from storage:', error);
        clearAllAuthStorage();
        return null;
      }
    },

    setItem: (name: string, value: StorageValue<PersistedState>): void => {
      try {
        const rememberMe = value.state?.rememberMe ?? false;

        // Clear the opposite storage when switching
        clearOppositeStorage(rememberMe);

        const storage = getTargetStorage(rememberMe);
        
        if (!storage) {
          // Fall back to memory storage
          memoryStore.set(name, value);
          return;
        }

        storage.setItem(name, JSON.stringify(value));
      } catch (error) {
        // Gracefully handle storage errors (quota exceeded, unavailable, etc.)
        // eslint-disable-next-line no-console
        console.warn('[Auth Store] Failed to persist to storage:', error);
        // Fall back to memory storage
        try {
          memoryStore.set(name, value);
        } catch {
          // Even memory storage failed, just log and continue
          // eslint-disable-next-line no-console
          console.error('[Auth Store] Memory storage also failed');
        }
      }
    },

    removeItem: (name: string): void => {
      try {
        // Clear from both storages and memory to ensure complete cleanup
        if (typeof window !== 'undefined') {
          window.localStorage.removeItem(name);
          window.sessionStorage.removeItem(name);
        }
        memoryStore.delete(name);
      } catch (error) {
        // eslint-disable-next-line no-console
        console.warn('[Auth Store] Failed to remove from storage:', error);
      }
    },
  };
}

/**
 * Selector to compute isAuthenticated from state
 * Returns true only when accessToken is a non-empty string
 * Validates: Requirement 4.4
 */
export const selectIsAuthenticated = (state: AuthState): boolean => {
  const token = state.accessToken;
  return typeof token === 'string' && token.length > 0;
};

/**
 * Auth store for managing authentication state with persistence
 * 
 * Validates: Requirements 4.1, 4.4, 4.5, 4.6, 4.7, 4.8
 * - Requirement 4.1: Persist access_token, refresh_token, and user object
 * - Requirement 4.4: isAuthenticated returns true only when accessToken is a non-empty string
 * - Requirement 4.5: Provide methods to set tokens, set user, and clear all auth state
 * - Requirement 4.6: When "Remember Me" is checked, persist to localStorage
 * - Requirement 4.7: When "Remember Me" is unchecked, persist to sessionStorage
 * - Requirement 4.8: If storage unavailable, maintain state in memory only
 */
export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      /**
       * Computed property: isAuthenticated
       * Returns true only when accessToken is a non-empty string
       * Validates: Requirement 4.4
       * 
       * Note: This is computed on access, not stored, to avoid stale values
       */
      get isAuthenticated(): boolean {
        // Safe access - use the state directly from this object context
        // rather than calling get() which may fail during module init
        const state = get();
        if (!state) return false;
        const token = state.accessToken;
        return typeof token === 'string' && token.length > 0;
      },

      /**
       * Set tokens from a TokenResponse
       * Also sets the auth cookie for server-side route protection
       * Validates: Requirement 4.5, 7.1, 7.2
       */
      setTokens: (tokens: TokenResponse) => {
        const state = get();
        const rememberMe = state?.rememberMe ?? false;
        set({
          accessToken: tokens.access_token,
          refreshToken: tokens.refresh_token,
          tokenType: tokens.token_type,
        });
        // Set auth cookie for middleware to detect authenticated state
        if (tokens.access_token) {
          setAuthCookie(tokens.access_token, rememberMe);
        }
      },

      /**
       * Set the current user
       * Validates: Requirement 4.5
       */
      setUser: (user: User) => {
        set({ user });
      },

      /**
       * Set the remember me preference
       * This triggers storage migration via the custom storage adapter
       */
      setRememberMe: (remember: boolean) => {
        set({ rememberMe: remember });
      },

      /**
       * Clear all auth state
       * Also clears the auth cookie for server-side route protection
       * Validates: Requirement 4.5, 7.1, 7.2
       */
      clearAuth: () => {
        // Clear from both storages to ensure complete cleanup
        clearAllAuthStorage();
        // Clear auth cookie for middleware
        clearAuthCookie();
        set({
          accessToken: null,
          refreshToken: null,
          tokenType: null,
          user: null,
          // Keep rememberMe preference and isHydrated
        });
      },

      /**
       * Mark the store as hydrated (loaded from storage)
       */
      hydrate: () => {
        set({ isHydrated: true });
      },
    }),
    {
      name: AUTH_STORAGE_KEY,
      storage: createAuthStorage(),
      // Only persist these fields - do NOT persist isHydrated (runtime state)
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        tokenType: state.tokenType,
        user: state.user,
        rememberMe: state.rememberMe,
      }),
      /**
       * Handle hydration completion with error handling
       * 
       * Validates: Requirements 4.2, 4.3, 7.1
       * - Requirement 4.2: Hydrate state from storage on app initialization
       * - Requirement 4.3: Clear corrupted/malformed data and set unauthenticated state
       * - Requirement 7.1: Sync auth cookie for middleware route protection
       */
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          // eslint-disable-next-line no-console
          console.warn('[Auth Store] Hydration error:', error);
          // Clear corrupted storage data
          clearAllAuthStorage();
          // Clear auth cookie as well
          clearAuthCookie();
        }
        
        // If state exists, validate it and mark as hydrated
        if (state) {
          // If the state after hydration has invalid data, reset to unauthenticated
          const currentState = {
            accessToken: state.accessToken,
            refreshToken: state.refreshToken,
            tokenType: state.tokenType,
            user: state.user,
            rememberMe: state.rememberMe,
          };
          
          if (!isValidPersistedState(currentState)) {
            // eslint-disable-next-line no-console
            console.warn('[Auth Store] Invalid state after hydration, clearing auth...');
            clearAllAuthStorage();
            clearAuthCookie();
            // Reset to unauthenticated state
            state.clearAuth();
          } else if (state.accessToken) {
            // Sync auth cookie with hydrated state
            // This ensures cookie is set if user refreshes page with valid stored auth
            setAuthCookie(state.accessToken, state.rememberMe);
          } else {
            // No access token, ensure cookie is cleared
            clearAuthCookie();
          }
          
          // Always mark as hydrated regardless of success/failure
          state.hydrate();
        }
      },
      /**
       * Version for future migrations
       */
      version: 1,
      /**
       * Migration function to handle version upgrades
       * Also validates state structure during migration
       * 
       * Validates: Requirement 4.3
       */
      migrate: (persistedState: unknown, _version: number) => {
        // Validate the persisted state structure
        if (!isValidPersistedState(persistedState)) {
          // eslint-disable-next-line no-console
          console.warn('[Auth Store] Invalid persisted state during migration, resetting...');
          // Return unauthenticated state
          return {
            accessToken: null,
            refreshToken: null,
            tokenType: null,
            user: null,
            rememberMe: false,
          };
        }
        return persistedState as PersistedState;
      },
    }
  )
);
