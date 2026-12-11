import { contacts } from "@/lib/site";

// Stroke icons, 24px grid, drawn in currentColor.
const ICONS: Record<string, React.ReactNode> = {
  Email: (
    <>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </>
  ),
  LinkedIn: (
    <>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </>
  ),
  Dribbble: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M19.13 5.09C15.22 9.14 10 10.44 2.25 10.94" />
      <path d="M21.75 12.84c-6.62-1.41-12.14 1-16.38 6.32" />
      <path d="M8.56 2.75c4.37 6 6 9.42 8 17.72" />
    </>
  ),
};

export default function SocialIcons() {
  return (
    <ul className="icons section" aria-label="Elsewhere">
      {contacts.map((c) => {
        const external = c.href.startsWith("http");
        return (
          <li key={c.label}>
            <a
              href={c.href}
              aria-label={c.label}
              title={c.display}
              {...(external && { target: "_blank", rel: "noopener noreferrer" })}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {ICONS[c.label]}
              </svg>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
