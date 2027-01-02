import { describe, expect, it } from '@jest/globals';

import { allLessons, getLesson } from '..';
import { FILM_LESSONS, FILMS, type FilmKey } from '../films';
import { filmMs, STAGE_W, type Film, type Node } from '../films/stage';
import { parseTrace, traceProgram } from '../trace';
import { runC, runCpp, runJava, runJs, runPyFull, runSql } from '../testing/run';

// "Watch it" films: nothing may fall off the stage or sit on top of something else, and what a film says the program prints is what it prints.
const films = Object.entries(FILMS) as [FilmKey, Film][];

/** About how wide the text is drawn (the player shrinks long text in a box down to 9.5 units). */
const textW = (n: Node) => (n.text === '' ? 0 : n.shape === 'label' ? n.text.length * 6.1 : n.shape === 'panel' ? n.text.length * 5.8 + 16 : n.shape === 'ptr' ? n.text.length * 7.3 : n.text.length * 9.5 * 0.6 + 4);
const covers = (a: Node, b: Node) => a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1;
const subBox = (n: Node): Node => ({ ...n, id: `${n.id} (sub)`, x: n.x + n.w / 2 - (n.sub!.length * 6.1) / 2, w: n.sub!.length * 6.1, y: n.y - 15, h: 14 });

describe.each(films)('film %s', (key, film) => {
  it('lasts 20 to 60 seconds and ends with a fair question', () => {
    expect(filmMs(film)).toBeGreaterThanOrEqual(20000);
    expect(filmMs(film)).toBeLessThanOrEqual(60000);
    expect(film.height).toBeLessThanOrEqual(195);
    const { options, answer, hint, why } = film.ask;
    expect(new Set(options).size).toBe(options.length);
    expect(answer).toBe(0);
    expect(hint && why).toBeTruthy();
    // The hint must not give the answer away.
    expect(hint).not.toContain(options[0]);
  });

  it('keeps everything on the stage, readable and apart', () => {
    const faults: string[] = [];
    film.frames.forEach((f, i) => {
      const ids = f.nodes.map((n) => n.id);
      if (new Set(ids).size !== ids.length) faults.push(`frame ${i}: repeated id ${ids.filter((x, k) => ids.indexOf(x) !== k)}`);
      for (const e of f.edges ?? []) if (!ids.includes(e.from) || !ids.includes(e.to)) faults.push(`frame ${i}: edge ${e.from} to ${e.to}`);
      if (film.code && f.line !== undefined && !film.code[f.line - 1]?.trim()) faults.push(`frame ${i}: line ${f.line}`);
      const solid = f.nodes.filter((n) => n.shape !== 'panel').flatMap((n) => (n.sub && (!n.shape || n.shape === 'box') ? [n, subBox(n)] : [n]));
      for (const n of [...f.nodes, ...solid]) if (n.x < 0 || n.y < -0.5 || n.x + n.w > STAGE_W + 0.5 || n.y + n.h > film.height) faults.push(`frame ${i}: ${n.id} leaves the stage`);
      for (const n of f.nodes) if (textW(n) > n.w + (n.shape === 'ptr' ? 8 : 0)) faults.push(`frame ${i}: "${n.text}" is ${Math.round(textW(n))} wide in ${Math.round(n.w)}`);
      solid.forEach((a, k) => solid.slice(k + 1).forEach((b) => covers(a, b) && faults.push(`frame ${i}: ${a.id} covers ${b.id}`)));
      if (f.say.length > 175) faults.push(`frame ${i}: says ${f.say.length} characters`);
    });
    expect([...new Set(faults)]).toEqual([]);
  });

  const out = film.frames.at(-1)!.out ?? [];
  if (film.code && out.length && key !== 'eventLoop') {
    it('prints what the program really prints', () => {
      const code = film.code!;
      const gap = code.indexOf('');
      const [top, body] = gap < 0 ? [[], code] : [code.slice(0, gap), code.slice(gap + 1)];
      const real =
        film.lang === 'python' ? runPyFull(code.join('\n')).output
        : film.lang === 'javascript' ? runJs(code.join('\n'))
        : film.lang === 'c' ? runC(`#include <stdio.h>\n#include <stdlib.h>\n${top.join('\n')}\nint main(void) {\n${body.join('\n')}\nreturn 0;\n}`)
        : film.lang === 'cpp' ? runCpp(`#include <iostream>\n#include <map>\n#include <string>\n#include <vector>\nusing namespace std;\n${top.join('\n')}\nint main() {\n${body.join('\n')}\nreturn 0;\n}`)
        : film.lang === 'java' ? runJava(`public class Main {\n${top.join('\n').replace(/^class /gm, 'static class ')}\npublic static void main(String[] args) {\n${body.join('\n')}\n}\n}`).output.split('\n')
        : film.lang === 'sql' ? runSql(code.join('\n'))
        : null;
      if (film.lang === 'sql') expect(real!.join('\n').replace(/[^\w\n|]/g, '')).toContain(out.join('\n').replace(/[^\w\n|]/g, ''));
      else expect(real!.map((l) => l.trimEnd())).toEqual(out);
    });
  }
  // These come back to a line that was waiting for a call to finish, which a trace doesn't repeat; inorder shows only the function.
  if (film.lang === 'python' && !['objects', 'decorator', 'recursion', 'inorder'].includes(key)) {
    it('lights up lines in the order Python runs them', () => {
      const run = parseTrace(runPyFull(traceProgram(film.code!)).output)!.frames.map((f) => f.line);
      const shown = film.frames.map((f) => f.line).filter((l, i, a) => l && l !== a[i - 1]) as number[];
      let p = 0;
      const wrong = shown.filter((l) => {
        const q = run.indexOf(l, p);
        if (q >= 0) p = q + 1;
        return q < 0;
      });
      expect({ wrong, shown: wrong.length ? shown : [], run: wrong.length ? run.join(' ') : '' }).toEqual({ wrong: [], shown: [], run: '' });
    });
  }
  it('is used in a lesson', () => expect(Object.values(FILM_LESSONS).flat()).toContain(key));
});

// The main code finishes, then promises, then timers: the order the event loop film shows, from the real event loop.
it('the event loop film has the real order', async () => {
  const seen: string[] = [];
  new Function('console', FILMS.eventLoop.code!.join('\n'))({ log: (x: string) => seen.push(x) });
  await new Promise((r) => setTimeout(r, 20));
  expect(seen).toEqual(FILMS.eventLoop.frames.at(-1)!.out);
});

it('every lesson with a film exists and shows it after its opening screen', () => {
  const ids = new Set(allLessons().map((l) => l.id));
  expect(Object.keys(FILM_LESSONS).filter((id) => !ids.has(id))).toEqual([]);
  for (const [id, keys] of Object.entries(FILM_LESSONS)) {
    const steps = getLesson(id)!.steps;
    expect(steps[1]).toEqual({ type: 'watch', film: keys[0] });
    expect(steps.filter((s) => s.type === 'watch')).toHaveLength(keys.length);
  }
});
