import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { EditorStep } from '../EditorStep';
import { RunScreen, V5CodeLang } from '../V5';
import type { EditorStep as Step, RunStep } from '@/content';

let mockOffline = false;
const mockRun = jest.fn();
jest.mock('@/lib/supabase', () => ({ supabase: null }));
jest.mock('@/components/WebPreview', () => ({ WebPreview: () => null }));
jest.mock('@/components/AskYatri', () => ({ AskYatri: () => null }));
jest.mock('@/lib/runner', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { runPyFull } = require('@/content/testing/run');
  const run = async (_lang: string, code: string) => {
    mockRun();
    if (mockOffline) return { ok: false, output: [], error: 'Could not download Python', noPython: true };
    const r = runPyFull(code);
    return { ok: !r.error, output: r.output, error: r.error || undefined };
  };
  return { useCodeRunner: () => run };
});

const step: Step = {
  type: 'editor',
  kicker: 'YOUR PROGRAM',
  title: 'The bill',
  instructions: 'Write bill(price, count).',
  lang: 'python',
  file: 'main.py',
  starter: 'def bill(price, count):\n    return 0\n',
  tests: [{ call: 'bill(20, 3)', expect: '60' }],
  hint: 'Multiply.',
  solution: 'def bill(price, count):\n    return price * count\n',
};
const editor = () => screen.getByLabelText('Code editor, Python');

beforeEach(() => {
  mockOffline = false;
  mockRun.mockClear();
});

describe('the code editor in a lesson', () => {
  it('runs what the learner typed against the tests', async () => {
    const [onDone, onMistake] = [jest.fn(), jest.fn()];
    await render(<EditorStep step={step} onDone={onDone} onMistake={onMistake} />);
    expect(editor().props.value).toBe(step.starter);
    await fireEvent.press(screen.getByRole('button', { name: 'Run tests' }));
    await waitFor(() => expect(screen.getByText('0 of 1 passing')).toBeTruthy(), { timeout: 15000 });
    expect(onMistake).toHaveBeenCalledTimes(1);
    await fireEvent.changeText(editor(), 'def bill(p, c):\n    return c * p');
    await fireEvent.press(screen.getByRole('button', { name: 'Run tests' }));
    await waitFor(() => expect(screen.getByText('1 of 1 passing')).toBeTruthy(), { timeout: 15000 });
    await fireEvent.press(screen.getByRole('button', { name: /all tests pass/ }));
    expect(onDone).toHaveBeenCalledTimes(1);
  }, 40000);

  it('indents a new line, whichever order the phone reports the caret and the text', async () => {
    await render(<EditorStep step={step} onDone={jest.fn()} onMistake={jest.fn()} />);
    await fireEvent.changeText(editor(), 'if x:');
    for (const caret of [5, 6]) {
      await fireEvent.changeText(editor(), 'if x:');
      await fireEvent(editor(), 'selectionChange', { nativeEvent: { selection: { start: caret, end: caret } } });
      await fireEvent.changeText(editor(), 'if x:\n');
      expect(editor().props.value).toBe('if x:\n    ');
    }
  });

  it('can be switched to tapping pieces, and back', async () => {
    await render(<EditorStep step={step} onDone={jest.fn()} onMistake={jest.fn()} />);
    await fireEvent.press(screen.getByRole('tab', { name: 'Tap the pieces' }));
    expect(screen.queryByLabelText('Code editor, Python')).toBeNull();
    expect(screen.getByRole('button', { name: 'Fill every gap first' })).toBeDisabled();
    await fireEvent.press(screen.getByRole('tab', { name: 'Type the code' }));
    expect(editor()).toBeTruthy();
  });

  it('never blames the learner when Python can’t be downloaded, and lets them go on', async () => {
    mockOffline = true;
    const [onDone, onMistake] = [jest.fn(), jest.fn()];
    await render(<EditorStep step={step} onDone={onDone} onMistake={onMistake} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Run tests' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Skip for now' })).toBeTruthy());
    expect(onMistake).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button', { name: 'Skip for now' }));
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});

describe('run and tweak', () => {
  const show = (run: RunStep, onDone: () => void) =>
    render(
      <V5CodeLang.Provider value="python">
        <RunScreen step={run} onDone={onDone} />
      </V5CodeLang.Provider>,
    );

  it('shows a lesson program without needing Python at all', async () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { getLesson } = require('@/content') as typeof import('@/content');
    const run = getLesson('p-var-1')!.steps.find((s): s is RunStep => s.type === 'run' && !!s.goal)!;
    await show(run, jest.fn());
    expect(screen.queryByText('Running…')).toBeNull();
    for (const c of run.choices) await fireEvent.press(screen.getByRole('button', { name: c }));
    expect(screen.getByText('✓ TARGET REACHED')).toBeTruthy();
    expect(mockRun).not.toHaveBeenCalled();
  });

  it('never traps the learner when a program has to run and Python is missing', async () => {
    mockOffline = true;
    const onDone = jest.fn();
    await show({ type: 'run', kicker: 'RUN IT', title: 'T', instructions: 'I', code: ['print("not stored", {{v}})'], choices: ['1', '2'], goal: 'not stored 2' } as RunStep, onDone);
    await waitFor(() => expect(screen.getByText(/You can carry on with the lesson/)).toBeTruthy());
    await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});
