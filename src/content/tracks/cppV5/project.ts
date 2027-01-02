// C++ · Final project: a ticket desk. The challenge tasks, then the whole program, then its report to put together.
import type { Lesson } from '../../types';
import { arrange, bugTask, challenge, compare, mcq, pairs, pickCode, swipe, xray } from './kit';

const TOP = [
  '#include <iostream>',
  '#include <map>',
  '#include <stdexcept>',
  '#include <string>',
  '#include <vector>',
  '#include <algorithm>',
  'using namespace std;',
  '',
  'struct Booking {',
  '    string name;',
  '    int seats;',
  '};',
  '',
  'class Desk {',
  '    vector<Booking> list;',
  '    int left;',
  'public:',
  '    Desk(int seats) : left(seats) {}',
  '    void book(const string &name, int seats) {',
  '        if (seats > left) throw runtime_error("Only " + to_string(left) + " left");',
  '        list.push_back({name, seats});',
  '        left -= seats;',
  '    }',
  '    int free() const { return left; }',
  '    map<string, int> totals() const {',
  '        map<string, int> t;',
  '        for (const Booking &b : list) t[b.name] += b.seats;',
  '        return t;',
  '    }',
  '    string biggest() const {',
  '        auto it = max_element(list.begin(), list.end(), [](const Booking &a, const Booking &b) {',
  '            return a.seats < b.seats;',
  '        });',
  '        return it->name;',
  '    }',
  '};',
  '',
];
const main = (body: string[]) => [...TOP, 'int main() {', ...body.map((l) => `    ${l}`), '    return 0;', '}'];
const BOOK = ['Desk desk(10);', 'desk.book("Ava", 2);', 'desk.book("Sam", 4);', 'desk.book("Ava", 1);'];

export const CPP_PROJECT: Lesson = challenge('cpp-project', 'Final: a ticket desk', { icon: '🏆', name: 'C++ Builder' }, ['Design a class that protects its data', 'Use vector, map and sort together', 'Report problems with exceptions'], [
  mcq(1, 'A ticket desk knows its bookings and the seats left. How should the program store them?', ['As private data of a class', 'As global variables', 'In one long string', 'As local variables in main'], 'Only the desk’s own functions can change them, so the numbers always agree.', { hint: 'No other code should be able to change the number of seats by mistake.' }),
  mcq(2, 'The number of bookings isn’t known in advance. What holds them?', ['vector<Booking>', 'Booking list[3]', 'map<Booking>', 'stack<int>'], 'A vector grows as people book.', { mono: true, hint: 'It must be able to grow, and it holds whole bookings in order.' }),
  mcq(3, 'Someone asks for more seats than are left. What should book() do?', ['Throw an exception', 'Book them anyway', 'Print nothing and return', 'End the program'], 'The caller learns what went wrong and decides what to show.', { hint: 'The caller must find out that it failed, and the desk must go on working.' }),
  mcq(4, 'You want the seats of each person added up. Which container?', ['map<string, int>', 'vector<string>', 'set<int>', 'queue<string>'], 'The name is the key, and the total is the value.', { mono: true, hint: 'You look up a name and get a number.' }),
  mcq(5, 'Why does book take const string &name?', ['No copy is made, and it can’t be changed', 'The function can then change the name', 'The name can then be left out of a call', 'C++ allows strings only as references'], '& avoids the copy, and const promises not to change the text.', { hint: 'Look at the two parts one by one: const, and then &.' }),
  swipe([
    ['totals() const promises not to change the desk', true, 'const after the brackets.'],
    ['t["Ava"] += 2 fails if Ava isn’t in the map yet', false, 'A new key starts at 0.'],
    ['left can be changed from main', false, 'It is private.'],
    ['push_back({name, seats}) makes a Booking and adds it', true, 'The values fill the members in order.'],
  ]),
  pairs([['Desk', 'The class'], ['Booking', 'One record'], ['book()', 'Adds a record, or throws'], ['totals()', 'Seats for each name']], 'The program’s parts.'),
  pickCode('Which adds up the seats for each name?', ['for (const Booking &b : list) t[b.name] += b.seats;', 'for (Booking b : t) list += b.seats;', 't = sum(list.name);', 'for (int i : list) t[i]++;'], 'Go over the bookings. The name is the key, and the seats are added to its total.', 'Go through the bookings, and use the name to find the right total.'),
  bugTask(['class Desk {', '    int left;', 'public:', '    Desk(int seats) : left(seats) {}', '    void book(int seats) {', '        if (seats < left) throw runtime_error("Not enough");', '        left += seats;', '    }', '};'], [[6, 'seats < left', 'seats > left'], [7, 'left += seats', 'left -= seats']], 'Refuse when more seats are asked for than are left, and take booked seats away.'),
  xray('<div class="c">$ ./desk</div><div class="a">Ava 3</div><div class="e">Only 3 left</div><div class="b">Biggest: Sam</div>', [
    ['.a', 'Two bookings added up', 't[b.name] += b.seats;', ['t[b.name] += b.seats;', 'throw runtime_error(…)', 'max_element(…)']],
    ['.e', 'A booking that was refused', 'throw runtime_error(…)', ['t[b.name] += b.seats;', 'throw runtime_error(…)', 'max_element(…)']],
    ['.b', 'The largest booking', 'max_element(…)', ['t[b.name] += b.seats;', 'throw runtime_error(…)', 'max_element(…)']],
  ]),
  arrange(['#include <iostream>', '#include <map>', '#include <string>', 'using namespace std;', 'int main() {', '    map<string, int> t;', '    t["Ava"] += 2;', '    t["Ava"] += t["Ava"] / 2;', '    cout << "Ava " << t["Ava"] << endl;', '    return 0;', '}'], 'iostream, map, string, namespace, main, an empty map, 2 seats for Ava, then half as many again, print, return, close', ['Ava 3']),
  {
    ...compare('The finished program, three ways to use it', [
      ['Totals', main([...BOOK, 'for (const auto &[name, seats] : desk.totals()) cout << name << " " << seats << endl;', 'cout << desk.free() << " seats left" << endl;']), 'Ava booked twice, so the two bookings are added up.', ['Ava 3', 'Sam 4', '3 seats left']],
      ['Too many', main([...BOOK, 'try {', '    desk.book("Mia", 5);', '} catch (const exception &e) {', '    cout << e.what() << endl;', '}', 'cout << desk.free() << " seats left" << endl;']), 'The exception stops the booking, so the seats stay as they were.', ['Only 3 left', '3 seats left']],
      ['Biggest', main([...BOOK, 'cout << "Biggest: " << desk.biggest() << endl;']), 'max_element with a lambda that compares seats.', ['Biggest: Sam']],
    ]),
    kicker: 'FINAL PROJECT · THE PROGRAM',
  },
  {
    ...arrange(['#include <iostream>', '#include <iomanip>', '#include <string>', 'using namespace std;', 'int main() {', '    string name = "Ava";', '    double fare = 12.5;', '    cout << left << setw(8) << name;', '    cout << right << setw(6) << fixed << setprecision(2) << fare << endl;', '    return 0;', '}'], 'Print a neat report line: iostream, iomanip, string, namespace, main, the name, the fare, the name padded to 8, the fare padded to 6 with two decimals, return, close', ['Ava      12.50']),
    kicker: 'FINAL PROJECT · THE REPORT',
  },
], 'project');
