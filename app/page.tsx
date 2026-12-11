import ProjectCard from "@/components/ProjectCard";
import { contacts, experience, profile, socials, workItems } from "@/lib/site";
import styles from "./page.module.css";

export default function Home() {
  const work = workItems();
  const email = contacts.find((c) => c.label === "Email");
  const elsewhere = [...(email ? [email] : []), ...socials];

  return (
    <main id="main" className="page page-wide">
      <header className={styles.column}>
        <h1 className={styles.name}>{profile.name}</h1>
        <p className="muted">{profile.role}</p>
        <p className={styles.intro}>
          I design digital products that earn trust: interfaces that get out of the way and let people do
          what they came to do.
        </p>
        <p className={styles.now}>
          <span className="label">Now</span>
          <a className="link" href={profile.current.href} target="_blank" rel="noopener noreferrer">
            {profile.current.name}
          </a>
        </p>
      </header>

      <section className={styles.section} aria-labelledby="work-h">
        <div className={styles.head}>
          <h2 id="work-h" className="label">Selected work</h2>
          <span className="label">{String(work.length).padStart(2, "0")}</span>
        </div>
        <ul className={styles.grid}>
          {work.map((w) => (
            <li key={w.slug}>
              <ProjectCard href={`/work/${w.slug}`} title={w.title} meta={`${w.year} · ${w.type}`} cover={w.cover} />
            </li>
          ))}
        </ul>
      </section>

      <section className={`${styles.section} ${styles.column}`} aria-labelledby="exp-h">
        <h2 id="exp-h" className={`label ${styles.head}`}>Experience</h2>
        <ul className={styles.list}>
          {experience.map((e) => (
            <li key={`${e.company}-${e.role}`} className={styles.row}>
              <span className={styles.primary}>{e.company}</span>
              <span className={styles.secondary}>{e.role}</span>
              <span className={styles.year}>{e.period.replace(" – ", "–")}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className={`${styles.section} ${styles.column}`} aria-labelledby="else-h">
        <h2 id="else-h" className={`label ${styles.head}`}>Elsewhere</h2>
        <ul className={styles.list}>
          {elsewhere.map((c) => {
            const external = c.href.startsWith("http");
            return (
              <li key={c.label}>
                <a
                  className={`${styles.row} ${styles.rowLink}`}
                  href={c.href}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  <span className={styles.primary}>{c.label}</span>
                  <span className={styles.secondary}>{c.display}</span>
                  <span className={styles.year} aria-hidden="true">↗</span>
                </a>
              </li>
            );
          })}
        </ul>
      </section>

      <footer className={`${styles.column} ${styles.footer}`}>
        <span className="label">Last updated 12.2026</span>
        <span className="label">Designed &amp; built by James</span>
      </footer>
    </main>
  );
}
