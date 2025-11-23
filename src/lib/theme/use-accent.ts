"use client";

import { useState, useEffect, useCallback } from "react";

export type Accent =
  | "zinc"
  | "red"
  | "orange"
  | "yellow"
  | "emerald"
  | "teal"
  | "cyan"
  | "indigo"
  | "violet";

export const ACCENT_OPTIONS: Accent[] = [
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

const STORAGE_KEY = "prefs:accent";
const DEFAULT_ACCENT: Accent = "indigo";

function isValidAccent(value: string | null): value is Accent {
  return !!value && (ACCENT_OPTIONS as string[]).includes(value);
}

export function useAccent(defaultAccent: Accent = DEFAULT_ACCENT) {
  const [accent, setAccentState] = useState<Accent>(defaultAccent);

  // Hydrate from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const next = isValidAccent(saved) ? saved : defaultAccent;
      setAccentState(next);
      document.documentElement.setAttribute("data-accent", next);
    } catch {
      // localStorage not available
    }
  }, [defaultAccent]);

  // Set accent with persistence
  const setAccent = useCallback((newAccent: Accent) => {
    try {
      localStorage.setItem(STORAGE_KEY, newAccent);
      document.documentElement.setAttribute("data-accent", newAccent);
    } catch {
      // localStorage not available
    }
    setAccentState(newAccent);
  }, []);

  return { accent, setAccent, options: ACCENT_OPTIONS } as const;
}
