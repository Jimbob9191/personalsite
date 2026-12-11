import { readFileSync } from "node:fs";
import path from "node:path";
import MarksEditor from "@/components/MarksEditor";

// Hand-drawn marks on the home page. Highlighter ink sits behind the text, other pens on top. On the site they are a static SVG
// read at build time: no drawing code ships. In drawing mode they are editable.
const drawing = process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_DRAW === "1";

export default function Marks() {
  if (drawing) return <MarksEditor />;

  const read = (name: string) => readFileSync(path.join(process.cwd(), "lib", name), "utf8");
  const under = read("marks-under.svg");
  const over = read("marks-over.svg");
  return (
    <>
      {under && <div className="marks marks-under" aria-hidden="true" dangerouslySetInnerHTML={{ __html: under }} />}
      {over && <div className="marks marks-over" aria-hidden="true" dangerouslySetInnerHTML={{ __html: over }} />}
    </>
  );
}
