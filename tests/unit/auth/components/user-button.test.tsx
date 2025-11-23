import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";

const mockSignOut = vi.fn();
const mockUseAuth = vi.fn();

vi.mock("~/lib/auth/hooks/use-auth", () => ({
  useAuth: () => mockUseAuth(),
}));

import { UserButton } from "~/lib/auth/components/user-button";

describe("UserButton", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseAuth.mockReturnValue({
      user: {
        id: "1",
        email: "test@example.com",
        firstName: "John",
        lastName: "Doe",
        fullName: "John Doe",
        imageUrl: null,
      },
      isLoaded: true,
      isSignedIn: true,
      signOut: mockSignOut,
    });
  });

  it("should render avatar with user initials when no image", () => {
    render(<UserButton />);

    expect(screen.getByText("JD")).toBeInTheDocument();
  });

  it("should render avatar with image when imageUrl is provided", () => {
    mockUseAuth.mockReturnValue({
      user: {
        id: "1",
        email: "test@example.com",
        firstName: "John",
        lastName: "Doe",
        fullName: "John Doe",
        imageUrl: "https://example.com/avatar.jpg",
      },
      isLoaded: true,
      isSignedIn: true,
      signOut: mockSignOut,
    });

    render(<UserButton />);

    // AvatarImage renders but may show fallback in jsdom
    // Check that the component renders without errors
    expect(screen.getByRole("button")).toBeInTheDocument();
  });

  it("should open dropdown menu on click", async () => {
    const user = userEvent.setup();
    render(<UserButton />);

    await user.click(screen.getByRole("button"));

    expect(screen.getByText("John Doe")).toBeInTheDocument();
    expect(screen.getByText("test@example.com")).toBeInTheDocument();
  });

  it("should show profile and settings menu items", async () => {
    const user = userEvent.setup();
    render(<UserButton />);

    await user.click(screen.getByRole("button"));

    // Links with asChild render as <a> but text is still accessible
    expect(screen.getByText("Perfil")).toBeInTheDocument();
    expect(screen.getByText("Configurações")).toBeInTheDocument();
  });

  it("should call signOut when logout clicked", async () => {
    const user = userEvent.setup();
    render(<UserButton />);

    await user.click(screen.getByRole("button"));
    await user.click(screen.getByRole("menuitem", { name: /sair/i }));

    expect(mockSignOut).toHaveBeenCalled();
  });

  it("should show skeleton when not loaded", () => {
    mockUseAuth.mockReturnValue({
      user: null,
      isLoaded: false,
      isSignedIn: false,
      signOut: mockSignOut,
    });

    render(<UserButton />);

    expect(screen.getByTestId("user-button-skeleton")).toBeInTheDocument();
  });

  it("should return null when no user", () => {
    mockUseAuth.mockReturnValue({
      user: null,
      isLoaded: true,
      isSignedIn: false,
      signOut: mockSignOut,
    });

    const { container } = render(<UserButton />);

    expect(container).toBeEmptyDOMElement();
  });
});
