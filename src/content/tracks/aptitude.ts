// Six aptitude and reasoning practice sets: a few shortcuts, then questions to use them on. They are listed under
// Practice in the Placement track and on the Aptitude stop of the placement path. aptitude.test.ts works out the
// answers that are numbers.
import type { Lesson, Step } from '../types';
import { matchUp, recap, reveal, track, truth } from './cV5/kit';
import { chat } from './htmlV5/kit';

const c = track('placement', 'c');
const set = (id: string, title: string, steps: Step[]): Lesson => ({ ...c.lesson(id, title, 7, steps), kind: 'practice' });
/** A question: the first option is right, and the working is shown after right and wrong answers. */
const ask = (prompt: string, options: [string, string, string, string], why: string): Step => c.check(prompt, options, why, why, { kicker: 'WORK IT OUT' });

export const APTITUDE: Lesson[] = [
  set('apt-percent', 'Percentages, profit and interest', [
    chat(['Most companies start with an aptitude round, and percentages are in every one.', 'You get about a minute for each question, so shortcuts matter more than long working.']),
    reveal('Shortcuts to remember', [
      ['10% first', 'Find 10% by moving the point. 35% of 240 is 24 + 24 + 24 + 12.'],
      ['x% of y', 'It equals y% of x. 16% of 25 is 25% of 16, which is 4.'],
      ['Up, then down', 'Multiply: 1.2 × 0.8 = 0.96, so 4% less.'],
      ['Profit percent', 'Profit / cost × 100. Always on the cost price.'],
      ['Simple interest', 'Money × rate × years / 100.'],
    ]),
    ask('What is 45% of 80?', ['36', '32', '40', '45'], '10% is 8. Four of them are 32, and 5% is 4 more.'),
    matchUp('Learn these by heart', [['12.5%', '1/8'], ['20%', '1/5'], ['25%', '1/4'], ['33⅓%', '1/3']], 'Turning a percent into a fraction saves the most time.'),
    ask('A shop buys a lamp for ₹250 and sells it for ₹300. What is the profit percent?', ['20%', '50%', '16%', '25%'], 'The profit is 50, and 50 / 250 = 20%. Using the selling price is the usual mistake.'),
    ask('A ₹2,000 pair of shoes gets 10% off and then 10% off again. What do you pay?', ['₹1,620', '₹1,600', '₹1,800', '₹1,640'], '2,000 × 0.9 × 0.9 = 1,620. Two 10% discounts are 19%, not 20%.'),
    truth([
      ['A 50% rise followed by a 50% fall brings you back to the start', false, '100 becomes 150, and then 75.'],
      ['Compound interest is more than simple interest after two years', true, 'The interest earns interest too.'],
      ['8% of 50 equals 50% of 8', true, 'Both are 4.'],
    ]),
    ask('Simple interest on ₹4,000 is ₹960 after 3 years. What is the yearly rate?', ['8%', '24%', '6%', '12%'], '960 / 3 = 320 a year, and 320 is 8% of 4,000.'),
    recap([['💯', 'Find 10% first, and build the rest from it'], ['🛒', 'Profit percent is counted on the cost price'], ['✖', 'For changes in a row, multiply: 0.9 × 0.9']]),
  ]),
  set('apt-average', 'Averages, ratios and mixtures', [
    chat(['These questions look different, but one idea solves most of them: work with totals and with parts.', 'An average is only a total in disguise.']),
    reveal('Shortcuts to remember', [
      ['Average', 'Total / count. So total = average × count.'],
      ['Ratio 4 : 5', 'There are 9 parts. Find one part first.'],
      ['Joining ratios', 'For A : B and B : C, make B the same in both.'],
      ['Ages', 'Call the younger age x. The gap between two ages never changes.'],
    ]),
    ask('The average of 4 numbers is 15. Three of them are 10, 12 and 18. What is the fourth?', ['20', '15', '18', '25'], 'The total is 4 × 15 = 60, and the three add up to 40.'),
    ask('₹600 is shared in the ratio 1 : 2 : 3. How much is the largest share?', ['₹300', '₹200', '₹100', '₹360'], 'There are 6 parts of 100 each, and 3 parts are 300.'),
    matchUp('What is one part?', [['90 in 4 : 5', '10'], ['60 in 2 : 1', '20'], ['75 in 1 : 2 : 2', '15'], ['64 in 3 : 5', '8']], 'Add the parts, then divide the total by them.'),
    ask('A 40-litre mix has juice and water in the ratio 7 : 3. How much water is in it?', ['12 litres', '28 litres', '10 litres', '3 litres'], '10 parts of 4 litres. Water has 3 of them.'),
    truth([
      ['If every number goes up by 5, the average goes up by 5', true, 'The total grows by 5 for each number.'],
      ['6 : 8 is the same ratio as 3 : 4', true, 'Divide both by 2.'],
      ['The average of two groups is always the middle of their averages', false, 'Only when the groups have the same size.'],
    ]),
    ask('A class of 20 has an average of 60 marks. A class of 30 has 70. What is the average of both together?', ['66', '65', '64', '67'], '(20 × 60 + 30 × 70) / 50 = 3,300 / 50 = 66.'),
    recap([['➕', 'Turn an average back into a total'], ['🍰', 'Add up the parts and find one part'], ['⚖', 'Groups of different size pull the average to the larger group']]),
  ]),
  set('apt-work', 'Work, speed and trains', [
    chat(['Work and speed are the same kind of question: amount = rate × time.', 'Ask how much happens in one day, or in one hour. Then add the rates.']),
    reveal('Shortcuts to remember', [
      ['Two workers', 'a × b / (a + b) days. 10 and 15 days give 150 / 25 = 6.'],
      ['A pipe that empties', 'Take its rate away.'],
      ['km/h to m/s', 'Multiply by 5/18. 72 km/h is 20 m/s.'],
      ['Train and platform', 'Distance = train + platform.'],
      ['There and back', 'Average speed = 2ab / (a + b).'],
    ]),
    ask('Ava paints a room in 6 hours and Sam in 3 hours. How long do they take together?', ['2 hours', '4.5 hours', '3 hours', '9 hours'], '6 × 3 / (6 + 3) = 18 / 9 = 2.'),
    matchUp('km/h to m/s', [['18 km/h', '5 m/s'], ['36 km/h', '10 m/s'], ['54 km/h', '15 m/s'], ['90 km/h', '25 m/s']], 'Every 18 km/h is 5 m/s.'),
    ask('8 people dig a garden in 6 days. How long do 12 people take?', ['4 days', '9 days', '3 days', '5 days'], '8 × 6 = 48 person-days, and 48 / 12 = 4.'),
    ask('A 120 m train passes a 180 m bridge at 54 km/h. How long does it take?', ['20 seconds', '12 seconds', '8 seconds', '15 seconds'], 'It covers 300 m at 15 m/s.'),
    truth([
      ['Two trains moving towards each other: add their speeds', true, 'They close the gap together.'],
      ['Two trains moving the same way: add their speeds', false, 'Take the smaller speed from the larger.'],
      ['More workers need fewer days for the same job', true, 'The worker-days stay the same.'],
    ]),
    ask('You ride to work at 30 km/h and back at 20 km/h. What is the average speed?', ['24 km/h', '25 km/h', '26 km/h', '22 km/h'], '2 × 30 × 20 / 50 = 24. You spend more time at the slow speed.'),
    recap([['🧱', 'Add the work done in one day'], ['🚆', 'km/h × 5/18 = m/s'], ['↔', 'Opposite ways: add speeds. Same way: subtract']]),
  ]),
  set('apt-count', 'Counting and chance', [
    chat(['“In how many ways…” and “what is the chance…” scare many students. The rules are short.', 'First ask one question: does the order matter?']),
    reveal('Shortcuts to remember', [
      ['Arrange n things', 'n! For 4 things: 4 × 3 × 2 × 1 = 24.'],
      ['Order matters', 'Choose 2 of 6 in order: 6 × 5 = 30.'],
      ['Order doesn’t matter', 'Divide by the repeats: 30 / 2 = 15.'],
      ['Chance', 'Results you want / all results.'],
      ['At least one', '1 − the chance of none.'],
    ]),
    ask('In how many ways can 5 friends stand in a row?', ['120', '25', '60', '20'], '5 × 4 × 3 × 2 × 1 = 120.'),
    ask('A team of 3 is chosen from 7 people. How many teams are possible?', ['35', '210', '21', '42'], '7 × 6 × 5 = 210 in order. Divide by 3! = 6.'),
    matchUp('Chance with one dice', [['A 4', '1/6'], ['An even number', '1/2'], ['More than 4', '1/3'], ['Not a 6', '5/6']], 'Count the sides you want, out of 6.'),
    ask('You toss two coins. What is the chance of at least one head?', ['3/4', '1/2', '1/4', '2/3'], 'No head happens in 1 of 4 results, so the answer is 1 − 1/4.'),
    truth([
      ['Choosing a captain and a helper: the order matters', true, 'The two jobs are different.'],
      ['Choosing two friends for a trip: the order matters', false, 'Ava and Sam is the same pair as Sam and Ava.'],
      ['A chance can be more than 1', false, 'It is always between 0 and 1.'],
    ]),
    ask('A bag has 4 red and 6 blue balls. You take two without putting one back. What is the chance that both are red?', ['2/15', '4/25', '1/5', '2/5'], '4/10 × 3/9 = 12/90 = 2/15.'),
    recap([['🔀', 'Order matters: multiply down, 6 × 5'], ['👥', 'Order doesn’t matter: divide by the repeats'], ['🎲', 'At least one = 1 − none']]),
  ]),
  set('apt-series', 'Series, codes and families', [
    chat(['Reasoning questions need no formula. They need a steady method.', 'For a series, write the steps between the numbers. For a code, compare one letter at a time.']),
    reveal('What to try first', [
      ['Number series', 'Write the differences. Then try ×2, squares and primes.'],
      ['Up and down', 'Two series may be mixed. Read every second number.'],
      ['Letter codes', 'A = 1, B = 2 … Z = 26. Compare the positions.'],
      ['Families', 'Draw it: parents on top, children below.'],
    ]),
    ask('What comes next? 3, 6, 11, 18, 27, …', ['38', '36', '37', '40'], 'The steps are 3, 5, 7, 9 and then 11.'),
    ask('What comes next? 2, 20, 4, 18, 6, 16, …', ['8', '14', '10', '7'], 'Two series are mixed: 2, 4, 6, 8 and 20, 18, 16.'),
    matchUp('Letter positions', [['E', '5'], ['J', '10'], ['O', '15'], ['T', '20']], 'Remember EJOTY: 5, 10, 15, 20, 25. Count from the nearest one.'),
    ask('FISH is written as HKUJ. How is BIRD written?', ['DKTF', 'DKTE', 'CJSE', 'EKTF'], 'Each letter moves two places forward.'),
    truth([
      ['Your mother’s father’s only daughter is your mother', true, 'He has only one daughter.'],
      ['Your father’s sister is your cousin', false, 'She is your aunt.'],
      ['The next number in 1, 8, 27, 64 is 125', true, 'Cubes: 5 × 5 × 5.'],
    ]),
    ask('Mia is Reed’s sister. Reed is Zoey’s father. Who is Mia to Zoey?', ['Aunt', 'Mother', 'Sister', 'Cousin'], 'A father’s sister is an aunt.'),
    recap([['🔢', 'Write the steps between the numbers'], ['🔡', 'EJOTY gives letter positions fast'], ['🌳', 'Draw the family, never keep it in your head']]),
  ]),
  set('apt-seating', 'Seating, directions and logic', [
    chat(['Draw everything. A seating question takes a minute with a sketch, and five without one.', 'Write the fixed facts first, then the ones that depend on them.']),
    reveal('What to try first', [
      ['Seating in a row', 'Draw empty boxes. Fill in the ends and the middle first.'],
      ['Place in a row', 'From the left + from the right − 1 = everyone.'],
      ['Directions', 'Put north at the top. Draw every turn as an arrow.'],
      ['Clock angle', '30 × hours − 5.5 × minutes, without the minus sign.'],
      ['All, some, no', 'Draw circles inside or beside each other.'],
    ]),
    ask('Sam is 7th from the left and 14th from the right in a row. How many people are in it?', ['20', '21', '22', '19'], '7 + 14 − 1 = 20, because Sam was counted twice.'),
    ask('You face east. You turn left, left again, and then right. Which way do you face?', ['North', 'South', 'East', 'West'], 'East to north, north to west, and right from west is north.'),
    matchUp('Turn right from…', [['North', 'East'], ['East', 'South'], ['South', 'West'], ['West', 'North']], 'Right turns go round like a clock.'),
    ask('What is the angle between the hands of a clock at 4:00?', ['120°', '90°', '100°', '60°'], 'Each hour is 30°, and 4 × 30 = 120.'),
    truth([
      ['All roses are flowers, so all flowers are roses', false, 'The circle of roses sits inside the larger circle of flowers.'],
      ['No cat is a dog, so no dog is a cat', true, 'The two circles never touch.'],
      ['Some books are red, so some books are not red', false, 'They could all be red. Use only what is said.'],
    ]),
    ask('Four friends sit in a row. Ava is not at an end. Mia is at the left end. Sam is right next to Mia. Where is Ava, counting from the left?', ['Third', 'Second', 'Fourth', 'First'], 'Mia is first and Sam is second. Ava is not at the end, so Ava is third.'),
    recap([['✏', 'Draw the row, the circle or the path'], ['➕', 'Left + right − 1 = everyone in the row'], ['⭕', 'Use circles for all, some and no']]),
  ]),
];

/** How the sets are listed under Practice in the Placement track. */
export const APTITUDE_REFS = APTITUDE.map((l) => ({ id: l.id, title: l.title, kind: 'Aptitude', difficulty: 'Medium' as const, xp: 15 }));
