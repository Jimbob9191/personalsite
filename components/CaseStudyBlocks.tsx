import type { Block } from "@/lib/case-studies";
import Lightbox from "@/components/Lightbox";
import Strip from "@/components/Strip";
import { Item } from "@/components/Receipt";

/** Splits a paragraph into text runs and "- " bullet lists. */
export function Paragraph({ text }: { text: string }) {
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
        <ul key={out.length} className="bullets">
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
  let section = 0;

  return (
    <div className="blocks">
      {blocks.map((block, i) => {
        if (block.type === "text" || block.type === "metrics") {
          const heading = block.title ? (
            <h2 className="block-heading">
              <span className="muted">{String(++section).padStart(2, "0")}</span> {block.title}
            </h2>
          ) : null;

          if (block.type === "metrics") {
            return (
              <section key={i} className="block">
                {heading}
                <div className="items">
                  {block.items.map((m) => (
                    <Item key={m.label} label={m.label} value={m.value} />
                  ))}
                </div>
              </section>
            );
          }

          return (
            <section key={i} className="block prose">
              {heading}
              {block.paragraphs.map((p, j) => (
                <Paragraph key={j} text={p} />
              ))}
            </section>
          );
        }

        if (block.type === "carousel") {
          return (
            <div key={i} className="block">
              <Strip images={block.images} caption={block.caption} />
            </div>
          );
        }

        return (
          <figure key={i} className="block frame">
            <Lightbox src={block.src} alt={block.alt}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={block.src} alt={block.alt} loading="lazy" />
            </Lightbox>
            <figcaption>
              <span>FIG.{String(i + 1).padStart(2, "0")}</span>
              <span>{block.caption ?? block.alt}</span>
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}
