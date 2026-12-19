import { useCallback, useEffect, useState } from 'react';

// Stopwatches persist in localStorage so they survive tab switches, screen
// locks and PWA reloads while you're at the gym.
const KEY = 'wp.timers';
interface Timer {
  startedAt: number | null;
  elapsed: number;
}
type Timers = Record<string, Timer>;

const read = (): Timers => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}');
  } catch {
    return {};
  }
};
const write = (t: Timers) => localStorage.setItem(KEY, JSON.stringify(t));

export function useStopwatch(id: string) {
  const [timer, setTimer] = useState<Timer>(() => read()[id] ?? { startedAt: null, elapsed: 0 });
  const [, tick] = useState(0);

  const save = useCallback(
    (t: Timer | null) => {
      const all = read();
      if (t && (t.startedAt || t.elapsed)) all[id] = t;
      else delete all[id];
      write(all);
      setTimer(t ?? { startedAt: null, elapsed: 0 });
    },
    [id],
  );

  const running = timer.startedAt != null;
  useEffect(() => {
    if (!running) return;
    const h = setInterval(() => tick((n) => n + 1), 250);
    return () => clearInterval(h);
  }, [running]);

  const ms = timer.elapsed + (timer.startedAt ? Date.now() - timer.startedAt : 0);

  return {
    ms,
    running,
    active: running || timer.elapsed > 0,
    start: () => save({ startedAt: Date.now(), elapsed: timer.elapsed }),
    pause: () => save({ startedAt: null, elapsed: ms }),
    reset: () => save(null),
  };
}
