import Link from "next/link";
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
      <p className="muted">{profile.role}</p>
      <hr />
      <p>
        I design digital products that earn trust: interfaces that get out of the way and let people
        do what they came to do.
      </p>

      <h2>Work</h2>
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
