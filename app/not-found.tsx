import Link from "next/link";

export default function NotFound() {
  return (
    <main>
      <Link href="/" className="back">← Back</Link>
      <h1>Page not found</h1>
      <p className="muted">This page does not exist.</p>
    </main>
  );
}
