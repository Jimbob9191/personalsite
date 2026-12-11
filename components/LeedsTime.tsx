"use client";

import { useSyncExternalStore } from "react";

const format = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London",
  hour: "2-digit",
  minute: "2-digit",
});

// Ticks on each minute boundary so the clock changes when the minute does.
function subscribe(onChange: () => void) {
  let timer: ReturnType<typeof setTimeout>;
  const tick = () => {
    onChange();
    timer = setTimeout(tick, 60_000 - (Date.now() % 60_000));
  };
  timer = setTimeout(tick, 60_000 - (Date.now() % 60_000));
  return () => clearTimeout(timer);
}

const now = () => format.format(Date.now());
// The server does not know the visitor's moment of arrival, so it renders nothing.
const server = () => "";

export default function LeedsTime() {
  const time = useSyncExternalStore(subscribe, now, server);
  return (
    <span className="muted" aria-label={time ? `Local time in Leeds: ${time}` : undefined}>
      {time && `Leeds ${time}`}
    </span>
  );
}
