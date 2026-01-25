import { render, screen } from "@testing-library/react";

import ProjectsPanel from "../ProjectsPanel";

describe("ProjectsPanel", () => {
  it("renders the project list summary", () => {
    render(<ProjectsPanel />);

    expect(screen.getByText("Projects")).toBeInTheDocument();
    expect(screen.getByText("4 items")).toBeInTheDocument();
    expect(screen.getByText("Spring Launch Teaser")).toBeInTheDocument();
  });
});
