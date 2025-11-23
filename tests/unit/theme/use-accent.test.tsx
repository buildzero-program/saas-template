import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, beforeEach } from "vitest";
import { useAccent, ACCENT_OPTIONS, type Accent } from "~/lib/theme/use-accent";

describe("useAccent", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute("data-accent");
  });

  it("should return default accent 'indigo'", () => {
    const { result } = renderHook(() => useAccent());
    expect(result.current.accent).toBe("indigo");
  });

  it("should return all 9 accent options", () => {
    const { result } = renderHook(() => useAccent());
    expect(result.current.options).toHaveLength(9);
    expect(result.current.options).toContain("zinc");
    expect(result.current.options).toContain("indigo");
    expect(result.current.options).toContain("violet");
  });

  it("should update accent when setAccent is called", () => {
    const { result } = renderHook(() => useAccent());

    act(() => {
      result.current.setAccent("red");
    });

    expect(result.current.accent).toBe("red");
  });

  it("should persist accent to localStorage", () => {
    const { result } = renderHook(() => useAccent());

    act(() => {
      result.current.setAccent("emerald");
    });

    expect(localStorage.getItem("prefs:accent")).toBe("emerald");
  });

  it("should apply data-accent attribute to html element", () => {
    const { result } = renderHook(() => useAccent());

    act(() => {
      result.current.setAccent("teal");
    });

    expect(document.documentElement.getAttribute("data-accent")).toBe("teal");
  });

  it("should load persisted accent from localStorage on mount", () => {
    localStorage.setItem("prefs:accent", "cyan");

    const { result } = renderHook(() => useAccent());

    // Wait for useEffect to run
    expect(result.current.accent).toBe("cyan");
  });

  it("should fallback to default if invalid accent in localStorage", () => {
    localStorage.setItem("prefs:accent", "invalid-color");

    const { result } = renderHook(() => useAccent());

    expect(result.current.accent).toBe("indigo");
  });

  it("should accept custom default accent", () => {
    const { result } = renderHook(() => useAccent("violet"));
    expect(result.current.accent).toBe("violet");
  });

  it("should have correct accent type", () => {
    const accents: Accent[] = [
      "zinc",
      "red",
      "orange",
      "yellow",
      "emerald",
      "teal",
      "cyan",
      "indigo",
      "violet",
    ];
    expect(ACCENT_OPTIONS).toEqual(accents);
  });
});
