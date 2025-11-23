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

import { SignUpForm } from "~/lib/auth/components/sign-up-form";

describe("SignUpForm", () => {
  it("should render the title 'Criar conta'", () => {
    render(<SignUpForm />);

    expect(screen.getByText("Criar conta")).toBeInTheDocument();
  });

  it("should render the description text", () => {
    render(<SignUpForm />);

    expect(screen.getByText(/comece sua jornada/i)).toBeInTheDocument();
  });

  it("should render Google OAuth button with signup mode", () => {
    render(<SignUpForm />);

    expect(
      screen.getByRole("button", { name: /google/i })
    ).toBeInTheDocument();
  });

  it("should render GitHub OAuth button with signup mode", () => {
    render(<SignUpForm />);

    expect(
      screen.getByRole("button", { name: /github/i })
    ).toBeInTheDocument();
  });

  it("should render sign in link pointing to /sign-in", () => {
    render(<SignUpForm />);

    const link = screen.getByRole("link", { name: /entrar/i });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute("href", "/sign-in");
  });

  it("should render 'Já tem uma conta?' text", () => {
    render(<SignUpForm />);

    expect(screen.getByText(/já tem uma conta/i)).toBeInTheDocument();
  });
});
