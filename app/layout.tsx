import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Agentation } from "agentation";
import Dock from "@/components/Dock";
import { profile } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: profile.name, template: `%s — ${profile.name}` },
  description: `${profile.role}. Currently at ${profile.current.name}.`,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        {children}
        <Dock />
        {process.env.NODE_ENV === "development" && <Agentation />}
      </body>
    </html>
  );
}
