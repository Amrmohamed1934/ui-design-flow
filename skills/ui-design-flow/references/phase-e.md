# Phase E: Browser verification

Preferred for anything beyond the scripts: `webapp-testing` (Playwright). Otherwise use any available browser or screenshot tool.

1. Rebuild if a production build is being measured, and start the app the same way as in 0.6.
2. Run `capture.mjs` with the arguments from 0.6 and `--set after`. It saves the screenshots, checks overflow, clipped text, touch targets, contrast, labels, images and console errors, compares them with the baseline, and writes `<work>/screenshots/COMPARE.md`.
3. Fix what it found. Findings are leads, not verdicts: contrast over images and gradients is not measured, and a deliberate horizontal scroller is fine.
4. Open the screenshots that matter, not all of them: every in-scope page at 390px and 1440px in one theme, each page with findings, and one page per layout in the other theme. With more than six pages that share a layout, one page per layout is enough. Look for overlapping elements, broken grids, unreadable contrast, misaligned controls and weak hierarchy. With `rtl: yes`, use the Phase E list in `rtl.md` and open every RTL page. State in the report how many were opened and how many were only checked by script.
5. Walk the main tasks again (see "After the review, and in Phase E" in `ux.md`).
6. Performance: run `perf.mjs` with the arguments from 0.6 and `--set after` (add `--font-budget 300` when Latin and Arabic faces both load). It flags a score more than 5 points down, LCP more than 10% worse, JS or CSS more than 10% and 10 KB larger, CLS above 0.1 and worse than before, and fonts over budget. Fix each regression.
7. If anything that renders changed after step 2, run `capture.mjs --set after` again and open the affected screenshots. If that leads to another fix, measure the affected pages once more.
8. After the last capture, fill in the last column of `COMPARE.md`: a short note on what changed. Every `--set after` run writes that file anew.

## Performance targets

Not getting worse is the minimum, not the goal. On every measured page the targets are LCP at or under 2.5 s, CLS at or under 0.1 and TBT at or under 200 ms, even when the baseline already missed them. For each miss, find the cause first (Lighthouse names the LCP element and what delays it), then fix what is inside the scope. If the cause is outside it, such as the shared layout, a third-party script or the server, do not touch it: report the cause and the change that would fix it.

Usual causes and fixes: unsubsetted or too many font files; large unoptimized images (use modern formats, explicit dimensions, lazy-load below the fold); animation or UI libraries imported whole (import only what is used, or replace with CSS); animating layout properties (animate `transform` and `opacity` only); layout shift from late-loading fonts or images. Fix, rebuild if a production build is being measured, re-measure, at most two rounds. What remains goes in the report with the numbers.

Then run the Checkpoint. If it changes anything that renders, repeat step 7 before committing, so the `after/` screenshots show the committed code. If no browser tool is available, say so in the report. Do not claim visual verification that did not happen.
