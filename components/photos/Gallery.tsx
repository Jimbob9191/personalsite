"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import Lightbox from "./Lightbox";
import { sizeOf } from "./dimensions";
import styles from "./Gallery.module.css";

export type Photo = { src: string; name: string };

/** Masonry grid of photos. Click a photo to open it in the lightbox. */
export default function Gallery({ photos }: { photos: Photo[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);

  const close = useCallback((last: number) => {
    setOpen(null);
    triggers.current[last]?.focus();
  }, []);

  return (
    <>
      <ul className={styles.grid}>
        {photos.map((p, i) => (
          <li key={p.src} className={styles.cell}>
            <button
              type="button"
              ref={(el) => {
                triggers.current[i] = el;
              }}
              className={styles.trigger}
              onClick={() => setOpen(i)}
              aria-label={`Open ${p.name}`}
            >
              <Image
                src={p.src}
                alt={p.name}
                {...sizeOf(p.src)}
                sizes="(max-width: 640px) 50vw, 320px"
                className={styles.img}
              />
            </button>
          </li>
        ))}
      </ul>
      {open !== null && (
        <Lightbox photos={photos} index={open} onIndex={setOpen} onClose={close} />
      )}
    </>
  );
}
