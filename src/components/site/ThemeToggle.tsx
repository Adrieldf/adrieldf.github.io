"use client";
import { useTheme } from "./hooks";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const [theme, setTheme] = useTheme();
  const night = theme === "night";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={night}
      className={`theme-toggle ${className}`}
      onClick={() => setTheme(night ? "day" : "night")}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <circle className="theme-toggle-disc" cx="12" cy="12" r="7" />
        <path d="M12 5a7 7 0 0 1 0 14z" fill="currentColor" />
      </svg>
      Night
    </button>
  );
}
