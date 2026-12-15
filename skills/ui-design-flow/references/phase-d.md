# Phase D: Guidelines audit

Preferred: `web-design-guidelines`.

Fallback: audit every page and classify findings as high, medium or low:
- Keyboard: everything reachable, visible focus ring, logical order, no focus traps.
- Semantics: real `button`, `a`, `input type=checkbox`, `label`; no clickable `div`s; one `h1` per page; landmarks.
- Forms: labels, autocomplete attributes, inline error messages, correct input types and inputmode.
- Touch: targets at least 44x44px, no hover-only functionality.
- Color: contrast, information not conveyed by color alone, dark mode parity.
- Motion: `prefers-reduced-motion` respected.
- Content: images have alt text and dimensions, long text truncates or wraps.

With `rtl: yes`, run the Phase D part of `rtl.md` in addition, whichever path ran.

Fix all high and medium findings. Re-audit the changed pages to confirm. Run the Checkpoint.
