// Test-only: collects every Python and SQL program a lesson runs by itself, and runs it with real Python.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { allLessons, v5Lang } from '..';
import { sqlTableProgram } from '../sqlFixture';
import { TOO_LONG } from '@/lib/runner/outcome';
import { runKey, type StoredKind } from '../storedRuns';
import { traceProgram } from '../trace';
import { python } from './run';

export type Program = { key: string; kind: StoredKind; code: string; program: string; where: string };

/** Programs whose output depends on the clock, chance or a file from an earlier run can't be stored. */
const CHANGES = /\b(import|from)\s+(random|secrets|uuid|time|datetime|os|threading|asyncio)\b|\bid\(|\bhash\(|\binput\(/;

/** Steps that show a set, an object's address or Python's own inner workings, which differ by run or version. They still run on the phone. */
export const RUNS_FOR_REAL = ['py-i-1-2#2', 'py-generators#2', 'py-a-4-2#2', 'dsa-hash#2', 'dsa-b-7-ch#9', 'dsa2-dfs#1', 'py-i-project#9'];

export function lessonPrograms(): Program[] {
  const found = new Map<string, Program>();
  const add = (kind: StoredKind, code: string, where: string) => {
    if ((kind !== 'sql' && CHANGES.test(code)) || RUNS_FOR_REAL.includes(where)) return;
    const key = runKey(kind, code);
    const known = found.get(key);
    if (known && known.code !== code) throw new Error(`Two programs share the key ${key}: ${known.where} and ${where}`);
    found.set(key, { key, kind, code, where, program: kind === 'sql' ? sqlTableProgram(code) : kind === 'trace' ? traceProgram(code.split('\n')) : code });
  };
  for (const l of allLessons()) {
    const lang = v5Lang(l.skill);
    l.steps.forEach((s, i) => {
      const where = `${l.id}#${i}`;
      if (s.type === 'trace' && s.lang === 'python') add('trace', s.code.join('\n'), where);
      if (lang !== 'python' && lang !== 'sql') return;
      const kind = lang === 'sql' ? 'sql' : 'run';
      if (s.type === 'run') for (const c of s.choices) add(kind, s.code.map((x) => x.replace('{{v}}', c)).join('\n'), where);
      if (s.type === 'place' && s.run) add(kind, s.lines.map((segs) => segs.map((x) => (typeof x === 'string' ? x : s.answer[x.gap])).join('')).join('\n'), where);
      // The console runs again after every block, so each stage of the right order is needed.
      if (s.type === 'arrange' && s.run) s.blocks.forEach((_, k) => add(kind, s.blocks.slice(0, k + 1).join('\n'), where));
    });
  }
  return [...found.values()];
}

/** Runs a program and reports an error the way the app's sandbox does (see pythonError in lib/runner/host.ts). */
export function runLikeApp(program: string): string[] | { output: string[]; error: string } {
  const dir = mkdtempSync(join(tmpdir(), 'cy-'));
  const file = join(dir, 'main.py');
  writeFileSync(file, program);
  const r = spawnSync(python!, [file], { encoding: 'utf8', cwd: dir, timeout: 5000, env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
  rmSync(dir, { recursive: true, force: true });
  // Half of an arranged program can loop for ever, until the lines that stop it are added.
  if (r.signal) return { output: [], error: TOO_LONG };
  const text = (r.stdout ?? '').replace(/\r/g, '');
  const output = text === '' ? [] : text.replace(/\n$/, '').split('\n');
  if (r.status === 0) return output;
  const err = (r.stderr ?? '').replace(/\r/g, '').trim().split('\n');
  const line = err.filter((l) => l.includes('main.py"')).at(-1)?.match(/line (\d+)/);
  return { output, error: line ? `${err.at(-1)} (line ${line[1]})` : err.at(-1)! };
}
