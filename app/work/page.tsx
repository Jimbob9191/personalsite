import type { Metadata } from "next";
import Finder from "@/components/finder/Finder";
import { workItems } from "@/lib/site";

export const metadata: Metadata = { title: "Work" };

export default function Work() {
  const items = workItems().map(({ slug, title, year, type, cover }) => ({ slug, title, year, type, cover }));
  return (
    <main id="main" className="page page-wide">
      <Finder title="Work" items={items} />
    </main>
  );
}
