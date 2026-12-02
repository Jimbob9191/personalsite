import Link from "next/link";
import { Receipt, Rule } from "@/components/Receipt";

export default function NotFound() {
  return (
    <Receipt>
      <Rule variant="stars" />
      <h1 className="display center">404</h1>
      <p className="center upper">Item not found</p>
      <Rule />
      <p className="center"><Link href="/">← Back to index</Link></p>
    </Receipt>
  );
}
