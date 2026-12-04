/**
 * Career timeline data for the canvas homepage.
 *
 * Everything here is taken from existing site content (lib/case-studies.ts and
 * the experience list in lib/site.ts). Anything that is not stated anywhere in
 * the repo is left as `TODO` (null) with a `TODO(james)` comment, and is not
 * shown on the site until it is filled in. Search this file for "TODO(james)".
 *
 * Imports use relative `.ts` paths so the pure logic can be tested with
 * Node's built-in test runner (`npm test`) without a bundler.
 */
import { caseStudies, type CaseStudy } from "./case-studies.ts";

/** Marker for content James still needs to supply. Rendered as "not shown". */
export const TODO = null;
export type Todo = typeof TODO;

export type ProjectMeta = {
  slug: string;
  /** Employer or chapter shown in the bottom pill. */
  chapter: string | Todo;
  role: string | Todo;
  client: string | Todo;
  tools: string[] | Todo;
  /** Credits for the "Process & credits" fold-out. */
  credits: string[] | Todo;
};

export type ChapterMeta = {
  id: string;
  /** Employer or institution, from the experience list. */
  chapter: string;
  role: string;
  startYear: number;
  /** null = ongoing ("Now"). */
  endYear: number | null;
  period: string;
};

/** Facts for each case study. Sources are noted next to each value. */
export const projectMeta: Record<string, ProjectMeta> = {
  "ecommerce-white-label": {
    slug: "ecommerce-white-label",
    chapter: "Pavers Shoes", // experience: Pavers Shoes, UX/UI Developer 2024 – 2025; copy: "Pavers group"
    role: "Product manager & design lead", // copy: "As the product manager and design lead"
    client: "Pavers Group: Jones Bootmaker", // copy: brand migrated was Jones Bootmaker
    tools: TODO, // TODO(james): tools used on this project (Figma? Storybook? Sanity?) are not stated
    credits: TODO, // TODO(james): team / collaborator credits
  },
  "metamask-onboarding": {
    slug: "metamask-onboarding",
    chapter: TODO, // TODO(james): was this a self-initiated concept, coursework or client work? No employer is stated
    role: TODO, // TODO(james): role not stated
    client: TODO, // TODO(james): MetaMask is the product redesigned; the copy does not say it was a client
    tools: TODO, // TODO(james): tools not stated
    credits: TODO, // TODO(james): credits
  },
  "payment-portal": {
    slug: "payment-portal",
    chapter: "COEO", // experience: COEO, "designed UX/UI for payment portal relaunch"
    role: "Lead designer", // copy: "As the lead designer"
    client: "CRS: MYCRS portal", // copy: "MYCRS is a payment portal", "CRS engages with the customer"
    tools: TODO, // TODO(james): tools not stated (heat-mapping tool is not named for this project)
    credits: TODO, // TODO(james): credits (copy mentions partnering with the development team)
  },
  "client-management-portal": {
    slug: "client-management-portal",
    chapter: "COEO", // copy: "coeo offers a range of services"
    role: "Lead designer", // copy: "As the lead designer on the project"
    client: "COEO: CRSMI platform", // copy: "CRSMI is an internally built data management and reporting platform"
    tools: ["Hotjar"], // copy: "Leveraged Hotjar heat mapping". TODO(james): any other tools
    credits: TODO, // TODO(james): credits
  },
};

/**
 * Chapters of the career that have no case study yet. They appear on the canvas
 * as neutral placeholder tiles so the timeline is complete.
 * TODO(james): supply project images for each of these to replace the placeholders.
 */
export const chapters: Record<string, ChapterMeta> = {
  "leeds-beckett": {
    id: "leeds-beckett",
    chapter: "Leeds Beckett University",
    role: "BA Graphic Art & Design",
    startYear: 2017,
    endYear: 2020,
    period: "2017 – 2020",
  },
  "pavers-designer": {
    id: "pavers-designer",
    chapter: "Pavers Shoes",
    role: "UX/UI Designer",
    startYear: 2020,
    endYear: 2024,
    period: "2020 – 2024",
  },
  "foundation-health": {
    id: "foundation-health",
    chapter: "Foundation Health",
    role: "UX/UI Designer",
    startYear: 2025,
    endYear: null,
    period: "2025 – Now",
  },
};

export type TimelineEntry = { kind: "project"; slug: string } | { kind: "chapter"; id: string };

/**
 * Left-to-right order of the canvas. Fixed here (not sorted at runtime) so the
 * layout never reshuffles. Ordered by year, using the years in case-studies.ts.
 * TODO(james): "Client Management Portal" is dated 2019 in case-studies.ts but
 * COEO is listed as 2020 – 2022 in the experience list. Please confirm.
 */
export const timeline: TimelineEntry[] = [
  { kind: "chapter", id: "leeds-beckett" },
  { kind: "project", slug: "client-management-portal" },
  { kind: "project", slug: "payment-portal" },
  { kind: "chapter", id: "pavers-designer" },
  { kind: "project", slug: "metamask-onboarding" },
  { kind: "project", slug: "ecommerce-white-label" },
  { kind: "chapter", id: "foundation-health" },
];

/** Pixel dimensions of every project image (read once from public/ with sharp). */
export const imageSizes: Record<string, readonly [number, number]> = {
  "/images/ecommerce-white-label/1.webp": [1600, 1200],
  "/images/ecommerce-white-label/2.webp": [1600, 1200],
  "/images/ecommerce-white-label/3.avif": [1465, 2048],
  "/images/ecommerce-white-label/4.avif": [1366, 2048],
  "/images/ecommerce-white-label/5.avif": [1366, 2048],
  "/images/ecommerce-white-label/background.png": [2037, 1528],
  "/images/ecommerce-white-label/carousel-vs-grid.png": [1760, 1320],
  "/images/ecommerce-white-label/current-system.png": [1760, 1320],
  "/images/ecommerce-white-label/project-overview.png": [1760, 1320],
  "/images/ecommerce-white-label/tokens.png": [1760, 1320],
  "/images/ecommerce-white-label/users.png": [1760, 1320],
  "/images/ecommerce-white-label/weekly.png": [1760, 1320],
  "/images/metamask-onboarding/1.png": [1396, 3000],
  "/images/metamask-onboarding/2.webp": [1024, 683],
  "/images/metamask-onboarding/3.webp": [1024, 970],
  "/images/metamask-onboarding/4.avif": [1024, 768],
  "/images/metamask-onboarding/background.avif": [2048, 1536],
  "/images/metamask-onboarding/metamask-1.png": [3200, 2400],
  "/images/metamask-onboarding/metamask-2.png": [3200, 2400],
  "/images/metamask-onboarding/metamask-3.png": [3200, 2400],
  "/images/metamask-onboarding/metamask-4.png": [3200, 2400],
  "/images/metamask-onboarding/metamask-5.png": [3200, 2400],
  "/images/payment-portal/challenge-1.png": [860, 1177],
  "/images/payment-portal/challenge-2.png": [860, 1177],
  "/images/payment-portal/challenge-3.png": [860, 1177],
  "/images/payment-portal/homepage-image.png": [1600, 1200],
  "/images/payment-portal/outcomemain.png": [1588, 1191],
  "/images/payment-portal/outcomemain2.png": [1588, 1192],
  "/images/payment-portal/process.png": [1636, 1180],
  "/images/payment-portal/theprocess1.png": [1588, 1192],
  "/images/payment-portal/theprocess2.png": [1588, 1191],
  "/images/payment-portal/theprocess3.png": [1588, 1190],
  "/images/client-management-portal/1.png": [4800, 3600],
  "/images/client-management-portal/2.png": [4800, 3600],
  "/images/client-management-portal/3.png": [4800, 3600],
  "/images/client-management-portal/4.png": [4800, 3600],
  "/images/client-management-portal/5.png": [4800, 3600],
  "/images/client-management-portal/6.png": [4800, 3600],
  "/images/client-management-portal/homepage.png": [4800, 3600],
  "/images/client-management-portal/login.png": [4800, 3600],
  "/images/client-management-portal/report.png": [4800, 3600],
};

export type ProjectImage = { src: string; alt: string; width: number; height: number };

/** Every image in a case study, in the order it appears, with its size. */
export function imagesOf(study: CaseStudy): ProjectImage[] {
  const out: ProjectImage[] = [];
  for (const b of study.blocks) {
    const list = b.type === "image" ? [b] : b.type === "carousel" ? b.images : [];
    for (const img of list) {
      const [width, height] = imageSizes[img.src] ?? [4, 3];
      out.push({ src: img.src, alt: img.alt, width, height });
    }
  }
  return out;
}

/** Paragraphs of the first block with the given title, plus untitled blocks that follow it. */
export function sectionText(study: CaseStudy, title: string): string[] {
  const out: string[] = [];
  let inside = false;
  for (const b of study.blocks) {
    if (b.type !== "text") continue;
    if (b.title) inside = b.title === title;
    if (inside) out.push(...b.paragraphs);
  }
  return out;
}

export type Project = {
  slug: string;
  title: string;
  summary: string;
  year: number;
  tags: string[];
  images: ProjectImage[];
  meta: ProjectMeta;
  /** Short copy for the detail rail: the first Background paragraph. */
  intro: string | null;
  process: string[];
  results: { label: string; value: string }[];
};

export function getProject(slug: string): Project | undefined {
  const study = caseStudies.find((s) => s.slug === slug);
  if (!study) return undefined;
  const results = study.blocks.flatMap((b) => (b.type === "metrics" ? b.items : []));
  return {
    slug: study.slug,
    title: study.title,
    summary: study.summary,
    year: Number(study.year),
    tags: study.tags,
    images: imagesOf(study),
    meta: projectMeta[study.slug],
    intro: sectionText(study, "Background")[0] ?? null,
    process: sectionText(study, "Process"),
    results,
  };
}

export const projects: Project[] = caseStudies.map((s) => getProject(s.slug)!);

/** Every gap that still needs James. Used by tests and handy as a checklist. */
export function missingContent(): string[] {
  const gaps: string[] = [];
  for (const m of Object.values(projectMeta)) {
    for (const key of ["chapter", "role", "client", "tools", "credits"] as const) {
      if (m[key] === TODO) gaps.push(`${m.slug}: ${key}`);
    }
  }
  for (const c of Object.values(chapters)) gaps.push(`${c.id}: project images`);
  return gaps;
}

/* ───────────── Project URLs ───────────── */

export type OpenProject = { slug: string; image: number };

/** Reads `?project=slug&image=n` into a valid open project, or null. */
export function parseProjectQuery(get: (key: string) => string | null | undefined): OpenProject | null {
  const slug = get("project");
  const project = slug ? getProject(slug) : undefined;
  if (!project) return null;
  const n = Number(get("image") ?? 0);
  const image = Number.isInteger(n) && n >= 0 && n < project.images.length ? n : 0;
  return { slug: project.slug, image };
}

export function projectHref({ slug, image }: OpenProject): string {
  return image > 0 ? `/?project=${slug}&image=${image}` : `/?project=${slug}`;
}
