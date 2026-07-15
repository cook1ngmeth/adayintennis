import { fireEvent, render, within } from "@testing-library/react";
import {
  Activity,
  BadgeCheck,
  Footprints,
  NotebookPen,
  PersonStanding,
  Target,
} from "lucide-react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { getPhase } from "../content/curriculum";
import { buildSessionSteps } from "../session";
import {
  ExerciseModule,
  practiceKindIcons,
  SessionPlanPreview,
} from "./LearningExerciseList";

describe("practiceKindIcons", () => {
  it("maps every practice kind to its semantic learning icon", () => {
    expect(Object.keys(practiceKindIcons)).toEqual([
      "warmup",
      "technique",
      "footwork",
      "physical",
      "benchmark",
      "log",
    ]);
    expect(practiceKindIcons).toEqual({
      warmup: Activity,
      technique: Target,
      footwork: Footprints,
      physical: PersonStanding,
      benchmark: BadgeCheck,
      log: NotebookPen,
    });
  });
});

describe("SessionPlanPreview", () => {
  it("renders the complete six-step read-only session plan with expandable guidance", () => {
    const steps = buildSessionSteps(getPhase("forehand", "turn"), 20, "shape", "good");
    const { container } = render(
      <MemoryRouter>
        <SessionPlanPreview steps={steps} duration={20} />
      </MemoryRouter>,
    );

    expect(within(container).getByRole("heading", { name: "Your session · 20 min" })).toBeInTheDocument();

    const plan = within(container).getByRole("list", { name: "Session plan" });
    const rows = within(plan).getAllByRole("listitem");
    expect(rows).toHaveLength(6);
    expect(plan.querySelectorAll(":scope > li > details.learning-exercise-row")).toHaveLength(6);
    expect(within(plan).queryByRole("checkbox")).not.toBeInTheDocument();

    const firstSummary = within(rows[0]).getByText(steps[0].title).closest("summary");
    const firstDetails = firstSummary?.closest("details");
    expect(firstSummary).not.toBeNull();
    expect(firstDetails).not.toHaveAttribute("open");

    fireEvent.click(firstSummary!);

    expect(firstDetails).toHaveAttribute("open");
    expect(within(rows[0]).getByText(steps[0].instruction)).toBeInTheDocument();
    expect(within(rows[0]).getByText(steps[0].detail)).toBeInTheDocument();
  });
});

describe("ExerciseModule", () => {
  it("links to the canonical stage lesson and exposes two stable read-only exercises", () => {
    const phase = getPhase("forehand", "turn");
    const { container } = render(
      <MemoryRouter>
        <ExerciseModule
          strokeId="forehand"
          phase={phase}
          phaseIndex={2}
          stageId="movement"
        />
      </MemoryRouter>,
    );
    const view = within(container);

    expect(view.getByRole("region", { name: "Turn exercises" })).toBeInTheDocument();
    expect(view.getByRole("link", { name: "Turn" })).toHaveAttribute(
      "href",
      "/skills/forehand/turn?stage=movement",
    );
    expect(view.getByText(phase.stageVariants.movement.focus)).toBeInTheDocument();
    expect(view.getByText(phase.stageVariants.movement.benchmark)).toBeInTheDocument();

    const rows = container.querySelectorAll("details.learning-exercise-row");
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveAttribute("id", "forehand:turn:drill");
    expect(rows[0]).toHaveAttribute("data-exercise-key", "forehand:turn:drill");
    expect(rows[1]).toHaveAttribute("id", "forehand:turn:physical");
    expect(rows[1]).toHaveAttribute("data-exercise-key", "forehand:turn:physical");
    expect(view.queryByRole("checkbox")).not.toBeInTheDocument();

    fireEvent.click(view.getByText("Court drill").closest("summary")!);
    expect(rows[0]).toHaveAttribute("open");
    expect(view.getByText(phase.drill.setup)).toBeInTheDocument();
    expect(view.getByText(phase.drill.regression)).toBeInTheDocument();
    expect(view.getByText(phase.drill.progression)).toBeInTheDocument();

    fireEvent.click(view.getByText("Body exercise").closest("summary")!);
    expect(rows[1]).toHaveAttribute("open");
    expect(view.getByText(phase.physical.purpose)).toBeInTheDocument();
    expect(view.getByText(phase.physical.rest)).toBeInTheDocument();
    expect(view.getByText(phase.physical.effortCeiling)).toBeInTheDocument();
    expect(view.getByText(phase.physical.stopConditions)).toBeInTheDocument();
  });
});
