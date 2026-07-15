import { describe, expect, it } from "vitest";
import { curriculum, getPhase } from "./content/curriculum";
import { buildSessionSteps, durationPlan } from "./session";
import type {
  PracticeKind,
  Readiness,
  SessionDuration,
  StageId,
} from "./types";

const durations = [20, 40, 60] as const satisfies readonly SessionDuration[];
const stageIds = ["shape", "contact", "movement", "integration"] as const satisfies readonly StageId[];
const readinessOptions = ["good", "reduced"] as const satisfies readonly Readiness[];
const orderedKinds = [
  "warmup",
  "technique",
  "footwork",
  "physical",
  "benchmark",
  "log",
] as const satisfies readonly PracticeKind[];

const sessionCases = curriculum.flatMap((stroke) =>
  stroke.phases.flatMap((phase) =>
    stageIds.flatMap((stageId) =>
      durations.flatMap((duration) =>
        readinessOptions.map((readiness) => ({
          strokeId: stroke.id,
          phase,
          stageId,
          duration,
          readiness,
        })),
      ),
    ),
  ),
);

describe("session dose", () => {
  it.each(durations)("allocates exactly %i minutes", (duration) => {
    const total = Object.values(durationPlan[duration]).reduce((sum, value) => sum + value, 0);
    expect(total).toBe(duration);
  });

  it("keeps all six purposes while reducing the day", () => {
    const steps = buildSessionSteps(getPhase("forehand", "turn"), 20, "shape", "reduced");
    expect(steps.map((step) => step.kind)).toEqual(orderedKinds);
    expect(steps[1].instruction).toContain("Reduced day");
  });
});

describe("session plan matrix", () => {
  it.each(sessionCases)(
    "$strokeId/$phase.id · $stageId · $duration min · $readiness",
    ({ phase, stageId, duration, readiness }) => {
      const steps = buildSessionSteps(phase, duration, stageId, readiness);

      expect(steps).toHaveLength(6);
      expect(steps.map((step) => step.kind)).toEqual(orderedKinds);

      for (const step of steps) {
        expect(step.title.trim()).not.toBe("");
        expect(step.instruction.trim()).not.toBe("");
        expect(step.detail.trim()).not.toBe("");
        expect(step.dose.trim()).not.toBe("");
      }

      const allocatedMinutes = steps.reduce((total, step) => {
        const allocation = /^(\d+)\s+min\b/i.exec(step.dose.trim());
        expect(allocation, `Expected a leading minute allocation in "${step.dose}"`).not.toBeNull();
        return total + Number(allocation?.[1] ?? Number.NaN);
      }, 0);
      expect(allocatedMinutes).toBe(duration);

      const technique = steps.find((step) => step.kind === "technique");
      const benchmark = steps.find((step) => step.kind === "benchmark");
      expect(technique?.instruction).toContain(phase.stageVariants[stageId].focus);
      expect(benchmark?.instruction).toBe(phase.stageVariants[stageId].benchmark);
      expect(benchmark?.dose).toContain(phase.stageVariants[stageId].target);

      const reducedSteps = steps.filter((step) => step.instruction.includes("Reduced day:"));
      if (readiness === "reduced") {
        expect(reducedSteps.map((step) => step.kind)).toEqual(["technique", "physical"]);
        expect(reducedSteps.every((step) => step.instruction.includes("easier option"))).toBe(true);
      } else {
        expect(reducedSteps).toHaveLength(0);
      }
    },
  );

  it.each(curriculum.flatMap((stroke) => stroke.phases.map((phase) => ({ strokeId: stroke.id, phase }))))(
    "$strokeId/$phase.id changes technique and benchmark guidance by stage",
    ({ phase }) => {
      const plans = stageIds.map((stageId) => ({
        stageId,
        steps: buildSessionSteps(phase, 20, stageId, "good"),
      }));
      const techniqueInstructions = plans.map(({ steps }) => steps.find((step) => step.kind === "technique")?.instruction);
      const benchmarkInstructions = plans.map(({ steps }) => steps.find((step) => step.kind === "benchmark")?.instruction);

      expect(new Set(techniqueInstructions).size).toBe(stageIds.length);
      expect(new Set(benchmarkInstructions).size).toBe(stageIds.length);

      for (const { stageId, steps } of plans) {
        expect(steps.find((step) => step.kind === "technique")?.instruction).toBe(phase.stageVariants[stageId].focus);
        expect(steps.find((step) => step.kind === "benchmark")?.instruction).toBe(phase.stageVariants[stageId].benchmark);
      }
    },
  );
});
