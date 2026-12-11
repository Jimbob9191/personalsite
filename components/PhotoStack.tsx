import Image from "next/image";
import { photos } from "@/lib/site";

// Three real photos as a tiny fanned stack. It fans wider when the Photos link is hovered.
const STACK = photos.slice(0, 3);

export default function PhotoStack() {
  return (
    <span className="stack" aria-hidden="true">
      {STACK.map((p) => (
        <Image key={p.src} src={p.src} alt="" width={26} height={34} sizes="52px" />
      ))}
    </span>
  );
}
