# Design QA - Compact Skill lesson

## Comparison target

- Selected reference: `assets-source/compact-skill-reference.png`
- Browser-rendered implementation: `output/playwright/implementation-turn-early.png`
- Normalized side-by-side evidence: `output/playwright/design-comparison.png`
- Viewport: 390 x 844 CSS pixels, mobile Chromium, device scale 1
- State: completed default onboarding, right-handed profile, Forehand -> Shape -> Turn, both movement frames visible, page at scroll origin

## Full-view comparison evidence

The source and implementation were opened separately, then opened again as one normalized comparison image. The final implementation retains the reference hierarchy: compact header controls, phase metadata, an oversized imperative cue, a horizontal seven-step rail, a two-frame movement demonstration, Technique and Body summaries, one dominant session action, a collapsed detail action, and persistent bottom navigation.

The deliberate differences are required by the approved redesign: clay orange replaces green, the compact stage selector is visible, the movement panels are square, the arrow appears only over frame two, and the bottom navigation contains only Skill and Progress. The production settings control replaces the reference bookmark so every visible header control performs a real action.

## Required fidelity surfaces

- Typography: locally hosted Manrope Variable preserves the reference's geometric feel. The cue is 48-64 px with an 800 weight, concise supporting copy, and a clear meta/cue contrast.
- Spacing: 20 px mobile gutters, reduced vertical gaps, 64 px summary rows, an 8 px media radius, thin dividers, and one 480 px maximum reading column create the requested denser presentation without shrinking primary targets below 44 x 44 px.
- Color: canvas `#FBFAF7`, text `#242424`, muted `#6A6A6A`, border `#E4E4E1`, clay `#CC4E0E`, accessible action `#AB3D16`, and soft clay `#FCF4EF` are applied consistently. No gradient, shadow, dark mode, or extra decorative color was introduced.
- Seven-step rail: all seven phases are links, only the selected phase is filled, `aria-current="step"` marks it semantically, and the rail alone scrolls and centers the selected step at narrow widths.
- Movement media: exactly two existing stills render simultaneously with a narrow divider and shared radius. Athlete, racket, and relevant movement area remain visible in the square crop. One phase-specific white Lucide cue is over frame two only. Captions remain screen-reader accessible and are visible inside the expanded details.
- Handedness: both frames mirror for left-handed profiles. Directional and rotational cues mirror with them; vertical cues retain their direction.
- Compact content: Technique and Body use required gate summaries. Intent, Feel, Feet, body dose, drill, benchmark, corrections, captions, and stop guidance remain complete inside one disclosure.

## Responsive and browser review

- Mobile Chromium functional suite: 9 passed, including online/offline root redirects, deep links, cached media, all 21 phase routes, stage persistence, independent media fallback, handedness, session resume/completion, progress, accessibility, and export-clear-import.
- Mobile WebKit functional suite: 8 passed; the offline service-worker case remains intentionally skipped because Playwright WebKit on Windows does not expose reliable offline controls.
- Visual/responsive suite: Chromium capture plus 320, 390, 768, 1024, landscape, and 200% zoom checks passed; the corresponding WebKit responsive checks passed.
- No serious or critical Axe violations were reported. The document does not overflow horizontally; only the phase rail scrolls when required.
- Console errors in the final normalized capture: none.

## Findings and fixes

### Iteration 1

- [P1, interaction] The reference bookmark had no product behavior in scope. A static copy would create a fake control. It was replaced with the existing Data and app settings utility.
- [P1, responsive structure] Legacy rail selectors targeted non-linked phase elements and could not express the new canonical links correctly. They were replaced with link-aware 44 px targets, rail-only overflow, snapping, and active-step centering.
- [P1, session verification] A browser test retried a removed Next button after reaching the evidence step. The flow was made deterministic with the exact five transitions and now passes without retry.
- [P2, browser typography] The display cue used a fractional variable weight. It was normalized to 800 for more consistent emphasis across Chromium and WebKit.

### Final comparison

- No actionable P0, P1, or P2 visual mismatch remains.
- The compact square media and stage selector make the implementation denser than the reference, as explicitly required by the approved plan.
- Landscape keeps the two-tab navigation persistent; bottom page padding ensures every lesson element remains reachable while scrolling.

## Release checklist

- [x] Reference and implementation inspected in the same comparison input.
- [x] Compact Skill hierarchy and two-tab navigation match the approved target.
- [x] Two-up media, second-frame movement cue, fallback, captions, and mirroring verified.
- [x] Responsive, zoom, accessibility, offline Chromium, and WebKit functional checks completed.
- [x] Final browser capture regenerated after the last typography adjustment.

final result: passed
