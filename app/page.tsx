import Link from "next/link";
import { Item, Receipt, Rule, Section, Barcode } from "@/components/Receipt";
import WorkIndex from "@/components/WorkIndex";
import Strip from "@/components/Strip";
import { contacts, photos, profile, workItems } from "@/lib/site";

export default function Home() {
  const work = workItems();

  return (
    <Receipt>
      <Rule variant="stars" />
      <p className="eyebrow center">Portfolio — Receipt No. 0001</p>
      <h1 className="display display-name center">{profile.name}</h1>
      <p className="center muted upper">{profile.role}</p>
      <Rule />

      <div className="items">
        <Item
          label="Now"
          value={
            <a href={profile.current.href} target="_blank" rel="noopener noreferrer">
              {profile.current.name} ↗
            </a>
          }
        />
        <Item label="Experience" value={profile.experience} />
        <Item label="Sectors" value="Fintech / Health / Ecom" />
      </div>
      <Rule />

      <p className="lead">
        I design digital products that earn trust: interfaces that get out of the way and let
        people do what they came to do.
      </p>
      <Rule />

      <Section label="Selected work">
        <WorkIndex rows={work} />
        <Rule />
        <Item label={<strong>Total items</strong>} value={<strong>{String(work.length).padStart(2, "0")}</strong>} />
      </Section>
      <Rule />

      <Section label="Film / Photos">
        <Strip images={photos.map((p) => ({ ...p, alt: "Photograph by James" }))} caption="Roll 01" tall />
      </Section>
      <Rule />

      <Section label="Contact">
        <div className="items">
          {contacts.map((c) => (
            <Item key={c.label} label={c.label} value={<a href={c.href}>{c.display}</a>} />
          ))}
        </div>
      </Section>
      <Rule variant="double" />

      <p className="center upper">Thank you for visiting</p>
      <p className="center muted small">
        <Link href="/about">More about me →</Link>
      </p>
      <Barcode value="JMB-2026-0001" />
    </Receipt>
  );
}
