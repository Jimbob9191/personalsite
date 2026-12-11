import type { Metadata } from "next";
import { contacts, socials } from "@/lib/site";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Links" };

const glyphs: Record<string, string> = { LinkedIn: "in", Dribbble: "Dr", Email: "@" };

export default function Links() {
  const email = contacts.find((c) => c.label === "Email");
  const links = [...socials, ...(email ? [email] : [])];

  return (
    <main id="main" className="page">
      <header className={styles.head}>
        <h1 className={styles.title}>Links</h1>
        <p className="label">Favourites</p>
      </header>

      <ul className={styles.grid}>
        {links.map((l) => {
          const external = !l.href.startsWith("mailto:");
          return (
            <li key={l.label}>
              <a
                href={l.href}
                className={styles.tile}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
              >
                <span className={styles.glyph} aria-hidden>
                  {glyphs[l.label] ?? l.label.charAt(0)}
                </span>
                <span className={styles.text}>
                  <span className={styles.name}>{l.label}</span>
                  <span className={styles.url}>{l.display}</span>
                </span>
                <span className={styles.arrow} aria-hidden>↗</span>
              </a>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
