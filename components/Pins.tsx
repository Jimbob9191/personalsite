import { pins } from "@/lib/pins";

const drawing = process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_DRAW === "1";

/**
 * The hand-drawn marks pinned to one element. Place it inside an element that has
 * a matching data-anchor. Static SVG: no drawing code ships to visitors.
 */
export default function Pins({ anchor }: { anchor: string }) {
  // In drawing mode the editor shows the whole drawing instead.
  if (drawing) return null;
  return pins
    .filter((p) => p.anchor === anchor)
    .map((p, i) => (
      <span
        key={i}
        className={`pin pin-${p.layer}`}
        style={{ [p.side]: p.x, top: p.y }}
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: p.svg }}
      />
    ));
}
