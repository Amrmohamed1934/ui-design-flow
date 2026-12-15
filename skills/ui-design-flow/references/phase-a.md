# Phase A: Design system

Read `archetypes.md`, pick the archetype, and read its file. With `rtl: yes`, read `rtl.md` too.

The chosen archetype sets the starting point for the system: color strategy (monochrome, single accent, multi-color, gradient signature), dark or light first, density, radius and shadow style, and motion durations. Derive the product's own values in that spirit.

Preferred: `ui-ux-pro-max`, given the full brief (product, audience, mood). Never pass a vague brief.

Fallback: write `design-system/MASTER.md` in the project containing:
- Color tokens: background, surface, text (primary, muted), border, accent, semantic (success, warning, danger), each for light and dark. Body text contrast at least 4.5:1.
- Type: one display face and one text face, a modular scale, line heights, and tabular figures for numbers.
- Spacing scale (4px base), radius scale, elevation levels, motion durations and easings.
- Component rules: buttons, inputs, cards, navigation, empty states, loading states.

Font loading, whichever path ran:
- Self-host font files in the project (or use the framework's font loader, such as `next/font`). No runtime requests to third-party font CDNs.
- WOFF2 only. Prefer a variable font over several static weights; otherwise load at most three weights per family.
- Subset to the scripts actually used (Latin, Arabic) with `unicode-range`, so a Latin-only page does not download Arabic glyphs and the reverse.
- `font-display: swap`, a metric-matched fallback (`size-adjust`, `ascent-override`) to avoid layout shift, and `preload` only for the one or two faces used above the fold.
- Budget: total font transfer on any page at most 200 KB, or 300 KB when both Latin and Arabic faces load. Over budget means dropping weights or subsetting harder, not ignoring it.

Then wire the tokens into the codebase (CSS variables or the Tailwind theme) so every later phase uses tokens, not literals. Before the Checkpoint, confirm that the metric-matched fallback exists and is named in the font stacks; it is the easiest item here to miss. Run the Checkpoint.
