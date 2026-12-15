# Final report

Keep it short:
- Branch name, the list of phase commits, and how to undo: `git checkout <original-branch>` to leave it, or `git revert`/`git reset` to a specific phase commit. If there is a `wip` commit, say that the user's earlier uncommitted changes are in it, and that `git cherry-pick --no-commit <wip-commit>` on `<original-branch>` brings them back as uncommitted changes. Do not merge; the user decides.
- Mode used (Light or Full), the brief, and any assumptions or defaults taken.
- Archetype used (primary, and secondary if any), whether the user chose it or the selection rule did, and which of its principles were met, partly met or left out.
- What was installed and at which pinned version, and any install that failed.
- Per phase: which skill or fallback ran, and the key outcome (scores before and after, audit counts by severity, screenshot issues found and fixed).
- Regression check: baseline versus final for build, lint, typecheck and tests.
- UX: each main task with its steps before and after, what was fixed, what is still open, and that this was an expert walkthrough and not a test with users.
- Review outcome: what the user approved, what was applied, and any "Suggested, not applied".
- Screenshots: how many were opened and how many were only checked by script. Path to `COMPARE.md` and to the work folder, which can be deleted at any time.
- Performance: before versus after per page (score, LCP, CLS, JS, CSS and font sizes), whether measured on a production build or the dev server, any regression left unfixed, and any target still missed with its cause.
- Dependencies added, each with reason and size. Duplicate components merged.
- Left unfixed, with the reason. Phases that failed and were reverted.
- Anything not verified.
