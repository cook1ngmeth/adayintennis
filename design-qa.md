# Design QA — Tennis Foundation lesson

## Comparison target

- Source visual truth: generated concept reviewed during implementation; not stored in the public repository
- Browser-rendered implementation: `output/playwright/implementation-turn-early.png`
- Normalized side-by-side evidence: `output/playwright/design-comparison.png`
- Viewport: 390 × 844 CSS pixels, mobile Chromium, device scale normalized to 1 for comparison
- State: completed default onboarding, right-handed profile, Forehand → Shape → Turn, frame 1 of 2, page at scroll origin

## Full-view comparison evidence

The combined image was opened and reviewed as one comparison input. The implementation preserves the selected design's warm canvas, spacious single-column composition, thin-line header, oversized imperative cue, seven-phase rail, unbranded athlete photography, restrained iconography, and fixed three-item bottom navigation. The green source accents are consistently mapped to the approved clay tokens.

The implementation intentionally uses one visible figure with explicit Previous/Next controls instead of the source's two-up still. This follows the product requirement for an ordered, keyboard-operable sequence with frame count and no autoplay. It also adds the required one-sentence intent before progressive disclosure, so the above-the-fold vertical density is slightly greater than the source. Those are product constraints rather than fidelity drift.

## Required fidelity surfaces

- Fonts and typography: locally hosted Manrope Variable produces the same geometric, low-contrast character as the source. Display, metadata, caption, and navigation weights remain optically distinct; wrapping is controlled at 320–1024 px and at the 200% zoom check.
- Spacing and layout rhythm: 24 px mobile gutters, generous cue spacing, the phase-rail rhythm, 8 px radii, thin rules, and the 480 px reading measure match the source grammar. No gradients or shadows were introduced. Responsive checks passed at 320×700, 390×844, 768×1024, 1024×768, and 844×390.
- Colors and visual tokens: canvas `#FBFAF7`, text `#242424`, muted `#6A6A6A`, line `#E4E4E1`, clay `#CC4E0E`, strong clay `#AB3D16`, and soft clay `#FCF4EF` are consistently applied. The stronger accent is used for normal-size text and button contrast.
- Image quality and asset fidelity: the original generated 4:3 athlete frames are sharp at the rendered size, use neutral clothing/court treatment, contain no branding, and retain a natural crop. No placeholder, CSS art, handcrafted SVG, emoji, or celebrity likeness substitutes are present.
- Copy and content: the imperative cue and short intent stand alone without historical or event branding. Phase labels, caption, and practice language are concise and beginner-oriented. The longer mechanics remain behind progressive disclosure.
- Icons and controls: Lucide icons share one stroke family and align to 44×44 minimum targets. The phase carousel has visible direction controls, a textual frame count, focus treatment, and arrow-key support.

## Focused-region comparison

A separate crop was not needed: at the normalized 390×844 comparison, the header typography, hero hierarchy, rail spacing, image crop, caption, carousel controls, and bottom navigation are all legible. Automated component and browser checks supplement the full view for focus, target size, semantics, overflow, left-handed mirroring, and reduced-motion behavior.

## Findings

- No actionable P0, P1, or P2 visual mismatch remains.
- [P3] The primary practice action sits later in the scroll than in the compact source mock because the production lesson includes an accessible carousel, explanatory intent, and progressive detail rows. It remains the only major action and is presented in normal document flow so it cannot obscure lesson controls.

## Comparison history

### Iteration 1

- Earlier finding: [P1, accessibility/layout] the sticky practice action partially obscured the carousel's Next control at the 390×844 viewport. Axe reported a serious target-size failure because only 44×8.4 px of the control remained unobscured.
- Fix made: removed sticky overlay positioning and returned the action to normal document flow in `src/styles.css`.
- Post-fix evidence: `output/playwright/design-comparison.png`; the carousel controls and caption are fully visible with clear separation from the bottom navigation. The rerun reports zero critical/serious Axe violations and no horizontal overflow in mobile Chromium or WebKit.

## Browser verification

- Primary interactions tested: onboarding, all three stroke routes, phase carousel, left-handed mirroring, session start/resume/finish, gate evidence, progress, offline deep link/media, and export → clear → replace import.
- Responsive states tested: 320, 390, 768, and 1024 px widths; portrait and landscape; 200% zoom containment.
- Console errors checked in the browser-rendered capture: none.
- Mobile engines: Chromium and WebKit.

## Implementation checklist

- [x] Match the selected visual grammar and clay color system.
- [x] Remove the obscuring sticky-action behavior.
- [x] Re-capture at the same mobile state and viewport.
- [x] Re-run accessibility, responsive, interaction, and offline checks.
- [x] Confirm no actionable P0/P1/P2 findings remain.

## Follow-up polish

- Consider a future non-obscuring contextual practice shortcut after real-user scroll-depth testing; it is not required for v1 acceptance.

final result: passed
