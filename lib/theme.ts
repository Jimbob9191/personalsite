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

/** Reveal timing for the theme switch. The circle grows with a gentle start and a long, soft landing. */
const REVEAL_MS = 400;
const REVEAL_EASING = "cubic-bezier(0.4, 0, 0.2, 1)";
/** Colour crossfade for browsers without View Transitions. Matches the .theme-fade rule in app/globals.css. */
const FADE_MS = 200;

let pending: Theme | null = null; // Target of a switch whose DOM update has not run yet.
let latestReveal = 0;
let fadeTimer: ReturnType<typeof setTimeout> | undefined;

/**
 * Apply a theme with every CSS transition off, so colours land at once. Styles are flushed
 * while the class is on, so removing it straight away starts no transitions.
 */
function setThemeInstantly(theme: Theme) {
  const root = document.documentElement;
  root.classList.add("theme-instant");
  setTheme(theme);
  void getComputedStyle(document.body).color;
  root.classList.remove("theme-instant");
}

/**
 * Switch to the other theme with an animation that starts at `origin` (the toggle button).
 * With View Transitions, the new theme is revealed by a circle growing from the button.
 * Without them, colours crossfade briefly. With reduced motion, the switch is instant.
 */
export function toggleTheme(origin?: Element | null) {
  const theme: Theme = (pending ?? getTheme()) === "light" ? "dark" : "light";
  const root = document.documentElement;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    setThemeInstantly(theme);
    return;
  }

  if (typeof document.startViewTransition !== "function") {
    // Transition colours only while the switch happens, so nothing else ever animates.
    clearTimeout(fadeTimer);
    root.classList.add("theme-fade");
    setTheme(theme);
    fadeTimer = setTimeout(() => root.classList.remove("theme-fade"), FADE_MS + 50);
    return;
  }

  const rect = origin?.getBoundingClientRect();
  const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
  const y = rect ? rect.top + rect.height / 2 : 0;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

  // A new switch skips any reveal still running, which then jumps to its end state.
  const id = ++latestReveal;
  pending = theme;
  root.dataset.themeReveal = "";
  const transition = document.startViewTransition(() => {
    // The reveal is the animation; colour transitions underneath it would lag behind.
    setThemeInstantly(theme);
    if (pending === theme) pending = null;
  });

  transition.ready
    .then(() =>
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: REVEAL_MS, easing: REVEAL_EASING, pseudoElement: "::view-transition-new(root)" },
      ),
    )
    // A skipped transition rejects `ready`; the theme has still been applied by then.
    .catch(() => {});
  transition.updateCallbackDone.catch(() => {});
  transition.finished
    .catch(() => {})
    .finally(() => {
      if (id === latestReveal) delete root.dataset.themeReveal;
    });
}

// A choice made in another tab applies here too. It is instant: that tab is usually in the
// background, and a reveal there would start from a button the visitor never pressed.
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
