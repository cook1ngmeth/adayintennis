import { describe, expect, it } from "vitest";
import { getPhase } from "./content/curriculum";
import { buildSessionSteps, durationPlan } from "./session";

describe("session dose", () => {
  it.each([20, 40, 60] as const)("allocates exactly %i minutes", (duration) => {
    const total = Object.values(durationPlan[duration]).reduce((sum, value) => sum + value, 0);
    expect(total).toBe(duration);
  });

  it("keeps all six purposes while reducing the day", () => {
    const steps = buildSessionSteps(getPhase("forehand", "turn"), 20, "shape", "reduced");
    expect(steps.map((step) => step.kind)).toEqual(["warmup", "technique", "footwork", "physical", "benchmark", "log"]);
    expect(steps[1].instruction).toContain("Reduced day");
  });
});
