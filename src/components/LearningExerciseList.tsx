import {
  Activity,
  BadgeCheck,
  ChevronDown,
  Footprints,
  ListChecks,
  NotebookPen,
  PersonStanding,
  Target,
  type LucideIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import type {
  PhaseLesson,
  PracticeKind,
  SessionDuration,
  SessionStep,
  StageId,
  StrokeId,
} from "../types";

export const practiceKindIcons: Record<PracticeKind, LucideIcon> = {
  warmup: Activity,
  technique: Target,
  footwork: Footprints,
  physical: PersonStanding,
  benchmark: BadgeCheck,
  log: NotebookPen,
};

interface SessionPlanPreviewProps {
  steps: SessionStep[];
  duration: SessionDuration;
}

export function SessionPlanPreview({ steps, duration }: SessionPlanPreviewProps) {
  const headingId = `learning-session-heading-${duration}`;

  return (
    <section className="learning-session-plan" aria-labelledby={headingId}>
      <header className="learning-section-heading">
        <div className="learning-section-icon" aria-hidden="true">
          <ListChecks />
        </div>
        <div>
          <p className="learning-section-eyebrow">Workout preview</p>
          <h2 id={headingId}>Your session · {duration} min</h2>
        </div>
      </header>

      <ol className="learning-session-list" aria-label="Session plan">
        {steps.map((step, index) => {
          const Icon = practiceKindIcons[step.kind];

          return (
            <li className="learning-session-item" key={`${step.kind}:${index}`}>
              <details className="learning-exercise-row" id={`session-step-${step.kind}`}>
                <summary>
                  <span className="learning-row-icon" aria-hidden="true">
                    <Icon />
                  </span>
                  <span className="learning-row-copy">
                    <span className="learning-row-eyebrow">{step.eyebrow}</span>
                    <span className="learning-row-title">{step.title}</span>
                  </span>
                  <span className="learning-row-dose">{step.dose}</span>
                  <ChevronDown className="learning-row-chevron" aria-hidden="true" />
                </summary>
                <div className="learning-row-details">
                  <p>{step.instruction}</p>
                  <p>{step.detail}</p>
                </div>
              </details>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

interface ExerciseModuleProps {
  strokeId: StrokeId;
  phase: PhaseLesson;
  phaseIndex: number;
  stageId: StageId;
}

export function ExerciseModule({ strokeId, phase, phaseIndex, stageId }: ExerciseModuleProps) {
  const stage = phase.stageVariants[stageId];
  const drillKey = `${strokeId}:${phase.id}:drill`;
  const physicalKey = `${strokeId}:${phase.id}:physical`;

  return (
    <section className="learning-exercise-module" aria-label={`${phase.label} exercises`}>
      <header className="learning-module-heading">
        <p className="learning-module-number">Phase {phaseIndex + 1} of 7</p>
        <h2>
          <Link to={`/skills/${strokeId}/${phase.id}?stage=${stageId}`}>
            {phase.label}
          </Link>
        </h2>
        <p className="learning-module-focus">{stage.focus}</p>
        <p className="learning-module-benchmark">
          <BadgeCheck aria-hidden="true" />
          <span>{stage.benchmark}</span>
        </p>
      </header>

      <div className="learning-module-rows">
        <details
          className="learning-exercise-row"
          id={drillKey}
          data-exercise-key={drillKey}
        >
          <summary>
            <span className="learning-row-icon" aria-hidden="true">
              <Target />
            </span>
            <span className="learning-row-copy">
              <span className="learning-row-eyebrow">Court drill</span>
              <span className="learning-row-title">{phase.drill.title}</span>
            </span>
            <span className="learning-row-dose">{phase.drill.dose}</span>
            <ChevronDown className="learning-row-chevron" aria-hidden="true" />
          </summary>
          <div className="learning-row-details">
            <p>
              <span className="learning-detail-label">Setup</span>
              {phase.drill.setup}
            </p>
            <p>
              <span className="learning-detail-label">Easier</span>
              {phase.drill.regression}
            </p>
            <p>
              <span className="learning-detail-label">Harder</span>
              {phase.drill.progression}
            </p>
          </div>
        </details>

        <details
          className="learning-exercise-row"
          id={physicalKey}
          data-exercise-key={physicalKey}
        >
          <summary>
            <span className="learning-row-icon" aria-hidden="true">
              <PersonStanding />
            </span>
            <span className="learning-row-copy">
              <span className="learning-row-eyebrow">Body exercise</span>
              <span className="learning-row-title">{phase.physical.title}</span>
            </span>
            <span className="learning-row-dose">{phase.physical.dosage}</span>
            <ChevronDown className="learning-row-chevron" aria-hidden="true" />
          </summary>
          <div className="learning-row-details">
            <p>
              <span className="learning-detail-label">Purpose</span>
              {phase.physical.purpose}
            </p>
            <p>
              <span className="learning-detail-label">Easier</span>
              {phase.physical.regression}
            </p>
            <p>
              <span className="learning-detail-label">Harder</span>
              {phase.physical.progression}
            </p>
            <p>
              <span className="learning-detail-label">Rest</span>
              {phase.physical.rest}
            </p>
            <p>
              <span className="learning-detail-label">Effort</span>
              {phase.physical.effortCeiling}
            </p>
            <p className="learning-safety-note">
              <span className="learning-detail-label">Safety</span>
              {phase.physical.stopConditions}
            </p>
          </div>
        </details>
      </div>
    </section>
  );
}
