import MarksEditor from "@/components/MarksEditor";

// Drawing mode for the hand-drawn marks (npm run dev:draw). On the site, the
// marks render through <Pins> inside the elements they were drawn on.
const drawing = process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_DRAW === "1";

export default function Marks() {
  return drawing ? <MarksEditor /> : null;
}
