import { render, screen } from "@testing-library/react";

import EditorWorkspace from "../EditorWorkspace";

describe("EditorWorkspace", () => {
  it("shows preview and timeline panels", () => {
    render(<EditorWorkspace />);

    expect(screen.getByText("Preview")).toBeInTheDocument();
    expect(screen.getByText("Timeline")).toBeInTheDocument();
  });
});
