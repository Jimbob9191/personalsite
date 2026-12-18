import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import AgentationDev from "@/components/AgentationDev";
import { profile } from "@/lib/site";
import "./globals.css";

// Agentation re-renders on every scroll event, which makes scrolling sluggish.
// Turn it on only when needed: npm run dev:annotate
const showAgentation =
  process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_AGENTATION === "1";

export const metadata: Metadata = {
  title: { default: profile.name, template: `%s — ${profile.name}` },
  description: `${profile.role}. Currently at ${profile.current.name}.`,
};

// Tells the browser the page is dark before the stylesheet loads, so there is no white flash.
export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#111111",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>
        {children}
        {showAgentation && <AgentationDev />}
      </body>
    </html>
  );
}
