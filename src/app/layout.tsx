import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/header";
import { HomeAtmosphere } from "@/components/home-atmosphere";
import { InteractiveDotGrid } from "@/components/interactive-dot-grid";
import { defaultTheme, themes, themeStorageKey } from "@/lib/themes";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Lukas Presti — AI & Full-Stack Engineer",
    template: "%s — Lukas Presti",
  },
  description:
    "Lukas Presti's engineering portfolio featuring OnboardIQ (department onboarding RAG AI), BriefFlow (collaborative content pipeline), and containerized cloud systems.",
};

const themeScript = `try{var k=${JSON.stringify(themeStorageKey)},v=${JSON.stringify(themes.map((t) => t.id))},d=${JSON.stringify(defaultTheme)},s=function(){try{var t=localStorage.getItem(k);document.documentElement.dataset.theme=v.includes(t)?t:d}catch(e){}};s();window.addEventListener("storage",s)}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme={defaultTheme} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <HomeAtmosphere />
        <InteractiveDotGrid />
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <div className="site-shell">
          <Header />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <footer className="tp-footer">
            <div>
              <strong>Lukas Presti</strong> · Forward Deployed AI &amp;
              Full-Stack Engineering (NJIT &apos;27)
            </div>
            <div className="tp-footer-links">
              <Link href="/rag">OnboardIQ AI</Link>
              <Link href="/work">Projects</Link>
              <a
                href="https://github.com/LukasPresti"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub ↗
              </a>
              <a
                href="https://linkedin.com/in/lukaspresti"
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn ↗
              </a>
              <a href="#resume">Resume</a>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
