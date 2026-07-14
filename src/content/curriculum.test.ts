import { describe, expect, it } from "vitest";
import { curriculum } from "./curriculum";

describe("curriculum contract", () => {
  it("ships exactly three strokes with seven ordered phases", () => {
    expect(curriculum.map((stroke) => stroke.id)).toEqual(["forehand", "backhand", "serve"]);
    expect(curriculum.every((stroke) => stroke.phases.length === 7)).toBe(true);
    expect(curriculum[0].phases.map((phase) => phase.id)).toEqual(["read", "split", "turn", "move", "space", "strike", "recover"]);
    expect(curriculum[2].phases.map((phase) => phase.id)).toEqual(["set", "start", "toss", "coil", "drive", "strike", "recover"]);
  });

  it("keeps media and gate identifiers unique and complete", () => {
    const mediaIds = curriculum.flatMap((stroke) => stroke.phases.map((phase) => phase.media.id));
    expect(new Set(mediaIds).size).toBe(21);
    for (const stroke of curriculum) {
      for (const phase of stroke.phases) {
        expect(phase.media.frames).toHaveLength(2);
        expect(phase.media.frames.every((frame) => frame.src.startsWith(`/media/${stroke.id}/`))).toBe(true);
        expect(phase.gates.map((gate) => gate.category)).toEqual(["technique", "footwork", "body", "safety"]);
        expect(Object.keys(phase.stageVariants)).toEqual(["shape", "contact", "movement", "integration"]);
      }
    }
  });
});
