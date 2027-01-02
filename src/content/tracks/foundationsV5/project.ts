// Logic Foundations · Final project: Yatri’s Gem Bazaar (keeps the old project id, f-project). The challenge
// tasks, then the old project’s block puzzle and its tested Python command runner.
import type { EditorStep, Lesson, PuzzleStep } from '../../types';
import { LOGIC_PROJECT as OLD } from '../logicFoundations';
import { arrange, bugTask, kit, mcq, pairs, pickCode, predictTask, swipe } from '../placementV5/kit';

const { challenge } = kit('python');
const steps = OLD.steps.filter((s): s is PuzzleStep | EditorStep => s.type === 'puzzle' || s.type === 'editor').map((s) => ({ ...s, kicker: 'FINAL PROJECT · GEM BAZAAR' }));

export const F_PROJECT_V5: Lesson = challenge('f-project', 'Final: Yatri’s Gem Bazaar', { icon: '🏆', name: 'Logic Explorer' }, ['Plan a route with loops and turns', 'Run a list of commands with a loop and if', 'Count gems with variables'], [
  mcq(1, 'Yatri must collect 5 gems in a row. Best plan?', ['A loop that moves and picks 5 times', 'Five programs, one for each pick', 'Random moves until it is done', 'Only turns, with no moves'], 'Move and pick is the pattern, and the loop repeats it.', { hint: 'What does Yatri do again and again?' }),
  mcq(2, 'A list of commands like ["move", "pick", "move"] is run with…', ['A for loop over the list', 'One print for the whole list', 'A single if with no loop', 'A while loop with no list'], 'The loop gives you one command in each round.', { hint: 'There are many commands, and you take them one after the other.' }),
  mcq(3, 'How does the program know which command it has?', ['if / elif on the command', 'It guesses', 'A while True only', 'It doesn’t need to'], 'Each command is compared, and the right branch runs.', { hint: 'If it is “move”, do this. If it is “pick”, do that.' }),
  mcq(4, 'Where should the gem count live?', ['In a variable', 'In the command list', 'In a function name', 'Nowhere'], 'Start at 0, and add 1 on each pick.', { hint: 'The number must be remembered, and it must grow.' }),
  mcq(5, 'An unknown command like "jump" should…', ['Be reported, not crash the program', 'Stop the computer', 'Be ignored silently forever', 'Become a move'], 'The else branch can print “I don’t know jump”.', { hint: 'The user should learn what went wrong, and the program should go on.' }),
  swipe([
    ['A for loop can walk through a list of commands', true, 'One at a time.'],
    ['gems = gems + 1 counts a pick', true, 'Change the box.'],
    ['elif lets the program choose between commands', true, 'One branch.'],
    ['Turning moves Yatri a square', false, 'It changes direction.'],
  ]),
  pairs([['for', 'Each command'], ['if / elif', 'Which command'], ['gems += 1', 'Count'], ['def', 'Your own block']], 'The program’s parts.'),
  pickCode('Which counts the "pick" commands in a list cmds?', ['cmds.count("pick")', 'len(cmds)', 'cmds.pick()', 'count(cmds)'], 'count says how many times this value is in the list.', 'len counts all commands. You want only one kind.'),
  bugTask(['gems = 0', 'for c in ["move", "pick", "pick"]:', '    if c = "pick":', '        gems = gems + 1'], [[3, 'c = "pick"', 'c == "pick"']], '== compares.'),
  predictTask(['x, gems = 0, 0', 'for c in ["move", "pick", "move", "move", "pick"]:', '    if c == "move":', '        x = x + 1', '    elif c == "pick":', '        gems = gems + 1', 'print(x, gems)'], 'What does it print?', ['3 2', '2 3', '5 0', '3 3'], 'Three moves, two picks.'),
  arrange(['gems = 0', 'for c in ["pick", "move", "pick"]:', '    if c == "pick":', '        gems = gems + 1', 'print("Gems:", gems)'], 'start, each command, is it a pick?, count it, print', ['Gems: 2']),
  ...steps,
], 'project');
