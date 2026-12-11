import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

// Saves the hand-drawn marks while drawing mode is on (npm run dev:draw).
// It never runs on the live site.
const enabled = process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_DRAW === "1";

export async function GET() {
  if (!enabled) return new Response("Not found", { status: 404 });
  const file = await readFile(path.join(process.cwd(), "lib", "marks.json"), "utf8");
  return new Response(file, { headers: { "Content-Type": "application/json" } });
}

export async function POST(req: Request) {
  if (!enabled) return new Response("Not found", { status: 404 });

  const { board, strokes, svg } = await req.json();
  if (!Array.isArray(strokes) || typeof svg !== "string" || !svg.startsWith("<svg")) {
    return new Response("Bad request", { status: 400 });
  }

  const lib = path.join(process.cwd(), "lib");
  await writeFile(path.join(lib, "marks.json"), JSON.stringify({ board, strokes }) + "\n");
  await writeFile(path.join(lib, "marks.svg"), strokes.length ? svg : "");
  return Response.json({ ok: true, strokes: strokes.length });
}
