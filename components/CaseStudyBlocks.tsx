import type { Block } from "@/lib/case-studies";
import styles from "./CaseStudyBlocks.module.css";

/** Splits a paragraph into text runs and "- " bullet lists. */
function Paragraph({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  let bullets: string[] = [];
  let lines: string[] = [];

  const flushText = () => {
    const t = lines.join("\n").trim();
    if (t) out.push(<p key={out.length}>{t}</p>);
    lines = [];
  };
  const flushBullets = () => {
    if (bullets.length)
      out.push(
        <ul key={out.length}>
          {bullets.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ul>,
      );
    bullets = [];
  };

  for (const line of text.split("\n")) {
    if (line.startsWith("- ")) {
      flushText();
      bullets.push(line.slice(2));
    } else {
      flushBullets();
      lines.push(line);
    }
  }
  flushText();
  flushBullets();
  return <>{out}</>;
}

const pad = (n: number) => String(n).padStart(2, "0");

export default function CaseStudyBlocks({ blocks }: { blocks: Block[] }) {
  let section = 0;
  let fig = 0;

  return (
    <div className={styles.blocks}>
      {blocks.map((block, i) => {
        if (block.type === "text" || block.type === "metrics") {
          const heading = block.title ? (
            <h2 className={styles.heading}>
              <span className="label">{pad(++section)}</span>
              {block.title}
            </h2>
          ) : null;

          if (block.type === "metrics") {
            return (
              <section key={i} className={styles.text}>
                {heading}
                <dl className={styles.metrics}>
                  {block.items.map((m) => (
                    <div key={m.label} className={styles.metric}>
                      <dd className={styles.metricValue}>{m.value}</dd>
                      <dt className="label">{m.label}</dt>
                    </div>
                  ))}
                </dl>
              </section>
            );
          }

          return (
            <section key={i} className={`${styles.text} ${styles.prose}`}>
              {heading}
              {block.paragraphs.map((p, j) => (
                <Paragraph key={j} text={p} />
              ))}
            </section>
          );
        }

        if (block.type === "carousel") {
          const n = ++fig;
          return (
            <figure key={i} className={styles.figure}>
              <div className={styles.carousel} tabIndex={0} aria-label={block.caption ?? "Image carousel"}>
                {block.images.map((img, j) => (
                  <div key={img.src} className={styles.slide}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img.src} alt={img.alt} loading="lazy" decoding="async" />
                    <span className={`label ${styles.count}`}>
                      {pad(j + 1)}/{pad(block.images.length)}
                    </span>
                  </div>
                ))}
              </div>
              <figcaption className={styles.caption}>
                <span className="label">Fig. {pad(n)}</span>
                {block.caption && <span className="label">{block.caption}</span>}
              </figcaption>
            </figure>
          );
        }

        const n = ++fig;
        return (
          <figure key={i} className={styles.figure}>
            <div className={styles.frame}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={block.src} alt={block.alt} loading="lazy" decoding="async" />
            </div>
            <figcaption className={styles.caption}>
              <span className="label">Fig. {pad(n)}</span>
              {block.caption && <span className="label">{block.caption}</span>}
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}
