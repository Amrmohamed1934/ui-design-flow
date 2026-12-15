# Phase B: Distinctive direction

Preferred: `frontend-design`, constrained to the Phase A system.

Fallback: before touching code, write a short plan: the one idea that makes this UI recognizable, how the palette, type and layout express it, and which generic defaults are being rejected (centered hero with gradient, uniform card grid, purple-on-white, default system font stack used as a design choice). Revise any choice that could appear unchanged in an unrelated product.

Whichever path ran, the direction must apply the chosen archetype: take the bullets from its file as the checklist for layout, imagery, type and motion, adapted to this product's content and brand. Name in the plan which three or four of its principles carry this UI, and what is done differently so it does not read as a copy.

Write the plan to `design-system/DIRECTION.md`. Then implement across all pages, following the decoration rule below. Fix the UX findings marked **presentation** in `<work>/ux.md` as part of this work. Check that the display face stays legible at small sizes and for numerals; if not, restrict it to headings and use the text face for data.

Run the Checkpoint.

### Decoration rule

A shape, line, ring, diagram, icon or moving element that looks as if it carries information must be understood by a first-time visitor at once, without a caption or an explanation. If you would have to explain it, remove it. Quiet surface treatment that nobody would try to read, such as a background color, a border or the archetype's gradient field, is fine. An archetype never justifies an unclear shape. This applies to the recognizable idea of this phase first of all. "It represents X" in your own notes does not count: the visitor never reads them.

### Content review

Read every page as a first-time visitor and list what could go. Look for:
- A sentence beside or under a heading that repeats the heading or the cards below it.
- Fine print, footnotes and explanations of how a figure was worked out.
- Rows, columns or cells that are mostly empty, dashes or zeros.
- Internal notes shown to the public: "draft", "pending approval", "for review".
- Sections that repeat another section or do not help the visitor decide.
- Figures that do not add up, or that raise a question the page does not answer.

Change nothing yet. For each item note the exact text, where it is, why it could go, and what the visitor loses if it does (for example, the only mention of tax). Never recommend removing legal, pricing, tax, privacy or consent text without saying what is lost.

### The review (the one planned stop)

After the Phase B Checkpoint, run `capture.mjs` with the arguments from 0.6 and `--set after`, fix what it finds, and open the main page at both widths plus one page per other layout. Then send ONE message with:
1. Screenshots of the new direction: the top of the main page and its most important section, at 390px and 1440px, plus the running URL if there is one.
2. The archetype used, the recognizable idea in one plain sentence, and what each shape or graphic means to the visitor.
3. One numbered list in two groups, so the user can answer "2, 5 and 6": **UX changes** (from `<work>/ux.md`, those marked **needs approval**) and **Suggested cuts**. Each item says what changes and what the visitor gains or loses. Put the most valuable first and keep each group to about seven items; the rest go in the final report.

Ask one question: continue with this direction, and which numbers to apply? Then wait. Apply only what was approved, run the Checkpoint again, commit as `ui-design-flow: review - <one-line outcome>`, and continue to Phase C without further stops.

If the user asked for no stops, or the run is unattended, do not wait and do not apply anything: continue, and put the list in the final report under "Suggested, not applied".
