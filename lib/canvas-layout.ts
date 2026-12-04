/**
 * Deterministic layout of the canvas homepage, plus the viewport maths.
 *
 * Time runs left to right. Each timeline entry becomes a "segment": a band of
 * columns holding that project's tiles (or a chapter's placeholder tiles).
 * Jitter and ordering come from a PRNG seeded by the slug, so the wall looks
 * loose but is identical on every load and on the server.
 */
import { chapters, getProject, timeline, type TimelineEntry } from "./timeline.ts";

export const COL = 225; // column pitch, world px
export const ROW = 205; // row pitch, world px
export const ROWS = 8;
export const BOX = 180; // largest tile side
export const SEGMENT_GAP = 90; // extra space between segments
export const DETAIL_ZOOM = 2.2; // how far a "detail" tile is zoomed into its image

export type Rect = { x: number; y: number; w: number; h: number };

export type ImageTile = Rect & {
  kind: "image" | "detail";
  id: string;
  segment: number;
  slug: string;
  title: string;
  imageIndex: number;
  src: string;
  alt: string;
  /** For detail tiles: focal point of the crop, 0..1 on each axis. */
  focus?: { x: number; y: number };
};

export type PlaceholderTile = Rect & {
  kind: "placeholder";
  id: string;
  segment: number;
  /** Only one tile per chapter carries the label; the rest are blank. */
  label?: { chapter: string; role: string; period: string };
};

export type Tile = ImageTile | PlaceholderTile;

export type Segment = {
  index: number;
  entry: TimelineEntry;
  /** Text for the bottom pill: employer, chapter, or project title if unknown. */
  label: string;
  x0: number;
  x1: number;
  yearFrom: number;
  yearTo: number;
};

export type Layout = { tiles: Tile[]; segments: Segment[]; width: number; height: number };

export type Transform = { x: number; y: number; k: number };

/* ───────────── Seeded randomness ───────────── */

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** mulberry32: tiny, fast, good enough for layout jitter. */
export function seeded(seed: string): () => number {
  let a = hash(seed);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], rand: () => number): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Fit a width/height ratio inside a square of side `side`. */
function fit(ratio: number, side: number) {
  return ratio >= 1 ? { w: side, h: side / ratio } : { w: side * ratio, h: side };
}

/* ───────────── Layout ───────────── */

function entryStartYear(entry: TimelineEntry): number {
  if (entry.kind === "chapter") return chapters[entry.id].startYear;
  return getProject(entry.slug)?.year ?? 0;
}

export function buildLayout(currentYear: number, entries: TimelineEntry[] = timeline): Layout {
  const tiles: Tile[] = [];
  const segments: Segment[] = [];
  let cursor = 0;

  entries.forEach((entry, index) => {
    const nextStart = entries[index + 1] ? entryStartYear(entries[index + 1]) : currentYear;

    // A cell is a slot in the grid; items are placed column by column.
    const place = (cell: number, rand: () => number, w: number, h: number): Rect => {
      const col = Math.floor(cell / ROWS);
      const row = cell % ROWS;
      const cx = cursor + col * COL + COL / 2 + (rand() - 0.5) * 40;
      const cy = row * ROW + ROW / 2 + (rand() - 0.5) * 32;
      return { x: Math.round(cx - w / 2), y: Math.round(cy - h / 2), w: Math.round(w), h: Math.round(h) };
    };

    if (entry.kind === "project") {
      const project = getProject(entry.slug);
      if (!project) return;
      const rand = seeded(project.slug);

      type Item = { kind: "image" | "detail"; imageIndex: number };
      const primary: Item[] = project.images.map((_, i) => ({ kind: "image", imageIndex: i }));
      const details: Item[] = project.images.map((_, i) => ({ kind: "detail", imageIndex: i }));
      // The cover keeps the first slot; everything else is shuffled.
      const items = [primary[0], ...shuffle([...primary.slice(1), ...details], rand)];

      // Spread any empty slots through the block (not all in the last column) so it reads as one loose grid.
      const cols = Math.ceil(items.length / ROWS);
      const slots = Array.from({ length: cols * ROWS }, (_, i) => i);
      const empty = new Set(shuffle(slots.slice(1), rand).slice(0, slots.length - items.length));
      const cellsInUse = slots.filter((i) => !empty.has(i));

      items.forEach((item, n) => {
        const cell = cellsInUse[n];
        const img = project.images[item.imageIndex];
        const ratio = img.width / img.height;
        const size =
          item.kind === "image" ? fit(ratio, BOX * (0.8 + rand() * 0.2)) : fit(1, BOX * (0.62 + rand() * 0.14));
        const rect = place(cell, rand, size.w, size.h);
        const name = `${project.title}: ${img.alt}`;
        tiles.push({
          ...rect,
          kind: item.kind,
          id: `${project.slug}-${item.kind}-${item.imageIndex}`,
          segment: index,
          slug: project.slug,
          title: project.title,
          imageIndex: item.imageIndex,
          src: img.src,
          alt: item.kind === "detail" ? `Detail crop of ${name}` : name,
          focus: item.kind === "detail" ? { x: 0.2 + rand() * 0.6, y: 0.2 + rand() * 0.6 } : undefined,
        });
      });

      segments.push({
        index,
        entry,
        label: project.meta.chapter ?? project.title,
        x0: cursor,
        x1: cursor + cols * COL,
        yearFrom: project.year,
        yearTo: project.year,
      });
      cursor += cols * COL + SEGMENT_GAP;
    } else {
      const chapter = chapters[entry.id];
      const rand = seeded(chapter.id);
      // One column: a labelled tile in the middle, and three blank tiles.
      const middle = Math.floor(ROWS / 2) - 1;
      const others = Array.from({ length: ROWS }, (_, r) => r).filter((r) => r !== middle);
      const cells = [middle, ...shuffle(others, rand).slice(0, 3)];
      cells.forEach((row, i) => {
        const size = fit(4 / 3, BOX * (i === 0 ? 1 : 0.7 + rand() * 0.2));
        tiles.push({
          ...place(row, rand, size.w, size.h),
          kind: "placeholder",
          id: `${chapter.id}-placeholder-${i}`,
          segment: index,
          label: i === 0 ? { chapter: chapter.chapter, role: chapter.role, period: chapter.period } : undefined,
        });
      });
      const end = Math.max(chapter.startYear, Math.min(chapter.endYear ?? currentYear, nextStart));
      segments.push({
        index,
        entry,
        label: chapter.chapter,
        x0: cursor,
        x1: cursor + COL,
        yearFrom: chapter.startYear,
        yearTo: end,
      });
      cursor += COL + SEGMENT_GAP;
    }
  });

  return { tiles, segments, width: cursor - SEGMENT_GAP, height: ROWS * ROW };
}

/* ───────────── Viewport maths ───────────── */

/** World point under the centre of the viewport. */
export function viewportCentre(t: Transform, vw: number, vh: number) {
  return { x: (vw / 2 - t.x) / t.k, y: (vh / 2 - t.y) / t.k };
}

/** Which segment and year a world x position falls in. */
export function locate(segments: Segment[], worldX: number): { segment: Segment; year: number } {
  let best = segments[0];
  let bestDist = Infinity;
  for (const s of segments) {
    const d = worldX < s.x0 ? s.x0 - worldX : worldX > s.x1 ? worldX - s.x1 : 0;
    if (d < bestDist) {
      best = s;
      bestDist = d;
    }
  }
  const span = best.yearTo - best.yearFrom;
  if (span <= 0) return { segment: best, year: best.yearFrom };
  const t = Math.min(0.9999, Math.max(0, (worldX - best.x0) / (best.x1 - best.x0)));
  return { segment: best, year: best.yearFrom + Math.floor(t * (span + 1)) };
}

/** Transform that centres world point (cx, cy) at scale k. */
export function centreOn(cx: number, cy: number, k: number, vw: number, vh: number): Transform {
  return { x: vw / 2 - cx * k, y: vh / 2 - cy * k, k };
}

/** Transform that fits the whole layout in the viewport, with padding in screen px. */
export function fitAll(layout: Layout, vw: number, vh: number, pad = 48): Transform {
  const k = Math.min((vw - pad * 2) / layout.width, (vh - pad * 2) / layout.height);
  return centreOn(layout.width / 2, layout.height / 2, k, vw, vh);
}

/** Ids of tiles that intersect the viewport, grown by `margin` screen px on each side. */
export function visibleTileIds(tiles: Tile[], t: Transform, vw: number, vh: number, margin = 0): Set<string> {
  const x0 = (-margin - t.x) / t.k;
  const y0 = (-margin - t.y) / t.k;
  const x1 = (vw + margin - t.x) / t.k;
  const y1 = (vh + margin - t.y) / t.k;
  const out = new Set<string>();
  for (const tile of tiles) {
    if (tile.x + tile.w >= x0 && tile.x <= x1 && tile.y + tile.h >= y0 && tile.y <= y1) out.add(tile.id);
  }
  return out;
}

/** Centre of a project's segment, for opening a deep link at the right place. */
export function segmentCentre(layout: Layout, slug: string) {
  const s = layout.segments.find((seg) => seg.entry.kind === "project" && seg.entry.slug === slug);
  return s ? { x: (s.x0 + s.x1) / 2, y: layout.height / 2 } : null;
}
