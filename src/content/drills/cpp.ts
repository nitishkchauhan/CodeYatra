// Extra practice for each C++ module, and the two C++ practice sets. C++ programs compile and run with g++ in tests.
import { bug, predict, quiz } from '../dsl';
import { full, prog } from '../tracks/cppV5/kit';
import type { Step } from '../types';

const ask = (lines: string[], answer: string, explain: string): Step => predict({ kicker: 'PRACTICE · C++', title: 'What does this print?', lang: 'cpp', lines, answer, explain });

export const CPP_DRILLS: Record<string, Step[]> = {
  'cpp-hello': [
    ask(prog(['cout << "A" << "B" << endl;', 'cout << "C\\n";']), 'AB\nC', 'Only endl or \\n starts a new line.'),
    ask(prog(['cout << 2 + 3 << " " << "2 + 3" << endl;']), '5 2 + 3', 'Quotes make it text, so it isn’t added up.'),
    quiz({ prompt: 'What does #include <iostream> bring in?', options: ['cin and cout', 'main', 'string tools only', 'sort'], right: 'Right.', wrong: 'iostream is input and output: cin and cout.' }),
    quiz({ prompt: 'Which reads a full name with a space in it?', options: ['getline(cin, name);', 'cin >> name;', 'cout << name;', 'cin.get(name);'], right: 'Right.', wrong: 'cin >> stops at the first space.', mono: true }),
  ],
  'cpp-vars': [
    ask(prog(['double b = 7 / 2;', 'cout << b << endl;']), '3', '7 / 2 is integer division (3) before it is stored in the double.'),
    ask(prog(["char c = 'a';", 'c++;', 'cout << c << " " << int(c) << endl;']), 'b 98', 'A char is a small number: a is 97, b is 98.'),
    quiz({ prompt: 'Which type should hold the sum of a million large numbers?', options: ['long long', 'int', 'char', 'bool'], right: 'Right.', wrong: 'An int stops near 2.1 billion.', mono: true }),
    quiz({ prompt: 'What is the type of x in auto x = 7 / 2.0;?', options: ['double', 'int', 'auto', 'long'], right: 'Right.', wrong: 'One side is a double, so the answer is too.', mono: true }),
  ],
  'cpp-ops': [
    ask(prog(['int x = 4;', 'cout << x++ << " ";', 'cout << ++x << endl;']), '4 6', 'x++ prints 4 and makes it 5. ++x makes it 6, then prints.'),
    ask(prog(['cout << (5 & 3) << " " << (5 | 3) << " " << (5 ^ 3) << endl;']), '1 7 6', '101 and 011: both, either, and exactly one.'),
    ask(prog(['int n = 47;', 'cout << n / 10 + n % 10 << endl;']), '11', '4 + 7.'),
    quiz({ prompt: 'Which doubles n?', options: ['n << 1', 'n >> 1', 'n & 1', 'n ^ 1'], right: 'Right. Moving the bits left doubles the number.', wrong: '<< 1 moves every bit one place left.', mono: true }),
  ],
  'cpp-if': [
    ask(prog(['int marks = 75;', 'if (marks > 75) cout << "A" << endl;', 'else if (marks >= 60) cout << "B" << endl;', 'else cout << "C" << endl;']), 'B', '75 is not more than 75, so the second test decides.'),
    ask(prog(['int d = 1;', 'switch (d) {', '    case 1: cout << "Mon ";', '    case 2: cout << "Tue" << endl; break;', '    default: cout << "Other" << endl;', '}']), 'Mon Tue', 'Case 1 has no break, so it falls into case 2.'),
    ask(prog(['string a = "tea", b = "Tea";', 'cout << (a == b ? "same" : "different") << endl;'], ['iostream', 'string']), 'different', 'Small and capital letters are not equal.'),
    quiz({ prompt: 'Which values can a switch test?', options: ['int, char and enum', 'double', 'string', 'Any type'], right: 'Right.', wrong: 'Only whole-number types.' }),
  ],
  'cpp-loops': [
    ask(prog(['for (int i = 10; i > 0; i -= 3) cout << i << " ";', 'cout << endl;']), '10 7 4 1', 'It counts down by 3 while i is above 0.'),
    ask(prog(['int n = 0;', 'while (n * n < 30) n++;', 'cout << n << endl;']), '6', '5 × 5 is 25, still below 30. 6 × 6 is 36, so it stops at 6.'),
    ask(prog(['int count = 0;', 'for (int i = 0; i < 3; i++)', '    for (int j = 0; j <= i; j++) count++;', 'cout << count << endl;']), '6', '1 + 2 + 3 inner rounds.'),
    quiz({ prompt: 'What does break leave when loops are nested?', options: ['Only the loop it is in', 'Every loop', 'The function', 'The program'], right: 'Right.', wrong: 'It leaves the nearest loop.' }),
  ],
  'cpp-func': [
    ask(full(['void change(int a, int &b) {', '    a = 10;', '    b = 20;', '}'], ['int x = 1, y = 2;', 'change(x, y);', 'cout << x << " " << y << endl;']), '1 20', 'a is a copy of x. b is y itself.'),
    ask(full(['int f(int n) { return n == 0 ? 0 : n + f(n - 1); }'], ['cout << f(4) << endl;']), '10', '4 + 3 + 2 + 1 + 0.'),
    ask(full(['int add(int a, int b = 5) { return a + b; }'], ['cout << add(1) << " " << add(1, 1) << endl;']), '6 2', 'The default 5 is used only when b is missing.'),
    quiz({ prompt: 'Why pass a big vector as const vector<int> &v?', options: ['It isn’t copied and can’t be changed', 'So it can be changed', 'It gets sorted', 'Vectors can’t be copied'], right: 'Right.', wrong: '& avoids the copy, const keeps it read-only.' }),
  ],
  'cpp-vector': [
    ask(prog(['vector<int> v = {4, 8, 15};', 'v.pop_back();', 'v.push_back(1);', 'cout << v.back() << " " << v.size() << endl;'], ['iostream', 'vector']), '1 3', '15 goes, 1 comes, so there are still 3.'),
    ask(prog(['vector<int> v = {1, 2, 3};', 'for (int x : v) x *= 10;', 'cout << v[0] << endl;'], ['iostream', 'vector']), '1', 'x is a copy. int &x would change the list.'),
    ask(prog(['int a[5] = {1, 2};', 'cout << a[1] << " " << a[4] << endl;']), '2 0', 'The rest of the array is filled with 0.'),
    quiz({ prompt: 'Which makes a vector of 10 zeros?', options: ['vector<int> v(10, 0);', 'vector<int> v{10, 0};', 'vector<10> v;', 'int v = vector(10);'], right: 'Right.', wrong: 'Round brackets: size, then value. { } would list two items.', mono: true }),
  ],
  'cpp-string': [
    ask(prog(['string s = "Sutton";', 'cout << s.substr(2, 2) << s.size() << endl;'], ['iostream', 'string']), 'tt6', 'Two letters from index 2, then the length.'),
    ask(prog(['string s = "a1b22";', 'int sum = 0;', "for (char c : s) if (isdigit(c)) sum += c - '0';", 'cout << sum << endl;'], ['iostream', 'string', 'cctype']), '5', "c - '0' turns a digit into its number: 1 + 2 + 2."),
    ask(prog(['string s = "1" + to_string(2 + 3);', 'cout << s << endl;'], ['iostream', 'string']), '15', '2 + 3 is added as numbers, then joined as text.'),
    quiz({ prompt: 'How do you check that text t is inside s?', options: ['s.find(t) != string::npos', 's.find(t) == 0', 's.has(t)', 't in s'], right: 'Right.', wrong: 'find gives npos when it isn’t there.', mono: true }),
  ],
  'cpp-pointers': [
    ask(prog(['int x = 3, y = 4;', 'int *p = &x;', 'p = &y;', '*p = 9;', 'cout << x << " " << y << endl;']), '3 9', 'p moved to y before the value was changed.'),
    ask(prog(['int a[3] = {10, 20, 30};', 'int *p = a + 1;', 'cout << *p << " " << p[1] << endl;']), '20 30', 'p points at the second item, so p[1] is the third.'),
    ask(prog(['auto a = make_shared<int>(5);', '{', '    auto b = a;', '    cout << a.use_count() << " ";', '}', 'cout << a.use_count() << endl;'], ['iostream', 'memory']), '2 1', 'b ends at the closing brace, so one owner is left.'),
    quiz({ prompt: 'int *a = new int[50]; What gives it back?', options: ['delete[] a;', 'delete a;', 'free(a);', 'a = nullptr;'], right: 'Right.', wrong: 'new[] goes with delete[].', mono: true }),
  ],
  'cpp-class': [
    ask(full(['class Light {', '    bool on = false;', 'public:', '    void press() { on = !on; }', '    string state() const { return on ? "on" : "off"; }', '};'], ['Light l;', 'l.press(); l.press(); l.press();', 'cout << l.state() << endl;'], ['iostream', 'string']), 'on', 'Three presses: on, off, on.'),
    ask(full(['struct A {', '    A() { cout << "1 "; }', '    ~A() { cout << "3" << endl; }', '};'], ['A a;', 'cout << "2 ";']), '1 2 3', 'Made, used, then ended when main ends.'),
    ask(full(['struct T {', '    static int n;', '    T() { n += 2; }', '};', 'int T::n = 1;'], ['T a, b;', 'cout << T::n << endl;']), '5', '1 + 2 + 2: both objects share n.'),
    quiz({ prompt: 'Inside a class function, what is this?', options: ['A pointer to the current object', 'A copy of the object', 'The class name', 'The first member'], right: 'Right.', wrong: 'this points to the object the function was called on.' }),
  ],
  'cpp-inherit': [
    ask(full(['struct A { A() { cout << "A"; } };', 'struct B : A { B() { cout << "B"; } };'], ['B b;', 'cout << endl;']), 'AB', 'The base part is made first.'),
    ask(full(['struct P { virtual string name() { return "P"; } };', 'struct Q : P { string name() override { return "Q"; } };'], ['Q q;', 'P &r = q;', 'P copy = q;', 'cout << r.name() << copy.name() << endl;'], ['iostream', 'string']), 'QP', 'r is the real Q. copy holds only the P part: this is called slicing.'),
    quiz({ prompt: 'A class has virtual void draw() = 0;. What can’t you do?', options: ['Make an object of it', 'Make a pointer to it', 'Derive from it', 'Give it other functions'], right: 'Right. It is abstract.', wrong: 'Pointers and derived classes are fine; objects are not.' }),
    quiz({ prompt: 'Why should a base class have a virtual destructor?', options: ['So delete through a base pointer cleans up the derived part', 'To make it faster', 'So it can’t be deleted', 'C++ needs it in every class'], right: 'Right.', wrong: 'Without it only the base destructor is sure to run.' }),
  ],
  'cpp-stl': [
    ask(prog(['map<string, int> m;', 'm["b"] = 1; m["a"] = 2; m["b"]++;', 'for (auto &p : m) cout << p.first << p.second << " ";', 'cout << endl;'], ['iostream', 'map', 'string']), 'a2 b2', 'Keys are kept in order.'),
    ask(prog(['stack<int> s;', 'queue<int> q;', 'for (int i = 1; i <= 3; i++) { s.push(i); q.push(i); }', 'cout << s.top() << " " << q.front() << endl;'], ['iostream', 'stack', 'queue']), '3 1', 'A stack shows the newest, a queue the oldest.'),
    ask(prog(['vector<int> v = {5, 1, 4};', 'sort(v.begin(), v.end());', 'cout << v[0] << v[1] << v[2] << endl;'], ['iostream', 'vector', 'algorithm']), '145', 'Smallest first.'),
    quiz({ prompt: 'You need the smallest number again and again while new ones arrive. Which container?', options: ['priority_queue with greater<int>', 'stack', 'unordered_map', 'vector, searched each time'], right: 'Right. That is a min heap.', wrong: 'A heap gives the smallest at once, and each change takes O(log n).' }),
  ],
};

/** Practice set: trace five programs. */
export const CPP_OUTPUT: Step[] = [
  ask(full(['void twice(int &n) { n *= 2; }'], ['int x = 3;', 'twice(x);', 'twice(x);', 'cout << x << endl;']), '12', 'The reference changes x both times: 6, then 12.'),
  ask(prog(['string s = "level";', 'string r(s.rbegin(), s.rend());', 'cout << (s == r) << endl;'], ['iostream', 'string']), '1', 'The word is the same backwards, and true prints as 1.'),
  ask(prog(['vector<int> v;', 'for (int i = 1; i <= 4; i++) v.push_back(i * i);', 'cout << v[1] + v[3] << endl;'], ['iostream', 'vector']), '20', 'The list is 1 4 9 16, and 4 + 16 is 20.'),
  ask(full(['struct Pet { virtual void speak() { cout << "..."; } };', 'struct Cat : Pet { void speak() override { cout << "Meow"; } };'], ['Cat c;', 'Pet *p = &c;', 'p->speak();', 'cout << endl;']), 'Meow', 'speak is virtual, so the real object decides.'),
  ask(prog(['set<char> seen;', 'for (char c : string("banana")) seen.insert(c);', 'cout << seen.size() << endl;'], ['iostream', 'set', 'string']), '3', 'b, a and n: a set keeps each once.'),
];

/** Practice set: find the bug (`at` counts lines from 0), then two classics. */
const find = (instructions: string, lines: string[], at: number, fix: string, explain: string): Step => bug({ kicker: 'PRACTICE · C++', title: 'Find the bug', instructions, lang: 'cpp', lines, bug: at, fix, explain });
export const CPP_BUGS: Step[] = [
  find('The total misses the last item. Tap the buggy line.', prog(['vector<int> v = {4, 8, 15};', 'int total = 0;', 'for (int i = 0; i < v.size() - 1; i++) {', '    total += v[i];', '}', 'cout << total << endl;'], ['iostream', 'vector']), 7, '    for (int i = 0; i < v.size(); i++) {', 'i should go up to the last index, so the test is i < v.size().'),
  find('The swap does nothing. Tap the buggy line.', full(['void swapTwo(int a, int b) {', '    int t = a;', '    a = b;', '    b = t;', '}'], ['int x = 1, y = 2;', 'swapTwo(x, y);', 'cout << x << y << endl;']), 3, 'void swapTwo(int &a, int &b) {', 'Without & the function swaps its own copies.'),
  find('The average of 7 and 2 should be 4.5. Tap the buggy line.', prog(['int a = 7, b = 2;', 'double avg = (a + b) / 2;', 'cout << avg << endl;']), 5, '    double avg = (a + b) / 2.0;', '9 / 2 is integer division. Divide by 2.0.'),
  quiz({ prompt: 'A program crashes on *p. What should you check first?', options: ['Whether p is nullptr or was deleted', 'The spelling of cout', 'The compiler version', 'The size of int'], right: 'Right.', wrong: 'Following an empty or deleted pointer is the usual cause.' }),
  quiz({ prompt: 'error: expected ’;’ after class definition. What is missing?', options: ['The ; after the closing } of the class', 'A return statement', 'public:', '#include <class>'], right: 'Right.', wrong: 'A class ends with };' }),
];
