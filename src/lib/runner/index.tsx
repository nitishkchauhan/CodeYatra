import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';

import type { RunLang } from './harness';
import { TOO_LONG, type RunOutcome } from './outcome';
import { RunnerHost } from './RunnerHost';
import type { HostMessage, RunRequest } from './types';

export type { RunOutcome } from './outcome';

/** `input` is what the learner typed for the program's input() calls, one line for each. */
type Runner = (lang: RunLang, code: string, input?: string) => Promise<RunOutcome>;

const RunnerContext = createContext<Runner | null>(null);

const friendly = (error?: string) =>
  error === 'TIMEOUT'
    ? TOO_LONG
    : error === 'NO_PYTHON'
      ? 'Could not download Python (about 10 MB, needed once). Check your internet connection and tap Run again.'
      : error?.startsWith('EOFError: EOF when reading a line')
        ? 'EOFError: this program uses input(), but there was nothing left for it to read. It needs one line for each input().'
        : error;

/**
 * Runs Python (Pyodide) and JavaScript in a sandbox. The sandbox is created on
 * the first run, so learners who never open a code editor pay nothing for it.
 */
export function CodeRunnerProvider({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const ready = useRef(false);
  const queue = useRef<RunRequest[]>([]);
  const pending = useRef(new Map<string, (r: RunOutcome) => void>());
  const post = useRef<((msg: RunRequest) => void) | null>(null);
  const counter = useRef(0);

  const registerPost = useCallback((fn: (msg: RunRequest) => void) => {
    post.current = fn;
  }, []);

  const onMessage = useCallback((m: HostMessage) => {
    if (m.id === 'ready') {
      ready.current = true;
      for (const msg of queue.current) post.current?.(msg);
      queue.current = [];
      return;
    }
    const settle = (id: string, r: RunOutcome) => {
      pending.current.get(id)?.(r);
      pending.current.delete(id);
    };
    if (m.id === '*') {
      for (const id of [...pending.current.keys()]) settle(id, { ok: false, output: [], error: m.error });
      return;
    }
    settle(m.id, { ok: m.ok, output: m.output, error: friendly(m.error), noPython: m.error === 'NO_PYTHON' || undefined });
  }, []);

  const run: Runner = useCallback((lang, code, input) => {
    setMounted(true);
    const id = `run${++counter.current}`;
    return new Promise<RunOutcome>((resolve) => {
      pending.current.set(id, resolve);
      const msg = { id, lang, code, input };
      if (ready.current && post.current) post.current(msg);
      else queue.current.push(msg);
    });
  }, []);

  return (
    <RunnerContext.Provider value={run}>
      {children}
      {mounted ? <RunnerHost onMessage={onMessage} registerPost={registerPost} /> : null}
    </RunnerContext.Provider>
  );
}

export function useCodeRunner() {
  const ctx = useContext(RunnerContext);
  if (!ctx) throw new Error('useCodeRunner must be used inside CodeRunnerProvider');
  return ctx;
}
