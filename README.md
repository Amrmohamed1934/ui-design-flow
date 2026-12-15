<img src="assets/cover.svg" width="100%" alt="One web page moving through setup and phases A to E, with a stop between B and C where you decide">

# UI Design Flow

A Claude Code plugin that designs, redesigns or polishes a web UI from start to finish. It walks the main tasks as a first-time visitor, builds the design system, gives the page a direction, critiques it, audits it and checks it in a real browser. It works on its own branch and never pushes or merges.

It pauses once. After phase B you see the new direction and a numbered list of UX changes and cuts. You answer with something like "2, 5 and 6", and it finishes the job.

## Install

In Claude Code:

```
/plugin marketplace add Amrmohamed1934/ui-design-flow
```

```
/plugin install ui-design-flow@ui-design-flow
```

While this repository is private, you need a GitHub account with access to it.

## Use

Run it inside the project and say what you want:

```
/ui-design-flow:ui-design-flow redesign the pricing page, keep our logo and colors
```

You can also name a reference, a mode, or both:

```
/ui-design-flow:ui-design-flow light mode, /about only, in the spirit of Linear
```

If something is missing, such as the audience or how to start the dev server, it asks once at the beginning.

## What happens

| Step | What it does | What you get |
|---|---|---|
| **Setup** | Reads the project, creates a branch, records tests, screenshots and speed | A baseline to compare against |
| **UX walkthrough** | Does the main tasks in the browser and notes where a visitor gets stuck | Findings with severity, and steps per task |
| **A. Design system** | Defines color, type, spacing, radius and motion, then wires them into the code | `design-system/MASTER.md` |
| **B. Direction** | Finds the one idea that makes this UI recognizable and applies it | `design-system/DIRECTION.md` |
| **Your review** | Shows screenshots and a numbered list of UX changes and cuts | Only what you approve is applied |
| **C. Critique** | Scores the pages, fixes the defects, checks they do not copy the reference | A polished UI |
| **D. Audit** | Checks keyboard use, semantics, forms, touch, contrast, motion and RTL | High and medium findings fixed |
| **E. Browser** | Checks every page at 390 and 1440 px, walks the tasks again and measures speed again | Before and after, side by side |

Every phase ends with the same checkpoint: scope, tokens, dependencies, tests, commit. A phase that breaks something and cannot be fixed is rolled back, including the files it created.

## Two modes

| | Light | Full |
|---|---|---|
| **For** | One or two existing pages with an identity already in place | New builds, three or more pages, or no usable identity |
| **Your brand** | Stays, and is recorded as tokens | Built with you, within your constraints |
| **Helper skills** | Uses what you already have | Installs the missing ones |

It picks the mode and tells you. Your choice always wins.

## What it holds itself to

- **Clear before clever.** A shape that needs explaining is removed.
- **Your content is yours.** Features, routes and copy stay as they are, apart from the changes you approve.
- **UX without invented evidence.** The walkthrough is an expert review, not a test with real users, and the report says so.
- **Fast, not just "no slower".** The targets are LCP within 2.5 s, CLS within 0.1 and TBT within 200 ms. A missed target is reported with its cause.
- **Arabic is designed, not mirrored.** Real Arabic typefaces, proper line height, no letter-spacing, logical CSS properties and correct mixed-direction text.
- **A clean repository.** Screenshots and reports stay outside your project.
- **Honest reporting.** Whatever was not verified is listed as not verified.

## References it can draw on

Apple, Stripe, Linear, Vercel, Airbnb, Figma, Notion and Framer, each reduced to the principles that make it work. One leads, and a second can lend a single trait. Lusion and Locomotive are there for 3D and scroll-driven work, only when you ask for them.

The flow borrows principles, never logos, artwork, copy or exact layouts. These names belong to their owners, who are not affiliated with this project.

## Good to know

- **It installs other tools.** In Full mode it installs missing helper skills without asking again: `ui-ux-pro-max`, `impeccable`, `web-design-guidelines`, `frontend-design` and `webapp-testing`. It also runs Lighthouse and installs Playwright in a work folder outside your project. Every version is pinned and only changes when someone edits the file. The exact sources are in [setup.md](skills/ui-design-flow/references/setup.md).
- **It commits, but only on its own branch** (`ui-design-flow/<date>`). Merging is up to you. Uncommitted changes become the first commit on that branch, unless you say otherwise, and the report tells you how to bring them back.
- **It needs Node 18 or newer, and git.** The checks are small scripts with no dependencies of their own.
- **It can run without stopping.** Tell it so, and the suggested changes go in the final report instead of being applied.

## What is inside

```
.claude-plugin/
  plugin.json          plugin details
  marketplace.json     makes the repository installable
skills/ui-design-flow/
  SKILL.md             the order, the modes and the rules that always hold
  references/          one file per step, read only when that step starts
  scripts/             checkpoint, rollback, screenshots and speed
assets/cover.svg
```

To change how it behaves, edit `SKILL.md` or the file of the step in `references/`, and raise `version` in `plugin.json`.

<div dir="rtl">

## بالعربية

إضافة لـ Claude Code تصمّم واجهات الويب أو تعيد تصميمها من البداية إلى النهاية: تجربة المهام الأساسية كزائر جديد، ثم نظام التصميم، ثم الاتجاه البصري، ثم النقد والتحسين، ثم التدقيق، ثم الفحص في المتصفح.

تتوقف مرة واحدة فقط لتعرض عليك الاتجاه الجديد وقائمة مرقّمة بتحسينات تجربة الاستخدام وما يمكن حذفه، ولا تنفّذ منها شيئًا دون موافقتك. وتدعم العربية دعمًا كاملًا: الخطوط، والمسافات، واتجاه الصفحة، والنصوص المختلطة.

للتثبيت، نفّذ أمري قسم Install أعلاه داخل Claude Code.

</div>
