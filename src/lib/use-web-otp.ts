'use client';

/**
 * WebOTP API auto-extraction hook.
 *
 * Platform Reference: Modern Web Guidance (MWG: sms-otp-form)
 *
 * Provides lifecycle-bound SMS one-time passcode listening using the native
 * WebOTP API (OTPCredential) with AbortController cancellation.
 */
import * as React from 'react';

interface OTPCredential extends Credential {
  code: string;
}

interface CredentialRequestOptionsWithOTP extends CredentialRequestOptions {
  otp?: {
    transport: string[];
  };
}

function isOTPCredential(credential: Credential | null): credential is OTPCredential {
  return (
    credential !== null &&
    'code' in credential &&
    typeof (credential as { code: unknown }).code === 'string'
  );
}

export interface UseWebOtpOptions {
  /** Whether the WebOTP listener is actively listening for an incoming SMS OTP */
  enabled?: boolean;
  /** Callback fired when an OTP is received and parsed by the browser */
  onCodeReceived?: (code: string) => void;
}

export interface UseWebOtpReturn {
  /** Whether the current browser supports the WebOTP API */
  isSupported: boolean;
  /** Whether the hook is currently awaiting an incoming SMS OTP */
  isListening: boolean;
  /** Manually cancels the in-flight WebOTP listener */
  cancel: () => void;
  /** Any unexpected runtime error encountered during listening */
  error: Error | null;
}

const emptySubscribe = () => () => {};

function getWebOtpSupport(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    'OTPCredential' in window &&
    'credentials' in navigator &&
    typeof navigator.credentials?.get === 'function'
  );
}

interface WebOtpSnapshot {
  isListening: boolean;
  error: Error | null;
}

const SERVER_WEB_OTP_SNAPSHOT: WebOtpSnapshot = {
  isListening: false,
  error: null,
};

function createWebOtpStore() {
  let snapshot: WebOtpSnapshot = SERVER_WEB_OTP_SNAPSHOT;
  let activeController: AbortController | null = null;
  const listeners = new Set<() => void>();

  const emit = (next: WebOtpSnapshot) => {
    if (snapshot.isListening === next.isListening && snapshot.error === next.error) {
      return;
    }
    snapshot = next;
    listeners.forEach((listener) => listener());
  };

  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot() {
      return snapshot;
    },
    start(ac: AbortController) {
      if (activeController && activeController !== ac) {
        activeController.abort();
      }
      activeController = ac;
      emit({ isListening: true, error: null });
    },
    isActive(ac: AbortController) {
      return activeController === ac;
    },
    fail(ac: AbortController, error: Error) {
      if (activeController !== ac) return;
      emit({ isListening: snapshot.isListening, error });
    },
    finish(ac: AbortController) {
      if (activeController !== ac) return;
      activeController = null;
      emit({ isListening: false, error: snapshot.error });
    },
    cancel() {
      if (activeController) {
        activeController.abort();
        activeController = null;
      }
      emit({ isListening: false, error: snapshot.error });
    },
  };
}

export function useWebOtp({
  enabled = true,
  onCodeReceived,
}: UseWebOtpOptions = {}): UseWebOtpReturn {
  const [store] = React.useState(createWebOtpStore);
  const onCodeReceivedRef = React.useRef(onCodeReceived);
  React.useEffect(() => {
    onCodeReceivedRef.current = onCodeReceived;
  }, [onCodeReceived]);

  const isSupported = React.useSyncExternalStore(
    emptySubscribe,
    getWebOtpSupport,
    () => false
  );
  const { isListening, error } = React.useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    () => SERVER_WEB_OTP_SNAPSHOT
  );

  const cancel = React.useCallback(() => {
    store.cancel();
  }, [store]);

  React.useEffect(() => {
    if (!enabled || !isSupported) {
      store.cancel();
      return;
    }

    const ac = new AbortController();
    store.start(ac);

    const listenForOtp = async () => {
      try {
        const options: CredentialRequestOptionsWithOTP = {
          otp: { transport: ['sms'] },
          signal: ac.signal,
        };

        const credential = await navigator.credentials.get(options);

        if (ac.signal.aborted || !store.isActive(ac)) return;
        if (isOTPCredential(credential)) {
          onCodeReceivedRef.current?.(credential.code);
        }
      } catch (err: unknown) {
        if (
          ac.signal.aborted ||
          !store.isActive(ac) ||
          (err instanceof DOMException && err.name === 'AbortError')
        ) {
          return;
        }
        store.fail(ac, err instanceof Error ? err : new Error(String(err)));
      } finally {
        store.finish(ac);
      }
    };

    listenForOtp();

    return () => {
      store.cancel();
    };
  }, [enabled, isSupported, store]);

  return {
    isSupported,
    isListening,
    cancel,
    error,
  };
}

export default useWebOtp;
