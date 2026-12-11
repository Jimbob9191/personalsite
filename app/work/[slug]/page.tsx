import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CaseStudyBlocks from "@/components/CaseStudyBlocks";
import { caseStudies } from "@/lib/case-studies";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return caseStudies.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const study = caseStudies.find((s) => s.slug === slug);
  return study ? { title: study.title, description: study.summary } : {};
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const index = caseStudies.findIndex((s) => s.slug === slug);
  if (index === -1) notFound();

  const study = caseStudies[index];
  const next = caseStudies[(index + 1) % caseStudies.length];

  return (
    <main>
      <Link href="/" className="back">← Back</Link>
      <h1>{study.title}</h1>
      <p className="muted">
        {study.year} · {study.tags.join(", ")}
      </p>
      <hr />
      <article className="prose">
        <p>{study.summary}</p>
        <CaseStudyBlocks blocks={study.blocks} />
      </article>
      <hr />
      <ul className="rows">
        <li>
          <Link href={`/work/${next.slug}`}>Next: {next.title}</Link>
          <span>{next.year}</span>
        </li>
      </ul>
    </main>
  );
}
