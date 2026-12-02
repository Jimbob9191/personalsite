"use client";

import { useEffect, useState } from "react";

function useClock() {
  const [now, setNow] = useState<string>("--:--:--");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZone: "Europe/London",
    });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export default function StatusBar() {
  const time = useClock();
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    // The theme is only known in the browser, after the inline script in <head> runs.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
  }, []);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
    setTheme(next);
  };

  return (
    <footer className="statusbar">
      <span className="statusbar-item">
        <span className="dot" aria-hidden /> UK {time}
      </span>
      <span className="statusbar-item hide-sm">Open to work</span>
      <button type="button" className="statusbar-toggle" onClick={toggle} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}>
        <span aria-current={theme === "dark" ? "true" : undefined}>Dark</span>
        <span aria-hidden>/</span>
        <span aria-current={theme === "light" ? "true" : undefined}>Light</span>
      </button>
    </footer>
  );
}
