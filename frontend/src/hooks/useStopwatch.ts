import { useCallback, useEffect, useRef, useState } from 'react';

//Lesson stopwatch. Runs while `running` is true and keeps the accumulated time when paused.
export function useStopwatch(running: boolean) {
  const accumulated = useRef(0);
  const startedAt = useRef<number | null>(null);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!running) return;
    startedAt.current = performance.now();
    const tick = () => setElapsed(accumulated.current + (performance.now() - (startedAt.current ?? performance.now())));
    const id = window.setInterval(tick, 250);
    return () => {
      window.clearInterval(id);
      if (startedAt.current !== null) {
        accumulated.current += performance.now() - startedAt.current;
        startedAt.current = null;
      }
      setElapsed(accumulated.current);
    };
  }, [running]);

  //Exact elapsed time at call time, in ms.
  const read = useCallback(
    () => accumulated.current + (startedAt.current !== null ? performance.now() - startedAt.current : 0),
    [],
  );

  return { elapsed, read };
}
