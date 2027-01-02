// The stage every lesson animation is drawn on ("Watch it" steps). A film is a list of frames; each frame says which
// boxes are on the stage and where. A box that keeps its `id` from one frame to the next glides to its new place, so
// a swap, a pointer moving or a call being pushed is drawn by the player without any per-film drawing code.
// The stage is always 320 units wide (the content width of a 360 px phone) and is scaled to fit.
import type { Ask, CodeLang } from '../types';

export const STAGE_W = 320;

/** plain: normal · active: being looked at now · good: done or found · bad: wrong or removed · dim: out of play · warm: stored or waiting */
export type Tone = 'plain' | 'active' | 'good' | 'bad' | 'dim' | 'warm';
/** box: a value · circle: a tree or graph node · ptr: a small named arrow under a box · label: bare text · panel: a frame around other boxes */
export type Shape = 'box' | 'circle' | 'ptr' | 'label' | 'panel';
export type Node = { id: string; x: number; y: number; w: number; h: number; text: string; sub?: string; tone?: Tone; shape?: Shape };
export type Edge = { from: string; to: string; tone?: Tone; arrow?: boolean };
export type Frame = {
  /** The one sentence shown (and read out) with this frame. */
  say: string;
  /** The code line being run, counted from 1. */
  line?: number;
  nodes: Node[];
  edges?: Edge[];
  /** What the program has printed so far. */
  out?: string[];
};
export type Film = {
  title: string;
  lang?: CodeLang;
  code?: string[];
  height: number;
  frames: Frame[];
  ask: Ask;
};

/** How long a frame stays when the film plays by itself: long enough to read its sentence, then look at the stage. */
export const frameMs = (f: Frame) => Math.min(6500, Math.max(2400, 1500 + f.say.split(/\s+/).length * 240));
export const filmMs = (f: Film) => f.frames.reduce((t, x) => t + frameMs(x), 0);

/** The question at the end of a film. The first option is the right one (the app shuffles them). */
export const ask = (prompt: string, options: [string, string, ...string[]], hint: string, why: string): Ask => ({ prompt, options, answer: 0, hint, why });

export const box = (id: string, text: string | number, x: number, y: number, w = 40, h = 36, tone: Tone = 'plain', sub?: string): Node => ({ id, text: String(text), x, y, w, h, tone, sub });
export const circle = (id: string, text: string | number, cx: number, cy: number, tone: Tone = 'plain', r = 17): Node => ({ id, text: String(text), x: cx - r, y: cy - r, w: r * 2, h: r * 2, tone, shape: 'circle' });
export const label = (id: string, text: string, x: number, y: number, w = 100, tone: Tone = 'plain'): Node => ({ id, text, x, y, w, h: 18, tone, shape: 'label' });
export const panel = (id: string, text: string, x: number, y: number, w: number, h: number, tone: Tone = 'plain'): Node => ({ id, text, x, y, w, h, tone, shape: 'panel' });

/** Where cell `i` of a centred row of `n` cells starts. */
export const cellX = (n: number, i: number, w = 40, gap = 6) => (STAGE_W - (n * w + (n - 1) * gap)) / 2 + i * (w + gap);

/** A row of boxes. `ids` keeps a value's identity when it moves (for sorting); `tone` colours each cell. */
export const row = (key: string, values: (string | number)[], y: number, o: { w?: number; h?: number; gap?: number; tone?: (i: number) => Tone; ids?: (string | number)[]; index?: boolean; sub?: (i: number) => string | undefined } = {}): Node[] =>
  values.map((v, i) => box(`${key}${o.ids ? o.ids[i] : i}`, v, cellX(values.length, i, o.w, o.gap), y, o.w ?? 40, o.h ?? 36, o.tone?.(i) ?? 'plain', o.sub ? o.sub(i) : o.index ? String(i) : undefined));

/** A named pointer under cell `i` of a row. */
export const ptr = (name: string, n: number, i: number, y: number, o: { w?: number; gap?: number; tone?: Tone; id?: string; dx?: number } = {}): Node => {
  const w = Math.max(26, name.length * 8 + 12);
  const cw = o.w ?? 40;
  return { id: o.id ?? `ptr-${name}`, text: name, x: cellX(n, i, cw, o.gap) + cw / 2 - w / 2 + (o.dx ?? 0), y, w, h: 26, tone: o.tone ?? 'active', shape: 'ptr' };
};

/** Variables in a centred row, each with its name above the box. */
export const vars = (v: Record<string, string | number>, y: number, hot: string[] = [], w = 62): Node[] => {
  const names = Object.keys(v);
  return names.map((n, i) => box(`var-${n}`, v[n], cellX(names.length, i, w, 12), y, w, 34, hot.includes(n) ? 'active' : 'plain', n));
};
