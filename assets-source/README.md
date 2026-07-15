# Original media provenance

The runtime instructional media and application icon were created for Tennis Foundation with OpenAI ImageGen on 2026-07-14. They depict generic adult athletes in neutral clothing on an unbranded hard court. No celebrity, tournament mark, sponsor, or third-party source image is used in the shipped application.

## Instructional sequences

- 3 strokes: forehand, two-handed backhand, serve
- 8 adjacent keyframes per stroke, reused as 7 two-frame phase sequences
- 24 source PNG masters archived in `assets-source/media/`
- 24 optimized 1024 × 768 WebP files shipped from `public/media/`
- Each generated frame was checked for full-body framing, recognizable loading leg, contact position, recovery direction, neutral joint alignment, and absence of branding
- Runtime captions and mechanics remain complete if a frame fails to load

The generation direction specified a generic adult beginner, neutral apparel, no text, no logo, no celebrity resemblance, consistent landscape court photography, and a single mechanically focused phase. Correction passes were used for ambiguous forehand preparation, backhand tracking direction, and serve loading positions.

## Application icon

The icon master was generated as an original tennis-ball and baseline symbol. `scripts/create_icons.py` converts the generated orange variation to the product's exact flat `#CC4E0E` field and `#FBFAF7` mark, then emits regular, maskable, and Apple touch sizes.

## Design reference

`compact-skill-reference.png` is the user-supplied mobile layout reference for the compact Skill lesson redesign. It is retained only for visual QA and is excluded from the runtime deployment bundle.

## Release review boundary

This media is educational illustration, not motion capture. Before public clinical, coaching, or commercial claims are added, a qualified tennis coach should re-review all loading, contact, and recovery positions. The application copy deliberately treats imagery as supporting demonstration rather than as the sole source of instruction.
