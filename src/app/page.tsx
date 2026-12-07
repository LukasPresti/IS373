import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { projects } from "@/content/portfolio";

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="status-dot" /> AI FORWARD DEPLOYED ENGINEERING /
            001
          </p>
          <h1>
            ENGINEERING
            <br />
            THE
            <span className="hero-last">
              FUTURE<span className="accent-dot">.</span>
            </span>
          </h1>
          <p>
            Bridging complex AI capabilities and enterprise workflows through
            grounded retrieval architectures, automated CI/CD, and containerized
            systems.
          </p>
          <div className="button-row">
            <Button asChild>
              <Link href="/work">
                View featured work <span aria-hidden="true">↗</span>
              </Link>
            </Button>
            <Link className="text-link" href="/about">
              About Lukas Presti ↗
            </Link>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <span className="art-label">OPEN TO POSSIBILITIES</span>
          <svg viewBox="0 0 400 400">
            <path
              d="M70 320 320 70M100 70h220v220"
              fill="none"
              stroke="currentColor"
              strokeWidth="60"
            />
          </svg>
          <span className="art-bottom">IDEAS → INTO ACTION</span>
        </div>
      </section>
      <div className="ticker">
        <span>THINK CLEARLY.</span>
        <span>MAKE BOLDLY.</span>
        <span>KEEP EXPLORING.</span>
        <span aria-hidden="true">↗</span>
      </div>
      <section className="section-pad">
        <div className="section-heading">
          <div>
            <p className="eyebrow">01 / THE WORK</p>
            <h2>Start with a question. Back it with evidence.</h2>
          </div>
          <Link className="text-link" href="/work">
            All projects & case studies ↗
          </Link>
        </div>
        <div className="project-grid">
          {projects.map((project, i) => (
            <Link
              className="project-card"
              href={`/work/${project.slug}`}
              key={project.slug}
            >
              <div className="project-image">
                <Image
                  src={project.image}
                  alt={project.imageAlt}
                  width={800}
                  height={560}
                />
              </div>
              <div className="project-meta">
                <span>
                  0{i + 1} /{" "}
                  {project.status ? project.status.toUpperCase() : "PROJECT"}
                </span>
                <span aria-hidden="true">↗</span>
              </div>
              <h3>{project.title}</h3>
              <p>{project.discipline}</p>
            </Link>
          ))}
        </div>
      </section>
      <section className="learning-grid" aria-label="Learning paths">
        {[
          [
            "02",
            "Design has a history.",
            "From Bauhaus order to punk disruption. Find the visual language that fits your work.",
            "/learn/design-styles",
            "Explore design styles",
          ],
          [
            "03",
            "Make your work matter.",
            "Use Cialdini’s principles to communicate value with clarity, evidence, and respect.",
            "/learn/persuasion",
            "Learn persuasion",
          ],
          [
            "04",
            "Find your character.",
            "Explore 12 brand archetypes and turn your values into a recognizable voice.",
            "/learn/archetypes",
            "Find your archetype",
          ],
        ].map(([n, title, copy, href, label]) => (
          <article key={n}>
            <span className="big-number">{n}</span>
            <h2>{title}</h2>
            <p>{copy}</p>
            <Link className="text-link" href={href}>
              {label} ↗
            </Link>
          </article>
        ))}
      </section>
      <section className="closing">
        <p className="eyebrow">SAME FOUNDATION. DIFFERENT ATTITUDE.</p>
        <h2>
          Change the theme.
          <br />
          Keep your point of view.
        </h2>
        <Button asChild variant="outline">
          <Link href="/studio">Open the theme studio ↗</Link>
        </Button>
      </section>
    </>
  );
}
