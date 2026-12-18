import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import AgentationDev from "@/components/AgentationDev";
import ThemeToggle from "@/components/ThemeToggle";
import { profile } from "@/lib/site";
import { THEME_COLOR, themeScript } from "@/lib/theme";
import "./globals.css";

// Agentation re-renders on every scroll event, which makes scrolling sluggish.
// Turn it on only when needed: npm run dev:annotate
const showAgentation =
  process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_AGENTATION === "1";

export const metadata: Metadata = {
  title: { default: profile.name, template: `%s — ${profile.name}` },
  description: `${profile.role}. Currently at ${profile.current.name}.`,
};

// Dark is the default, so the browser paints dark before the stylesheet loads.
// The script in <head> switches these to light for visitors who chose it.
export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: THEME_COLOR.dark,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // The head script may set data-theme before React hydrates, so <html> can differ from the server render.
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <div className="top">
          <ThemeToggle />
        </div>
        {children}
        {showAgentation && <AgentationDev />}
      </body>
    </html>
  );
}
