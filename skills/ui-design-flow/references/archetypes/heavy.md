# Heavy archetypes: Lusion and Locomotive

Use only when the user explicitly picks them. They conflict with the performance and dependency rules by nature, so these conditions apply:
- Allowed libraries, as an exception to the dependency guard: three.js (or React Three Fiber) for 3D; GSAP with ScrollTrigger and Lenis for scroll. Still one library per job, each reported with its size.
- Load the heavy code after first paint (dynamic import); it must never block LCP. LCP and CLS thresholds still apply. The JS size threshold is waived for the lazy-loaded chunks only, and the report states their size.
- Provide a static fallback for `prefers-reduced-motion`, for low-power or no-WebGL devices, and a lighter version at 390px.
- All content stays reachable and readable without the effect, with real HTML text for accessibility and SEO. No scroll hijacking that breaks keyboard, trackpad or native scroll position.
- Not suitable for dashboards, forms, LMS or admin screens. If the scope is that kind of UI, say so and fall back to the default selection.

## Lusion: 3D and WebGL showcase (heavy)
- A real-time 3D scene is the hero and reacts to cursor and scroll.
- Cinematic art direction: lighting, depth, post-processing, custom cursor, seamless page transitions.
- Minimal UI over the canvas; type is large and sparse.
- A deliberate loading sequence instead of a blank wait.

## Locomotive: scroll-driven animation (heavy)
- Smooth scrolling with parallax layers moving at different speeds.
- Elements reveal, pin, scale and translate in sync with scroll position.
- Oversized editorial typography, text that splits and animates by line or word.
- Strong art-directed imagery with hover distortions or masks.
