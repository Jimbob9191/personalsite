/* Receipt primitives: the paper, rules, dotted line items and the barcode. */

export function Receipt({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <main id="main" className={`receipt${wide ? " receipt-wide" : ""}`}>
      <div className="receipt-paper">{children}</div>
    </main>
  );
}

export function Rule({ variant = "dash" }: { variant?: "dash" | "stars" | "double" }) {
  return <div className={`rule rule-${variant}`} aria-hidden />;
}

export function Item({
  label,
  value,
  sub,
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  sub?: React.ReactNode;
}) {
  return (
    <div className="item">
      <div className="item-row">
        <span className="item-label">{label}</span>
        <span className="item-leader" aria-hidden />
        <span className="item-value">{value}</span>
      </div>
      {sub && <div className="item-sub">{sub}</div>}
    </div>
  );
}

export function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="section">
      <h2 className="section-label">{label}</h2>
      {children}
    </section>
  );
}

/** A decorative barcode. The bar widths come from the text, so each page gets its own. */
export function Barcode({ value }: { value: string }) {
  const bars: { x: number; w: number }[] = [];
  let x = 0;
  let seed = 0;
  for (const ch of value) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  for (let i = 0; i < 64; i++) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    const w = 1 + ((seed >>> 16) % 3);
    const gap = 1 + ((seed >>> 8) % 2);
    bars.push({ x, w });
    x += w + gap;
  }
  return (
    <figure className="barcode" aria-hidden>
      <svg viewBox={`0 0 ${x} 40`} preserveAspectRatio="none">
        {bars.map((b, i) => (
          <rect key={i} x={b.x} y={0} width={b.w} height={40} />
        ))}
      </svg>
      <figcaption>{value}</figcaption>
    </figure>
  );
}
