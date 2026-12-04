"use client";

import "./canvas.css";
import Image from "next/image";
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { select } from "d3-selection";
import { zoom as d3Zoom, zoomIdentity, type ZoomBehavior } from "d3-zoom";
import { useReducedMotion } from "motion/react";
import {
  DETAIL_ZOOM,
  buildLayout,
  centreOn,
  fitAll,
  locate,
  segmentCentre,
  viewportCentre,
  visibleTileIds,
  type Tile,
  type Transform,
} from "@/lib/canvas-layout";
import { getProject, parseProjectQuery, projectHref, timeline, type OpenProject } from "@/lib/timeline";
import { EraPill, TopPill } from "./Pills";
import ProjectDetail, { HERO_NAME } from "./ProjectDetail";

const MAX_ZOOM = 2.5;
const WORLD_PAD = 160; // world px you can pan above and below the tiles
const FAR_ZOOM = 0.42; // below this, tile labels are hidden

type Place = { year: number; label: string };

/* ───────────── Tile ───────────── */

type TileProps = {
  tile: Tile;
  showImage: boolean;
  onOpen: (tile: Tile, el: HTMLElement) => void;
  onFocusTile: (tile: Tile) => void;
};

const TileView = memo(function TileView({ tile, showImage, onOpen, onFocusTile }: TileProps) {
  const style = { left: tile.x, top: tile.y, width: tile.w, height: tile.h };

  if (tile.kind === "placeholder") {
    return (
      <div className={`tile tile-placeholder${tile.label ? " has-label" : ""}`} style={style} aria-hidden={!tile.label}>
        {tile.label && (
          <div className="tile-chapter">
            <span className="tile-chapter-name">{tile.label.chapter}</span>
            <span className="tile-chapter-role">{tile.label.role}</span>
            <span className="tile-chapter-period">{tile.label.period}</span>
          </div>
        )}
      </div>
    );
  }

  const href = projectHref({ slug: tile.slug, image: tile.imageIndex });
  return (
    <a
      href={href}
      className={`tile tile-${tile.kind}`}
      style={style}
      data-tile-id={tile.id}
      aria-label={tile.alt}
      draggable={false}
      onFocus={() => onFocusTile(tile)}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        onOpen(tile, e.currentTarget);
      }}
    >
      {showImage && (
        <Image
          src={tile.src}
          alt=""
          fill
          sizes={tile.kind === "detail" ? "440px" : "320px"}
          draggable={false}
          className="tile-img"
          style={
            tile.kind === "detail" && tile.focus
              ? {
                  transform: `scale(${DETAIL_ZOOM})`,
                  transformOrigin: `${tile.focus.x * 100}% ${tile.focus.y * 100}%`,
                }
              : undefined
          }
        />
      )}
      {tile.kind === "detail" && <span className="tile-tag">Detail</span>}
    </a>
  );
});

/* ───────────── View transition helper ───────────── */

type VTDocument = Document & {
  startViewTransition?: (cb: () => void | Promise<void>) => { finished: Promise<void>; ready: Promise<void> };
};

function waitForImage(root: ParentNode | null, ms: number): Promise<void> {
  const img = root?.querySelector<HTMLImageElement>("img[data-hero]");
  if (!img || img.complete) return Promise.resolve();
  return Promise.race([img.decode().catch(() => {}), new Promise<void>((r) => setTimeout(r, ms))]);
}

function onScreen(el: Element | null): boolean {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return r.right > 0 && r.bottom > 0 && r.left < window.innerWidth && r.top < window.innerHeight;
}

/* ───────────── Canvas ───────────── */

export default function CanvasHome({ initial, currentYear }: { initial: OpenProject | null; currentYear: number }) {
  const layout = useMemo(() => buildLayout(currentYear), [currentYear]);
  const reduce = !!useReducedMotion();

  const [open, setOpen] = useState<OpenProject | null>(initial);
  const [enter, setEnter] = useState<"fade" | "none">("none");
  const [closing, setClosing] = useState(false);
  const [visible, setVisible] = useState<Set<string>>(() => new Set());
  const [place, setPlace] = useState<Place>(() => {
    const seg = initial
      ? layout.segments.find((s) => s.entry.kind === "project" && s.entry.slug === initial.slug)
      : undefined;
    const s = seg ?? layout.segments[0];
    return { year: s.yearFrom, label: s.label };
  });

  const viewportRef = useRef<HTMLElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<ZoomBehavior<HTMLElement, unknown> | null>(null);
  const tRef = useRef<Transform>({ x: 0, y: 0, k: 1 });
  const sizeRef = useRef({ vw: 1, vh: 1 });
  const animRef = useRef(0);
  const openRef = useRef(open);
  const reduceRef = useRef(reduce);
  const originRef = useRef<string | null>(null); // tile id to return to on close
  const pushedRef = useRef(false); // did we add the history entry for the open project?
  const quietFocusRef = useRef(false); // focus restored on close must not move the canvas
  const [ready, setReady] = useState(false);

  useEffect(() => {
    openRef.current = open;
    reduceRef.current = reduce;
  }, [open, reduce]);

  /* Move the camera to a transform, eased unless reduced motion is on. */
  const moveTo = useCallback((to: Transform, ms = 320) => {
    const el = viewportRef.current;
    const z = zoomRef.current;
    if (!el || !z) return;
    cancelAnimationFrame(animRef.current);
    const sel = select<HTMLElement, unknown>(el);
    const set = (t: Transform) => z.transform(sel, zoomIdentity.translate(t.x, t.y).scale(t.k));
    if (reduceRef.current || ms === 0) return set(to);

    const { vw, vh } = sizeRef.current;
    const from = tRef.current;
    const c0 = viewportCentre(from, vw, vh);
    const c1 = viewportCentre(to, vw, vh);
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / ms);
      const e = 1 - Math.pow(1 - p, 3); // ease-out cubic, no overshoot
      const k = from.k * Math.pow(to.k / from.k, e);
      set(centreOn(c0.x + (c1.x - c0.x) * e, c0.y + (c1.y - c0.y) * e, k, vw, vh));
      if (p < 1) animRef.current = requestAnimationFrame(step);
    };
    animRef.current = requestAnimationFrame(step);
  }, []);

  const zoomBy = useCallback(
    (factor: number) => {
      const { vw, vh } = sizeRef.current;
      const t = tRef.current;
      const c = viewportCentre(t, vw, vh);
      const [min, max] = zoomRef.current?.scaleExtent() ?? [0.1, MAX_ZOOM];
      moveTo(centreOn(c.x, c.y, Math.min(max, Math.max(min, t.k * factor)), vw, vh), 260);
    },
    [moveTo],
  );

  const fitEverything = useCallback(() => {
    const { vw, vh } = sizeRef.current;
    moveTo(fitAll(layout, vw, vh), 360);
  }, [layout, moveTo]);

  /* d3-zoom: drag, touch pan, pinch and ctrl/cmd-wheel zoom. Plain wheel pans. */
  useLayoutEffect(() => {
    const el = viewportRef.current!;
    const world = worldRef.current!;
    const sel = select<HTMLElement, unknown>(el);
    let raf = 0;

    const measure = () => {
      sizeRef.current = { vw: el.clientWidth || 1, vh: el.clientHeight || 1 };
    };
    measure();

    const sync = () => {
      raf = 0;
      const { vw, vh } = sizeRef.current;
      const t = tRef.current;
      const ids = visibleTileIds(layout.tiles, t, vw, vh, Math.max(vw, vh) * 0.5);
      setVisible((prev) => (prev.size === ids.size && [...ids].every((id) => prev.has(id)) ? prev : ids));
      const { segment, year } = locate(layout.segments, viewportCentre(t, vw, vh).x);
      setPlace((prev) => (prev.year === year && prev.label === segment.label ? prev : { year, label: segment.label }));
    };

    const apply = (t: Transform) => {
      tRef.current = t;
      world.style.transform = `translate3d(${t.x}px, ${t.y}px, 0) scale(${t.k})`;
      el.dataset.zoom = t.k < FAR_ZOOM ? "far" : "near";
      if (!raf) raf = requestAnimationFrame(sync);
    };

    const minZoom = () => {
      const { vw, vh } = sizeRef.current;
      return Math.min(0.9, fitAll(layout, vw, vh).k * 0.85);
    };

    const z = d3Zoom<HTMLElement, unknown>()
      .scaleExtent([minZoom(), MAX_ZOOM])
      .extent(() => [
        [0, 0],
        [sizeRef.current.vw, sizeRef.current.vh],
      ])
      // Horizontally the viewport centre may travel the whole timeline, so the first and last
      // chapters can sit under the pill. Vertically the world stays on screen (or centred).
      .constrain((t, extent) => {
        const vw = extent[1][0] - extent[0][0];
        const vh = extent[1][1] - extent[0][1];
        const cx = Math.min(layout.width, Math.max(0, (vw / 2 - t.x) / t.k));
        const half = vh / 2 / t.k;
        const top = -WORLD_PAD + half;
        const bottom = layout.height + WORLD_PAD - half;
        const cy = top > bottom ? layout.height / 2 : Math.min(bottom, Math.max(top, (vh / 2 - t.y) / t.k));
        const x = vw / 2 - cx * t.k;
        const y = vh / 2 - cy * t.k;
        return x === t.x && y === t.y ? t : zoomIdentity.translate(x, y).scale(t.k);
      })
      .clickDistance(6)
      .tapDistance(10)
      // Wheel only zooms with ctrl/cmd held (trackpad pinch sends ctrl+wheel). Ignore right/middle drags.
      .filter((e: Event) => (e.type === "wheel" ? (e as WheelEvent).ctrlKey || (e as WheelEvent).metaKey : !(e as MouseEvent).button))
      .on("start", () => cancelAnimationFrame(animRef.current))
      .on("zoom", (e) => apply({ x: e.transform.x, y: e.transform.y, k: e.transform.k }));
    zoomRef.current = z;
    sel.call(z).on("dblclick.zoom", null);

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) return; // handled by d3-zoom
      e.preventDefault();
      cancelAnimationFrame(animRef.current);
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? sizeRef.current.vh : 1;
      let dx = e.deltaX * unit;
      let dy = e.deltaY * unit;
      if (e.shiftKey && dx === 0) [dx, dy] = [dy, 0];
      z.translateBy(sel, -dx / tRef.current.k, -dy / tRef.current.k);
    };
    el.addEventListener("wheel", onWheel, { passive: false });

    // Starting view: the open project's chapter, or the most recent project.
    const { vw, vh } = sizeRef.current;
    const k0 = vw < 640 ? 0.62 : 0.9;
    const lastProject = [...timeline].reverse().find((e) => e.kind === "project");
    const slug = openRef.current?.slug ?? (lastProject?.kind === "project" ? lastProject.slug : "");
    const c = segmentCentre(layout, slug) ?? { x: layout.width / 2, y: layout.height / 2 };
    const t0 = centreOn(c.x, c.y, k0, vw, vh);
    z.transform(sel, zoomIdentity.translate(t0.x, t0.y).scale(t0.k));
    requestAnimationFrame(() => setReady(true));

    const ro = new ResizeObserver(() => {
      measure();
      z.scaleExtent([minZoom(), MAX_ZOOM]);
      z.translateBy(sel, 0, 0); // re-apply constraints
    });
    ro.observe(el);

    return () => {
      ro.disconnect();
      el.removeEventListener("wheel", onWheel);
      sel.on(".zoom", null);
      cancelAnimationFrame(raf);
      cancelAnimationFrame(animRef.current);
    };
  }, [layout]);

  /* Keyboard: + / - zoom, 0 fits everything, arrows pan. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (openRef.current || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable], .pill-top")) return;
      const z = zoomRef.current;
      const el = viewportRef.current;
      if (!z || !el) return;
      const step = 160 / tRef.current.k;
      const pan = (dx: number, dy: number) => {
        e.preventDefault();
        z.translateBy(select<HTMLElement, unknown>(el), dx, dy);
      };
      switch (e.key) {
        case "+":
        case "=":
          e.preventDefault();
          return zoomBy(1.5);
        case "-":
        case "_":
          e.preventDefault();
          return zoomBy(1 / 1.5);
        case "0":
          e.preventDefault();
          return fitEverything();
        case "ArrowLeft":
          return pan(step, 0);
        case "ArrowRight":
          return pan(-step, 0);
        case "ArrowUp":
          return pan(0, step);
        case "ArrowDown":
          return pan(0, -step);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomBy, fitEverything]);

  /* Keyboard focus on an off-screen tile brings it into view. */
  const onFocusTile = useCallback(
    (tile: Tile) => {
      if (quietFocusRef.current) return;
      const { vw, vh } = sizeRef.current;
      const t = tRef.current;
      const inset = 72;
      const left = tile.x * t.k + t.x;
      const top = tile.y * t.k + t.y;
      const inView =
        left >= inset && top >= inset && left + tile.w * t.k <= vw - inset && top + tile.h * t.k <= vh - inset;
      if (!inView) moveTo(centreOn(tile.x + tile.w / 2, tile.y + tile.h / 2, Math.max(t.k, 0.6), vw, vh));
    },
    [moveTo],
  );

  /* ───────────── Open / close with a view transition, or a plain fade ───────────── */

  const transition = useCallback(
    (update: () => void, from: HTMLElement | null, to: () => HTMLElement | null, afterUpdate?: () => void) => {
      const doc = document as VTDocument;
      if (!doc.startViewTransition) return false;
      const morph = !reduceRef.current;
      if (morph && from) from.style.viewTransitionName = HERO_NAME;
      let target: HTMLElement | null = null;
      const vt = doc.startViewTransition(async () => {
        if (from) from.style.viewTransitionName = "";
        flushSync(update);
        afterUpdate?.();
        if (morph) {
          target = to();
          if (target && onScreen(target)) target.style.viewTransitionName = HERO_NAME;
          await waitForImage(detailRef.current, 350);
        }
      });
      // A skipped transition still applies the update; just keep its rejection quiet.
      vt.ready.catch(() => {});
      vt.finished
        .catch(() => {})
        .finally(() => {
          if (target) target.style.viewTransitionName = "";
        });
      return true;
    },
    [],
  );

  const showProject = useCallback(
    (next: OpenProject, fromEl: HTMLElement | null) => {
      const update = () => {
        setEnter("none");
        setClosing(false);
        setOpen(next);
      };
      if (!transition(update, fromEl, () => null)) {
        setEnter(reduceRef.current ? "none" : "fade");
        setClosing(false);
        setOpen(next);
      }
    },
    [transition],
  );

  const hideProject = useCallback(() => {
    const current = openRef.current;
    if (!current) return;
    // Return to the tile for the image being viewed if it is on screen, else to the tile that was clicked.
    const byId = (id: string | null) => (id ? document.querySelector<HTMLElement>(`[data-tile-id="${id}"]`) : null);
    const tileEl = () => {
      const viewing = byId(`${current.slug}-image-${current.image}`);
      return onScreen(viewing) ? viewing : (byId(originRef.current) ?? viewing);
    };
    // Focus goes back to the tile once the canvas is no longer inert, without panning.
    const refocus = () => {
      quietFocusRef.current = true;
      tileEl()?.focus({ preventScroll: true });
      quietFocusRef.current = false;
    };
    const done = () => {
      flushSync(() => {
        setOpen(null);
        setClosing(false);
      });
      refocus();
    };
    if (transition(() => setOpen(null), null, tileEl, refocus)) return;
    if (reduceRef.current) return done();
    setClosing(true);
    window.setTimeout(done, 200);
  }, [transition]);

  const openTile = useCallback(
    (tile: Tile, el: HTMLElement) => {
      if (tile.kind === "placeholder") return;
      const next = { slug: tile.slug, image: tile.imageIndex };
      originRef.current = tile.id;
      showProject(next, el);
      window.history.pushState({ canvasProject: true }, "", projectHref(next));
      pushedRef.current = true;
    },
    [showProject],
  );

  const close = useCallback(() => {
    if (pushedRef.current) {
      // Let the browser go back; the popstate handler animates the close.
      window.history.back();
      return;
    }
    window.history.replaceState(null, "", "/");
    hideProject();
  }, [hideProject]);

  const changeImage = useCallback((image: number) => {
    const current = openRef.current;
    if (!current || current.image === image) return;
    const next = { slug: current.slug, image };
    setOpen(next);
    window.history.replaceState(window.history.state, "", projectHref(next));
  }, []);

  /* Browser back / forward. */
  useEffect(() => {
    const onPop = () => {
      const params = new URLSearchParams(window.location.search);
      const next = parseProjectQuery((k) => params.get(k));
      const current = openRef.current;
      if (!next) {
        pushedRef.current = false;
        if (current) hideProject();
        return;
      }
      if (current?.slug === next.slug) {
        setOpen(next);
        return;
      }
      originRef.current = `${next.slug}-image-${next.image}`;
      pushedRef.current = !!window.history.state?.canvasProject;
      showProject(next, document.querySelector<HTMLElement>(`[data-tile-id="${originRef.current}"]`));
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [hideProject, showProject]);

  const project = open ? getProject(open.slug) : undefined;

  return (
    <div className="canvas-home">
      <main
        id="main"
        ref={viewportRef}
        className="canvas"
        data-ready={ready ? "" : undefined}
        inert={!!open}
        aria-describedby="canvas-help"
      >
        <h1 className="sr-only">James Molyneux-Birch: work, along a career timeline</h1>
        <p id="canvas-help" className="sr-only">
          A canvas of project images, oldest on the left. Drag or scroll to pan. Pinch, or hold Control and scroll, to
          zoom. Keyboard: Tab moves between projects, Enter opens one, plus and minus zoom, 0 shows everything, arrow
          keys pan.
        </p>
        <div ref={worldRef} className="canvas-world" style={{ width: layout.width, height: layout.height }}>
          {layout.tiles.map((tile) => (
            <TileView
              key={tile.id}
              tile={tile}
              showImage={visible.has(tile.id)}
              onOpen={openTile}
              onFocusTile={onFocusTile}
            />
          ))}
        </div>
      </main>

      <div inert={!!open}>
        <TopPill />
        <EraPill year={place.year} label={place.label} />
      </div>

      {open && project && (
        <div ref={detailRef}>
          <ProjectDetail
            project={project}
            image={open.image}
            onImage={changeImage}
            onClose={close}
            enter={enter}
            closing={closing}
          />
        </div>
      )}
    </div>
  );
}
