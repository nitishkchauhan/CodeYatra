// Placement question bank for timed mock tests. The first option is always the
// right one (the app shuffles them). Questions with `verify` have code whose real
// output must equal the first option: the test suite runs them to prove it.
import { QUANT, REASONING } from './aptitudeBank';
import type { CodeLang } from './types';

export type MockTopic = 'python' | 'c' | 'cpp' | 'java' | 'dsa' | 'sql' | 'oop' | 'dbms' | 'os' | 'networks' | 'quant' | 'reasoning';

export type MockQuestion = {
  id: string;
  topic: MockTopic;
  prompt: string;
  lang?: CodeLang;
  code?: string[];
  options: [string, string, string, string];
  explain: string;
  /** The code's printed output equals options[0]. C and C++ snippets without main() are wrapped in one. */
  verify?: boolean;
};

export const TOPIC_LABEL: Record<MockTopic, string> = {
  python: 'Python',
  c: 'C',
  cpp: 'C++',
  java: 'Java',
  dsa: 'DSA',
  sql: 'SQL',
  oop: 'OOP',
  dbms: 'DBMS',
  os: 'Operating systems',
  networks: 'Networks',
  quant: 'Aptitude',
  reasoning: 'Reasoning',
};

/** Which track to practise when a topic is weak. */
export const TOPIC_TRACK: Record<MockTopic, string> = {
  python: 'python',
  c: 'c',
  cpp: 'cpp',
  java: 'java',
  dsa: 'dsa',
  sql: 'sql',
  oop: 'java',
  dbms: 'sql',
  os: 'placement',
  networks: 'placement',
  quant: 'placement',
  reasoning: 'placement',
};

/** Weak topics that open a practice set instead of a track. */
export const TOPIC_PRACTICE: Partial<Record<MockTopic, string>> = { quant: 'apt-percent', reasoning: 'apt-series' };

const Q = (q: MockQuestion) => q;
const out = (id: string, topic: MockTopic, lang: CodeLang, code: string[], options: MockQuestion['options'], explain: string) =>
  Q({ id, topic, prompt: 'What is the output?', lang, code, options, explain, verify: true });

export const MOCK_BANK: MockQuestion[] = [
  /* ---------------- Python ---------------- */
  out('py1', 'python', 'python', ['print(3 * "ab")'], ['ababab', 'ab3', '6', 'Error'], 'Multiplying a string repeats it.'),
  out('py2', 'python', 'python', ['x = [1, 2, 3]', 'y = x', 'y.append(4)', 'print(len(x))'], ['4', '3', '7', 'Error'], 'y = x shares the same list, so x grows too.'),
  out('py3', 'python', 'python', ['print(7 // 2, 7 % 2)'], ['3 1', '3.5 1', '3 0', '4 1'], '// is floor division, % is the remainder.'),
  out('py4', 'python', 'python', ['print(2 ** 3 ** 2)'], ['512', '64', '36', '12'], '** is right-associative: 3 ** 2 = 9 first, then 2 ** 9.'),
  out('py5', 'python', 'python', ['s = "placement"', 'print(s[2:5])'], ['ace', 'acem', 'lac', 'cem'], 'Slicing takes indexes 2, 3 and 4.'),
  out('py6', 'python', 'python', ['print(bool("False"))'], ['True', 'False', 'Error', 'None'], 'Any non-empty string is truthy, even "False".'),
  out('py7', 'python', 'python', ['d = {"a": 1}', 'd["b"] = 2', 'd["a"] = 5', 'print(len(d))'], ['2', '3', '1', '5'], 'Assigning to an existing key updates it; only "b" is new.'),
  out('py8', 'python', 'python', ['print([i * i for i in range(4)])'], ['[0, 1, 4, 9]', '[1, 4, 9, 16]', '[0, 1, 2, 3]', '[0, 2, 4, 6]'], 'range(4) is 0 to 3, each squared.'),
  out('py9', 'python', 'python', ['def f(x, y=2):', '    return x * y', 'print(f(3), f(3, 3))'], ['6 9', '6 6', '9 9', 'Error'], 'The default y = 2 is used only when y is not passed.'),
  out('py10', 'python', 'python', ['print(len(set([1, 1, 2, 3, 3])))'], ['3', '5', '2', '4'], 'A set keeps only unique values: 1, 2, 3.'),
  out('py11', 'python', 'python', ['print("Hello"[::-1])'], ['olleH', 'Hello', 'H', 'Error'], 'A step of -1 reverses the string.'),
  out('py12', 'python', 'python', ['print(10 / 4)'], ['2.5', '2', '2.0', '3'], '/ always gives a float in Python 3.'),
  out('py13', 'python', 'python', ['x = 5', 'x += 3', 'x *= 2', 'print(x)'], ['16', '13', '11', '10'], '5 + 3 = 8, then 8 × 2 = 16.'),
  out('py14', 'python', 'python', ['print("a,b,,c".split(","))'], ["['a', 'b', '', 'c']", "['a', 'b', 'c']", "['a,b,,c']", "['a', 'b', ',', 'c']"], 'Two commas in a row give an empty string between them.'),
  out('py15', 'python', 'python', ['print(max("apple"))'], ['p', 'e', 'a', 'apple'], 'max compares characters; "p" has the highest code.'),
  out('py16', 'python', 'python', ['i = 0', 'while i < 3:', '    i += 1', 'print(i)'], ['3', '2', '4', '0'], 'The loop stops once i reaches 3.'),
  out('py17', 'python', 'python', ['print(type(1 / 1).__name__)'], ['float', 'int', 'number', 'double'], 'Division with / returns a float, even for whole results.'),
  out('py18', 'python', 'python', ['print(list(range(10, 0, -3)))'], ['[10, 7, 4, 1]', '[10, 7, 4]', '[9, 6, 3]', '[10, 7, 4, 1, -2]'], 'Count down by 3 while staying above 0.'),
  out('py19', 'python', 'python', ['t = (1, 2, 3)', 'a, *b = t', 'print(b)'], ['[2, 3]', '(2, 3)', '2', 'Error'], 'Starred unpacking always collects into a list.'),
  out('py20', 'python', 'python', ['print(sorted([3, 1, 2], reverse=True))'], ['[3, 2, 1]', '[1, 2, 3]', '[3, 1, 2]', 'None'], 'reverse=True sorts from high to low.'),

  /* ---------------- C ---------------- */
  out('c1', 'c', 'c', ['int x = 10;', 'printf("%d", x / 3);'], ['3', '3.33', '3.0', '4'], 'Integer division drops the decimal part.'),
  out('c2', 'c', 'c', ['int a = 7, b = 2;', 'printf("%.1f", (float) a / b);'], ['3.5', '3.0', '3', '4.0'], 'Casting a to float makes the division a float division.'),
  out('c3', 'c', 'c', ['char s[] = "hello";', 'printf("%d", (int) sizeof(s));'], ['6', '5', '4', '8'], 'sizeof counts the hidden \\0 terminator too.'),
  out('c4', 'c', 'c', ['int i;', 'for (i = 0; i < 5; i++);', 'printf("%d", i);'], ['5', '01234', '4', '0'], 'The ; after the for makes an empty loop; printf runs once after it.'),
  out('c5', 'c', 'c', ['int x = 5;', 'if (x = 0) printf("A");', 'else printf("B");'], ['B', 'A', 'AB', 'Error'], 'x = 0 assigns 0, which is false.'),
  out('c6', 'c', 'c', ['int a[] = {10, 20, 30};', 'int *p = a;', 'printf("%d", *(p + 1));'], ['20', '10', '11', '30'], 'p + 1 points at the second element.'),
  out('c7', 'c', 'c', ['printf("%d", 5 > 3 && 2 > 4);'], ['0', '1', 'true', 'false'], 'The second comparison is false, so && gives 0.'),
  out('c8', 'c', 'c', ['int x = 3;', 'printf("%d", x << 2);'], ['12', '6', '9', '32'], 'Shifting left by 2 multiplies by 4.'),
  out('c9', 'c', 'c', ['int n = 0;', 'for (int i = 1; i <= 10; i += 3) n++;', 'printf("%d", n);'], ['4', '3', '10', '5'], 'i takes 1, 4, 7 and 10.'),
  out('c10', 'c', 'c', ['printf("%d", 17 % 5 * 2);'], ['4', '1', '7', '2'], '% and * have equal precedence, left to right: 2 × 2.'),
  out('c11', 'c', 'c', ['int x = 5;', 'int y = x-- - 2;', 'printf("%d %d", x, y);'], ['4 3', '5 3', '4 2', '5 2'], 'x-- uses 5 first, then decreases x to 4.'),
  out('c12', 'c', 'c', ["char c = 'A' + 2;", 'printf("%c", c);'], ['C', 'B', '67', 'A2'], "'A' is 65, so 67 is 'C'."),
  out('c13', 'c', 'c', ['int a = 10;', '{', '    int a = 20;', '}', 'printf("%d", a);'], ['10', '20', '30', 'Error'], 'The inner a only exists inside its block.'),
  out('c14', 'c', 'c', ['int k = 2;', 'switch (k) {', '    case 1: printf("1");', '    case 2: printf("2");', '    case 3: printf("3"); break;', '    default: printf("D");', '}'], ['23', '2', '23D', '123'], 'Without break, case 2 falls through into case 3.'),
  out('c15', 'c', 'c', ['printf("%d", (int) strlen("code\\0yatra"));'], ['4', '10', '9', '5'], 'strlen stops at the first \\0.'),
  out('c16', 'c', 'c', ['int x = 7;', 'printf("%d", x & 3);'], ['3', '7', '1', '4'], '0111 & 0011 = 0011.'),
  out('c17', 'c', 'c', ['int a = 1;', 'while (a < 100) a *= 3;', 'printf("%d", a);'], ['243', '81', '100', '99'], '1, 3, 9, 27, 81, then 243 ends the loop.'),
  out('c18', 'c', 'c', ['#include <stdio.h>', 'void count() {', '    static int c = 0;', '    c++;', '    printf("%d ", c);', '}', 'int main() {', '    count(); count(); count();', '    return 0;', '}'], ['1 2 3', '1 1 1', '0 1 2', '3 3 3'], 'A static local keeps its value between calls.'),
  out('c19', 'c', 'c', ['int x = 10, y = 20;', 'x = x + y;', 'y = x - y;', 'x = x - y;', 'printf("%d %d", x, y);'], ['20 10', '10 20', '30 10', '20 20'], 'The classic swap without a temporary variable.'),
  out('c20', 'c', 'c', ['int m[2][2] = {{1, 2}, {3, 4}};', 'printf("%d", m[1][0]);'], ['3', '2', '4', '1'], 'Row 1, column 0.'),

  /* ---------------- C++ ---------------- */
  out('cpp1', 'cpp', 'cpp', ['cout << 7 / 2 << " " << 7 % 2 << endl;'], ['3 1', '3.5 1', '3 0', '4 1'], 'Both are ints, so the decimals are dropped. % is the remainder.'),
  out('cpp2', 'cpp', 'cpp', ['int x = 5;', 'int y = x++;', 'cout << x << " " << y << endl;'], ['6 5', '6 6', '5 5', '5 6'], 'x++ gives the old value and then adds 1.'),
  out('cpp3', 'cpp', 'cpp', ['int a = 10;', 'int &b = a;', 'b = 20;', 'cout << a << endl;'], ['20', '10', '0', 'Error'], 'b is another name for a.'),
  out('cpp4', 'cpp', 'cpp', ['string s = "code";', 'cout << s + s.substr(1, 2) << endl;'], ['codeod', 'codecod', 'codeode', 'codeco'], 'substr(1, 2) takes 2 letters from index 1.'),
  out('cpp5', 'cpp', 'cpp', ['vector<int> v = {1, 2, 3};', 'v.push_back(4);', 'v.pop_back();', 'v.pop_back();', 'cout << v.size() << endl;'], ['2', '3', '4', '1'], 'One is added and two are removed.'),
  out('cpp6', 'cpp', 'cpp', ['set<int> s = {5, 1, 5, 3, 1};', 'cout << s.size() << " " << *s.begin() << endl;'], ['3 1', '5 5', '3 5', '5 1'], 'A set drops repeats and keeps its values in order.'),
  out('cpp7', 'cpp', 'cpp', ['map<string, int> m;', 'm["a"] = 1;', 'if (m["b"] == 0) cout << m.size() << endl;'], ['2', '1', '0', 'Error'], 'Reading m["b"] adds the key with the value 0.'),
  out('cpp8', 'cpp', 'cpp', ['struct A { virtual void f() { cout << "A"; } };', 'struct B : A { void f() override { cout << "B"; } };', 'int main() {', '    B b;', '    A *p = &b;', '    p->f();', '}'], ['B', 'A', 'AB', 'Error'], 'f is virtual, so the real object decides.'),
  out('cpp9', 'cpp', 'cpp', ['struct A { void f() { cout << "A"; } };', 'struct B : A { void f() { cout << "B"; } };', 'int main() {', '    B b;', '    A *p = &b;', '    p->f();', '}'], ['A', 'B', 'AB', 'Error'], 'f is not virtual, so the type of the pointer decides.'),
  out('cpp10', 'cpp', 'cpp', ['struct A { A() { cout << "1"; } ~A() { cout << "4"; } };', 'struct B : A { B() { cout << "2"; } ~B() { cout << "3"; } };', 'int main() {', '    B b;', '}'], ['1234', '2143', '1243', '2134'], 'The base is made first and ends last.'),
  out('cpp11', 'cpp', 'cpp', ['void f(int a, int &b) { a++; b++; }', 'int main() {', '    int x = 1, y = 1;', '    f(x, y);', '    cout << x << y << endl;', '}'], ['12', '22', '11', '21'], 'a is a copy of x. b is y itself.'),
  out('cpp12', 'cpp', 'cpp', ['int f(int a, int b = 2) { return a * b; }', 'int main() {', '    cout << f(3) + f(3, 3) << endl;', '}'], ['15', '12', '18', 'Error'], 'f(3) uses the default 2 and gives 6. f(3, 3) gives 9.'),
  out('cpp13', 'cpp', 'cpp', ['int a[] = {10, 20, 30};', 'int *p = a;', 'p++;', 'cout << *p + 1 << endl;'], ['21', '30', '20', '11'], 'p moves to 20, and then 1 is added to the value.'),
  out('cpp14', 'cpp', 'cpp', ['priority_queue<int> q;', 'q.push(3); q.push(9); q.push(5);', 'q.pop();', 'cout << q.top() << endl;'], ['5', '9', '3', 'Error'], 'The largest, 9, is removed first.'),
  out('cpp15', 'cpp', 'cpp', ['vector<int> v = {4, 1, 3};', 'sort(v.begin(), v.end(), greater<int>());', 'cout << v[0] << v[2] << endl;'], ['41', '14', '43', '31'], 'greater<int>() sorts from large to small: 4 3 1.'),
  out('cpp16', 'cpp', 'cpp', ['int n = 0;', 'for (int i = 0; i < 5; i++) {', '    if (i == 3) break;', '    n += i;', '}', 'cout << n << endl;'], ['3', '6', '10', '4'], 'It adds 0, 1 and 2, and then leaves the loop.'),
  out('cpp17', 'cpp', 'cpp', ["char c = 'A';", 'c += 2;', 'cout << c << endl;'], ['C', '67', 'A2', 'Error'], 'A char is a small number, and it is printed as a letter.'),
  out('cpp18', 'cpp', 'cpp', ['auto a = make_shared<int>(7);', 'auto b = a;', 'cout << a.use_count() << endl;'], ['2', '1', '7', '0'], 'Two smart pointers own the same number.'),
  Q({ id: 'cpp19', topic: 'cpp', prompt: 'Which pointer frees its object by itself and has only one owner?', options: ['unique_ptr', 'shared_ptr', 'A raw pointer', 'nullptr'], explain: 'A unique_ptr can be moved, but not copied.' }),
  Q({ id: 'cpp20', topic: 'cpp', prompt: 'By default, members of a class are…', options: ['private', 'public', 'protected', 'static'], explain: 'In a struct they are public.' }),
  Q({ id: 'cpp21', topic: 'cpp', prompt: 'What makes a C++ class abstract?', options: ['A pure virtual function', 'A private constructor', 'The word abstract', 'A static member'], explain: 'virtual void f() = 0; has no body, so you can’t make objects of the class.' }),
  Q({ id: 'cpp22', topic: 'cpp', prompt: 'What must you use to give back int *a = new int[20];?', options: ['delete[] a;', 'delete a;', 'free(a);', 'Nothing'], explain: 'new[] goes with delete[].' }),
  Q({ id: 'cpp23', topic: 'cpp', prompt: 'What is the average time to find a key in an unordered_map?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], explain: 'It uses hashing. A map keeps its keys in order and needs O(log n).' }),
  Q({ id: 'cpp24', topic: 'cpp', prompt: 'Why should a base class have a virtual destructor?', options: ['So that deleting through a base pointer also cleans up the derived part', 'So that the class can’t be deleted', 'To make objects smaller', 'C++ needs one in every class'], explain: 'Without it, the destructor of the derived class may never run.' }),

  /* ---------------- Java (traced by hand: no Java compiler in CI) ---------------- */
  Q({ id: 'jv1', topic: 'java', prompt: 'What is the output?', lang: 'java', code: ['System.out.println(10 / 3 * 3);'], options: ['9', '10', '9.99', '10.0'], explain: '10 / 3 is 3 (int division), then 3 × 3 = 9.' }),
  Q({ id: 'jv2', topic: 'java', prompt: 'What is the output?', lang: 'java', code: ['String s = "Java";', "System.out.println(s.length() + s.charAt(0));"], options: ['78', '4J', 'J4', 'Error'], explain: "int + char is numeric addition: 4 + 'J' (74) = 78." }),
  Q({ id: 'jv3', topic: 'java', prompt: 'What is the output?', lang: 'java', code: ['int[] a = new int[3];', 'System.out.println(a[1]);'], options: ['0', 'null', 'Garbage value', 'Error'], explain: 'int arrays are filled with 0 by default.' }),
  Q({ id: 'jv4', topic: 'java', prompt: 'What is the output?', lang: 'java', code: ['System.out.println("A" + 1 + 2);'], options: ['A12', 'A3', '3A', 'Error'], explain: 'Once a String starts the expression, + joins text left to right.' }),
  Q({ id: 'jv5', topic: 'java', prompt: 'What is the output?', lang: 'java', code: ['System.out.println(1 + 2 + "A");'], options: ['3A', '12A', 'A3', 'Error'], explain: '1 + 2 is added as numbers first, then joined with "A".' }),
  Q({ id: 'jv6', topic: 'java', prompt: 'What is the output?', lang: 'java', code: ['String a = "hi";', 'String b = new String("hi");', 'System.out.println(a.equals(b));'], options: ['true', 'false', 'Error', 'hi'], explain: 'equals compares the text, which is the same.' }),
  Q({ id: 'jv7', topic: 'java', prompt: 'Which of these is not a primitive type in Java?', options: ['String', 'int', 'boolean', 'char'], explain: 'String is a class; the other three are primitives.' }),
  Q({ id: 'jv8', topic: 'java', prompt: 'What is the output?', lang: 'java', code: ['int x = 5;', 'System.out.println(x++ * 2 + x);'], options: ['16', '15', '17', '12'], explain: 'x++ gives 5 (then x is 6): 5 × 2 + 6 = 16.' }),
  Q({ id: 'jv9', topic: 'java', prompt: 'What is the output?', lang: 'java', code: ['StringBuilder sb = new StringBuilder("abc");', 'sb.reverse();', 'System.out.println(sb);'], options: ['cba', 'abc', 'Error', 'cab'], explain: 'StringBuilder is mutable, so reverse() changes it in place.' }),
  Q({ id: 'jv10', topic: 'java', prompt: 'Which keyword stops a class from being extended?', options: ['final', 'static', 'private', 'abstract'], explain: 'A final class cannot have subclasses.' }),
  Q({ id: 'jv11', topic: 'java', prompt: 'Method overloading is an example of…', options: ['Compile-time polymorphism', 'Run-time polymorphism', 'Encapsulation', 'Inheritance'], explain: 'The compiler picks the overload from the argument types.' }),
  Q({ id: 'jv12', topic: 'java', prompt: 'Which collection never stores duplicates?', options: ['HashSet', 'ArrayList', 'LinkedList', 'Array'], explain: 'Sets keep unique elements only.' }),
  Q({ id: 'jv13', topic: 'java', prompt: 'What is the output?', lang: 'java', code: ["char c = 'a';", 'c += 1;', 'System.out.println(c);'], options: ['b', '98', 'a1', 'Error'], explain: 'Compound assignment keeps the char type, so it prints b.' }),
  Q({ id: 'jv14', topic: 'java', prompt: 'What is the output?', lang: 'java', code: ['System.out.println(Math.max(3, 7) % 4);'], options: ['3', '1', '7', '0'], explain: 'max is 7, and 7 % 4 = 3.' }),
  Q({ id: 'jv15', topic: 'java', prompt: 'Which exception is thrown for a[5] when a has length 5?', options: ['ArrayIndexOutOfBoundsException', 'NullPointerException', 'ArithmeticException', 'No exception'], explain: 'Valid indexes are 0 to 4.' }),

  /* ---------------- DSA ---------------- */
  Q({ id: 'dsa1', topic: 'dsa', prompt: 'Worst-case time of quicksort?', options: ['O(n²)', 'O(n log n)', 'O(n)', 'O(log n)'], explain: 'Bad pivots (e.g. sorted input) split unevenly every time.' }),
  Q({ id: 'dsa2', topic: 'dsa', prompt: 'Breadth-first search uses which data structure?', options: ['Queue', 'Stack', 'Heap', 'Hash table'], explain: 'BFS visits nodes level by level, first in, first out.' }),
  Q({ id: 'dsa3', topic: 'dsa', prompt: 'Depth-first search can be written with…', options: ['A stack (or recursion)', 'A queue', 'A heap', 'Only arrays'], explain: 'DFS goes deep first: last in, first out.' }),
  Q({ id: 'dsa4', topic: 'dsa', prompt: 'Fastest way to search a sorted array?', options: ['Binary search, O(log n)', 'Linear search, O(n)', 'Bubble sort first', 'Hash every element'], explain: 'Halving the range each step gives O(log n).' }),
  Q({ id: 'dsa5', topic: 'dsa', prompt: 'An in-order traversal of a binary search tree gives…', options: ['The values in sorted order', 'The root first', 'Reverse order', 'Random order'], explain: 'Left subtree, node, right subtree visits values smallest to largest.' }),
  Q({ id: 'dsa6', topic: 'dsa', prompt: 'Average lookup time in a hash table?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], explain: 'Hashing jumps straight to the bucket.' }),
  Q({ id: 'dsa7', topic: 'dsa', prompt: 'Extra space used by merge sort on an array?', options: ['O(n)', 'O(1)', 'O(log n)', 'O(n²)'], explain: 'Merging needs a temporary array.' }),
  Q({ id: 'dsa8', topic: 'dsa', prompt: "Dijkstra's algorithm can give wrong answers when the graph has…", options: ['Negative edge weights', 'Cycles', 'More than 100 nodes', 'Undirected edges'], explain: 'It assumes a settled distance never gets smaller.' }),
  Q({ id: 'dsa9', topic: 'dsa', prompt: 'The top of a min-heap holds…', options: ['The smallest element', 'The largest element', 'The newest element', 'The median'], explain: 'Every parent is smaller than its children.' }),
  Q({ id: 'dsa10', topic: 'dsa', prompt: 'How do you detect a cycle in a linked list with O(1) space?', options: ["Floyd's slow and fast pointers", 'Store every node in a set', 'Sort the list', 'Reverse the list twice'], explain: 'If the fast pointer ever meets the slow one, there is a cycle.' }),
  Q({ id: 'dsa11', topic: 'dsa', prompt: 'A tree with n nodes has how many edges?', options: ['n − 1', 'n', 'n + 1', '2n'], explain: 'Every node except the root has exactly one parent edge.' }),
  Q({ id: 'dsa12', topic: 'dsa', prompt: 'Dynamic programming works when a problem has…', options: ['Overlapping subproblems and optimal substructure', 'Only one solution', 'No recursion', 'Sorted input'], explain: 'Reuse answers to repeated subproblems.' }),
  Q({ id: 'dsa13', topic: 'dsa', prompt: 'Which sorting algorithm is stable?', options: ['Merge sort', 'Quicksort', 'Heap sort', 'Selection sort'], explain: 'Merge sort keeps equal elements in their original order.' }),
  out('dsa14', 'dsa', 'python', ['from collections import deque', 'q = deque([1, 2, 3])', 'q.rotate(1)', 'print(list(q))'], ['[3, 1, 2]', '[2, 3, 1]', '[1, 2, 3]', '[3, 2, 1]'], 'rotate(1) moves the last element to the front.'),
  out('dsa15', 'dsa', 'python', ['def fib(n):', '    return n if n < 2 else fib(n - 1) + fib(n - 2)', 'print(fib(10))'], ['55', '89', '34', '10'], '0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55.'),
  out('dsa16', 'dsa', 'python', ['import heapq', 'h = [5, 1, 8, 3]', 'heapq.heapify(h)', 'print(heapq.heappop(h), heapq.heappop(h))'], ['1 3', '5 1', '1 5', '8 5'], 'heappop always removes the smallest.'),
  Q({ id: 'dsa17', topic: 'dsa', prompt: 'Cost of inserting at the start of an array of n items?', options: ['O(n)', 'O(1)', 'O(log n)', 'O(n²)'], explain: 'Every existing element shifts one place.' }),
  out('dsa18', 'dsa', 'python', ['print(sum(1 for i in range(1, 101) if i % 3 == 0))'], ['33', '34', '30', '100'], 'Multiples of 3 up to 100: 3, 6, …, 99.'),
  Q({ id: 'dsa19', topic: 'dsa', prompt: 'Best data structure for an "undo" feature?', options: ['Stack', 'Queue', 'Graph', 'Set'], explain: 'The last action is undone first.' }),
  Q({ id: 'dsa20', topic: 'dsa', prompt: 'Time to build a heap from n elements (heapify)?', options: ['O(n)', 'O(n log n)', 'O(log n)', 'O(n²)'], explain: 'Bottom-up heapify is linear.' }),

  /* More DSA. Questions without code suit every language; the Python ones are only given to Python learners in the placement test. */
  Q({ id: 'dsa21', topic: 'dsa', prompt: 'Binary search on 1,000 sorted items needs at most about how many steps?', options: ['10', '100', '500', '1,000'], explain: 'Each step halves the range, and 2¹⁰ is 1,024.' }),
  Q({ id: 'dsa22', topic: 'dsa', prompt: 'What is the value of the postfix expression 5 3 + 2 * ?', options: ['16', '11', '13', '10'], explain: '5 + 3 = 8, then 8 × 2 = 16.' }),
  Q({ id: 'dsa23', topic: 'dsa', prompt: 'What is A + B * C in postfix?', options: ['A B C * +', 'A B + C *', '+ A * B C', 'A B * C +'], explain: '* is done first, so B C * comes before the +.' }),
  Q({ id: 'dsa24', topic: 'dsa', prompt: 'Push 1, 2, 3 on a stack. Pop twice. Push 4. What is left, bottom to top?', options: ['1, 4', '3, 4', '1, 2, 4', '4, 1'], explain: 'The two pops remove 3 and 2, then 4 goes on top of 1.' }),
  Q({ id: 'dsa25', topic: 'dsa', prompt: 'Add 5, 6, 7 to a queue. Remove one. Add 8. What is at the front?', options: ['6', '5', '7', '8'], explain: 'A queue removes the oldest item, 5, so 6 is next.' }),
  Q({ id: 'dsa26', topic: 'dsa', prompt: 'You push 1, 2, 3 in that order and may pop at any time. Which pop order is impossible?', options: ['3, 1, 2', '1, 2, 3', '3, 2, 1', '2, 1, 3'], explain: 'If 3 comes out first, 2 is above 1, so 2 must come out before 1.' }),
  Q({ id: 'dsa27', topic: 'dsa', prompt: 'A binary tree with 4 levels has at most how many nodes?', options: ['15', '16', '8', '31'], explain: '1 + 2 + 4 + 8 = 15.' }),
  Q({ id: 'dsa28', topic: 'dsa', prompt: 'In which order does a pre-order traversal visit?', options: ['Root, left, right', 'Left, root, right', 'Left, right, root', 'Right, root, left'], explain: '“Pre” means the root comes before its subtrees.' }),
  Q({ id: 'dsa29', topic: 'dsa', prompt: 'Worst-case search time in a binary search tree that is not balanced?', options: ['O(n)', 'O(log n)', 'O(1)', 'O(n log n)'], explain: 'Adding sorted values makes one long chain, like a linked list.' }),
  Q({ id: 'dsa30', topic: 'dsa', prompt: 'Insert 5, 3, 8, 1 into an empty binary search tree. What is the parent of 1?', options: ['3', '5', '8', 'It is the root'], explain: '1 is less than 5, so go left to 3. It is less than 3, so it becomes the left child of 3.' }),
  Q({ id: 'dsa31', topic: 'dsa', prompt: 'Which traversal visits both children before their parent?', options: ['Post-order', 'Pre-order', 'In-order', 'Level order'], explain: 'Post-order goes left, right, root. It is used to delete a tree safely.' }),
  Q({ id: 'dsa32', topic: 'dsa', prompt: 'Time and extra space to reverse a singly linked list with a loop?', options: ['O(n) time, O(1) space', 'O(n) time, O(n) space', 'O(n²) time, O(1) space', 'O(1) time, O(1) space'], explain: 'Visit each node once and turn its link around with a few pointers.' }),
  Q({ id: 'dsa33', topic: 'dsa', prompt: 'Time to reach the middle node of a singly linked list with n nodes?', options: ['O(n)', 'O(1)', 'O(log n)', 'O(n²)'], explain: 'There are no indexes, so you follow the links from the start.' }),
  Q({ id: 'dsa34', topic: 'dsa', prompt: 'What does a doubly linked list allow that a singly linked list does not?', options: ['Moving backwards from a node', 'Using less memory', 'Reaching any index in O(1)', 'Storing more than one type'], explain: 'Each node also links to the one before it. That costs extra memory.' }),
  Q({ id: 'dsa35', topic: 'dsa', prompt: 'Two keys get the same slot in a hash table. This is called a…', options: ['Collision', 'Overflow', 'Deadlock', 'Rotation'], explain: 'Every hash table needs a way to handle collisions.' }),
  Q({ id: 'dsa36', topic: 'dsa', prompt: 'How does chaining handle collisions in a hash table?', options: ['Each slot keeps a list of items', 'The new item replaces the old one', 'It moves to the next free slot', 'The table is sorted again'], explain: 'Moving to the next free slot is another method, called linear probing.' }),
  Q({ id: 'dsa37', topic: 'dsa', prompt: 'All n keys land in one slot of a chained hash table. What is the lookup time?', options: ['O(n)', 'O(1)', 'O(log n)', 'O(n²)'], explain: 'The slot becomes one long list that must be searched item by item.' }),
  Q({ id: 'dsa38', topic: 'dsa', prompt: 'Find a pair with a given sum in a sorted array, in O(n) time and O(1) space. Use…', options: ['Two pointers from both ends', 'Two nested loops', 'A hash map of all values', 'Binary search for every item'], explain: 'Move the left pointer up if the sum is too small, or the right one down if it is too big.' }),
  Q({ id: 'dsa39', topic: 'dsa', prompt: 'Best way to find the largest sum of k items in a row in an array?', options: ['Sliding window, O(n)', 'Nested loops, O(n × k)', 'Sort first, O(n log n)', 'Binary search, O(log n)'], explain: 'Add the new item and subtract the one that leaves the window.' }),
  Q({ id: 'dsa40', topic: 'dsa', prompt: 'An outer loop runs i from 1 to n. Inside it, j runs from 1 to i. What is the time?', options: ['O(n²)', 'O(n)', 'O(n log n)', 'O(2ⁿ)'], explain: '1 + 2 + … + n = n(n + 1) / 2, which grows like n².' }),
  Q({ id: 'dsa41', topic: 'dsa', prompt: 'A loop starts at i = 1 and doubles i until it reaches n. What is the time?', options: ['O(log n)', 'O(n)', 'O(√n)', 'O(n log n)'], explain: 'Doubling reaches n in about log₂ n steps.' }),
  Q({ id: 'dsa42', topic: 'dsa', prompt: 'T(n) = 2T(n/2) + O(n) solves to…', options: ['O(n log n)', 'O(n)', 'O(n²)', 'O(log n)'], explain: 'There are log n levels and each does O(n) work, as in merge sort.' }),
  Q({ id: 'dsa43', topic: 'dsa', prompt: 'What usually happens when a recursive function has no base case?', options: ['The call stack overflows', 'It returns 0', 'It does not compile', 'It runs once and stops'], explain: 'Every call adds to the stack, and nothing ever returns.' }),
  Q({ id: 'dsa44', topic: 'dsa', prompt: 'How fast does plain recursive Fibonacci grow, without saving answers?', options: ['Exponentially', 'Linearly', 'Like log n', 'Like n²'], explain: 'Each call makes two more calls and repeats the same work. Saving answers makes it O(n).' }),
  Q({ id: 'dsa45', topic: 'dsa', prompt: 'Time taken by insertion sort on an array that is already sorted?', options: ['O(n)', 'O(n²)', 'O(n log n)', 'O(1)'], explain: 'Each item is compared once and stays in place.' }),
  Q({ id: 'dsa46', topic: 'dsa', prompt: 'After the first pass of bubble sort (small to large), what is certain?', options: ['The largest item is at the end', 'The smallest item is at the start', 'The first half is sorted', 'The whole array is sorted'], explain: 'Swapping neighbours carries the largest item to the end.' }),
  Q({ id: 'dsa47', topic: 'dsa', prompt: 'Worst-case time of merge sort?', options: ['O(n log n)', 'O(n²)', 'O(n)', 'O(log n)'], explain: 'It always splits in half, so the input order does not matter.' }),
  Q({ id: 'dsa48', topic: 'dsa', prompt: 'Which one finds the shortest path when every edge counts as 1?', options: ['Breadth-first search', 'Depth-first search', 'Topological sort', 'In-order traversal'], explain: 'BFS reaches nodes in order of distance from the start.' }),
  Q({ id: 'dsa49', topic: 'dsa', prompt: 'Topological sorting needs a graph that is…', options: ['Directed with no cycles', 'Undirected', 'Weighted', 'Fully connected'], explain: 'In a cycle, no item could come first.' }),
  Q({ id: 'dsa50', topic: 'dsa', prompt: 'Space used by an adjacency matrix for a graph with n nodes?', options: ['O(n²)', 'O(n)', 'O(n log n)', 'O(1)'], explain: 'It has one cell for every pair of nodes, even when there is no edge.' }),
  Q({ id: 'dsa51', topic: 'dsa', prompt: 'An undirected graph has 5 nodes and every pair is joined. How many edges?', options: ['10', '20', '5', '25'], explain: 'n(n − 1) / 2 = 5 × 4 / 2 = 10.' }),
  Q({ id: 'dsa52', topic: 'dsa', prompt: 'Which edge does Kruskal’s algorithm add next?', options: ['The cheapest one that makes no cycle', 'The cheapest one from the start node', 'Any edge that is left', 'The most expensive one'], explain: 'It builds a minimum spanning tree from the cheapest safe edges.' }),
  Q({ id: 'dsa53', topic: 'dsa', prompt: 'You need the 10 largest numbers from a very long stream. What should you keep?', options: ['A min-heap of size 10', 'A max-heap of every number', 'A sorted list of every number', 'A queue of the last 10'], explain: 'The smallest of the ten is on top, ready to be replaced by a larger number.' }),
  Q({ id: 'dsa54', topic: 'dsa', prompt: 'A binary heap is stored in an array from index 0. Where are the children of index i?', options: ['2i + 1 and 2i + 2', '2i and 2i + 1', 'i + 1 and i + 2', 'i / 2 and i / 2 + 1'], explain: 'The root is at 0 and its children are at 1 and 2.' }),
  Q({ id: 'dsa55', topic: 'dsa', prompt: 'A trie is a good choice for…', options: ['Finding words that start with some letters', 'Sorting numbers', 'Finding the shortest path', 'Undoing the last action'], explain: 'Words with the same beginning share the same path in the tree.' }),
  Q({ id: 'dsa56', topic: 'dsa', prompt: 'Which pair builds an LRU cache with O(1) get and put?', options: ['Hash map and doubly linked list', 'Array and binary search', 'Two stacks', 'Heap and queue'], explain: 'The map finds the item, and the list moves it to the front at once.' }),
  Q({ id: 'dsa57', topic: 'dsa', prompt: 'Coins are 1, 3 and 4. What is the fewest coins that make 6?', options: ['2', '3', '4', '6'], explain: '3 + 3. Taking the biggest coin first gives 4 + 1 + 1, so greedy fails here.' }),
  Q({ id: 'dsa58', topic: 'dsa', prompt: 'You climb 1 or 2 steps at a time. How many ways are there to climb 4 steps?', options: ['5', '4', '8', '3'], explain: 'ways(4) = ways(3) + ways(2) = 3 + 2.' }),
  Q({ id: 'dsa59', topic: 'dsa', prompt: 'What is the largest sum of items next to each other in −2, 1, −3, 4, −1, 2, 1, −5, 4?', options: ['6', '7', '4', '11'], explain: '4 − 1 + 2 + 1 = 6. Kadane’s algorithm finds it in one pass.' }),
  Q({ id: 'dsa60', topic: 'dsa', prompt: 'How many subsets does a set of 4 items have, counting the empty one?', options: ['16', '8', '4', '24'], explain: 'Each item is in or out: 2 × 2 × 2 × 2 = 16.' }),
  out('dsa61', 'dsa', 'python', ['s = []', 'for x in [1, 2, 3]:', '    s.append(x)', 's.pop()', 's.append(9)', 'print(s)'], ['[1, 2, 9]', '[2, 3, 9]', '[1, 2, 3, 9]', '[9, 1, 2]'], 'pop() removes the last item, 3.'),
  out('dsa62', 'dsa', 'python', ['nums = [2, 7, 11, 15]', 'seen = {}', 'for i, n in enumerate(nums):', '    if 9 - n in seen:', '        print(seen[9 - n], i)', '    seen[n] = i'], ['0 1', '2 7', '1 2', '1 0'], 'At 7, the map already holds 2 at index 0.'),
  out('dsa63', 'dsa', 'python', ['a = [1, 3, 5, 7, 9, 11]', 'lo, hi = 0, 5', 'while lo < hi:', '    mid = (lo + hi) // 2', '    if a[mid] < 7:', '        lo = mid + 1', '    else:', '        hi = mid', 'print(lo)'], ['3', '2', '4', '7'], 'This is binary search. It prints the index of 7, not the value.'),
  out('dsa64', 'dsa', 'python', ['def f(n):', '    if n == 0:', '        return 0', '    return n % 10 + f(n // 10)', 'print(f(472))'], ['13', '274', '472', '3'], 'It adds the digits: 2 + 7 + 4.'),
  out('dsa65', 'dsa', 'python', ['g = {1: [2, 3], 2: [4], 3: [], 4: []}', 'q, seen = [1], []', 'while q:', '    n = q.pop(0)', '    seen.append(n)', '    q += g[n]', 'print(seen)'], ['[1, 2, 3, 4]', '[1, 2, 4, 3]', '[1, 3, 2, 4]', '[4, 3, 2, 1]'], 'Taking from the front makes it BFS, level by level.'),
  out('dsa66', 'dsa', 'python', ['count = {}', 'for ch in "banana":', '    count[ch] = count.get(ch, 0) + 1', 'print(count["a"])'], ['3', '2', '1', '6'], 'The map counts each letter, and "a" appears three times.'),
  out('dsa67', 'dsa', 'python', ['p = [0]', 'for x in [3, 1, 4]:', '    p.append(p[-1] + x)', 'print(p)'], ['[0, 3, 4, 8]', '[0, 3, 1, 4]', '[3, 4, 8]', '[0, 3, 4, 5]'], 'Prefix sums: each value adds x to the total so far.'),
  out('dsa68', 'dsa', 'python', ['a, b = 48, 18', 'while b:', '    a, b = b, a % b', 'print(a)'], ['6', '0', '18', '12'], 'Euclid’s method for the greatest common divisor.'),
  out('dsa69', 'dsa', 'python', ['s = list("code")', 'i, j = 0, 3', 'while i < j:', '    s[i], s[j] = s[j], s[i]', '    i, j = i + 1, j - 1', 'print("".join(s))'], ['edoc', 'eodc', 'code', 'ecod'], 'Two pointers swap from the ends, which reverses the word.'),
  out('dsa70', 'dsa', 'python', ['a, b = 1, 1', 'for _ in range(5):', '    a, b = b, a + b', 'print(a)'], ['8', '5', '13', '6'], 'a becomes 1, 2, 3, 5, then 8.'),
  out('dsa71', 'dsa', 'python', ['a = [4, 1, 3, 2]', 'for i in range(3):', '    if a[i] > a[i + 1]:', '        a[i], a[i + 1] = a[i + 1], a[i]', 'print(a)'], ['[1, 3, 2, 4]', '[1, 2, 3, 4]', '[1, 4, 3, 2]', '[4, 3, 2, 1]'], 'One bubble sort pass only moves the largest value to the end.'),
  out('dsa72', 'dsa', 'python', ['seen = set()', 'for x in [3, 5, 7, 5, 3]:', '    if x in seen:', '        print(x)', '        break', '    seen.add(x)'], ['5', '3', '7', 'None'], '5 is the first value that is met a second time.'),
  Q({ id: 'dsa73', topic: 'dsa', prompt: 'Time to read the item at index i of an array?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], explain: 'The address is worked out from the index, so nothing is searched.' }),
  Q({ id: 'dsa74', topic: 'dsa', prompt: 'Which sort finds the smallest item left and puts it next, again and again?', options: ['Selection sort', 'Insertion sort', 'Merge sort', 'Quicksort'], explain: 'It selects the smallest of the unsorted items in each pass.' }),
  Q({ id: 'dsa75', topic: 'dsa', prompt: 'Time to merge two sorted lists with n and m items into one sorted list?', options: ['O(n + m)', 'O(n × m)', 'O(log(n + m))', 'O(n² + m²)'], explain: 'Each step moves one item to the result, and there are n + m items.' }),
  Q({ id: 'dsa76', topic: 'dsa', prompt: 'Binary search looks for 23 in 2, 5, 8, 12, 16, 23, 38. Which item does it check first?', options: ['12', '2', '16', '38'], explain: 'It starts in the middle: 12 is the 4th of 7 items.' }),
  Q({ id: 'dsa77', topic: 'dsa', prompt: 'Best data structure to check that every bracket in ( [ ] ) is closed in the right order?', options: ['Stack', 'Queue', 'Hash table', 'Heap'], explain: 'The last bracket opened must be the first one closed.' }),
  Q({ id: 'dsa78', topic: 'dsa', prompt: 'A circular queue is stored in an array with indexes 0 to 7. Which index comes after 7?', options: ['0', '8', '1', '6'], explain: 'It wraps around: (7 + 1) mod 8 = 0.' }),
  Q({ id: 'dsa79', topic: 'dsa', prompt: 'Every node of a binary tree has 0 or 2 children, and there are 5 leaves. How many nodes in all?', options: ['9', '10', '8', '11'], explain: 'Such a tree always has one inner node less than leaves: 5 + 4 = 9.' }),
  Q({ id: 'dsa80', topic: 'dsa', prompt: 'Search time in a balanced binary search tree with n nodes?', options: ['O(log n)', 'O(1)', 'O(n)', 'O(n log n)'], explain: 'Each step goes down one level, and a balanced tree has about log n levels.' }),
  Q({ id: 'dsa81', topic: 'dsa', prompt: 'Where is the smallest value in a binary search tree?', options: ['The leftmost node', 'The root', 'The rightmost node', 'Always in the last level'], explain: 'Smaller values always go to the left, so keep going left.' }),
  Q({ id: 'dsa82', topic: 'dsa', prompt: 'An undirected graph has 7 edges. What do the degrees of all its nodes add up to?', options: ['14', '7', '49', '8'], explain: 'Every edge is counted at both of its ends: 2 × 7 = 14.' }),
  Q({ id: 'dsa83', topic: 'dsa', prompt: 'Which algorithm finds shortest paths even when some edges are negative (but no negative cycle)?', options: ['Bellman–Ford', 'Dijkstra', 'Prim', 'Breadth-first search'], explain: 'It relaxes every edge n − 1 times, so a later negative edge still counts.' }),
  Q({ id: 'dsa84', topic: 'dsa', prompt: 'A connected graph has 10 nodes. How many edges does its spanning tree have?', options: ['9', '10', '11', '45'], explain: 'A spanning tree joins all n nodes with n − 1 edges.' }),
  Q({ id: 'dsa85', topic: 'dsa', prompt: 'Saving the answers of smaller calls so a recursive function never solves them twice is called…', options: ['Memoization', 'Backtracking', 'Hashing', 'Balancing'], explain: 'It turns many repeated calls into one call each.' }),
  Q({ id: 'dsa86', topic: 'dsa', prompt: 'In how many orders can you arrange the letters C, A and T?', options: ['6', '3', '9', '27'], explain: '3 choices, then 2, then 1: 3 × 2 × 1 = 6.' }),

  /* ---------------- SQL (on the sample railway database) ---------------- */
  Q({ id: 'sql1', topic: 'sql', prompt: 'On our trains table, what does this return?', lang: 'sql', code: ["SELECT COUNT(*) FROM trains WHERE to_city = 'Dublin';"], options: ['3', '2', '6', '1'], explain: 'Royal, Keystone Express and Harbour Royal go to Dublin.', verify: true }),
  Q({ id: 'sql2', topic: 'sql', prompt: 'On our trains table, what does this return?', lang: 'sql', code: ['SELECT MAX(fare) - MIN(fare) FROM trains;'], options: ['2250', '3100', '850', '1950'], explain: '3100 − 850.', verify: true }),
  Q({ id: 'sql3', topic: 'sql', prompt: 'On our bookings table, what does this return?', lang: 'sql', code: ['SELECT COUNT(DISTINCT passenger) FROM bookings;'], options: ['4', '5', '3', '9'], explain: 'Ava booked twice; the distinct names are Ava, Reed, Kaden and Megan.', verify: true }),
  Q({ id: 'sql4', topic: 'sql', prompt: 'On our bookings table, what does this return?', lang: 'sql', code: ["SELECT SUM(seats) FROM bookings WHERE passenger = 'Ava';"], options: ['4', '2', '1', '9'], explain: 'Ava has two bookings of 2 seats each.', verify: true }),
  Q({ id: 'sql5', topic: 'sql', prompt: 'On our trains table, what does this return?', lang: 'sql', code: ['SELECT name FROM trains ORDER BY seats DESC LIMIT 1;'], options: ['Coastal Express', 'Valley Express', 'Silver Arrow', 'Royal'], explain: 'Coastal Express has the most seats left, 60.', verify: true }),
  Q({ id: 'sql6', topic: 'sql', prompt: 'Which clause filters groups after GROUP BY?', options: ['HAVING', 'WHERE', 'ORDER BY', 'LIMIT'], explain: 'WHERE filters rows before grouping; HAVING filters groups.' }),
  Q({ id: 'sql7', topic: 'sql', prompt: 'Which command removes a table and its structure?', options: ['DROP', 'DELETE', 'TRUNCATE', 'REMOVE'], explain: 'DELETE and TRUNCATE remove rows but keep the table.' }),
  Q({ id: 'sql8', topic: 'sql', prompt: 'On our trains table, what does this return?', lang: 'sql', code: ['SELECT COUNT(*) FROM trains WHERE fare BETWEEN 1200 AND 2100;'], options: ['3', '2', '4', '1'], explain: 'BETWEEN includes both ends: 1200, 1750 and 2100.', verify: true }),
  Q({ id: 'sql9', topic: 'sql', prompt: 'On our tables, what does this return?', lang: 'sql', code: ['SELECT COUNT(*) FROM bookings b', 'JOIN trains t ON b.train_id = t.id', "WHERE t.to_city = 'Dublin';"], options: ['3', '2', '5', '1'], explain: 'Two bookings on Royal and one on Keystone Express.', verify: true }),
  Q({ id: 'sql10', topic: 'sql', prompt: 'Which of these is a DDL command?', options: ['CREATE', 'SELECT', 'INSERT', 'UPDATE'], explain: 'DDL defines structure: CREATE, ALTER, DROP.' }),
  Q({ id: 'sql11', topic: 'sql', prompt: 'On our trains table, what does this return?', lang: 'sql', code: ["SELECT COUNT(*) FROM trains WHERE name LIKE '%Express';"], options: ['3', '6', '2', '0'], explain: 'Keystone Express, Valley Express and Coastal Express.', verify: true }),
  Q({ id: 'sql12', topic: 'sql', prompt: 'Can a primary key column contain NULL?', options: ['No, it must be unique and not null', 'Yes, once', 'Yes, many times', 'Only in MySQL'], explain: 'A primary key identifies every row, so it can never be missing.' }),
  Q({ id: 'sql13', topic: 'sql', prompt: 'Which keyword removes repeated rows from a result?', options: ['DISTINCT', 'UNIQUE', 'SINGLE', 'LIMIT'], explain: 'SELECT DISTINCT city gives each city once.' }),
  Q({ id: 'sql14', topic: 'sql', prompt: 'Which join keeps every row of the left table, even without a match on the right?', options: ['LEFT JOIN', 'INNER JOIN', 'RIGHT JOIN', 'SELF JOIN'], explain: 'Where there is no match, the columns from the right table are NULL.' }),
  Q({ id: 'sql15', topic: 'sql', prompt: 'What does COUNT(email) count?', options: ['Rows where email is not NULL', 'All rows', 'Different emails', 'Rows where email is NULL'], explain: 'COUNT(*) counts all rows; COUNT(column) skips NULLs.' }),
  Q({ id: 'sql16', topic: 'sql', prompt: 'How do you find students with no phone number saved?', options: ['WHERE phone IS NULL', 'WHERE phone = NULL', 'WHERE phone = 0', 'WHERE NOT phone'], explain: 'Comparing with = NULL is never true. Use IS NULL.' }),
  Q({ id: 'sql17', topic: 'sql', prompt: 'Which condition finds names that start with A?', options: ["name LIKE 'A%'", "name LIKE '%A'", "name LIKE '_A'", "name = 'A%'"], explain: '% stands for any number of characters, so A comes first.' }),
  Q({ id: 'sql18', topic: 'sql', prompt: 'Table A has 3 rows and table B has 4. How many rows does a CROSS JOIN give?', options: ['12', '7', '4', '3'], explain: 'Every row of A is paired with every row of B: 3 × 4.' }),
  Q({ id: 'sql19', topic: 'sql', prompt: 'What does DELETE do without a WHERE?', options: ['Removes every row but keeps the table', 'Removes the table', 'Removes only the first row', 'Nothing, it needs a WHERE'], explain: 'Always check the WHERE before you run a DELETE.' }),
  Q({ id: 'sql20', topic: 'sql', prompt: 'How does ORDER BY marks sort when you add nothing else?', options: ['Smallest first', 'Largest first', 'Newest row first', 'In random order'], explain: 'ASC is the default. Write DESC for largest first.' }),
  Q({ id: 'sql21', topic: 'sql', prompt: 'What does UNION do that UNION ALL does not?', options: ['Removes repeated rows', 'Keeps repeated rows', 'Joins columns side by side', 'Works on only one table'], explain: 'UNION ALL is faster because it keeps everything.' }),
  Q({ id: 'sql22', topic: 'sql', prompt: 'Which part of a SELECT query is worked out first?', options: ['FROM', 'SELECT', 'HAVING', 'ORDER BY'], explain: 'The order is FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY.' }),

  /* ---------------- OOP ---------------- */
  Q({ id: 'oop1', topic: 'oop', prompt: 'Bundling data with the methods that use it is called…', options: ['Encapsulation', 'Inheritance', 'Polymorphism', 'Abstraction'], explain: 'Encapsulation keeps data and behaviour together, behind an interface.' }),
  Q({ id: 'oop2', topic: 'oop', prompt: 'Can you create an object of an abstract class directly?', options: ['No', 'Yes', 'Only with new', 'Only in Python'], explain: 'Abstract classes exist to be extended.' }),
  Q({ id: 'oop3', topic: 'oop', prompt: 'What is the return type of a constructor?', options: ['It has none', 'void', 'The class name', 'Object'], explain: 'Constructors do not declare a return type at all.' }),
  Q({ id: 'oop4', topic: 'oop', prompt: 'Java avoids multiple inheritance of classes. How do you get similar behaviour?', options: ['Implement several interfaces', 'Extend two classes', 'Use static methods', 'It is impossible'], explain: 'A class can implement many interfaces.' }),
  Q({ id: 'oop5', topic: 'oop', prompt: 'Inside a method, "this" refers to…', options: ['The current object', 'The parent class', 'The method', 'The previous object'], explain: 'this is the object the method was called on.' }),
  Q({ id: 'oop6', topic: 'oop', prompt: 'Run-time polymorphism is achieved with…', options: ['Method overriding', 'Method overloading', 'Constructors', 'Static methods'], explain: 'The JVM picks the overriding method from the real object type.' }),
  Q({ id: 'oop7', topic: 'oop', prompt: 'Which access modifier makes a member visible only inside its class?', options: ['private', 'protected', 'public', 'default'], explain: 'private is the most restrictive.' }),
  Q({ id: 'oop8', topic: 'oop', prompt: 'Showing what an object does while hiding how is…', options: ['Abstraction', 'Inheritance', 'Overloading', 'Recursion'], explain: 'Abstraction exposes only the essentials.' }),
  Q({ id: 'oop9', topic: 'oop', prompt: 'One class has two methods named add. One takes 2 numbers, the other takes 3. This is…', options: ['Method overloading', 'Method overriding', 'Encapsulation', 'Abstraction'], explain: 'Same name, different parameters. Overriding would be a child class changing a method of its parent.' }),
  Q({ id: 'oop10', topic: 'oop', prompt: 'A Dog class gets the eat() method from its parent Animal without writing it. This is…', options: ['Inheritance', 'Encapsulation', 'Overloading', 'Composition'], explain: 'A child class reuses what its parent already has.' }),
  Q({ id: 'oop11', topic: 'oop', prompt: 'A Car object holds an Engine object as one of its fields. This is…', options: ['Composition', 'Inheritance', 'Overriding', 'Polymorphism'], explain: 'A car has an engine; it is not a kind of engine.' }),
  Q({ id: 'oop12', topic: 'oop', prompt: 'You create 5 objects of a class with one static field. How many copies of that field exist?', options: ['1', '5', '6', '0'], explain: 'A static field belongs to the class, so all objects share it.' }),
  Q({ id: 'oop13', topic: 'oop', prompt: 'What does an interface tell you about a class?', options: ['Which methods it must have', 'How much memory it uses', 'Where its file is saved', 'How fast its methods run'], explain: 'It is a promise: any class that implements it has these methods.' }),
  Q({ id: 'oop14', topic: 'oop', prompt: 'How are a class and an object related?', options: ['An object is made from a class', 'A class is made from an object', 'They are the same thing', 'A class can make only one object'], explain: 'The class is the plan. You can make many objects from it.' }),
  Q({ id: 'oop15', topic: 'oop', prompt: 'A balance must change only through deposit() and withdraw(). What do you do with the balance field?', options: ['Make it private', 'Make it public', 'Make it static', 'Copy it to every method'], explain: 'Then code outside the class can reach it only through those two methods.' }),

  /* ---------------- DBMS ---------------- */
  Q({ id: 'db1', topic: 'dbms', prompt: 'In ACID, the "A" stands for…', options: ['Atomicity', 'Availability', 'Accuracy', 'Authorization'], explain: 'A transaction happens completely or not at all.' }),
  Q({ id: 'db2', topic: 'dbms', prompt: 'The main goal of normalisation is to…', options: ['Reduce redundancy', 'Speed up every query', 'Add more tables', 'Encrypt data'], explain: 'Store each fact once so data cannot go out of sync.' }),
  Q({ id: 'db3', topic: 'dbms', prompt: 'Second normal form (2NF) removes…', options: ['Partial dependencies', 'Transitive dependencies', 'Repeating groups', 'Primary keys'], explain: '2NF needs every non-key column to depend on the whole key.' }),
  Q({ id: 'db4', topic: 'dbms', prompt: 'A foreign key…', options: ["References another table's primary key", 'Must be unique', 'Cannot repeat', 'Is always an integer'], explain: 'It links rows between tables.' }),
  Q({ id: 'db5', topic: 'dbms', prompt: 'Why add an index to a column?', options: ['To speed up lookups on it', 'To save disk space', 'To allow NULLs', 'To encrypt it'], explain: 'Indexes speed up reads at a small cost to writes.' }),
  Q({ id: 'db6', topic: 'dbms', prompt: 'A "dirty read" means reading…', options: ['Data another transaction has not committed', 'Deleted data', 'Encrypted data', 'Duplicate rows'], explain: 'The other transaction might still roll back.' }),
  Q({ id: 'db7', topic: 'dbms', prompt: 'In an ER diagram, a diamond represents…', options: ['A relationship', 'An entity', 'An attribute', 'A key'], explain: 'Rectangles are entities, ovals attributes, diamonds relationships.' }),
  Q({ id: 'db8', topic: 'dbms', prompt: 'Two transactions each waiting for the other to release a lock is a…', options: ['Deadlock', 'Race condition', 'Rollback', 'Checkpoint'], explain: 'Neither can continue without the other.' }),
  Q({ id: 'db9', topic: 'dbms', prompt: 'Third normal form (3NF) removes…', options: ['Transitive dependencies', 'Partial dependencies', 'Repeating groups', 'Foreign keys'], explain: 'A non-key column must not depend on another non-key column.' }),
  Q({ id: 'db10', topic: 'dbms', prompt: 'How many primary keys can one table have?', options: ['One, which may use several columns', 'One for each column', 'As many as you like', 'Exactly two'], explain: 'A key made of several columns is still one primary key.' }),
  Q({ id: 'db11', topic: 'dbms', prompt: 'A payment is committed, then the power goes off. Which ACID property keeps it saved?', options: ['Durability', 'Atomicity', 'Isolation', 'Consistency'], explain: 'Once committed, a change survives a crash.' }),
  Q({ id: 'db12', topic: 'dbms', prompt: 'A student takes many courses, and a course has many students. How do you store this?', options: ['A third table that links them', 'A list of courses in one student column', 'One new column for each course', 'A foreign key in the students table only'], explain: 'Many-to-many needs a linking table with one row for each pair.' }),
  Q({ id: 'db13', topic: 'dbms', prompt: 'Which command undoes the changes of a transaction that is not finished?', options: ['ROLLBACK', 'COMMIT', 'REVOKE', 'TRUNCATE'], explain: 'COMMIT saves the changes for good; ROLLBACK throws them away.' }),
  Q({ id: 'db14', topic: 'dbms', prompt: 'A candidate key is…', options: ['The fewest columns that can identify a row', 'Any column with numbers', 'A key from another table', 'A column that may be NULL'], explain: 'A table can have several. One of them becomes the primary key.' }),

  /* ---------------- Operating systems ---------------- */
  Q({ id: 'os1', topic: 'os', prompt: 'Threads of the same process share…', options: ['Its memory (code, data, heap)', 'Their stacks', 'Their registers', 'Nothing'], explain: 'Each thread has its own stack and registers but shares the process memory.' }),
  Q({ id: 'os2', topic: 'os', prompt: 'How many conditions must hold for a deadlock (Coffman)?', options: ['4', '2', '3', '5'], explain: 'Mutual exclusion, hold and wait, no preemption, circular wait.' }),
  Q({ id: 'os3', topic: 'os', prompt: 'Paging mainly solves…', options: ['External fragmentation', 'Internal fragmentation', 'Deadlocks', 'Slow disks'], explain: 'Fixed-size pages fit into any free frame.' }),
  Q({ id: 'os4', topic: 'os', prompt: 'Round-robin scheduling gives each process…', options: ['A fixed time quantum in turn', 'The CPU until it finishes', 'Priority by size', 'Random time slices'], explain: 'Processes take turns for a time slice.' }),
  Q({ id: 'os5', topic: 'os', prompt: 'A semaphore is used for…', options: ['Synchronising processes', 'Storing files', 'Scheduling disks', 'Network routing'], explain: 'It controls access to shared resources.' }),
  Q({ id: 'os6', topic: 'os', prompt: 'Virtual memory lets a system…', options: ['Run programs larger than physical RAM', 'Make RAM faster', 'Avoid using the disk', 'Remove the need for an OS'], explain: 'Pages not in use live on disk.' }),
  Q({ id: 'os7', topic: 'os', prompt: 'A context switch means…', options: ['Saving one process state and loading another', 'Changing the user', 'Restarting the OS', 'Moving a file'], explain: 'The CPU switches between processes.' }),
  Q({ id: 'os8', topic: 'os', prompt: 'Thrashing happens when…', options: ['The system spends most time swapping pages', 'The CPU overheats', 'The disk is full', 'Too few processes run'], explain: 'Too little memory causes constant page faults.' }),
  Q({ id: 'os9', topic: 'os', prompt: 'Which memory can the CPU reach fastest?', options: ['Registers', 'Cache', 'RAM', 'SSD'], explain: 'Registers are inside the CPU core itself. Cache comes next.' }),
  Q({ id: 'os10', topic: 'os', prompt: 'With which scheduling do short jobs get stuck behind one long job?', options: ['First come, first served', 'Round robin', 'Shortest job first', 'Shortest remaining time first'], explain: 'The long job keeps the CPU until it ends. This is the convoy effect.' }),
  Q({ id: 'os11', topic: 'os', prompt: 'A page fault happens when…', options: ['The page needed is not in RAM', 'The disk is broken', 'Two processes have the same name', 'The CPU is too hot'], explain: 'The system then loads that page from the disk.' }),
  Q({ id: 'os12', topic: 'os', prompt: 'Two threads change the same value, and the result depends on who is faster. This is a…', options: ['Race condition', 'Deadlock', 'Page fault', 'Context switch'], explain: 'A lock lets only one thread change the value at a time.' }),
  Q({ id: 'os13', topic: 'os', prompt: 'A page is 4 KB. How many pages does a 10 KB program need?', options: ['3', '2', '4', '10'], explain: 'Two pages hold 8 KB, and the last 2 KB need a third page.' }),
  Q({ id: 'os14', topic: 'os', prompt: 'Jobs of 7, 1 and 4 ms arrive together. The shortest runs first. What is the average waiting time?', options: ['2 ms', '5 ms', '4 ms', '6 ms'], explain: 'The waits are 0, 1 and 5 ms, and 6 / 3 = 2.' }),

  /* ---------------- Networks ---------------- */
  Q({ id: 'net1', topic: 'networks', prompt: 'Default port for HTTPS?', options: ['443', '80', '21', '8080'], explain: 'HTTP uses 80; HTTPS uses 443.' }),
  Q({ id: 'net2', topic: 'networks', prompt: 'DNS converts…', options: ['Domain names into IP addresses', 'IP addresses into MAC addresses', 'HTTP into HTTPS', 'Files into packets'], explain: 'It is the internet’s phone book.' }),
  Q({ id: 'net3', topic: 'networks', prompt: 'Which protocol guarantees ordered, reliable delivery?', options: ['TCP', 'UDP', 'IP', 'ICMP'], explain: 'TCP retransmits and orders packets; UDP does not.' }),
  Q({ id: 'net4', topic: 'networks', prompt: 'How many layers does the OSI model have?', options: ['7', '4', '5', '6'], explain: 'Physical up to application.' }),
  Q({ id: 'net5', topic: 'networks', prompt: 'How many bits are in an IPv4 address?', options: ['32', '64', '128', '16'], explain: 'IPv6 uses 128 bits.' }),
  Q({ id: 'net6', topic: 'networks', prompt: 'HTTP status 404 means…', options: ['Not found', 'Server error', 'Unauthorized', 'OK'], explain: '500 is a server error, 401 unauthorized.' }),
  Q({ id: 'net7', topic: 'networks', prompt: 'Routers work at which OSI layer?', options: ['Network (layer 3)', 'Data link (layer 2)', 'Transport (layer 4)', 'Physical (layer 1)'], explain: 'Routers forward packets by IP address.' }),
  Q({ id: 'net8', topic: 'networks', prompt: 'Which protocol gives your phone an IP address when it joins a Wi-Fi network?', options: ['DHCP', 'DNS', 'FTP', 'SMTP'], explain: 'DHCP hands out addresses, so nobody has to type them in.' }),
  Q({ id: 'net9', topic: 'networks', prompt: 'How does a TCP connection start?', options: ['SYN, SYN-ACK, ACK', 'ACK, SYN, FIN', 'GET, POST, OK', 'PING, PONG, OK'], explain: 'This is the three-way handshake.' }),
  Q({ id: 'net10', topic: 'networks', prompt: 'Which of these is a private IP address?', options: ['192.168.1.10', '8.8.8.8', '1.1.1.1', '172.217.0.1'], explain: '192.168.x.x is kept for home and office networks.' }),
  Q({ id: 'net11', topic: 'networks', prompt: 'How many bits are in a MAC address?', options: ['48', '32', '64', '128'], explain: 'It is written as 6 pairs of hex digits, and each pair is 8 bits.' }),
  Q({ id: 'net12', topic: 'networks', prompt: 'Why do live video calls often use UDP and not TCP?', options: ['A late packet is no use, so it is not sent again', 'UDP never loses packets', 'UDP puts packets in order', 'TCP cannot carry video'], explain: 'A tiny gap is better than a call that stops and waits.' }),
  Q({ id: 'net13', topic: 'networks', prompt: 'How many devices can have an address in a /24 network?', options: ['254', '256', '128', '24'], explain: '8 bits give 256 addresses, minus the network and broadcast addresses.' }),
  Q({ id: 'net14', topic: 'networks', prompt: 'What does HTTPS add to HTTP?', options: ['Encryption with TLS', 'Faster servers', 'Bigger pages', 'A new IP address'], explain: 'Nobody between you and the website can read what you send.' }),

  /* ---------------- Aptitude and reasoning ---------------- */
  ...QUANT,
  ...REASONING,
];

/** A timed test on one topic. The mixed test over all topics is the placement score (placement.ts). */
export type MockTest = { kind: string; title: string; sub: string; count: number; minutes: number; topics: MockTopic[] };

export const MOCK_TESTS: MockTest[] = [
  { kind: 'dsa', title: 'DSA round', sub: 'Complexity, structures and algorithms', count: 10, minutes: 15, topics: ['dsa'] },
  { kind: 'c', title: 'C output round', sub: 'The written-test classics', count: 10, minutes: 15, topics: ['c'] },
  { kind: 'cpp', title: 'C++ round', sub: 'Outputs, classes and the STL', count: 10, minutes: 15, topics: ['cpp'] },
  { kind: 'python', title: 'Python round', sub: 'Outputs and core concepts', count: 10, minutes: 15, topics: ['python'] },
  { kind: 'java', title: 'Java round', sub: 'Outputs, OOP and collections', count: 10, minutes: 15, topics: ['java', 'oop'] },
  { kind: 'sql', title: 'SQL and DBMS round', sub: 'Queries, keys and transactions', count: 10, minutes: 15, topics: ['sql', 'dbms'] },
  { kind: 'os', title: 'CS fundamentals', sub: 'OS and networks', count: 10, minutes: 12, topics: ['os', 'networks'] },
  { kind: 'quant', title: 'Aptitude round', sub: 'Percentages, work, speed and chance', count: 10, minutes: 15, topics: ['quant'] },
  { kind: 'reasoning', title: 'Reasoning round', sub: 'Series, codes, seating and logic', count: 10, minutes: 12, topics: ['reasoning'] },
];

/** `xs` in random order. */
export const shuffle = <T,>(xs: readonly T[], random: () => number = Math.random): T[] =>
  xs.map((x) => [random(), x] as const).sort((a, b) => a[0] - b[0]).map(([, x]) => x);

/** Picks a test's questions, spread evenly across its topics, in random order. */
export function buildMock(test: MockTest, random: () => number = Math.random): MockQuestion[] {
  const pools = test.topics.map((t) => shuffle(MOCK_BANK.filter((q) => q.topic === t), random));
  const picked: MockQuestion[] = [];
  for (let round = 0; picked.length < test.count && pools.some((p) => p.length > round); round++) {
    for (const pool of pools) if (pool[round] && picked.length < test.count) picked.push(pool[round]);
  }
  return shuffle(picked, random);
}
