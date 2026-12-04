"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { TransformComponent, TransformWrapper, useControls } from "react-zoom-pan-pinch";
import useEmblaCarousel from "embla-carousel-react";
import * as Accordion from "@radix-ui/react-accordion";
import { useReducedMotion } from "motion/react";
import { Paragraph } from "@/components/CaseStudyBlocks";
import type { Project } from "@/lib/timeline";

export const HERO_NAME = "canvas-hero";

type Props = {
  project: Project;
  image: number;
  onImage: (index: number) => void;
  onClose: () => void;
  /** "fade" plays the CSS fallback; "none" when a view transition handles it. */
  enter: "fade" | "none";
  closing: boolean;
};

function ZoomControls({ reduce }: { reduce: boolean }) {
  const { zoomIn, zoomOut, resetTransform } = useControls();
  const t = reduce ? 0 : 220;
  return (
    <div className="detail-zoom-controls" role="group" aria-label="Image zoom">
      <button type="button" className="detail-icon-button" onClick={() => zoomOut(0.5, t, "easeOut")} aria-label="Zoom out">
        <span aria-hidden>−</span>
      </button>
      <button type="button" className="detail-icon-button" onClick={() => zoomIn(0.5, t, "easeOut")} aria-label="Zoom in">
        <span aria-hidden>+</span>
      </button>
      <button type="button" className="detail-icon-button" onClick={() => resetTransform(t, "easeOut")} aria-label="Fit image to view">
        <svg aria-hidden viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.25">
          <path d="M1.5 5.5v-4h4M10.5 1.5h4v4M14.5 10.5v4h-4M5.5 14.5h-4v-4" />
        </svg>
      </button>
    </div>
  );
}

function Thumbs({ project, image, onImage }: Pick<Props, "project" | "image" | "onImage">) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ dragFree: true, containScroll: "trimSnaps", align: "start" });

  // Keep the current thumbnail in view without moving the strip when it already is.
  useEffect(() => {
    if (!emblaApi) return;
    const slide = emblaApi.slideNodes()[image]?.getBoundingClientRect();
    const root = emblaApi.rootNode().getBoundingClientRect();
    if (slide && (slide.left < root.left || slide.right > root.right)) emblaApi.scrollTo(image);
  }, [emblaApi, image]);

  return (
    <section className="detail-thumbs" aria-labelledby="detail-thumbs-label">
      <p id="detail-thumbs-label" className="detail-label">
        More from this project
      </p>
      <div className="thumbs-viewport" ref={emblaRef}>
        <div className="thumbs-track">
          {project.images.map((img, i) => (
            <button
              key={img.src}
              type="button"
              className="thumb"
              aria-current={i === image ? "true" : undefined}
              aria-label={`Show image ${i + 1} of ${project.images.length}: ${img.alt}`}
              onClick={() => onImage(i)}
            >
              <Image src={img.src} alt="" width={img.width} height={img.height} sizes="96px" draggable={false} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function ProjectDetail({ project, image, onImage, onClose, enter, closing }: Props) {
  const reduce = !!useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const [atMinScale, setAtMinScale] = useState(true);
  const img = project.images[image] ?? project.images[0];
  const { meta } = project;

  // Move focus into the dialog; Tab then reaches the back button first.
  useEffect(() => {
    dialogRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const facts: [string, string][] = [["Year", String(project.year)]];
  if (meta.role) facts.push(["Role", meta.role]);
  if (meta.client) facts.push(["Client", meta.client]);
  if (meta.tools?.length) facts.push(["Tools", meta.tools.join(", ")]);

  return (
    <div
      className={`detail${enter === "fade" ? " detail-fade-in" : ""}${closing ? " is-closing" : ""}`}
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-title"
    >
      <div className="detail-media">
        <button type="button" className="detail-back" onClick={onClose}>
          <span aria-hidden>←</span> Back <span className="detail-kbd" aria-hidden>Esc</span>
        </button>
        <TransformWrapper
          key={img.src}
          minScale={1}
          maxScale={8}
          centerOnInit
          limitToBounds
          doubleClick={{ mode: "toggle", animationTime: reduce ? 0 : 220 }}
          wheel={{ step: 0.15 }}
          panning={{ disabled: atMinScale, velocityDisabled: reduce }}
          velocityAnimation={{ disabled: reduce }}
          onTransform={(_, state) => setAtMinScale(state.scale <= 1.01)}
        >
          <ZoomControls reduce={reduce} />
          <TransformComponent
            wrapperClass="detail-zoom"
            contentClass="detail-zoom-content"
            wrapperStyle={{ width: "100%", height: "100%", touchAction: atMinScale ? "pan-y" : "none" }}
            contentStyle={{ width: "100%", height: "100%" }}
          >
            <Image
              data-hero
              src={img.src}
              alt={`${project.title}: ${img.alt}`}
              width={img.width}
              height={img.height}
              sizes="(max-width: 900px) 100vw, 66vw"
              preload
              draggable={false}
              className="detail-image"
              style={{ viewTransitionName: closing ? undefined : HERO_NAME }}
            />
          </TransformComponent>
        </TransformWrapper>
        <p className="detail-counter tabular" aria-hidden>
          {String(image + 1).padStart(2, "0")} / {String(project.images.length).padStart(2, "0")}
        </p>
      </div>

      <aside className="detail-rail">
        <Thumbs project={project} image={image} onImage={onImage} />

        <div className="detail-body">
          <dl className="detail-facts">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <h2 id="detail-title" className="detail-title">
            {project.title}
          </h2>
          <div className="detail-copy">
            <p>{project.summary}</p>
            {project.intro && <p>{project.intro}</p>}
          </div>

          <Accordion.Root type="single" collapsible className="detail-accordion">
            <Accordion.Item value="process">
              <Accordion.Header asChild>
                <h3>
                  <Accordion.Trigger className="detail-accordion-trigger">
                    Process &amp; credits <span aria-hidden className="detail-accordion-arrow">→</span>
                  </Accordion.Trigger>
                </h3>
              </Accordion.Header>
              <Accordion.Content className="detail-accordion-content">
                <div className="detail-accordion-inner">
                  {project.process.length > 0 && (
                    <div className="detail-prose">
                      {project.process.map((p, i) => (
                        <Paragraph key={i} text={p} />
                      ))}
                    </div>
                  )}
                  {project.results.length > 0 && (
                    <dl className="detail-results">
                      {project.results.map((r) => (
                        <div key={r.label}>
                          <dt>{r.label}</dt>
                          <dd>{r.value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  {meta.credits?.length ? (
                    <p className="detail-credits">
                      <span className="detail-label">Credits</span> {meta.credits.join(", ")}
                    </p>
                  ) : null}
                  <Link href={`/work/${project.slug}`} className="detail-more">
                    Read the full case study →
                  </Link>
                </div>
              </Accordion.Content>
            </Accordion.Item>
          </Accordion.Root>
        </div>
      </aside>
    </div>
  );
}
