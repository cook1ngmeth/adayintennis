# Design QA — Learning-focused Skill redesign

## Comparison target

- Source visual truth: `assets-source/compact-skill-reference.png`
- Browser-rendered lesson: `output/playwright/implementation-turn-early-iab.png`
- Open exercise library: `output/playwright/implementation-exercise-library-open-iab.png`
- Session-plan preview: `output/playwright/implementation-session-preview-iab.png`
- Normalized full comparison: `output/playwright/design-qa-comparison.png`
- Focused hierarchy/icon comparison: `output/playwright/design-qa-comparison-focus.png`
- Viewport: 390 × 844 CSS pixels in the Codex in-app Browser
- State: completed default onboarding, right-handed, Forehand → Shape → Turn, page at scroll origin; separate library capture has the first court drill expanded

## Full-view comparison evidence

The reference and final lesson were normalized to the same 390 × 844 frame and inspected together. The implementation preserves the reference's teaching hierarchy: restrained header controls, phase metadata, oversized imperative cue, horizontal seven-step sequence, two-frame movement demonstration, icon-led Technique and Body objectives, one dominant session action, and persistent bottom navigation.

Approved product differences remain intentional: clay replaces green; the compact stage selector stays visible; two square movement frames preserve the previously approved density; settings replaces the nonfunctional bookmark; only Skill and Progress appear in navigation; and the requested exercise-library row appears below the session action.

## Focused comparison evidence

The top 560 pixels of both normalized screens were inspected together to make type, phase controls, image crop, dividers, and icons readable at detail level. The final cue uses Manrope 700 rather than the earlier uniformly heavy 800 treatment. Metadata and active controls use 650, supporting labels use 550, and instructions use 450. Lucide learning icons share a consistent 2.2–2.4 pixel stroke and soft-clay circular surface.

## Required fidelity surfaces

- **Typography:** locally hosted Manrope Variable loads with synthesis disabled. The 450/550/650/700 hierarchy separates instruction, metadata, headings, and primary action without flattening the page into bold text.
- **Spacing and layout:** 20-pixel mobile gutters, 70-pixel summary rows, 48-pixel learning icons, 44-pixel minimum controls, square two-up media, thin rules, and 8-pixel radii retain the compact approved layout.
- **Colors and tokens:** `#FBFAF7`, `#FFFFFF`, `#242424`, `#6A6A6A`, `#E4E4E1`, `#CC4E0E`, `#AB3D16`, and `#FCF4EF` remain the only design palette. No gradient, shadow, dark mode, or additional decorative color was introduced.
- **Image quality:** the two existing optimized stills remain sharp and correctly cropped, with athlete, racket, and movement area visible. The phase arrow remains on frame two only and handedness mirroring is unchanged.
- **Icons:** Skill, Technique, Body, Session, Exercise library, Stage, and all six workout steps use distinct semantic Lucide icons with `currentColor`; decorative icons are hidden from assistive technology.
- **Copy and learning structure:** the default lesson remains concise. The read-only library exposes 14 exercises per stroke, while Practice Setup exposes the exact six generated workout blocks. Neither browsing surface can falsely advance progress.

## Interaction, accessibility, and responsive review

- In-app Browser checks covered onboarding, the Turn lesson, the full library, an expanded court exercise, Practice Setup, and the six-step workout preview. Browser console warnings/errors: none.
- The library exposes seven named phase regions and fourteen expandable rows. Phase links preserve the selected stage; each exercise reveals setup/purpose, regression, progression, dosage, and relevant safety guidance.
- The session preview updates from the same `buildSessionSteps()` source used to create sessions and remains read-only.
- Lesson and open-library layouts pass at 320, 390, 768, 1024, landscape, and 200% zoom with no document-level horizontal overflow. The final exercise remains reachable above the fixed navigation.
- Axe reports no serious or critical WCAG violations. Focus indicators, ordered-list semantics, visible progress text, reduced motion, forced colors, and 44-pixel targets are retained.
- Offline Chromium verifies root, lesson, media, and exercise-library deep links. WebKit retains the documented service-worker-control skip on Windows.

## Findings and comparison history

### Iteration 1

- **[P1, learning affordance]** Generic Activity/Sparkles/Dumbbell/Play symbols made the lesson feel like a workout tracker rather than a teaching product. They were replaced with BookOpenCheck, Target, PersonStanding, CalendarClock, ListChecks, Layers3, and a complete six-kind session icon map.
- **[P1, content access]** The full exercise curriculum was only discoverable inside long lesson details. A stage-preserving 14-exercise library and a generated six-step session preview were added without creating duplicate curriculum or new persisted state.
- **[P2, typography]** Display, metadata, controls, and small labels clustered around 720–800 weight. They were normalized to the 450/550/650/700 hierarchy and the cue letter spacing was tightened to match the reference's optical balance.
- **[P2, component fidelity]** The native stage select and 40-pixel summary icons looked generic and undersized. The selector now reads as a clay learning chip, while summaries use 48-pixel icon surfaces and approximately 70-pixel rows.

### Final comparison

- No actionable P0, P1, or P2 visual or interaction mismatch remains.
- The shorter square media, visible stage chip, clay palette, two-tab navigation, and added exercise access are documented approved deviations from the original green three-tab mock.
- The open exercise library remains intentionally dense; long body doses wrap rather than truncate and remain readable at the tested narrow widths.

## Verification checklist

- [x] Source and implementation inspected in the same normalized comparison input.
- [x] Focused typography, icon, rail, and media comparison inspected.
- [x] Open exercise-library state captured and inspected.
- [x] Session-plan preview captured and inspected.
- [x] Unit, responsive, accessibility, offline, Chromium, and WebKit checks passed.
- [x] Console remained free of warnings and errors in final in-app Browser captures.

final result: passed
