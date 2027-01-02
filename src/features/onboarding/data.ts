// The words, code samples and puzzles of the opening screens.
import type { CodeLang } from '@/content';
import type { Lang } from '@/content/paths';
import type { Interest, Who, Why, Year } from '@/content/paths/recommend';

export const WHO_STOPS: { id: Who; title: string; sub: string; x: number; y: number }[] = [
  { id: 'school', title: 'Class 8 to 10', sub: 'Just starting out', x: 0, y: 20 },
  { id: 'senior', title: 'Class 11 or 12', sub: 'CBSE and other boards', x: 76, y: 112 },
  { id: 'college', title: 'College', sub: 'B.Tech, BCA, BSc, diploma', x: 0, y: 204 },
  { id: 'working', title: 'Working', sub: 'In a job, any field', x: 76, y: 296 },
  { id: 'other', title: 'Somewhere else', sub: 'Taking a break, or just curious', x: 0, y: 388 },
];

export const YEARS: { id: Year; label: string; spoken: string }[] = [
  { id: 1, label: '1st', spoken: 'First year' },
  { id: 2, label: '2nd', spoken: 'Second year' },
  { id: 3, label: '3rd', spoken: 'Third year' },
  { id: 4, label: 'Final', spoken: 'Final year' },
];

export const GOALS: { id: Why; label: string; reply: string; because: string }[] = [
  { id: 'job', label: 'crack placements', reply: 'Good goal. Your plan will focus on coding rounds, DSA and mock tests.', because: 'you want to crack placements' },
  { id: 'exams', label: 'pass my exams', reply: 'Good goal. Your plan will focus on your syllabus and timed tests.', because: 'you want to pass your exams' },
  { id: 'build', label: 'build my own apps', reply: 'Nice. You will build small projects and show them to friends.', because: 'you want to build your own apps' },
  { id: 'switch', label: 'switch to a tech job', reply: 'Great. Your plan starts simple and shows every step to the new job.', because: 'you want to switch to a tech job' },
  { id: 'fun', label: 'have fun with code', reply: 'Love it. No pressure. Play, try things and break things.', because: 'you want to have fun with code' },
];

/** The same program (add 1 to 5, prints 15) in each language. */
export const LANG_SAMPLES: Record<Lang, { code: CodeLang; why: string; lines: string[] }> = {
  python: {
    code: 'python',
    why: 'Short code, so you write answers faster in DSA rounds.',
    lines: ['total = 0', 'for i in range(1, 6):', '    total = total + i', 'print(total)'],
  },
  c: {
    code: 'c',
    why: 'Common in written tests and “find the output” questions.',
    lines: ['#include <stdio.h>', 'int main() {', '  int total = 0;', '  for (int i = 1; i <= 5; i++)', '    total = total + i;', '  printf("%d", total);', '  return 0;', '}'],
  },
  cpp: {
    code: 'cpp',
    why: 'Fast, with sorting and maps ready to use. Loved in coding rounds.',
    lines: ['#include <iostream>', 'using namespace std;', 'int main() {', '  int total = 0;', '  for (int i = 1; i <= 5; i++)', '    total = total + i;', '  cout << total;', '  return 0;', '}'],
  },
  java: {
    code: 'java',
    why: 'A popular interview language at Indian IT companies.',
    lines: ['class Main {', '  public static void main(', '      String[] args) {', '    int total = 0;', '    for (int i = 1; i <= 5; i++)', '      total = total + i;', '    System.out.println(total);', '  }', '}'],
  },
};
export const SAMPLE_OUTPUT = '15';

export const MAKES: { id: Interest; title: string; sub: string; tint: string }[] = [
  { id: 'web', title: 'Websites', sub: 'Pages people visit', tint: '#FBDDD2' },
  { id: 'mobile', title: 'Mobile apps', sub: 'Apps for phones', tint: '#CFEEDB' },
  { id: 'data', title: 'Data and charts', sub: 'Find the story', tint: '#FBE4C0' },
  { id: 'ai', title: 'AI tools', sub: 'Apps that use AI', tint: '#E3D6FC' },
  { id: 'automation', title: 'Time savers', sub: 'Scripts do the work', tint: '#CFE3F3' },
  { id: 'unsure', title: 'Not sure yet', sub: 'We will suggest one', tint: '#E2DFF0' },
];

export type Puzzle = { title: string; sub: string; right: string; why: string } & (
  | { kind: 'output'; lines: string[]; options: string[] }
  /** The answer is one of the lines. */
  | { kind: 'line'; lines: string[] }
  | { kind: 'halves'; options: string[] }
);

export const PUZZLES: Puzzle[] = [
  {
    kind: 'output',
    title: 'What will this print?',
    sub: 'Read it line by line, then tap the answer.',
    lines: ['x = 5', 'x = x + 2', 'print(x)'],
    options: ['5', '7', '52', 'x'],
    right: '7',
    why: 'x starts at 5. Then 2 is added, so x becomes 7.',
  },
  {
    kind: 'line',
    title: 'Tap the line with the mistake',
    sub: 'It should print the highest marks, 91. It prints 0.',
    lines: ['marks = [42, 91, 67]', 'best = 0', 'for m in marks:', '    if m < best:', '        best = m', 'print(best)'],
    right: '    if m < best:',
    why: 'It should be m > best. With <, no mark is ever smaller than 0, so best never changes.',
  },
  {
    kind: 'halves',
    title: 'How many checks to find one name?',
    sub: '1,000 names in A to Z order. You check the middle one each time.',
    options: ['10', '100', '500', '1,000'],
    right: '10',
    why: 'Each check removes half the list. After about 10 checks, only one name is left. This is binary search.',
  },
];

export const TIMES = [
  { label: 'Morning', hour: 7, minute: 0, sky: '#FFD9A0', sun: '#FF9F1C', x: 0.1, y: 118, hills: ['#F2B77A', '#C97B3C'], ink: '#16142B' },
  { label: 'Lunch', hour: 13, minute: 0, sky: '#A9DDF5', sun: '#FFD24A', x: 0.72, y: 24, hills: ['#6CC39A', '#2F8F68'], ink: '#16142B' },
  { label: 'Evening', hour: 19, minute: 0, sky: '#F4A28C', sun: '#FFE0A3', x: 0.75, y: 104, hills: ['#8A5BB5', '#4B3585'], ink: '#16142B' },
  { label: 'Night', hour: 21, minute: 30, sky: '#1C1750', sun: '#F1EEFF', x: 0.72, y: 30, hills: ['#332B80', '#120E3A'], ink: '#FFFFFF' },
] as const;

export const fmtTime = (h: number, m: number) => `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
