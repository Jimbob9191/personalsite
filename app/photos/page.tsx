import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { imageSize } from "@/lib/image-sizes";
import { photos } from "@/lib/site";

export const metadata: Metadata = { title: "Photos" };

export default function Photos() {
  return (
    <main>
      <Link href="/" className="back">← Back</Link>
      <h1>Photos</h1>
      <p className="muted">{photos.length} photographs</p>
      <div className="photos">
        {photos.map((p, i) => (
          <Image
            key={p.src}
            src={p.src}
            alt={`Photograph ${i + 1}`}
            {...imageSize(p.src)}
            sizes="(max-width: 608px) 100vw, 560px"
            loading={i < 2 ? "eager" : "lazy"}
          />
        ))}
      </div>
    </main>
  );
}
