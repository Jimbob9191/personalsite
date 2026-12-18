"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { DrawHandle, Stroke } from "drawesome";
import { getTheme, subscribeTheme } from "@/lib/theme";

const Draw = dynamic(() => import("@/components/DrawWithStyles").then((m) => m.Draw), { ssr: false });

type Box = { left: number; right: number; top: number; bottom: number };

/** Each anchored element's box, relative to the drawing surface. */
function anchorBoxes(surface: HTMLElement) {
  const origin = surface.getBoundingClientRect();
  return [...document.querySelectorAll<HTMLElement>("[data-anchor]")].map((el) => {
    const r = el.getBoundingClientRect();
    const box: Box = { left: r.left - origin.left, right: r.right - origin.left, top: r.top - origin.top, bottom: r.bottom - origin.top };
    return { id: el.dataset.anchor!, box };
  });
}

function bounds(strokes: Stroke[]): Box {
  let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
  for (const s of strokes) {
    const pad = s.size / 2 + 2;
    for (const [x, y] of s.points) {
      left = Math.min(left, x - pad);
      right = Math.max(right, x + pad);
      top = Math.min(top, y - pad);
      bottom = Math.max(bottom, y + pad);
    }
  }
  return { left: Math.floor(left), right: Math.ceil(right), top: Math.floor(top), bottom: Math.ceil(bottom) };
}

/**
 * Pins each stroke to the element it was drawn on, so marks follow the text at any
 * screen width. A stroke belongs to the nearest anchored element (by height on the page),
 * and is measured from that element's nearer edge. Highlighter ink goes behind the text;
 * every other pen sits on top.
 */
async function pinStrokes(strokes: Stroke[], surface: HTMLElement) {
  // Loaded on demand, so the library never ships to visitors.
  const { toSvg } = await import("drawesome");
  const anchors = anchorBoxes(surface);
  const groups = new Map<string, { anchor: string; side: "left" | "right"; layer: "under" | "over"; box: Box; strokes: Stroke[] }>();

  for (const s of strokes) {
    const b = bounds([s]);
    const cx = (b.left + b.right) / 2;
    const cy = (b.top + b.bottom) / 2;
    const gap = (a: Box) => (cy < a.top ? a.top - cy : cy > a.bottom ? cy - a.bottom : 0);
    const near = anchors.reduce((best, a) => (gap(a.box) < gap(best.box) ? a : best));
    const side = cx > (near.box.left + near.box.right) / 2 ? "right" : "left";
    const layer = s.pen === "highlighter" ? "under" : "over";
    const key = `${near.id}|${side}|${layer}`;
    const g = groups.get(key) ?? { anchor: near.id, side, layer, box: near.box, strokes: [] };
    g.strokes.push(s);
    groups.set(key, g);
  }

  return [...groups.values()]
    .filter((g) => g.strokes.some((s) => !s.erase))
    .map((g) => {
      const b = bounds(g.strokes.filter((s) => !s.erase));
      const moved = g.strokes.map((s) => ({ ...s, points: s.points.map(([x, y, p]) => [x - b.left, y - b.top, p] as typeof s.points[number]) }));
      return {
        anchor: g.anchor,
        side: g.side,
        x: g.side === "left" ? b.left - g.box.left : g.box.right - b.right,
        y: b.top - g.box.top,
        layer: g.layer,
        svg: toSvg(moved, b.right - b.left, b.bottom - b.top, null),
      };
    });
}

/** Drawing mode: draw over the page, and each change saves to lib/marks.json and lib/marks-pinned.json. */
export default function MarksEditor() {
  const [initial, setInitial] = useState<Stroke[] | null>(null);
  const ref = useRef<DrawHandle>(null);
  const surface = useRef<HTMLDivElement>(null);
  // Width of the page column the saved strokes were drawn at.
  const drawnWidth = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // What is on disk. Saves that would not change it are skipped, so opening the page never overwrites marks.
  const lastSaved = useRef<string | null>(null);
  const [status, setStatus] = useState("Drawing mode: changes save on their own");
  const theme = useSyncExternalStore(subscribeTheme, getTheme, () => "dark" as const);

  // Load saved strokes from the API, not an import, so saving does not hot-reload the page mid-drawing.
  useEffect(() => {
    fetch("/api/marks")
      .then((r) => r.json())
      .then((d: { board: { w: number } | null; strokes: Stroke[]; needsPins?: boolean }) => {
        drawnWidth.current = d.strokes.length && d.board ? d.board.w : null;
        // Strokes saved before pinning existed get pinned on first open.
        lastSaved.current = d.needsPins ? null : JSON.stringify(d.strokes);
        setInitial(d.strokes);
        if (d.needsPins) save(d.strokes);
      })
      .catch(() => setInitial([]));
    return () => clearTimeout(timer.current);
    // Runs once on open. save only reads refs, so it never goes stale.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function save(strokes: Stroke[]) {
    const json = JSON.stringify(strokes);
    if (json === lastSaved.current) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const draw = ref.current;
      // The toolbar loads on demand; try again once it is ready.
      if (!draw || !surface.current) return save(strokes);
      // Strokes are pinned against the layout on screen. At another column width that
      // layout differs, so saving would put the marks in the wrong place.
      const width = draw.getSize().w;
      if (drawnWidth.current && Math.abs(width - drawnWidth.current) > 1) {
        setStatus(`Not saved: make the window wider so the column is ${drawnWidth.current}px (now ${Math.round(width)}px)`);
        return;
      }
      drawnWidth.current = width;
      setStatus("Saving…");
      const res = await fetch("/api/marks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ board: draw.getSize(), strokes, pins: await pinStrokes(strokes, surface.current) }),
      });
      if (res.ok) lastSaved.current = json;
      setStatus(res.ok ? `Saved ${strokes.length} marks` : "Save failed: check the terminal");
    }, 600);
  }

  return (
    <div ref={surface} className="marks marks-editing">
      {initial && <Draw
        ref={ref}
        background="transparent"
        initialStrokes={initial}
        onChange={save}
        tools={["highlighter", "marker", "pencil", "fineliner", "pen"]}
        placement="bottom"
        theme={theme}
      />}
      <p className="marks-status">{status}</p>
    </div>
  );
}
