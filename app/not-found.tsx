import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="page">
      <p className="label">Error 404</p>
      <h1 style={{ margin: "8px 0 12px", fontSize: 15, fontWeight: 500 }}>Page not found</h1>
      <p className="muted" style={{ margin: "0 0 24px" }}>
        This page doesn&apos;t exist, or it moved.
      </p>
      <Link href="/" className="link">
        ← Back home
      </Link>
    </main>
  );
}
