import { render, screen } from "@testing-library/react";

import DemoEditorShell from "../DemoEditorShell";

describe("DemoEditorShell", () => {
  it("renders the top menu items", () => {
    render(<DemoEditorShell />);

    ["File", "View", "Tools", "Packages", "Help"].forEach((label) => {
      expect(screen.getByText(label)).toBeInTheDocument();
    });
  });

  it("shows chat, preview, and timeline sections", () => {
    render(<DemoEditorShell />);

    expect(screen.getByText("AI Director")).toBeInTheDocument();
    expect(screen.getByText("Preview")).toBeInTheDocument();
    expect(screen.getByText("Timeline")).toBeInTheDocument();
  });
});
