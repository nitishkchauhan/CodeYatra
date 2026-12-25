// Writes src/content/storedRuns.json again: what every Python and SQL program in the lessons prints.
// Run `npm run stored-runs` after changing a lesson's code. Needs Python 3 on the computer (takes about 2 minutes).
const { spawnSync } = require('node:child_process');
const r = spawnSync('npx', ['jest', 'src/content/__tests__/storedRuns.test.ts'], { stdio: 'inherit', shell: true, env: { ...process.env, WRITE_STORED_RUNS: '1' } });
process.exit(r.status ?? 1);
