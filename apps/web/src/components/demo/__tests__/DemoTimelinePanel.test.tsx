import { fireEvent, render, screen } from "@testing-library/react";

import DemoTimelinePanel from "../DemoTimelinePanel";

const defaultProps = {
  isPlaying: false,
  onPlayToggle: vi.fn(),
};

describe("DemoTimelinePanel", () => {
  it("renders the initial tracks", () => {
    render(<DemoTimelinePanel {...defaultProps} />);

    expect(screen.getByText("Track 1")).toBeInTheDocument();
    expect(screen.getByText("Track 2")).toBeInTheDocument();
    expect(screen.getByText("Track 3")).toBeInTheDocument();
  });

  it("adds a track when clicking Add track", () => {
    render(<DemoTimelinePanel {...defaultProps} />);

    expect(screen.getAllByTestId("demo-track")).toHaveLength(3);
    // The button contains an icon and the text "Track"
    fireEvent.click(screen.getByRole("button", { name: /Track/i }));
    expect(screen.getAllByTestId("demo-track")).toHaveLength(4);
  });

  it("updates the duration label when the input changes", () => {
    render(<DemoTimelinePanel {...defaultProps} />);

    const durationInput = screen.getByLabelText("Track duration");
    fireEvent.change(durationInput, { target: { value: "18" } });

    expect(screen.getByText("Duration: 18s")).toBeInTheDocument();
  });
});
