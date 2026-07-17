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
    const motionLabels = curriculum.flatMap((stroke) => stroke.phases.map((phase) => phase.media.motion.label));
    expect(new Set(mediaIds).size).toBe(21);
    expect(motionLabels).toHaveLength(21);
    for (const stroke of curriculum) {
      for (const phase of stroke.phases) {
        expect(phase.media.frames).toHaveLength(2);
        expect(phase.media.frames.every((frame) => frame.src.startsWith(`/media/${stroke.id}/`))).toBe(true);
        expect(["directional", "rotation", "separation"]).toContain(phase.media.motion.icon);
        expect(["top-left", "top-right", "center-left", "center-right", "bottom-left", "bottom-right"]).toContain(phase.media.motion.anchor);
        expect(Number.isFinite(phase.media.motion.rotation)).toBe(true);
        expect(phase.media.motion.label.length).toBeGreaterThan(0);
        expect(phase.gates.map((gate) => gate.category)).toEqual(["technique", "footwork", "body", "safety"]);
        expect(Object.keys(phase.stageVariants)).toEqual(["shape", "contact", "movement", "integration"]);
      }
    }
  });

  it("keeps vertical movement cues unchanged when handedness is mirrored", () => {
    for (const stroke of curriculum) {
      const split = stroke.phases.find((phase) => phase.id === "split");
      if (split) expect(split.media.motion.mirrorWithHandedness).toBe(false);
    }

    for (const phaseId of ["toss", "drive", "recover"] as const) {
      const phase = curriculum[2].phases.find((item) => item.id === phaseId)!;
      expect(phase.media.motion.mirrorWithHandedness).toBe(false);
    }
  });

  it("points right-handed groundstroke cues toward the visible stroke and recovery directions", () => {
    const forehand = curriculum.find((stroke) => stroke.id === "forehand")!;
    const backhand = curriculum.find((stroke) => stroke.id === "backhand")!;

    expect(forehand.phases.find((phase) => phase.id === "read")!.media.motion).toMatchObject({ anchor: "top-right", rotation: 180, mirrorWithHandedness: true });
    expect(forehand.phases.find((phase) => phase.id === "move")!.media.motion).toMatchObject({ anchor: "top-right", rotation: 180, mirrorWithHandedness: true });
    expect(forehand.phases.find((phase) => phase.id === "recover")!.media.motion).toMatchObject({ anchor: "bottom-right", rotation: 0, mirrorWithHandedness: true });

    expect(backhand.phases.find((phase) => phase.id === "read")!.media.motion).toMatchObject({ anchor: "top-left", rotation: 0, mirrorWithHandedness: true });
    expect(backhand.phases.find((phase) => phase.id === "move")!.media.motion).toMatchObject({ anchor: "top-left", rotation: 0, mirrorWithHandedness: true });
    expect(backhand.phases.find((phase) => phase.id === "recover")!.media.motion).toMatchObject({ anchor: "bottom-left", rotation: 180, mirrorWithHandedness: true });
  });
});
