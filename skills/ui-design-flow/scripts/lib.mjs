import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

// --key value pairs; a repeated key becomes a list in `many`.
export function args(argv = process.argv.slice(2)) {
  const one = {}, many = {};
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) die(`Unexpected argument: ${argv[i]}`);
    const key = argv[i].slice(2);
    const next = argv[i + 1];
    const value = next === undefined || next.startsWith('--') ? true : argv[++i];
    one[key] = value;
    (many[key] ??= []).push(value);
  }
  if (typeof one.work !== 'string') die('Missing --work <work folder>');
  one.work = resolve(one.work);
  return { one, many };
}

export function die(message) {
  console.error(message);
  process.exit(2);
}

export const git = (...a) =>
  execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });

export const gitList = (...a) => git(...a, '-z').split('\0').filter(Boolean);

export function goToRoot() {
  try { process.chdir(git('rev-parse', '--show-toplevel').trim()); }
  catch { die('Not inside a git repository.'); }
}

export const untracked = () => gitList('ls-files', '--others', '--exclude-standard');

export function save(file, data) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, typeof data === 'string' ? data : JSON.stringify(data, null, 2));
}

export function load(file, hint) {
  if (!existsSync(file)) die(`Missing ${file}. ${hint}`);
  return JSON.parse(readFileSync(file, 'utf8'));
}

export const baselineFile = work => join(work, 'baseline.json');
