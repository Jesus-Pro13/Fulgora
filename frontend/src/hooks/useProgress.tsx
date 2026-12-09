import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  completeLesson as applyLesson,
  emptyLevel,
  mergeProgress,
  restartLevel,
  type ExerciseResult,
  type LevelProgress,
  type ProgressMap,
} from '../lib/progress';
import {
  backendEnabled,
  clearLocalProgress,
  deleteRemoteProgress,
  fetchRemoteProgress,
  getClientId,
  loadLocalProgress,
  pushLevelProgress,
  pushLevelResult,
  saveLocalProgress,
} from '../services/progress.service';

export type SyncState = 'local' | 'syncing' | 'synced' | 'offline';

type ProgressContextValue = {
  progress: ProgressMap;
  sync: SyncState;
  get: (levelId: string) => LevelProgress;
  completeLesson: (
    levelId: string,
    lessonIndex: number,
    data: { theoryTimeMs?: number; result?: ExerciseResult },
  ) => LevelProgress;
  restart: (levelId: string) => void;
  resetAll: () => void;
};

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const clientId = useMemo(getClientId, []);
  const [progress, setProgress] = useState<ProgressMap>(loadLocalProgress);
  const [sync, setSync] = useState<SyncState>(backendEnabled ? 'syncing' : 'local');
  //Synchronous mirror of the state so consecutive actions in one event read the latest progress.
  const ref = useRef(progress);

  const commit = useCallback((next: ProgressMap) => {
    ref.current = next;
    setProgress(next);
    saveLocalProgress(next);
  }, []);

  //On mount: load localStorage, then merge the server copy for this clientId when a backend is configured.
  useEffect(() => {
    if (!backendEnabled) return;
    let cancelled = false;
    fetchRemoteProgress(clientId).then((remote) => {
      if (cancelled) return;
      if (!remote) {
        setSync('offline');
        return;
      }
      const merged = mergeProgress(ref.current, remote);
      commit(merged);
      setSync('synced');
      //Upload levels that only existed locally.
      for (const level of Object.values(merged)) {
        if (!remote[level.levelId] || remote[level.levelId]!.updatedAt !== level.updatedAt) {
          void pushLevelProgress(clientId, level);
        }
      }
    });
    return () => {
      cancelled = true;
    };
  }, [clientId, commit]);

  const push = useCallback(
    (level: LevelProgress, finished: boolean) => {
      if (!backendEnabled) return;
      void pushLevelProgress(clientId, level).then((ok) => setSync(ok ? 'synced' : 'offline'));
      if (finished && level.lastRun) void pushLevelResult(clientId, level.levelId, level.lastRun);
    },
    [clientId],
  );

  const get = useCallback((levelId: string) => ref.current[levelId] ?? emptyLevel(levelId), []);

  const completeLesson = useCallback<ProgressContextValue['completeLesson']>(
    (levelId, lessonIndex, data) => {
      const prev = ref.current[levelId] ?? emptyLevel(levelId);
      const next = applyLesson(prev, lessonIndex, data);
      commit({ ...ref.current, [levelId]: next });
      push(next, next.completions > prev.completions);
      return next;
    },
    [commit, push],
  );

  const restart = useCallback(
    (levelId: string) => {
      const next = restartLevel(ref.current[levelId] ?? emptyLevel(levelId));
      commit({ ...ref.current, [levelId]: next });
      push(next, false);
    },
    [commit, push],
  );

  const resetAll = useCallback(() => {
    clearLocalProgress();
    commit({});
    void deleteRemoteProgress(clientId);
  }, [clientId, commit]);

  const value = useMemo(
    () => ({ progress, sync, get, completeLesson, restart, resetAll }),
    [progress, sync, get, completeLesson, restart, resetAll],
  );

  return <ProgressContext value={value}>{children}</ProgressContext>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress debe usarse dentro de <ProgressProvider>');
  return ctx;
}
