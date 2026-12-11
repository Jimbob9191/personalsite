import { readFileSync } from "node:fs";
import path from "node:path";
import MarksEditor from "@/components/MarksEditor";

// Hand-drawn marks over the home page. On the site they are a static SVG
// read at build time: no drawing code ships. In drawing mode they are editable.
const drawing = process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_DRAW === "1";

export default function Marks() {
  if (drawing) return <MarksEditor />;

  const svg = readFileSync(path.join(process.cwd(), "lib/marks.svg"), "utf8");
  if (!svg) return null;
  return <div className="marks" aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />;
}
