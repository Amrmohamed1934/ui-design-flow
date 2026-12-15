// Baseline:   node check.mjs --work <work> --baseline --cmd "build=npm run build" --cmd "test=npm test"
// Checkpoint: node check.mjs --work <work> [--tokens src/tokens.css ...] [--rtl]
// Prints a short summary. Full command output goes to <work>/logs. Exit 1 = something to fix.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { args, baselineFile, die, git, gitList, goToRoot, load, save, untracked } from './lib.mjs';

const { one, many } = args();
goToRoot();

function run(name, command, label) {
  const r = spawnSync(command, { shell: true, encoding: 'utf8', maxBuffer: 1 << 28 });
  const out = `${r.stdout ?? ''}\n${r.stderr ?? ''}`.replace(/\x1b\[[0-9;]*m/g, '');
  const log = join(one.work, 'logs', `${label}-${name.replace(/[^\w-]/g, '_')}.log`);
  save(log, out);
  const lines = out.split(/\r?\n/).filter(l => l.trim());
  const errors = lines.filter(l => /\b(error|errors|fail|failed|failing|failure)\b/i.test(l)).length;
  return { ok: r.status === 0, errors, log, lines };
}

function dependencies() {
  const deps = {};
  const files = [...gitList('ls-files', '--', 'package.json', '**/package.json')];
  for (const file of files.filter(existsSync)) {
    const json = JSON.parse(readFileSync(file, 'utf8'));
    for (const [name, version] of Object.entries({ ...json.dependencies, ...json.devDependencies }))
      deps[`${file}: ${name}`] = version;
  }
  return deps;
}

if (one.baseline) {
  const dirty = git('status', '--porcelain', '--untracked-files=no').trim();
  if (dirty) die(`Tracked files have uncommitted changes. A rollback would lose them, so resolve these first:\n${dirty}`);
  const commands = {};
  const before = untracked();
  for (const entry of many.cmd ?? []) {
    const at = String(entry).indexOf('=');
    if (at < 1) die(`--cmd must look like name=command, got: ${entry}`);
    const name = entry.slice(0, at), command = entry.slice(at + 1);
    const { ok, errors } = run(name, command, 'baseline');
    commands[name] = { command, ok, errors };
    console.log(`${ok ? 'pass' : `FAIL (pre-existing, ${errors} error lines)`}  ${name}`);
  }
  save(baselineFile(one.work), { commands, dependencies: dependencies(), untracked: [...new Set([...before, ...untracked()])] });
  console.log(`Baseline saved to ${baselineFile(one.work)}`);
  process.exit(0);
}

const base = load(baselineFile(one.work), 'Run check.mjs --baseline first.');
const tokens = new Set((many.tokens ?? []).map(t => String(t).replaceAll('\\', '/').replace(/^\.\//, '')));
let bad = false;

// Scope: what this phase touched since the last commit.
const added = untracked().filter(f => !base.untracked.includes(f));
const changed = [...new Set([...gitList('diff', 'HEAD', '--name-only', '--diff-filter=d'), ...added])];
const deleted = gitList('diff', 'HEAD', '--name-only', '--diff-filter=D');
console.log(`Changed ${changed.length} files (${added.length} new), deleted ${deleted.length}.`);
for (const f of changed.slice(0, 40)) console.log(`  ${added.includes(f) ? 'new ' : ''}${f}`);
if (changed.length > 40) console.log(`  ... ${changed.length - 40} more`);
for (const f of deleted.slice(0, 20)) console.log(`  deleted ${f}`);

// Hygiene: added lines only, so old code is not reported.
const rules = [
  ['raw color', /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b(?![\w-])|\b(?:rgba?|hsla?|oklch|oklab|lch|lab)\(\s*[\d.]/i],
  ['arbitrary value', /\b(?:p|m|gap|text|rounded|shadow|w|h)[a-z]?-\[\d[^\]]*\]/],
  ['inline style', /\sstyle=(?:"|'|\{\{)/],
];
if (one.rtl) rules.push(['physical direction',
  /(?:margin|padding|border)-(?:left|right)\b|(?:^|[\s;{])(?:left|right)\s*:|(?:text-align|float)\s*:\s*(?:left|right)|(?:^|[\s"'`:])-?(?:ml|mr|pl|pr|left|right)-[\w[]|(?:^|[\s"'`:])(?:text|float)-(?:left|right)\b/]);
const ui = /\.(css|scss|sass|less|html?|[cm]?jsx?|[cm]?tsx?|vue|svelte|astro|php|erb|twig|hbs)$/i;

function addedLines(file) {
  if (added.includes(file)) return readFileSync(file, 'utf8').split(/\r?\n/).map((text, i) => [i + 1, text]);
  const out = []; let n = 0;
  for (const l of git('diff', 'HEAD', '-U0', '--no-color', '--no-ext-diff', '--', file).split('\n')) {
    const hunk = l.match(/^@@ -\S+ \+(\d+)/);
    if (hunk) n = Number(hunk[1]);
    else if (n && l.startsWith('+')) out.push([n++, l.slice(1)]);
  }
  return out;
}
const found = {};
for (const file of changed.filter(f => ui.test(f) && !tokens.has(f)))
  for (const [n, text] of addedLines(file))
    for (const [name, pattern] of rules)
      if (pattern.test(text)) (found[name] ??= []).push(`${file}:${n}  ${text.trim().slice(0, 90)}`);
for (const [name, hits] of Object.entries(found)) {
  bad = true;
  console.log(`\n${name}: ${hits.length}`);
  hits.slice(0, 10).forEach(h => console.log(`  ${h}`));
  if (hits.length > 10) console.log(`  ... ${hits.length - 10} more`);
}

const now = dependencies();
const newDeps = Object.keys(now).filter(d => !(d in base.dependencies));
if (newDeps.length) console.log(`\nNew dependencies, each needs a reason: ${newDeps.join(', ')}`);

console.log('');
for (const [name, was] of Object.entries(base.commands)) {
  const r = run(name, was.command, 'check');
  if (r.ok) console.log(`pass  ${name}`);
  else if (!was.ok && r.errors <= was.errors) console.log(`still failing as in the baseline  ${name}`);
  else {
    bad = true;
    console.log(`FAIL  ${name}${was.ok ? '' : ` (error lines ${was.errors} -> ${r.errors})`}, full log: ${r.log}`);
    r.lines.slice(-25).forEach(l => console.log(`  ${l.slice(0, 200)}`));
  }
}
console.log(bad ? '\nRESULT: fix the items above, then run this again.' : '\nRESULT: clean.');
process.exit(bad ? 1 : 0);
