"use client";

import { useSyncExternalStore } from "react";

const LAT = 53.8; // Leeds
const LON = -1.55;
const rad = Math.PI / 180;

const format = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

/** True when the sun is above the horizon in Leeds. Low-precision solar position, accurate to a few minutes. */
function isDaytime(ms: number) {
  const d = ms / 86_400_000 - 10957.5; // days since J2000
  const g = (357.529 + 0.98560028 * d) * rad;
  const q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad;
  const e = (23.439 - 0.00000036 * d) * rad;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
  const dec = Math.asin(Math.sin(e) * Math.sin(L));
  const gmst = (18.697374558 + 24.06570982441908 * d) * 15 * rad;
  const ha = gmst + LON * rad - ra;
  const alt = Math.asin(Math.sin(LAT * rad) * Math.sin(dec) + Math.cos(LAT * rad) * Math.cos(dec) * Math.cos(ha));
  return alt > -0.833 * rad; // sunrise/sunset convention
}

// Ticks on each second boundary so the clock stays in step with real time.
function subscribe(onChange: () => void) {
  let timer: ReturnType<typeof setTimeout>;
  const tick = () => {
    onChange();
    timer = setTimeout(tick, 1000 - (Date.now() % 1000));
  };
  timer = setTimeout(tick, 1000 - (Date.now() % 1000));
  return () => clearTimeout(timer);
}

// One string per second, so React sees a stable snapshot between ticks.
const snapshot = () => {
  const now = Date.now();
  return `${format.format(now)}|${isDaytime(now) ? "day" : "night"}`;
};
// The server does not know the visitor's moment of arrival, so it renders nothing.
const server = () => "";

function Sun() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

function Moon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
    </svg>
  );
}

export default function LeedsTime() {
  const value = useSyncExternalStore(subscribe, snapshot, server);
  const [time, phase] = value.split("|");
  return (
    <span className="muted clock" aria-label={time ? `Local time in Leeds, UK${phase === "day" ? ", daytime" : ", night"}` : undefined}>
      {time && (
        <>
          {phase === "day" ? <Sun /> : <Moon />}
          Leeds, UK – {time}
        </>
      )}
    </span>
  );
}
