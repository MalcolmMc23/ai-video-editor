import { fireEvent, render, screen } from "@testing-library/react";

import DemoTimelinePanel from "../DemoTimelinePanel";

describe("DemoTimelinePanel", () => {
  it("renders the initial tracks", () => {
    render(<DemoTimelinePanel />);

    expect(screen.getByText("Track 1")).toBeInTheDocument();
    expect(screen.getByText("Track 2")).toBeInTheDocument();
    expect(screen.getByText("Track 3")).toBeInTheDocument();
  });

  it("adds a track when clicking Add track", () => {
    render(<DemoTimelinePanel />);

    expect(screen.getAllByTestId("demo-track")).toHaveLength(3);
    fireEvent.click(screen.getByRole("button", { name: "Add track" }));
    expect(screen.getAllByTestId("demo-track")).toHaveLength(4);
  });

  it("updates the duration label when the input changes", () => {
    render(<DemoTimelinePanel />);

    const durationInput = screen.getByLabelText("Track duration");
    fireEvent.change(durationInput, { target: { value: "18" } });

    expect(screen.getByText("Duration: 18s")).toBeInTheDocument();
  });
});
