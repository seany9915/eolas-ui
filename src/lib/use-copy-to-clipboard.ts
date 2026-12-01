'use client';

/**
 * Shared clipboard copy hook with screen-reader announcement and auto-reset timer.
 *
 * Accepts either a plain string to write via `navigator.clipboard.writeText()` or
 * a custom async copy callback, announces completion via `announce()`, and cleans
 * up its reset timer on unmount.
 */
import * as React from 'react';
import { announce } from '@/lib/announce';

export interface UseCopyToClipboardOptions {
  /** Duration in milliseconds before `copied` resets to `false`. Defaults to 2000. */
  timeout?: number;
  /** Default live-region announcement text. Pass `''` to suppress announcements. */
  announceMessage?: string;
}

export interface UseCopyToClipboardReturn {
  copied: boolean;
  copy: (
    valueOrAction: string | (() => void | Promise<void>),
    announceMessage?: string
  ) => Promise<boolean>;
}

export function useCopyToClipboard(
  options: UseCopyToClipboardOptions = {}
): UseCopyToClipboardReturn {
  const { timeout = 2000, announceMessage: defaultAnnounceMessage = 'Copied to clipboard' } =
    options;
  const [copied, setCopied] = React.useState(false);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const copy = React.useCallback(
    async (
      valueOrAction: string | (() => void | Promise<void>),
      announceMessage?: string
    ): Promise<boolean> => {
      try {
        if (typeof valueOrAction === 'function') {
          await valueOrAction();
        } else {
          await navigator.clipboard.writeText(valueOrAction);
        }
      } catch {
        return false;
      }

      setCopied(true);
      const message = announceMessage !== undefined ? announceMessage : defaultAnnounceMessage;
      if (message) {
        announce(message);
      }

      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), timeout);
      return true;
    },
    [defaultAnnounceMessage, timeout]
  );

  return { copied, copy };
}

export default useCopyToClipboard;
