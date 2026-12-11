"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { sizeOf } from "./dimensions";
import type { Photo } from "./Gallery";
import styles from "./Lightbox.module.css";

type Props = {
  photos: Photo[];
  index: number;
  onIndex: (i: number) => void;
  onClose: (last: number) => void;
};

/** Full-screen photo viewer. Arrow keys move between photos, Esc closes. */
export default function Lightbox({ photos, index, onIndex, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const count = photos.length;
  const photo = photos[index];
  const prev = () => onIndex((index - 1 + count) % count);
  const next = () => onIndex((index + 1) % count);

  // Keep the latest handlers for the key listener without re-binding it.
  const keys = useRef({ prev, next, close: () => onClose(index) });
  useEffect(() => {
    keys.current = { prev, next, close: () => onClose(index) };
  });

  useEffect(() => {
    closeRef.current?.focus();
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") keys.current.close();
      else if (e.key === "ArrowLeft") keys.current.prev();
      else if (e.key === "ArrowRight") keys.current.next();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, []);

  // Warm the cache for the neighbouring photos.
  const neighbours = [photos[(index + 1) % count], photos[(index - 1 + count) % count]];

  return createPortal(
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-label={photo.name}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose(index);
      }}
    >
      <button ref={closeRef} type="button" className={`${styles.btn} ${styles.close}`} onClick={() => onClose(index)} aria-label="Close">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
      </button>

      <figure className={styles.figure} onClick={(e) => { if (e.target === e.currentTarget) onClose(index); }}>
        <Image
          key={photo.src}
          src={photo.src}
          alt={photo.name}
          {...sizeOf(photo.src)}
          sizes="90vw"
          className={styles.img}
          loading="eager"
          fetchPriority="high"
        />
        <figcaption className={styles.caption}>
          <span>{photo.name}</span>
          <span className={styles.count}>
            {index + 1} / {count}
          </span>
        </figcaption>
      </figure>

      <button type="button" className={`${styles.btn} ${styles.prev}`} onClick={prev} aria-label="Previous photo">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden><path d="M10 3.5 5.5 8l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <button type="button" className={`${styles.btn} ${styles.next}`} onClick={next} aria-label="Next photo">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden><path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>

      <div className={styles.preload} aria-hidden>
        {neighbours.map((p) => (
          <Image key={p.src} src={p.src} alt="" {...sizeOf(p.src)} sizes="90vw" loading="eager" />
        ))}
      </div>
    </div>,
    document.body,
  );
}
