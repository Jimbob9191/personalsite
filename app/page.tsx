import type { Metadata } from "next";
import CanvasHome from "@/components/canvas/CanvasHome";
import { getProject, parseProjectQuery } from "@/lib/timeline";

type Props = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

async function openProject(searchParams: Props["searchParams"]) {
  const sp = await searchParams;
  return parseProjectQuery((key) => {
    const v = sp[key];
    return typeof v === "string" ? v : null;
  });
}

/** `/?project=slug` opens that project's detail view, so links can be shared. */
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const open = await openProject(searchParams);
  const project = open ? getProject(open.slug) : undefined;
  return project ? { title: project.title, description: project.summary } : {};
}

export default async function Home({ searchParams }: Props) {
  const initial = await openProject(searchParams);
  return <CanvasHome initial={initial} currentYear={new Date().getFullYear()} />;
}
