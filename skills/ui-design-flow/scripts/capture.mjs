// node capture.mjs --work <work> --set before|after --url http://localhost:3000 --pages "home=,ar-home=ar"
//   [--themes light,dark] [--dark-attr class=dark | data-theme=dark] [--storage state.json]
// Needs playwright in <work>/tools. Uses installed Chrome or Edge when Playwright's Chromium is missing.
// Saves screenshots, checks the DOM, and prints which images are worth opening.
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { args, die, save } from './lib.mjs';
import { pageList } from './pages.mjs';

const { one } = args();
if (!['before', 'after'].includes(one.set)) die('--set must be before or after');
let chromium;
try { ({ chromium } = createRequire(join(one.work, 'tools/package.json'))('playwright')); }
catch { die('playwright is not installed in <work>/tools.'); }

let browser;
for (const channel of [undefined, 'chrome', 'msedge'])
  try { browser = await chromium.launch({ channel }); break; } catch { /* try the next one */ }
if (!browser) die('No browser. Run: npx --prefix <work>/tools playwright install chromium');

// Runs in the page. Returns { check: [descriptions] }.
function inspect(mobile) {
  const out = {};
  const add = (k, v) => { (out[k] ??= []).includes(v) || out[k].push(v); };
  const label = e => `${e.tagName.toLowerCase()}${e.id ? `#${e.id}` : ''}${typeof e.className === 'string' && e.className.trim() ? `.${e.className.trim().split(/\s+/).slice(0, 2).join('.')}` : ''} "${(e.innerText || e.getAttribute('aria-label') || e.getAttribute('name') || '').trim().replace(/\s+/g, ' ').slice(0, 30)}"`;
  const visible = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && Number(s.opacity) > 0; };
  const root = document.documentElement, width = root.clientWidth;
  const all = [...document.body.querySelectorAll('*')].filter(visible);

  if (root.scrollWidth > width + 1) {
    add('page scrolls sideways', `${root.scrollWidth}px in ${width}px`);
    all.filter(e => { const r = e.getBoundingClientRect(); return r.right > width + 1 || r.left < -1; })
      .slice(0, 5).forEach(e => add('page scrolls sideways', label(e)));
  }
  for (const e of all) {
    const s = getComputedStyle(e);
    const ownText = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (ownText && /hidden|clip/.test(s.overflowX) && s.textOverflow !== 'ellipsis' && e.scrollWidth > e.clientWidth + 2) add('clipped text', label(e));
    if (ownText && e.children.length === 0 && !/\s/.test(e.textContent.trim())) {
      const range = document.createRange(); range.selectNodeContents(e);
      const tops = [...range.getClientRects()].map(r => r.top);
      if (Math.max(...tops) - Math.min(...tops) > parseFloat(s.fontSize)) add('word broken over lines', label(e));
    }
    if (mobile && e.matches('button,a[href],input:not([type=hidden]),select,textarea,[role=button]') && !(e.tagName === 'A' && s.display === 'inline')) {
      const box = (e.matches('input[type=checkbox],input[type=radio]') && e.closest('label') || e).getBoundingClientRect();
      if (box.width < 43.5 || box.height < 43.5) add('touch target under 44px', `${label(e)} ${Math.round(box.width)}x${Math.round(box.height)}`);
    }
    if (ownText) { const c = contrast(e, s); if (c) add('low contrast', `${label(e)} ${c}`); }
  }
  for (const i of document.images) {
    if (!i.hasAttribute('alt')) add('image without alt', i.src.slice(-60));
    if (i.complete && !i.naturalWidth) add('broken image', i.src.slice(-60));
  }
  for (const e of document.querySelectorAll('input:not([type=hidden]):not([type=submit]):not([type=button]),select,textarea'))
    if (!e.labels?.length && !e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby')) add('field without label', label(e));
  const h1 = document.querySelectorAll('h1').length;
  if (h1 !== 1) add('h1 count', String(h1));
  if (!root.lang) add('missing lang on html', 'html');
  const text = document.body.innerText, count = re => (text.match(re) ?? []).length;
  if (count(/[\u0600-\u06FF]/g) > count(/[a-z]/gi) && root.dir !== 'rtl') add('Arabic page without dir=rtl', 'html');
  for (const e of document.querySelectorAll('[onclick]'))
    if (!e.matches('a[href],button,input,select,textarea,label,summary,[role=button][tabindex],[role=link][tabindex]')) add('clickable but not a button or link', label(e));
  return out;

  function rgba(color) {
    const c = (window.__udf ??= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true }));
    c.clearRect(0, 0, 1, 1); c.fillStyle = color; c.fillRect(0, 0, 1, 1);
    const d = c.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255];
  }
  function contrast(e, s) {
    const fg = rgba(s.color); let bg = [255, 255, 255, 1];
    if (fg[3] < 1) return null;
    for (let p = e; p; p = p.parentElement) {
      const ps = getComputedStyle(p);
      if (ps.backgroundImage !== 'none' || Number(ps.opacity) < 1) return null; // cannot be judged from styles
      const b = rgba(ps.backgroundColor);
      if (b[3] === 1) { bg = b; break; }
      if (b[3] > 0) return null;
      if (!p.parentElement && matchMedia('(prefers-color-scheme: dark)').matches) return null; // canvas color unknown
    }
    const lum = ([r, g, b]) => [r, g, b].map(v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
      .reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0);
    const [hi, lo] = [lum(fg), lum(bg)].sort((a, b) => b - a), ratio = (hi + 0.05) / (lo + 0.05);
    const size = parseFloat(s.fontSize), large = size >= 24 || (size >= 18.66 && Number(s.fontWeight) >= 700);
    return ratio < (large ? 3 : 4.5) ? `${ratio.toFixed(2)}:1` : null;
  }
}

const shots = join(one.work, 'screenshots', one.set);
mkdirSync(shots, { recursive: true });
const themes = String(one.themes ?? 'light').split(',');
const report = {};
for (const theme of themes) for (const width of [390, 1440]) {
  const context = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 900 }, colorScheme: theme,
    reducedMotion: 'reduce', ...(one.storage ? { storageState: one.storage } : {}) });
  if (theme === 'dark' && typeof one['dark-attr'] === 'string') {
    const [attr, value] = one['dark-attr'].split('=');
    await context.addInitScript(([a, v]) => document.addEventListener('DOMContentLoaded', () =>
      a === 'class' ? document.documentElement.classList.add(v) : document.documentElement.setAttribute(a, v)), [attr, value]);
  }
  for (const { name, url } of pageList(one)) {
    const key = `${name}-${width}-${theme}`, issues = {}, page = await context.newPage();
    const note = (k, v) => { (issues[k] ??= []).push(String(v).slice(0, 160)); };
    page.on('pageerror', e => note('script error', e.message));
    page.on('console', m => m.type() === 'error' && note('console error', `${m.text()} ${m.location().url ?? ''}`));
    try {
      const response = await page.goto(url, { waitUntil: 'load', timeout: 45000 });
      if (response && response.status() >= 400) note('http status', response.status());
      await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
      // Scroll through once so lazy images and reveal effects are in the picture.
      await page.evaluate(async () => {
        for (let y = 0; y < Math.min(document.body.scrollHeight, 30000); y += innerHeight) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); }
        scrollTo(0, 0); await document.fonts.ready;
      });
      await page.waitForTimeout(150);
      await page.screenshot({ path: join(shots, `${key}.png`), fullPage: true });
      Object.assign(issues, await page.evaluate(inspect, width === 390));
    } catch (e) { note('not captured', e.message.split('\n')[0]); }
    report[key] = issues;
    await page.close();
  }
  await context.close();
}
await browser.close();
save(join(one.work, 'checks', `${one.set}.json`), report);

const beforeFile = join(one.work, 'checks/before.json');
const before = one.set === 'after' && existsSync(beforeFile) ? JSON.parse(readFileSync(beforeFile, 'utf8')) : null;
const open = [], seen = new Map();
for (const [key, issues] of Object.entries(report)) {
  const kinds = Object.entries(issues);
  if (!kinds.length) continue;
  open.push(`${key}.png`);
  const same = JSON.stringify(issues);
  if (seen.has(same)) { console.log(`\n${key}: same findings as ${seen.get(same)}`); continue; }
  seen.set(same, key);
  if (!before) { console.log(`${key}: ${kinds.map(([kind, hits]) => `${kind} ${hits.length}`).join(', ')}`); continue; }
  console.log(`\n${key}`);
  for (const [kind, hits] of kinds) {
    const was = before?.[key]?.[kind]?.length;
    console.log(`  ${kind}: ${hits.length}${before ? ` (before: ${was ?? 0})` : ''}`);
    hits.slice(0, 4).forEach(h => console.log(`    ${h}`));
  }
}
const total = Object.keys(report).length;
console.log(`\n${total} screenshots in ${shots}. ${open.length} with findings. Full list: ${join(one.work, 'checks', `${one.set}.json`)}`);
if (one.set === 'after') {
  const rows = Object.keys(report).map(k => `| ${k} | ![before](before/${k}.png) | ![after](after/${k}.png) |  |`);
  save(join(one.work, 'screenshots/COMPARE.md'), `| Page | Before | After | What changed |\n|---|---|---|---|\n${rows.join('\n')}\n`);
}
process.exit(Object.values(report).some(i => i['not captured']) ? 1 : 0);
