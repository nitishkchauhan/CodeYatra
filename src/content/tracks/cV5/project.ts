// C · Final project: a marks manager (keeps the old project id, c-marks-project). The challenge tasks, then the
// tested report step from before, in the code editor.
import type { EditorStep, Lesson } from '../../types';
import { C_PROJECT as OLD } from '../c';
import { arrange, bugTask, mcq, pairs, swipe, track, xray } from './kit';

const { challenge, pickCode } = track('c', 'c');
const steps = OLD.steps.filter((s): s is EditorStep => s.type === 'editor').map((s) => ({ ...s, kicker: 'FINAL PROJECT · THE REPORT' }));

export const C_PROJECT_V5: Lesson = challenge('c-marks-project', 'Final: a marks manager', { icon: '🏆', name: 'C Builder' }, ['Store records in an array of structs', 'Find the topper with a function', 'Print a neat report with printf widths'], [
  mcq(1, 'How should the program store each student’s name and marks?', ['An array of structs', 'Two unrelated ints', 'One long string', 'A pointer to char only'], 'Each struct is one student, and the array holds them all.', { hint: 'Name and marks belong together, and there are many students.' }),
  mcq(2, 'What should topper(cls, n) return?', ['The index of the best student', 'The name of the best student', 'Nothing, because it is void', 'The whole array, sorted'], 'With the index, the caller can read cls[i].name and cls[i].marks.', { hint: 'With a place in the array you can reach both the name and the marks.' }),
  mcq(3, 'Why pass n to topper?', ['It cannot see the length', 'C needs two arguments', 'It copies the array', 'It makes it faster'], 'Without n it would not know where to stop.', { hint: 'The function receives only the start of the array.' }),
  mcq(4, 'What does printf("%-6s%4d\\n", …) do?', ['Lines the text up in columns', 'Prints the name 6 times', 'Rounds the marks to 4', 'Makes the text bold'], 'Every row has the same widths, so the columns stand under each other.', { mono: true, hint: 'The numbers are widths. The minus means “to the left”.' }),
  mcq(5, 'How do you get the average as a decimal from an int total?', ['total / 3.0', 'total / 3', '(int)total / 3', 'total % 3'], '3.0 is a double, so the whole division is done with decimals.', { mono: true, hint: 'int divided by int drops the fraction.' }),
  swipe([
    ['A struct can hold a char array and an int together', true, 'name and marks.'],
    ['topper should start with best = 0, then check the rest', true, 'The first is the best so far.'],
    ['%4d pads a number to 4 characters on the right', true, 'Right-aligned.'],
    ['264 / 3 in C gives 88.0', false, 'It gives 88, an int.'],
  ]),
  pairs([['Student', 'A record'], ['cls[i].marks', 'One student’s marks'], ['topper', 'Best index'], ['%-6s', 'Padded name']], 'The program’s parts.'),
  pickCode('Which keeps the index of the best student so far?', ['if (cls[i].marks > cls[best].marks) best = i;', 'if (cls[i] > best) best = cls[i];', 'best = max(cls);', 'if (cls.marks > best) best++;'], 'When student i has more marks than the best so far, i becomes the best.', 'best is an index. Compare the marks, then store an index.'),
  bugTask(['int topper(Student cls[], int n) {', '    int best = 0;', '    for (int i = 1; i <= n; i++)', '        if (cls[i].marks > cls[best].marks) best = i;', '    return best;', '}'], [[3, 'i <= n', 'i < n']], 'Indexes stop at n − 1.'),
  xray('<div class="c">$ ./marks</div><div class="a">Ava     82</div><div class="b">Topper: Reed</div>', [
    ['.a', 'A padded row', 'printf("%-6s%4d\\n", s.name, s.marks)', ['printf("%-6s%4d\\n", s.name, s.marks)', 'cls[topper(cls, 3)].name', 'total / 3.0']],
    ['.b', 'The best student', 'cls[topper(cls, 3)].name', ['printf("%-6s%4d\\n", s.name, s.marks)', 'cls[topper(cls, 3)].name', 'total / 3.0']],
  ]),
  arrange(['#include <stdio.h>', 'typedef struct { char name[10]; int marks; } Student;', 'int main(void) {', '    Student cls[2] = {{"Ava", 82}, {"Reed", 91}};', '    int best = cls[1].marks > cls[0].marks ? 1 : 0;', '    printf("Topper: %s\\n", cls[best].name);', '    return 0;', '}'], 'include, the struct, main, the class, pick the best, print, return, close', ['Topper: Reed']),
  ...steps,
], 'project');
