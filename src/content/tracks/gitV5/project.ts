// Git · Final project: a clean-history checker (keeps the old project id, git-project). The challenge tasks, then
// the two tested coding steps from before: a commit-message checker and release notes from a branch’s history.
import type { EditorStep, Lesson } from '../../types';
import { GIT_PROJECT as OLD } from '../git';
import { arrange, bugTask, CAFE_REPO, challenge, mcq, pairs, pickCode, swipe, xray } from './kit';

const steps = OLD.steps.filter((s): s is EditorStep => s.type === 'editor').map((s, i, all) => ({ ...s, kicker: `FINAL PROJECT · STEP ${i + 1} OF ${all.length}` }));

export const GIT_PROJECT: Lesson = challenge('git-project', 'Final: a clean-history checker', { icon: '🏆', name: 'Git Pro' }, ['Practise the whole branch, commit, merge and push workflow', 'Write a commit message checker like teams run automatically', 'Turn a branch’s history into release notes'], [
  mcq(1, 'What is the first step for a new task?', ['git switch -c feature/task', 'git push --force origin', 'git reset --hard main', 'git commit -m "feature"'], 'Every task gets its own branch, with a clear name.', { mono: true, hint: 'Keep main clean from the start.' }),
  mcq(2, 'Which message follows good practice?', ['Add opening hours to the footer', 'Fixed stuff and a few other things', 'WIP, do not look at this yet!!!', 'Changes from Tuesday afternoon'], '“Add …” is short and clear, and everyone understands it later.', { hint: 'It should say what the commit does, like an order.' }),
  mcq(3, 'How does finished work reach main on a team?', ['Through a reviewed pull request', 'git push --force to main', 'Emailing the files', 'git stash'], 'In the pull request the team reads the changes before they go into main.', { hint: 'Another person should look at it first.' }),
  mcq(4, 'A pushed commit broke the site. Which is safe?', ['git revert id', 'git reset --hard', 'git commit --amend', 'Delete the branch'], 'revert adds a commit that undoes the bad one.', { mono: true, hint: 'Others have it already, so do not change the history.' }),
  mcq(5, 'Which keeps secrets out of the repository?', ['.gitignore with .env in it', 'A private branch for .env', 'git stash before each push', 'A long, secret file name'], '.env stays on your computer, and the server gets its values as environment variables.', { hint: 'Git must not even see the file.' }),
  swipe([
    ['Small, focused commits make history easy to read', true, 'One idea each.'],
    ['A first line of about 50 characters is a common guideline', true, 'Then a blank line.'],
    ['Force-pushing main is a normal part of the workflow', false, 'Never on shared branches.'],
    ['Tags can mark each release', true, 'v1.0, v1.1…'],
  ]),
  pairs([['switch -c', 'Start a task'], ['commit -m', 'Save with a reason'], ['push -u', 'Share the branch'], ['merge', 'Bring it into main']], 'The workflow.'),
  pickCode('Which sequence finishes a task correctly?', ['git add . && git commit -m "Add hours" && git push -u origin feature/hours', 'git push --force && git add . && git commit -m "Add hours"', 'git commit -m "Add hours" && git reset --hard && git push', 'git add . && git stash && git push -u origin feature/hours'], 'Stage, commit, and push the branch. --force and --hard are not part of normal work.', 'Choose, save, and then send.'),
  bugTask(['git switch main', 'git commit -am "stuff"', 'git push --force'], [[1, 'git switch main', 'git switch -c feature/hours'], [2, '"stuff"', '"Add opening hours"'], [3, 'git push --force', 'git push -u origin feature/hours']], 'Branch, write a clear message, push the branch for review.'),
  xray('<div class="c">$ git log --oneline</div><div class="m">3f2a1bc (HEAD -> main) Merge branch \'feature/hours\'</div><div class="f">9e8d7c6 Add opening hours</div>', [
    ['.m', 'Two lines of work joined', 'git merge feature/hours', ['git merge feature/hours', 'git commit -m "Add opening hours"', 'git tag v1.0']],
    ['.f', 'The work itself', 'git commit -m "Add opening hours"', ['git merge feature/hours', 'git commit -m "Add opening hours"', 'git tag v1.0']],
  ]),
  arrange(['git switch -c feature/hours', 'echo "Open 8 to 9" > hours.txt', 'git add hours.txt', 'git commit -m "Add opening hours"', 'git switch main', 'git merge feature/hours'], 'branch, change, stage, commit, back to main, merge', { repo: CAFE_REPO }),
  ...steps,
], 'project');
