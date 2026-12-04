/**
 * Deterministic layout of the canvas homepage, plus the viewport maths.
 *
 * A strict grid: every tile is the same 4:3 cell, gutters are equal, rows and
 * columns line up, nothing is jittered or shuffled. Time runs left to right.
 * Each timeline entry becomes a "segment": a block of whole columns that starts
 * with a title card, followed by that project's images in case-study order.
 * Chapters with no work yet get a title card and one hatched placeholder.
 * Segments are separated by a slightly wider gap with a hairline divider.
 */
import { chapters, getProject, timeline, type TimelineEntry } from "./timeline.ts";

export const TILE_W = 240; // every cell, world px
export const TILE_H = 180; // 4:3
export const GUTTER = 10; // between cells, both axes
export const ROWS = 6;
export const CHAPTER_GAP = 48; // between segments; a hairline sits in the middle
export const PITCH_X = TILE_W + GUTTER;
export const PITCH_Y = TILE_H + GUTTER;

export type Rect = { x: number; y: number; w: number; h: number };

type Cell = Rect & { id: string; segment: number; row: number; col: number };

export type ImageTile = Cell & {
  kind: "image";
  slug: string;
  title: string;
  imageIndex: number;
  src: string;
  alt: string;
};

/** Title card for a project or chapter; occupies one cell like any tile. */
export type CardTile = Cell & {
  kind: "card";
  title: string;
  sub: string | null;
  meta: string;
};

/** Hatched cell: only where a chapter's work is genuinely missing. */
export type PlaceholderTile = Cell & { kind: "placeholder" };

export type Tile = ImageTile | CardTile | PlaceholderTile;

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

export type Layout = {
  tiles: Tile[];
  segments: Segment[];
  /** x positions of the hairlines between segments. */
  dividers: number[];
  width: number;
  height: number;
};

export type Transform = { x: number; y: number; k: number };

/* ───────────── Layout ───────────── */

function entryStartYear(entry: TimelineEntry): number {
  if (entry.kind === "chapter") return chapters[entry.id].startYear;
  return getProject(entry.slug)?.year ?? 0;
}

export function buildLayout(currentYear: number, entries: TimelineEntry[] = timeline): Layout {
  const tiles: Tile[] = [];
  const segments: Segment[] = [];
  const dividers: number[] = [];
  let cursor = 0;

  entries.forEach((entry, index) => {
    const nextStart = entries[index + 1] ? entryStartYear(entries[index + 1]) : currentYear;
    const x0 = cursor;

    // Cells fill column by column, top to bottom, from the segment's left edge.
    const cell = (n: number, id: string): Cell => {
      const col = Math.floor(n / ROWS);
      const row = n % ROWS;
      return { id, segment: index, row, col, x: x0 + col * PITCH_X, y: row * PITCH_Y, w: TILE_W, h: TILE_H };
    };

    let count: number;
    let label: string;
    let yearFrom: number;
    let yearTo: number;

    if (entry.kind === "project") {
      const project = getProject(entry.slug);
      if (!project) return;
      tiles.push({
        ...cell(0, `${project.slug}-card`),
        kind: "card",
        title: project.title,
        sub: project.meta.chapter,
        meta: String(project.year),
      });
      project.images.forEach((img, i) => {
        tiles.push({
          ...cell(i + 1, `${project.slug}-image-${i}`),
          kind: "image",
          slug: project.slug,
          title: project.title,
          imageIndex: i,
          src: img.src,
          alt: `${project.title}: ${img.alt}`,
        });
      });
      count = project.images.length + 1;
      label = project.meta.chapter ?? project.title;
      yearFrom = yearTo = project.year;
    } else {
      const chapter = chapters[entry.id];
      tiles.push({
        ...cell(0, `${chapter.id}-card`),
        kind: "card",
        title: chapter.chapter,
        sub: chapter.role,
        meta: chapter.period,
      });
      tiles.push({ ...cell(1, `${chapter.id}-placeholder`), kind: "placeholder" });
      count = 2;
      label = chapter.chapter;
      yearFrom = chapter.startYear;
      yearTo = Math.max(chapter.startYear, Math.min(chapter.endYear ?? currentYear, nextStart));
    }

    const cols = Math.ceil(count / ROWS);
    const x1 = x0 + cols * PITCH_X - GUTTER;
    segments.push({ index, entry, label, x0, x1, yearFrom, yearTo });
    cursor = x1 + CHAPTER_GAP;
    if (index < entries.length - 1) dividers.push(x1 + CHAPTER_GAP / 2);
  });

  return { tiles, segments, dividers, width: cursor - CHAPTER_GAP, height: ROWS * PITCH_Y - GUTTER };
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
