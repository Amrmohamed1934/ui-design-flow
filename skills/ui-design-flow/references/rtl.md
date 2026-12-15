# RTL and Arabic

Read once, at the start of Phase A, when `rtl: yes`. Each part applies in the phase named in its heading.

## Phase A: the design system must also define

- An Arabic text face with real Arabic glyphs (for example IBM Plex Sans Arabic, Noto Sans Arabic, Tajawal, Cairo, Readex Pro), paired with the Latin face by weight and x-height. Never rely on a Latin font's fallback for Arabic.
- Arabic type rules: line-height at least 1.6 for body, letter-spacing 0 (tracking breaks Arabic joining), no all-caps or italic styling, slightly larger body size than the Latin equivalent.
- Numerals: decide Western (0-9) or Arabic-Indic digits once and apply everywhere.

## Phase B: direction-agnostic CSS from the start

- Logical properties only: `margin-inline-start/end`, `padding-inline`, `inset-inline-start/end`, `border-inline-*`, `text-align: start/end`. In Tailwind: `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`. No `left`/`right`, `ml-*`/`mr-*`, `pl-*`/`pr-*`.
- Set `dir` and `lang` on `<html>`; do not flip layouts with per-component overrides.
- Mirror directional icons (arrows, chevrons, back, progress). Do not mirror logos, media controls, clocks, checkmarks or numbers.

## Phase D: extra audit, whichever path ran

Every item failing is at least medium.

- Grep for physical-direction CSS (`left`, `right`, `ml-`, `mr-`, `pl-`, `pr-`, `text-left`, `text-right`, `float`) and replace with logical equivalents.
- `dir` and `lang` set correctly; mixed-direction content (emails, URLs, phone numbers, code, Latin product names inside Arabic text) isolated with `dir="ltr"` or `<bdi>` so punctuation and order do not scramble.
- Inputs for email, URL, phone and numbers are LTR; text inputs follow the page direction with `dir="auto"` where user content can be either.
- Directional icons mirrored; carousels, steppers, breadcrumbs, progress bars and charts' axes flow right to left.
- No letter-spacing, uppercase or faux-italic on Arabic text; Arabic face actually loads (check computed font, not just the declaration).
- Truncation and ellipsis fall on the correct end; long Arabic words do not overflow.

`check.mjs --rtl` finds physical-direction CSS on lines a phase added. Older lines in the pages in scope still need a search.

## Phase E: in RTL screenshots also check

- Layout actually mirrored, icons pointing the right way.
- No scrambled mixed-direction text.
- Arabic rendered in the intended face.
