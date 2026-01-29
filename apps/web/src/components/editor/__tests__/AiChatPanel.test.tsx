import { render, screen } from "@testing-library/react";

import AiChatPanel from "../AiChatPanel";

describe("AiChatPanel", () => {
  it("renders the header and seeded messages", () => {
    render(<AiChatPanel />);

    expect(screen.getByText("AI Director")).toBeInTheDocument();
    expect(
      screen.getByText("Create a 30 second product launch for Anni Video.")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Got it. I will draft a storyboard and timeline.")
    ).toBeInTheDocument();
  });

  it("renders the chat composer", () => {
    render(<AiChatPanel />);

    expect(
      screen.getByPlaceholderText("Describe the video you want to make...")
    ).toBeInTheDocument();
    // The send button now uses an icon instead of text
    expect(screen.getByRole("button", { name: "" })).toBeInTheDocument();
  });
});
