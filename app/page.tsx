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

      <h2>Roles</h2>
      <ul className="rows">
        {experience.map((e, i) => {
          // A role at the same company as the one above nests under it.
          const sub = experience[i - 1]?.company === e.company;
          return (
            <li key={`${e.company}-${e.role}`} className={sub ? "sub" : undefined}>
              <span>{sub ? e.role : `${e.company}, ${e.role}`}</span>
              <span>{e.period}</span>
            </li>
          );
        })}
      </ul>

      <h2>Case studies</h2>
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
