"use client";

import { useRef, useCallback, useEffect, useMemo } from "react";

export interface UseSidebarResizeProps {
  /** Direction of the resize handle: 'left' for right panels, 'right' for left panels */
  direction?: "left" | "right";
  /** Current width of the panel */
  currentWidth: string;
  /** Callback to update width when resizing */
  onResize: (width: string) => void;
  /** Callback to toggle panel visibility */
  onToggle?: () => void;
  /** Whether the panel is currently collapsed */
  isCollapsed?: boolean;
  /** Minimum resize width */
  minResizeWidth?: string;
  /** Maximum resize width */
  maxResizeWidth?: string;
  /** Whether to enable auto-collapse when dragged below threshold */
  enableAutoCollapse?: boolean;
  /** Auto-collapse threshold as percentage of minResizeWidth */
  autoCollapseThreshold?: number;
  /** Threshold to expand when dragging in opposite direction (0.0-1.0) */
  expandThreshold?: number;
  /** Whether to enable drag functionality */
  enableDrag?: boolean;
  /** Callback to update dragging rail state */
  setIsDraggingRail?: (isDragging: boolean) => void;
  /** Cookie name for persisting width */
  widthCookieName?: string;
  /** Cookie max age in seconds */
  widthCookieMaxAge?: number;
  /** Whether to enable toggle functionality */
  enableToggle?: boolean;
}

interface WidthUnit {
  value: number;
  unit: "rem" | "px";
}

/** Parse width string into value and unit */
function parseWidth(width: string): WidthUnit {
  const unit = width.endsWith("rem") ? "rem" : "px";
  const value = Number.parseFloat(width);
  return { value, unit };
}

/** Convert any width to pixels for calculations */
function toPx(width: string): number {
  const { value, unit } = parseWidth(width);
  return unit === "rem" ? value * 16 : value;
}

/** Format width value with unit */
function formatWidth(value: number, unit: "rem" | "px"): string {
  return `${unit === "rem" ? value.toFixed(1) : Math.round(value)}${unit}`;
}

/**
 * A versatile hook for handling resizable sidebar panels
 * Works for both sidebar (left side) and artifacts (right side) panels
 * Supports VS Code-like continuous drag to collapse/expand
 */
export function useSidebarResize({
  direction = "right",
  currentWidth,
  onResize,
  onToggle,
  isCollapsed = false,
  minResizeWidth = "14rem",
  maxResizeWidth = "24rem",
  enableToggle = true,
  enableAutoCollapse = true,
  autoCollapseThreshold = 1.5,
  expandThreshold = 0.2,
  enableDrag = true,
  setIsDraggingRail = () => {},
  widthCookieName,
  widthCookieMaxAge = 60 * 60 * 24 * 7,
}: UseSidebarResizeProps) {
  // Refs for tracking drag state
  const dragRef = useRef<HTMLButtonElement>(null);
  const startWidth = useRef(0);
  const startX = useRef(0);
  const isDragging = useRef(false);
  const isInteractingWithRail = useRef(false);
  const lastWidth = useRef(0);
  const lastTogglePoint = useRef(0);
  const toggleCooldown = useRef(false);
  const lastToggleTime = useRef(0);
  const dragDistanceFromToggle = useRef(0);
  const lastDragDirection = useRef<"expand" | "collapse" | null>(null);

  // Memoize min/max width calculations
  const minWidthPx = useMemo(() => toPx(minResizeWidth), [minResizeWidth]);
  const maxWidthPx = useMemo(() => toPx(maxResizeWidth), [maxResizeWidth]);

  // Persist width to cookie if cookie name is provided
  const persistWidth = useCallback(
    (width: string) => {
      if (widthCookieName && typeof document !== "undefined") {
        document.cookie = `${widthCookieName}=${width}; path=/; max-age=${widthCookieMaxAge}`;
      }
    },
    [widthCookieName, widthCookieMaxAge]
  );

  // Helper to determine if width is increasing based on direction
  const isIncreasingWidth = useCallback(
    (currentX: number, referenceX: number): boolean => {
      return direction === "left"
        ? currentX < referenceX
        : currentX > referenceX;
    },
    [direction]
  );

  // Calculate width based on mouse position and direction
  const calculateWidth = useCallback(
    (e: MouseEvent, initialX: number, initialWidth: number): number => {
      const deltaX = e.clientX - initialX;
      if (direction === "left") {
        return initialWidth - deltaX;
      }
      return initialWidth + deltaX;
    },
    [direction]
  );

  // Handle mouse down on resize handle
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      isInteractingWithRail.current = true;

      if (!enableDrag) return;

      const currentWidthPx = isCollapsed ? 0 : toPx(currentWidth);
      startWidth.current = currentWidthPx;
      startX.current = e.clientX;
      lastWidth.current = currentWidthPx;
      lastTogglePoint.current = e.clientX;
      lastDragDirection.current = null;
      toggleCooldown.current = false;
      lastToggleTime.current = 0;
      dragDistanceFromToggle.current = 0;

      e.preventDefault();
    },
    [enableDrag, isCollapsed, currentWidth]
  );

  // Handle mouse movement and resizing
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isInteractingWithRail.current) return;

      const deltaX = Math.abs(e.clientX - startX.current);
      if (!isDragging.current && deltaX > 5) {
        isDragging.current = true;
        setIsDraggingRail(true);
      }

      if (!isDragging.current) return;

      const { unit } = parseWidth(currentWidth);

      // Determine current drag direction
      const currentDragDirection = isIncreasingWidth(
        e.clientX,
        lastTogglePoint.current
      )
        ? "expand"
        : "collapse";

      if (lastDragDirection.current !== currentDragDirection) {
        lastDragDirection.current = currentDragDirection;
      }

      dragDistanceFromToggle.current = Math.abs(
        e.clientX - lastTogglePoint.current
      );

      // Check for toggle cooldown
      const now = Date.now();
      if (toggleCooldown.current && now - lastToggleTime.current > 200) {
        toggleCooldown.current = false;
      }

      // Handle toggling between collapsed and expanded states
      if (!toggleCooldown.current) {
        // Handle collapsing when expanded
        if (enableAutoCollapse && onToggle && !isCollapsed) {
          const currentDragWidth = calculateWidth(
            e,
            startX.current,
            startWidth.current
          );

          let shouldCollapse = false;
          if (autoCollapseThreshold <= 1.0) {
            shouldCollapse =
              currentDragWidth <= minWidthPx * autoCollapseThreshold;
          } else {
            if (currentDragWidth <= minWidthPx) {
              const extraDragNeeded = minWidthPx * (autoCollapseThreshold - 1.0);
              const distanceBeyondMin = minWidthPx - currentDragWidth;
              shouldCollapse = distanceBeyondMin >= extraDragNeeded;
            }
          }

          if (currentDragDirection === "collapse" && shouldCollapse) {
            onToggle();
            lastTogglePoint.current = e.clientX;
            toggleCooldown.current = true;
            lastToggleTime.current = now;
            return;
          }
        }

        // Handle expanding when collapsed
        if (
          onToggle &&
          isCollapsed &&
          currentDragDirection === "expand" &&
          dragDistanceFromToggle.current > minWidthPx * expandThreshold
        ) {
          onToggle();
          const initialWidth = calculateWidth(
            e,
            startX.current,
            startWidth.current
          );
          const clampedWidth = Math.max(
            minWidthPx,
            Math.min(maxWidthPx, initialWidth)
          );
          const formattedWidth = formatWidth(
            unit === "rem" ? clampedWidth / 16 : clampedWidth,
            unit
          );
          onResize(formattedWidth);
          persistWidth(formattedWidth);
          lastTogglePoint.current = e.clientX;
          toggleCooldown.current = true;
          lastToggleTime.current = now;
          return;
        }
      }

      // Skip width calculations if panel is collapsed
      if (isCollapsed) return;

      // Calculate new width
      const newWidthPx = calculateWidth(e, startX.current, startWidth.current);
      const clampedWidthPx = Math.max(
        minWidthPx,
        Math.min(maxWidthPx, newWidthPx)
      );
      const newWidth = unit === "rem" ? clampedWidthPx / 16 : clampedWidthPx;
      const formattedWidth = formatWidth(newWidth, unit);

      onResize(formattedWidth);
      persistWidth(formattedWidth);
      lastWidth.current = clampedWidthPx;
    };

    const handleMouseUp = () => {
      if (!isInteractingWithRail.current) return;

      // Handle click (not drag) behavior
      if (!isDragging.current && onToggle && enableToggle) {
        onToggle();
      }

      // Reset all state
      isDragging.current = false;
      isInteractingWithRail.current = false;
      lastWidth.current = 0;
      lastDragDirection.current = null;
      lastTogglePoint.current = 0;
      toggleCooldown.current = false;
      lastToggleTime.current = 0;
      dragDistanceFromToggle.current = 0;
      setIsDraggingRail(false);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [
    onResize,
    onToggle,
    isCollapsed,
    currentWidth,
    persistWidth,
    setIsDraggingRail,
    minWidthPx,
    maxWidthPx,
    isIncreasingWidth,
    calculateWidth,
    enableAutoCollapse,
    autoCollapseThreshold,
    expandThreshold,
    enableToggle,
  ]);

  return {
    dragRef,
    isDragging,
    handleMouseDown,
  };
}
