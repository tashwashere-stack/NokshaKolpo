import type { Metadata, Viewport } from "next";
import { Albert_Sans, JetBrains_Mono, Syne } from "next/font/google";
import { AuroraBackground } from "@/components/ui/AuroraBackground";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import "./globals.css";

const syne = Syne({ subsets: ["latin"], variable: "--font-syne", weight: ["500", "600", "700"] });
const albert = Albert_Sans({ subsets: ["latin"], variable: "--font-albert" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", weight: ["500", "700"] });

export const metadata: Metadata = {
  title: {
    default: "NokshaKolpo — AI floor planning for safer factories",
    template: "%s · NokshaKolpo",
  },
  description:
    "Constraint-driven AI floor planner that generates space-optimized, evacuation-verified 2D facility layouts for Bangladesh's factories. Aethermind 2026 · Category 2.5 · SDG 8.8.",
  applicationName: "NokshaKolpo",
  authors: [{ name: "The Dependants" }],
};

export const viewport: Viewport = {
  themeColor: "#05051e",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${syne.variable} ${albert.variable} ${jetbrains.variable}`}>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-ink-800 focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        <AuroraBackground />
        <SiteHeader />
        <main id="main" className="relative">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
