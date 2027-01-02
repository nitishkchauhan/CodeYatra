// Aptitude and reasoning questions for the topic tests and the placement score. The first option is always the right
// one (the app shuffles them). aptitude.test.ts works out every quant answer again, and the reasoning ones it can.
import type { MockQuestion } from './mockBank';

type Row = [prompt: string, options: MockQuestion['options'], explain: string];
const bank = (prefix: string, topic: 'quant' | 'reasoning', rows: Row[]): MockQuestion[] =>
  rows.map(([prompt, options, explain], i) => ({ id: `${prefix}${i + 1}`, topic, prompt, options, explain }));

export const QUANT: MockQuestion[] = bank('qa', 'quant', [
  /* Percentages, profit and interest */
  ['What is 35% of 240?', ['84', '72', '96', '80'], '10% is 24, so 30% is 72 and 5% is 12. Together that is 84.'],
  ['A price rises from ₹400 to ₹500. By what percent did it rise?', ['25%', '20%', '100%', '10%'], 'The rise is 100, and 100 out of the old price 400 is 25%.'],
  ['A price goes up by 20% and then down by 20%. What is the change overall?', ['4% less', 'No change', '4% more', '2% less'], '100 becomes 120, and 20% of 120 is 24. That leaves 96.'],
  ['30% of a number is 45. What is the number?', ['150', '135', '75', '180'], '45 / 0.3 = 150.'],
  ['A salary rises by 10% two years in a row. What is the total rise?', ['21%', '20%', '11%', '22%'], '100 becomes 110, and then 121.'],
  ['You buy a pen for ₹80 and sell it for ₹100. What is the profit percent?', ['25%', '20%', '80%', '18%'], 'The profit is 20, and it is counted on the cost: 20 / 80 = 25%.'],
  ['Selling a bag for ₹450 gives a loss of 10%. What did it cost?', ['₹500', '₹495', '₹405', '₹460'], '450 is 90% of the cost, so the cost is 450 / 0.9 = 500.'],
  ['A ₹1,000 jacket gets 20% off, and then another 10% off. What do you pay?', ['₹720', '₹700', '₹730', '₹780'], '1,000 becomes 800, and 10% off 800 leaves 720.'],
  ['What is the simple interest on ₹5,000 at 8% a year for 3 years?', ['₹1,200', '₹1,299', '₹400', '₹1,500'], '5,000 × 8 × 3 / 100 = 1,200.'],
  ['What is the compound interest on ₹10,000 at 10% a year for 2 years?', ['₹2,100', '₹2,000', '₹2,200', '₹1,100'], 'The money grows to 11,000 and then to 12,100. The interest is 2,100.'],
  ['The cost of 12 pens equals the selling price of 10 pens. What is the profit percent?', ['20%', '12%', '16%', '25%'], 'Let a pen cost 1. Ten pens sell for 12, so the profit is 2 on a cost of 10.'],
  /* Averages, ratios, mixtures and ages */
  ['What is the average of 12, 15, 18, 21 and 24?', ['18', '17', '19', '20'], 'The numbers are evenly spaced, so the average is the middle one.'],
  ['The average of 5 numbers is 20. One is removed, and the average of the rest is 18. Which number was removed?', ['28', '22', '20', '38'], 'The total was 100 and is now 4 × 18 = 72. The difference is 28.'],
  ['The average age of 10 players is 24. A new player aged 35 joins. What is the new average?', ['25', '24.5', '26', '29.5'], '(240 + 35) / 11 = 25.'],
  ['₹720 is shared in the ratio 4 : 5. How much is the larger share?', ['₹400', '₹320', '₹360', '₹450'], 'There are 9 parts of 80 each, and 5 × 80 = 400.'],
  ['A : B is 2 : 3 and B : C is 4 : 5. What is A : C?', ['8 : 15', '2 : 5', '3 : 5', '4 : 15'], 'Make B the same: 8 : 12 and 12 : 15. So A : C is 8 : 15.'],
  ['20 litres of a drink has juice and water in the ratio 3 : 1. How much water makes it 1 : 1?', ['10 litres', '5 litres', '15 litres', '20 litres'], 'There are 15 litres of juice and 5 of water. It needs 10 more of water.'],
  ['Ava is twice as old as Sam. Five years ago Ava was three times as old. How old is Ava now?', ['20', '10', '15', '25'], 'If Sam is s, then 2s − 5 = 3(s − 5). So s is 10 and Ava is 20.'],
  /* Work, pipes, speed and trains */
  ['Mia can do a job in 10 days and Reed in 15 days. How long do they take together?', ['6 days', '12.5 days', '5 days', '25 days'], 'In one day they do 1/10 + 1/15 = 1/6 of the job.'],
  ['Two people finish a job together in 12 days. One of them alone needs 20 days. How long does the other need?', ['30 days', '8 days', '32 days', '16 days'], '1/12 − 1/20 = 2/60 = 1/30 of the job a day.'],
  ['6 workers build a wall in 10 days. How long do 4 workers take?', ['15 days', '12 days', '7 days', '20 days'], 'The job is 60 worker-days, and 60 / 4 = 15.'],
  ['One pipe fills a tank in 4 hours. Another empties it in 6 hours. Both are open. When is the tank full?', ['After 12 hours', 'After 2 hours', 'After 10 hours', 'After 24 hours'], '1/4 − 1/6 = 1/12 of the tank fills each hour.'],
  ['A car goes 180 km in 3 hours. How far does it go in 5 hours at the same speed?', ['300 km', '240 km', '360 km', '280 km'], 'The speed is 60 km/h, and 60 × 5 = 300.'],
  ['What is 36 km/h in metres per second?', ['10 m/s', '6 m/s', '36 m/s', '12 m/s'], 'Multiply by 5/18: 36 × 5 / 18 = 10.'],
  ['A 150 m train moves at 54 km/h. How long does it take to pass a pole?', ['10 seconds', '15 seconds', '5 seconds', '8 seconds'], '54 km/h is 15 m/s, and 150 / 15 = 10.'],
  ['A 200 m train crosses a 300 m platform at 72 km/h. How long does it take?', ['25 seconds', '10 seconds', '15 seconds', '20 seconds'], 'It covers 500 m at 20 m/s.'],
  ['You drive to a town at 60 km/h and come back at 40 km/h. What is the average speed?', ['48 km/h', '50 km/h', '45 km/h', '52 km/h'], 'For equal distances it is 2 × 60 × 40 / (60 + 40) = 48, not the plain average.'],
  ['Two trains, 100 m and 140 m long, move towards each other at 40 and 32 km/h. How long do they take to pass?', ['12 seconds', '10 seconds', '24 seconds', '6 seconds'], 'Add the speeds: 72 km/h is 20 m/s. They cover 240 m.'],
  ['A boat moves at 10 km/h in still water. The stream flows at 2 km/h. How long does it take to go 24 km with the stream?', ['2 hours', '2.4 hours', '3 hours', '1.5 hours'], 'With the stream the speed is 10 + 2 = 12 km/h.'],
  /* Counting and chance */
  ['In how many ways can you arrange the letters of CODE?', ['24', '12', '4', '16'], '4 × 3 × 2 × 1 = 24.'],
  ['In how many ways can you choose 2 people from 6?', ['15', '30', '12', '36'], '6 × 5 / 2 = 15, because the order does not matter.'],
  ['How many different arrangements does the word LEVEL have?', ['30', '120', '60', '20'], '5! is 120. Divide by 2 for the two Ls and by 2 for the two Es.'],
  ['You roll two dice. What is the chance that they add up to 7?', ['1/6', '1/12', '7/36', '1/9'], '6 of the 36 results add up to 7.'],
  ['A bag has 3 red and 5 blue balls. You take one without looking. What is the chance that it is red?', ['3/8', '3/5', '1/3', '5/8'], '3 red balls out of 8 in all.'],
  ['You toss a coin three times. What is the chance of exactly two heads?', ['3/8', '1/4', '1/2', '2/3'], 'HHT, HTH and THH: 3 of the 8 results.'],
  /* Numbers */
  ['What is the HCF of 36 and 84?', ['12', '6', '18', '252'], '12 is the largest number that divides both.'],
  ['What is the LCM of 12 and 15?', ['60', '180', '30', '3'], '60 is the smallest number that both divide.'],
  ['Three bells ring every 8, 12 and 18 minutes. They ring together at 9:00. When do they next ring together?', ['10:12', '9:38', '10:08', '9:36'], 'The LCM of 8, 12 and 18 is 72 minutes.'],
  ['What is the last digit of 7²²?', ['9', '7', '3', '1'], 'The last digits repeat 7, 9, 3, 1. 22 leaves 2 after groups of 4, so it is the second.'],
  ['10 people all shake hands with each other once. How many handshakes are there?', ['45', '90', '50', '100'], '10 × 9 / 2 = 45. Each handshake belongs to two people.'],
  ['What is the remainder when 2¹⁰ is divided by 7?', ['2', '1', '4', '0'], '2¹⁰ is 1,024, and 7 × 146 = 1,022.'],
  ['A rectangle is 12 cm by 5 cm. How long is its diagonal?', ['13 cm', '17 cm', '10 cm', '15 cm'], '12² + 5² = 169, which is 13².'],
]);

export const REASONING: MockQuestion[] = bank('lr', 'reasoning', [
  /* Series */
  ['What comes next? 2, 6, 12, 20, 30, …', ['42', '40', '36', '44'], 'The steps are 4, 6, 8, 10 and then 12.'],
  ['What comes next? 5, 11, 23, 47, …', ['95', '94', '71', '93'], 'Double the number and add 1.'],
  ['What comes next? 2, 3, 5, 7, 11, …', ['13', '12', '14', '15'], 'These are the prime numbers.'],
  ['What comes next? 1, 1, 2, 3, 5, 8, …', ['13', '11', '12', '16'], 'Each number is the sum of the two before it.'],
  ['What comes next? 100, 96, 87, 71, …', ['46', '50', '55', '41'], 'Take away 4, 9, 16 and then 25: the square numbers.'],
  ['What comes next? 7, 10, 8, 11, 9, 12, …', ['10', '13', '11', '7'], 'Add 3, then take away 2, again and again.'],
  ['Which number does not belong: 8, 27, 64 or 100?', ['100', '8', '27', '64'], 'The others are cubes: 2³, 3³ and 4³.'],
  ['What comes next? A, C, F, J, …', ['O', 'N', 'P', 'M'], 'The steps are 2, 3, 4 and then 5 letters.'],
  ['What comes next? AZ, BY, CX, …', ['DW', 'DV', 'EV', 'DX'], 'The first letter moves forward and the second moves back.'],
  /* Coding */
  ['CAT is written as DBU. How is DOG written?', ['EPH', 'EPG', 'CNF', 'FQI'], 'Each letter moves one place forward.'],
  ['ROAD is written as URDG. How is BUS written?', ['EXV', 'EXU', 'DWU', 'FYW'], 'Each letter moves three places forward.'],
  ['MILK is written as KLIM. How is BREAD written?', ['DAERB', 'DEARB', 'DAREB', 'BDAER'], 'The word is written backwards.'],
  ['If A = 1, B = 2 and so on, CAB is worth 6. What is BAD worth?', ['7', '8', '6', '9'], '2 + 1 + 4 = 7.'],
  /* Family */
  ['Sam is Ava’s brother. Ava is Zoey’s mother. Who is Sam to Zoey?', ['Uncle', 'Father', 'Cousin', 'Brother'], 'A mother’s brother is an uncle.'],
  ['A woman points to a boy and says: “He is the son of my father’s only son.” Who is the boy to her?', ['Nephew', 'Brother', 'Cousin', 'Son'], 'Her father’s only son is her brother, and his son is her nephew.'],
  ['Rosa is the mother of Mia. Mia is the mother of Reed. Who is Rosa to Reed?', ['Grandmother', 'Mother', 'Aunt', 'Sister'], 'The mother of Reed’s mother is Reed’s grandmother.'],
  /* Directions */
  ['You walk 3 km north and then 4 km east. How far are you from the start, in a straight line?', ['5 km', '7 km', '1 km', '12 km'], 'It is a right triangle: 3² + 4² = 5².'],
  ['You face north. You turn right, right again, and then left. Which way do you face?', ['East', 'South', 'West', 'North'], 'North to east, east to south, and left from south is east.'],
  ['You walk 10 m south, turn left and walk 5 m, then turn left and walk 10 m. Where are you now?', ['5 m east of the start', '5 m west of the start', '10 m north of the start', '25 m south of the start'], 'Facing south, left is east. The two 10 m walks cancel out.'],
  /* Clocks and calendars */
  ['What is the angle between the hands of a clock at 3:30?', ['75°', '90°', '105°', '60°'], 'The hour hand is halfway from 3 to 4, at 105°. The minute hand is at 180°.'],
  ['A clock in a mirror seems to show 3:15. What is the real time?', ['8:45', '9:45', '8:15', '3:45'], 'Take the time away from 12:00: 12:00 − 3:15 = 8:45.'],
  ['Today is Wednesday. Which day is it 100 days from now?', ['Friday', 'Thursday', 'Saturday', 'Wednesday'], '100 is 14 weeks and 2 days.'],
  ['1 January 2027 is a Friday. Which day is 1 January 2028?', ['Saturday', 'Friday', 'Sunday', 'Monday'], '2027 has 365 days: 52 weeks and 1 day.'],
  /* Logic */
  ['All poets are readers. All readers are writers. What must be true?', ['All poets are writers', 'All writers are poets', 'All readers are poets', 'No poet is a writer'], 'Poets sit inside readers, and readers sit inside writers.'],
  ['Some cats are pets. All pets are animals. What must be true?', ['Some cats are animals', 'All cats are pets', 'No cat is an animal', 'All animals are pets'], 'The cats that are pets are also animals. Use only what the sentences say.'],
  ['All eagles are birds. No bird is a fish. What must be true?', ['No eagle is a fish', 'Some eagles are fish', 'All birds are eagles', 'Some fish are birds'], 'Eagles sit inside birds, and birds never meet fish.'],
  ['If it rains, the match is cancelled. The match was not cancelled. What must be true?', ['It did not rain', 'It rained', 'It rained a little', 'Nothing can be said'], 'Rain always cancels the match, so there was no rain.'],
  ['“All the lights on floor 2 are off.” This is false. What must be true?', ['At least one light on floor 2 is on', 'All the lights on floor 2 are on', 'The lights on floor 1 are off', 'Exactly one light is on'], 'One light that is on is enough to make “all are off” false.'],
  ['Is the whole number x even? (1) x can be divided by 4. (2) x is more than 10. What do you need?', ['Only statement 1', 'Only statement 2', 'Both statements together', 'Even both are not enough'], 'Every number that 4 divides is even. Statement 2 says nothing about it.'],
  /* Seating and order */
  ['Five friends sit in a row. Ava is in the middle, Mia at the left end and Zoey at the right end. Sam sits next to Mia. Who sits between Ava and Zoey?', ['Reed', 'Sam', 'Mia', 'Nobody'], 'The row is Mia, Sam, Ava, Reed, Zoey.'],
  ['Sam is 12th from the left and 9th from the right in a row. How many people are in the row?', ['20', '21', '19', '22'], '12 + 9 counts Sam twice, so take away 1.'],
  ['In a class of 40, Ava is 15th from the top. What is the place from the bottom?', ['26th', '25th', '24th', '27th'], '40 − 15 + 1 = 26.'],
  ['Mia is taller than Sam. Reed is taller than Mia. Zoey is shorter than Sam. Who is second tallest?', ['Mia', 'Reed', 'Sam', 'Zoey'], 'From tall to short: Reed, Mia, Sam, Zoey.'],
  ['8 seats around a round table are numbered 1 to 8 in order. Which seat is opposite seat 3?', ['7', '5', '6', '8'], 'Opposite is half the table away: 3 + 4 = 7.'],
  /* Puzzles */
  ['5 machines make 5 parts in 5 minutes. How long do 100 machines need for 100 parts?', ['5 minutes', '100 minutes', '20 minutes', '1 minute'], 'One machine makes one part in 5 minutes. All of them work at the same time.'],
  ['A cube is painted on all sides and cut into 27 equal small cubes. How many have no paint?', ['1', '6', '8', '0'], 'Only the cube in the very middle.'],
  ['A cube is painted on all sides and cut into 27 equal small cubes. How many have paint on three sides?', ['8', '12', '6', '1'], 'Those are the corners.'],
  ['In a group of 30, 18 play chess, 15 play football and 5 play both. How many play neither?', ['2', '3', '8', '5'], '18 + 15 − 5 = 28 play at least one.'],
  ['Book is to reading as knife is to…', ['Cutting', 'Kitchen', 'Steel', 'Sharp'], 'The second word is what you do with the first.'],
]);
