import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

// Saves the hand-drawn marks while drawing mode is on (npm run dev:draw).
// It never runs on the live site.
const enabled = process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_DRAW === "1";
const lib = path.join(process.cwd(), "lib");

export async function GET() {
  if (!enabled) return new Response("Not found", { status: 404 });
  const marks = JSON.parse(await readFile(path.join(lib, "marks.json"), "utf8"));
  const pins = JSON.parse(await readFile(path.join(lib, "marks-pinned.json"), "utf8"));
  // Strokes with no pins yet were saved by an older version: the editor re-saves them.
  return Response.json({ ...marks, needsPins: marks.strokes.length > 0 && pins.length === 0 });
}

export async function POST(req: Request) {
  if (!enabled) return new Response("Not found", { status: 404 });

  const { board, strokes, pins } = await req.json();
  if (!Array.isArray(strokes) || !Array.isArray(pins)) {
    return new Response("Bad request", { status: 400 });
  }

  await writeFile(path.join(lib, "marks.json"), JSON.stringify({ board, strokes }) + "\n");
  await writeFile(path.join(lib, "marks-pinned.json"), JSON.stringify(pins, null, 2) + "\n");
  return Response.json({ ok: true, strokes: strokes.length, pins: pins.length });
}
