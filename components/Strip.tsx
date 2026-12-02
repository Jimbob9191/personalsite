"use client";

import { useRef, useState } from "react";
import Lightbox from "@/components/Lightbox";

type Img = { src: string; alt: string; name?: string };

/** A horizontal row of images with a frame counter and prev/next keys. */
export default function Strip({ images, caption, tall = false }: { images: Img[]; caption?: string; tall?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const onScroll = () => {
    const el = ref.current;
    if (!el) return;
    const first = el.firstElementChild as HTMLElement | null;
    const step = first ? first.offsetWidth + 12 : el.clientWidth;
    setIndex(Math.min(images.length - 1, Math.round(el.scrollLeft / step)));
  };

  const go = (dir: 1 | -1) => {
    const el = ref.current;
    const first = el?.firstElementChild as HTMLElement | null;
    if (el && first) el.scrollBy({ left: dir * (first.offsetWidth + 12), behavior: "smooth" });
  };

  return (
    <figure className="strip">
      <div ref={ref} className={`strip-track${tall ? " is-tall" : ""}`} onScroll={onScroll}>
        {images.map((img, i) => (
          <div key={img.src} className="strip-cell">
            <Lightbox src={img.src} alt={img.alt}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.src} alt={img.alt} loading={i > 2 ? "lazy" : undefined} />
            </Lightbox>
            {img.name && <span className="strip-name">{img.name}</span>}
          </div>
        ))}
      </div>
      <figcaption className="strip-bar">
        <span>{caption ?? "Frames"}</span>
        <span className="strip-ctrl">
          <button type="button" onClick={() => go(-1)} aria-label="Previous image">[ ← ]</button>
          <span className="tabular">
            {String(index + 1).padStart(2, "0")}/{String(images.length).padStart(2, "0")}
          </span>
          <button type="button" onClick={() => go(1)} aria-label="Next image">[ → ]</button>
        </span>
      </figcaption>
    </figure>
  );
}
