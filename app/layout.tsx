import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Instrument_Serif } from "next/font/google";
import AgentationDev from "@/components/AgentationDev";
import { profile } from "@/lib/site";
import "./globals.css";

// Display serif for page titles and section headings.
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-instrument-serif",
});

// Agentation re-renders on every scroll event, which makes scrolling sluggish.
// Turn it on only when needed: npm run dev:annotate
const showAgentation =
  process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_AGENTATION === "1";

export const metadata: Metadata = {
  title: { default: profile.name, template: `%s — ${profile.name}` },
  description: `${profile.role}. Currently at ${profile.current.name}.`,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable} ${instrumentSerif.variable}`}>
      <body>
        {children}
        {showAgentation && <AgentationDev />}
      </body>
    </html>
  );
}
