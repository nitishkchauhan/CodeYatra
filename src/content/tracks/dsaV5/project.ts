// DSA · Final project: a mock coding round (keeps the old project id, dsa-project). The challenge tasks, then the
// three tested problems from before, in the Python code editor.
import type { EditorStep, Lesson } from '../../types';
import { DSA_PROJECT as OLD } from '../dsaFoundations';
import { arrange, bugTask, challenge, mcq, pairs, pickCode, predictTask, swipe } from './kit';

const steps = OLD.steps.filter((s): s is EditorStep => s.type === 'editor').map((s, i, all) => ({ ...s, kicker: `FINAL PROJECT · PROBLEM ${i + 1} OF ${all.length}` }));

export const DSA_PROJECT: Lesson = challenge('dsa-project', 'Final: a mock coding round', { icon: '🏆', name: 'DSA Pro' }, ['Pick the right data structure for a problem', 'Solve problems in O(n) with hashing and windows', 'Explain your solution like in an interview'], [
  mcq(1, 'First passenger whose name appears once: which tool?', ['A dict of counts', 'Binary search', 'A stack', 'Bubble sort'], 'Count every name, then walk along again and take the first with a count of 1.', { hint: 'First you need to know how often each name appears.' }),
  mcq(2, 'Longest run of trips under a budget: which pattern?', ['Sliding window', 'Two nested loops', 'Recursion', 'A queue'], 'Add trips on the right, and drop them from the left when the budget is passed.', { hint: 'The trips are neighbours, and the group can grow and shrink.' }),
  mcq(3, 'Checking brackets in a booking code: which structure?', ['A stack', 'A queue', 'A set', 'A heap'], 'Push each opener. Each closer must match the one on top.', { hint: 'The bracket opened last must be closed first.' }),
  mcq(4, 'In an interview, what should you say first?', ['Your plan and its Big-O', 'Nothing; just type', 'That you have seen it before', 'The answer only'], 'Explain your idea and its cost first. It is easier to fix a plan than finished code.', { hint: 'The interviewer wants to hear how you think.' }),
  mcq(5, 'Your first idea is O(n²). What next?', ['Look for a better pattern', 'Submit it and hope it passes', 'Sort the input twice', 'Add another loop inside'], 'A hash table, two pointers or a window can often replace the inner loop.', { hint: 'What makes it n²? Often it is a second loop that searches.' }),
  swipe([
    ['Testing edge cases (empty input, one item) matters', true, 'Interviewers check them.'],
    ['Big-O doesn’t matter if the code works', false, 'It is usually asked.'],
    ['A dict can count items in one pass', true, 'O(n).'],
    ['A stack is FIFO', false, 'LIFO.'],
  ]),
  pairs([['Counting', 'dict'], ['Consecutive range', 'Sliding window'], ['Matching pairs', 'Stack'], ['Sorted pair sum', 'Two pointers']], 'Pick the tool.'),
  pickCode('Which finds the first name that appears once?', ['c = Counter(names); next((n for n in names if c[n] == 1), None)', 'c = set(names); next((n for n in names if n in c), None)', 'c = Counter(names); c.most_common(1)[0][0]', 'c = sorted(names); next((n for n in c if c[0] == n), None)'], 'Counter gives the counts, and next takes the first name that appears once.', 'You need the counts, and also the original order.'),
  bugTask(['def first_unique(names):', '    for n in names:', '        if names.count(n) == 1:', '            return n'], [[3, 'names.count(n) == 1', 'counts[n] == 1  # counts = Counter(names), built once']], 'count() inside the loop makes it O(n²). Count once.'),
  predictTask(['from collections import Counter', 'names = ["Ava", "Reed", "Ava", "Zoey"]', 'c = Counter(names)', 'print(next(n for n in names if c[n] == 1))'], 'What does it print?', ['Reed', 'Ava', 'Zoey', 'None'], 'The first with a count of 1.'),
  arrange(['from collections import Counter', 'names = ["Ava", "Reed", "Ava"]', 'c = Counter(names)', 'print([n for n in names if c[n] == 1])'], 'import, the names, count them, keep the ones seen once', ["['Reed']"]),
  ...steps,
], 'project');
