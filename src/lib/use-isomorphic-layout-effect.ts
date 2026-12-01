'use client';

/**
 * SSR-safe layout effect hook.
 *
 * Uses `React.useLayoutEffect` in the browser and falls back to `React.useEffect`
 * during server-side rendering to avoid hydration warnings.
 */
import * as React from 'react';

export const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? React.useLayoutEffect : React.useEffect;

export default useIsomorphicLayoutEffect;
