"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useEffect,
} from "react";
import { useRouter } from "next/navigation";
import { t as tLib, type Locale, type TranslationKey } from "./locales";

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey | string) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

const COOKIE_NAME = "NEXT_LOCALE";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

function readCookieLocale(): Locale {
  if (typeof document === "undefined") return "pt-BR";

  const match = document.cookie.match(/(?:^|; )NEXT_LOCALE=([^;]+)/);
  if (match?.[1]) {
    try {
      const value = decodeURIComponent(match[1]);
      if (value === "pt-BR" || value === "en" || value === "es") {
        return value as Locale;
      }
    } catch {
      // Invalid cookie value
    }
  }
  return "pt-BR";
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [locale, setLocaleState] = useState<Locale>("pt-BR");

  // Hydrate from cookie on mount
  useEffect(() => {
    setLocaleState(readCookieLocale());
  }, []);

  const setLocale = useCallback(
    (newLocale: Locale) => {
      // Persist to cookie
      if (typeof document !== "undefined") {
        document.cookie = `${COOKIE_NAME}=${encodeURIComponent(newLocale)}; max-age=${COOKIE_MAX_AGE}; path=/`;
      }
      setLocaleState(newLocale);
      router.refresh();
    },
    [router]
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      setLocale,
      t: (key: TranslationKey | string) => tLib(locale, key),
    }),
    [locale, setLocale]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within I18nProvider");
  }
  return context;
}
