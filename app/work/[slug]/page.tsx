import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CaseStudyBlocks from "@/components/CaseStudyBlocks";
import ProjectCard from "@/components/ProjectCard";
import { caseStudies } from "@/lib/case-studies";
import { coverOf } from "@/lib/site";
import styles from "./page.module.css";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return caseStudies.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const study = caseStudies.find((s) => s.slug === slug);
  return study ? { title: study.title, description: study.summary } : {};
}

const pad = (n: number) => String(n).padStart(2, "0");

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const index = caseStudies.findIndex((s) => s.slug === slug);
  if (index === -1) notFound();

  const study = caseStudies[index];
  const next = caseStudies[(index + 1) % caseStudies.length];

  return (
    <main id="main" className="page page-wide">
      <header className={styles.column}>
        <div className={styles.crumbs}>
          <Link href="/work" className={`label ${styles.back}`}>← Work</Link>
          <span className="label">
            {pad(index + 1)}/{pad(caseStudies.length)}
          </span>
        </div>
        <h1 className={styles.title}>{study.title}</h1>
        <p className={styles.summary}>{study.summary}</p>
        <dl className={styles.meta}>
          <div>
            <dt className="label">Year</dt>
            <dd>{study.year}</dd>
          </div>
          <div>
            <dt className="label">Tags</dt>
            <dd>{study.tags.join(", ")}</dd>
          </div>
        </dl>
      </header>

      <div className={styles.body}>
        <CaseStudyBlocks blocks={study.blocks} />
      </div>

      <section className={styles.next} aria-labelledby="next-h">
        <h2 id="next-h" className={`label ${styles.nextHead}`}>Next project</h2>
        <ProjectCard
          href={`/work/${next.slug}`}
          title={next.title}
          meta={`${next.year} · ${next.tags[1] ?? next.tags[0]}`}
          cover={coverOf(next)}
          aspect="16 / 10"
        />
      </section>
    </main>
  );
}
