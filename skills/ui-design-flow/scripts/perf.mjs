// node perf.mjs --work <work> --set before|after --url http://localhost:3000 --pages "home=,about=about"
// Needs lighthouse in <work>/tools. Writes <work>/perf/<set>.json and compares "after" with "before".
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { args, die, load, save } from './lib.mjs';
import { pageList } from './pages.mjs';

const { one } = args();
if (!['before', 'after'].includes(one.set)) die('--set must be before or after');
const cli = join(one.work, 'tools/node_modules/lighthouse/cli/index.js');
if (!existsSync(cli)) die('lighthouse is not installed in <work>/tools.');
const dir = join(one.work, 'perf');
mkdirSync(dir, { recursive: true });

const injected = /^https?:\/\/[^/]*\.kaspersky-labs\.com\//i;
let injectedSeen = false;
const result = {};
for (const { name, url } of pageList(one)) {
  const raw = join(dir, `${one.set}-${name}.raw.json`);
  rmSync(raw, { force: true });
  const r = spawnSync(process.execPath, [cli, url, '--only-categories=performance', '--output=json',
    `--output-path=${raw}`, '--quiet', '--chrome-flags=--headless=new'], { encoding: 'utf8', maxBuffer: 1 << 28 });
  // On Windows Lighthouse can exit with an error while cleaning up after a good report, so trust the file.
  if (!existsSync(raw)) { console.log(`${name}: not measured. ${(r.stderr ?? '').split('\n').find(l => /error/i.test(l))?.trim() ?? 'No report was written.'}`); continue; }
  const { categories, audits, runtimeError } = JSON.parse(readFileSync(raw, 'utf8'));
  if (runtimeError) { console.log(`${name}: not measured. ${runtimeError.message}`); continue; }
  // Antivirus web protection can inject its own script into every http page. It is not the project's.
  const requests = audits['network-requests']?.details?.items ?? [];
  const own = requests.filter(i => !injected.test(i.url));
  if (own.length < requests.length) injectedSeen = true;
  const size = type => Math.round(own.filter(i => i.resourceType === type).reduce((s, i) => s + (i.transferSize ?? 0), 0) / 1024);
  result[name] = {
    score: Math.round(categories.performance.score * 100),
    lcp: Math.round(audits['largest-contentful-paint'].numericValue),
    cls: Number(audits['cumulative-layout-shift'].numericValue.toFixed(3)),
    tbt: Math.round(audits['total-blocking-time'].numericValue),
    jsKb: size('Script'), cssKb: size('Stylesheet'), fontKb: size('Font'),
  };
}
if (!Object.keys(result).length) die('No page could be measured.');
save(join(dir, `${one.set}.json`), result);

const before = one.set === 'after' ? load(join(dir, 'before.json'), 'Measure the baseline first.') : {};
const fontBudget = Number(one['font-budget'] ?? 200);
let bad = false;
for (const [name, a] of Object.entries(result)) {
  const b = before[name], issues = [];
  if (b) {
    if (b.score - a.score > 5) issues.push(`score ${b.score} -> ${a.score}`);
    if (a.lcp > b.lcp * 1.1) issues.push(`LCP ${b.lcp} -> ${a.lcp} ms`);
    if (a.cls > 0.1 && a.cls > b.cls) issues.push(`CLS ${b.cls} -> ${a.cls}`);
    for (const k of ['jsKb', 'cssKb']) if (a[k] > b[k] * 1.1 && a[k] - b[k] > 10) issues.push(`${k} ${b[k]} -> ${a[k]}`);
    if (a.fontKb > fontBudget) issues.push(`fonts ${a.fontKb} KB, budget ${fontBudget}`);
  }
  const missed = [a.lcp > 2500 && 'LCP', a.cls > 0.1 && 'CLS', a.tbt > 200 && 'TBT'].filter(Boolean);
  console.log(`${name}: ${Object.entries(a).map(([k, v]) => `${k} ${v}`).join(', ')}`);
  if (issues.length) { bad = true; console.log(`  REGRESSION: ${issues.join('; ')}`); }
  if (missed.length) console.log(`  target missed: ${missed.join(', ')} (details: ${join(dir, `${one.set}-${name}.raw.json`)})`);
}
if (injectedSeen) console.log('Note: antivirus software injects a script into these pages. It is left out of the sizes, but score, LCP and TBT include it.');
process.exit(bad ? 1 : 0);
