import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Barcode, Item, Receipt, Rule } from "@/components/Receipt";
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
  const no = String(index + 1).padStart(2, "0");

  return (
    <Receipt wide>
      <div className="crumbs">
        <Link href="/work">← Work</Link>
        <span className="muted">Item {no}/{String(caseStudies.length).padStart(2, "0")}</span>
      </div>
      <Rule variant="stars" />
      <h1 className="display">{study.title}</h1>
      <p className="lead">{study.summary}</p>
      <Rule />
      <div className="items">
        <Item label="Year" value={study.year} />
        <Item label="Tags" value={study.tags.join(" / ")} />
      </div>
      <Rule />

      <CaseStudyBlocks blocks={study.blocks} />

      <Rule variant="double" />
      <Link href={`/work/${next.slug}`} className="next">
        <span className="muted upper small">Next item</span>
        <span className="next-title">{next.title} →</span>
      </Link>
      <Barcode value={`JMB-${no}-${study.year}`} />
    </Receipt>
  );
}
