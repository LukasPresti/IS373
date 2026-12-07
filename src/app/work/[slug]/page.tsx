import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { projects } from "@/content/portfolio";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return {
    title: projects.find((p) => p.slug === slug)?.title ?? "Project not found",
  };
}

export default async function Project({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();

  return (
    <div className="section-pad">
      <Link className="text-link" href="/work">
        ← All work
      </Link>
      <div className="page-intro">
        <p className="eyebrow">
          {project.status ? project.status.toUpperCase() : "CASE STUDY"} /{" "}
          {project.discipline}
        </p>
        <h1>{project.title}</h1>
        <p className="intro-copy">{project.summary}</p>
      </div>
      <Image
        className="case-cover"
        src={project.image}
        alt={project.imageAlt}
        width={800}
        height={560}
        priority
      />

      <div className="callout">
        <strong>{project.status}</strong>
        <p>
          {project.slug === "portfolio-career-research"
            ? "This is Deliverable 1 for IS373: Individual portfolio + career research. Below is the employer-driven reader analysis, Evidence-First layout decision, peer-review improvement (Issue #1), and hosted verification checks."
            : project.slug === "rag-policy-assistant"
              ? "This is Deliverable 2 for IS373: Individual RAG application. Below is the technical problem statement, SQLite-backed retrieval architecture, evaluation benchmark suite, and system boundaries. An interactive live retrieval demonstration is available at /rag."
              : project.slug === "collaborative-content-engine"
                ? "This is Deliverable 3 for IS373: Shared group content system. Lukas Presti's containerization, GitHub Actions CI checks, and Traefik HTTPS hosting foundation on blandbred.org are built and verified; the shared multi-user editorial queue is planned for the separate team repository."
                : "Teaching brief: Foundational design exercise. Replace this brief with your real work as your semester projects develop. The cover is an illustrative design study, not a product screenshot."}
        </p>
      </div>

      <div
        className="button-row"
        style={{ marginTop: "1rem", marginBottom: "2rem" }}
      >
        {project.slug === "rag-policy-assistant" && (
          <Link
            className="text-link"
            href="/rag"
            style={{ fontWeight: 700, textDecoration: "underline" }}
          >
            Launch Interactive RAG Assistant &amp; Benchmark ↗
          </Link>
        )}
        {project.demoUrl && (
          <a
            className="text-link"
            href={project.demoUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Hosted deployment ↗
          </a>
        )}
        {project.repoUrl && (
          <a
            className="text-link"
            href={project.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub repository ↗
          </a>
        )}
        {project.recordUrl && (
          <a
            className="text-link"
            href={project.recordUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Full research &amp; check record ↗
          </a>
        )}
        {project.issueUrl && (
          <a
            className="text-link"
            href={project.issueUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Peer review Issue #1 ↗
          </a>
        )}
      </div>

      <div className="case-sections">
        {[
          ["01", "The question", project.problem],
          ["02", "The process", project.process],
          ["03", "The outcome", project.outcome],
          ["04", "The reflection", project.reflection],
        ].map(([n, title, copy]) => (
          <section key={n}>
            <p className="eyebrow">{n}</p>
            <h2>{title}</h2>
            <p>{copy}</p>
          </section>
        ))}
      </div>
      <Link className="text-link" href="/studio">
        Explore visual themes in the studio ↗
      </Link>
    </div>
  );
}
