import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock do useAuth - definido antes do import do componente
const mockSignInWithOAuth = vi.fn();
const mockSignUpWithOAuth = vi.fn();

vi.mock("~/lib/auth/hooks/use-auth", () => ({
  useAuth: () => ({
    signInWithOAuth: mockSignInWithOAuth,
    signUpWithOAuth: mockSignUpWithOAuth,
    isLoaded: true,
  }),
}));

// Import após o mock
import { OAuthButton } from "~/lib/auth/components/oauth-button";

describe("OAuthButton", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Google Button", () => {
    it("should render Google button with correct text", () => {
      render(<OAuthButton provider="oauth_google" />);

      expect(
        screen.getByRole("button", { name: /google/i })
      ).toBeInTheDocument();
    });

    it("should render Google icon", () => {
      render(<OAuthButton provider="oauth_google" />);

      expect(screen.getByTestId("google-icon")).toBeInTheDocument();
    });

    it("should call signInWithOAuth with google provider on click", async () => {
      const user = userEvent.setup();
      render(<OAuthButton provider="oauth_google" />);

      await user.click(screen.getByRole("button"));

      expect(mockSignInWithOAuth).toHaveBeenCalledWith({
        provider: "oauth_google",
      });
    });
  });

  describe("GitHub Button", () => {
    it("should render GitHub button with correct text", () => {
      render(<OAuthButton provider="oauth_github" />);

      expect(
        screen.getByRole("button", { name: /github/i })
      ).toBeInTheDocument();
    });

    it("should render GitHub icon", () => {
      render(<OAuthButton provider="oauth_github" />);

      expect(screen.getByTestId("github-icon")).toBeInTheDocument();
    });

    it("should call signInWithOAuth with github provider on click", async () => {
      const user = userEvent.setup();
      render(<OAuthButton provider="oauth_github" />);

      await user.click(screen.getByRole("button"));

      expect(mockSignInWithOAuth).toHaveBeenCalledWith({
        provider: "oauth_github",
      });
    });
  });

  describe("Sign Up Mode", () => {
    it("should call signUpWithOAuth when mode is signup", async () => {
      const user = userEvent.setup();
      render(<OAuthButton provider="oauth_google" mode="signup" />);

      await user.click(screen.getByRole("button"));

      expect(mockSignUpWithOAuth).toHaveBeenCalledWith({
        provider: "oauth_google",
      });
      expect(mockSignInWithOAuth).not.toHaveBeenCalled();
    });
  });

  describe("Loading State", () => {
    it("should show loading spinner while authenticating", async () => {
      // Mock que nunca resolve
      mockSignInWithOAuth.mockImplementation(
        () => new Promise(() => {})
      );

      const user = userEvent.setup();
      render(<OAuthButton provider="oauth_google" />);

      await user.click(screen.getByRole("button"));

      expect(screen.getByTestId("loading-spinner")).toBeInTheDocument();
      expect(screen.getByRole("button")).toBeDisabled();
    });
  });

  describe("Custom className", () => {
    it("should accept and apply custom className", () => {
      render(<OAuthButton provider="oauth_google" className="custom-class" />);

      expect(screen.getByRole("button")).toHaveClass("custom-class");
    });
  });
});
