import { expect, it } from '@jest/globals';
import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';

const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(join(dir, f.name)) : f.name.endsWith('.tsx') ? [join(dir, f.name)] : []));

// Reanimated 4's springs are stiffer and heavier than version 3's: a bare damping of 12-20 overshoots by more than half
// the distance, so a bottom bar flies up the screen and shakes. Use popIn or sheetIn from src/lib/motion.tsx.
it('no animation sets a spring’s damping without its stiffness and mass', () => {
  const bad = files(join(__dirname, '../..')).filter((f) => !f.endsWith('lib/motion.tsx') && /\.damping\(/.test(readFileSync(f, 'utf8')));
  expect(bad).toEqual([]);
});
