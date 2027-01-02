// C++ · Modules 1–6 (Basic): first programs, variables and types, operators and input, decisions, loops, and
// functions with references. Every program is compiled with g++ in tests.
import type { Lesson } from '../../types';
import { arrange, bugTask, challenge, chat, check, compare, explore, full, lesson, mcq, pairs, pickCode, prog, recap, reveal, swipe, tapbug, truth, xray } from './kit';

export const CPP_M1: Lesson[] = [
  /* ---------------- 1 · Hello, C++ ---------------- */
  lesson('cpp-hello', 'Hello, C++', 7, [
    chat(['C++ is C with more tools: classes, strings that grow, and ready-made lists, maps and sorting.', 'It is fast, so games, browsers and trading systems use it. Many students also pick it for coding rounds.']),
    explore('Your first C++ program', prog(['cout << "Hello, C++!" << endl;']), [
      [1, '#include brings in a library. iostream has cout (output) and cin (input).'],
      [2, 'The library’s names live in a namespace called std. This line lets you write cout instead of std::cout.'],
      [4, 'Every C++ program starts in main.'],
      [5, 'cout prints. << sends each piece to the screen. endl ends the line.'],
      [6, 'return 0 tells the system it finished without errors.'],
    ]),
    reveal('From code to running program', [
      ['Write', 'Save the code as hello.cpp.'],
      ['Compile', 'g++ hello.cpp -o hello turns it into a program.'],
      ['Run', './hello (or hello.exe on Windows).'],
      ['Warnings', 'g++ -Wall shows likely mistakes. Read them.'],
    ], { mono: true }),
    compare('Printing', [
      ['Join pieces', prog(['int seats = 40;', 'cout << "Seats: " << seats << endl;']), 'Text and values, joined with <<. No %d needed.', ['Seats: 40']],
      ['endl or \\n', prog(['cout << "Open\\n";', 'cout << "8 to 9" << endl;']), 'Both end the line. \\n is faster when you print a lot.', ['Open', '8 to 9']],
      ['Without endl', prog(['cout << "Rosa’s Café";', 'cout << "Open" << endl;']), 'cout never adds a new line by itself.', ['Rosa’s CaféOpen']],
    ]),
    tapbug('error: no match for ’operator>>’', ['cout >> "Hello" << endl;'], [[1, '>>', '<<']], 'Output uses <<, which points towards cout. >> is for input with cin.'),
    check('Which line prints Hi and ends the line?', ['cout << "Hi" << endl;', 'cout >> "Hi" >> endl;', 'print("Hi");', 'cin << "Hi";'], 'cout with <<.', 'Arrows point towards cout.'),
    recap([
      ['🚀', 'C++ is C plus classes, strings and containers'],
      ['🖨', 'cout << prints; endl or \\n ends the line'],
      ['▶', 'Compile with g++, then run'],
    ]),
  ]),

  lesson('cpp-input', 'Reading input', 7, [
    chat(['Coding rounds give your program input to read. In C++ that is cin with >>.', 'The same line works for an int, a double or a word: cin looks at the variable’s type.']),
    explore('Read two numbers', prog(['int a, b;', 'cin >> a >> b;', 'cout << a + b << endl;']), [
      [5, 'Two boxes for the numbers.'],
      [6, '>> reads one value, then the next. It skips spaces and new lines. No & needed, unlike scanf.'],
      [7, 'Then use the values.'],
    ], { intro: 'This program waits for typing, so it is shown, not run.' }),
    compare('Words and whole lines', [
      ['cin >> reads a word', prog(['istringstream in("Ava Stone 21");', 'string first, last;', 'int age;', 'in >> first >> last >> age;', 'cout << last << " " << age << endl;'], ['iostream', 'sstream', 'string']), 'Here the text stands in for typing. >> stops at each space.', ['Stone 21']],
      ['getline reads a line', prog(['istringstream in("Ava Stone\\n21");', 'string name;', 'getline(in, name);', 'cout << "[" << name << "]" << endl;'], ['iostream', 'sstream', 'string']), 'getline keeps the spaces. With typing, write getline(cin, name).', ['[Ava Stone]']],
      ['Read until the end', prog(['istringstream in("4 8 15");', 'int x, total = 0;', 'while (in >> x) total += x;', 'cout << total << endl;'], ['iostream', 'sstream']), 'while (cin >> x) stops when there is nothing left to read.', ['27']],
    ]),
    tapbug('The full name “Ava Stone” is read as just “Ava”', ['string name;', 'cin >> name;'], [[2, 'cin >> name;', 'getline(cin, name);']], 'cin >> stops at the first space. getline reads the whole line.'),
    check('The input is 5 and then 7. What does cin >> a >> b; store in b?', ['7', '5', '57', '12'], 'Values are read in order.', 'a is filled first.'),
    truth([
      ['cin >> needs & before the variable', false, 'That is scanf in C.'],
      ['cin >> skips spaces and new lines', true, 'It looks for the next value.'],
      ['getline(cin, name) keeps the spaces', true, 'It reads to the end of the line.'],
    ]),
    recap([
      ['⌨', 'cin >> a >> b reads values in order'],
      ['📏', 'getline(cin, s) reads a whole line'],
      ['🔁', 'while (cin >> x) reads until the input ends'],
    ]),
  ]),

  challenge('cpp-b-1-ch', 'Module 1 Challenge', { icon: '🚀', name: 'C++ Starter' }, ['Write and compile a C++ program', 'Print with cout', 'Read input with cin and getline'], [
    mcq(1, 'Which header has cout and cin?', ['<iostream>', '<stdio.h>', '<cout>', '<string>'], 'iostream stands for “input and output stream”. <stdio.h> is the C way.', { mono: true, hint: 'Its name starts with “io”, for input and output.' }),
    mcq(2, 'Which command compiles hello.cpp?', ['g++ hello.cpp -o hello', 'run hello.cpp', 'cpp++ hello', 'python hello.cpp'], 'g++ reads hello.cpp, and -o gives the name of the finished program.', { mono: true, hint: 'The C++ compiler has the name of the C compiler, with two plus signs.' }),
    mcq(3, 'What does using namespace std; let you do?', ['Write cout instead of std::cout', 'Leave out #include <iostream>', 'Start the program without main', 'Make the program run faster'], 'The library’s names live in std. This line saves you from writing std:: each time.', { hint: 'Look at how the code is shorter after this line.' }),
    mcq(4, 'Which reads a whole line with its spaces?', ['getline(cin, s)', 'cin >> s', 'cout << s', 'scanf(s)'], 'cin >> stops at the first space. getline goes on to the end of the line.', { mono: true, hint: 'The name of the function says what it gets.' }),
    mcq(5, 'What does endl do?', ['Ends the line', 'Ends the program', 'Ends a loop', 'Prints the word endl'], 'It starts a new line, and also sends the output to the screen at once.', { hint: 'endl is short for two words. The first one is “end”.' }),
    swipe([
      ['cout << adds a new line by itself', false, 'Use endl or \\n.'],
      ['C++ programs start in main', true, 'Like C.'],
      ['cin >> x reads one value', true, 'Up to the next space.'],
      ['>> is used with cout', false, 'cout uses <<.'],
    ]),
    pairs([['cout <<', 'Print'], ['cin >>', 'Read a value'], ['getline', 'Read a line'], ['endl', 'End the line']], 'Input and output.'),
    pickCode('Which prints “Seats: 12”?', ['cout << "Seats: " << 12 << endl;', 'cout << "Seats: %d", 12;', 'cout("Seats: " + 12);', 'cin >> "Seats: " >> 12;'], '<< joins the text and the number. %d belongs to printf, not to cout.', 'cout needs the arrows pointing towards it, once for each piece.'),
    bugTask(['#include <iostream>', 'using namespace std;', 'int main() {', '    cin << age;', '    cout << "Hi" << endl', '}'], [[4, 'cin << age;', 'cin >> age;'], [5, 'endl', 'endl;']], 'cin uses >>, and every statement ends with a semicolon.'),
    xray('<div class="c">$ ./hello</div><div class="a">Seats: 40</div><div class="b">[Ava Stone]</div>', [
      ['.a', 'Text and a number', 'cout << "Seats: " << seats', ['cout << "Seats: " << seats', 'getline(cin, name)', 'return 0;']],
      ['.b', 'A name with its space kept', 'getline(cin, name)', ['cout << "Seats: " << seats', 'getline(cin, name)', 'return 0;']],
    ]),
    arrange(['#include <iostream>', 'using namespace std;', 'int main() {', '    cout << "Rosa’s Café" << endl;', '    return 0;', '}'], 'include, namespace, main, print, return, close', ['Rosa’s Café']),
  ]),

  /* ---------------- 2 · Variables and types ---------------- */
  lesson('cpp-vars', 'Variables and types', 8, [
    chat(['C++ has the types of C, and adds two you will use every day: bool and string.', 'You can also write auto and let the compiler work out the type.']),
    compare('Types', [
      ['The usual five', prog(['int seats = 40;', 'double fare = 85.5;', "char grade = 'A';", 'bool open = true;', 'string city = "Sutton";', 'cout << seats << " " << fare << " " << grade << " " << open << " " << city << endl;'], ['iostream', 'string']), 'A bool prints as 1 or 0.', ['40 85.5 A 1 Sutton']],
      ['auto', prog(['auto n = 7;', 'auto price = 2.5;', 'cout << n * price << endl;']), 'n is an int and price a double. The type is still fixed.', ['17.5']],
      ['const', prog(['const int MAX = 3;', 'cout << MAX * 2 << endl;']), 'A const can’t be changed later. Trying is a compile error.', ['6']],
    ]),
    compare('Decimals', [
      ['int / int', prog(['int total = 7, n = 2;', 'cout << total / n << endl;']), 'The decimals are dropped.', ['3']],
      ['Cast one side', prog(['int total = 7, n = 2;', 'cout << static_cast<double>(total) / n << endl;']), 'static_cast<double>(x) is the C++ way. (double)x works too.', ['3.5']],
      ['Two decimals', prog(['double fare = 85.5;', 'cout << fixed << setprecision(2) << fare << endl;'], ['iostream', 'iomanip']), 'fixed and setprecision(2) from <iomanip> show exactly two.', ['85.50']],
    ]),
    reveal('Big numbers and limits', [
      ['int', 'Up to about 2.1 billion (2 × 10⁹).'],
      ['long long', 'Up to about 9 × 10¹⁸. Use it for large sums and products.'],
      ['Overflow', 'Past the limit an int gives a wrong answer with no message.'],
      ['INT_MAX', 'The largest int, from <climits>.'],
    ], { mono: true }),
    tapbug('The sum of 200,000 large numbers comes out negative', ['int total = 0;', 'for (int x : sales) total += x;'], [[1, 'int', 'long long']], 'The total passed the limit of int. This is a very common reason for a wrong answer in coding rounds.'),
    check('What is 9 / 2 in C++ when both are int?', ['4', '4.5', '5', 'An error'], 'Decimals are dropped.', 'Integer division.'),
    recap([
      ['📦', 'int, double, char, bool and string'],
      ['🔍', 'auto works out the type; const locks the value'],
      ['🔢', 'long long for big totals; cast for decimals'],
    ]),
  ]),

  challenge('cpp-b-2-ch', 'Module 2 Challenge', { icon: '📦', name: 'Type Keeper' }, ['Pick the right type', 'Keep decimals when you need them', 'Avoid overflow with long long'], [
    mcq(1, 'Which type holds true or false?', ['bool', 'char', 'string', 'auto'], 'A bool is true or false, and it prints as 1 or 0.', { mono: true, hint: 'It is short for the name George Boole, who studied this kind of logic.' }),
    mcq(2, 'auto x = 3.5; what is the type of x?', ['double', 'int', 'auto', 'float'], 'A number with a point is a double. For a float you would write 3.5f.', { mono: true, hint: 'auto takes the type of the value. Which type do decimals have?' }),
    mcq(3, 'Which type is safe for 50,000 × 50,000?', ['long long', 'int', 'char', 'bool'], 'The answer is 2.5 billion, and an int stops at about 2.1 billion.', { mono: true, hint: 'The answer is over 2 billion. Which type has the most room?' }),
    mcq(4, 'What does cout << true; print?', ['1', 'true', 'yes', '0'], 'cout prints a bool as a number. Write cout << boolalpha first to see the word.', { mono: true, hint: 'A bool is kept as a number: 0 for false. What is left for true?' }),
    mcq(5, 'What happens if you assign to a const variable?', ['A compile error', 'It changes', 'It becomes 0', 'A warning only'], 'The compiler stops you, so the program isn’t built.', { hint: 'The mistake is found before the program ever runs.' }),
    swipe([
      ['A variable made with auto can change type later', false, 'The type is fixed.'],
      ['string needs the <string> header', true, 'Include it to be safe.'],
      ['(double)7 / 2 gives 3.5', true, 'One side is a double.'],
      ['An int overflow always stops the program', false, 'It is silent.'],
    ]),
    pairs([['long long', 'Very big whole numbers'], ['bool', 'True or false'], ['const', 'Can’t change'], ['auto', 'Type worked out for you']], 'Types.'),
    pickCode('Which prints 2.5?', ['cout << 5 / 2.0;', 'cout << 5 / 2;', 'cout << 5 % 2;', 'cout << (double)(5 / 2);'], '2.0 is a double, so the .5 is kept. In the last one, 5 / 2 is already 2 before the cast.', 'One side must be a decimal before the division happens.'),
    bugTask(['string code = \'AB\';', 'const int MAX = 10;', 'MAX = 20;', 'cout << code;'], [[1, "'AB'", '"AB"'], [2, 'const int', 'int']], 'Text uses double quotes, and a value that changes can’t be const.'),
    xray('<div class="c">$ ./types</div><div class="a">85.50</div><div class="b">1</div>', [
      ['.a', 'Exactly two decimals', 'fixed << setprecision(2) << fare', ['fixed << setprecision(2) << fare', 'cout << open', 'total / n']],
      ['.b', 'A bool on the screen', 'cout << open', ['fixed << setprecision(2) << fare', 'cout << open', 'total / n']],
    ]),
    arrange(['#include <iostream>', 'using namespace std;', 'int main() {', '    long long a = 50000;', '    cout << a * a << endl;', '    return 0;', '}'], 'include, namespace, main, a big-number variable, print its square, return, close', ['2500000000']),
  ]),

  /* ---------------- 3 · Operators ---------------- */
  lesson('cpp-ops', 'Operators', 8, [
    chat(['Operators do the work in a program: they calculate, compare and combine.', 'Written tests love the tricky ones: %, ++ before or after, and the order in which operators run.']),
    compare('Calculate and compare', [
      ['Arithmetic', prog(['int a = 17, b = 5;', 'cout << a + b << " " << a / b << " " << a % b << endl;']), '/ drops decimals for ints. % is the remainder.', ['22 3 2']],
      ['Compare', prog(['int age = 15;', 'cout << (age >= 18) << " " << (age > 12 && age < 20) << endl;']), 'Put a comparison in brackets when you print it.', ['0 1']],
      ['Add and store', prog(['int n = 10;', 'n += 5;', 'n *= 2;', 'cout << n << endl;']), 'n += 5 is short for n = n + 5.', ['30']],
    ]),
    compare('++ before or after', [
      ['x++', prog(['int x = 5;', 'int y = x++;', 'cout << x << " " << y << endl;']), 'Uses the old value first, then adds 1.', ['6 5']],
      ['++x', prog(['int x = 5;', 'int y = ++x;', 'cout << x << " " << y << endl;']), 'Adds 1 first, then uses the new value.', ['6 6']],
    ]),
    reveal('Bits: a favourite in written tests', [
      ['5 & 3', '101 & 011 = 001, so 1.'],
      ['5 | 3', '101 | 011 = 111, so 7.'],
      ['5 ^ 3', '101 ^ 011 = 110, so 6.'],
      ['5 << 1', 'Moves the bits left: 10. Each step doubles.'],
      ['n & 1', '1 when n is odd, 0 when it is even.'],
    ], { mono: true }),
    tapbug('error: invalid operands … when printing a comparison', ['int a = 4, b = 9;', 'cout << a < b << endl;'], [[2, 'a < b', '(a < b)']], '<< runs before <, so the comparison needs brackets.'),
    check('int x = 3; cout << x++ + 1; prints…', ['4', '5', '3', '6'], 'x++ gives 3, then x becomes 4.', 'x++ uses the old value.'),
    recap([
      ['➗', '/ drops decimals for ints; % is the remainder'],
      ['⏫', 'x++ uses, then adds; ++x adds, then uses'],
      ['💡', '& | ^ << work on bits; n & 1 tests for odd'],
    ]),
  ]),

  challenge('cpp-b-3-ch', 'Module 3 Challenge', { icon: '➕', name: 'Operator Pro' }, ['Calculate with / and %', 'Tell x++ from ++x', 'Read bit operators'], [
    mcq(1, 'What is 20 % 6?', ['2', '3', '3.33', '0'], '3 × 6 = 18, and 20 − 18 = 2.', { mono: true, hint: '6 goes into 20 three times. What is left over?' }),
    mcq(2, 'int a = 2; int b = a++; what is b?', ['2', '3', '1', '4'], 'b gets the old value, and then a becomes 3.', { mono: true, hint: 'The ++ stands after the a. So what happens first?' }),
    mcq(3, 'What is 6 & 3?', ['2', '7', '5', '9'], '110 & 011 = 010. Only the middle bit is 1 in both.', { mono: true, hint: 'Write 6 as 110 and 3 as 011. Keep a 1 only where both have one.' }),
    mcq(4, 'Which checks that n is even?', ['n % 2 == 0', 'n / 2 == 0', 'n % 2 = 0', 'n & 1 == 2'], 'An even number leaves no remainder when you divide it by 2.', { mono: true, hint: '% gives the remainder, and comparing needs two equal signs.' }),
    mcq(5, 'What is 3 << 2?', ['12', '6', '5', '32'], '3, 6, 12: each step to the left doubles the number.', { mono: true, hint: 'Moving the bits one step to the left doubles the number. Here it is two steps.' }),
    swipe([
      ['&& means both must be true', true, 'And.'],
      ['10 / 4 is 2.5 for ints', false, 'It is 2.'],
      ['++x adds 1 before the value is used', true, 'x++ adds after.'],
      ['x ^ x is always 0', true, 'Equal bits give 0.'],
    ]),
    pairs([['%', 'Remainder'], ['&&', 'And'], ['||', 'Or'], ['!', 'Not']], 'Operators.'),
    pickCode('Which checks an age from 13 to 19?', ['age >= 13 && age <= 19', '13 <= age <= 19', 'age >= 13 || age <= 19', 'age => 13 and =< 19'], '13 <= age <= 19 compiles, but it is always true. Write two tests and join them.', 'The age must pass two tests, and both must be true.'),
    bugTask(['int n = 7;', 'if (n % 2 = 1) cout << "odd";', 'cout << n > 5;'], [[2, '= 1', '== 1'], [3, 'n > 5', '(n > 5)']], '== compares, and a printed comparison needs brackets.'),
    xray('<div class="c">$ ./ops</div><div class="a">22 3 2</div><div class="b">6 5</div>', [
      ['.a', 'Sum, division, remainder', 'a + b, a / b, a % b', ['a + b, a / b, a % b', 'int y = x++;', 'int y = ++x;']],
      ['.b', 'x went up, y kept the old value', 'int y = x++;', ['a + b, a / b, a % b', 'int y = x++;', 'int y = ++x;']],
    ]),
    arrange(['#include <iostream>', 'using namespace std;', 'int main() {', '    int cups = 23;', '    cout << cups / 6 << " boxes, " << cups % 6 << " left" << endl;', '    return 0;', '}'], 'include, namespace, main, the count, boxes and leftovers, return, close', ['3 boxes, 5 left']),
  ]),

  /* ---------------- 4 · Decisions ---------------- */
  lesson('cpp-if', 'Decisions: if, else and switch', 8, [
    chat(['A program chooses what to do with if, else and switch.', 'The first true condition wins, so the order of your tests matters.']),
    compare('Choosing what to run', [
      ['if / else if / else', prog(['int age = 15;', 'if (age < 5) {', '    cout << "Free" << endl;', '} else if (age < 18) {', '    cout << "Child fare" << endl;', '} else {', '    cout << "Adult fare" << endl;', '}']), 'The first true condition wins.', ['Child fare']],
      ['switch', prog(["char size = 'M';", 'switch (size) {', "    case 'S': cout << \"Small\" << endl; break;", "    case 'M': cout << \"Medium\" << endl; break;", '    default: cout << "Large" << endl;', '}']), 'Jump to the matching case; break leaves.', ['Medium']],
      ['Ternary', prog(['int seats = 0;', 'cout << (seats > 0 ? "Open" : "Full") << endl;']), 'condition ? yes : no.', ['Full']],
    ]),
    compare('Comparing text', [
      ['==', prog(['string typed = "tea";', 'if (typed == "tea") cout << "Match" << endl;'], ['iostream', 'string']), 'A C++ string compares with ==. C needs strcmp for this.', ['Match']],
      ['<', prog(['string a = "Ava", b = "Mia";', 'cout << (a < b) << endl;'], ['iostream', 'string']), '< uses dictionary order.', ['1']],
    ]),
    tapbug('Every booking is free', ['if (age = 0) {', '    cout << "Free";', '}'], [[1, 'age = 0', 'age == 0']], '= stores a value; == compares. g++ -Wall warns about this.'),
    check('A switch case has no break. What happens next?', ['The next case runs too', 'The switch ends', 'A compile error', 'The case repeats'], 'This is called fall-through.', 'Nothing stops it.', { mono: false }),
    truth([
      ['Any number except 0 counts as true in an if', true, 'Even -1.'],
      ['switch works with a string', false, 'Only whole-number types, char and enum.'],
      ['You can compare two strings with ==', true, 'It compares the letters.'],
    ]),
    recap([
      ['🔀', 'The first true branch runs'],
      ['🎛', 'switch needs break after each case'],
      ['🔤', 'Strings compare with == and <'],
    ]),
  ]),

  challenge('cpp-b-4-ch', 'Module 4 Challenge', { icon: '🔀', name: 'Decision Maker' }, ['Write if-else chains', 'Use switch with break', 'Compare numbers and strings'], [
    mcq(1, 'Which compares two values?', ['==', '=', '===', ':='], '= stores a value. == asks whether two values are equal.', { mono: true, hint: 'A single = already has another job.' }),
    mcq(2, 'What does default do in a switch?', ['Runs when no case matches', 'Runs first', 'Ends the program', 'Repeats the switch'], 'It catches every value that has no case of its own.', { hint: 'It does the same job as the last else.' }),
    mcq(3, 'if (-3) counts as…', ['True', 'False', 'An error', 'Depends on the compiler'], 'Only 0 counts as false, so a negative number counts as true.', { hint: 'Which one number means false in C++?' }),
    mcq(4, 'How do you check that string s is "yes"?', ['s == "yes"', 's = "yes"', 'strcmp(s) == "yes"', 's.is("yes")'], 'A C++ string compares its letters with ==. strcmp is for C text.', { mono: true, hint: 'You compare strings in the same way as numbers.' }),
    mcq(5, 'x = 8. What does x > 5 ? "A" : "B" give?', ['"A"', '"B"', '8', 'true'], '8 > 5 is true, so you get the value before the colon.', { mono: true, hint: '? and : work like if and else. Is 8 more than 5?' }),
    swipe([
      ['else runs when every test above is false', true, 'The last choice.'],
      ['switch can test a double', false, 'Whole-number types only.'],
      ['!true is false', true, 'Not.'],
      ['Two else-if branches can both run', false, 'Only the first true one.'],
    ]),
    pairs([['if', 'Test a condition'], ['switch', 'Match one value'], ['break', 'Leave the switch'], ['? :', 'Short if-else']], 'Decisions.'),
    pickCode('Which prints Pass for 40 or more?', ['if (marks >= 40) cout << "Pass";', 'if marks >= 40: cout << "Pass";', 'if (marks => 40) cout << "Pass";', 'if (marks > 40) cout << "Pass";'], '> 40 would leave out a mark of exactly 40, and => does not exist.', 'A mark of exactly 40 must pass too, and C++ needs round brackets.'),
    bugTask(['int day = 2;', 'switch (day) {', '    case 1: cout << "Mon"; break;', '    case 2: cout << "Tue";', '    case "3": cout << "Wed"; break;', '}'], [[4, 'cout << "Tue";', 'cout << "Tue"; break;'], [5, '"3"', '3']], 'Add the missing break, and match an int with an int.'),
    xray('<div class="c">$ ./choose</div><div class="a">Child fare</div><div class="b">Medium</div>', [
      ['.a', 'The first true test', 'else if (age < 18)', ['else if (age < 18)', "case 'M':", 'default:']],
      ['.b', 'The matching case', "case 'M':", ['else if (age < 18)', "case 'M':", 'default:']],
    ]),
    arrange(['#include <iostream>', 'using namespace std;', 'int main() {', '    int marks = 72;', '    if (marks >= 75) cout << "A" << endl;', '    else if (marks >= 60) cout << "B" << endl;', '    else cout << "C" << endl;', '    return 0;', '}'], 'include, namespace, main, the marks, the highest grade first, the next, the rest, return, close', ['B']),
  ]),

  /* ---------------- 5 · Loops ---------------- */
  lesson('cpp-loops', 'Loops', 8, [
    chat(['A loop repeats code. C++ has the three loops of C and one more that is easier: the range for.', 'It walks through a list for you, with no index to get wrong.']),
    compare('The loops', [
      ['for', prog(['for (int i = 1; i <= 3; i++) cout << i << " ";', 'cout << endl;']), 'Start; condition; step.', ['1 2 3']],
      ['while', prog(['int n = 482, sum = 0;', 'while (n > 0) {', '    sum += n % 10;', '    n /= 10;', '}', 'cout << sum << endl;']), 'Runs while the condition is true. This one adds the digits.', ['14']],
      ['do while', prog(['int n = 9;', 'do {', '    cout << "Ran with " << n << endl;', '} while (n < 5);']), 'Runs once before it checks.', ['Ran with 9']],
      ['Range for', prog(['for (int x : {4, 8, 15}) cout << x << " ";', 'cout << endl;']), 'Read it as “for each x in the list”.', ['4 8 15']],
    ]),
    compare('Leave early, or skip', [
      ['break', prog(['for (int i = 1; i <= 9; i++) {', '    if (i == 4) break;', '    cout << i << " ";', '}', 'cout << endl;']), 'Leaves the loop.', ['1 2 3']],
      ['continue', prog(['for (int i = 1; i <= 6; i++) {', '    if (i % 2) continue;', '    cout << i << " ";', '}', 'cout << endl;']), 'Skips to the next round.', ['2 4 6']],
      ['Loop in a loop', prog(['for (int r = 1; r <= 3; r++) {', "    cout << string(r, '*') << endl;", '}'], ['iostream', 'string']), "string(r, '*') makes r stars, so one loop is enough here.", ['*', '**', '***']],
    ]),
    tapbug('The loop prints nothing', ['for (int i = 0; i > 5; i++) {', '    cout << i;', '}'], [[1, 'i > 5', 'i < 5']], 'The condition says when to keep going. 0 > 5 is false at the start.'),
    check('How many times does for (int i = 0; i < 10; i += 3) run?', ['4', '3', '10', '5'], 'i is 0, 3, 6 and 9.', 'Write out each i.'),
    truth([
      ['A do while loop always runs at least once', true, 'It checks at the end.'],
      ['break ends every loop around it', false, 'Only the nearest one.'],
      ['A range for needs an index', false, 'It gives you each item.'],
    ]),
    recap([
      ['🔁', 'for counts; while waits; do while runs at least once'],
      ['📋', 'for (int x : list) visits each item'],
      ['🛑', 'break leaves; continue skips one round'],
    ]),
  ]),

  challenge('cpp-b-5-ch', 'Module 5 Challenge', { icon: '🔁', name: 'Loop Runner' }, ['Choose the right loop', 'Visit items with range for', 'Use break and continue'], [
    mcq(1, 'How many times does for (int i = 1; i <= 5; i++) run?', ['5', '4', '6', 'Forever'], 'i is 1, 2, 3, 4, 5, so that is 5 rounds.', { mono: true, hint: 'Write down the values of i. Does 5 still pass the test i <= 5?' }),
    mcq(2, 'Which loop checks its condition at the end?', ['do while', 'while', 'for', 'range for'], 'The body comes before the test, so it runs at least once.', { mono: true, hint: 'In which one is the word while written after the body?' }),
    mcq(3, 'What does for (int x : nums) give you?', ['Each item of nums', 'Each index of nums', 'The size of nums', 'Only the first item'], 'x is a copy of one item in each round, from the first to the last.', { hint: 'Read it as “for each x in nums”. There is no index here.' }),
    mcq(4, 'What does continue do?', ['Skips to the next round', 'Leaves the loop', 'Ends the program', 'Restarts the loop'], 'The rest of this round is left out, and the loop goes on. break leaves the loop.', { hint: 'break ends the loop. This one only ends the round.' }),
    mcq(5, 'A loop inside a loop: 3 rounds outside, 4 inside. How many inner rounds?', ['12', '7', '4', '3'], '3 rounds outside × 4 inside = 12.', { hint: 'The inner loop runs completely for each outer round.' }),
    swipe([
      ['while (true) runs until a break', true, 'Or a return.'],
      ['for (;;) is a compile error', false, 'It loops forever.'],
      ['n /= 10 removes the last digit of an int', true, '482 becomes 48.'],
      ['i++ in a for loop runs before the body', false, 'After it.'],
    ]),
    pairs([['break', 'Leave the loop'], ['continue', 'Skip one round'], ['n % 10', 'Last digit'], ['n / 10', 'All but the last digit']], 'Loop tools.'),
    pickCode('Which counts down 3 2 1?', ['for (int i = 3; i > 0; i--)', 'for (int i = 3; i > 0; i++)', 'for (int i = 3; i < 0; i--)', 'for (int i = 1; i <= 3; i++)'], 'i is 3, 2, 1, and the loop stops when i is 0.', 'Start high, go down, and go on while i is above 0.'),
    bugTask(['int n = 482, sum = 0;', 'while (n < 0) {', '    sum += n % 10;', '    n %= 10;', '}'], [[2, 'n < 0', 'n > 0'], [4, 'n %= 10', 'n /= 10']], 'Keep going while digits are left, and divide to drop the last digit.'),
    xray('<div class="c">$ ./loops</div><div class="a">2 4 6</div><div class="b">14</div>', [
      ['.a', 'Odd numbers skipped', 'if (i % 2) continue;', ['if (i % 2) continue;', 'sum += n % 10;', 'if (i == 4) break;']],
      ['.b', 'The digits of 482 added', 'sum += n % 10;', ['if (i % 2) continue;', 'sum += n % 10;', 'if (i == 4) break;']],
    ]),
    arrange(['#include <iostream>', 'using namespace std;', 'int main() {', '    int n = 123, rev = 0;', '    while (n > 0) {', '        rev = rev * 10 + n % 10;', '        n /= 10;', '    }', '    cout << rev << endl;', '    return 0;', '}'], 'include, namespace, main, the number, loop while digits are left, add the last digit, drop it, close the loop, print, return, close', ['321']),
  ]),

  /* ---------------- 6 · Functions ---------------- */
  lesson('cpp-func', 'Functions and references', 9, [
    chat(['A function gives a piece of work a name, so you can use it again.', 'C++ adds references: with & a function can work on your variable itself instead of a copy.']),
    compare('Copy or reference?', [
      ['By value', full(['void addSeat(int n) {', '    n = n + 1;', '}'], ['int seats = 40;', 'addSeat(seats);', 'cout << seats << endl;']), 'The function changed its own copy.', ['40']],
      ['By reference', full(['void addSeat(int &n) {', '    n = n + 1;', '}'], ['int seats = 40;', 'addSeat(seats);', 'cout << seats << endl;']), 'int &n is another name for seats. No pointer needed.', ['41']],
      ['Swap', full(['void swapTwo(int &a, int &b) {', '    int t = a;', '    a = b;', '    b = t;', '}'], ['int x = 1, y = 2;', 'swapTwo(x, y);', 'cout << x << " " << y << endl;']), 'The library has this ready: swap(x, y).', ['2 1']],
    ]),
    compare('Two more tools', [
      ['const reference', full(['int letters(const string &s) {', '    return s.size();', '}'], ['cout << letters("Sutton") << endl;'], ['iostream', 'string']), 'No copy is made, and the function can’t change it. Best for strings and lists.', ['6']],
      ['Default value', full(['double fare(double km, double rate = 2.5) {', '    return km * rate;', '}'], ['cout << fare(10) << " " << fare(10, 3) << endl;']), 'Leave the last argument out to use the default.', ['25 30']],
    ]),
    tapbug('reset(total) leaves total unchanged', ['void reset(int n) {', '    n = 0;', '}'], [[1, 'int n', 'int &n']], 'Without &, n is a copy.'),
    check('Which passes a big string without copying it or letting it change?', ['const string &s', 'string s', 'string &s', 'const string s'], 'No copy, and read-only.', '& avoids the copy; const stops changes.'),
    truth([
      ['A reference must be tied to a variable when it is made', true, 'int &r = x;'],
      ['A reference can be changed later to name another variable', false, 'It stays with the first one.'],
      ['Default values go on the last parameters', true, 'From the right.'],
    ]),
    recap([
      ['📄', 'By value: the function gets a copy'],
      ['🔗', 'By reference (&): it works on your variable'],
      ['🔒', 'const & : no copy and no changes'],
    ]),
  ]),

  lesson('cpp-overload', 'Overloading, templates and recursion', 8, [
    chat(['In C++ two functions can share a name if their parameters differ. The compiler picks the right one.', 'A template goes further: you write the function once, and it works for many types.']),
    compare('One name, many types', [
      ['Overloading', full(['int area(int side) { return side * side; }', 'int area(int w, int h) { return w * h; }'], ['cout << area(5) << " " << area(5, 3) << endl;']), 'Same name, different parameters.', ['25 15']],
      ['Template', full(['template <typename T>', 'T bigger(T a, T b) { return a > b ? a : b; }'], ['cout << bigger(3, 8) << " " << bigger(2.5, 1.5) << endl;']), 'T stands for the type: int in the first call, double in the second.', ['8 2.5']],
    ]),
    compare('Recursion: a function that calls itself', [
      ['Factorial', full(['int fact(int n) {', '    if (n <= 1) return 1;', '    return n * fact(n - 1);', '}'], ['cout << fact(5) << endl;']), '5 × 4 × 3 × 2 × 1. The if is the base case: it stops the calls.', ['120']],
      ['Fibonacci', full(['int fib(int n) {', '    if (n < 2) return n;', '    return fib(n - 1) + fib(n - 2);', '}'], ['for (int i = 0; i < 7; i++) cout << fib(i) << " ";', 'cout << endl;']), 'Each number is the sum of the two before it.', ['0 1 1 2 3 5 8']],
      ['GCD', full(['int gcdOf(int a, int b) {', '    return b == 0 ? a : gcdOf(b, a % b);', '}'], ['cout << gcdOf(48, 18) << endl;']), 'Euclid’s method, asked in many first rounds.', ['6']],
    ]),
    tapbug('The program crashes: the calls never stop', ['int sum(int n) {', '    return n + sum(n - 1);', '}'], [[2, 'return n + sum(n - 1);', 'return n == 0 ? 0 : n + sum(n - 1);']], 'Every recursive function needs a base case.'),
    check('Can two functions differ only in their return type?', ['No, that is a compile error', 'Yes, always', 'Only in a class', 'Only with templates'], 'The parameters must differ.', 'The compiler chooses by the arguments.', { mono: false }),
    recap([
      ['👯', 'Overloading: same name, different parameters'],
      ['🧩', 'template <typename T> writes one function for many types'],
      ['🪆', 'Recursion needs a base case that stops it'],
    ]),
  ]),

  challenge('cpp-b-6-ch', 'Module 6 Challenge', { icon: '🧩', name: 'Function Builder' }, ['Pass by value and by reference', 'Overload functions and write templates', 'Write recursion with a base case'], [
    mcq(1, 'What does & mean in void f(int &n)?', ['n is another name for the caller’s variable', 'n is a copy of the caller’s variable', 'n is an address that you must free', 'n is a value that can’t change'], 'A reference is a second name, so a change to n changes the caller’s variable.', { hint: 'With &, nothing is copied. So what does the function work on?' }),
    mcq(2, 'Two functions named add, one for int and one for double. This is…', ['Overloading', 'Overriding', 'Recursion', 'An error'], 'The compiler picks the one that fits the arguments. Overriding is about virtual functions in classes.', { hint: 'One name has a load of several functions.' }),
    mcq(3, 'int f(int a, int b = 2) is called as f(5). What is b?', ['2', '5', '0', 'An error'], 'No second value was given, so b takes its default, 2.', { mono: true, hint: 'Only a gets a value from the call. Where does b get one?' }),
    mcq(4, 'What does a recursive function need to stop?', ['A base case', 'A loop', 'A global variable', 'A break'], 'It is an input that the function answers without calling itself.', { hint: 'Think of factorial: which input gives the answer at once?' }),
    mcq(5, 'Which line starts a function template?', ['template <typename T>', 'typename template T', 'generic <T>', 'auto <T>'], 'After this line you can use T as if it were a type.', { mono: true, hint: 'It starts with the word template, and the angle brackets follow.' }),
    swipe([
      ['By value means the function gets a copy', true, 'Changes don’t come back.'],
      ['A const reference can be changed by the function', false, 'It is read-only.'],
      ['Functions can be told apart by return type alone', false, 'The parameters must differ.'],
      ['swap(x, y) is in the C++ library', true, 'No need to write it.'],
    ]),
    pairs([['int n', 'A copy'], ['int &n', 'The original'], ['const string &s', 'The original, read-only'], ['int n = 5', 'A default value']], 'Parameters.'),
    pickCode('Which function really doubles the caller’s variable?', ['void twice(int &n) { n *= 2; }', 'void twice(int n) { n *= 2; }', 'int twice(int n) { n * 2; }', 'void twice(const int &n) { n *= 2; }'], '&n is the caller’s own variable. Without & the function doubles a copy, and const forbids the change.', 'The function needs the real variable, and it must be allowed to change it.'),
    bugTask(['void swapTwo(int a, int &b) {', '    int t = a;', '    a = b;', '    b = a;', '}'], [[1, 'int a', 'int &a'], [4, 'b = a', 'b = t']], 'Both must be references, and the old value is in t.'),
    xray('<div class="c">$ ./funcs</div><div class="a">2 1</div><div class="b">120</div>', [
      ['.a', 'Two values changed places', 'swapTwo(x, y)', ['swapTwo(x, y)', 'fact(5)', 'area(5, 3)']],
      ['.b', '5 × 4 × 3 × 2 × 1', 'fact(5)', ['swapTwo(x, y)', 'fact(5)', 'area(5, 3)']],
    ]),
    arrange(['#include <iostream>', 'using namespace std;', 'int power(int x, int n) {', '    if (n == 0) return 1;', '    return x * power(x, n - 1);', '}', 'int main() {', '    cout << power(2, 10) << endl;', '    return 0; }'], 'include, namespace, the function, its base case, the call to itself, close it, main, print 2 to the power 10, return and close', ['1024']),
  ]),
];
