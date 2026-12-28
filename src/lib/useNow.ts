import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

/** The time, refreshed every `ms` and when the app comes back to the front. */
export function useNow(ms: number): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const t = setInterval(tick, ms);
    const sub = AppState.addEventListener('change', (s) => s === 'active' && tick());
    return () => {
      clearInterval(t);
      sub.remove();
    };
  }, [ms]);
  return now;
}
