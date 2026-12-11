import Link from "next/link";
import RoleTyper from "@/components/RoleTyper";
import LeedsTime from "@/components/LeedsTime";
import { caseStudies } from "@/lib/case-studies";
import { contacts, experience, profile } from "@/lib/site";

export default function Home() {
  return (
    <main>
      <div className="title-row">
        <h1>{profile.name}</h1>
        <LeedsTime />
      </div>
      <RoleTyper />
      <hr />

      <h2>Experience</h2>
      <ul className="rows">
        {experience.map((e) => (
          <li key={`${e.company}-${e.role}`}>
            <span>
              {e.company}, {e.role}
            </span>
            <span>{e.period}</span>
          </li>
        ))}
      </ul>

      <h2>Projects</h2>
      <ul className="rows">
        {/* No page yet. Add it to lib/case-studies.ts to give it one. */}
        <li>
          <span>Design Parity</span>
          <span>2026</span>
        </li>
        {caseStudies.map((s) => (
          <li key={s.slug}>
            <Link href={`/work/${s.slug}`}>{s.title}</Link>
            <span>{s.year}</span>
          </li>
        ))}
      </ul>

      <h2>Photos</h2>
      <ul className="rows">
        <li>
          <Link href="/photos">Film and travel</Link>
          <span>→</span>
        </li>
      </ul>

      <h2>Elsewhere</h2>
      <ul className="rows">
        {contacts.map((c) => (
          <li key={c.label}>
            <a href={c.href} {...(c.href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}>
              {c.label}
            </a>
            <span>{c.display}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
