import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";

// Mock do useAuth
vi.mock("~/lib/auth/hooks/use-auth", () => ({
  useAuth: () => ({
    signInWithOAuth: vi.fn(),
    signUpWithOAuth: vi.fn(),
    isLoaded: true,
  }),
}));

import { SignInForm } from "~/lib/auth/components/sign-in-form";

describe("SignInForm", () => {
  it("should render the title 'Entrar'", () => {
    render(<SignInForm />);

    expect(screen.getByText("Entrar")).toBeInTheDocument();
  });

  it("should render the description text", () => {
    render(<SignInForm />);

    expect(screen.getByText(/bem-vindo de volta/i)).toBeInTheDocument();
  });

  it("should render Google OAuth button", () => {
    render(<SignInForm />);

    expect(
      screen.getByRole("button", { name: /google/i })
    ).toBeInTheDocument();
  });

  it("should render GitHub OAuth button", () => {
    render(<SignInForm />);

    expect(
      screen.getByRole("button", { name: /github/i })
    ).toBeInTheDocument();
  });

  it("should render sign up link pointing to /sign-up", () => {
    render(<SignInForm />);

    const link = screen.getByRole("link", { name: /criar conta/i });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute("href", "/sign-up");
  });

  it("should render 'Não tem uma conta?' text", () => {
    render(<SignInForm />);

    expect(screen.getByText(/não tem uma conta/i)).toBeInTheDocument();
  });
});
