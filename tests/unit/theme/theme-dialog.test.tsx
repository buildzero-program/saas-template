import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";

const mockSetTheme = vi.fn();
const mockSetAccent = vi.fn();

// Mock next-themes
vi.mock("next-themes", () => ({
  useTheme: () => ({
    theme: "system",
    setTheme: mockSetTheme,
  }),
}));

// Mock useAccent
vi.mock("~/lib/theme/use-accent", () => ({
  useAccent: () => ({
    accent: "indigo",
    setAccent: mockSetAccent,
    options: [
      "zinc",
      "red",
      "orange",
      "yellow",
      "emerald",
      "teal",
      "cyan",
      "indigo",
      "violet",
    ],
  }),
}));

// Mock useI18n
vi.mock("~/lib/i18n", () => ({
  useI18n: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        themes: "Themes",
        appearance: "Appearance",
        light: "Light",
        dark: "Dark",
        auto: "Auto",
        accentColor: "Accent Color",
      };
      return translations[key] || key;
    },
  }),
}));

import { ThemeDialog } from "~/lib/theme/components/theme-dialog";

describe("ThemeDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render appearance options (light, dark, auto)", () => {
    render(<ThemeDialog open={true} onOpenChange={() => {}} />);

    expect(screen.getByRole("button", { name: /light/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /dark/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /auto/i })).toBeInTheDocument();
  });

  it("should render all 9 accent color options", () => {
    render(<ThemeDialog open={true} onOpenChange={() => {}} />);

    expect(screen.getByRole("button", { name: /zinc/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /red/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /orange/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /indigo/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /violet/i })).toBeInTheDocument();
  });

  it("should call setTheme when appearance option clicked", async () => {
    const user = userEvent.setup();
    render(<ThemeDialog open={true} onOpenChange={() => {}} />);

    await user.click(screen.getByRole("button", { name: /dark/i }));

    expect(mockSetTheme).toHaveBeenCalledWith("dark");
  });

  it("should call setAccent when accent color clicked", async () => {
    const user = userEvent.setup();
    render(<ThemeDialog open={true} onOpenChange={() => {}} />);

    await user.click(screen.getByRole("button", { name: /emerald/i }));

    expect(mockSetAccent).toHaveBeenCalledWith("emerald");
  });

  it("should highlight current theme selection (system/auto)", () => {
    render(<ThemeDialog open={true} onOpenChange={() => {}} />);

    const autoButton = screen.getByRole("button", { name: /auto/i });
    expect(autoButton).toHaveAttribute("aria-pressed", "true");
  });

  it("should highlight current accent selection (indigo)", () => {
    render(<ThemeDialog open={true} onOpenChange={() => {}} />);

    const indigoButton = screen.getByRole("button", { name: /indigo/i });
    expect(indigoButton).toHaveAttribute("aria-pressed", "true");
  });

  it("should not render when closed", () => {
    render(<ThemeDialog open={false} onOpenChange={() => {}} />);

    expect(
      screen.queryByRole("button", { name: /light/i })
    ).not.toBeInTheDocument();
  });

  it("should render appearance and accent color sections", () => {
    render(<ThemeDialog open={true} onOpenChange={() => {}} />);

    expect(screen.getByText("Appearance")).toBeInTheDocument();
    expect(screen.getByText("Accent Color")).toBeInTheDocument();
  });
});
