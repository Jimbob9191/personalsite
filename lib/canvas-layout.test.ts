import { test } from "node:test";
import { caseStudies } from "./case-studies.ts";
import { imagesOf } from "./timeline.ts";
import assert from "node:assert/strict";
import {
  GUTTER,
  PITCH_X,
  PITCH_Y,
  ROWS,
  TILE_H,
  TILE_W,
  buildLayout,
  centreOn,
  fitAll,
  locate,
  viewportCentre,
  visibleTileIds,
  type Segment,
} from "./canvas-layout.ts";

const YEAR = 2026;

test("layout is deterministic", () => {
  assert.deepEqual(buildLayout(YEAR), buildLayout(YEAR));
});

test("segments run left to right with a gap, years never go backwards", () => {
  const { segments } = buildLayout(YEAR);
  for (let i = 1; i < segments.length; i++) {
    assert.ok(segments[i].x0 > segments[i - 1].x1, `segment ${i} overlaps the previous one`);
    assert.ok(segments[i].yearFrom >= segments[i - 1].yearTo - 1, `segment ${i} jumps back in time`);
  }
});

test("tile ids are unique and every tile sits inside the world", () => {
  const { tiles, width, height } = buildLayout(YEAR);
  assert.equal(new Set(tiles.map((t) => t.id)).size, tiles.length);
  for (const t of tiles) {
    assert.ok(t.x >= 0 && t.x + t.w <= width, `${t.id} is outside x`);
    assert.ok(t.y >= 0 && t.y + t.h <= height, `${t.id} is outside y`);
  }
});

test("strict grid: every tile is the same 4:3 cell, snapped to the lattice", () => {
  const { tiles, segments } = buildLayout(YEAR);
  assert.equal(TILE_W / TILE_H, 4 / 3);
  for (const t of tiles) {
    assert.equal(t.w, TILE_W, `${t.id} width`);
    assert.equal(t.h, TILE_H, `${t.id} height`);
    assert.ok(t.row >= 0 && t.row < ROWS, `${t.id} row`);
    assert.equal(t.y, t.row * PITCH_Y, `${t.id} is off its row`);
    assert.equal(t.x, segments[t.segment].x0 + t.col * PITCH_X, `${t.id} is off its column`);
  }
});

test("rows line up across the whole canvas and gutters are equal", () => {
  const { tiles } = buildLayout(YEAR);
  const ys = [...new Set(tiles.map((t) => t.y))].sort((a, b) => a - b);
  ys.forEach((y, i) => assert.equal(y, i * PITCH_Y));
  // Within a segment, horizontally adjacent tiles are exactly one gutter apart.
  for (const a of tiles) {
    const b = tiles.find((t) => t.segment === a.segment && t.row === a.row && t.col === a.col + 1);
    if (b) assert.equal(b.x - (a.x + a.w), GUTTER);
  }
});

test("no two tiles share a cell", () => {
  const { tiles } = buildLayout(YEAR);
  const keys = tiles.map((t) => `${t.segment}:${t.col}:${t.row}`);
  assert.equal(new Set(keys).size, keys.length);
});

test("each segment starts with a title card in its first cell", () => {
  const { tiles, segments } = buildLayout(YEAR);
  for (const s of segments) {
    const first = tiles.find((t) => t.segment === s.index && t.col === 0 && t.row === 0);
    assert.equal(first?.kind, "card", `segment ${s.index} (${s.label})`);
  }
  const fh = tiles.find((t) => t.kind === "card" && t.title === "Foundation Health");
  assert.ok(fh && fh.kind === "card" && fh.sub === "UX/UI Designer" && fh.meta === "2025 – Now");
});

test("every real image appears exactly once, in case-study order, with no synthetic crops", () => {
  const { tiles } = buildLayout(YEAR);
  const images = tiles.filter((t) => t.kind === "image");
  const expected = caseStudies.flatMap((s) => imagesOf(s).map((img) => `${s.slug} ${img.src}`));
  assert.deepEqual(images.map((t) => t.kind === "image" && `${t.slug} ${t.src}`).sort(), expected.sort());
  assert.ok(tiles.every((t) => ["image", "card", "placeholder"].includes(t.kind)));
});

test("placeholders appear only in chapters with no work", () => {
  const { tiles, segments } = buildLayout(YEAR);
  for (const t of tiles.filter((x) => x.kind === "placeholder")) {
    assert.equal(segments[t.segment].entry.kind, "chapter");
  }
  for (const s of segments.filter((x) => x.entry.kind === "project")) {
    assert.ok(!tiles.some((t) => t.segment === s.index && t.kind === "placeholder"));
  }
});

const segs: Segment[] = [
  { index: 0, entry: { kind: "chapter", id: "a" }, label: "Uni", x0: 0, x1: 300, yearFrom: 2017, yearTo: 2019 },
  { index: 1, entry: { kind: "project", slug: "b" }, label: "COEO", x0: 440, x1: 1040, yearFrom: 2020, yearTo: 2020 },
];

test("locate interpolates years across a chapter", () => {
  assert.equal(locate(segs, 0).year, 2017);
  assert.equal(locate(segs, 150).year, 2018);
  assert.equal(locate(segs, 299).year, 2019);
});

test("locate clamps outside the world and snaps gaps to the nearest segment", () => {
  assert.deepEqual([locate(segs, -500).segment.label, locate(segs, -500).year], ["Uni", 2017]);
  assert.equal(locate(segs, 5000).segment.label, "COEO");
  assert.equal(locate(segs, 320).segment.label, "Uni");
  assert.equal(locate(segs, 420).segment.label, "COEO");
});

test("viewportCentre inverts centreOn", () => {
  const t = centreOn(1234, 567, 0.4, 1440, 900);
  const c = viewportCentre(t, 1440, 900);
  assert.ok(Math.abs(c.x - 1234) < 1e-9 && Math.abs(c.y - 567) < 1e-9);
});

test("fitAll shows every tile", () => {
  const layout = buildLayout(YEAR);
  const t = fitAll(layout, 1440, 900);
  assert.equal(visibleTileIds(layout.tiles, t, 1440, 900).size, layout.tiles.length);
});

test("culling drops tiles far off screen", () => {
  const layout = buildLayout(YEAR);
  const t = centreOn(0, 0, 1, 1440, 900);
  const visible = visibleTileIds(layout.tiles, t, 1440, 900);
  assert.ok(visible.size > 0 && visible.size < layout.tiles.length);
});
