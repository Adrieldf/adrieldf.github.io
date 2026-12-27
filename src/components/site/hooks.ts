"use client";
import { useSyncExternalStore } from "react";
import { THEME_KEY } from "@/content/theme";

export function useMediaQuery(query: string, serverValue = false): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

export const useReducedMotion = () => useMediaQuery("(prefers-reduced-motion: reduce)");

export type Theme = "day" | "night";

const THEME_EVENT = "themechange";

const readTheme = (): Theme => (document.documentElement.dataset.theme === "day" ? "day" : "night");

/** Night is the default. The theme lives on <html data-theme>; the layout's script restores a saved choice. */
export function useTheme(): [Theme, (next: Theme) => void] {
  const theme = useSyncExternalStore<Theme>(
    (onChange) => {
      window.addEventListener(THEME_EVENT, onChange);
      return () => window.removeEventListener(THEME_EVENT, onChange);
    },
    readTheme,
    () => "night",
  );
  const setTheme = (next: Theme) => {
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Private browsing can block storage; the switch still works for this visit.
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  };
  return [theme, setTheme];
}
