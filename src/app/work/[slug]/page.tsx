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
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      <div className="tp-card tp-card-pitch">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "10px",
          }}
        >
          <span className="tp-badge">
            <span className="tp-live-dot" aria-hidden="true" />
            {project.status}
          </span>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <Link href="/" className="tp-pill-btn">
              ← Portfolio Deck
            </Link>
            <Link href="/work/individual-final" className="tp-pill-btn">
              Final Overview
            </Link>
          </div>
        </div>

        <div>
          <span className="tp-kicker">{project.discipline}</span>
          <h1 className="tp-hero-title" style={{ marginTop: "8px" }}>
            {project.title}
          </h1>
          <p className="tp-hero-sub" style={{ marginTop: "12px" }}>
            {project.summary}
          </p>
        </div>

        <div className="tp-cta-row">
          {project.slug === "rag-policy-assistant" && (
            <Link href="/rag" className="tp-btn-lg tp-btn-lg-primary">
              Open OnboardIQ AI (/rag) →
            </Link>
          )}
          {project.demoUrl && project.demoUrl !== "/rag" && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="tp-btn-lg tp-btn-lg-primary"
            >
              Live Deployment ↗
            </a>
          )}
          {project.repoUrl && (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="tp-btn-lg"
            >
              GitHub Repo ↗
            </a>
          )}
          {project.recordUrl && (
            <a
              href={project.recordUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="tp-btn-lg"
            >
              Technical Record ↗
            </a>
          )}
          {project.issueUrl && (
            <a
              href={project.issueUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="tp-btn-lg"
            >
              Peer Review Issue #1 ↗
            </a>
          )}
        </div>
      </div>

      <div className="tp-projects-bento">
        {[
          ["01 / Problem", "Why it matters", project.problem],
          ["02 / Architecture", "What I built", project.process],
          ["03 / Verified Result", "Live checks & outcome", project.outcome],
          ["04 / Engineering Trade-off", "Key question", project.reflection],
        ].map(([kicker, title, copy]) => (
          <section key={kicker} className="tp-card">
            <span className="tp-kicker">{kicker}</span>
            <h2 style={{ fontSize: "1.25rem", marginTop: "6px" }}>{title}</h2>
            <p
              style={{
                fontSize: "0.92rem",
                color: "var(--muted-foreground)",
                marginTop: "8px",
              }}
            >
              {copy}
            </p>
          </section>
        ))}
      </div>

      <div className="tp-card" style={{ padding: "18px" }}>
        <Image
          src={project.image}
          alt={project.imageAlt}
          width={800}
          height={420}
          style={{
            width: "100%",
            maxHeight: "340px",
            objectFit: "cover",
            borderRadius: "12px",
            border: "1px solid var(--border)",
          }}
          priority
        />
      </div>
    </div>
  );
}
