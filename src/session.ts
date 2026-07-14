import type { PhaseLesson, PracticeItem, Readiness, SessionDuration, SessionStep, StageId } from "./types";

export const durationPlan: Record<SessionDuration, Record<SessionStep["kind"], number>> = {
  20: { warmup: 4, technique: 6, footwork: 3, physical: 3, benchmark: 2, log: 2 },
  40: { warmup: 8, technique: 12, footwork: 7, physical: 6, benchmark: 4, log: 3 },
  60: { warmup: 10, technique: 20, footwork: 10, physical: 8, benchmark: 8, log: 4 },
};

const readinessPrefix = (readiness: Readiness) => readiness === "reduced"
  ? "Reduced day: use the easier option, work at conversational effort, and stop if movement quality declines. "
  : "";

export function buildSessionSteps(
  lesson: PhaseLesson,
  duration: SessionDuration,
  stageId: StageId,
  readiness: Readiness,
): SessionStep[] {
  const minutes = durationPlan[duration];
  const stage = lesson.stageVariants[stageId];
  const prefix = readinessPrefix(readiness);

  return [
    {
      kind: "warmup",
      eyebrow: "Prepare",
      title: "Wake up the movement",
      instruction: "Raise temperature, mobilize ankles and upper back, then rehearse a quiet split and the stroke shape.",
      detail: "Brisk walk or jog, ankle rocks, lateral shifts, thoracic turns, calf raises, then five smooth shadow repetitions.",
      dose: `${minutes.warmup} min`,
    },
    {
      kind: "technique",
      eyebrow: "Technique",
      title: lesson.cue,
      instruction: `${prefix}${stage.focus}`,
      detail: lesson.do.join(" "),
      dose: `${minutes.technique} min · ${lesson.drill.dose}`,
    },
    {
      kind: "footwork",
      eyebrow: "Feet",
      title: "Move, then organize",
      instruction: lesson.feet[0],
      detail: `${lesson.feet.slice(1).join(" ")} Easier: ${lesson.drill.regression}`,
      dose: `${minutes.footwork} min`,
    },
    {
      kind: "physical",
      eyebrow: "Body",
      title: lesson.physical.title,
      instruction: `${lesson.physical.purpose} ${prefix}`,
      detail: `Rest ${lesson.physical.rest}. Keep ${lesson.physical.effortCeiling.toLowerCase()}. Easier: ${lesson.physical.regression}`,
      dose: `${minutes.physical} min · ${lesson.physical.dosage}`,
    },
    {
      kind: "benchmark",
      eyebrow: "Pass",
      title: "Test the cue",
      instruction: stage.benchmark,
      detail: `${lesson.drill.setup} Harder: ${lesson.drill.progression}`,
      dose: `${minutes.benchmark} min · ${stage.target}`,
    },
    {
      kind: "log",
      eyebrow: "Reflect",
      title: "Record what happened",
      instruction: "Log effort, discomfort, and each gate honestly. Progress comes from repeatable evidence, not opening a lesson.",
      detail: "You will get a next-day recovery check before this phase can become consistent.",
      dose: `${minutes.log} min`,
    },
  ];
}

export function stepsToItems(sessionId: string, steps: SessionStep[]): PracticeItem[] {
  return steps.map((step, index) => ({
    id: `${sessionId}:${index}`,
    sessionId,
    kind: step.kind,
    order: index,
    title: step.title,
    instruction: step.instruction,
    dose: step.dose,
    completed: false,
  }));
}
