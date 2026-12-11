"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { DrawHandle, Stroke } from "drawesome";

const Draw = dynamic(() => import("@/components/DrawWithStyles").then((m) => m.Draw), { ssr: false });

/**
 * Splits the drawing in two: highlighter ink goes behind the text, every other pen on top.
 * Eraser passes go in both, so erasing still cuts whatever ink it crossed.
 */
async function split(strokes: Stroke[], board: { w: number; h: number }) {
  // Loaded on demand, so the library never ships to visitors.
  const { toSvg } = await import("drawesome");
  const layer = (keep: (s: Stroke) => boolean) => {
    const picked = strokes.filter((s) => s.erase || keep(s));
    return picked.some((s) => !s.erase) ? toSvg(picked, board.w, board.h, null) : "";
  };
  return { under: layer((s) => s.pen === "highlighter"), over: layer((s) => s.pen !== "highlighter") };
}

/** Drawing mode: draw over the page, and each change saves to lib/marks.svg. */
export default function MarksEditor() {
  const [initial, setInitial] = useState<Stroke[] | null>(null);
  const ref = useRef<DrawHandle>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // What is on disk. Saves that would not change it are skipped, so opening the page never overwrites marks.
  const lastSaved = useRef<string | null>(null);
  const [status, setStatus] = useState("Drawing mode: changes save on their own");

  // Load saved strokes from the API, not an import, so saving does not hot-reload the page mid-drawing.
  useEffect(() => {
    fetch("/api/marks")
      .then((r) => r.json())
      .then((d: { strokes: Stroke[] }) => {
        lastSaved.current = JSON.stringify(d.strokes);
        setInitial(d.strokes);
      })
      .catch(() => setInitial([]));
    return () => clearTimeout(timer.current);
  }, []);

  const save = (strokes: Stroke[]) => {
    const json = JSON.stringify(strokes);
    if (json === lastSaved.current) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const draw = ref.current;
      if (!draw) return;
      setStatus("Saving…");
      const board = draw.getSize();
      const res = await fetch("/api/marks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ board, strokes, ...(await split(strokes, board)) }),
      });
      if (res.ok) lastSaved.current = json;
      setStatus(res.ok ? `Saved ${strokes.length} marks` : "Save failed: check the terminal");
    }, 600);
  };

  return (
    <div className="marks marks-editing">
      {initial && <Draw
        ref={ref}
        background="transparent"
        initialStrokes={initial}
        onChange={save}
        tools={["highlighter", "marker", "pencil", "fineliner", "pen"]}
        placement="bottom"
        theme="light"
      />}
      <p className="marks-status">{status}</p>
    </div>
  );
}
