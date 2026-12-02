"use client";

import { useRef } from "react";

/** Wraps an image. Click opens it full size in a native <dialog>. */
export default function Lightbox({ src, alt, children }: { src: string; alt: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button type="button" className="lightbox-trigger" onClick={() => ref.current?.showModal()} aria-label={`View full size: ${alt}`}>
        {children}
      </button>
      <dialog
        ref={ref}
        className="lightbox"
        onClick={(e) => {
          if (e.target === e.currentTarget) ref.current?.close();
        }}
      >
        <div className="lightbox-bar">
          <span>{alt}</span>
          <button type="button" onClick={() => ref.current?.close()}>[ Close ]</button>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} />
      </dialog>
    </>
  );
}
