import { test } from "node:test";
import assert from "node:assert/strict";
import {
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

test("segments run left to right without overlapping, years never go backwards", () => {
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
    assert.ok(t.x >= -40 && t.x + t.w <= width + 40, `${t.id} is outside x`);
    assert.ok(t.y >= -40 && t.y + t.h <= height + 40, `${t.id} is outside y`);
  }
});

test("every detail tile is a crop of a real image and says so in its alt text", () => {
  const { tiles } = buildLayout(YEAR);
  const details = tiles.filter((t) => t.kind === "detail");
  assert.ok(details.length > 0);
  for (const t of details) {
    assert.ok(t.kind === "detail" && t.alt.startsWith("Detail crop of "));
    assert.ok(t.kind === "detail" && t.src.startsWith("/images/"));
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
