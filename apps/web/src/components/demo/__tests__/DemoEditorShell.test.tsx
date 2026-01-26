import { render, screen } from "@testing-library/react";

// Mock useRouter since components might use it
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => "/demo",
}));

// Mock useUser hook
vi.mock("@clerk/nextjs", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    // @ts-expect-error - mock
    ...actual,
    useUser: () => ({
      user: {
        fullName: "Test User",
        imageUrl: "https://example.com/avatar.png",
        emailAddresses: [{ emailAddress: "test@example.com" }],
      },
      isSignedIn: true,
      isLoaded: true,
    }),
    ClerkProvider: ({ children }: { children: React.ReactNode }) => (
      <>{children}</>
    ),
    SignedOut: ({ children }: { children: React.ReactNode }) => <>{children}</>,
    SignedIn: ({ children }: { children: React.ReactNode }) => <>{children}</>,
    UserButton: () => <div>User Button</div>,
  };
});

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

    // AI Chat Panel is rendered twice (once for desktop, once for mobile)
    // We just need to check if at least one instance is present
    expect(screen.getAllByText("AI Director")[0]).toBeInTheDocument();
    expect(screen.getByText("Preview")).toBeInTheDocument();
    // Timeline also has multiple matches because of the "Timeline" label in the header
    // so we look for "Sequence 01" which is more unique to the panel content
    expect(screen.getByText("Sequence 01")).toBeInTheDocument();
  });
});
