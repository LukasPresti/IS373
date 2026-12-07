import { portfolio } from "@/content/portfolio";
import { PageIntro } from "@/components/page-intro";
import Link from "next/link";

export const metadata = { title: "About" };

export default function About() {
  return (
    <div className="section-pad">
      <PageIntro
        number="PORTFOLIO / ABOUT"
        title={`Hello. I’m ${portfolio.name}.`}
      >
        <p>{portfolio.role}</p>
      </PageIntro>
      <div className="about-grid">
        <div className="about-monogram" aria-hidden="true">
          LP<span>IN THE MAKING ↗</span>
        </div>
        <div>
          <h2>
            Engineering reliable systems,
            <br />
            grounded in evidence.
          </h2>
          <p className="lead-small">{portfolio.intro}</p>

          <h3>Focus & Capabilities</h3>
          <p>
            I focus on forward deployed engineering—translating ambiguous user
            and business workflows into resilient, containerized software. My
            coursework and technical research explore retrieval-augmented
            generation (RAG), automated CI/CD deployment pipelines, and
            verifiable system architecture.
          </p>

          <h3>Core Tooling</h3>
          <p>
            Docker &amp; Compose, TypeScript / Next.js, Python, Automated CI/CD
            (GitHub Actions), Traefik reverse proxies, Linux systems, and
            automated testing (Playwright, ESLint).
          </p>

          <h3>Let’s connect</h3>
          <div
            style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}
          >
            {portfolio.email && (
              <a className="text-link" href={`mailto:${portfolio.email}`}>
                Email: {portfolio.email} ↗
              </a>
            )}
            {portfolio.github && (
              <a
                className="text-link"
                href={portfolio.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub: {portfolio.github.replace("https://github.com/", "@")} ↗
              </a>
            )}
            {portfolio.linkedin && (
              <a
                className="text-link"
                href={portfolio.linkedin}
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn: {portfolio.name} ↗
              </a>
            )}
          </div>

          <p style={{ marginTop: "1.5rem" }}>
            <Link className="text-link" href="/work">
              Explore featured case studies ↗
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
