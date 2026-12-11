"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import { FinderIcon, MailIcon, PhotosIcon, SafariIcon } from "./dock-icons";
import styles from "./Dock.module.css";

type App = { href: string; label: string; Icon: ComponentType<{ className?: string }> };

const APPS: App[] = [
  { href: "/work", label: "Work", Icon: FinderIcon },
  { href: "/photos", label: "Photos", Icon: PhotosIcon },
  { href: "/contact", label: "Contact", Icon: MailIcon },
  { href: "/links", label: "Links", Icon: SafariIcon },
];

// Magnification tuning.
const MAX_SCALE = 1.55; // scale of the icon directly under the pointer
const RADIUS = 150; // px of pointer influence either side
const STIFFNESS = 0.2; // spring pull toward target per frame
const DAMPING = 0.66; // velocity kept per frame (lower = less overshoot)

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Dock() {
  const pathname = usePathname() ?? "/";
  const listRef = useRef<HTMLUListElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const pointerX = useRef<number | null>(null);
  const scale = useRef(APPS.map(() => 1));
  const velocity = useRef(APPS.map(() => 0));
  const frame = useRef<number | null>(null);
  const enabled = useRef(false);
  // Item geometry, measured once per hover. Transforms do not change offsetLeft, so it stays valid.
  const geo = useRef<{ left: number; base: number; centers: number[] } | null>(null);
  const [bouncing, setBouncing] = useState<string | null>(null);

  // Magnify only with a fine pointer, wide screen and motion allowed.
  useEffect(() => {
    const mq = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (min-width: 640px) and (prefers-reduced-motion: no-preference)",
    );
    const update = () => {
      enabled.current = mq.matches;
      if (!mq.matches) pointerX.current = null;
    };
    update();
    mq.addEventListener("change", update);


    return () => mq.removeEventListener("change", update);
  }, []);

  const tick = useCallback(function step() {
    const list = listRef.current;
    const nav = navRef.current;
    if (!list || !nav) return;
    const g = geo.current;
    const base = g?.base ?? 48;
    const px = pointerX.current;
    let moving = false;

    const s = scale.current;
    const v = velocity.current;
    itemRefs.current.forEach((el, i) => {
      if (!el) return;
      let target = 1;
      if (px !== null && g) {
        const center = g.centers[i];
        const d = Math.abs(px - center);
        if (d < RADIUS) target = 1 + ((MAX_SCALE - 1) * (Math.cos((Math.PI * d) / RADIUS) + 1)) / 2;
      }
      v[i] = (v[i] + (target - s[i]) * STIFFNESS) * DAMPING;
      s[i] += v[i];
      if (Math.abs(target - s[i]) > 0.001 || Math.abs(v[i]) > 0.001) moving = true;
      else {
        s[i] = target;
        v[i] = 0;
      }
    });

    // Spread neighbours apart so enlarged icons do not overlap, centred on the dock.
    const extra = s.map((k) => base * (k - 1));
    const total = extra.reduce((a, b) => a + b, 0);
    let before = 0;
    itemRefs.current.forEach((el, i) => {
      if (!el) return;
      const shift = before + extra[i] / 2 - total / 2;
      before += extra[i];
      el.style.setProperty("--s", s[i].toFixed(4));
      el.style.transform = `translate3d(${shift.toFixed(2)}px,0,0)`;
    });
    nav.style.setProperty("--grow", `${total.toFixed(2)}px`);

    frame.current = moving ? requestAnimationFrame(step) : null;
  }, []);

  const kick = useCallback(() => {
    if (frame.current === null) frame.current = requestAnimationFrame(tick);
  }, [tick]);

  useEffect(() => () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
  }, []);

  const onPointerMove = (e: React.PointerEvent<HTMLUListElement>) => {
    if (!enabled.current || e.pointerType !== "mouse" || !listRef.current) return;
    if (!geo.current) {
      const items = itemRefs.current;
      geo.current = {
        left: listRef.current.getBoundingClientRect().left,
        base: items[0]?.offsetWidth ?? 48,
        centers: items.map((el) => (el ? el.offsetLeft + el.offsetWidth / 2 : 0)),
      };
    }
    pointerX.current = e.clientX - geo.current.left;
    kick();
  };

  const onPointerLeave = () => {
    geo.current = null;
    if (pointerX.current === null) return;
    pointerX.current = null;
    kick();
  };

  return (
    <nav ref={navRef} aria-label="Dock" className={styles.dock}>
      <div className={styles.glass} aria-hidden="true" />
      <ul ref={listRef} className={styles.list} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
        {APPS.map(({ href, label, Icon }, i) => {
          const active = isActive(pathname, href);
          return (
            <li
              key={href}
              ref={(el) => {
                itemRefs.current[i] = el;
              }}
              className={styles.item}
            >
              <Link
                href={href}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                className={styles.link}
                onClick={() => setBouncing(href)}
              >
                <span
                  className={`${styles.bounce} ${bouncing === href ? styles.bouncing : ""}`}
                  onAnimationEnd={() => setBouncing(null)}
                >
                  <span className={styles.mag}>
                    <Icon className={styles.icon} />
                  </span>
                </span>
                <span className={styles.tip} aria-hidden="true">
                  {label}
                </span>
              </Link>
              {active && <span className={styles.dot} aria-hidden="true" />}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
