import { fireEvent, render, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { getPhase } from "../content/curriculum";
import { MediaSequence } from "./MediaSequence";

describe("MediaSequence", () => {
  it("shows both ordered frames and a movement cue over only the second image", () => {
    const { container } = render(
      <MediaSequence sequence={getPhase("forehand", "turn").media} handedness="right" />,
    );
    const view = within(container);

    const frames = view.getAllByRole("listitem");
    expect(frames).toHaveLength(2);
    expect(view.getByAltText("The split landing leaves both directions available.")).toBeInTheDocument();
    expect(view.getByAltText("Shoulders and racket prepare together before the bounce.")).toBeInTheDocument();
    expect(container.querySelectorAll(".media-frame__motion")).toHaveLength(1);
    expect(frames[0].querySelector(".media-frame__motion")).toBeNull();
    expect(frames[1].querySelector(".media-frame__motion")).toBeInTheDocument();
    expect(view.getByRole("img", { name: "Rotate the shoulders and racket together" })).toHaveAttribute("data-anchor", "center-right");
  });

  it("mirrors both frames and handed movement cues for a left-handed player", () => {
    const { container } = render(<MediaSequence sequence={getPhase("forehand", "turn").media} handedness="left" />);
    const view = within(container);

    const athleteFrames = [
      view.getByAltText("The split landing leaves both directions available."),
      view.getByAltText("Shoulders and racket prepare together before the bounce."),
    ];
    expect(athleteFrames.every((image) => image.classList.contains("is-mirrored"))).toBe(true);

    const motion = view.getByRole("img", { name: "Rotate the shoulders and racket together" });
    expect(motion).toHaveAttribute("data-mirrored", "true");
    expect(motion).toHaveAttribute("data-anchor", "center-left");
    expect(motion.querySelector("svg")).toHaveStyle({ transform: "scaleX(-1) rotate(0deg)" });
  });

  it("does not mirror vertical motion cues", () => {
    const { container } = render(<MediaSequence sequence={getPhase("serve", "toss").media} handedness="left" />);
    const view = within(container);

    const motion = view.getByRole("img", { name: "Lift the tossing arm and ball upward" });
    expect(motion).toHaveAttribute("data-mirrored", "false");
    expect(motion).toHaveAttribute("data-anchor", "center-right");
    expect(motion.querySelector("svg")).toHaveStyle({ transform: "rotate(-90deg)" });
  });

  it("mirrors a leftward forehand move into a rightward left-handed move", () => {
    const { container } = render(<MediaSequence sequence={getPhase("forehand", "move").media} handedness="left" />);
    const motion = within(container).getByRole("img", { name: "Move laterally toward the forehand contact area" });

    expect(motion).toHaveAttribute("data-mirrored", "true");
    expect(motion).toHaveAttribute("data-anchor", "top-left");
    expect(motion.querySelector("svg")).toHaveStyle({ transform: "scaleX(-1) rotate(180deg)" });
  });

  it("falls back each failed image independently and keeps its caption accessible", () => {
    const sequence = getPhase("backhand", "space").media;
    const { container } = render(<MediaSequence sequence={sequence} handedness="right" />);
    const view = within(container);

    fireEvent.error(view.getByAltText(sequence.frames[0].alt));

    expect(view.getByRole("img", { name: "Frame 1 image unavailable" })).toBeInTheDocument();
    expect(view.getByAltText(sequence.frames[1].alt)).toBeInTheDocument();
    expect(view.getByText(sequence.frames[0].caption)).toHaveClass("sr-only");
    expect(container.querySelectorAll(".media-frame__motion")).toHaveLength(1);
  });
});
