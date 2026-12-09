import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { fullLives, loseLife as applyLoss, MAX_LIVES, msToNextLife, refill, type LivesState } from '../lib/lives';

const KEY = 'fulgora:lives:v1';

function load(): LivesState {
  const now = Date.now();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as LivesState;
      if (typeof s.lives === 'number' && typeof s.anchor === 'number') return refill(s, now);
    }
  } catch {
    //localStorage unavailable: start with full bolts kept in memory.
  }
  return fullLives(now);
}

function save(s: LivesState) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    //localStorage unavailable: bolts stay in memory for this session.
  }
}

type LivesContextValue = {
  lives: number;
  max: number;
  //Milliseconds until the next bolt refills; 0 when all bolts are full.
  nextIn: number;
  loseLife: () => number;
  resetLives: () => void;
};

const LivesContext = createContext<LivesContextValue | null>(null);

export function LivesProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LivesState>(load);
  const [now, setNow] = useState(() => Date.now());
  const ref = useRef(state);

  const commit = useCallback((next: LivesState) => {
    ref.current = next;
    setState(next);
    save(next);
  }, []);

  //One-second tick drives the countdown and applies refills while the page is open.
  useEffect(() => {
    const id = window.setInterval(() => {
      const t = Date.now();
      setNow(t);
      const next = refill(ref.current, t);
      if (next.lives !== ref.current.lives || next.anchor !== ref.current.anchor) commit(next);
    }, 1000);
    return () => window.clearInterval(id);
  }, [commit]);

  const loseLife = useCallback(() => {
    const next = applyLoss(ref.current, Date.now());
    commit(next);
    return next.lives;
  }, [commit]);

  const resetLives = useCallback(() => commit(fullLives(Date.now())), [commit]);

  const value = useMemo(
    () => ({ lives: state.lives, max: MAX_LIVES, nextIn: msToNextLife(state, now), loseLife, resetLives }),
    [state, now, loseLife, resetLives],
  );
  return <LivesContext value={value}>{children}</LivesContext>;
}

export function useLives() {
  const ctx = useContext(LivesContext);
  if (!ctx) throw new Error('useLives debe usarse dentro de <LivesProvider>');
  return ctx;
}
