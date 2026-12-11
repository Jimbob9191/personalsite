import type { Metadata } from "next";
import { experience, profile } from "@/lib/site";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "About" };

export default function About() {
  return (
    <main id="main" className="page">
      <p className="label">About</p>
      <h1 className={styles.title}>Hey, I&apos;m James</h1>

      <div className={styles.prose}>
        <p>
          I&apos;m a UX/UI designer with over five years of experience across fintech,
          healthcare and ecommerce, working with both early-stage startups and established brands.
        </p>
        <p>
          I care about design that earns trust: the kind that gets out of the way and lets people do
          what they actually came to do. Currently designing at{" "}
          <a href={profile.current.href} className="link" target="_blank" rel="noopener noreferrer">
            {profile.current.name}
          </a>
          , previously at Pavers Shoes and COEO. Open to well-considered problems at companies that
          care about craft.
        </p>
        <p>
          Outside of work I&apos;m usually shooting photos, playing games, or playing with whatever AI
          tool just dropped.
        </p>
      </div>

      <section aria-labelledby="experience">
        <h2 id="experience" className={`label ${styles.sectionLabel}`}>Experience</h2>
        <ul className={styles.list}>
          {experience.map((e) => (
            <li key={`${e.company}-${e.role}`}>
              <details className={styles.item}>
                <summary className={styles.summary}>
                  <span className={styles.company}>{e.company}</span>
                  <span className={`${styles.role} muted`}>{e.role}</span>
                  <span className={styles.period}>{e.period}</span>
                </summary>
                <p className={`${styles.desc} muted`}>{e.description}</p>
              </details>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
