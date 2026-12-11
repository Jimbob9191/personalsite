import Link from "next/link";
import Marks from "@/components/Marks";
import Pins from "@/components/Pins";
import PhotoStack from "@/components/PhotoStack";
import SocialIcons from "@/components/SocialIcons";
import RoleTyper from "@/components/RoleTyper";
import LeedsTime from "@/components/LeedsTime";
import { caseStudies } from "@/lib/case-studies";
import { experience, profile } from "@/lib/site";

export default function Home() {
  return (
    <main>
      <div className="title-row" data-anchor="name">
        <h1>{profile.name}</h1>
        <LeedsTime />
        <Pins anchor="name" />
      </div>
      <div data-anchor="role">
        <RoleTyper />
        <Pins anchor="role" />
      </div>
      <hr />

      <h2 data-anchor="experience">
        Experience
        <Pins anchor="experience" />
      </h2>
      <ul className="rows">
        {experience.map((e, i) => (
          <li key={`${e.company}-${e.role}`} data-anchor={`exp-${i}`}>
            <span>
              {e.company}, {e.role}
            </span>
            <span>{e.period}</span>
            <Pins anchor={`exp-${i}`} />
          </li>
        ))}
      </ul>

      <h2 data-anchor="projects">
        Projects
        <Pins anchor="projects" />
      </h2>
      <ul className="rows">
        <li data-anchor="design-parity">
          <a href="https://www.designparity.app/" target="_blank" rel="noopener noreferrer">
            Design Parity
          </a>
          <span>2026</span>
          <Pins anchor="design-parity" />
        </li>
        {caseStudies.map((s) => (
          <li key={s.slug} data-anchor={`project-${s.slug}`}>
            <Link href={`/work/${s.slug}`}>{s.title}</Link>
            <span>{s.year}</span>
            <Pins anchor={`project-${s.slug}`} />
          </li>
        ))}
      </ul>

      <ul className="rows section">
        <li data-anchor="photos">
          <Link href="/photos" className="photos-link">
            My photos
            <PhotoStack />
          </Link>
          <Pins anchor="photos" />
        </li>
      </ul>

      <div data-anchor="icons">
        <SocialIcons />
        <Pins anchor="icons" />
      </div>
      <Marks />
    </main>
  );
}
