import type { Metadata } from "next";
import { Barcode, Receipt, Rule, Section } from "@/components/Receipt";
import { experience, profile } from "@/lib/site";

export const metadata: Metadata = { title: "About" };

export default function About() {
  return (
    <Receipt>
      <Rule variant="stars" />
      <p className="eyebrow center">About</p>
      <h1 className="display center">Hey, I&apos;m James</h1>
      <Rule />

      <div className="prose">
        <p>
          I&apos;m a UX/UI designer with over five years of experience across fintech,
          healthcare and ecommerce, working with both early-stage startups and established brands.
        </p>
        <p>
          I care about design that earns trust: the kind that gets out of the way and lets people do
          what they actually came to do. Currently designing at {profile.current.name}, previously at
          Pavers Shoes and COEO. Open to well-considered problems at companies that care about craft.
        </p>
        <p>
          Outside of work I&apos;m usually shooting photos, playing games, or playing with whatever AI
          tool just dropped.
        </p>
      </div>
      <Rule />

      <Section label="Experience">
        <ul className="ledger">
          {experience.map((e) => (
            <li key={`${e.company}-${e.role}`}>
              <details>
                <summary>
                  <span className="item-row">
                    <span className="item-label">{e.company}</span>
                    <span className="item-leader" aria-hidden />
                    <span className="item-value tabular">{e.period}</span>
                  </span>
                  <span className="item-sub">{e.role}</span>
                </summary>
                <p className="ledger-body">{e.description}</p>
              </details>
            </li>
          ))}
        </ul>
      </Section>
      <Rule variant="double" />
      <Barcode value="JMB-ABOUT-2026" />
    </Receipt>
  );
}
