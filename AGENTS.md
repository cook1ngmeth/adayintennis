# Prototype Instructions

Run the local server yourself and open the preview in the browser available to this environment. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

## Tennis Foundation decisions

- The selected source of truth is the spacious mobile lesson mock with the oversized imperative cue “Turn early.” Apply that same visual grammar across every route.
- Use the clay palette: `#CC4E0E` for non-text accents, `#AB3D16` for accessible text/buttons/focus, `#FCF4EF` for soft surfaces, and `#FBFAF7` for the canvas.
- Keep runtime copy and media generic: no athlete or event names, marks, logos, or claims of affiliation.
- Product scope is adult beginners, forehand, two-handed backhand, and serve. All content remains browseable; progress is evidence-gated and local-first.
- UI stays light, text-led, spacious, and minimal: no gradients, shadows, dark mode, decorative charts, or extra accent colors.
- Primary navigation exposes only Skill and Progress. Today is not a visible destination; practice remains a supporting flow launched from Skill.
- Skill opens with the three-stroke list. Each stroke resolves into a compact lesson centered on an interactive horizontal seven-phase rail and a compact stage selector.
- The default lesson view shows only the imperative cue, two side-by-side movement frames, concise Technique and Body summaries, the session CTA, and one collapsed full-details disclosure.
- Every movement pair uses exactly two existing stills. A phase-specific arrow appears over the second frame, and both biomechanical imagery and directional arrows mirror safely for left-handed users.
