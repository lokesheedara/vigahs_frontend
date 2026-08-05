// hooks/use-debounced-value.ts
import * as React from 'react';

/**
 * The value, but only after it has stopped changing for `delayMs`.
 *
 * Used for free-text filters so typing a category doesn't fire a request per
 * keystroke. The input itself stays controlled by the immediate value, so typing
 * never feels laggy — only the query waits.
 */
export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = React.useState(value);

  React.useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
