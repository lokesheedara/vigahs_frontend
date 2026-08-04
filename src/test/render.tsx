// test/render.tsx
import * as React from 'react';
import { render, type RenderOptions, type RenderResult } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { useAuthStore } from '@/src/stores/auth-store';
import type { User, UserRole } from '@/src/types/auth';

/**
 * Render a component inside a fresh React Query client.
 *
 * Retries are off and the cache is per-render so tests never leak state into
 * each other or wait on a retry timer after a mocked 4xx.
 */
export function renderWithQuery(
  ui: React.ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>,
): RenderResult & { queryClient: QueryClient } {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0, staleTime: Infinity },
      mutations: { retry: false },
    },
  });

  const result = render(ui, {
    ...options,
    wrapper: ({ children }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  });

  return { ...result, queryClient };
}

/** A ROOT_ADMIN has no branch of their own and acts across all of them. */
export const ROOT_ADMIN_USER: User = {
  id: 'user-root',
  email: 'root@vigahs.test',
  full_name: 'Root Admin',
  role: 'ROOT_ADMIN',
  branch_id: null,
  is_active: true,
};

/** A branch ADMIN is locked to `branch_id`. */
export const BRANCH_ADMIN_USER: User = {
  id: 'user-admin',
  email: 'admin@vigahs.test',
  full_name: 'Branch Admin',
  role: 'ADMIN',
  branch_id: 'branch-1',
  is_active: true,
};

/**
 * Seed the auth store so `useCurrentUser` resolves the role synchronously via
 * `initialData`, the same way it does after a real login.
 */
export function signInAs(role: UserRole): User {
  const user = role === 'ROOT_ADMIN' ? ROOT_ADMIN_USER : BRANCH_ADMIN_USER;
  useAuthStore.setState({
    user,
    accessToken: 'test-access-token',
    refreshToken: 'test-refresh-token',
    tokenType: 'bearer',
    isHydrated: true,
  });
  return user;
}

/**
 * The user the current test signed in as — use this for a `GET /auth/me` handler
 * so a refetch can never contradict the seeded role.
 */
export function currentTestUser(): User | null {
  return useAuthStore.getState().user;
}

/** Clear the auth store between tests. */
export function signOut(): void {
  useAuthStore.setState({
    user: null,
    accessToken: null,
    refreshToken: null,
    tokenType: null,
  });
}
