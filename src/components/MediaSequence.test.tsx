import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { getPhase } from "../content/curriculum";
import { MediaSequence } from "./MediaSequence";

describe("MediaSequence", () => {
  it("offers explicit controls and mirrors safe images for left-handed users", () => {
    render(<MediaSequence sequence={getPhase("forehand", "turn").media} handedness="left" />);
    expect(screen.getByText("Frame 1 of 2")).toBeInTheDocument();
    expect(screen.getByRole("img")).toHaveClass("is-mirrored");
    fireEvent.click(screen.getByRole("button", { name: "Next frame" }));
    expect(screen.getByText("Frame 2 of 2")).toBeInTheDocument();
  });
});
