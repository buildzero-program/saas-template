import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { I18nProvider, useI18n } from "~/lib/i18n";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    refresh: vi.fn(),
  }),
}));

// Wrapper with provider
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <I18nProvider>{children}</I18nProvider>
);

describe("useI18n", () => {
  beforeEach(() => {
    // Clear cookies
    document.cookie = "NEXT_LOCALE=; max-age=0; path=/";
  });

  it("should return default locale pt-BR", () => {
    const { result } = renderHook(() => useI18n(), { wrapper });
    expect(result.current.locale).toBe("pt-BR");
  });

  it("should translate keys correctly in pt-BR", () => {
    const { result } = renderHook(() => useI18n(), { wrapper });
    expect(result.current.t("settings")).toBe("Configurações");
    expect(result.current.t("dashboard")).toBe("Dashboard");
  });

  it("should change locale and update translations", () => {
    const { result } = renderHook(() => useI18n(), { wrapper });

    act(() => {
      result.current.setLocale("en");
    });

    expect(result.current.locale).toBe("en");
    expect(result.current.t("settings")).toBe("Settings");
  });

  it("should persist locale to cookie", () => {
    const { result } = renderHook(() => useI18n(), { wrapper });

    act(() => {
      result.current.setLocale("es");
    });

    expect(document.cookie).toContain("NEXT_LOCALE=es");
  });

  it("should return key if translation not found", () => {
    const { result } = renderHook(() => useI18n(), { wrapper });
    expect(result.current.t("nonexistent_key")).toBe("nonexistent_key");
  });

  it("should throw error if used outside provider", () => {
    expect(() => {
      renderHook(() => useI18n());
    }).toThrow("useI18n must be used within I18nProvider");
  });

  it("should translate to Spanish correctly", () => {
    const { result } = renderHook(() => useI18n(), { wrapper });

    act(() => {
      result.current.setLocale("es");
    });

    expect(result.current.t("settings")).toBe("Configuraciones");
    expect(result.current.t("logout")).toBe("Cerrar sesión");
  });

  it("should have all required translation keys", () => {
    const { result } = renderHook(() => useI18n(), { wrapper });

    // Check essential keys exist
    const essentialKeys = [
      "dashboard",
      "settings",
      "profile",
      "logout",
      "themes",
      "language",
      "light",
      "dark",
      "auto",
    ];

    for (const key of essentialKeys) {
      expect(result.current.t(key)).not.toBe(key);
    }
  });
});
