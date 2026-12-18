"use client";

import { useSyncExternalStore } from "react";
import { getTheme, setTheme, subscribeTheme } from "@/lib/theme";

/**
 * Quiet text button that switches between dark and light. The visible word comes from CSS
 * (data-theme on <html>), so it is right before hydration. The server cannot know the theme,
 * so the aria-label settles once the page hydrates.
 */
export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeTheme, getTheme, () => null);
  const next = theme === "light" ? "dark" : "light";
  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={theme ? `Switch to ${next} mode` : "Switch between dark and light mode"}
      onClick={() => setTheme(getTheme() === "light" ? "dark" : "light")}
    >
      <span className="when-dark">Light mode</span>
      <span className="when-light">Dark mode</span>
    </button>
  );
}
