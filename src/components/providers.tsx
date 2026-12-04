'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, useSyncExternalStore, type ReactNode } from 'react';
import { Toaster } from 'sonner';

import { setupInterceptors } from '@/src/lib/api/interceptors';
import { ThemeProvider } from '@/src/components/theme-provider';
import { CONSOLE_THEME_CLASS } from '@/components/dashboard/use-console-theme';

/** Re-render when <html>'s classes change (the console theme toggles there). */
function subscribeToRootClass(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  return () => observer.disconnect();
}

/** Whether the light staff console theme is on (see useConsoleTheme). */
function useIsConsoleTheme(): boolean {
  return useSyncExternalStore(
    subscribeToRootClass,
    () => document.documentElement.classList.contains(CONSOLE_THEME_CLASS),
    () => false
  );
}

/**
 * Toasts follow the surface they appear over: light, rounded cards with a
 * soft shadow in the staff console; the dark "Night dock" theme elsewhere
 * (public site, login).
 */
function ThemedToaster() {
  const isConsole = useIsConsoleTheme();
  return (
    <Toaster
      position="top-center"
      richColors
      theme={isConsole ? 'light' : 'dark'}
      toastOptions={{
        duration: 5000,
        className: isConsole ? 'rounded-lg! shadow-float! font-sans' : undefined,
      }}
    />
  );
}

interface ProvidersProps {
  children: ReactNode;
}

/**
 * Root providers wrapper for the application
 * 
 * Provides:
 * - TanStack Query for server state management
 * - Sonner Toaster for toast notifications with aria-live region
 * 
 * Validates: Requirement 11.6 - Toast announcements via aria-live region (polite)
 * 
 * Note: This is a client component because QueryClientProvider
 * requires client-side React context.
 */
export function Providers({ children }: ProvidersProps) {
  // Install axios request/response interceptors exactly once, before any
  // authenticated request is issued. Using a state initializer guarantees this
  // runs during the first render (so tokens are attached even to queries that
  // fire immediately); `setupInterceptors` is itself idempotent.
  useState(() => {
    setupInterceptors();
    return true;
  });

  // Create a new QueryClient instance for each session
  // This prevents shared state between different users/requests
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // Don't retry on failure for better UX during auth flows
            retry: false,
            // Consider data fresh for 30 seconds
            staleTime: 30 * 1000,
            // Don't refetch on window focus during auth flows
            refetchOnWindowFocus: false,
          },
          mutations: {
            // Don't retry mutations
            retry: false,
          },
        },
      })
  );

  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        {children}
        {/*
          Toaster component for toast notifications
          Validates: Requirement 11.6 - aria-live region for toast announcements
          - position: top-center for visibility
          - richColors: enabled for success/error distinction
          - theme: tracks the active light/dark theme
          - aria-live: polite for accessibility announcements
        */}
        <ThemedToaster />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
