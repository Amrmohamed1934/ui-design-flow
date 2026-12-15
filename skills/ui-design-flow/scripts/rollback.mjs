// node rollback.mjs --work <work>
// Returns to the last commit and removes files this phase created. Files the user
// already had untracked at the baseline are kept.
import { rmSync } from 'node:fs';
import { args, baselineFile, die, git, goToRoot, load, untracked } from './lib.mjs';

const { one } = args();
goToRoot();
const branch = git('branch', '--show-current').trim();
if (!branch.startsWith('ui-design-flow/')) die(`Refusing: on "${branch}", not on a ui-design-flow/ branch.`);
const base = load(baselineFile(one.work), 'Without it there is no list of the user\'s own files, so nothing was changed.');

git('restore', '--source=HEAD', '--staged', '--worktree', '.');
const created = untracked().filter(f => !base.untracked.includes(f));
for (const file of created) {
  // A trailing slash is a nested repository: never delete one.
  if (file.endsWith('/')) console.log(`Left alone (nested repository): ${file}`);
  else { rmSync(file); console.log(`Removed ${file}`); }
}
console.log(`Back at ${git('log', '-1', '--format=%h %s').trim()}`);
console.log('If dependencies had changed, reinstall from the lockfile. Then run check.mjs.');
