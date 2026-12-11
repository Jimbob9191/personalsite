"use client";

import Link from "next/link";
import { useState } from "react";
import Folder from "./Folder";
import TrafficLights from "./TrafficLights";
import styles from "./Finder.module.css";

export type FinderItem = {
  slug: string;
  title: string;
  year: string;
  type: string;
  cover?: string;
};

type View = "grid" | "list";

const favourites = [
  { label: "Work", href: "/work", icon: "folder" },
  { label: "Photos", href: "/photos", icon: "photo" },
  { label: "Contact", href: "/contact", icon: "mail" },
  { label: "Links", href: "/links", icon: "globe" },
] as const;

function SidebarIcon({ name }: { name: (typeof favourites)[number]["icon"] }) {
  const common = { width: 16, height: 16, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  switch (name) {
    case "folder":
      return <svg {...common}><path d="M1.75 4.25c0-.55.45-1 1-1h3.1l1.4 1.5h6c.55 0 1 .45 1 1v6.5c0 .55-.45 1-1 1H2.75c-.55 0-1-.45-1-1z" /></svg>;
    case "photo":
      return <svg {...common}><rect x="1.75" y="2.75" width="12.5" height="10.5" rx="2" /><circle cx="5.5" cy="6.25" r="1.1" /><path d="m2.5 12 3.6-3.4 2.4 2.1 2.2-1.9 3.1 2.7" /></svg>;
    case "mail":
      return <svg {...common}><rect x="1.75" y="3.25" width="12.5" height="9.5" rx="1.75" /><path d="m2.5 4.25 5.5 4.25 5.5-4.25" /></svg>;
    case "globe":
      return <svg {...common}><circle cx="8" cy="8" r="6.25" /><path d="M1.75 8h12.5M8 1.75c1.8 1.9 2.6 3.9 2.6 6.25S9.8 12.35 8 14.25M8 1.75C6.2 3.65 5.4 5.65 5.4 8s.8 4.35 2.6 6.25" /></svg>;
  }
}

export default function Finder({ items, title }: { items: FinderItem[]; title: string }) {
  const [view, setView] = useState<View>("grid");

  return (
    <div className={styles.window}>
      <aside className={styles.sidebar}>
        <TrafficLights className={styles.sidebarLights} />
        <p className={styles.sidebarHeading}>Favourites</p>
        <nav aria-label="Favourites">
          <ul className={styles.favs}>
            {favourites.map((f) => (
              <li key={f.href}>
                <Link
                  href={f.href}
                  className={styles.fav}
                  aria-current={f.href === "/work" ? "page" : undefined}
                >
                  <span className={styles.favIcon}><SidebarIcon name={f.icon} /></span>
                  {f.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <section className={styles.main}>
        <header className={styles.toolbar}>
          <TrafficLights className={styles.toolbarLights} />
          <span className={styles.nav} aria-hidden>
            <svg width="16" height="16" viewBox="0 0 16 16"><path d="M10 3.5 5.5 8l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <svg width="16" height="16" viewBox="0 0 16 16"><path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
          <h1 className={styles.title}>{title}</h1>
          <div className={styles.toggle} role="group" aria-label="View">
            <button
              type="button"
              className={styles.toggleBtn}
              aria-pressed={view === "grid"}
              aria-label="Icons"
              onClick={() => setView("grid")}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
                <g fill="currentColor"><rect x="2" y="2" width="5" height="5" rx="1.2" /><rect x="9" y="2" width="5" height="5" rx="1.2" /><rect x="2" y="9" width="5" height="5" rx="1.2" /><rect x="9" y="9" width="5" height="5" rx="1.2" /></g>
              </svg>
            </button>
            <button
              type="button"
              className={styles.toggleBtn}
              aria-pressed={view === "list"}
              aria-label="List"
              onClick={() => setView("list")}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
                <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M2.5 4h11M2.5 8h11M2.5 12h11" /></g>
              </svg>
            </button>
          </div>
        </header>

        <div className={styles.content}>
          {view === "grid" ? (
            <ul className={styles.grid}>
              {items.map((it) => (
                <li key={it.slug}>
                  <Link href={`/work/${it.slug}`} className={styles.item}>
                    <span className={styles.icon}><Folder cover={it.cover} /></span>
                    <span className={styles.name}>{it.title}</span>
                    <span className="label">{it.year}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className={styles.list} role="table" aria-label={title}>
              <div className={styles.listHead} role="row">
                <span role="columnheader">Name</span>
                <span role="columnheader">Year</span>
                <span role="columnheader" className={styles.kindCol}>Kind</span>
              </div>
              {items.map((it) => (
                <Link key={it.slug} href={`/work/${it.slug}`} className={styles.row} role="row">
                  <span role="cell" className={styles.rowName}>
                    <Folder small />
                    <span className={styles.rowTitle}>{it.title}</span>
                  </span>
                  <span role="cell" className={styles.mono}>{it.year}</span>
                  <span role="cell" className={`${styles.kindCol} muted`}>{it.type}</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <footer className={styles.status}>
          {items.length} {items.length === 1 ? "item" : "items"}
        </footer>
      </section>
    </div>
  );
}
