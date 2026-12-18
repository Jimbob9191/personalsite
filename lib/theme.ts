/**
 * Dark is the default. A visitor who picks light keeps it in localStorage, and
 * data-theme="light" on <html> switches the CSS palette (app/globals.css).
 */
export type Theme = "dark" | "light";

const KEY = "theme";

/** Browser chrome colour for each theme. Matches --bg in app/globals.css. */
export const THEME_COLOR: Record<Theme, string> = { dark: "#1f1f22", light: "#ffffff" };

/** Point the color-scheme and theme-color meta tags at a theme. */
function syncMeta(theme: Theme) {
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[theme]);
  document.querySelector('meta[name="color-scheme"]')?.setAttribute("content", theme);
}

/**
 * Runs in <head> before first paint, so a returning visitor who picked light never sees dark.
 * It sits after the meta tags in <head>, so they exist by the time it runs.
 */
export const themeScript = `(function(){try{if(localStorage.getItem(${JSON.stringify(KEY)})==="light"){document.documentElement.setAttribute("data-theme","light");var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",${JSON.stringify(THEME_COLOR.light)});m=document.querySelector('meta[name="color-scheme"]');if(m)m.setAttribute("content","light")}}catch(e){}})()`;

const listeners = new Set<() => void>();

export function getTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function apply(theme: Theme) {
  if (theme === "light") document.documentElement.dataset.theme = "light";
  else delete document.documentElement.dataset.theme;
  syncMeta(theme);
  listeners.forEach((l) => l());
}

export function setTheme(theme: Theme) {
  apply(theme);
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // Storage can be blocked; the choice then lasts for this page only.
  }
}

// A choice made in another tab applies here too.
function onStorage(e: StorageEvent) {
  if (e.key === KEY) apply(e.newValue === "light" ? "light" : "dark");
}

export function subscribeTheme(onChange: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}
