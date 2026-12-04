"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { profile } from "@/lib/site";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const menu = [
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

/** Top centre: wordmark and a menu that links to the rest of the site. */
export function TopPill() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div className="pill-dock pill-dock-top">
      <div ref={ref} className="pill pill-top">
        <Link href="/" className="pill-wordmark">
          {profile.name}
        </Link>
        <button
          ref={buttonRef}
          type="button"
          className="pill-menu-button"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          <span aria-hidden className={`pill-menu-icon${open ? " is-open" : ""}`} />
        </button>
        <nav id={menuId} aria-label="Main" className="pill-menu" hidden={!open}>
          <ul>
            {menu.map((m) => (
              <li key={m.href}>
                <Link href={m.href} onClick={() => setOpen(false)}>
                  {m.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}

/** Bottom centre: where on the timeline the viewport is. The year is the only accent on the page. */
export function EraPill({ year, label }: { year: number; label: string }) {
  const reduce = useReducedMotion();
  const y = reduce ? 0 : 6;
  const transition = { duration: reduce ? 0.15 : 0.24, ease: EASE_OUT };

  return (
    <div className="pill-dock pill-dock-bottom">
      <motion.div
        layout={!reduce}
        transition={transition}
        className="pill pill-era"
        aria-label={`Timeline position: ${label}, ${year}`}
        role="group"
      >
        <span className="pill-slot" aria-hidden>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={label}
              className="pill-chapter"
              initial={{ opacity: 0, y }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -y }}
              transition={transition}
            >
              {label}
            </motion.span>
          </AnimatePresence>
        </span>
        <span className="pill-rule" aria-hidden />
        <span className="pill-slot" aria-hidden>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={year}
              className="pill-year"
              initial={{ opacity: 0, y }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -y }}
              transition={transition}
            >
              {year}
            </motion.span>
          </AnimatePresence>
        </span>
      </motion.div>
    </div>
  );
}
