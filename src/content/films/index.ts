// Every "Watch it" film, and the lesson each one belongs to. The step is added here, in one place, so the lesson
// files stay about their own screens. Films are drawn by src/features/lesson/WatchStep.tsx and checked by
// src/content/__tests__/films.test.ts.
import type { Lesson, WatchStep } from '../types';
import * as A from './algos';
import * as B from './basics';
import * as C from './cpp';
import * as D from './data';
import * as G from './graphs';
import * as M from './memory';
import type { Film } from './stage';
import * as W from './web';

export const FILMS = {
  loopBlocks: B.loopBlocks, loopPython: B.loop('python'), loopC: B.loop('c'), loopCpp: B.loop('cpp'), loopJava: B.loop('java'), loopJs: B.loop('javascript'),
  variable: B.variable, accumulate: B.accumulate, whileLoop: B.whileLoop, nestedLoop: B.nestedLoop, ifElse: B.ifElse, slices: B.slices, listChange: B.listChange,
  functionCall: B.functionCall, tryExcept: B.tryExcept, objects: B.objects, comprehension: B.comprehension, generator: B.generator, decorator: B.decorator, dictLookup: B.dictLookup,
  pointers: M.pointers, byValueC: M.byValue('c'), byValueJava: M.byValue('java'), swapPointers: M.swapPointers, arrayMemory: M.arrayMemory, cStrings: M.cStrings, heap: M.heap, javaRefs: M.javaRefs, javaPoly: M.javaPoly,
  cppReference: C.cppReference, cppPointers: C.cppPointers, cppHeap: C.cppHeap, cppVector: C.cppVector, cppVirtual: C.cppVirtual, cppMap: C.cppMap,
  recursion: A.recursion('python'), recursionCpp: A.recursion('cpp'), bigO: A.bigO, linearSearch: A.linearSearch, binarySearch: A.binarySearch, bubbleSort: A.bubbleSort, mergeTwo: A.mergeTwo, mergeSort: A.mergeSort,
  twoPointers: A.twoPointers, slidingWindow: A.slidingWindow, prefixSums: A.prefixSums, hashing: A.hashing, stackBrackets: A.stackBrackets, queue: A.queue, reverseList: A.reverseList,
  inorder: G.inorder, bstInsert: G.bstInsert, heapPush: G.heapPush, bfs: G.bfs, dfs: G.dfs, topo: G.topo, kruskal: G.kruskal, backtracking: G.backtracking, memoization: G.memoization, dpCoins: G.dpCoins, dpGrid: G.dpGrid, greedy: G.greedy,
  sqlWhere: D.sqlWhere, sqlGroup: D.sqlGroup, sqlJoin: D.sqlJoin, sqlLeftJoin: D.sqlLeftJoin, sqlWindow: D.sqlWindow, gitAreas: D.gitAreas, gitBranch: D.gitBranch, gitMerge: D.gitMerge, gitRemote: D.gitRemote,
  eventLoop: W.eventLoop, closure: W.closure, reduce: W.reduce, domTree: W.domTree, boxModel: W.boxModel, flexbox: W.flexbox, reactState: W.reactState, reactLift: W.reactLift, middleware: W.middleware, rendering: W.rendering,
} satisfies Record<string, Film>;

export type FilmKey = keyof typeof FILMS;

/** Lesson id → its film(s). A film comes right after the lesson's opening screen. */
export const FILM_LESSONS: Record<string, FilmKey[]> = {
  'f-loop-1': ['loopBlocks'], 'f-var-1': ['variable'], 'f-if-1': ['ifElse'], 'f-while-1': ['whileLoop'], 'f-nest-1': ['nestedLoop'], 'f-fn-1': ['functionCall'],
  'cbse-flow': ['loopPython'], 'cbse-strings': ['slices'], 'cbse-lists': ['listChange'], 'cbse-dict': ['dictLookup'], 'cbse-functions': ['functionCall'], 'cbse-exceptions': ['tryExcept'], 'cbse-stack': ['stackBrackets'], 'cbse-sql': ['sqlGroup'],
  'p-b-1-3': ['variable'], 'p-b-3-2': ['slices'], 'p-b-4-2': ['ifElse'], 'p-loop-1': ['loopPython'], 'p-b-5-2': ['accumulate'], 'p-b-5-3': ['nestedLoop'], 'p-while-1': ['whileLoop'], 'p-b-7-2': ['listChange'], 'p-dict-1': ['dictLookup'], 'p-b-9-2': ['functionCall'], 'p-b-10-2': ['tryExcept'], 'p-b-12-2': ['objects'],
  'py-comprehensions': ['comprehension'], 'py-generators': ['generator'], 'py-a-5-2': ['decorator'],
  'c-loops': ['loopC'], 'c-func': ['byValueC'], 'c-arrays': ['arrayMemory'], 'c-strings': ['cStrings'], 'c-pointers': ['pointers', 'swapPointers'], 'c-memory': ['heap'],
  'cpp-loops': ['loopCpp'], 'cpp-func': ['cppReference'], 'cpp-overload': ['recursionCpp'], 'cpp-vector': ['cppVector'], 'cpp-pointers': ['cppPointers', 'cppHeap'], 'cpp-virtual': ['cppVirtual'], 'cpp-stl': ['cppMap'],
  'jv-loops': ['loopJava'], 'jv-methods': ['byValueJava'], 'jv-classes': ['javaRefs'], 'jv-oop': ['javaPoly'], 'jv-collections': ['hashing'],
  'dsa-bigo': ['bigO'], 'dsa-recursion': ['recursion'], 'dsa-linear': ['linearSearch'], 'dsa-binary': ['binarySearch'], 'dsa-sort': ['bubbleSort'], 'dsa-b-6-2': ['mergeSort'], 'dsa-hash': ['hashing'], 'dsa-pointers': ['twoPointers'], 'dsa-window': ['slidingWindow'], 'dsa-prefix': ['prefixSums'], 'dsa-stack': ['stackBrackets'], 'dsa-queue': ['queue'], 'dsa-linked': ['reverseList'],
  'dsa2-tree': ['inorder'], 'dsa2-bst': ['bstInsert'], 'dsa2-heap': ['heapPush'], 'dsa2-bfs': ['bfs'], 'dsa2-dfs': ['dfs'], 'dsa2-topo': ['topo'], 'dsa2-b-5-2': ['kruskal'], 'dsa2-backtrack': ['backtracking'], 'dsa2-dp1': ['memoization'], 'dsa2-dp2': ['dpCoins'], 'dsa2-dp3': ['dpGrid'], 'dsa2-greedy': ['greedy'], 'dsa2-merge': ['mergeTwo'],
  'sql-where': ['sqlWhere'], 'sql-group': ['sqlGroup'], 'sql-join': ['sqlJoin'], 'sql-left': ['sqlLeftJoin'], 'sql-window': ['sqlWindow'],
  'git-commit': ['gitAreas'], 'git-branch': ['gitBranch'], 'git-merge': ['gitMerge'], 'git-b-7-2': ['gitRemote'],
  'w-html-1': ['domTree'], 'j-dom-1': ['domTree'], 'c-box-1': ['boxModel'], 'c-flex-1': ['flexbox'],
  'w-js-1': ['loopJs'], 'js-7-5': ['closure'], 'js-8-5': ['reduce'], 'j-async-1': ['eventLoop'], 'n-b-4-3': ['eventLoop'], 'n-middleware-1': ['middleware'],
  'r-state-1': ['reactState'], 'r-lift-1': ['reactLift'], 'nx-render-1': ['rendering'],
};

const watch = (film: FilmKey): WatchStep => ({ type: 'watch', film });

/** Where a step of a lesson from before the films (version 1.5.0) is now. Saved mistakes name steps by their place. */
export const placeWithFilms = (lessonId: string, step: number): number =>
  (FILM_LESSONS[lessonId] ?? []).reduce((at, _, i) => (at >= 1 + i * 2 ? at + 1 : at), step);

/** Adds a lesson's film after its opening screen (and a second film one screen later). */
export function withFilms(l: Lesson): Lesson {
  const keys = FILM_LESSONS[l.id];
  if (!keys) return l;
  const steps = [...l.steps];
  keys.forEach((k, i) => steps.splice(1 + i * 2, 0, watch(k)));
  return { ...l, steps };
}
