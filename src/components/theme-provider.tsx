"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import {
  DEFAULT_MODE,
  MODE_STORAGE_KEY,
  applyTheme,
  isDashboardAppPath,
  readStoredMode,
  resolveDark,
  withTransitionsDisabled,
  type ThemeMode,
} from "@/lib/theme";

interface ThemeContextValue {
  mode: ThemeMode;
  /** Whether the dark palette is currently active (mode resolved against the OS). */
  isDark: boolean;
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const themed = isDashboardAppPath(pathname);

  // Start from the defaults so server and first client render agree; the real
  // stored values are read in the effect below (the inline head script has
  // already applied them to <html>, so there is no visual flash).
  const [mode, setModeState] = useState<ThemeMode>(DEFAULT_MODE);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setModeState(readStoredMode());
  }, []);

  useEffect(() => {
    if (!themed) {
      withTransitionsDisabled(() => applyTheme("light", false));
      setIsDark(false);
      return;
    }
    withTransitionsDisabled(() => applyTheme(mode, true));
    setIsDark(resolveDark(mode));
  }, [themed, mode]);

  // Track OS changes while in "system" mode.
  useEffect(() => {
    if (!themed || mode !== "system" || typeof window === "undefined" || !window.matchMedia) return;
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      withTransitionsDisabled(() => applyTheme("system", true));
      setIsDark(mql.matches);
    };
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [themed, mode]);

  // Reflect changes made in another tab.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === MODE_STORAGE_KEY) setModeState(readStoredMode());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    try {
      localStorage.setItem(MODE_STORAGE_KEY, next);
    } catch {
      /* storage unavailable — in-memory only */
    }
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({ mode, isDark, setMode }),
    [mode, isDark, setMode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within <ThemeProvider>");
  return ctx;
}
