import styles from "./TrafficLights.module.css";

/** The three macOS window buttons. Decorative only. */
export default function TrafficLights({ className }: { className?: string }) {
  return (
    <span className={`${styles.lights} ${className ?? ""}`} aria-hidden>
      <span className={styles.close} />
      <span className={styles.min} />
      <span className={styles.max} />
    </span>
  );
}
