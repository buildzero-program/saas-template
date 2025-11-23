"use client";

import * as React from "react";

/**
 * Hook that preloads an image before displaying it.
 * Prevents the "flash" of fallback content (like initials) when loading avatars.
 *
 * @param imageUrl - The URL of the image to preload
 * @returns boolean - true when the image is ready (loaded or failed), false while loading
 */
export function useAvatarReady(
  imageUrl: string | null | undefined
): boolean {
  const [ready, setReady] = React.useState<boolean>(() => {
    // If no URL, consider it ready immediately
    return !imageUrl;
  });

  React.useEffect(() => {
    const url = imageUrl || "";

    // If no URL, set ready immediately
    if (!url) {
      setReady(true);
      return;
    }

    // Reset ready state when URL changes
    setReady(false);

    let cancelled = false;

    // Create a new Image object to preload
    const img = new Image();

    img.onload = () => {
      if (!cancelled) {
        setReady(true);
      }
    };

    img.onerror = () => {
      // Even on error, we mark as ready so the fallback can show
      if (!cancelled) {
        setReady(true);
      }
    };

    // Start loading the image
    img.src = url;

    // Cleanup function to prevent state updates after unmount
    return () => {
      cancelled = true;
    };
  }, [imageUrl]);

  return ready;
}
