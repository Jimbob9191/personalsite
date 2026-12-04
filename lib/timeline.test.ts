import { test } from "node:test";
import assert from "node:assert/strict";
import { caseStudies } from "./case-studies.ts";
import { chapters, imageSizes, missingContent, projectMeta, projects, timeline } from "./timeline.ts";

test("every case study has meta and appears exactly once on the timeline", () => {
  for (const s of caseStudies) {
    assert.ok(projectMeta[s.slug], `no meta for ${s.slug}`);
    assert.equal(timeline.filter((e) => e.kind === "project" && e.slug === s.slug).length, 1);
  }
});

test("timeline only references real projects and chapters", () => {
  for (const e of timeline) {
    if (e.kind === "project") assert.ok(caseStudies.some((s) => s.slug === e.slug), e.slug);
    else assert.ok(chapters[e.id], e.id);
  }
});

test("every project image has known dimensions", () => {
  for (const p of projects) {
    assert.ok(p.images.length > 0, `${p.slug} has no images`);
    for (const img of p.images) assert.ok(imageSizes[img.src], `missing size for ${img.src}`);
  }
});

test("project years are real numbers taken from case studies", () => {
  for (const p of projects) assert.ok(Number.isInteger(p.year) && p.year > 2000, `${p.slug}: ${p.year}`);
});

test("missing content is listed", () => {
  const gaps = missingContent();
  assert.ok(gaps.includes("metamask-onboarding: chapter"));
  assert.ok(gaps.every((g) => typeof g === "string"));
});

test("project query parsing rejects unknown slugs and out-of-range images", async () => {
  const { parseProjectQuery, projectHref } = await import("./timeline.ts");
  const q = (o: Record<string, string>) => (k: string) => o[k] ?? null;
  assert.equal(parseProjectQuery(q({ project: "nope" })), null);
  assert.deepEqual(parseProjectQuery(q({ project: "payment-portal", image: "3" })), { slug: "payment-portal", image: 3 });
  assert.deepEqual(parseProjectQuery(q({ project: "payment-portal", image: "999" })), { slug: "payment-portal", image: 0 });
  assert.equal(projectHref({ slug: "payment-portal", image: 0 }), "/?project=payment-portal");
  assert.equal(projectHref({ slug: "payment-portal", image: 2 }), "/?project=payment-portal&image=2");
});
