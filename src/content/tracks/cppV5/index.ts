// C++ in the Lesson v5 format: 12 modules of short lessons, each ending in a Module Challenge, then the final project
// (a ticket desk). Modules 1–6 are Basic, 7–12 Intermediate (each level ends with a final test, added in
// content/index.ts). The phone can’t compile C++, so code screens show real g++ output, checked in tests.
import type { Lesson, Unit } from '../../types';
import { modules, type Module } from './kit';
import { CPP_M1 } from './m1';
import { CPP_M7 } from './m7';
import { CPP_PROJECT } from './project';

const [m1, m2, m3, m4, m5, m6] = modules(CPP_M1);
const [m7, m8, m9, m10, m11, m12] = modules(CPP_M7);

const MODULES: Module[] = [
  ['cpp1', 'Hello, C++', 'basic', m1],
  ['cpp2', 'Variables and types', 'basic', m2],
  ['cpp3', 'Operators', 'basic', m3],
  ['cpp4', 'Decisions', 'basic', m4],
  ['cpp5', 'Loops', 'basic', m5],
  ['cpp6', 'Functions and references', 'basic', m6],
  ['cpp7', 'Arrays and vectors', 'intermediate', m7],
  ['cpp8', 'Strings', 'intermediate', m8],
  ['cpp9', 'Pointers and memory', 'intermediate', m9],
  ['cpp10', 'Classes and objects', 'intermediate', m10],
  ['cpp11', 'Inheritance and virtual', 'intermediate', m11],
  ['cpp12', 'STL: containers and algorithms', 'intermediate', m12],
  ['cpp13', 'Final project', 'intermediate', [CPP_PROJECT]],
];

/** Every lesson and challenge in the C++ track, in order, each with its module’s level. */
export const CPP_V5: Lesson[] = MODULES.flatMap(([, , level, lessons]) => lessons.map((l) => ({ ...l, level })));

/** One unit per module: its lessons, then its Challenge. */
export const CPP_UNITS: Unit[] = MODULES.map(([id, title, , lessons]) => ({
  id,
  title,
  lessons: lessons.map((l) => ({ id: l.id, title: l.title, meta: l.kind === 'project' ? `Final project · ${l.badge!.icon} ${l.badge!.name}` : l.badge ? `Challenge · ${l.badge.icon} ${l.badge.name}` : `Lesson · ${l.minutes} min` })),
}));
