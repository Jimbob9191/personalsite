import type { Metadata } from "next";
import { Barcode, Item, Receipt, Rule } from "@/components/Receipt";
import { contacts } from "@/lib/site";

export const metadata: Metadata = { title: "Contact" };

export default function Contact() {
  return (
    <Receipt>
      <Rule variant="stars" />
      <p className="eyebrow center">Contact</p>
      <h1 className="display center">Say hello</h1>
      <p className="center muted">
        Open to new projects, contract work and interesting conversations. Email is the best way to
        reach me.
      </p>
      <Rule />
      <div className="items">
        {contacts.map((c) => (
          <Item
            key={c.label}
            label={c.label}
            value={
              <a
                href={c.href}
                target={c.href.startsWith("mailto") ? undefined : "_blank"}
                rel={c.href.startsWith("mailto") ? undefined : "noopener noreferrer"}
              >
                {c.display}
              </a>
            }
          />
        ))}
      </div>
      <Rule variant="double" />
      <p className="center upper">Preferred: Email</p>
      <Barcode value="JMB-CONTACT" />
    </Receipt>
  );
}
