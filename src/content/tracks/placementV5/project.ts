// Placement · Final project: a mock placement round (keeps the old project id, pl-project). The challenge tasks,
// then the three tested questions from before: a string, an array and a SQL question.
import type { EditorStep, Lesson } from '../../types';
import { PLACEMENT_PROJECT as OLD } from '../placement';
import { arrange, bugTask, kit, mcq, pairs, pickCode, predictTask, swipe } from './kit';

const { challenge } = kit('placement');
const steps = OLD.steps.filter((s): s is EditorStep => s.type === 'editor').map((s) => ({ ...s, kicker: 'FINAL PROJECT · MOCK ROUND' }));

export const PL_PROJECT_V5: Lesson = challenge('pl-project', 'Final: a mock placement round', { icon: '🏆', name: 'Placement Ready' }, ['Solve string, array and SQL questions under round conditions', 'Plan edge cases before coding', 'Check answers against hidden-style tests'], [
  mcq(1, 'You have 30 minutes for three questions. What first?', ['Read all, then do the easiest', 'Start with the hardest', 'Write the tests only', 'Leave out the SQL one'], 'Finish the easy ones first, so that a hard one cannot eat all your time.', { hint: 'All questions may give the same marks. Which ones are safe marks?' }),
  mcq(2, 'Compressing "aaabcc" to "a3bc2" needs…', ['One pass that counts runs', 'Sorting the letters first', 'A dict of counts only', 'A recursive search'], 'You count the same letter while it repeats, and write the count when it changes.', { hint: 'The b comes after the a’s. Does the order of the letters matter?' }),
  mcq(3, 'A “best streak” of rising days is found with…', ['One pass: run now, best so far', 'Sorting the days by value', 'Comparing every pair of days', 'Putting the days in a set'], 'The run now and the best run so far are enough, so one pass will do.', { hint: 'At each day you need to know only two things.' }),
  mcq(4, '“Passengers with at least 2 bookings” needs…', ['GROUP BY passenger HAVING COUNT(*) >= 2', 'WHERE COUNT(*) >= 2 GROUP BY passenger', 'ORDER BY passenger LIMIT 2', 'DISTINCT passenger WHERE COUNT > 1'], 'Group by passenger first. Then HAVING can test the size of each group.', { mono: true, hint: 'The rule is about the number of rows in each group.' }),
  mcq(5, 'Your code passes the examples but fails hidden tests. Check…', ['Edge cases, like empty input', 'The names of your variables', 'The comments in your code', 'The number of lines'], 'Try an empty input, one item, equal values and the largest size.', { hint: 'The examples are usually friendly. What is not in them?' }),
  swipe([
    ['An empty string is a valid input to test', true, 'It often breaks code.'],
    ['Printing extra debug lines is fine in a judge', false, 'Output must match.'],
    ['A correct O(n²) answer beats a wrong O(n) one', true, 'Correct first.'],
    ['SQL questions can be answered with GROUP BY and HAVING', true, 'Very often.'],
  ]),
  pairs([['Compress', 'Count runs'], ['Best streak', 'Current vs best'], ['Frequent travellers', 'HAVING'], ['Edge cases', 'Empty, one, ties']], 'The three questions.'),
  pickCode('Which turns "aaab" into a3b1?', ['"".join(k + str(len(list(g))) for k, g in groupby("aaab"))', '"".join(k + str("aaab".count("k")) for k in "aaab")', '"".join(sorted(set("aaab"))) + str(len("aaab"))', '"".join(str(k) for k in groupby("aaab"))'], 'groupby, from itertools, collects each run of the same letter.', 'You need the letter and how many of it come in a row.'),
  bugTask(['best = cur = 1', 'for i in range(1, len(days)):', '    cur = cur + 1 if days[i] > days[i - 1] else 0', '    best = max(best, cur)'], [[3, 'else 0', 'else 1']], 'A new run already has one day in it.'),
  predictTask(['from itertools import groupby', 's = "aaabcc"', 'print("".join(k + (str(n) if (n := len(list(g))) > 1 else "") for k, g in groupby(s)))'], 'What does it print?', ['a3bc2', 'a3b1c2', 'abc', '3a1b2c'], 'Counts only when the run is longer than 1.'),
  arrange(['days = [3, 5, 6, 2, 4]', 'best = cur = 1', 'for i in range(1, len(days)):', '    cur = cur + 1 if days[i] > days[i - 1] else 1', '    best = max(best, cur)', 'print(best)'], 'the data, start, each day, extend or reset the run, keep the best, print', ['3']),
  ...steps,
], 'project');
