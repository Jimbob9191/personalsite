import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { Agentation } from "agentation";
import { profile } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: profile.name, template: `%s — ${profile.name}` },
  description: `${profile.role}. Currently at ${profile.current.name}.`,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={GeistSans.variable}>
      <body>
        {children}
        {process.env.NODE_ENV === "development" && <Agentation />}
      </body>
    </html>
  );
}
