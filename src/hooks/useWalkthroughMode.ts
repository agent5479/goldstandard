import { useCallback, useState } from 'react';

export type WalkthroughDensityMode = 'simple' | 'all';

const MODE_KEY = 'gsdt_wt_density_mode';
const HINT_KEY = 'gsdt_wt_seen_zone_hint';

function readMode(): WalkthroughDensityMode {
  if (typeof window === 'undefined') return 'simple';
  try {
    const saved = window.localStorage.getItem(MODE_KEY);
    return saved === 'all' ? 'all' : 'simple';
  } catch {
    return 'simple';
  }
}

function readSeenHint(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(HINT_KEY) === '1';
  } catch {
    return false;
  }
}

export function useWalkthroughMode() {
  const [mode, setModeState] = useState<WalkthroughDensityMode>(readMode);
  const [hasSeenHint, setHasSeenHint] = useState<boolean>(readSeenHint);

  const setMode = useCallback((next: WalkthroughDensityMode) => {
    setModeState(next);
    try {
      window.localStorage.setItem(MODE_KEY, next);
    } catch {
      // Ignore storage errors (private browsing)
    }
  }, []);

  const markHintSeen = useCallback(() => {
    setHasSeenHint(true);
    try {
      window.localStorage.setItem(HINT_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  }, []);

  return {
    mode,
    isSimple: mode === 'simple',
    setMode,
    hasSeenHint,
    markHintSeen,
  };
}
