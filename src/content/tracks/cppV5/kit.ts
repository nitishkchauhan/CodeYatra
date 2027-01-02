// Builders for the C++ track (Lesson v5): the compiled-track screens from the C kit, marked as C++.
// The phone can’t compile C++, so code screens show real g++ output, checked in tests (-std=c++17).
import { track } from '../cV5/kit';

export { arrange, bugTask, chat, compare, explore, matchUp, mcq, modules, pairs, recap, reveal, swipe, tapbug, truth, xray, type Module } from '../cV5/kit';

export const { lesson, challenge, check, pickCode } = track('cpp', 'cpp');

/** The top of a C++ program. */
export const head = (...includes: string[]): string[] => [...includes.map((h) => `#include <${h}>`), 'using namespace std;', ''];

/** A complete C++ program around body lines. */
export const prog = (body: string[], includes = ['iostream']): string[] => [...head(...includes), 'int main() {', ...body.map((l) => `    ${l}`), '    return 0;', '}'];

/** A complete C++ program with functions or classes above main. */
export const full = (top: string[], body: string[], includes = ['iostream']): string[] => [...head(...includes), ...top, '', 'int main() {', ...body.map((l) => `    ${l}`), '    return 0;', '}'];
