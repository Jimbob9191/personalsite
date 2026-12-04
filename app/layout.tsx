import type { Metadata } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistPixelSquare } from "geist/font/pixel";
import { GeistSans } from "geist/font/sans";
import { Instrument_Serif } from "next/font/google";
import Header from "@/components/Header";
import StatusBar from "@/components/StatusBar";
import { profile } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: profile.name, template: `%s — ${profile.name}` },
  description: `${profile.role}. Currently at ${profile.current.name}.`,
};

// Italic display serif, used only for project titles on the canvas detail view.
const displaySerif = Instrument_Serif({
  weight: "400",
  style: "italic",
  subsets: ["latin"],
  variable: "--font-display-serif",
});

// Runs before paint so the saved theme never flashes. Dark is the default.
const themeScript = `try{var q=new URLSearchParams(location.search).get("theme");var t=q||localStorage.getItem("theme");document.documentElement.dataset.theme=t==="light"?"light":"dark"}catch(e){document.documentElement.dataset.theme="dark"}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${GeistMono.variable} ${GeistPixelSquare.variable} ${GeistSans.variable} ${displaySerif.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <Header />
        {children}
        <StatusBar />
      </body>
    </html>
  );
}
