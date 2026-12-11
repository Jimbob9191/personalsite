import { useId } from "react";
import Image from "next/image";
import styles from "./Folder.module.css";

/**
 * A macOS-style blue folder. When a cover is given, it peeks out of the
 * folder like a sheet of paper and lifts slightly on hover.
 */
export default function Folder({ cover, small = false }: { cover?: string; small?: boolean }) {
  const gid = useId();
  return (
    <span className={`${styles.folder} ${small ? styles.small : ""}`} aria-hidden>
      <svg className={styles.layer} viewBox="0 0 100 80">
        <path
          d="M0 10a6 6 0 0 1 6-6h25c2.6 0 4.2.9 5.7 2.8L40 11h54a6 6 0 0 1 6 6v57a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6z"
          fill="#4b9be6"
        />
      </svg>
      {cover && !small && (
        <span className={styles.paper}>
          <Image src={cover} alt="" fill sizes="120px" className={styles.cover} />
        </span>
      )}
      <svg className={styles.layer} viewBox="0 0 100 80">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8ccaff" />
            <stop offset="1" stopColor="#62aef5" />
          </linearGradient>
        </defs>
        <path
          d={
            cover && !small
              ? "M0 36a6 6 0 0 1 6-6h88a6 6 0 0 1 6 6v38a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6z"
              : "M0 22a6 6 0 0 1 6-6h88a6 6 0 0 1 6 6v52a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6z"
          }
          fill={`url(#${gid})`}
        />
        <path
          d={cover && !small ? "M6 30.6h88" : "M6 16.6h88"}
          stroke="#fff"
          strokeOpacity=".45"
          strokeWidth="1"
        />
      </svg>
    </span>
  );
}
