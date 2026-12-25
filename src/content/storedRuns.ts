import type { RunOutcome } from '@/lib/runner/outcome';

import stored from './storedRuns.json';

/**
 * What the Python and SQL programs in our lessons really print, worked out ahead of time, so a lesson never has to
 * wait for (or get stuck on) the 10 MB Python download. storedRuns.test.ts runs every program with real Python and
 * fails if this file is out of date; `npm run stored-runs` writes it again.
 */
type Entry = string[] | { output: string[]; error: string };
const runs = stored as Record<string, Entry>;

/** `run`: a program and what it prints. `sql`: a query on the sample tables. `trace`: a step-by-step run. */
export type StoredKind = 'run' | 'sql' | 'trace';

/** A short, stable key for a program (two 32-bit hashes, so different programs never share one in practice). */
export function runKey(kind: StoredKind, code: string): string {
  const text = `${kind}\n${code}`;
  let a = 5381;
  let b = 52711;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = (Math.imul(a, 33) ^ c) >>> 0;
    b = (Math.imul(b, 31) + c) >>> 0;
  }
  return a.toString(36) + b.toString(36);
}

/** The stored result of a lesson's program, or null when it has to run for real. */
export function storedRun(kind: StoredKind, code: string): RunOutcome | null {
  const e = runs[runKey(kind, code)];
  if (!e) return null;
  return Array.isArray(e) ? { ok: true, output: e } : { ok: false, output: e.output, error: e.error };
}
