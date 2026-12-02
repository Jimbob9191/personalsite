"use client";

import Link from "next/link";
import { useRef, useState } from "react";

type Row = { no: string; slug: string; title: string; year: string; type: string; cover?: string };

/** Project list as receipt lines. On hover, a preview image follows the cursor. */
export default function WorkIndex({ rows, showType = false }: { rows: Row[]; showType?: boolean }) {
  const [active, setActive] = useState<Row | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const onMove = (e: React.PointerEvent) => {
    const el = previewRef.current;
    if (el) el.style.transform = `translate(${e.clientX + 24}px, ${e.clientY - 60}px)`;
  };

  return (
    <div className="workindex" onPointerMove={onMove} onPointerLeave={() => setActive(null)}>
      <div className="workindex-head" aria-hidden>
        <span>No.</span>
        <span>Item</span>
        {showType && <span className="hide-sm">Type</span>}
        <span>Year</span>
      </div>
      <ul>
        {rows.map((r) => (
          <li key={r.slug}>
            <Link
              href={`/work/${r.slug}`}
              className={`workindex-row${showType ? " with-type" : ""}`}
              onPointerEnter={() => setActive(r)}
              onFocus={() => setActive(null)}
            >
              <span className="muted">{r.no}</span>
              <span className="workindex-title">{r.title}</span>
              {showType && <span className="muted hide-sm">{r.type}</span>}
              <span>{r.year}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div ref={previewRef} className={`preview${active?.cover ? " is-on" : ""}`} aria-hidden>
        {rows.map((r) =>
          r.cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={r.slug} src={r.cover} alt="" className={active?.slug === r.slug ? "is-on" : ""} />
          ) : null,
        )}
      </div>
    </div>
  );
}
