'use client';

/**
 * Shared responsive media-query hook backed by `window.matchMedia` and
 * `React.useSyncExternalStore` to avoid `window.innerWidth` zoom drift and
 * redundant `resize` listeners.
 */
import * as React from 'react';

export interface UseMediaQueryOptions {
  /** Whether to actively subscribe to media query changes. Defaults to `true`. */
  enabled?: boolean;
  /** Value returned during SSR or when `enabled` is `false`. Defaults to `false`. */
  defaultValue?: boolean;
}

const noopSubscribe = () => () => {};

/**
 * Subscribes to a CSS media query via `window.matchMedia` with SSR-safe snapshot defaults.
 */
export function useMediaQuery(
  query: string,
  { enabled = true, defaultValue = false }: UseMediaQueryOptions = {}
): boolean {
  const subscribe = React.useCallback(
    (callback: () => void) => {
      if (!enabled || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
        return noopSubscribe();
      }
      const mediaQuery = window.matchMedia(query);
      mediaQuery.addEventListener('change', callback);
      return () => mediaQuery.removeEventListener('change', callback);
    },
    [enabled, query]
  );

  const getSnapshot = React.useCallback(() => {
    if (!enabled || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return defaultValue;
    }
    return window.matchMedia(query).matches;
  }, [defaultValue, enabled, query]);

  const getServerSnapshot = React.useCallback(() => defaultValue, [defaultValue]);

  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
