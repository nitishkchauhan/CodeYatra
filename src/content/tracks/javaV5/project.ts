// Java · Final project: a train reservation system (keeps the old project id, jv-project). The challenge tasks,
// then the tested booking rules from before, in the code editor.
import type { EditorStep, Lesson } from '../../types';
import { arrange, bugTask, mcq, pairs, swipe, track, xray } from '../cV5/kit';
import { JAVA_PROJECT as OLD } from '../java';

const { challenge, pickCode } = track('java', 'java');
const steps = OLD.steps.filter((s): s is EditorStep => s.type === 'editor').map((s) => ({ ...s, kicker: 'FINAL PROJECT · THE RULES' }));

export const JAVA_PROJECT_V5: Lesson = challenge('jv-project', 'Final: a train reservation system', { icon: '🏆', name: 'Java Builder' }, ['Model a train as a class with private state', 'Refuse impossible bookings with an exception', 'Keep bookings in an ArrayList'], [
  mcq(1, 'Where should the number of free seats live?', ['A private field of Train', 'A static variable in Main', 'A local variable in book', 'A String'], 'The object keeps its own state, and its methods protect it.', { hint: 'Every train has its own number, and nobody outside may change it freely.' }),
  mcq(2, 'What should book do when too many seats are asked for?', ['Throw, and change nothing', 'Book as many as it can', 'Print and carry on', 'Quietly return -1'], 'An exception cannot be missed, and no seat is lost.', { hint: 'The caller must learn that it did not work, and the seats must stay correct.' }),
  mcq(3, 'Which collection fits the list of bookings?', ['ArrayList<String>', 'int[]', 'HashMap<int, int>', 'String'], 'An ArrayList grows as you add to it. An array has a fixed size.', { mono: true, hint: 'Bookings come one after another, and you don’t know how many.' }),
  mcq(4, 'In book, what comes first?', ['The check, then the change', 'The change, then the check', 'Printing', 'The catch'], 'First test that it is possible. Then a refused booking changes nothing.', { hint: 'What if you take the seats first, and then find out that there are too few?' }),
  mcq(5, 'Who should catch the exception?', ['The code that called book', 'The book method itself', 'Nobody, it just stops', 'The class that holds seats'], 'book knows what is wrong, but the code that called it knows what to show.', { hint: 'Who can tell the user about it?' }),
  swipe([
    ['free -= seats takes the seats', true, 'After the check.'],
    ['A private field can be changed from Main directly', false, 'Only through methods.'],
    ['IllegalArgumentException fits a bad request', true, 'Wrong argument.'],
    ['bookings.size() counts the bookings', true, 'A list method.'],
  ]),
  pairs([['Train', 'The class'], ['free', 'Private state'], ['book', 'Checks, then changes'], ['bookings', 'ArrayList']], 'The program’s parts.'),
  pickCode('Which refuses a booking that is too big?', ['if (seats < 1 || seats > free) throw new IllegalArgumentException("Only " + free + " seats left");', 'if (seats < 1 || seats > free) return; else System.out.println("Only " + free + " seats left");', 'if (seats > free) free = 0; else throw new IllegalArgumentException("Booked " + seats);', 'try (seats > free) { System.out.println("Only " + free + " seats left"); }'], 'It checks both ends and refuses with a clear message.', 'Zero or -3 seats are wrong as well, not only too many.'),
  bugTask(['void book(String name, int seats) {', '    if (seats > free) return;', '    free -= seats;', '    bookings.add(name + " x" + seats);', '}'], [[2, 'return;', 'throw new IllegalArgumentException("Only " + free + " seats left");']], 'A silent return hides the problem. Throw, so the caller can tell the user.'),
  xray('<div class="c">$ java Main.java</div><div class="a">Only 3 seats left</div><div class="b">[Ava x2, Zoey x3]</div>', [
    ['.a', 'A refused booking', 'throw new IllegalArgumentException(…)', ['throw new IllegalArgumentException(…)', 'bookings.add(name + " x" + seats)', 'free -= seats']],
    ['.b', 'The list of bookings', 'bookings.add(name + " x" + seats)', ['throw new IllegalArgumentException(…)', 'bookings.add(name + " x" + seats)', 'free -= seats']],
  ]),
  arrange(['import java.util.ArrayList;', 'ArrayList<String> bookings = new ArrayList<>();', 'bookings.add("Ava x2");', 'bookings.add("Zoey x3");', 'System.out.println(bookings.size() + " " + bookings);'], 'import, the list, two bookings, print', ['2 [Ava x2, Zoey x3]']),
  ...steps,
], 'project');
