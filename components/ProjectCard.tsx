import Link from "next/link";
import styles from "./ProjectCard.module.css";

export type ProjectCardProps = {
  href: string;
  title: string;
  /** Small mono label on the right of the caption, e.g. "2025 · Fintech". */
  meta?: string;
  /** Image or video (.mp4/.webm) path. */
  cover?: string;
  /** Opens in a new tab. */
  external?: boolean;
  /** Media aspect ratio. Default "4 / 3". */
  aspect?: string;
  className?: string;
};

const isVideo = (src: string) => /\.(mp4|webm)$/i.test(src);

function Arrow() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M3.5 8.5L8.5 3.5M8.5 3.5H4.25M8.5 3.5V7.75" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function ProjectCard({ href, title, meta, cover, external, aspect = "4 / 3", className }: ProjectCardProps) {
  const body = (
    <>
      <div className={styles.media} style={{ aspectRatio: aspect }}>
        {cover &&
          (isVideo(cover) ? (
            <video className={styles.asset} src={cover} muted autoPlay loop playsInline preload="metadata" aria-hidden="true" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img className={styles.asset} src={cover} alt="" loading="lazy" decoding="async" />
          ))}
        <span className={styles.arrow}>
          <Arrow />
        </span>
      </div>
      <div className={styles.caption}>
        <span className={styles.title}>{title}</span>
        {meta && <span className="label">{meta}</span>}
      </div>
    </>
  );

  const cls = [styles.card, className].filter(Boolean).join(" ");

  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
      {body}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {body}
    </Link>
  );
}
