import Image from "next/image";
import type { Block } from "@/lib/case-studies";
import { imageSize } from "@/lib/image-sizes";

/** Splits a paragraph into text runs and "- " bullet lists. */
function Paragraph({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  let bullets: string[] = [];
  let lines: string[] = [];

  const flushText = () => {
    const t = lines.join("\n").trim();
    if (t) out.push(<p key={out.length}>{t}</p>);
    lines = [];
  };
  const flushBullets = () => {
    if (bullets.length)
      out.push(
        <ul key={out.length}>
          {bullets.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ul>,
      );
    bullets = [];
  };

  for (const line of text.split("\n")) {
    if (line.startsWith("- ")) {
      flushText();
      bullets.push(line.slice(2));
    } else {
      flushBullets();
      lines.push(line);
    }
  }
  flushText();
  flushBullets();
  return <>{out}</>;
}

export default function CaseStudyBlocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((block, i) => {
        if (block.type === "text") {
          return (
            <section key={i} id={block.id}>
              {block.title && <h2>{block.title}</h2>}
              {block.paragraphs.map((t, j) => (
                <Paragraph key={j} text={t} />
              ))}
              {block.links?.map((l) => (
                <p key={l.href}>
                  <a href={l.href}>{l.label}</a>
                </p>
              ))}
            </section>
          );
        }

        if (block.type === "metrics") {
          return (
            <section key={i}>
              {block.title && <h2>{block.title}</h2>}
              <dl className="metrics">
                {block.items.map((m) => (
                  <div key={m.label}>
                    <dd>{m.value}</dd>
                    <dt>{m.label}</dt>
                  </div>
                ))}
              </dl>
            </section>
          );
        }

        const images = block.type === "carousel" ? block.images : [{ src: block.src, alt: block.alt }];
        return (
          <figure key={i}>
            {images.map((img) => (
              <Image key={img.src} src={img.src} alt={img.alt} {...imageSize(img.src)} sizes="(max-width: 608px) 100vw, 560px" />
            ))}
            {block.caption && <figcaption>{block.caption}</figcaption>}
          </figure>
        );
      })}
    </>
  );
}
