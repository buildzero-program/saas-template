import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { useAvatarReady } from "~/hooks/use-avatar-ready";

describe("useAvatarReady", () => {
  let mockImage: {
    onload: (() => void) | null;
    onerror: (() => void) | null;
    src: string;
  };

  beforeEach(() => {
    mockImage = {
      onload: null,
      onerror: null,
      src: "",
    };

    // Mock Image as a class constructor
    class MockImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      private _src = "";

      get src() {
        return this._src;
      }

      set src(value: string) {
        this._src = value;
        mockImage.src = value;
        // Copy handlers to the shared mockImage for test access
        mockImage.onload = this.onload;
        mockImage.onerror = this.onerror;
      }

      constructor() {
        // Store reference so tests can trigger onload/onerror
        setTimeout(() => {
          mockImage.onload = this.onload;
          mockImage.onerror = this.onerror;
        }, 0);
      }
    }

    vi.stubGlobal("Image", MockImage);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("should return true immediately when url is empty", () => {
    const { result } = renderHook(() => useAvatarReady(""));
    expect(result.current).toBe(true);
  });

  it("should return true immediately when url is null", () => {
    const { result } = renderHook(() => useAvatarReady(null));
    expect(result.current).toBe(true);
  });

  it("should return true immediately when url is undefined", () => {
    const { result } = renderHook(() => useAvatarReady(undefined));
    expect(result.current).toBe(true);
  });

  it("should return false initially when url is provided", () => {
    const { result } = renderHook(() =>
      useAvatarReady("https://example.com/avatar.jpg")
    );
    expect(result.current).toBe(false);
  });

  it("should return true after image loads successfully", async () => {
    const { result } = renderHook(() =>
      useAvatarReady("https://example.com/avatar.jpg")
    );

    expect(result.current).toBe(false);

    // Simulate image load
    mockImage.onload?.();

    await waitFor(() => {
      expect(result.current).toBe(true);
    });
  });

  it("should return true after image fails to load", async () => {
    const { result } = renderHook(() =>
      useAvatarReady("https://example.com/broken.jpg")
    );

    expect(result.current).toBe(false);

    // Simulate image error
    mockImage.onerror?.();

    await waitFor(() => {
      expect(result.current).toBe(true);
    });
  });

  it("should set image src to the provided url", () => {
    renderHook(() => useAvatarReady("https://example.com/avatar.jpg"));
    expect(mockImage.src).toBe("https://example.com/avatar.jpg");
  });

  it("should reset ready state when url changes", async () => {
    const { result, rerender } = renderHook(
      ({ url }) => useAvatarReady(url),
      { initialProps: { url: "https://example.com/avatar1.jpg" } }
    );

    // Load first image
    mockImage.onload?.();
    await waitFor(() => {
      expect(result.current).toBe(true);
    });

    // Change URL
    rerender({ url: "https://example.com/avatar2.jpg" });

    // Should be false again while loading new image
    expect(result.current).toBe(false);
  });
});
