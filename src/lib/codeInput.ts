// How the learner likes to write code (typing, or tapping pieces), and their playground drafts.
// Both are kept on this phone only.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

export type CodeInput = 'type' | 'tap';

const MODE_KEY = 'codeyatra/code-input/v1';
const DRAFT_KEY = 'codeyatra/playground-draft/v1/';

let mode: CodeInput = 'type';
const listeners = new Set<() => void>();
const show = (next: CodeInput) => {
  mode = next;
  for (const l of listeners) l();
};

AsyncStorage.getItem(MODE_KEY).then(
  (v) => v === 'tap' && show('tap'),
  () => {},
);

const save = (next: CodeInput) => {
  show(next);
  AsyncStorage.setItem(MODE_KEY, next).catch(() => {});
};

/** Typing or tapping, remembered for every code exercise. */
export function useCodeInput(): [CodeInput, (next: CodeInput) => void] {
  const now = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => mode,
    () => mode,
  );
  return [now, save];
}

export const loadDraft = (name: string) => AsyncStorage.getItem(DRAFT_KEY + name).catch(() => null);
export const saveDraft = (name: string, code: string) => void AsyncStorage.setItem(DRAFT_KEY + name, code).catch(() => {});
