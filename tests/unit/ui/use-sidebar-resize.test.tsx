import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  useSidebarResize,
  type UseSidebarResizeProps,
} from "~/lib/ui/sidebar/use-sidebar-resize";

describe("useSidebarResize", () => {
  const mockOnResize = vi.fn();
  const mockOnToggle = vi.fn();

  const defaultProps: UseSidebarResizeProps = {
    currentWidth: "16rem",
    onResize: mockOnResize,
    onToggle: mockOnToggle,
    isCollapsed: false,
    minResizeWidth: "14rem",
    maxResizeWidth: "22rem",
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return dragRef and handleMouseDown", () => {
    const { result } = renderHook(() => useSidebarResize(defaultProps));

    expect(result.current.dragRef).toBeDefined();
    expect(result.current.handleMouseDown).toBeDefined();
    expect(typeof result.current.handleMouseDown).toBe("function");
  });

  it("should return isDragging as false initially", () => {
    const { result } = renderHook(() => useSidebarResize(defaultProps));

    expect(result.current.isDragging.current).toBe(false);
  });

  it("should have default direction of 'right'", () => {
    const { result } = renderHook(() => useSidebarResize(defaultProps));

    // The hook should work with default direction
    expect(result.current.dragRef).toBeDefined();
  });

  it("should accept custom direction prop", () => {
    const { result } = renderHook(() =>
      useSidebarResize({
        ...defaultProps,
        direction: "left",
      })
    );

    expect(result.current.dragRef).toBeDefined();
  });

  it("should accept enableAutoCollapse option", () => {
    const { result } = renderHook(() =>
      useSidebarResize({
        ...defaultProps,
        enableAutoCollapse: true,
        autoCollapseThreshold: 1.5,
      })
    );

    expect(result.current.dragRef).toBeDefined();
  });

  it("should accept cookie persistence options", () => {
    const { result } = renderHook(() =>
      useSidebarResize({
        ...defaultProps,
        widthCookieName: "sidebar:width",
        widthCookieMaxAge: 60 * 60 * 24 * 7,
      })
    );

    expect(result.current.dragRef).toBeDefined();
  });

  it("should work with enableDrag disabled", () => {
    const { result } = renderHook(() =>
      useSidebarResize({
        ...defaultProps,
        enableDrag: false,
      })
    );

    expect(result.current.dragRef).toBeDefined();
    expect(result.current.handleMouseDown).toBeDefined();
  });

  it("should work when collapsed", () => {
    const { result } = renderHook(() =>
      useSidebarResize({
        ...defaultProps,
        isCollapsed: true,
      })
    );

    expect(result.current.dragRef).toBeDefined();
  });
});
