# UX walkthrough

Run after the baseline and before Phase A, so that the design serves the task and not the other way round. This is an expert review, not research with real users. Say so in the report, and never invent user quotes, personas with made-up data, or conversion numbers.

## 1. Walk the main tasks

Take the one to three tasks from 0.3. Do each one in the browser at 390px as a first-time visitor, then look at it once at 1440px. Use test data only. Stop before anything irreversible or external: a real payment, a real message, a deletion.

For each task record the start page, each screen and action in order, the number of steps, and where you hesitated, went back or got stuck. If a task cannot be walked (no login, no seed data), read it from the code and mark it **not walked**.

## 2. Look for problems

- **Clarity**: can a visitor tell what this is, what they get and what to do next, without scrolling?
- **Path**: is the main action on every screen of the task obvious and single? Any step, field or choice that could go, be merged, be defaulted or come later?
- **Finding things**: do menu and link names match what is behind them? Is it clear where you are and how to go back?
- **Forms**: only necessary fields, sensible order, the right keyboard, requirements shown before the error, input kept after an error.
- **Feedback**: does every action answer at once? Are loading, success, empty, error and no-permission states present, and does each say what to do next?
- **Recovery**: undo or confirm for what cannot be reversed. No dead ends, including 404 and zero search results.
- **Trust**: price, commitment, and what happens after the click are visible before the click. No pre-ticked extras, fake urgency or hidden ways out, and never propose any.
- **Wording**: buttons say what they do; no internal terms; the same thing has the same name everywhere.

## 3. Write `<work>/ux.md`

One line per finding: task and screen, what happens, what it costs the visitor, the proposed change, and:
- **Severity**: high (blocks the task or misleads), medium (slows or confuses), low.
- **Type**: **presentation** (order of emphasis, grouping, size, spacing, visibility, styling of an existing state) or **needs approval** (anything that changes steps, fields, navigation, routes, wording, behavior, or adds a state that does not exist).

Presentation findings are fixed in Phases B and C. The rest wait for the numbered list in the Phase B review. Never apply one because it seems obviously right. A problem that needs new backend work or a product decision is reported, not proposed as part of this flow.

There is no checkpoint and no commit here: this step changes no code.

## Light mode

Walk only the part of a task that passes through the pages in scope.

## New builds

Before implementing the features, write the plan in `<work>/ux.md`: the tasks, the shortest sensible sequence of screens for each, the one main action per screen, and the loading, empty, error and success state of each screen. Build to that plan. After the baseline, walk the result as above; until the Phase B review the plan is yours, so fix what contradicts it without asking.

## After the review, and in Phase E

Phase E walks the same tasks again, the same way. Record the steps before and after and any finding still open. A task that got longer or harder is a defect to fix, even if the page looks better.
