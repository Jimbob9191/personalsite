import type { Metadata } from "next";
import TrafficLights from "@/components/finder/TrafficLights";
import { contacts } from "@/lib/site";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Contact" };

export default function Contact() {
  const email = contacts.find((c) => c.label === "Email");

  return (
    <main id="main" className="page">
      <p className="label">Contact</p>
      <h1 className={styles.title}>Say hello</h1>
      <p className={`${styles.intro} muted`}>
        Open to new projects, contract work and interesting conversations. Email is the best way to
        reach me.
      </p>

      {email && (
        <>
          <a href={email.href} className={styles.email}>
            {email.display}
          </a>

          <div className={styles.compose} aria-label="New message" role="group">
            <div className={styles.composeBar}>
              <TrafficLights />
              <span className={styles.composeTitle}>New Message</span>
              <a href={`${email.href}?subject=Hello%20James`} className={styles.send}>
                Send
                <svg width="12" height="12" viewBox="0 0 16 16" aria-hidden>
                  <path d="M2 8.5 14 2l-4.5 12-2-5z" fill="currentColor" />
                </svg>
              </a>
            </div>
            <dl className={styles.fields}>
              <div className={styles.field}>
                <dt>To:</dt>
                <dd><span className={styles.chip}>{email.display}</span></dd>
              </div>
              <div className={styles.field}>
                <dt>Subject:</dt>
                <dd>Hello James</dd>
              </div>
            </dl>
            <p className={styles.body}>Hi James,</p>
          </div>
        </>
      )}

      <ul className={styles.list}>
        {contacts.map((c) => {
          const external = !c.href.startsWith("mailto:");
          return (
            <li key={c.label}>
              <a
                href={c.href}
                className={styles.row}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
              >
                <span className="label">{c.label}</span>
                <span className={styles.value}>{c.display}</span>
                <span className={styles.arrow} aria-hidden>↗</span>
              </a>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
