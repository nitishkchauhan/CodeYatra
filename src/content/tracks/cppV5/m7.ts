// C++ · Modules 7–12 (Intermediate): vectors, strings, pointers and memory, classes, inheritance and the STL.
// Every program is compiled with g++ in tests.
import type { Lesson } from '../../types';
import { arrange, bugTask, challenge, chat, check, compare, explore, full, lesson, matchUp, mcq, pairs, pickCode, prog, recap, reveal, swipe, tapbug, truth, xray } from './kit';

export const CPP_M7: Lesson[] = [
  /* ---------------- 7 · Arrays and vectors ---------------- */
  lesson('cpp-vector', 'Arrays and vectors', 9, [
    chat(['An array keeps many values of one type in a row, but its size is fixed.', 'A vector is an array that can grow. It is the list you will use in almost every coding round.']),
    compare('Two kinds of list', [
      ['Array', prog(['int sales[4] = {120, 95, 140, 110};', 'cout << sales[0] << " " << sales[3] << endl;']), 'The index starts at 0, so the last of 4 is 3.', ['120 110']],
      ['Vector', prog(['vector<int> sales = {120, 95};', 'sales.push_back(140);', 'cout << sales.size() << " " << sales.back() << endl;'], ['iostream', 'vector']), 'push_back adds to the end. back() is the last item.', ['3 140']],
      ['n zeros', prog(['vector<int> seats(5, 0);', 'seats[2] = 1;', 'for (int s : seats) cout << s << " ";', 'cout << endl;'], ['iostream', 'vector']), 'vector<int> v(size, value) fills the list for you.', ['0 0 1 0 0']],
    ]),
    compare('Work through a vector', [
      ['Total', prog(['vector<int> sales = {120, 95, 140};', 'int total = 0;', 'for (int s : sales) total += s;', 'cout << total << endl;'], ['iostream', 'vector']), 'Range for reads each item.', ['355']],
      ['Change items', prog(['vector<int> fares = {10, 20};', 'for (int &f : fares) f += 5;', 'cout << fares[0] << " " << fares[1] << endl;'], ['iostream', 'vector']), 'With & you change the real items, not copies.', ['15 25']],
      ['A grid', prog(['vector<vector<int>> seats(3, vector<int>(4, 0));', 'seats[2][1] = 7;', 'cout << seats.size() << " rows, " << seats[2][1] << endl;'], ['iostream', 'vector']), 'A vector of vectors: 3 rows of 4.', ['3 rows, 7']],
    ]),
    reveal('Vector tools', [
      ['v.size()', 'How many items it holds.'],
      ['v.empty()', 'true when it holds none.'],
      ['v.pop_back()', 'Removes the last item.'],
      ['v.at(i)', 'Like v[i], but reports an index outside the list.'],
      ['v.clear()', 'Removes everything.'],
    ], { mono: true }),
    tapbug('The program sometimes prints a strange last number', ['vector<int> v = {4, 8, 15};', 'for (int i = 0; i <= v.size(); i++) {', '    cout << v[i] << " ";', '}'], [[2, '<=', '<']], 'v[3] is past the end. C++ doesn’t check this for you with [ ].'),
    check('vector<int> v = {1, 2}; v.push_back(3); v.pop_back(); What is v.size()?', ['2', '3', '1', '0'], 'One added, one removed.', 'push_back adds; pop_back removes.'),
    recap([
      ['📚', 'Arrays have a fixed size; vectors grow'],
      ['➕', 'push_back adds to the end, pop_back removes'],
      ['⚠', 'Valid indexes go from 0 to size() - 1'],
    ]),
  ]),

  challenge('cpp-i-7-ch', 'Module 7 Challenge', { icon: '📚', name: 'List Handler' }, ['Store values in vectors', 'Loop over a vector safely', 'Build a grid'], [
    mcq(1, 'int a[5]; what is the last valid index?', ['4', '5', '0', '6'], 'The 5 items have the indexes 0, 1, 2, 3 and 4.', { mono: true, hint: 'Count from 0, and stop when you have five.' }),
    mcq(2, 'Which adds 9 to the end of vector v?', ['v.push_back(9);', 'v.add(9);', 'v[9];', 'v.append(9);'], 'push_back adds one item at the end, and the vector grows by one.', { mono: true, hint: 'You push the item in at the back.' }),
    mcq(3, 'What does vector<int> v(4, 1); hold?', ['1 1 1 1', '4 1', '4 4 4 4', '0 0 0 0'], 'The first number says how many items, and the second says what each one holds.', { mono: true, hint: 'With round brackets, the first number is the size.' }),
    mcq(4, 'Why write int &x in for (int &x : v)?', ['To change the real items', 'To skip every second item', 'To get the index of each item', 'To sort the items'], 'With &, x is the item itself. Without it, x is a copy, and changes are lost.', { hint: 'Without &, the loop works on copies.' }),
    mcq(5, 'Which header has vector?', ['<vector>', '<array.h>', '<list>', '<cmath>'], 'The header has the same name as the type.', { mono: true, hint: 'It has the same name as the thing you want to use.' }),
    swipe([
      ['A plain array can grow after it is made', false, 'Use a vector.'],
      ['v.back() is the last item', true, 'v.front() is the first.'],
      ['v[i] always reports an index outside the list', false, 'v.at(i) does.'],
      ['A vector can hold vectors', true, 'That is a grid.'],
    ]),
    pairs([['push_back', 'Add at the end'], ['pop_back', 'Remove the last'], ['size', 'Count the items'], ['front', 'First item']], 'Vector tools.'),
    pickCode('Which loop visits every item once?', ['for (int i = 0; i < v.size(); i++)', 'for (int i = 1; i <= v.size(); i++)', 'for (int i = 0; i <= v.size(); i++)', 'for (int i = 0; i < v.size() - 1; i++)'], 'The indexes go from 0 to size() - 1, so i must stay below size().', 'The first index is 0. Is there an item at index size()?'),
    bugTask(['vector<int> v = {5, 9, 2};', 'int best = v[0];', 'for (int x : v) {', '    if (x < best) best = x;', '}', 'cout << best << endl;  // largest', 'v.push(7);'], [[4, 'x < best', 'x > best'], [7, 'push(7)', 'push_back(7)']], 'The largest needs >, and a vector grows with push_back.'),
    xray('<div class="c">$ ./lists</div><div class="a">0 0 1 0 0</div><div class="b">15 25</div>', [
      ['.a', 'Five zeros, one changed', 'vector<int> seats(5, 0);', ['vector<int> seats(5, 0);', 'for (int &f : fares) f += 5;', 'sales.push_back(140);']],
      ['.b', 'Every item went up by 5', 'for (int &f : fares) f += 5;', ['vector<int> seats(5, 0);', 'for (int &f : fares) f += 5;', 'sales.push_back(140);']],
    ]),
    arrange(['#include <iostream>', '#include <vector>', 'using namespace std;', 'int main() {', '    vector<int> v = {4, 8};', '    v.push_back(15);', '    int total = 0;', '    for (int x : v) total += x;', '    cout << total << endl;', '    return 0;', '}'], 'two includes, namespace, main, the list, add 15, start the total, add each item, print, return, close', ['27']),
  ]),

  /* ---------------- 8 · Strings ---------------- */
  lesson('cpp-string', 'Strings', 8, [
    chat(['A C++ string grows by itself, joins with + and compares with ==.', 'You can also treat it as a list of letters, which is how most string questions are solved.']),
    compare('Work with text', [
      ['Join and count', prog(['string first = "Ava", last = "Stone";', 'string full = first + " " + last;', 'cout << full << " " << full.size() << endl;'], ['iostream', 'string']), '+ joins. The space counts as a letter.', ['Ava Stone 9']],
      ['Letter by letter', prog(['string s = "coffee";', 'int count = 0;', "for (char c : s) if (c == 'f') count++;", 'cout << s[0] << " " << count << endl;'], ['iostream', 'string']), 's[0] is the first letter.', ['c 2']],
      ['Part of it', prog(['string s = "Harbour";', 'cout << s.substr(0, 4) << " " << s.substr(4) << endl;'], ['iostream', 'string']), 'substr(start, length). Leave the length out to go to the end.', ['Harb our']],
      ['Find', prog(['string s = "tea and toast";', 'cout << s.find("toast") << endl;', 'if (s.find("milk") == string::npos) cout << "No milk" << endl;'], ['iostream', 'string']), 'find gives the index, or string::npos when it isn’t there.', ['8', 'No milk']],
    ]),
    compare('Common tasks', [
      ['Reverse', prog(['string s = "tea";', 'reverse(s.begin(), s.end());', 'cout << s << endl;'], ['iostream', 'string', 'algorithm']), 'From <algorithm>. It changes s itself.', ['aet']],
      ['Upper case', prog(['string s = "tea";', 'for (char &c : s) c = toupper(c);', 'cout << s << endl;'], ['iostream', 'string', 'cctype']), 'Change each letter through a reference.', ['TEA']],
      ['Text and numbers', prog(['int n = stoi("42") + 1;', 'string s = to_string(n) + "!";', 'cout << s << endl;'], ['iostream', 'string']), 'stoi: text to int. to_string: number to text.', ['43!']],
    ]),
    tapbug('error: invalid conversion from ’const char*’ to ’char’', ['char grade = "A";', 'cout << grade;'], [[1, '"A"', "'A'"]], 'One letter uses single quotes. Double quotes make text.'),
    check('string s = "Dublin"; What is s.substr(1, 3)?', ['ubl', 'Dub', 'ubli', 'bli'], 'Three letters from index 1.', 'The second number is a length.'),
    recap([
      ['🔤', '+ joins, == compares, size() counts'],
      ['✂', 'substr(start, length) and find(text)'],
      ['🔄', 'stoi and to_string change between text and numbers'],
    ]),
  ]),

  challenge('cpp-i-8-ch', 'Module 8 Challenge', { icon: '🔤', name: 'Text Worker' }, ['Join, cut and search text', 'Loop over letters', 'Change text to numbers and back'], [
    mcq(1, 'string s = "tea"; what is s.size()?', ['3', '4', '2', '0'], 'size() counts the letters. The end mark that C keeps is not counted.', { mono: true, hint: 'Count the letters between the quotes.' }),
    mcq(2, 'What is "Mia" + string("!")?', ['"Mia!"', '"Mia !"', 'An error', '4'], '+ joins two strings and adds no space.', { mono: true, hint: '+ puts the second text right after the first.' }),
    mcq(3, 'What does find return when the text isn’t there?', ['string::npos', '0', 'false', 'An empty string'], 'npos means “no position”. 0 would be wrong, because 0 is a real place: the start.', { mono: true, hint: '0 can’t be the sign, because text can be found at position 0.' }),
    mcq(4, 'Which turns "25" into the number 25?', ['stoi("25")', 'to_string("25")', 'int("25")', 'atoi(25)'], 'stoi means “string to int”. to_string goes the other way.', { mono: true, hint: 'Its name is short for “string to int”.' }),
    mcq(5, 'string s = "Sutton"; what is s[1]?', ['u', 'S', 'Su', 't'], 'S is at index 0, so index 1 is the second letter.', { mono: true, hint: 's[0] is the first letter. So which one is s[1]?' }),
    swipe([
      ['substr(2, 3) gives 3 letters from index 2', true, 'Start, then length.'],
      ['"A" and \'A\' are the same type', false, 'Text and one char.'],
      ['You can change one letter with s[0] = \'T\'', true, 'C++ strings can be changed.'],
      ['== can’t compare C++ strings', false, 'It can.'],
    ]),
    pairs([['size()', 'Count the letters'], ['substr()', 'Cut a part'], ['find()', 'Search'], ['to_string()', 'Number to text']], 'String tools.'),
    pickCode('Which checks that s is the same backwards?', ['s == string(s.rbegin(), s.rend())', 's == s.reverse()', 's = reverse(s)', 's.palindrome()'], 'rbegin and rend go through the text from the end, so this builds the reversed text.', 'You need the text read from the end, built as a new string.'),
    bugTask(['string s = "toast";', 'for (int i = 0; i < s.length; i++) {', "    if (s[i] == \"t\") s[i] = 'T';", '}'], [[2, 's.length;', 's.length();'], [3, '"t"', "'t'"]], 'length() is a function, and one letter uses single quotes.'),
    xray('<div class="c">$ ./text</div><div class="a">Harb our</div><div class="b">43!</div>', [
      ['.a', 'One word cut in two', 's.substr(0, 4)', ['s.substr(0, 4)', 'to_string(n) + "!"', 's.find("toast")']],
      ['.b', 'A number joined to text', 'to_string(n) + "!"', ['s.substr(0, 4)', 'to_string(n) + "!"', 's.find("toast")']],
    ]),
    arrange(['#include <iostream>', '#include <string>', 'using namespace std;', 'int main() {', '    string s = "banana";', '    int count = 0;', "    for (char c : s) if (c == 'a') count++;", '    cout << count << endl;', '    return 0;', '}'], 'two includes, namespace, main, the word, a counter, count each a, print, return, close', ['3']),
  ]),

  /* ---------------- 9 · Pointers and memory ---------------- */
  lesson('cpp-pointers', 'Pointers, new and delete', 9, [
    chat(['A pointer stores the address of another variable. References are easier, but linked lists and trees are built with pointers.', 'With new you ask for memory while the program runs. With delete you give it back.']),
    compare('Pointers', [
      ['Look and change', prog(['int seats = 40;', 'int *p = &seats;', '*p = 41;', 'cout << seats << " " << *p << endl;']), '&seats is the address. *p is the value there.', ['41 41']],
      ['nullptr', prog(['int *p = nullptr;', 'if (p == nullptr) cout << "Points to nothing" << endl;']), 'Use nullptr for “no address”. Following it crashes the program.', ['Points to nothing']],
      ['Pointer and array', prog(['int a[3] = {4, 8, 15};', 'int *p = a;', 'cout << *p << " " << *(p + 2) << endl;']), 'p + 2 moves two ints along.', ['4 15']],
    ]),
    compare('Memory on the heap', [
      ['One value', prog(['int *p = new int(7);', 'cout << *p << endl;', 'delete p;']), 'Each new needs one delete.', ['7']],
      ['An array', prog(['int n = 4;', 'int *a = new int[n];', 'for (int i = 0; i < n; i++) a[i] = i * i;', 'cout << a[3] << endl;', 'delete[] a;']), 'new[] goes with delete[].', ['9']],
      ['A linked pair', full(['struct Node {', '    int value;', '    Node *next;', '};'], ['Node second = {8, nullptr};', 'Node first = {4, &second};', 'cout << first.value << " " << first.next->value << endl;']), 'Each node points to the next. -> reads a member through a pointer.', ['4 8']],
    ]),
    matchUp('Pointer or reference?', [
      ['int *p', 'Can be nullptr, can point elsewhere later'],
      ['int &r', 'Always one variable, never empty'],
      ['*p', 'The value at the address'],
      ['&x', 'The address of x'],
    ], 'Use a reference when you can, and a pointer when you must.'),
    tapbug('The program keeps using more and more memory', ['int *a = new int[100];', 'a[0] = 5;', 'delete a;'], [[3, 'delete a', 'delete[] a']], 'Memory from new[] must be given back with delete[]. A missing delete is a memory leak.'),
    check('int x = 5; int *p = &x; *p = 9; What is x?', ['9', '5', 'The address of x', 'An error'], 'p points at x.', '*p is x itself.'),
    recap([
      ['📍', '&x is an address; *p is the value there'],
      ['🆕', 'new asks for memory; delete gives it back'],
      ['🚫', 'Never follow nullptr or memory you deleted'],
    ]),
  ]),

  lesson('cpp-smart', 'Smart pointers', 7, [
    chat(['Forgetting delete is the most common memory mistake in C++.', 'Smart pointers delete for you, when nobody needs the object any more. Modern C++ code uses them instead of new and delete.']),
    compare('Three kinds', [
      ['unique_ptr', prog(['unique_ptr<int> p = make_unique<int>(7);', '*p += 1;', 'cout << *p << endl;'], ['iostream', 'memory']), 'One owner. The memory is freed when p ends.', ['8']],
      ['shared_ptr', prog(['auto a = make_shared<string>("Ava");', 'auto b = a;', 'cout << *b << " " << a.use_count() << endl;'], ['iostream', 'memory', 'string']), 'Several owners. It counts them, and frees at zero.', ['Ava 2']],
      ['move', prog(['auto a = make_unique<int>(5);', 'auto b = move(a);', 'cout << *b << " " << (a == nullptr) << endl;'], ['iostream', 'memory', 'utility']), 'A unique_ptr can’t be copied, but it can hand over its object.', ['5 1']],
    ]),
    matchUp('Which pointer?', [
      ['unique_ptr', 'Exactly one owner'],
      ['shared_ptr', 'Many owners, counted'],
      ['weak_ptr', 'Looks at a shared object without owning it'],
      ['Raw pointer', 'Doesn’t free anything for you'],
    ], 'Start with unique_ptr.'),
    tapbug('error: use of deleted function (copying a unique_ptr)', ['auto a = make_unique<int>(5);', 'auto b = a;'], [[2, 'b = a', 'b = move(a)']], 'There can be only one owner, so move it.'),
    check('When does a shared_ptr free its object?', ['When the last owner is gone', 'When the first owner is gone', 'Only when you call delete', 'When the program starts'], 'The count reaches zero.', 'It counts its owners.'),
    truth([
      ['make_unique needs a delete later', false, 'It frees by itself.'],
      ['Smart pointers are in <memory>', true, 'Include it.'],
      ['Two unique_ptrs can own one object', false, 'That is what shared_ptr is for.'],
    ]),
    recap([
      ['🧠', 'Smart pointers call delete for you'],
      ['1️⃣', 'unique_ptr has one owner; move hands it over'],
      ['👥', 'shared_ptr counts its owners'],
    ]),
  ]),

  challenge('cpp-i-9-ch', 'Module 9 Challenge', { icon: '📍', name: 'Memory Keeper' }, ['Read and change values through pointers', 'Pair new with delete', 'Choose a smart pointer'], [
    mcq(1, 'int *p = &x; what is *p?', ['The value of x', 'The address of x', 'The address of p', 'Always 0'], 'p holds the address of x. *p goes to that address and reads what is there.', { hint: 'p is an address. The * means “go there”.' }),
    mcq(2, 'What goes with new int[10]?', ['delete[]', 'delete', 'free', 'remove'], 'An array made with new[] needs the square brackets when you free it too.', { mono: true, hint: 'new had square brackets. Its partner has them as well.' }),
    mcq(3, 'What is a memory leak?', ['Memory that is never given back', 'Reading past an array', 'A pointer to nothing', 'A slow loop'], 'The program asked for memory with new and never used delete.', { hint: 'Something goes out and never comes back.' }),
    mcq(4, 'Which smart pointer has exactly one owner?', ['unique_ptr', 'shared_ptr', 'weak_ptr', 'auto_list'], 'Only one pointer can own the object. You can move it, but not copy it.', { mono: true, hint: '“One of a kind” is another way to say it.' }),
    mcq(5, 'Node *n; how do you read its member value?', ['n->value', 'n.value', 'n::value', '&n.value'], 'n->value is short for (*n).value.', { mono: true, hint: 'n is a pointer, and for pointers you draw a small arrow.' }),
    swipe([
      ['A reference can be empty', false, 'A pointer can be nullptr.'],
      ['Following nullptr is safe', false, 'It usually crashes.'],
      ['shared_ptr counts its owners', true, 'use_count() shows it.'],
      ['&x gives the address of x', true, 'Address-of.'],
    ]),
    pairs([['new', 'Ask for memory'], ['delete', 'Give it back'], ['nullptr', 'Points to nothing'], ['->', 'Member through a pointer']], 'Memory.'),
    pickCode('Which frees its memory without a delete?', ['auto p = make_unique<int>(5);', 'int *p = new int(5);', 'int *p = new int[5];', 'auto p = new int(5);'], 'The unique_ptr frees the int by itself when p ends. The others need delete.', 'Which line has no new in it?'),
    bugTask(['int x = 5;', 'int *p = x;', '*p = 9;', 'int *q = new int(3);', 'free(q);'], [[2, '= x', '= &x'], [5, 'free(q)', 'delete q']], 'A pointer needs an address, and new goes with delete.'),
    xray('<div class="c">$ ./memory</div><div class="a">41 41</div><div class="b">Ava 2</div>', [
      ['.a', 'Changed through the pointer', '*p = 41;', ['*p = 41;', 'a.use_count()', 'delete p;']],
      ['.b', 'Two owners', 'a.use_count()', ['*p = 41;', 'a.use_count()', 'delete p;']],
    ]),
    arrange(['#include <iostream>', 'using namespace std;', 'int main() {', '    int *a = new int[3];', '    for (int i = 0; i < 3; i++) a[i] = (i + 1) * 10;', '    cout << a[0] + a[2] << endl;', '    delete[] a;', '    return 0;', '}'], 'include, namespace, main, ask for memory, fill it, print first plus last, give it back, return, close', ['40']),
  ]),

  /* ---------------- 10 · Classes ---------------- */
  lesson('cpp-class', 'Classes and objects', 9, [
    chat(['A class is a plan for your own type: the data it holds and what it can do.', 'An object is one thing made from that plan. Classes are asked about in nearly every C++ interview.']),
    explore('A class', full(['class Ticket {', 'private:', '    int seats;', 'public:', '    Ticket(int s) : seats(s) {}', '    void add(int n) { seats += n; }', '    int count() const { return seats; }', '};'], ['Ticket t(2);', 't.add(3);', 'cout << t.count() << endl;']), [
      [4, 'The plan starts here. It ends with }; and the semicolon is needed.'],
      [5, 'private: only this class can touch what follows.'],
      [7, 'public: anyone can use what follows.'],
      [8, 'The constructor runs when an object is made. : seats(s) sets the data.'],
      [10, 'const after the brackets promises not to change the object.'],
      [14, 't is an object, made with 2 seats.'],
    ]),
    compare('Making and ending', [
      ['Constructors', full(['class Seat {', 'public:', '    int row;', '    Seat() : row(1) {}', '    Seat(int r) : row(r) {}', '};'], ['Seat a, b(9);', 'cout << a.row << " " << b.row << endl;']), 'The first one needs no values: it is the default constructor.', ['1 9']],
      ['Destructor', full(['class Door {', 'public:', '    Door() { cout << "Open" << endl; }', '    ~Door() { cout << "Closed" << endl; }', '};'], ['{', '    Door d;', '    cout << "Inside" << endl;', '}', 'cout << "After" << endl;']), '~Door runs by itself when d ends, at the closing brace.', ['Open', 'Inside', 'Closed', 'After']],
      ['static', full(['class Visitor {', 'public:', '    static int count;', '    Visitor() { count++; }', '};', 'int Visitor::count = 0;'], ['Visitor a, b, c;', 'cout << Visitor::count << endl;']), 'One count for the whole class, not one for each object.', ['3']],
    ]),
    tapbug('error: ’int Ticket::seats’ is private within this context', ['Ticket t(2);', 't.seats = 5;'], [[2, 't.seats = 5;', 't.add(3);']], 'Private data changes only through the public functions of the class.'),
    check('What is the one default difference between struct and class in C++?', ['struct members are public, class members are private', 'A struct can’t have functions', 'A class is always faster', 'A struct can’t have a constructor'], 'That is a favourite interview question.', 'Both can have data, functions and constructors.', { mono: false }),
    recap([
      ['📐', 'A class is the plan; an object is one thing made from it'],
      ['🔐', 'private data, public functions: encapsulation'],
      ['🏗', 'The constructor runs at the start, the ~destructor at the end'],
    ]),
  ]),

  lesson('cpp-operators', 'Operators and exceptions', 8, [
    chat(['You can teach + and == to work with your own classes. This is called operator overloading.', 'And when something goes wrong, throw an exception, so the caller can decide what to do.']),
    compare('Operators for your own type', [
      ['+', full(['class Money {', 'public:', '    int cents;', '    Money(int c) : cents(c) {}', '    Money operator+(const Money &o) const { return Money(cents + o.cents); }', '};'], ['Money a(250), b(125);', 'cout << (a + b).cents << endl;']), 'a + b calls a.operator+(b).', ['375']],
      ['<< for cout', full(['struct Point { int x, y; };', 'ostream &operator<<(ostream &out, const Point &p) {', '    return out << "(" << p.x << ", " << p.y << ")";', '}'], ['Point p = {2, 5};', 'cout << p << endl;']), 'Now cout can print a Point.', ['(2, 5)']],
    ]),
    compare('Exceptions', [
      ['throw and catch', full(['int share(int total, int people) {', '    if (people == 0) throw runtime_error("Nobody to share with");', '    return total / people;', '}'], ['try {', '    cout << share(10, 2) << endl;', '    cout << share(10, 0) << endl;', '} catch (const exception &e) {', '    cout << "Error: " << e.what() << endl;', '}'], ['iostream', 'stdexcept']), 'throw jumps straight to the matching catch.', ['5', 'Error: Nobody to share with']],
      ['From the library', prog(['vector<int> v = {4, 8};', 'try {', '    cout << v.at(5) << endl;', '} catch (const out_of_range &e) {', '    cout << "No such index" << endl;', '}'], ['iostream', 'vector', 'stdexcept']), 'at() throws out_of_range. v[5] gives no warning at all.', ['No such index']],
    ]),
    tapbug('terminate called after throwing an instance of ’std::runtime_error’', ['try { share(10, 0); }', 'catch (const out_of_range &e) { cout << e.what(); }'], [[2, 'out_of_range', 'runtime_error']], 'The type in catch must match what was thrown. const exception & matches almost everything, so put it last.'),
    check('What happens after a throw?', ['It jumps to the nearest matching catch', 'It goes on with the next line', 'It starts the function again', 'It closes without any message'], 'The rest of the try block is skipped.', 'throw leaves the normal path.'),
    truth([
      ['If no catch matches, the program stops', true, 'It calls terminate.'],
      ['You can change what + does for two ints', false, 'Only for your own types.'],
      ['e.what() gives the message', true, 'From the exception class.'],
    ]),
    recap([
      ['➕', 'operator+ teaches + to your class'],
      ['🧯', 'throw reports a problem; catch handles it'],
      ['🎯', 'Catch the exact type first, the general one last'],
    ]),
  ]),

  challenge('cpp-i-10-ch', 'Module 10 Challenge', { icon: '🏗', name: 'Class Designer' }, ['Write a class with private data', 'Use constructors and destructors', 'Throw and catch exceptions'], [
    mcq(1, 'When does a constructor run?', ['When an object is made', 'When an object ends', 'When main ends', 'Only when you call it by name'], 'It gives the object its first values.', { hint: 'It constructs something. So at which moment is it needed?' }),
    mcq(2, 'What is the destructor of class Door called?', ['~Door()', '!Door()', 'Door.delete()', 'endDoor()'], 'It is the class name with ~ in front, and it has no parameters.', { mono: true, hint: 'It looks like the constructor, with one sign in front.' }),
    mcq(3, 'Hiding data behind public functions is called…', ['Encapsulation', 'Inheritance', 'Recursion', 'Overloading'], 'The data is private, and other code must use the public functions.', { hint: 'The data is closed in, like medicine in a capsule.' }),
    mcq(4, 'Members of a class are, by default…', ['private', 'public', 'static', 'const'], 'In a class they start closed. In a struct they start open.', { mono: true, hint: 'A class protects its data unless you say otherwise.' }),
    mcq(5, 'A static data member is…', ['Shared by every object of the class', 'Copied into each object', 'Never changed', 'Only in main'], 'There is only one of it, for example to count how many objects exist.', { hint: 'It belongs to the class, and not to one object.' }),
    swipe([
      ['A class can have several constructors', true, 'Overloading.'],
      ['A destructor can take parameters', false, 'It takes none.'],
      ['throw skips the rest of the try block', true, 'It jumps to catch.'],
      ['A class definition ends with just }', false, 'It needs };'],
    ]),
    pairs([['private', 'Only the class itself'], ['public', 'Everyone'], ['this', 'A pointer to the current object'], ['static', 'One for the whole class']], 'Class words.'),
    pickCode('Which constructor sets age to a?', ['Visitor(int a) : age(a) {}', 'void Visitor(int a) { age = a; }', 'int Visitor(a) { return age; }', 'Visitor.new(a) { age = a; }'], 'A constructor has the name of the class and no return type. age(a) sets the member.', 'A constructor has no return type, not even void.'),
    bugTask(['class Box {', '    int size;', '    Box(int s) : size(s) {}', 'public:', '    int get() { return size; }', '}', 'Box b(3);'], [[3, 'Box(int s)', 'public: Box(int s)'], [6, '}', '};']], 'The constructor was private, and a class ends with a semicolon.'),
    xray('<div class="c">$ ./door</div><div class="a">Open</div><div>Inside</div><div class="b">Closed</div>', [
      ['.a', 'Printed when the object was made', 'Door()', ['Door()', '~Door()', 'static int count;']],
      ['.b', 'Printed when the object ended', '~Door()', ['Door()', '~Door()', 'static int count;']],
    ]),
    arrange(['#include <iostream>', 'using namespace std;', 'class Counter {', '    int n = 0;', 'public:', '    void up() { n++; }', '    int get() const { return n; }', '};', 'int main() {', '    Counter c;', '    c.up(); c.up();', '    cout << c.get() << endl;', '    return 0; }'], 'include, namespace, the class, its private data, public, up, get, end of class, main, an object, count twice, print, return and close', ['2']),
  ]),

  /* ---------------- 11 · Inheritance ---------------- */
  lesson('cpp-inherit', 'Inheritance', 8, [
    chat(['Inheritance makes a new class from an old one. The new class gets everything the old one has, and adds its own.', 'Use it when you can say “is a”: a Bus is a Vehicle.']),
    explore('A Bus is a Vehicle', full(['class Vehicle {', 'protected:', '    int seats;', 'public:', '    Vehicle(int s) : seats(s) {}', '    int getSeats() const { return seats; }', '};', '', 'class Bus : public Vehicle {', 'public:', '    Bus() : Vehicle(40) {}', '    void addRow() { seats += 4; }', '};'], ['Bus b;', 'b.addRow();', 'cout << b.getSeats() << endl;']), [
      [5, 'protected: this class and the classes made from it can use it.'],
      [12, 'Bus is built from Vehicle. Bus is the derived class, Vehicle the base class.'],
      [14, 'The Bus constructor calls the Vehicle constructor first.'],
      [15, 'seats is protected, so Bus can change it.'],
      [21, 'getSeats came from Vehicle.'],
    ]),
    compare('Order and forms', [
      ['Order of calls', full(['struct Base {', '    Base() { cout << "Base made" << endl; }', '    ~Base() { cout << "Base gone" << endl; }', '};', 'struct Child : Base {', '    Child() { cout << "Child made" << endl; }', '    ~Child() { cout << "Child gone" << endl; }', '};'], ['Child c;']), 'Made from the base up; ended in the opposite order.', ['Base made', 'Child made', 'Child gone', 'Base gone']],
      ['Two parents', full(['struct Swims { string a() { return "swims"; } };', 'struct Flies { string b() { return "flies"; } };', 'struct Duck : Swims, Flies {};'], ['Duck d;', 'cout << d.a() << " " << d.b() << endl;'], ['iostream', 'string']), 'C++ allows more than one base class. Java doesn’t, for classes.', ['swims flies']],
    ]),
    reveal('Who can use it?', [
      ['public', 'Everyone.'],
      ['protected', 'The class and the classes made from it.'],
      ['private', 'Only the class itself. Derived classes hold it but can’t touch it.'],
    ], { mono: true }),
    tapbug('error: ’int Vehicle::seats’ is private', ['class Vehicle { private: int seats; };', 'class Bus : public Vehicle {', '    void addRow() { seats += 4; }', '};'], [[1, 'private:', 'protected:']], 'protected lets derived classes use it, and still hides it from everyone else.'),
    check('Which pair fits inheritance best?', ['Car and Vehicle', 'Car and Engine', 'Car and Driver', 'Car and Road'], 'A car is a vehicle.', 'Ask “is a”. A car has an engine, so that one is a member.', { mono: false }),
    recap([
      ['👪', 'class Bus : public Vehicle gets everything Vehicle has'],
      ['🏗', 'Base constructors run first; destructors run in the opposite order'],
      ['🛡', 'protected: this class and the classes made from it'],
    ]),
  ]),

  lesson('cpp-virtual', 'Polymorphism and virtual', 9, [
    chat(['Polymorphism means one call, many behaviours. You say draw() and each shape draws itself.', 'In C++ you ask for it with the word virtual.']),
    compare('With and without virtual', [
      ['Without', full(['struct Pet { void speak() { cout << "..." << endl; } };', 'struct Dog : Pet { void speak() { cout << "Woof" << endl; } };'], ['Dog d;', 'Pet *p = &d;', 'p->speak();']), 'p is a Pet pointer, so the Pet version runs.', ['...']],
      ['With', full(['struct Pet { virtual void speak() { cout << "..." << endl; } };', 'struct Dog : Pet { void speak() override { cout << "Woof" << endl; } };'], ['Dog d;', 'Pet *p = &d;', 'p->speak();']), 'virtual looks at the real object while the program runs.', ['Woof']],
    ]),
    compare('Abstract classes', [
      ['Pure virtual', full(['class Shape {', 'public:', '    virtual double area() const = 0;', '    virtual ~Shape() {}', '};', 'class Square : public Shape {', '    double side;', 'public:', '    Square(double s) : side(s) {}', '    double area() const override { return side * side; }', '};'], ['Square s(3);', 'const Shape &shape = s;', 'cout << shape.area() << endl;']), '= 0 means “no body here”. A class with one is abstract: you can’t make a Shape.', ['9']],
      ['A mixed list', full(['struct Shape {', '    virtual double area() const = 0;', '    virtual ~Shape() {}', '};', 'struct Square : Shape {', '    double s; Square(double s) : s(s) {}', '    double area() const override { return s * s; }', '};', 'struct Box : Shape {', '    double w, h; Box(double w, double h) : w(w), h(h) {}', '    double area() const override { return w * h; }', '};'], ['vector<unique_ptr<Shape>> shapes;', 'shapes.push_back(make_unique<Square>(3));', 'shapes.push_back(make_unique<Box>(2, 5));', 'double total = 0;', 'for (auto &x : shapes) total += x->area();', 'cout << total << endl;'], ['iostream', 'vector', 'memory']), 'One loop works for every shape, even ones you add later.', ['19']],
    ]),
    matchUp('Overload or override?', [
      ['Overloading', 'Same name, different parameters'],
      ['Overriding', 'A derived class replaces a virtual function'],
      ['Pure virtual', 'Ends with = 0, no body'],
      ['Abstract class', 'Has a pure virtual function'],
    ], 'These four are asked again and again.'),
    tapbug('The Dog part is never cleaned up after delete p', ['struct Pet { ~Pet() {} };', 'struct Dog : Pet { ~Dog() { cout << "Dog gone"; } };', 'Pet *p = new Dog();', 'delete p;'], [[1, '~Pet()', 'virtual ~Pet()']], 'Deleting through a base pointer needs a virtual destructor in the base class.'),
    check('What does override do?', ['Checks that a base function is replaced', 'Makes the function run much faster', 'Stops other classes from replacing it', 'Calls the base function before this one'], 'A spelling mistake becomes an error.', 'It is a safety check. final stops others from replacing it.', { mono: false }),
    recap([
      ['🎭', 'virtual picks the function of the real object'],
      ['📄', '= 0 makes a class abstract'],
      ['🧹', 'A base class needs a virtual destructor'],
    ]),
  ]),

  challenge('cpp-i-11-ch', 'Module 11 Challenge', { icon: '🎭', name: 'Shape Shifter' }, ['Build a class from another', 'Use virtual and override', 'Write an abstract class'], [
    mcq(1, 'class Bus : public Vehicle means…', ['Bus is made from Vehicle', 'Vehicle is made from Bus', 'Bus has a Vehicle inside a list', 'They are the same class'], 'Bus is the derived class, and it gets what Vehicle has.', { hint: 'Read the colon as “is a kind of”.' }),
    mcq(2, 'Which word makes the real object’s function run?', ['virtual', 'static', 'const', 'public'], 'The choice is made while the program runs, from the real type of the object.', { mono: true, hint: 'Without this word, the type of the pointer decides.' }),
    mcq(3, 'What makes a class abstract?', ['A pure virtual function', 'A function marked static', 'A class with no data', 'The word abstract'], 'virtual void f() = 0; has no body, so the class can’t make objects.', { hint: 'Something in the class has = 0 at its end.' }),
    mcq(4, 'Which runs first when a derived object is made?', ['The base constructor', 'The derived constructor', 'The destructor', 'main again'], 'The object is built from the base up, and it is taken apart the other way round.', { hint: 'A house is built from the ground up.' }),
    mcq(5, 'protected members can be used by…', ['The class and classes made from it', 'All code in the program', 'Only the class itself', 'Only the main function'], 'It is between private (only the class) and public (all code).', { hint: 'Children may use them, and strangers may not.' }),
    swipe([
      ['You can make an object of an abstract class', false, 'Only of a class that fills in the gaps.'],
      ['Overloading needs inheritance', false, 'Overriding does.'],
      ['C++ allows two base classes', true, 'Multiple inheritance.'],
      ['override catches spelling mistakes', true, 'The compiler checks it.'],
    ]),
    pairs([['virtual', 'Use the real object’s version'], ['override', 'Check that it replaces one'], ['= 0', 'No body: pure virtual'], ['final', 'Can’t be replaced further']], 'Polymorphism.'),
    pickCode('Which declares a pure virtual function?', ['virtual double area() const = 0;', 'virtual double area() const {}', 'double area() = 0;', 'abstract double area();'], '= 0 says that there is no body here, and virtual is needed for it.', 'It needs two things: virtual at the start, and = 0 at the end.'),
    bugTask(['struct Pet { void speak() { cout << "..."; } };', 'struct Dog : Pet { void speek() override { cout << "Woof"; } };', 'Pet *p = new Dog();', 'p->speak();'], [[1, 'void speak()', 'virtual void speak()'], [2, 'speek', 'speak']], 'The base function must be virtual, and the name must match.'),
    xray('<div class="c">$ ./pets</div><div class="a">Woof</div><div class="b">19</div>', [
      ['.a', 'A Dog behind a Pet pointer', 'virtual void speak()', ['virtual void speak()', 'total += x->area();', 'Bus() : Vehicle(40) {}']],
      ['.b', 'Different shapes, one loop', 'total += x->area();', ['virtual void speak()', 'total += x->area();', 'Bus() : Vehicle(40) {}']],
    ]),
    arrange(['#include <iostream>', 'using namespace std;', 'struct Pet { virtual void speak() { cout << "..." << endl; } };', 'struct Cat : Pet { void speak() override { cout << "Meow" << endl; } };', 'int main() {', '    Cat c;', '    Pet &p = c;', '    p.speak();', '    return 0;', '}'], 'include, namespace, the base class, the derived class, main, a Cat, a Pet reference to it, speak, return, close', ['Meow']),
  ]),

  /* ---------------- 12 · STL ---------------- */
  lesson('cpp-stl', 'Maps, sets, stacks and queues', 9, [
    chat(['The STL is C++’s library of ready-made containers and algorithms.', 'Knowing which container to pick is often half of a coding round question.']),
    compare('Look things up', [
      ['map', prog(['map<string, int> stock;', 'stock["tea"] = 12;', 'stock["coffee"] = 30;', 'stock["tea"]++;', 'for (auto &[item, n] : stock) cout << item << " " << n << endl;'], ['iostream', 'map', 'string']), 'Key to value, kept in key order.', ['coffee 30', 'tea 13']],
      ['Count letters', prog(['map<char, int> seen;', 'for (char c : string("banana")) seen[c]++;', "cout << seen['a'] << \" \" << seen['n'] << endl;"], ['iostream', 'map', 'string']), 'A new key starts at 0, so ++ just works.', ['3 2']],
      ['set', prog(['set<int> s = {8, 4, 8, 15, 4};', 'cout << s.size() << ":";', 'for (int x : s) cout << " " << x;', 'cout << endl;'], ['iostream', 'set']), 'No repeats, always in order.', ['3: 4 8 15']],
    ]),
    compare('Who goes next?', [
      ['stack', prog(['stack<int> s;', 's.push(1); s.push(2); s.push(3);', 's.pop();', 'cout << s.top() << endl;'], ['iostream', 'stack']), 'Last in, first out.', ['2']],
      ['queue', prog(['queue<string> q;', 'q.push("Ava"); q.push("Mia"); q.push("Sam");', 'q.pop();', 'cout << q.front() << endl;'], ['iostream', 'queue', 'string']), 'First in, first out.', ['Mia']],
      ['priority_queue', prog(['priority_queue<int> pq;', 'pq.push(5); pq.push(9); pq.push(2);', 'cout << pq.top() << endl;'], ['iostream', 'queue']), 'The largest is always on top (a max heap).', ['9']],
    ]),
    matchUp('How fast?', [
      ['unordered_map', 'Lookup O(1) on average, no order'],
      ['map and set', 'Lookup O(log n), in key order'],
      ['vector', 'v[i] is O(1), searching is O(n)'],
      ['priority_queue', 'top O(1), push and pop O(log n)'],
    ], 'Say these times out loud in an interview.'),
    tapbug('Checking for a key adds it to the map', ['map<string, int> stock = {{"tea", 12}};', 'if (stock["milk"] == 0) cout << "None";'], [[2, 'stock["milk"] == 0', 'stock.count("milk") == 0']], 'stock["milk"] creates the key with the value 0. count() only looks.'),
    check('Which container keeps only unique values, in order?', ['set', 'vector', 'stack', 'unordered_map'], 'Repeats are ignored.', 'A set has no repeats.'),
    recap([
      ['🗺', 'map: key to value, in key order; unordered_map is faster, with no order'],
      ['🧺', 'set drops repeats'],
      ['🥞', 'stack: last in, first out; queue: first in, first out'],
    ]),
  ]),

  lesson('cpp-algo', 'Sort and search with the STL', 8, [
    chat(['You don’t have to write a sort in a coding round. The <algorithm> library has one.', 'Most of its functions take a start and an end: v.begin() and v.end().']),
    compare('sort', [
      ['Small to large', prog(['vector<int> v = {15, 4, 8};', 'sort(v.begin(), v.end());', 'for (int x : v) cout << x << " ";', 'cout << endl;'], ['iostream', 'vector', 'algorithm']), 'O(n log n).', ['4 8 15']],
      ['Large to small', prog(['vector<int> v = {15, 4, 8};', 'sort(v.begin(), v.end(), greater<int>());', 'for (int x : v) cout << x << " ";', 'cout << endl;'], ['iostream', 'vector', 'algorithm', 'functional']), 'greater<int>() turns the order around.', ['15 8 4']],
      ['Your own rule', prog(['vector<string> v = {"coffee", "tea", "milk"};', 'sort(v.begin(), v.end(), [](const string &a, const string &b) {', '    return a.size() < b.size();', '});', 'cout << v[0] << " " << v[2] << endl;'], ['iostream', 'vector', 'string', 'algorithm']), 'The [](…){…} part is a lambda: a small function with no name. It says when a goes before b.', ['tea coffee']],
    ]),
    compare('More ready-made tools', [
      ['Largest and total', prog(['vector<int> v = {4, 15, 8};', 'cout << *max_element(v.begin(), v.end()) << " ";', 'cout << accumulate(v.begin(), v.end(), 0) << endl;'], ['iostream', 'vector', 'algorithm', 'numeric']), 'max_element gives a position, so * reads the value. accumulate is in <numeric>.', ['15 27']],
      ['Binary search', prog(['vector<int> v = {4, 8, 15, 16};', 'cout << binary_search(v.begin(), v.end(), 15) << " ";', 'cout << lower_bound(v.begin(), v.end(), 9) - v.begin() << endl;'], ['iostream', 'vector', 'algorithm']), 'The list must be sorted. lower_bound finds the first item that is not less than 9: index 2.', ['1 2']],
      ['Count', prog(['vector<int> v = {4, 8, 4, 4};', 'cout << count(v.begin(), v.end(), 4) << endl;'], ['iostream', 'vector', 'algorithm']), 'How many times 4 appears.', ['3']],
    ]),
    tapbug('binary_search says 8 is not there', ['vector<int> v = {15, 8, 4};', 'sort(v.begin(), v.begin());', 'cout << binary_search(v.begin(), v.end(), 8);'], [[2, 'v.begin(), v.begin()', 'v.begin(), v.end()']], 'sort got an empty range, so the list stayed unsorted.'),
    check('What does v.end() point to?', ['One place past the last item', 'The last item', 'The first item', 'The size of v'], 'So never read *v.end().', 'The end is not an item.', { mono: false }),
    truth([
      ['sort works in O(n²) time', false, 'O(n log n).'],
      ['binary_search needs a sorted list', true, 'Otherwise the answer can be wrong.'],
      ['A lambda can be used as a sort rule', true, 'It returns true when a goes before b.'],
    ]),
    recap([
      ['↕', 'sort(v.begin(), v.end()) is O(n log n)'],
      ['🧮', 'max_element, accumulate and count save you loops'],
      ['🔎', 'Sort first, then binary_search or lower_bound'],
    ]),
  ]),

  challenge('cpp-i-12-ch', 'Module 12 Challenge', { icon: '🧰', name: 'STL Expert' }, ['Pick the right container', 'Count with a map', 'Sort with your own rule'], [
    mcq(1, 'Which container is last in, first out?', ['stack', 'queue', 'map', 'set'], 'Like a pile of plates: you take the one you put on last.', { mono: true, hint: 'Think of a pile of plates.' }),
    mcq(2, 'Average time to look up a key in an unordered_map?', ['O(1)', 'O(n)', 'O(log n)', 'O(n log n)'], 'A hash of the key tells where to look, so the size hardly matters.', { hint: 'It uses hashing. Does it have to walk through the other keys?' }),
    mcq(3, 'What is on top of priority_queue<int> by default?', ['The largest value', 'The smallest value', 'The first value added', 'The last value added'], 'It is a max heap. For the smallest first, use greater<int>.', { hint: 'The one with the highest priority comes first.' }),
    mcq(4, 'set<int> s = {3, 3, 1}; what is s.size()?', ['2', '3', '1', '0'], 'A set keeps each value once, so it holds 1 and 3.', { mono: true, hint: 'A set does not keep the same value twice.' }),
    mcq(5, 'Time taken by std::sort on n items?', ['O(n log n)', 'O(n)', 'O(n²)', 'O(log n)'], 'That is the usual time of a good sort, such as merge sort.', { hint: 'It is the same as for merge sort.' }),
    swipe([
      ['map keeps its keys in order', true, 'unordered_map doesn’t.'],
      ['queue removes the newest item first', false, 'The oldest.'],
      ['m[key] adds the key if it is missing', true, 'With the value 0 for int.'],
      ['v.end() is the last item', false, 'One place past it.'],
    ]),
    pairs([['map', 'Key to value'], ['set', 'No repeats'], ['queue', 'First in, first out'], ['vector', 'A list that grows']], 'Containers.'),
    pickCode('Which sorts v from large to small?', ['sort(v.begin(), v.end(), greater<int>());', 'sort(v.end(), v.begin());', 'v.sort(descending);', 'sort(v, "desc");'], 'greater<int>() turns the order around. The range itself stays the same.', 'The range stays begin to end. What changes is the rule.'),
    bugTask(['map<string, int> m;', 'm["tea"] = 3;', 'if (m.count("tea") == 0) cout << "Tea is there";', 'stack<int> s;', 's.push_back(4);'], [[3, '== 0', '== 1'], [5, 'push_back(4)', 'push(4)']], 'count gives 1 when the key exists, and a stack uses push.'),
    xray('<div class="c">$ ./stl</div><div class="a">3: 4 8 15</div><div class="b">tea coffee</div>', [
      ['.a', 'No repeats, in order', 'set<int> s', ['set<int> s', 'a.size() < b.size()', 'stack<int> s']],
      ['.b', 'Shortest first, longest last', 'a.size() < b.size()', ['set<int> s', 'a.size() < b.size()', 'stack<int> s']],
    ]),
    arrange(['#include <iostream>', '#include <map>', '#include <string>', 'using namespace std;', 'int main() {', '    map<char, int> seen;', '    for (char c : string("coffee")) seen[c]++;', "    cout << seen['e'] << endl;", '    return 0;', '}'], 'iostream, map, string, namespace, main, an empty map, count each letter, print how many e, return, close', ['2']),
  ]),
];
