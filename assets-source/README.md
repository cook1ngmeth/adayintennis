# Original media provenance

The instructional media received a full rebuild on 2026-07-17 using the built-in OpenAI ImageGen workflow. Every frame is an original generation depicting a generic adult athlete in neutral clothing on an unbranded hard court. The athletes do not reproduce Jannik Sinner, Novak Djokovic, or any other real person's likeness, and the images contain no athlete, tournament, sponsor, or product branding.

The rebuild follows the internal biomechanics and framing requirements in the [instructional media technique specification](../docs/instructional-media-technique-spec.md). Its coherent technique models are Sinner-informed compact forehand and two-handed-backhand mechanics, plus a Djokovic-informed foot-back/platform serve. These references describe movement principles only; they are not claims of endorsement, affiliation, or visual identity.

## Instructional sequences

- 3 strokes: forehand, two-handed backhand, serve
- 8 adjacent keyframes per stroke, reused as 7 two-frame phase sequences
- 24 source PNG masters at 1448 × 1086 archived in `assets-source/media/`
- 24 optimized 1024 × 768 WebP files are the runtime target in `public/media/`
- Each generated frame was checked for full-body framing, recognizable loading leg, contact position, recovery direction, neutral joint alignment, mirror-safe composition, and absence of branding
- Runtime captions and mechanics remain complete if a frame fails to load

Generation used one identity anchor per stroke to keep the athlete, outfit, racket, court, camera, and lighting coherent across all eight keyframes. The prompts required generic original athletes, neutral apparel, no text or logos, no celebrity resemblance, consistent landscape court photography, and a single mechanically focused phase. Correction passes addressed forehand-side preparation, split-step readability, two-handed-backhand grip and spacing, serve stance and ball placement, contact geometry, recovery direction, and anatomical artifacts.

The completed rebuild received coordinator review plus an independent biomechanics and central-square-crop review. That review checked the visible loading foot, stance, grip, racket path, contact position, recovery step, safe joint alignment, complete racket and ball visibility, athlete consistency, and absence of duplicated anatomy or branding.

## Application icon

The icon master was generated as an original tennis-ball and baseline symbol. `scripts/create_icons.py` converts the generated orange variation to the product's exact flat `#CC4E0E` field and `#FBFAF7` mark, then emits regular, maskable, and Apple touch sizes.

## Design reference

`compact-skill-reference.png` is the user-supplied mobile layout reference for the compact Skill lesson redesign. It is retained only for visual QA and is excluded from the runtime deployment bundle.

## Release review boundary

This media is educational illustration, not motion capture. Before public clinical, coaching, or commercial claims are added, a qualified tennis coach should re-review all loading, contact, and recovery positions. The application copy deliberately treats imagery as supporting demonstration rather than as the sole source of instruction.
